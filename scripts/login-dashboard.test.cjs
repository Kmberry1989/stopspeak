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

test('signing in loads the Ready dashboard immediately', () => {
  const destinations = [];
  const context = {
    authMsg: 'old message',
    authPassword: 'secret',
    setupEditing: true,
    go: (name) => destinations.push(name),
    openInterviewWelcome: () => destinations.push('interview'),
  };
  vm.createContext(context);
  vm.runInContext(extractFunction('afterSignIn'), context);
  context.afterSignIn();
  assert.deepEqual(destinations, ['ready']);
  assert.equal(context.authMsg, '');
  assert.equal(context.authPassword, '');
  assert.equal(context.setupEditing, false);
});

test('auth state change routes a signed-in driver through afterSignIn', () => {
  assert.match(
    html,
    /if\(currentUser && view\.name === "signin"\) afterSignIn\(\);/
  );
});

test('a late cloud profile load never pulls Ready into the interview', () => {
  const source = extractFunction('onAuthUserChanged');
  assert.doesNotMatch(source, /openInterviewWelcome/);
  assert.match(source, /"ready"/);
});

test('interview repeat is explicit opt-in only, never account-based', () => {
  const context = {
    profile: { repeatInterview: 'auto' },
    currentUser: { email: 'kylematthewberry@gmail.com' },
  };
  vm.createContext(context);
  vm.runInContext(extractFunction('shouldRepeatInterview'), context);
  assert.equal(context.shouldRepeatInterview(), false);
  context.profile.repeatInterview = 'on';
  assert.equal(context.shouldRepeatInterview(), true);
  context.profile.repeatInterview = 'off';
  assert.equal(context.shouldRepeatInterview(), false);
});
