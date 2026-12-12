/**
 * StopSpeak — Firebase Cloud Functions.
 *
 * ═══════════════════════════════════════════════════════════════════
 * CODE COMPLETE — NOT DEPLOYED. DO NOT TREAT AS LIVE.
 * ═══════════════════════════════════════════════════════════════════
 * The three deploy-time TODOs were finished Dec 10, 2026 (v12u):
 *   1. appendStopToSheets reads the driver's Sheet ID from Firestore
 *      users/{uid}/integrations/sheets { spreadsheetId }.
 *   2. uploadToDrive is a real resumable Drive upload (Drive API v3,
 *      drive.file scope only), streaming recording files from Cloud
 *      Storage in 8 MB chunks — never loading a whole recording into
 *      memory.
 *   3. The silent-check-in escalation path is wired: duress check-ins
 *      and missed deadlines both call sendStopAlertInternal, and
 *      sendStopAlert loads contacts + message wording from Firestore
 *      instead of trusting anything the caller sends.
 * What is still NOT done: `npm install` output is local only, no
 * secrets have been set, and nothing has been deployed or tested
 * against the real Firebase project. Deploy needs Kyle (see
 * functions/README.md deploy checklist). Contains NO secrets.
 *
 *   Deploy: `firebase deploy --only functions` from the repo root,
 *   run by Kyle (or by an agent with Kyle's explicit tap).
 *   Live test after deploy: one Sheets row, one Drive upload, one
 *   test SMS to Kyle's own verified number.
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
 * - Server SMS goes ONLY to contacts the driver saved in their own
 *   profile, and ONLY over SMS (Twilio). Contacts whose channel is
 *   WhatsApp / Signal / Telegram / Messenger / email are skipped with
 *   a logged reason — those channels can only be opened from the
 *   phone's share sheet, never sent by a server.
 * - Location is included in a server message ONLY when the driver's
 *   profile says shareLocation === "yes" — same rule as the app's
 *   alertLocation(). A missed check-in still sends without location
 *   rather than leaking it.
 */

const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();

// The public Google OAuth Client ID for the StopSpeak Web client
// (same value wired into index.html as GOOGLE_OAUTH_CLIENT_ID —
// public by design, like the Firebase apiKey). The client SECRET is
// NOT here: it lives in the Firebase secret GOOGLE_OAUTH_CLIENT_SECRET,
// set by Kyle from Google Cloud Console (see functions/README.md).
const GOOGLE_OAUTH_CLIENT_ID = process.env.GOOGLE_OAUTH_CLIENT_ID ||
  "983849907639-dch27371enagrib45nsvd2cdap5mlsdv.apps.googleusercontent.com";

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

/** Build an authenticated Google OAuth2 client from the stored refresh
 *  token (Firebase secret). Exchanging it needs the OAuth client's
 *  secret too — also a Firebase secret, never in the repo. Returns the
 *  client; callers use oauth2.getAccessToken() for a short-lived token. */
function getGoogleOAuth2() {
  const refreshToken = process.env.GOOGLE_OAUTH_REFRESH_TOKEN;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  if (!refreshToken) {
    throw new functions.https.HttpsError(
        "failed-precondition",
        "Google Drive / Sheets is not connected for this driver. " +
        "Connect in Setup first (server phase).",
    );
  }
  if (!clientSecret) {
    throw new functions.https.HttpsError(
        "failed-precondition",
        "Server Google OAuth is not configured (missing client secret). " +
        "See functions/README.md.",
    );
  }
  const {google} = require("googleapis");
  const oauth2 = new google.auth.OAuth2(
      GOOGLE_OAUTH_CLIENT_ID, clientSecret);
  oauth2.setCredentials({refresh_token: refreshToken});
  return oauth2;
}

/** The driver's saved profile (users/{uid}/profile/main) — the same
 *  fields the app writes: contactName/contactPhone/contactChannel,
 *  contactName2/contactPhone2/contactChannel2, shareLocation, and the
 *  per-contact share lists. Returns {} when no profile is saved. */
async function loadProfile(uid) {
  const snap = await db.doc(`users/${uid}/profile/main`).get();
  return snap.exists ? snap.data() : {};
}

/** SMS contacts from the saved profile only — never from the caller.
 *  Each entry: { name, phone }. Contacts whose saved channel is not
 *  SMS are returned in `skipped` with the reason, so the log is honest
 *  about who was NOT texted and why. */
function smsContactsFromProfile(profile) {
  const contacts = [];
  const skipped = [];
  const pairs = [
    {name: profile.contactName, phone: profile.contactPhone,
      channel: profile.contactChannel || "sms"},
    {name: profile.contactName2, phone: profile.contactPhone2,
      channel: profile.contactChannel2 || "sms"},
  ];
  for (const p of pairs) {
    if (!p.name || !String(p.name).trim()) continue;
    if (!p.phone || !String(p.phone).trim()) {
      skipped.push({name: String(p.name).trim(),
        reason: "no phone number saved"});
      continue;
    }
    if (p.channel !== "sms") {
      skipped.push({name: String(p.name).trim(), phone: String(p.phone).trim(),
        reason: "channel is " + p.channel +
        " — server can only send SMS; other channels need the phone's share sheet"});
      continue;
    }
    contacts.push({name: String(p.name).trim(),
      phone: String(p.phone).trim()});
  }
  return {contacts, skipped};
}

/** Has this phone number opted out of StopSpeak SMS? Checked before
 *  every send. Twilio STOP replies are handled by Twilio itself
 *  (carrier-level opt-out, error 21610 on send) — when that error
 *  comes back we record it here so the next send skips the number
 *  without even trying. */
async function isOptedOut(uid, phone) {
  const snap = await db.doc(
      `users/${uid}/optOuts/${encodeURIComponent(phone)}`).get();
  return snap.exists;
}

async function recordOptOut(uid, phone, reason) {
  await db.doc(`users/${uid}/optOuts/${encodeURIComponent(phone)}`).set({
    phone, reason: reason || "Twilio 21610 (STOP reply)",
    at: admin.firestore.FieldValue.serverTimestamp(),
  });
}

/** Location text for a server message, honouring the driver's own
 *  shareLocation choice — same rule as the app's alertLocation().
 *  Returns "" when location sharing is off or nothing is known. */
function serverLocationText(profile, stop, checkin) {
  if (profile.shareLocation !== "yes") return "";
  if (stop && stop.lat != null && stop.lon != null) {
    return " Location: " + Number(stop.lat).toFixed(5) + ", " +
      Number(stop.lon).toFixed(5) + " https://maps.google.com/?q=" +
      Number(stop.lat).toFixed(5) + "," + Number(stop.lon).toFixed(5);
  }
  if (stop && stop.locationText) return " Location: " + stop.locationText;
  if (checkin && checkin.lastKnownLocation) {
    const l = checkin.lastKnownLocation;
    if (typeof l === "string") return " Last known location: " + l;
    if (l.lat != null && l.lon != null) {
      return " Last known location: " + Number(l.lat).toFixed(5) + ", " +
        Number(l.lon).toFixed(5);
    }
  }
  return " Location: not available yet.";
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
//    Sheet ID: read from Firestore users/{uid}/integrations/sheets
//    { spreadsheetId } — saved by the app when the driver connects
//    Sheets in Setup. Never accepted from the caller: a caller-supplied
//    ID could write the driver's stop into someone else's Sheet.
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

  // Driver's Sheet ID from Firestore — never from the caller.
  const integSnap = await db.doc(`users/${uid}/integrations/sheets`).get();
  const spreadsheetId = integSnap.exists ? integSnap.data().spreadsheetId : null;
  if (!spreadsheetId) {
    throw new functions.https.HttpsError(
        "failed-precondition",
        "Sheets not connected for this driver. Connect in Setup first.",
    );
  }

  const oauth2 = getGoogleOAuth2();
  const sheets = google.sheets({version: "v4", auth: oauth2});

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
//    Drive API v3 files.create with a manual resumable upload session.
//    Scope: drive.file ONLY. Files go into a "StopSpeak" folder the app
//    created (drive.file can only touch files the app created or the
//    user picked — so the app creates its own folder; it cannot write
//    into an arbitrary pre-existing folder unless the driver picks it
//    via the Drive picker). Inside it, one timestamped subfolder per
//    stop, e.g. StopSpeak/2026-12-10_21-04_stop-<id>/.
//
//    Files come from Cloud Storage (the phone's recording chunks at
//    users/{uid}/incidents/{stopId}/chunk-######.mp4) and are streamed
//    to Drive in 8 MB chunks — a ~30 MB recording is never loaded
//    whole into memory. Optional plain-text files (stop log, report
//    card text) can be passed as data.textFiles [{name, mimeType,
//    content}]; a formatted PDF report card is NOT generated here —
//    the phone generates it, and uploading it is queued until it does.
//
//    Sharing is NEVER changed here — the driver shares from Drive.
// ---------------------------------------------------------------------------

/** Find the app's "StopSpeak" folder in the driver's Drive, or create
 *  it (drive.file scope: the app can only see files it created). */
async function findOrCreateDriveFolder(drive, name, parentId) {
  let q = "name='" + name.replace(/'/g, "\\'") + "' and " +
    "mimeType='application/vnd.google-apps.folder' and trashed=false";
  if (parentId) q += " and '" + parentId + "' in parents";
  const found = await drive.files.list({
    q, spaces: "drive", fields: "files(id,name)", pageSize: 5,
  });
  if (found.data.files && found.data.files.length) {
    return found.data.files[0].id;
  }
  const created = await drive.files.create({
    requestBody: {
      name,
      mimeType: "application/vnd.google-apps.folder",
      ...(parentId ? {parents: [parentId]} : {}),
    },
    fields: "id",
  });
  return created.data.id;
}

/** Resumable upload of one file to Drive. `source` is either a
 *  Readable stream (recording from Cloud Storage) or a Buffer
 *  (small text file). Uploads in 8 MB chunks; a failed chunk retries
 *  from the last byte Drive confirmed (308 + Range header). Returns
 *  the created file's { id, name, webViewLink }. */
async function resumableDriveUpload(accessToken, metadata, source) {
  // 1. Open the resumable session.
  const initRes = await fetch(
      "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable",
      {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + accessToken,
          "Content-Type": "application/json; charset=UTF-8",
          "X-Upload-Content-Type": metadata.mimeType,
        },
        body: JSON.stringify({
          name: metadata.name,
          mimeType: metadata.mimeType,
          parents: metadata.parents,
        }),
      },
  );
  if (!initRes.ok) {
    throw new Error("Drive resumable session failed: " + initRes.status +
      " " + (await initRes.text()).slice(0, 300));
  }
  const sessionUri = initRes.headers.get("location");
  if (!sessionUri) throw new Error("Drive gave no resumable session URI.");

  // 2. Feed the source in 8 MB chunks. totalSize is known for Buffers;
  //    for streams we learn it only at the end, so the last chunk
  //    carries the final Content-Range with the true total.
  const CHUNK = 8 * 1024 * 1024;
  let uploaded = 0; // bytes Drive has confirmed
  let pending = Buffer.alloc(0);
  const totalSize = Buffer.isBuffer(source) ? source.length : null;

  async function putChunk(chunk, isLast, total) {
    const start = uploaded;
    const end = uploaded + chunk.length - 1;
    // A zero-length final chunk (file ended exactly on a chunk
    // boundary) completes with "bytes */total", not a ranged PUT.
    const range = (chunk.length === 0 && isLast) ?
      "bytes */" + total :
      "bytes " + start + "-" + end + "/" + (isLast ? total : "*");
    const res = await fetch(sessionUri, {
      method: "PUT",
      headers: {
        "Content-Length": String(chunk.length),
        "Content-Range": range,
      },
      body: chunk,
    });
    if (res.status === 308) {
      // Incomplete — Drive says how far it got; resume from there.
      const rangeHeader = res.headers.get("range");
      if (rangeHeader) {
        const m = /bytes=0-(\d+)/.exec(rangeHeader);
        if (m) uploaded = parseInt(m[1], 10) + 1;
      } else {
        uploaded = end + 1;
      }
      return false;
    }
    if (res.status === 200 || res.status === 201) {
      uploaded = end + 1;
      return await res.json(); // created file resource
    }
    throw new Error("Drive chunk upload failed: " + res.status +
      " " + (await res.text()).slice(0, 300));
  }

  async function feed(buf, isLast) {
    pending = Buffer.concat([pending, buf]);
    while (pending.length >= CHUNK) {
      const chunk = pending.subarray(0, CHUNK);
      pending = pending.subarray(CHUNK);
      const result = await putChunk(chunk, false, totalSize);
      if (result) return result;
    }
    if (isLast) {
      if (pending.length === 0 && uploaded > 0) {
        // File ended exactly on a chunk boundary and the last chunk
        // was already sent as non-final — Drive still waits for the
        // final range, so complete with an empty final PUT.
        return await putChunk(Buffer.alloc(0), true,
            totalSize === null ? uploaded : totalSize);
      }
      const total = totalSize === null ? uploaded + pending.length : totalSize;
      const result = await putChunk(pending, true, total);
      pending = Buffer.alloc(0);
      return result;
    }
    return null;
  }

  if (Buffer.isBuffer(source)) {
    const result = await feed(source, true);
    if (!result || !result.id) throw new Error("Drive upload returned no file.");
    return {id: result.id, name: result.name,
      webViewLink: result.webViewLink};
  }

  // Stream: pull chunk by chunk so memory stays flat.
  for await (const piece of source) {
    const result = await feed(Buffer.from(piece), false);
    if (result) return {id: result.id, name: result.name,
      webViewLink: result.webViewLink};
  }
  const result = await feed(Buffer.alloc(0), true);
  if (!result || !result.id) throw new Error("Drive upload returned no file.");
  return {id: result.id, name: result.name, webViewLink: result.webViewLink};
}

exports.uploadToDrive = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Sign-in required.");
  }
  const uid = context.auth.uid;
  const stopId = data.stopId;
  if (!stopId) {
    throw new functions.https.HttpsError("invalid-argument", "stopId is required.");
  }

  // What to upload. Recording chunks are named by the phone as Cloud
  // Storage paths under the driver's own folder — nothing outside
  // users/{uid}/ is ever read.
  const files = Array.isArray(data.files) ? data.files : [];
  const textFiles = Array.isArray(data.textFiles) ? data.textFiles : [];
  if (!files.length && !textFiles.length) {
    throw new functions.https.HttpsError(
        "invalid-argument",
        "Nothing to upload: pass files (Cloud Storage paths) or textFiles.",
    );
  }

  const oauth2 = getGoogleOAuth2();
  const {token: accessToken} = await oauth2.getAccessToken();
  if (!accessToken) {
    throw new functions.https.HttpsError(
        "failed-precondition", "Could not get a Google access token.");
  }
  const drive = google.drive({version: "v3", auth: oauth2});
  const bucket = admin.storage().bucket();

  try {
    const rootId = await findOrCreateDriveFolder(drive, "StopSpeak", null);
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
    const folderId = await findOrCreateDriveFolder(
        drive, stamp + "_stop-" + stopId, rootId);

    const uploaded = [];

    for (const f of files) {
      if (!f.storagePath || !f.name) {
        throw new functions.https.HttpsError("invalid-argument",
            "Each file needs storagePath and name.");
      }
      // Safety: only the driver's own incident folder.
      if (!f.storagePath.startsWith("users/" + uid + "/")) {
        throw new functions.https.HttpsError("permission-denied",
            "storagePath is outside this driver's folder.");
      }
      const stream = bucket.file(f.storagePath).createReadStream();
      const done = await resumableDriveUpload(accessToken, {
        name: f.name,
        mimeType: f.mimeType || "video/mp4",
        parents: [folderId],
      }, stream);
      uploaded.push({...done, storagePath: f.storagePath});
    }

    for (const t of textFiles) {
      if (!t.name || typeof t.content !== "string") {
        throw new functions.https.HttpsError("invalid-argument",
            "Each textFile needs name and string content.");
      }
      const done = await resumableDriveUpload(accessToken, {
        name: t.name,
        mimeType: t.mimeType || "text/plain",
        parents: [folderId],
      }, Buffer.from(t.content, "utf8"));
      uploaded.push(done);
    }

    // Record Drive file IDs + links on the stop so the app can offer
    // "Open in Drive" and "Copy Drive link" buttons.
    await stopDocRef(uid, stopId).set({
      driveFiles: uploaded,
      driveFolderId: folderId,
      driveUploadedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, {merge: true});
    await logServerAction(uid, stopId, "drive", "saved",
        uploaded.length + " file(s) uploaded to Drive folder " + folderId +
        ": " + uploaded.map((f) => f.name).join(", "));
    return {status: "saved", files: uploaded};
  } catch (err) {
    // Never claim "uploaded" until Drive confirms. The phone keeps
    // the files locally and retries.
    await logServerAction(uid, stopId, "drive", "failed",
        String(err && err.message || err).slice(0, 500));
    throw new functions.https.HttpsError(
        "internal", "Drive upload failed: " +
        String(err && err.message || err).slice(0, 300));
  }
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
//      alert — via Twilio SMS (sendStopAlertInternal), because only the
//      server can act while the phone is locked, closed, or taken.
//    - Signal loss does NOT cancel the timer: the server keeps running
//      on the last known location, labelled honestly stale.
//    - A duress word / duress PIN checks in as "safe" on the phone but
//      ESCALATES server-side — the phone must never show that it did.
// ---------------------------------------------------------------------------

function requireStopId(data) {
  const stopId = data && data.stopId;
  if (typeof stopId !== "string" || !stopId.trim() ||
      stopId.includes("/") || stopId.length > 256) {
    throw new functions.https.HttpsError(
        "invalid-argument", "A valid stopId is required.");
  }
  return stopId;
}

function isDuressStatus(status) {
  return typeof status === "string" && status.startsWith("duress");
}

function escalationOutcome(results, duress) {
  const prefix = duress ? "duress-" : "";
  const sent = results.filter((result) => result.status === "sent").length;
  if (!sent) {
    return prefix + (results.some((result) => result.status === "failed")
      ? "escalation-failed" : "escalation-skipped");
  }
  return prefix + (results.some((result) => result.status === "failed")
    ? "escalation-partial" : "escalated");
}

// Finish only the claim this worker owns. A newer duress claim must
// survive completion of an older deadline worker.
async function finishEscalation(ref, claimedStatus, status, results) {
  return db.runTransaction(async (transaction) => {
    const snap = await transaction.get(ref);
    if (!snap.exists || snap.data().status !== claimedStatus) return false;
    transaction.update(ref, {
      status, dispatchResults: results || [],
      dispatchFinishedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return true;
  });
}

exports.startSilentCheckIn = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Sign-in required.");
  }
  const uid = context.auth.uid;
  const stopId = requireStopId(data);
  const windowMinutes = data.windowMinutes == null ? 15 : data.windowMinutes;
  if (![5, 15, 30].includes(windowMinutes)) {
    throw new functions.https.HttpsError(
        "invalid-argument", "windowMinutes must be 5, 15, or 30.");
  }
  const ref = db.doc(`users/${uid}/checkins/${stopId}`);
  await db.runTransaction(async (transaction) => {
    const existing = await transaction.get(ref);
    // Retrying an incident must preserve its original deadline and
    // any check-in, duress, or dispatch outcome already recorded.
    if (existing.exists) return;
    transaction.set(ref, {
      stopId, uid, windowMinutes,
      deadline: admin.firestore.Timestamp.fromMillis(
          Date.now() + windowMinutes * 60 * 1000),
      status: "armed",
      lastKnownLocation: data.location || null,
      locationStaleAt: null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });
  return {status: "armed"};
});

exports.silentCheckIn = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Sign-in required.");
  }
  const uid = context.auth.uid;
  const stopId = requireStopId(data);
  const ref = db.doc(`users/${uid}/checkins/${stopId}`);
  const claimed = await db.runTransaction(async (transaction) => {
    const snap = await transaction.get(ref);
    if (!snap.exists) {
      throw new functions.https.HttpsError("not-found", "No armed check-in.");
    }
    const status = snap.data().status;
    if (isDuressStatus(status)) return false;
    if (data.duress === true) {
      transaction.update(ref, {
        status: "duress-sending",
        duressAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return true;
    }
    // A dispatch already in progress cannot be recalled. Preserve its
    // state and record when the late check-in arrived.
    transaction.update(ref, {
      ...(status === "armed" || status === "checked-in"
        ? {status: "checked-in"} : {}),
      checkedInAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return false;
  });
  if (claimed) {
    let results = [];
    let status = "duress-escalation-failed";
    let detail = "";
    try {
      const dispatch = await sendStopAlertInternal(
          uid, stopId, "possible-danger", true);
      results = dispatch.results;
      status = escalationOutcome(results, true);
    } catch (err) {
      detail = String(err && err.message || err).slice(0, 500);
    }
    await finishEscalation(ref, "duress-sending", status, results);
    await logServerAction(uid, stopId, "checkin", status, detail);
  }
  // Both safe and duress return the same ordinary confirmation.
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
        const c = await db.runTransaction(async (transaction) => {
          const snap = await transaction.get(doc.ref);
          if (!snap.exists) return null;
          const current = snap.data();
          if (current.status !== "armed" ||
              current.deadline.toMillis() > now.toMillis()) return null;
          transaction.update(doc.ref, {status: "escalating"});
          return current;
        });
        if (!c) continue;
        let results = [];
        let status = "escalation-failed";
        let detail = "";
        try {
          const dispatch = await sendStopAlertInternal(
              c.uid, c.stopId, "possible-danger", false);
          results = dispatch.results;
          status = escalationOutcome(results, false);
          detail = `Deadline ${c.deadline.toDate().toISOString()} passed with no check-in.`;
        } catch (err) {
          detail = String(err && err.message || err).slice(0, 500);
        }
        // Never re-arm automatically after an ambiguous provider or
        // database failure. The dispatch may already have been accepted.
        if (await finishEscalation(doc.ref, "escalating", status, results)) {
          await logServerAction(c.uid, c.stopId, "checkin", status, detail);
        }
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
//
//    Contacts and message wording come from Firestore, never from the
//    caller: a caller-supplied contact list could text anyone, and a
//    caller-supplied message could say anything. The server loads the
//    driver's saved profile (users/{uid}/profile/main) and the stop
//    (users/{uid}/stops/{stopId}) and builds the message from the same
//    wording the app's share sheet uses.
// ---------------------------------------------------------------------------
const twilio = require("twilio");

/** Shared send path for the callable and the check-in sweep.
 *  kind: "stop-alert" | "possible-danger". duress: true when the
 *  escalation was triggered by a duress signal (logged, never shown
 *  on the phone). Returns { results, skipped } — every contact gets
 *  an explicit sent / failed / skipped entry. */
async function sendStopAlertInternal(uid, stopId, kind, duress) {
  const alertKind = kind || "stop-alert";
  const profile = await loadProfile(uid);
  const stopSnap = await stopDocRef(uid, stopId).get();
  const stop = stopSnap.exists ? stopSnap.data() : null;
  let checkin = null;
  try {
    const cSnap = await db.doc(`users/${uid}/checkins/${stopId}`).get();
    if (cSnap.exists) checkin = cSnap.data();
  } catch (e) { /* check-in doc is optional; proceed without it */ }

  const {contacts, skipped} = smsContactsFromProfile(profile);
  if (!contacts.length) {
    throw new Error("No SMS contact saved in the driver's profile.");
  }

  // Build the message server-side, same wording as the app's share
  // sheet (alertMessage() / possible-danger draft in index.html).
  let message;
  const locText = serverLocationText(profile, stop, checkin);
  if (duress) {
    message = "StopSpeak: I entered my duress check-in word or code. " +
      "The safe confirmation on my phone may have been made under pressure. " +
      "Please try to reach me by voice or video. A later safe mark on the phone " +
      "does not clear this duress alert." +
      (locText ? " Last known location: " +
        locText.replace(/^ Location: /, "") + "." : "") +
      " Do not confront anyone.";
  } else if (alertKind === "possible-danger") {
    const since = (stop && stop.notSafeFlippedAt) ||
      (checkin && checkin.deadline &&
        checkin.deadline.toDate().toISOString()) || "";
    message = "StopSpeak: I have not marked myself safe yet." +
      (since ? " My status is now \u201cnot confirmed safe \u2014 in possible " +
        "danger\u201d since " + since + "." : " My check-in window passed " +
        "with no safe mark.") +
      (locText ? " Last known location: " + locText.replace(/^ Location: /, "") + "." : "") +
      " This is NOT confirmed danger.";
  } else {
    const started = (stop && (stop.startedClock || stop.startedAt)) || "";
    const duration = (stop && stop.duration) || "";
    message = "StopSpeak: I am in a traffic stop." +
      (started ? " Started " + started + "." : "") +
      (duration ? " Stopwatch " + duration + "." : "") +
      locText + " Please check on me.";
  }

  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const serviceSid = process.env.TWILIO_MESSAGING_SERVICE_SID;
  if (!sid || !token || !serviceSid) {
    throw new Error(
        "Twilio is not configured. See docs/twilio-setup.md.",
    );
  }

  const client = twilio(sid, token);
  const results = [];
  for (const c of contacts) {
    if (await isOptedOut(uid, c.phone)) {
      results.push({to: c.phone, name: c.name, status: "skipped",
        reason: "opted out of StopSpeak SMS"});
      continue;
    }
    try {
      const msg = await client.messages.create({
        messagingServiceSid: serviceSid,
        to: c.phone, body: message,
      });
      results.push({to: c.phone, name: c.name, sid: msg.sid, status: "sent"});
    } catch (err) {
      const code = err && err.code;
      if (code === 21610) {
        // Twilio: number opted out via STOP. Record it, never retry.
        await recordOptOut(uid, c.phone, "Twilio 21610 (STOP reply)");
        results.push({to: c.phone, name: c.name, status: "skipped",
          reason: "opted out (STOP reply)"});
      } else {
        results.push({to: c.phone, name: c.name, status: "failed",
          error: String(err && err.message || err).slice(0, 300)});
      }
    }
  }
  const sent = results.filter((result) => result.status === "sent").length;
  const failed = results.some((result) => result.status === "failed");
  const dispatchStatus = sent
    ? (failed ? "partial" : "sent")
    : (failed ? "failed" : "skipped");
  await logServerAction(uid, stopId, "sms-" + alertKind,
      dispatchStatus,
      JSON.stringify({duress: !!duress, results, skipped}));
  return {results, skipped};
}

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

  try {
    const {results, skipped} = await sendStopAlertInternal(
        uid, stopId, alertKind, false);
    return {results, skipped};
  } catch (err) {
    if (err instanceof functions.https.HttpsError) throw err;
    throw new functions.https.HttpsError("failed-precondition", err.message);
  }
});
