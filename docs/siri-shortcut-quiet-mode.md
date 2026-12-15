# Siri Shortcut: quiet the phone before a stop

Draft recipe for Kyle to build on his iPhone (Dec 15, 2026). Modelled on
Robert Petersen's "I'm being pulled over" shortcut (Engadget, Dec 12,
2026): pause audio, lower brightness, turn on Do Not Disturb before
recording starts.

Why a shortcut at all: the StopSpeak web app cannot set system Do Not
Disturb, screen brightness, or system volume, and cannot pause music in
other apps. No web page can. The in-app half is F219 quiet mode (dims
the app screen during the stop; private Setup toggle, test). This
shortcut is the system-level half. The web app never claims to have
done any of this itself.

One deliberate difference from Petersen's version: **do not lower the
volume.** StopSpeak's speaking voice comes out of the same output as
music. Lowering system volume quiets the voice the officer needs to
hear. Pause the music instead; leave the volume where the voice
carries.

Do Not Disturb silences incoming calls and notification sounds. It does
not mute StopSpeak's voice (speech is media audio, not a notification),
and it does not block the emergency-contact drafts the app prepares —
those are outbound and still wait for your tap.

## Shortcut 1 — "I'm being pulled over"

Saying "Hey Siri, I'm being pulled over" runs it. Build it once:

1. Open the **Shortcuts** app.
2. Tap **+** (top right) to create a new shortcut.
3. Tap the name at the top, choose **Rename**, and name it exactly:
   **I'm being pulled over**
4. Tap **Add Action**, search **Set Focus**, and add it. Set it to:
   **Turn Do Not Disturb On** — and choose **Until I turn it off**
   (not a timer; a stop can run long).
5. Tap **+** / **Add Action**, search **Play/Pause**, and add it. Set it
   to **Pause** (not toggle — pause only, so it never starts music that
   was already off).
6. Add Action, search **Set Brightness**, add it, and set brightness to
   about **15%**. Low enough not to light up the car, high enough to
   read the screen.
7. Add Action, search **Open URL**, add it, and set the URL to
   **https://stopspeak.netlify.app/**
   (If StopSpeak is on your Home Screen and iOS lists it under
   **Open App**, use that instead — it opens the installed copy.)
8. Tap **Done**.

Order matters: quiet first, open StopSpeak last, so the phone is calm
before recording starts. Then tap **Start stop** in the app as usual —
the shortcut does not start the stop for you, and nothing records until
you do.

## Shortcut 2 — "The stop is over"

Restores the phone. Build it the same way:

1. Shortcuts app → **+** → rename to **The stop is over**.
2. Add **Set Focus** → **Turn Do Not Disturb Off**.
3. Add **Set Brightness** → about **60%** (or wherever you normally
   keep it; iOS auto-brightness takes over again from there).
4. Tap **Done**.

It deliberately does not resume music. Restarting audio is your call,
after you are safely back on the road.

## Test it parked

1. Play music, turn brightness up.
2. "Hey Siri, I'm being pulled over" — music pauses, screen dims, Do
   Not Disturb moon appears, StopSpeak opens.
3. Start a practice stop, hear the opening line at full volume.
4. End the stop, then "Hey Siri, the stop is over" — moon gone,
   brightness back.

If Siri mishears the phrase, rename Shortcut 1 to something she catches
every time ("Pulled over" works). The name is the voice trigger; pick
the one that never fails, not the cleverest one.
