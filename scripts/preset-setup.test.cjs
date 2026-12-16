'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const pager = fs.readFileSync('assets/screen-pager.js', 'utf8');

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

test('setup choice offers Recommended, Private, Custom with approved copy', () => {
  const cards = extractFunction('setupChoiceCardsHtml');
  for (const text of [
    '"Recommended", "Four checks, about a minute"',
    'You answer 4 things: your state, registration and insurance, someone to text, camera and microphone permission',
    'Everything else is set for you: recording and dashcam on, hands-free listening on, safety check-ins every 5 minutes',
    'Recordings upload to your account as backup',
    'Your contact gets a draft text when a stop starts — you tap Send, nothing ever auto-sends',
    'Your location is shared with your contact during a stop',
    '"Private", "Three checks, about a minute"',
    'You answer 3 things: your state, registration and insurance, camera and microphone permission',
    'Nothing leaves your phone: no upload, no location sharing, no contact alerts, no Drive or Sheets',
    'Recording, dashcam, hands-free listening, and check-ins still work — stored on this phone only',
    '"Custom", "Full interview"',
    'You answer every setting yourself: 62 questions, skip any of them',
    'You choose storage, sharing, alerts, recording, and check-ins, one by one',
    'Every option: StopSpeak never discloses a firearm for you, never makes the certified-test decision, and never sends anything without your tap.',
  ]) assert.ok(cards.includes(text), text);
  assert.equal((cards.match(/Change any of it later in Settings/g) || []).length, 3);
  assert.ok(!html.includes('Get ready'), 'old name fully renamed');
});

test('cards are one-at-a-time: swipe and arrows, position shown, no paging', () => {
  const cards = extractFunction('setupChoiceCardsHtml');
  assert.match(cards, /setup-carousel/);
  assert.match(cards, /data-act="setup-card-prev"/);
  assert.match(cards, /data-act="setup-card-next"/);
  assert.match(cards, /data-act="setup-card-dot"/);
  assert.match(cards, /of 3/);
  assert.match(html, /setupSwipeSuppressUntil/);
  assert.match(html, /act === "setup-card-prev"/);
  // The choice screen fits outright; the pager must not column it.
  const screens = pager.split('\n').find(l => l.includes('var SCREENS')).split('];')[0];
  assert.ok(!screens.includes("'interview'"), 'interview not in pager SCREENS');
});

test('Recommended screen has exactly the four checks', () => {
  const preset = extractFunction('presetHtml');
  for (const label of ['1. Your state', '2. Registration and insurance',
                       '3. Someone to text', 'Camera and microphone'])
    assert.ok(preset.includes(label), label);
  // Reuses the real interview fields, invents no new data.
  assert.match(preset, /opts\("regStatus"/);
  assert.match(preset, /opts\("regLoc"/);
  assert.match(preset, /textField\("contactName"/);
  assert.match(preset, /textField\("contactPhone"/);
  assert.match(html, /data-driving-state/);
});

test('Private screen has three checks and no contact step', () => {
  const context = {
    presetMode: 'private',
    presetStateHtml: () => '', presetPermHtml: () => '',
    opts: () => '', textField: () => '',
    profile: { regStatus: 'not' },
  };
  vm.createContext(context);
  vm.runInContext(extractFunction('presetHtml'), context);
  const priv = context.presetHtml();
  assert.match(priv, /<h1>Private<\/h1>/);
  assert.match(priv, /1\. Your state/);
  assert.match(priv, /2\. Registration and insurance/);
  assert.match(priv, /3\. Camera and microphone/);
  assert.ok(!priv.includes('Someone to text'), 'no contact check');
  assert.equal((priv.match(/preset-check/g) || []).length, 3);
  context.presetMode = 'recommended';
  const rec = context.presetHtml();
  assert.match(rec, /<h1>Recommended<\/h1>/);
  assert.equal((rec.match(/preset-check/g) || []).length, 4);
});

test('Private bundle turns off everything that leaves the phone', () => {
  const profile = {
    storage: 'upload', alertWhen: 'start', quickText: 'yes', shareLocation: 'yes',
    safetyLocationHold: 'yes', driveUpload: 'yes', sheetsIndex: 'yes',
    driveShareAdvance: 'yes', safetyDriveExport: 'yes',
    sendLowBattery: 'yes', sendNotSafe: 'yes', sendAudioCheck: 'yes',
    sendScreenCheck: 'yes', sendVideoPresence: 'yes', sendHoldSafe: 'yes',
    sendBluetooth: 'yes', sendMotion: 'yes',
    shareSel: { score: true, location: true }, shareC1: { score: true },
    shareC2: { location: true },
    firearm: 'never', checkinFreq: '5', markSafeMethod: 'quick',
    confirmFreeLines: 'yes', speakCancelWindow: 'yes', quietMode: 'off',
    movablePreview: 'on', dashcamMode: 'on', handsFree: 'on',
  };
  const context = { profile };
  vm.createContext(context);
  vm.runInContext(extractFunction('applyPrivateBundle'), context);
  context.applyPrivateBundle();
  assert.equal(profile.storage, 'local');
  assert.equal(profile.alertWhen, 'never');
  for (const k of ['quickText', 'shareLocation', 'safetyLocationHold', 'driveUpload',
                   'sheetsIndex', 'driveShareAdvance', 'safetyDriveExport',
                   'sendLowBattery', 'sendNotSafe', 'sendAudioCheck', 'sendScreenCheck',
                   'sendVideoPresence', 'sendHoldSafe', 'sendBluetooth', 'sendMotion'])
    assert.equal(profile[k], 'no', k);
  for (const k of ['shareSel', 'shareC1', 'shareC2'])
    for (const item of Object.keys(profile[k]))
      assert.equal(profile[k][item], false, k + '.' + item);
  // Recording, dashcam, hands-free, check-ins and the gates stay untouched.
  assert.equal(profile.dashcamMode, 'on');
  assert.equal(profile.handsFree, 'on');
  assert.equal(profile.checkinFreq, '5');
  assert.equal(profile.firearm, 'never');
  assert.equal(profile.confirmFreeLines, 'yes');
  assert.equal(profile.speakCancelWindow, 'yes');
  assert.equal(profile.markSafeMethod, 'quick');
  assert.equal(profile.quietMode, 'off');
  assert.equal(profile.movablePreview, 'on');
});

test('preset finish validates and records the path', () => {
  const errors = { state: '', regLoc: '', contact: '' };
  const context = {
    presetMode: 'recommended',
    setupStepErrorFor: (id) => errors[id] || '',
    $: () => null,
    profile: {},
    clearDependentContact: () => { context.cleared = true; },
    finishSetup: () => { context.finished = true; },
    applyPrivateBundle: () => { context.bundled = true; },
  };
  vm.createContext(context);
  vm.runInContext(extractFunction('presetError') + extractFunction('finishPreset'), context);
  errors.contact = 'Add a mobile number';
  context.finishPreset();
  assert.equal(context.finished, undefined, 'invalid contact blocks Recommended finish');
  errors.contact = '';
  context.finishPreset();
  assert.equal(context.finished, true);
  assert.equal(context.profile.setupPath, 'preset', 'Recommended keeps back-compat value');
  assert.equal(context.bundled, undefined, 'Recommended applies no bundle');
  // Private: no contact check, bundle applied, path recorded.
  context.finished = undefined;
  context.presetMode = 'private';
  errors.contact = 'Add a mobile number';
  context.finishPreset();
  assert.equal(context.finished, true, 'contact error cannot block Private');
  assert.equal(context.bundled, true);
  assert.equal(context.profile.setupPath, 'private');
});

test('preset never touches the settled defaults or decision gates', () => {
  const presetCode = extractFunction('presetHtml') + extractFunction('presetPermHtml') +
    extractFunction('finishPreset') + extractFunction('applyPrivateBundle');
  for (const field of ['firearm', 'confirmFreeLines', 'confirmEndStop', 'confirmMarkSafe',
                       'confirmDeleteRecording', 'speakCancelWindow', 'checkinFreq',
                       'markSafeMethod', 'quietMode', 'movablePreview'])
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

test('setupPath persists and Settings offers all three paths', () => {
  assert.match(html, /setupPath:""/);
  assert.match(html, /"markSafeMethod","setupPath","notSafeGrace"/);
  assert.match(html, /<h2>Setup path<\/h2>/);
  assert.match(html, /profile\.setupPath === "preset" \? "Recommended"/);
  assert.match(html, /profile\.setupPath === "private" \? "Private"/);
  assert.match(html, /profile\.setupPath === "custom" \? "Custom"/);
  assert.match(html, /data-act="preset-open">Recommended — four checks, about a minute/);
  assert.match(html, /data-act="private-open">Private — three checks, about a minute/);
  assert.match(html, /data-act="interview-restart">Custom — full interview/);
  assert.match(html, /Choosing Private also turns off upload, location sharing, contact alerts, Drive and Sheets, and sharing selections/);
  assert.match(html, /profile\.setupPath = "custom"/);
});

test('voice narration names all three options', () => {
  assert.match(html, /Choose Recommended for four checks, Private for three checks with nothing leaving your phone, or Custom for the full interview/);
  assert.match(html, /"Private\. Three checks:/);
  assert.match(html, /"Recommended\. Four checks:/);
});
