# Lantern Row — Spot the Difference

A night-market spot-the-difference game. Six stops along the row — Dusk
Market, Tea House Alley, River Bridge Stalls, Rooftop Festival, Spice
Bazaar and Dawn Closing — each hiding seven designed differences between
two near-identical panels: objects that vanish or appear, change colour,
move, grow, or flip their pattern.

Click a difference in either panel to ring it on both. Wrong taps shake,
flash a red X and burn five seconds. Three hints per scene pulse on one
hiding spot (H), P pauses, and the clock bar drains the whole time.
Finishing a scene earns stars and a time bonus; clearing all six ends
the walk with a final score. WebAudio chimes rise with every find — no
audio files, no network, no libraries.

## Play

Open `game/index.html` in a desktop browser. Everything is static and
offline; classic scripts mean it works from `file://` too.

Demo states for screenshots: `?scene=2&found=3&hint=1`, `?complete=1`,
`?victory=1`, `?title=1`.

## Layout

- `game/src/scenes.js` — scene catalogue and difference definitions (data)
- `game/src/paint.js` — seeded procedural painting of both panels
- `game/src/play.js` — state, input, markers, timer, hints, scoring
- `game/src/sound.js` — WebAudio chimes
- `game/src/boot.js` — wiring and demo parameters
- `main.ts` — hands `game/` and `screenshots/` in and writes `dossier.json`

MIT licensed.
