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

test('setup choice offers four-check preset and Custom full interview', () => {
  assert.match(html, /data-act="preset-open"><span>Get ready — four checks/);
  assert.match(html, /data-act="interview-start"><span>Custom — full interview/);
  assert.match(html, /Your state, registration and insurance, someone to text, camera and microphone/);
});

test('preset screen has exactly the four checks', () => {
  const preset = extractFunction('presetHtml');
  for (const label of ['1. Your state', '2. Registration and insurance',
                       '3. Someone to text', '4. Camera and microphone'])
    assert.ok(preset.includes(label), label);
  assert.equal((preset.match(/preset-check/g) || []).length, 4);
  // Reuses the real interview fields, invents no new data.
  assert.match(preset, /opts\("regStatus"/);
  assert.match(preset, /opts\("regLoc"/);
  assert.match(preset, /textField\("contactName"/);
  assert.match(preset, /textField\("contactPhone"/);
  assert.match(html, /data-driving-state/);
});

test('preset finish validates state, registration place, contact pair', () => {
  const errors = { state: '', regLoc: '', contact: '' };
  const context = {
    setupStepErrorFor: (id) => errors[id] || '',
    $: () => null,
    profile: {},
    clearDependentContact: () => { context.cleared = true; },
    finishSetup: () => { context.finished = true; },
  };
  vm.createContext(context);
  vm.runInContext(extractFunction('presetError') + extractFunction('finishPreset'), context);
  errors.contact = 'Add a mobile number';
  context.finishPreset();
  assert.equal(context.finished, undefined, 'invalid contact blocks finish');
  errors.contact = '';
  context.finishPreset();
  assert.equal(context.finished, true);
  assert.equal(context.profile.setupPath, 'preset');
  assert.equal(context.cleared, true);
});

test('preset never touches the settled defaults or decision gates', () => {
  const presetCode = extractFunction('presetHtml') + extractFunction('presetPermHtml') +
    extractFunction('finishPreset');
  for (const field of ['firearm', 'confirmFreeLines', 'confirmEndStop', 'confirmMarkSafe',
                       'confirmDeleteRecording', 'speakCancelWindow', 'checkinFreq',
                       'markSafeMethod', 'quickText', 'alertWhen'])
    assert.ok(!presetCode.includes('profile.' + field + ' ='), field + ' untouched');
  // Defaults in the profile literal stay settled.
  assert.match(html, /firearm:"never"/);
  assert.match(html, /confirmFreeLines:"yes", confirmEndStop:"yes", confirmMarkSafe:"yes", confirmDeleteRecording:"yes", speakCancelWindow:"yes"/);
  assert.match(html, /checkinFreq:"5"/);
  assert.match(html, /markSafeMethod:"quick"/);
});

test('camera/microphone check respects Off settings', () => {
  const context = {
    profile: { microphoneInput: 'off' },
    presetPerm: { state: '', asking: false },
    recWantVideo: () => false,
  };
  vm.createContext(context);
  vm.runInContext(extractFunction('presetPermHtml'), context);
  assert.match(context.presetPermHtml(), /stay off/);
  assert.ok(!context.presetPermHtml().includes('preset-permissions'));
  context.profile.microphoneInput = 'on';
  assert.match(context.presetPermHtml(), /Allow microphone/);
});

test('setupPath persists and Settings can switch paths', () => {
  assert.match(html, /setupPath:""/);
  assert.match(html, /"markSafeMethod","setupPath","notSafeGrace"/);
  assert.match(html, /<h2>Setup path<\/h2>/);
  assert.match(html, /Switching paths keeps every saved answer/);
  assert.match(html, /profile\.setupPath = "custom"/);
});
