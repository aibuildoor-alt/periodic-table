# Lantern UI Kit

A Christmas kit: a snowy market at night, fairy lights, fat fairy-tale titles and warm paper colours.
The look and the behaviour were studied on Tivoli's public Christmas page. The code, drawings, texts and names here are our own: no logo, photos or paid fonts.

## Use it
1. Copy `css` and `js` into your site.
2. In the `<head>`: `<link rel="stylesheet" href="css/tokens.css"><link rel="stylesheet" href="css/components.css">`
3. Before `</body>`: `<script src="js/scene.js"></script><script src="js/kit.js"></script>`
4. Put `class="ln-page"` on `<body>`. Change colours and fonts in `css/tokens.css`.

Want only the decoration on a site you already have? Use just `js/scene.js` (see the last part).

## Pieces
| Piece | How |
|---|---|
| Drawn market | `data-ln-scene='{"tree":0.84}'` on any box with `position: relative`. Options: `tree` (0 to 1, or -1 for none), `stalls`, `garland`, `snow`, `ground` (true/false), `dim` (0 to 1, darker) |
| Hero | `.ln-hero` > `.ln-hero__in` |
| Hanging lantern that swings | `<span data-ln-lantern></span>` |
| Countdown boxes / one line | `[data-ln-count]` with `[data-d] [data-h] [data-m] [data-s]` / `[data-ln-line]` |
| Snow and lights on/off | a button with `data-ln-lights` (the page remembers it) |
| Page colour that changes on scroll | `data-ln-theme="gold"`, `rose`, `pine` or `night` on each section |
| Buttons with a flying arrow | `.ln-btn`, `.ln-btn--gold`, `.ln-btn--soft`, `.ln-btn--plain` (no arrow) |
| Row of cards that tilt at the edge | `data-ln-row` > `.ln-row` > `.ln-card`, arrows with `data-ln-step="1"` or `-1`, line `.ln-progress` |
| Picture cards, wide panel | `.ln-tile`, `.ln-panel` |
| 24 doors | `.ln-doors` with `data-ln-doors='[["🍪","Bake"], …]'`. Doors open up to today; it remembers the open ones. `data-ln-today="24"` opens all of them for a test |
| Side menu, phone bar | `<dialog class="ln-drawer">` + `data-ln-open="id"`, `.ln-dock` |
| Email box, questions, message | `.ln-form` (demo, sends nothing), `.ln-ask`, `LanternKit.toast("Hi")` |

All movement stops for people who choose "reduce motion" on their device.

## Only the decoration: `js/scene.js`
`LanternScene.mount(box, { tree: .84, stalls: true, garland: true, snow: true, ground: true, dim: 0 })`,
`LanternScene.countdown(fn)`, `LanternScene.lantern()`, `LanternScene.toggle(button)`. Everything is drawn by code.

Fonts (free, Google Fonts): Abril Fatface, Source Serif 4, Overpass, Sofia Sans Extra Condensed.
