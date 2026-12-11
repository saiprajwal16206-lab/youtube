# Cinematic Romance: rainy, shallow-focus love stories, 9:16

A code-built cinematic look: a wet night street with a red-trimmed bus shelter, one black umbrella, two stylized leads, warm streetlight through rain, then a golden poppy field. Three.js in headless Chrome, no AI images or video. Romantic stories with a hook and a quiet reveal.

## 1. Look rules

- **Palette:** desaturated blue-grey street (`#3A434F`, `#2B3038`), warm lamp and skin (`#FFE0B0`, `#E7B49C`), a single red accent on the bus shelter. Poppy field is warm and hazy (`#8D9AA6` sky, `#D64036` flowers).
- **Light:** low key, one warm streetlight, cool rim, heavy fog. Never bright daylight in the street scene.
- **Camera:** 32 mm, slow push, shallow focus (`aperture 0.0015`), slight vignette and film grain. Close two-shots use 26 mm and a wider aperture.
- **People:** `Human` from `core/human.js` with real faces, stylized clay proportions. George: dark coat, hat, short dark hair. Gina: light coat, dark hair. Keep them slightly apart until the hand-taking beat.
- **Umbrella:** `core/rainstreet.js` `umbrella()` — black canopy, shaft, ribs. It appears on its word, tilts on the refusal, then levels out when they walk together.
- **Rain:** 900 points falling; it eases to zero in the last shot. It must never cover the caption zone (y 1250–1550).
- **Captions:** 1–3 words, one yellow emphasis word, synced to `Wd('word', line)`. Typewriter date/location cards use `K.dateStamp()` in the upper third only.

## 2. Engine map (`example/src/`)

- `core/engine.js` — renderer, ACES, bloom, bokeh/DOF, vignette, grain; `E.render(scene, cam, look)`.
- `core/lib.js`, `core/timing.js` — canvas helpers and `L()`, `Wd()` word timing.
- `core/human.js` — the sculpted 3D person; `pose()`, `walk()`.
- `core/rainstreet.js` — `rainStreet()` (wet street, shelter, streetlight, rain, umbrella) and `poppyField()`; both return `{ scene, update(t, opts) }`.
- `core/kit.js` — `dateStamp()`, paper, circles and 2D graphics.
- `shots.js` — one shot per script line: `at: cut(i)`, key moments placed with `Wd('word', line)`, effects via `cue(t, type)`.
- `tools/capture.mjs` — `check`, `cues`, `sheet`, `frames`, `video` (same as other styles).

## 3. Story shape

Hook at the bus stop → the umbrella offered and refused → walking together → time jump to a poppy field or the same street → she takes his hand → a letter or quiet reveal → a closing line about love arriving with rain. ~90–110 words for 35 s. Write full, flowing sentences, not caption fragments. Original writing only.

## 4. QA pitfalls

- Umbrella must be visible from the word it is mentioned; its tilt must land on the refusal word.
- Rain must not obscure faces or captions; DOF must keep the speaking face sharp.
- Poppy-field cut must land on the time-jump word, not before.
- No frame ships without reading the contact sheet once; fix collisions before rendering the final MP4.
- On CPU-only runners use `SOFTWARE_GL=1 QS='&res=0.45&aa=0&shadow=512' FPS=12` and `--draft`.
