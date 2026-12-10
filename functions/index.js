/**
 * StopSpeak — Firebase Cloud Functions scaffold.
 *
 * ═══════════════════════════════════════════════════════════════════
 * SCAFFOLD — NOT DEPLOYED. DO NOT TREAT AS LIVE.
 * ═══════════════════════════════════════════════════════════════════
 * This file is a starting skeleton, written Dec 10, 2026. It has NOT
 * been deployed, NOT been tested against the real Firebase project,
 * and contains NO secrets. To go live it needs:
 *
 *   1. `npm install` in this directory (firebase-functions, firebase-admin,
 *      googleapis, twilio — see package.json).
 *   2. Secrets set by Kyle (interactive, never in the repo):
 *        firebase functions:secrets:set TWILIO_ACCOUNT_SID
 *        firebase functions:secrets:set TWILIO_AUTH_TOKEN
 *        firebase functions:secrets:set TWILIO_MESSAGING_SERVICE_SID
 *        firebase functions:secrets:set GOOGLE_OAUTH_REFRESH_TOKEN
 *        (refresh token obtained once via the OAuth consent flow in
 *        docs/oauth-setup.md — server phase only; see appendStopToSheets)
 *   3. `firebase deploy --only functions` from the repo root, run by Kyle
 *      (or by an agent with Kyle's explicit tap for that deploy).
 *   4. A live end-to-end test: one stop → one Sheets row, one Drive file,
 *      one test SMS to Kyle's own verified number.
 *
 * Project: "My First Project", project ID just-genius-423911-r8
 * (Blaze pay-as-you-go; Auth Google + Email/Password; Firestore default,
 * us-east1; Cloud Storage just-genius-423911-r8.firebasestorage.app).
 *
 * Design rules carried over from the app:
 * - The web page NEVER holds a Twilio credential or a Google refresh
 *   token. Secrets live in Firebase secrets, read here only.
 * - Every server action is logged in Firestore so the app can honestly
 *   say "sent" / "saved" only when the server confirms it. "Opened"
 *   is never logged as "sent".
 * - Drive scope is drive.file ONLY — never full drive scope.
 * - StopSpeak never changes a Drive file's sharing on its own.
 */

const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Stop IDs are generated on the phone (crypto.randomUUID) and travel with
 *  every record, so a retried call can never double-log a stop. */
function stopDocRef(uid, stopId) {
  return db.doc(`users/${uid}/stops/${stopId}`);
}

/** Log a server-side action so the app can show an honest state. */
async function logServerAction(uid, stopId, kind, status, detail) {
  await db.doc(`users/${uid}/serverLog/${stopId}-${kind}`).set({
    stopId, kind, status, detail: detail || "",
    at: admin.firestore.FieldValue.serverTimestamp(),
  });
}

// ---------------------------------------------------------------------------
// 1. appendStopToSheets — one row per stop in the driver's own Sheet
//    (F163, server phase. Interim route: Apps Script webhook — see
//    functions/apps-script-webhook.js and docs/oauth-setup.md §6.)
//
//    Sheets API v4 values.append. NO idempotency key exists in the API,
//    so de-dupe is done here: the stop ID is written in column A, and
//    before appending we read column A for that ID. A retried call after
//    a timeout finds the ID and skips the append instead of double-rowing.
//
//    Auth: the stored OAuth refresh token (Firebase secret
//    GOOGLE_OAUTH_REFRESH_TOKEN) is exchanged for a short-lived access
//    token on each call. The refresh token is obtained ONCE via the
//    OAuth consent flow (docs/oauth-setup.md) with offline access; the
//    driver grants the spreadsheets scope. Never in the shipped page.
//
//    Offline: the phone queues the row in IndexedDB and calls this
//    function when back online. Until this function confirms, the app
//    shows an honest "not yet saved to Sheets" state.
// ---------------------------------------------------------------------------
const {google} = require("googleapis");

exports.appendStopToSheets = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Sign-in required.");
  }
  const uid = context.auth.uid;
  const stop = data.stop;
  if (!stop || !stop.id) {
    throw new functions.https.HttpsError("invalid-argument", "stop.id is required.");
  }

  // TODO (deploy-time): read the driver's Sheet ID + refresh token from
  // Firestore users/{uid}/integrations/sheets { spreadsheetId, refreshTokenRef }.
  // The refresh token itself lives in Firebase secrets, NOT in Firestore.
  const refreshToken = process.env.GOOGLE_OAUTH_REFRESH_TOKEN; // placeholder wiring
  if (!refreshToken) {
    throw new functions.https.HttpsError(
        "failed-precondition",
        "Sheets not connected for this driver. Connect in Setup first.",
    );
  }

  const oauth2 = new google.auth.OAuth2();
  oauth2.setCredentials({refresh_token: refreshToken});
  const sheets = google.sheets({version: "v4", auth: oauth2});

  const spreadsheetId = data.spreadsheetId; // driver's Sheet, from Firestore
  const range = "Stops!A:H"; // A = stop ID (de-dupe key)

  // De-dupe: has this stop ID already been written?
  const existing = await sheets.spreadsheets.values.get({
    spreadsheetId, range: "Stops!A:A",
  });
  const ids = (existing.data.values || []).flat();
  if (ids.includes(stop.id)) {
    await logServerAction(uid, stop.id, "sheets", "duplicate-skipped",
        "Stop ID already in Sheet; append skipped.");
    return {status: "duplicate-skipped"};
  }

  const row = [
    stop.id,
    stop.startedAt || "",
    stop.endedAt || "",
    stop.durationSeconds || "",
    stop.location || "",
    stop.score || "",
    stop.triggersFired || "",
    stop.notes || "",
  ];
  await sheets.spreadsheets.values.append({
    spreadsheetId, range,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: {values: [row]},
  });
  await logServerAction(uid, stop.id, "sheets", "saved", "Row appended.");
  return {status: "saved"};
});

// ---------------------------------------------------------------------------
// 2. uploadToDrive — finished recording + log + report card to Drive
//    (F162, server phase. Browser-direct via GIS is the alpha route;
//    this function is the reliable route: uploads after the stop ends,
//    retries, handles the big file.)
//
//    Drive API v3 files.create with resumable upload. Scope: drive.file
//    ONLY. Files go into a "StopSpeak" folder the app created (drive.file
//    can only touch files the app created or the user picked — so the app
//    creates its own folder; it cannot write into an arbitrary pre-existing
//    folder unless the driver picks it via the Drive picker).
//
//    Files are timestamped, e.g. StopSpeak/2026-12-10_21-04_stop-<id>/.
//    Sharing is NEVER changed here — the driver shares from Drive.
// ---------------------------------------------------------------------------
exports.uploadToDrive = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Sign-in required.");
  }
  const uid = context.auth.uid;
  const stopId = data.stopId;
  if (!stopId) {
    throw new functions.https.HttpsError("invalid-argument", "stopId is required.");
  }

  // TODO (deploy-time): implement resumable upload.
  //   1. Exchange the stored refresh token for an access token (as above).
  //   2. Find-or-create the "StopSpeak" folder (files.list q:
  //      "name='StopSpeak' and mimeType='application/vnd.google-apps.folder'").
  //   3. For each file (recording MP4 from Cloud Storage, log .txt, report
  //      card .pdf): drive.files.create with media uploadType=resumable,
  //      parents=[folderId]. Stream from Cloud Storage rather than loading
  //      the whole file into memory — recordings are ~30 MB per stop.
  //   4. Record the Drive file IDs + webViewLinks in Firestore
  //      users/{uid}/stops/{stopId} so the app can offer "Open in Drive"
  //      and "Copy Drive link" buttons.
  //   5. On failure, log status "failed" with the error; the app keeps the
  //      files locally and retries — never claims "uploaded" until Drive
  //      confirms.
  await logServerAction(uid, stopId, "drive", "not-implemented",
      "Scaffold only — resumable upload not yet written.");
  throw new functions.https.HttpsError(
      "unimplemented",
      "uploadToDrive is scaffold only; see functions/README.md.",
  );
});

// ---------------------------------------------------------------------------
// 3. Silent check-in — server-held deadline + possible-danger heads-up
//    (F133 server design; the test page test-silent-checkin/test.html is
//    a simulation only — its countdown is visible in test mode and the
//    real design shows NOTHING on the phone.)
//
//    How it works:
//    - Driver arms a check-in window (5/15/30 min, default 15) before or
//      during a stop. The phone sends ONE call: startSilentCheckIn.
//      The deadline is stored in Firestore; NOTHING counts down on the
//      phone, so a seized phone reveals nothing.
//    - The driver checks in silently (bank-button hidden dot, safe word,
//      duress word, PIN, pattern, tap gesture, photo/thumbs-up — the
//      mechanism is the driver's choice, sent as a call that only cancels
//      the deadline). The check-in itself carries no visible UI change.
//    - A scheduled function (runSilentCheckInSweep, every minute) finds
//      deadlines that passed with no check-in and fires the escalation:
//      first a "possible danger" heads-up to contacts, then the full
//      alert — via Twilio SMS (sendStopAlert), because only the server
//      can act while the phone is locked, closed, or taken.
//    - Signal loss does NOT cancel the timer: the server keeps running
//      on the last known location, labelled honestly stale.
//    - A duress word / duress PIN checks in as "safe" on the phone but
//      ESCALATES server-side — the phone must never show that it did.
// ---------------------------------------------------------------------------

exports.startSilentCheckIn = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Sign-in required.");
  }
  const uid = context.auth.uid;
  const stopId = data.stopId;
  const windowMinutes = data.windowMinutes || 15; // 5 / 15 / 30
  if (!stopId) {
    throw new functions.https.HttpsError("invalid-argument", "stopId is required.");
  }
  const deadline = admin.firestore.Timestamp.fromMillis(
      Date.now() + windowMinutes * 60 * 1000,
  );
  await db.doc(`users/${uid}/checkins/${stopId}`).set({
    stopId, uid, windowMinutes, deadline,
    status: "armed",
    lastKnownLocation: data.location || null,
    locationStaleAt: null,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  // No response content the phone needs to display. Stealth: nothing shown.
  return {status: "armed"};
});

exports.silentCheckIn = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Sign-in required.");
  }
  const uid = context.auth.uid;
  const stopId = data.stopId;
  const ref = db.doc(`users/${uid}/checkins/${stopId}`);
  const snap = await ref.get();
  if (!snap.exists) {
    throw new functions.https.HttpsError("not-found", "No armed check-in.");
  }
  // Duress signals escalate silently; the phone shows the same "safe"
  // confirmation either way. The distinction lives ONLY server-side.
  if (data.duress === true) {
    await ref.update({status: "duress"});
    // TODO (deploy-time): trigger the escalation path immediately
    // (same as a missed deadline, but flagged duress).
    return {status: "ok"}; // phone shows the normal safe confirmation
  }
  await ref.update({
    status: "checked-in",
    checkedInAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  return {status: "ok"};
});

exports.runSilentCheckInSweep = functions.pubsub
    .schedule("every 1 minutes")
    .onRun(async () => {
      const now = admin.firestore.Timestamp.now();
      const overdue = await db.collectionGroup("checkins")
          .where("status", "==", "armed")
          .where("deadline", "<=", now)
          .get();
      for (const doc of overdue.docs) {
        const c = doc.data();
        // TODO (deploy-time): escalate — send the possible-danger heads-up
        // via sendStopAlert (Twilio), mark status "escalated", and log it.
        // Keep the Firestore write + the SMS send in order: mark
        // "escalating" first so a second sweep run cannot double-send.
        await doc.ref.update({status: "escalating"});
        await logServerAction(c.uid, c.stopId, "checkin", "escalated",
            `Deadline ${c.deadline.toDate().toISOString()} passed with no check-in.`);
        // TODO: await sendStopAlertInternal(c.uid, c.stopId, "possible-danger");
        await doc.ref.update({status: "escalated"});
      }
      return null;
    });

// ---------------------------------------------------------------------------
// 4. sendStopAlert — server SMS via Twilio (F191).
//    The ONLY truly automatic alert route. Callable only by the app's
//    signed-in user or by the sweep above — never callable anonymously,
//    never from the web page with a Twilio credential in it.
//    Secrets: TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN /
//    TWILIO_MESSAGING_SERVICE_SID (Firebase secrets, set by Kyle).
// ---------------------------------------------------------------------------
const twilio = require("twilio");

exports.sendStopAlert = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Sign-in required.");
  }
  const uid = context.auth.uid;
  const stopId = data.stopId;
  const alertKind = data.kind || "stop-alert"; // "stop-alert" | "possible-danger"
  if (!stopId) {
    throw new functions.https.HttpsError("invalid-argument", "stopId is required.");
  }

  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const serviceSid = process.env.TWILIO_MESSAGING_SERVICE_SID;
  if (!sid || !token || !serviceSid) {
    throw new functions.https.HttpsError(
        "failed-precondition",
        "Twilio is not configured. See docs/twilio-setup.md.",
    );
  }

  // TODO (deploy-time): load the driver's contacts + message template from
  // Firestore users/{uid}/profile/main (contacts with opt-in) and the stop
  // summary from users/{uid}/stops/{stopId}. Build the message from the
  // app's share-message templates (same wording as the share sheet).
  // Respect opt-outs recorded from STOP replies — never text a contact
  // who opted out.
  const client = twilio(sid, token);
  const contacts = data.contacts || []; // TODO: load from Firestore, not the caller
  const message = data.message || ""; // TODO: build server-side from templates

  const results = [];
  for (const to of contacts) {
    try {
      const msg = await client.messages.create({
        messagingServiceSid: serviceSid,
        to, body: message,
      });
      results.push({to, sid: msg.sid, status: "sent"});
    } catch (err) {
      results.push({to, status: "failed", error: String(err && err.message || err)});
    }
  }
  await logServerAction(uid, stopId, "sms-" + alertKind,
      results.every((r) => r.status === "sent") ? "sent" : "partial",
      JSON.stringify(results));
  return {results};
});
