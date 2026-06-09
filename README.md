# ☾ Lucid — Dream Interpretation App

A beautiful, self-contained web app for recording and interpreting your dreams. No build step, no server, no API keys — everything runs in your browser and your dreams never leave your device.

## Features

- **Dream interpretation engine** — describe your dream and get an interpretation built from a curated dictionary of 28 classic dream symbols (flying, falling, teeth, water, being chased, snakes, houses, and more).
- **Three interpretation lenses** — read your dream through a **Jungian** (archetypes & the self), **Freudian** (desires & the unconscious), or **Practical** (everyday life) lens, or get a **Balanced** blend of all three.
- **Emotional landscape analysis** — the app scans your dream's language for fear, joy, sadness, anger, and wonder, factors in how you felt on waking, and visualizes the emotional mix.
- **Reflection questions** — every interpretation ends with tailored questions to help you connect the dream to your waking life.
- **Dream journal** — save dreams to a private journal (browser `localStorage`), search past entries, re-interpret old dreams, and see which symbols recur most across your dream life.
- **Dreamy UI** — a twinkling starfield, glassmorphism cards, and a moonlit color palette.

## Getting started

Just open `index.html` in a browser:

```bash
# from the project root — any static server works, or open the file directly
python3 -m http.server 8000
# then visit http://localhost:8000
```

## How it works

| File | Purpose |
|---|---|
| `index.html` | App structure: dream entry form, interpretation result, journal |
| `styles.css` | Night-sky theme, starfield animation, responsive layout |
| `symbols.js` | The symbol dictionary (28 symbols × 3 lenses), emotion lexicon, and reflection questions |
| `app.js` | Interpretation engine, tone analysis, rendering, and the localStorage journal |

The engine matches your dream text against symbol keywords using word-boundary regexes, scores emotional tone against a lexicon (weighted by your reported waking mood), and composes a narrative interpretation from the strongest matches under your chosen lens.

## A note on interpretation

Dream interpretation is reflective, not predictive. Lucid is a mirror for self-exploration — only you know what your dreams truly mean.
