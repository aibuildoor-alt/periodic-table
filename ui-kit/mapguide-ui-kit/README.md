# Map Guide UI Kit

A dark "interactive game map" style, rebuilt from a fan-made game map site and made
generic. It has a full-screen map you can drag and zoom, round icon markers, an
info card for each place, a side menu of categories with eye switches and
counts, "found" progress that the browser remembers, and a wiki-style guide page
underneath with tall capital titles.

The original site's logo, game art, map picture, icons, text and name are not
included. The demo draws a made-up island. The fonts are **Geist** (text) and
**Oswald** (titles), both free from Google Fonts.

Open `index.html` to see everything working.

## Add it to a site

```html
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/components.css">
<script src="js/kit.js" defer></script>
```

Put `class="mg-page"` on `<body>`. Every class starts with `mg-`.

## Your own map and places

1. Put your map picture inside `.mg-map__world`, for example
   `<img class="mg-map__land" src="my-map.webp" alt="">` (square works best).
2. List your categories and places in the JSON block:

```html
<script type="application/json" class="mg-data">
{ "categories": [ { "id": "shop", "name": "Shops", "icon": "🛍", "color": "#7bd36b", "group": "Shops" } ],
  "markers":    [ { "id": "shop1", "cat": "shop", "x": 42.5, "y": 61, "title": "Corner shop", "text": "Open late" } ] }
</script>
```

`x` and `y` are percentages across the map picture (0 = left/top, 100 = right/bottom).
`icon` can be an emoji or short text. Use `data-mg-storage="my-map-found"` on
`.mg-app` so each map remembers its own "found" places.

## Change the look (css/tokens.css)

| Token | What it does | Default |
|---|---|---|
| `--mg-bg` / `--mg-panel` | page / side menu and cards | near-black |
| `--mg-water` | sea colour behind the map | `#2f90b0` |
| `--mg-ok` | "found" ticks and progress | `#2e9d5b` |
| `--mg-sunset-1..3` | gradient big title | orange → pink → violet |
| `--mg-sidebar` | side menu width | `320px` |
| `--mg-font` / `--mg-font-title` | text / titles | Geist / Oswald |

## Pieces

| Piece | Classes |
|---|---|
| Map screen | `mg-app`, `mg-map`, `mg-map__world`, `mg-map__land` |
| Map buttons | `mg-controls`, `mg-fab` with `data-mg-zoom="in"`, `"out"`, `"fit"` |
| Markers and card | made for you from the JSON (`mg-marker`, `mg-popup`) |
| Side menu | `mg-sidebar`, `mg-sidebar__tab`, `mg-sidebar__rail`, `mg-sidebar__body`, `mg-brand`, `mg-search`, `mg-split`, `mg-progress`, `mg-cats` (filled for you) |
| Menu buttons | `data-mg-all="show"`, `data-mg-all="hide"`, `data-mg-hide-found`, `data-mg-found-count` |
| Bottom of map | `mg-more` (`data-mg-scroll="#guide"`), `mg-toast` (`data-mg-dismiss`) |
| Guide page | `mg-topbar`, `mg-logo-text`, `mg-hero`, `mg-sunset`, `mg-section`, `mg-guides` / `mg-guide`, `mg-linklist`, `mg-footer`, `mg-to-top` |
| Buttons | `mg-btn` + `--sm`, `--light`, `--ghost`, `--icon`; `mg-pill` |
| Titles | `mg-title` + `mg-h2` / `mg-h3`, `mg-label` |

## What it does (kit.js)

- **Move and zoom**: drag the map, scroll the mouse wheel, pinch on a phone, or use the + − ⤢ buttons. Markers stay the same size while you zoom.
- **Info card**: click a marker. It has **Mark as found** (saved in the browser) and a button that centres the map on that place. Esc or a click on the map closes it.
- **Side menu**: opens and closes with the "Menu" tab, and starts open on wide screens. Click a category to hide or show its markers, the 👁 switch does a whole group, and **Show all / Hide all** does everything.
- **Found**: counts and a progress bar update as you tick places. The **Found** button hides places you've already found.
- **Search**: filters the category list as you type. **Enter** flies to the first matching place and opens its card.
- **Guide page**: the "More content" button scrolls down to it, and an ↑ button appears to go back up.

All movement turns off for people who set "reduce motion" on their device.

## New pieces (December 2026)

Timed like the movements measured on the site that inspired this kit. The code is new.

| Piece | How to use it |
|---|---|
| **Compare two things** | `mg-compare` › `mg-compare__chip` buttons with `data-mg-facts="Fact\|Fact"`, `mg-compare__tray`, `mg-compare__go`, `mg-compare__result`. The tray rises, and a light passes over the button every 4.5s. |
