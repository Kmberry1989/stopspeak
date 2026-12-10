// StopSpeak — Apps Script webhook (INTERIM Sheets route, F163)
// Paste into a Sheet's Apps Script editor (Extensions → Apps Script),
// Deploy → New deployment → Web app, Execute as: Me, Who has access: Anyone.
// Full steps: docs/oauth-setup.md §6.
//
// WARNING: the web-app URL is a secret-ish endpoint — anyone with it can
// append rows. Never hard-code it in the shared page; the driver pastes it
// once in Setup (stored locally on their phone). If it leaks, redeploy for
// a new URL and delete the old deployment.
//
// GET-with-query-params is used because Apps Script web apps have known
// CORS quirks with JSON POSTs from a browser (verify in testing).
// Column A = stop ID (unique) — de-dupe key; column order must match the
// server function (functions/index.js appendStopToSheets).

function doGet(e) {
  var p = e.parameter || {};
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Stops')
    || SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];

  // De-dupe: skip if this stop ID is already in column A.
  if (p.stopId) {
    var ids = sheet.getRange('A:A').getValues().flat();
    if (ids.indexOf(p.stopId) !== -1) {
      return ContentService.createTextOutput(JSON.stringify({status: 'duplicate-skipped'}))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }

  sheet.appendRow([
    p.stopId || '',
    p.startedAt || '',
    p.endedAt || '',
    p.durationSeconds || '',
    p.location || '',
    p.score || '',
    p.triggersFired || '',
    p.notes || ''
  ]);
  return ContentService.createTextOutput(JSON.stringify({status: 'saved'}))
    .setMimeType(ContentService.MimeType.JSON);
}
