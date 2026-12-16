# Happy Birthday Deepsheela ♡

A mobile-first, scroll-driven digital scrapbook built for Deepsheela's 22nd birthday (**18 December 2026, 12:40 PM IST**).

## Project Structure

```text
happy-birthday-deepsheela/
├── index.html
├── css/
│   ├── tokens.css       # Palette, typography, safe areas, heart cursor
│   ├── textures.css     # Watercolor blush, SVG paper grain, crumpled maroon, torn edges
│   └── components.css   # Countdown gate, vinyl, hero, 3D booklet, collage, envelope
├── js/
│   ├── config.js        # Target timestamp, track metadata, captions, alt texts
│   ├── main.js          # App entry, template mount on unlock, Lenis + ScrollTrigger
│   └── components/
│       ├── AudioProvider.js
│       ├── Book.js
│       ├── BookPage.js
│       ├── Collage.js
│       ├── CollageItem.js
│       ├── Confetti.js
│       ├── CountdownGate.js
│       ├── Envelope.js
│       ├── Footer.js
│       ├── Hero.js
│       ├── Letter.js
│       ├── ProgressHeart.js
│       ├── Vinyl.js
│       └── WaxSeal.js
└── assets/
    ├── img/             # 1.png .. 10.png
    └── audio/           # Drop MP3s here
```

## Adding the Music Files

Place the 4 audio tracks in `assets/audio/` with these exact filenames:

- `assets/audio/punchiri.mp3` — *Punchiri* (Eechuu, Suhas, Chris Wayne)
- `assets/audio/alfaaz.mp3` — *Alfaaz* (Hamza Malik, Zain Zohaib)
- `assets/audio/kalla-nikkiriye.mp3` — *Kalla Nikkiriye* (Sid Sriram, Govind Vasantha)
- `assets/audio/dilruba-dilnasheen.mp3` — *Dilruba Dilnasheen* (Rito Riba)

If any `.mp3` file is missing, the vinyl player automatically falls back to visual spinning + simulated progress without console errors.

## Running Locally

Because the site uses ES Modules (`type="module"`), serve it over HTTP rather than `file://`:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Countdown Behavior & Testing Flags

- The countdown is an **independent, non-blocking section** at the top of the page: she can see the live countdown and immediately scroll through the entire scrapbook (Hero, Booklet, Collage, Envelope) before `12:40 PM`.
- The target time is hardcoded in IST (`2026-12-18T12:40:00+05:30`) and computed from `Date.now()` (note: accuracy depends on the viewer device's system clock).
- **Developer preview flags** (URL query parameters):
  - `?preview=1` — hides the countdown section and opens directly at the Hero section.
  - `?countdown=10s` — sets a temporary target 10 seconds from load to test the `00:00:00` celebration.

## Deployment

This is a zero-build static site. Upload the entire folder directly to **Netlify**, **Vercel**, or **GitHub Pages**.
