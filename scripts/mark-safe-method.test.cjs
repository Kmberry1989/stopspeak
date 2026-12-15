'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');

function extractFunction(name) {
  const start = html.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, name + ' exists');
  let depth = 0;
  for (let i = html.indexOf('{', start); i < html.length; i++) {
    if (html[i] === '{') depth++;
    else if (html[i] === '}' && --depth === 0) return html.slice(start, i + 1);
  }
  throw new Error('unterminated function ' + name);
}

function harness(profile) {
  const context = { profile };
  vm.createContext(context);
  const methods = html.match(/var MARK_SAFE_METHODS = \[[^\]]+\];/)[0];
  vm.runInContext(
    methods +
      extractFunction('markSafeMethod') +
      extractFunction('syncMarkSafeMethodFields') +
      extractFunction('setMarkSafeMethod') +
      extractFunction('canMarkSafeWith'),
    context
  );
  return context;
}

const LEGACY_FIELDS = [
  'safetyWord', 'safetyPin', 'safetyPattern', 'safetyQuestion',
  'safetyPhoto', 'safetySilentDot', 'safetyTripleTap',
];

test('choosing a way turns every other way off', () => {
  const profile = { markSafeMethod: 'quick' };
  const c = harness(profile);
  for (const method of ['word', 'pin', 'pattern', 'question', 'photo', 'dot', 'triple', 'quick']) {
    c.setMarkSafeMethod(method);
    assert.equal(c.markSafeMethod(), method);
    assert.equal(profile.safetyMarkSafe, 'yes');
    const on = LEGACY_FIELDS.filter((field) => profile[field] === 'yes');
    assert.equal(on.length, method === 'quick' ? 0 : 1, method + ' leaves at most one legacy method on');
    for (const other of ['quick', 'word', 'pin', 'pattern', 'question', 'photo', 'dot', 'triple']) {
      assert.equal(c.canMarkSafeWith(other), other === method, method + ' vs ' + other);
    }
  }
});

test('no way means no mark-safe tool', () => {
  const profile = {};
  const c = harness(profile);
  c.setMarkSafeMethod('none');
  assert.equal(profile.safetyMarkSafe, 'no');
  assert.equal(LEGACY_FIELDS.filter((field) => profile[field] === 'yes').length, 0);
});

test('older profiles with several methods on migrate to the regular button', () => {
  const profile = {
    safetyWord: 'yes', safetyPin: 'yes', safetyPattern: 'yes',
    safetyQuestion: 'yes', safetyPhoto: 'yes',
    safetySilentDot: 'yes', safetyTripleTap: 'yes',
  };
  const c = harness(profile);
  assert.equal(c.syncMarkSafeMethodFields(), 'quick');
  assert.equal(LEGACY_FIELDS.filter((field) => profile[field] === 'yes').length, 0);
});

test('the chosen way is saved with the profile', () => {
  assert.match(html, /markSafeMethod:"quick"/);
  const fields = html.slice(html.indexOf('var PROFILE_FIELDS'), html.indexOf('var profileLoaded'));
  assert.ok(fields.includes('"markSafeMethod"'));
});

test('check-in choices are single-select, not toggles', () => {
  const intro = extractFunction('checkinIntroHtml');
  assert.match(intro, /role="radiogroup"/);
  assert.match(intro, /role="radio"/);
  assert.doesNotMatch(intro, /role="switch"/);
  assert.match(html, /setMarkSafeMethod\(method\)/);
});

test('there is no at-check-in method picker', () => {
  assert.doesNotMatch(html, /checkinMethodPickerHtml/);
  assert.doesNotMatch(html, /id="checkinMethod"/);
  assert.doesNotMatch(html, /Check in using/);
});

test('every mark-safe entry point checks the one chosen way', () => {
  for (const method of ['quick', 'word', 'pin', 'pattern', 'question', 'photo', 'dot', 'triple']) {
    assert.match(html, new RegExp('canMarkSafeWith\\("' + method + '"\\)'), method);
  }
  const silent = extractFunction('silentCheckinHtml');
  assert.match(silent, /var method = markSafeMethod\(\)/);
});
