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

function harness(profileOverrides = {}, state = {}) {
  const calls = [];
  const context = {
    profile: Object.assign({
      microphoneInput: 'on', recordVideo: 'on', dashcamMode: 'on',
      sirenAutoStart: 'on', gunshotAutoStart: 'on', handsFree: 'on',
      locationPerm: 'precise', safetyMotion: 'yes',
    }, profileOverrides),
    view: { name: 'ready' },
    stop: null,
    walking: { active: false },
    dashcam: Object.assign({ active: false, mode: 'off' }, state.dashcam),
    siren: Object.assign({ active: false, denied: false }, state.siren),
    route: Object.assign({ active: false, userStopped: false, status: 'off' }, state.route),
    navigator: {},
    recWantVideo: () => context.profile.recordVideo === 'on',
    requestWakeLock: () => calls.push('wake'),
    startRouteTracking: () => calls.push('route'),
    startDashcam: () => { calls.push('dashcam'); context.dashcam.mode = 'asking'; },
    stopDashcam: () => { calls.push('stopDashcam'); context.dashcam.active = false; context.dashcam.mode = 'off'; },
    maybeStartSirenListening: () => calls.push('siren'),
    primeMediaPermission: () => calls.push('prime'),
    requestMotionPermission: () => calls.push('motion'),
    updateReadyArmDom: () => {},
  };
  vm.createContext(context);
  const readyArm = html.match(/var readyArm = \{[^}]+\};/)[0];
  vm.runInContext(readyArm + extractFunction('armEverything'), context);
  return { context, calls };
}

test('reaching Ready arms dashcam, location and wake lock immediately', () => {
  const { context, calls } = harness();
  context.armEverything(false);
  assert.deepEqual(calls, ['wake', 'route', 'dashcam']);
});

test('siren and gunshot attach once the dashcam stream is live', () => {
  const { context, calls } = harness({}, { dashcam: { active: true, mode: 'real' } });
  context.armEverything(false);
  assert.ok(calls.includes('siren'));
  assert.ok(!calls.includes('dashcam'));
});

test('dashcam off still asks microphone/camera up front, once automatically', () => {
  const { context, calls } = harness({ dashcamMode: 'off' });
  context.armEverything(false);
  context.armEverything(false);
  assert.deepEqual(calls.filter((c) => c === 'prime'), ['prime']);
  assert.ok(calls.includes('siren'));
});

test('features the driver turned Off stay off', () => {
  const { context, calls } = harness({
    dashcamMode: 'off', microphoneInput: 'off', recordVideo: 'off',
    locationPerm: 'off',
  });
  context.armEverything(false);
  assert.deepEqual(calls, ['wake']);
});

test('denied location is not re-asked automatically, but the Allow tap retries all', () => {
  const { context, calls } = harness(
    {},
    {
      route: { active: false, userStopped: false, status: 'denied' },
      dashcam: { active: true, mode: 'simulated' },
      siren: { active: false, denied: true },
    }
  );
  context.armEverything(false);
  assert.ok(!calls.includes('route'));
  calls.length = 0;
  context.armEverything(true);
  assert.ok(calls.includes('route'), 'location retried on tap');
  assert.ok(calls.includes('motion'), 'motion permission asked on tap');
  assert.ok(calls.includes('stopDashcam'), 'simulated dashcam restarted on tap');
  assert.ok(calls.includes('dashcam'), 'dashcam re-asked on tap');
  assert.equal(context.siren.denied, false);
});

test('Ready screen shows the readiness panel and go(ready) arms everything', () => {
  assert.match(html, /readyArmHtml\(\) \+\s*dashboardControlsHtml\(\)/);
  assert.match(html, /if\(name === "ready"\) armEverything\(false\);/);
  assert.match(html, /data-act="arm-ready"/);
  assert.match(html, /Allow permissions — arm everything/);
  // Dashcam settling on Ready attaches siren/gunshot listening.
  assert.match(html, /if\(view\.name === "ready" && !siren\.denied\) maybeStartSirenListening\(\);/);
});
