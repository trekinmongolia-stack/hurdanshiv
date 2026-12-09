# ХурданШив — Mongolian Cyrillic touch-typing course

Live site: https://trekinmongolia-stack.github.io/hurdanshiv/

A static web app with no build step. Open `index.html` through any web server (for example `python3 -m http.server`) or upload the folder to any static host.

| File | What's in it |
|---|---|
| `js/layout.js` | Mongolian Cyrillic key map, the two number-row variants, finger assignments |
| `js/content.js` | Word list, sentences, proverbs, poem, the 32 lesson definitions, the drill generators and `LETTER_NAMES` (what is said aloud for each letter) |
| `js/engine.js` | Typing session engine, keyboard input, on-screen keyboard and hands, sounds, letters read aloud |
| `js/store.js` | Profiles, progress, settings. Saved in the browser's localStorage, and also to the claude.ai database when it runs as an artifact |
| `js/games.js` | The «Хурдан морь» horse race and the «Үг бороо» falling-words game |
| `js/app.js` | Screens: home, lessons, practice, speed test, progress, guide, settings, certificate |

To change lesson goals or add texts, edit `LESSONS`, `PROVERBS`, `MONGOLIA` and the other arrays in `js/content.js`.

In lessons 1–20 the next letter to type is read aloud before it is typed: at the start of a drill and straight after each key press, using the browser's own speech (Web Speech API), only where the device has a Mongolian voice. The speaking rate is `KS.voice.RATE` in `js/engine.js`. It can be switched off in Settings.
