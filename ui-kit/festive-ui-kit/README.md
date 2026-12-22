# Festive UI Kit

A warm, classic Christmas-shop look, based on how the Balsam Hill Christmas decor shop looks and moves, with extra Christmas touches (falling snow, twinkling lights, a countdown to Christmas).
It has no logos, photos, text, brand names or paid fonts from that site. The demo uses a made-up shop called "Hollow Pine", with emoji instead of photos.

## Files

| File | What it is |
|---|---|
| `css/tokens.css` | Colours, fonts, sizes and speeds. Change these to re-skin everything. |
| `css/components.css` | All the pieces. Every class starts with `fx-`. |
| `js/kit.js` | What moves. No libraries. |
| `index.html` | Demo page with every piece. Copy parts from here. |

## How to use it

```html
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/components.css">
<script src="js/kit.js" defer></script>
<body class="fx-page"> ... </body>
```

## The look

- White page and cream sections, dark grey text.
- Christmas red (`--fx-red`), darker berry red, pine green and gold.
- Classic serif titles (Libre Baskerville) and a clean body font (Lato). Both free on Google Fonts.
- Square buttons and colour bands; cards with only a hint of a corner.
- A small gold ✦ under each section title.

## The pieces

| Piece | Classes / hooks |
|---|---|
| Promo bar (messages slide up, pause button) | `fx-promo`, `fx-promo__msgs`, `fx-promo__msg`, `fx-promo__pause` |
| Header (logo in the middle, sticky) | `fx-header`, `fx-header__bar`, `fx-logo`, `fx-icon`, `fx-count`, `fx-burger` |
| Menu row | `fx-nav`, `fx-nav__link` (`is-feature` green, `is-sale` red) |
| Mega menu (opens on hover) | `fx-mega`, `fx-mega__grid`, `fx-mega__promo` — open with `data-fx-mega="id"` |
| Search panel | `fx-search` — open with `data-fx-open="id"` |
| Deal bands | `fx-bands`, `fx-band` (`--red`, `--berry`, `--pine`), `fx-band__big` |
| Coupon code + copy | `fx-code`, `fx-code__val`, `fx-code__copy` with `data-fx-copy="CODE"` |
| Countdown to Christmas | `fx-countdown` with `data-fx-countdown="christmas"` (or any date), units `data-u="d/h/m/s"`, `data-fx-done` message |
| Christmas timer bar (live, d/h/m/s) | `fx-timerbar` with `fx-countdown fx-countdown--inline` and `data-fx-countdown="christmas"` — same units as the big countdown |
| Falling snow | add `data-fx-snow="60"` (number of flakes) to any section; on/off button `fx-snow-toggle` with `data-fx-snow-toggle` (remembered) |
| Hero slider with "1 / 3" | `fx-hero` with `data-fx-slider`, `fx-slide`, `fx-slide__text`, `fx-slide__pic`, `fx-slide__tag`, `data-fx-prev`, `data-fx-next`, `data-fx-count` (swipe works on phones) |
| Twinkling light string | `fx-lights` with `fx-bulb` items |
| Category circles | `fx-cats`, `fx-cat`, `fx-cat__pic` |
| Filter chips | `fx-chips` with `data-fx-chips="gridId"`, `fx-chip` with `data-fx-filter`, cards with `data-tags` |
| Product card | `fx-grid`, `fx-card`, `fx-card__media`, `fx-card__alt` (second picture on hover), `fx-badge` (`--gold`, `--pine`), `fx-fav`, `fx-card__quick`, `fx-card__name`, `fx-stars` + `fx-stars__row` (`--r:4.7`), `fx-price`, `fx-price__now`, `fx-price__was`, `fx-swatches`, `fx-swatch` |
| Size picker | `fx-sizes`, `fx-size` (disabled = sold out) |
| Feature block | `fx-feature` (`--flip`), `fx-feature__pic`, `fx-feature__text` |
| Gift finder (3 steps) | `fx-finder` with `data-fx-finder`, `fx-finder__bar`, `fx-finder__step`, `fx-finder__opt` with `data-pick`, `data-fx-result`, `data-fx-restart` |
| Review quote | `fx-quote` |
| Trust strip | `fx-trust`, `fx-trust__item`, `fx-trust__icon` |
| Newsletter | `fx-news` with a form `data-fx-news` |
| Bag drawer | `fx-drawer fx-drawer--right`, `data-fx-add="Name|Price|Emoji"`, `data-fx-bag-count`, `data-fx-bag-list`, `data-fx-bag-total`, free-shipping bar `data-fx-ship="150"` + `data-fx-ship-note` |
| Phone menu | `fx-drawer fx-drawer--left`, `fx-acc` sections that open and close |
| Message pop-up | `fx-toast` (made for you) — call `fxToast("Hello")` |
| Fade in on scroll | `fx-reveal` |
| Buttons | `fx-btn` (`--white`, `--pine`, `--ghost`, `--ghost-light`, `--block`), `fx-link` |

## Good to know

- Esc or a click on the dark background closes the bag, the menu, search and mega menus.
- The promo bar and hero slider pause while the browser tab is hidden.
- For people who choose "reduce motion" on their device, the snow, twinkling and sliding all turn off.
- Prices are shown in euros (`pt-PT`). Change `money()` in `kit.js` for another currency.

## New pieces (December 2026)

Timed like the movements measured on the site that inspired this kit. The code is new.

| Piece | How to use it |
|---|---|
| **Message strip** | now drops down from the top (1s), like the original |
| **Festive loader** | `fx-loader` with the same text twice; the red one is painted in (2.5s) |
| **Loading placeholder** | `fx-skeleton` + `--pic`, `--short` |
