"""Run with Python 3, Playwright, system chromium and ffprobe. No server needed."""
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright

html = Path(__file__).resolve().parents[1] / "local-prototype/index.html"
url = "http://127.0.0.1/local-prototype/"
blocked = set()


def intercept(route):
    request = route.request
    if request.url == url and request.resource_type == "document":
        return route.fulfill(path=html, content_type="text/html")
    blocked.add((request.method, request.resource_type, request.url.split("/")[2]))
    route.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium",
                                 args=["--disable-background-networking"])
    ctx = browser.new_context(service_workers="block", offline=True)
    ctx.route("**/*", intercept)
    ctx.route_web_socket("**/*", lambda ws: ws.close())
    ctx.add_init_script("""
      window.calls = [];
      const deny = name => () => { calls.push(name); throw Error(name); };
      navigator.geolocation.getCurrentPosition = deny('position');
      navigator.geolocation.watchPosition = deny('watch');
      navigator.share = deny('share');
      window.open = deny('open');
      navigator.credentials.get = deny('credentials');
      navigator.mediaDevices.getUserMedia = async ({video}) => {
        const ac = new AudioContext(), osc = ac.createOscillator();
        const dst = ac.createMediaStreamDestination();
        osc.connect(dst); osc.start(); await ac.resume();
        if (video) {
          const c = document.createElement('canvas'), g = c.getContext('2d');
          setInterval(() => g.fillRect(0,0,Math.random()*300,150), 50);
          dst.stream.addTrack(c.captureStream(12).getVideoTracks()[0]);
        }
        return dst.stream;
      };
    """)
    page = ctx.new_page()
    page.set_default_timeout(5000)
    page.on("pageerror", lambda e: print("page error", e))
    page.goto(url)
    for quality in ("audio", "standard"):
        page.evaluate("q => { profile.recordQuality=q; saveProfileNow(true) }", quality)
        assert page.evaluate("calls") == []
        page.reload()
        assert page.evaluate("profileComplete && profile.recordQuality") == quality
    print("profile OK", blocked)
    page.evaluate("""
      profile.recordVideo = 'on';
      stop = {incidentId:'qa', createdAt:Date.now(), persistedChunks:0,
              nextSeq:0, fallbackChunks:[]};
      if (canUpload(stop)) throw Error('upload enabled');
      pickMime = () => 'video/mp4';
      makeRecorder = stream => new MediaRecorder(stream,{mimeType:'video/webm'});
      startRecording(stop);
    """)
    page.wait_for_function("stop.recorder?.state === 'recording'")
    page.wait_for_timeout(900)
    page.evaluate("stop.recorder.stop()")
    page.wait_for_function("stop.persistedChunks === 1")
    assert page.evaluate("stop.mime.startsWith('video/webm')")
    with page.expect_download() as event:
        # Older saved metadata may still contain the requested format.
        page.evaluate("downloadRecording('qa','video/mp4',[],stop.createdAt)")
    download = event.value
    streams = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "stream=codec_type:format=format_name",
        "-of", "csv=p=0", download.path()], text=True)
    print(streams, download.suggested_filename)
    assert all(x in streams for x in ("audio", "video", "webm"))
    assert download.suggested_filename.endswith(".webm")
    page.evaluate("""
      window.attempts = {};
      const write = persistChunkOnce;
      persistChunkOnce = (s,i,b,p) => {
        attempts[i] = (attempts[i] || 0) + 1;
        if(i===1 && attempts[i]>1) return write(s,i,b,p);
        return Promise.reject(new DOMException('test','QuotaExceededError'));
      };
      saveChunk(stop,new Blob(['A']));
      saveChunk(stop,new Blob(['B']));
    """)
    page.wait_for_function("stop.persistedChunks===2 && stop.quotaHit")
    assert page.evaluate("attempts") == {"1": 2, "2": 2}
    with page.expect_download() as event:
        page.evaluate("downloadRecording('qa',stop.mime,stop.fallbackChunks,stop.createdAt)")
    assert event.value.path().read_bytes() == download.path().read_bytes() + b"AB"
    print("retry and fallback OK", blocked)
    assert page.evaluate("calls") == []
    # Google Identity Services should load only on explicit Connect.
    external = {entry for entry in blocked if entry[2] != "127.0.0.1"}
    assert external <= {
        ("GET", "stylesheet", "fonts.googleapis.com"),
        ("GET", "stylesheet", "unpkg.com"),
        ("GET", "script", "unpkg.com"),
    }, external
    browser.close()
