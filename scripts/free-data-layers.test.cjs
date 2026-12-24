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
function extractVar(name) {
  const start = html.indexOf('var ' + name + ' =');
  assert.notEqual(start, -1, name + ' exists');
  const end = html.indexOf(';\n', start);
  return html.slice(start, end + 1);
}

/* Sandbox with the real helpers + popup builders from index.html. */
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext([
  extractFunction('esc'),
  extractFunction('fmtCheckedAt'),
  extractFunction('sourceLine'),
  extractFunction('liveSource'),
  extractFunction('safeImgUrl'),
  extractFunction('fmtAgo'),
  extractVar('INCIDENT_CATS'),
  extractVar('PLACE_CATS'),
  extractFunction('placeCat'),
  extractFunction('plowPopup'),
  extractFunction('trafficPopup'),
  extractFunction('incidentPopup'),
  extractFunction('signPopup'),
  extractFunction('placePopup'),
  extractFunction('weatherHtml'),
].join('\n'), sandbox);

const SRC = { kind: 'live', label: 'INDOT TrafficWise (511in.org)', checkedAt: Date.now() };
const EVIL = '<img src=x onerror=alert(1)><script>alert(2)</script>';

test('all free-data layers default off and are registered', () => {
  const init = html.slice(html.indexOf('var LAYER_KEYS'), html.indexOf('var KOKOMO'));
  for (const k of ['alpr', 'cameras', 'indot', 'plow', 'traffic', 'incidents',
                   'signs', 'weather', 'radar', 'precip', 'places']) {
    assert.ok(init.includes('"' + k + '"'), k + ' in LAYER_KEYS');
    assert.ok(new RegExp('\\b' + k + ':false').test(init), k + ' defaults off');
  }
});

test('Indiana-only labelling on toggles and popups', () => {
  const box = extractFunction('mapLayersHtml');
  for (const label of ['Plow cameras (Indiana)', 'Traffic cameras (Indiana)',
                       'Incidents &amp; closures (Indiana)', 'Message signs (Indiana)',
                       'INDOT work zones (Indiana)', 'Indiana layers cover Indiana only']) {
    assert.ok(box.includes(label), label);
  }
  assert.ok(sandbox.plowPopup({ timestamp: Date.now() }, SRC).includes('Indiana only'));
  assert.ok(sandbox.trafficPopup({}, {}, SRC).includes('Indiana only'));
  assert.ok(sandbox.signPopup({}, SRC).includes('Indiana only'));
  assert.ok(sandbox.incidentPopup({ headline: { category: 'closure' } }, SRC).includes('Indiana only'));
});

test('third-party text is escaped in every new popup', () => {
  const outs = [
    sandbox.plowPopup({ routeDesignator: EVIL, imageRef: 'https://example.com/a.jpg', timestamp: Date.now() }, SRC),
    sandbox.trafficPopup({ name: EVIL }, { videoPreviewUrl: 'https://example.com/a.png', imageTimestamp: Date.now() }, SRC),
    sandbox.incidentPopup({ headline: { category: 'incident' }, description: EVIL }, SRC),
    sandbox.signPopup({ name: EVIL, display: { pages: [{ lines: [EVIL] }] } }, SRC),
    sandbox.placePopup({ name: EVIL, brand: EVIL, operator: EVIL, opening_hours: EVIL },
                       sandbox.placeCat({ amenity: 'fuel' }), SRC),
    sandbox.weatherHtml([{ event: EVIL, headline: EVIL, expires: new Date().toISOString() }],
                        { name: EVIL, shortForecast: EVIL, temperature: 30, temperatureUnit: 'F' }, SRC),
  ];
  for (const out of outs) {
    assert.ok(!out.includes('<script>'), 'no raw script: ' + out.slice(0, 80));
    assert.ok(!out.includes('onerror=alert(1)>'), 'no raw onerror tag');
    assert.ok(out.includes('&lt;'), 'escaped form present');
  }
});

test('image URLs must be https or they are dropped', () => {
  assert.equal(sandbox.safeImgUrl('javascript:alert(1)'), '');
  assert.equal(sandbox.safeImgUrl('http://example.com/a.jpg'), '');
  assert.equal(sandbox.safeImgUrl('https://example.com/a.jpg'), 'https://example.com/a.jpg');
  const out = sandbox.plowPopup({ imageRef: 'javascript:alert(1)', timestamp: Date.now() }, SRC);
  assert.ok(!out.includes('<img'), 'no img tag for bad URL');
});

test('popups carry source and checked time', () => {
  for (const out of [
    sandbox.plowPopup({ timestamp: Date.now() }, SRC),
    sandbox.trafficPopup({}, {}, SRC),
    sandbox.incidentPopup({ headline: { category: 'closure' } }, SRC),
    sandbox.signPopup({}, SRC),
    sandbox.placePopup({}, sandbox.placeCat({ amenity: 'hospital' }), SRC),
  ]) {
    assert.ok(out.includes('Source: INDOT TrafficWise'), out.slice(0, 60));
    assert.ok(out.includes('Checked '), out.slice(0, 60));
  }
  const w = sandbox.weatherHtml([], null, SRC);
  assert.ok(w.includes('National Weather Service (api.weather.gov), checked'));
  assert.ok(w.includes('No active National Weather Service alerts'));
});

test('place categories: hospital/fire/fuel/rest/charging, no police layer', () => {
  assert.equal(sandbox.placeCat({ amenity: 'hospital' }).key, 'hospital');
  assert.equal(sandbox.placeCat({ amenity: 'fire_station' }).key, 'fire');
  assert.equal(sandbox.placeCat({ amenity: 'fuel' }).key, 'fuel');
  assert.equal(sandbox.placeCat({ highway: 'rest_area' }).key, 'rest');
  assert.equal(sandbox.placeCat({ highway: 'services' }).key, 'rest');
  assert.equal(sandbox.placeCat({ amenity: 'charging_station' }).key, 'charging');
  assert.equal(sandbox.placeCat({ amenity: 'police' }), null);
  assert.ok(!html.includes('"amenity"="police"'), 'no police Overpass query');
  const hosp = sandbox.placePopup({ name: 'X', emergency: 'yes' },
                                  sandbox.placeCat({ amenity: 'hospital' }), SRC);
  assert.ok(hosp.includes('Emergency department (as mapped)'));
  assert.ok(hosp.includes('© OpenStreetMap contributors'));
});

test('incident layer excludes truck restrictions and roadwork', () => {
  assert.ok(!('restriction' in sandbox.INCIDENT_CATS));
  assert.ok(!('roadwork' in sandbox.INCIDENT_CATS));
  for (const c of ['incident', 'closure', 'obstruction', 'warning'])
    assert.ok(c in sandbox.INCIDENT_CATS, c);
});

test('endpoints are the verified free ones; no GraphQL/RainViewer/paid sources', () => {
  for (const url of [
    'https://intg.carsprogram.org/avl_v2/api/plows',
    'https://intg.carsprogram.org/cameras_v1/api/cameras',
    'https://in.carsprogram.org/carsapi_v1/api/events',
    'https://intg.carsprogram.org/signs_v1/api/signs',
    'https://api.weather.gov/alerts/active?point=',
    'https://api.weather.gov/points/',
    'https://opengeo.ncep.noaa.gov/geoserver/conus/ows',
    'conus_bref_qcd', 'conus_pcpn_typ', 'NOAA/NWS MRMS',
  ]) assert.ok(html.includes(url), url);
  assert.ok(!html.includes('511in.org/api/graphql'), 'no browser-blocked GraphQL');
  assert.ok(!html.includes('rainviewer'), 'no RainViewer (terms/zoom)');
  assert.ok(!html.includes('api.open-meteo'), 'no Open-Meteo (non-commercial)');
});

test('failure messages name the source tried; status lines carry checked time', () => {
  for (const fn of ['loadPlowLayer', 'loadTrafficLayer', 'loadIncidentsLayer',
                    'loadSignsLayer', 'loadPlacesLayer', 'loadWeather']) {
    const body = extractFunction(fn);
    assert.ok(body.includes('Could not load'), fn + ' honest failure');
    assert.ok(body.includes('checked '), fn + ' checked time in status');
  }
  assert.ok(extractFunction('loadPlowLayer').includes('intg.carsprogram.org'));
  assert.ok(extractFunction('loadWeather').includes('api.weather.gov'));
  assert.ok(extractFunction('loadPlacesLayer').includes('cameraSourceHosts()'));
});

test('weather fetches only from the layer toggle, never the stop flow', () => {
  const calls = html.match(/loadWeather\(\)/g) || [];
  assert.equal(calls.length, 2, 'definition + one toggle call site');
  const toggle = extractFunction('toggleMapLayer');
  assert.ok(toggle.includes('loadWeather()'));
  assert.ok(!extractFunction('mapLayersHtml').includes('fetch('), 'no fetch on render');
});

test('link-outs for feeds that do not exist free', () => {
  const box = extractFunction('mapLayersHtml');
  for (const url of ['https://511in.org', 'https://www.in.gov/dhs/travel-advisory-map',
                     'https://www.in.gov/isp/mcmea/', 'https://shbb.org/']) {
    assert.ok(box.includes(url), url);
  }
  assert.ok(box.includes('does not scrape these links'));
});
