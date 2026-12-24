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

/* Run the prototype's own functions in a stubbed app boundary. */
function makeWorld(overrides = {}) {
  const calls = { puts: [], uploads: [], refs: [] };
  const store = {};
  const sandbox = {
    profile: { chunkBackup: 'on', storage: 'upload' },
    CHUNK_MS: 6000,
    CHUNK_BACKUP_KEY: 'stopspeak-chunk-backup-v1',
    currentUser: { uid: 'u1' },
    stop: null,
    savedRecordings: [],
    localStorage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: k => { delete store[k]; },
    },
    firebaseStorage: {
      ref: path => {
        calls.refs.push(path);
        return { put: (data, meta) => {
          calls.puts.push({ path, data, meta });
          return Promise.resolve();
        } };
      },
    },
    loadPersistedChunks: () => Promise.resolve([]),
    uploadChunk: (s, seq, data, type, isPre) => {
      calls.uploads.push({ seq, type, isPre });
      return Promise.resolve(true);
    },
    Blob, JSON, Object, Math, Date, Promise, setTimeout, clearTimeout,
    window: { addEventListener: () => {} },
  };
  Object.assign(sandbox, overrides);
  vm.createContext(sandbox);
  const src = [
    'chunkBackupOn', 'chunkBackupActive', 'backedUpSeconds', 'backedUpText',
    'chunkBackupPersist', 'chunkBackupPersisted', 'chunkBackupManifest',
    'chunkBackupRetry', 'chunkBackupOnResult', 'chunkBackupResume',
    'uploadQueuedCount', 'uploadShort',
  ].map(extractFunction).join('\n');
  vm.runInContext(src, sandbox);
  return { sandbox, calls, store };
}

function liveStop(extra = {}) {
  return Object.assign({
    incidentId: 'inc1', mime: 'video/mp4', recMode: 'real',
    uploadEnabled: true, uploadedSeqs: {}, failedSeqs: {},
    uploadTotal: 0, uploadDone: 0, uploadFailed: 0, uploadActive: 0,
    fallbackChunks: [], preStopCount: 0, preStopDiscarded: false,
    startedClock: '9:04 PM', createdAt: 1, hasVideo: true, endedAt: null,
  }, extra);
}

test('toggle defaults OFF, private-gated step, persisted field', () => {
  assert.match(html, /chunkBackup:"off"/);
  assert.match(html, /"quietMode","chunkBackup"/);
  const stepAt = html.indexOf('{id:"chunkBackup"');
  assert.notEqual(stepAt, -1);
  const step = html.slice(stepAt, stepAt + 400);
  assert.match(step, /when:function\(\)\{ return PRIVATE_OPTIONS; \}/);
  assert.match(step, /Back up clip by clip \(test\)\?/);
  // Honest limits in the step copy.
  const copy = html.slice(stepAt, stepAt + 1600);
  assert.match(copy, /Private preset\) or signed out, nothing uploads/);
  assert.match(copy, /Off restores today's behaviour exactly/);
});

test('gating: off, phone-only, and simulated never back up', () => {
  const { sandbox } = makeWorld();
  assert.equal(sandbox.chunkBackupActive(liveStop()), true);
  sandbox.profile.chunkBackup = 'off';
  assert.equal(sandbox.chunkBackupActive(liveStop()), false);
  sandbox.profile.chunkBackup = 'on';
  // Private preset / phone-only: storage local => uploadEnabled false.
  assert.equal(sandbox.chunkBackupActive(liveStop({ uploadEnabled: false })), false);
  assert.equal(sandbox.chunkBackupActive(liveStop({ recMode: 'simulated' })), false);
  assert.equal(sandbox.chunkBackupActive(null), false);
});

test('resume is a no-op when phone-only or signed out', async () => {
  const rec = { incidentId: 'inc1', mime: 'video/mp4', chunks: 3 };
  for (const overrides of [
    { profile: { chunkBackup: 'on', storage: 'local' }, savedRecordings: [rec] },
    { currentUser: null, savedRecordings: [rec] },
    { profile: { chunkBackup: 'off', storage: 'upload' }, savedRecordings: [rec] },
  ]) {
    let loaded = false;
    const { sandbox, calls } = makeWorld(Object.assign({
      loadPersistedChunks: () => { loaded = true; return Promise.resolve([]); },
    }, overrides));
    sandbox.chunkBackupResume();
    await new Promise(r => setTimeout(r, 20));
    assert.equal(loaded, false);
    assert.equal(calls.uploads.length, 0);
  }
});

test('watermark counts only the contiguous backed-up prefix', () => {
  const { sandbox } = makeWorld();
  assert.equal(sandbox.backedUpSeconds(liveStop({ uploadedSeqs: {} })), 0);
  assert.equal(sandbox.backedUpText(liveStop({ uploadedSeqs: {} })), '');
  const s = liveStop({ uploadedSeqs: { 0: true, 1: true, 2: true, 4: true } });
  assert.equal(sandbox.backedUpSeconds(s), 18);
  assert.equal(sandbox.backedUpText(s), 'Backed up to 0:18');
  const long = liveStop({ uploadedSeqs: Object.fromEntries(
    Array.from({ length: 11 }, (_, i) => [i, true])) });
  assert.equal(sandbox.backedUpText(long), 'Backed up to 1:06');
});

test('live status is honest when phone-only, watermark when backing up', () => {
  const { sandbox } = makeWorld();
  sandbox.stop = liveStop({ uploadEnabled: false });
  assert.match(sandbox.uploadShort(), /phone only, nothing uploads/);
  sandbox.stop = liveStop({ uploadedSeqs: { 0: true, 1: true }, uploadDone: 2, uploadTotal: 2 });
  assert.match(sandbox.uploadShort(), /^Backed up to 0:12/);
  sandbox.profile.chunkBackup = 'off';
  sandbox.stop = liveStop({ uploadEnabled: false });
  assert.equal(sandbox.uploadShort(), '');
});

test('failed chunk retries from the persisted queue', async () => {
  const { sandbox, calls } = makeWorld({
    loadPersistedChunks: () => Promise.resolve([
      { seq: 0, data: 'a', type: 'video/mp4' },
      { seq: 1, data: 'b', type: 'video/mp4' },
    ]),
  });
  const s = liveStop({
    uploadedSeqs: { 0: true }, failedSeqs: { 1: true },
    uploadTotal: 2, uploadDone: 1, uploadFailed: 1,
  });
  sandbox.chunkBackupRetry(s, true);
  await new Promise(r => setTimeout(r, 30));
  assert.deepEqual(calls.uploads.map(u => u.seq), [1]);
  assert.equal(s.failedSeqs[1], undefined);
  assert.equal(s.uploadFailed, 0);
});

test('manifest goes to the driver\'s own incident folder only', async () => {
  const { sandbox, calls } = makeWorld();
  const s = liveStop({ uploadedSeqs: { 0: true, 1: true } });
  sandbox.chunkBackupManifest(s);
  await new Promise(r => setTimeout(r, 1700));
  assert.equal(calls.puts.length, 1);
  assert.equal(calls.puts[0].path, 'users/u1/incidents/inc1/manifest.json');
  const manifest = JSON.parse(await calls.puts[0].data.text());
  assert.equal(manifest.incidentId, 'inc1');
  assert.deepEqual(manifest.uploadedSeqs, [0, 1]);
  assert.equal(manifest.backedUpSeconds, 12);
  assert.equal(manifest.chunkMs, 6000);
});

test('toggle OFF: results are a no-op (today\'s behaviour)', async () => {
  const { sandbox, calls } = makeWorld({
    profile: { chunkBackup: 'off', storage: 'upload' },
  });
  const s = liveStop({ uploadedSeqs: { 0: true }, failedSeqs: { 1: true } });
  sandbox.chunkBackupOnResult(s, 0, true);
  sandbox.chunkBackupOnResult(s, 1, false);
  await new Promise(r => setTimeout(r, 30));
  assert.equal(calls.puts.length, 0);
  assert.equal(calls.uploads.length, 0);
  assert.equal(s.backupRetryTimer, undefined);
  assert.equal(s.backupManifestTimer, undefined);
});

test('uploaded seqs persist for resume; resume uploads only the missing', async () => {
  const { sandbox, calls } = makeWorld({
    savedRecordings: [{ incidentId: 'inc1', mime: 'video/mp4', chunks: 3,
      preStopCount: 0, preStopKept: true, startedClock: '9:04 PM', createdAt: 1 }],
    loadPersistedChunks: () => Promise.resolve([
      { seq: 0, data: 'a', type: 'video/mp4' },
      { seq: 1, data: 'b', type: 'video/mp4' },
      { seq: 2, data: 'c', type: 'video/mp4' },
    ]),
  });
  sandbox.chunkBackupPersist(liveStop({ uploadedSeqs: { 0: true, 2: true } }));
  assert.deepEqual([...sandbox.chunkBackupPersisted('inc1')], [0, 2]);
  assert.deepEqual([...sandbox.chunkBackupPersisted('other')], []);
  sandbox.chunkBackupResume();
  await new Promise(r => setTimeout(r, 30));
  assert.deepEqual(calls.uploads.map(u => u.seq), [1]);
});
