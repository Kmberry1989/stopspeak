#!/usr/bin/env bash
# StopSpeak — get a Google OAuth refresh token on your own Mac.
#
# Why this exists: the OAuth Playground route died on clipboard pain —
# the cloud browser can't hand values to your clipboard, and Google only
# shows a client secret once, at creation. This script runs the same
# authorization-code flow locally: your own Chrome + your own Terminal,
# where copy/paste works normally.
#
# Prerequisites (one-time):
#   1. In Google Cloud Console, project just-genius-423911-r8, open the
#      "StopSpeak Web" OAuth client and add this Authorized redirect URI:
#        http://127.0.0.1:8080
#      (Leave the existing URIs alone.)
#   2. In the same client, make sure you have a client secret whose full
#      value you can copy — "Add secret" creates one and shows it once.
#      Google allows max 2 secrets; if Add is disabled, delete an old
#      unused one first (the 7:56 AM / 8:17 AM Dec 10 secrets were never
#      used anywhere and their values were never saved).
#
# Run:  bash scripts/get-google-refresh-token.sh
#   (from the stopspeak repo on your Mac; needs python3, curl, and `open`.)
# The script prints the refresh token at the end. It never writes the
# client secret or the refresh token to disk — the secret is read with
# hidden input and lives only in memory for this one run.
#
# Then, in Terminal in ~/stopspeak:
#   firebase functions:secrets:set GOOGLE_OAUTH_CLIENT_SECRET
#   firebase functions:secrets:set GOOGLE_OAUTH_REFRESH_TOKEN
#   firebase deploy --only functions

set -u

CLIENT_ID="983849907639-dch27371enagrib45nsvd2cdap5mlsdv.apps.googleusercontent.com"
REDIRECT_URI="http://127.0.0.1:8080"
SCOPE="https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/spreadsheets"

command -v python3 >/dev/null || { echo "python3 is required but not found."; exit 1; }
command -v curl >/dev/null || { echo "curl is required but not found."; exit 1; }

# 1. Client secret — hidden input, never echoed, never saved.
printf "Paste the StopSpeak Web client secret (input is hidden, press Enter when done): "
read -rs CLIENT_SECRET
printf "\n"
if [ -z "$CLIENT_SECRET" ]; then
  echo "No secret entered. Exiting."
  exit 1
fi

# 2. Tiny local listener to catch Google's ?code= redirect.
CODE_FILE="$(mktemp)"
python3 - "$CODE_FILE" <<'PY' &
import http.server, sys, urllib.parse
code_file = sys.argv[1]
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        if "code" in q:
            open(code_file, "w").write(q["code"][0])
            body = b"<h1>StopSpeak: signed in. You can close this tab and go back to Terminal.</h1>"
        elif "error" in q:
            open(code_file, "w").write("ERROR:" + q["error"][0])
            body = b"<h1>StopSpeak: Google returned an error. Close this tab and check Terminal.</h1>"
        else:
            body = b"<h1>StopSpeak: waiting for Google...</h1>"
        self.send_response(200)
        self.send_header("Content-Type", "text/html")
        self.end_headers()
        self.wfile.write(body)
    def log_message(self, *a):
        pass
http.server.HTTPServer(("127.0.0.1", 8080), H).serve_forever()
PY
LISTENER_PID=$!
trap 'kill $LISTENER_PID 2>/dev/null; rm -f "$CODE_FILE"' EXIT
sleep 1
kill -0 $LISTENER_PID 2>/dev/null || { echo "Could not listen on 127.0.0.1:8080 — is something else using that port? Exiting."; exit 1; }

# 3. Build the authorization URL and open it in your browser.
AUTH_URL="$(python3 - "$CLIENT_ID" "$REDIRECT_URI" "$SCOPE" <<'PY'
import sys, urllib.parse
params = {
    "client_id": sys.argv[1],
    "redirect_uri": sys.argv[2],
    "response_type": "code",
    "scope": sys.argv[3],
    "access_type": "offline",
    "prompt": "consent",
}
print("https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode(params))
PY
)"
echo "Opening Google sign-in in your browser..."
open "$AUTH_URL"
echo "Sign in as kylematthewberry@gmail.com, click Continue past the"
echo "unverified-app warning, and Allow the Drive + Sheets access."
echo "Waiting for Google to send the code back to this Mac (up to 5 minutes)..."

for _ in $(seq 1 300); do
  [ -s "$CODE_FILE" ] && break
  sleep 1
done
CODE="$(cat "$CODE_FILE" 2>/dev/null)"
if [ -z "$CODE" ]; then
  echo "Timed out waiting for the code. Exiting."
  exit 1
fi
case "$CODE" in
  ERROR:*) echo "Google returned an error: ${CODE#ERROR:}"; exit 1 ;;
esac

# 4. Exchange the code for tokens.
RESP="$(curl -s -X POST https://oauth2.googleapis.com/token \
  --data-urlencode "code=${CODE}" \
  --data-urlencode "client_id=${CLIENT_ID}" \
  --data-urlencode "client_secret=${CLIENT_SECRET}" \
  --data-urlencode "redirect_uri=${REDIRECT_URI}" \
  --data-urlencode "grant_type=authorization_code")"
REFRESH="$(printf '%s' "$RESP" | python3 -c "import sys, json; d=json.load(sys.stdin); print(d.get('refresh_token',''))" 2>/dev/null)"
if [ -z "$REFRESH" ]; then
  echo "Token exchange failed. Google said:"
  printf '%s\n' "$RESP" | python3 -m json.tool 2>/dev/null || printf '%s\n' "$RESP"
  exit 1
fi

echo ""
echo "Done. Your refresh token is:"
echo "$REFRESH"
echo ""
echo "Next, in Terminal in ~/stopspeak:"
echo "  firebase functions:secrets:set GOOGLE_OAUTH_CLIENT_SECRET   (paste the same secret again)"
echo "  firebase functions:secrets:set GOOGLE_OAUTH_REFRESH_TOKEN    (paste the token above)"
echo "  firebase deploy --only functions"
echo "Then live-test one Sheets row and one Drive upload."
