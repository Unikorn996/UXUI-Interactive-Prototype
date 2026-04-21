# Language Learning App — Interactive Prototype

Mobile-sized interactive prototype (iPhone 14 Pro reference) based on the provided wireframes.

## Pages

- `landing.html` — Landing (“tap anywhere to start”)
- `learning.html` — Learning (context + one‑tap choices)
- `anchor.html` — Cognitive Anchor / Paused (“Welcome back” + “Lesson Paused” + Resume)
- `mastered.html` — Mastered summary

`index.html` is the landing entry (so you can serve the folder root without redirects).

## Run locally

From this folder:

```bash
python3 -m http.server 5173
```

Then open `http://localhost:5173/`.

## Project structure

- `css/styles.css` — all styling (high contrast, big tap targets)
- `js/state.js` — state persistence + navigation (localStorage)
- `js/pages/*.js` — per-page rendering + interactions
- `js/lesson.js` — sample lesson content

## Notes

- **State persistence**: progress is saved in `localStorage`; Resume returns to the active question.
- **Auto-pause (optional)**: when enabled, the app pauses on tab blur/visibility change and routes to `anchor.html`.

