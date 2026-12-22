# Gallery UI Kit

A dark, compact kit for sites with **many items**: a shop, a collection, a catalogue, a table of elements.
Studied from OpenSea's public pages and rebuilt with new code. It has no OpenSea logo, pictures, text or paid fonts.

## Use it on a site

1. Copy the `css` and `js` folders into your site.
2. Add these lines to the page:

```html
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/components.css">
<script src="js/kit.js"></script>
```

3. Put `class="gl-page"` on `<body>`.

Colours, fonts and sizes are all in `css/tokens.css`. The theme is dark; `data-theme="light"` or `"auto"` on `<html>` changes it.
Open `index.html` to see every piece working.

## The gallery (the main piece)

Give it a list and it builds filters, search, sorting, five views, selecting and a side panel.

```html
<div id="shop"></div>
<script>
GalleryKit.gallery('#shop', {
  items: [{ id: 1, title: 'Blue lamp', media: '<img src="lamp.jpg" alt="">', value: '€20', note: 'In stock', price: 20, room: 'Bedroom' }],
  facets: [{ key: 'room', label: 'Room', open: true }],
  sorts: [{ id: 'low', label: 'Price low to high', key: 'price' }],
  columns: [{ key: 'price', label: 'Price', num: true }],
  onOpen: (item) => {},
  onAct: (items) => {}
});
</script>
```

| Option | What it does |
|---|---|
| `items` | Your list. `media` is HTML, so only put your own safe HTML there |
| `facets` | Filters. `type: 'chips'` for buttons, or tick boxes with counts. `options: [{ value, label, color }]` is optional |
| `sorts`, `columns` | Sort menu and table columns. `wide: true` hides a column on phones |
| `views` | Default: grid, compact, mosaic, table, lines. `{ id, label, icon, node }` shows your own element as a view |
| `panel` | Function that fills the right side panel |
| `select: false` | No selecting and no bottom bar |
| `url: true` | Keeps the filters in the address, so a link opens the same list |
| `sum`, `max`, `text` | Total in the bottom bar, slider limit, and all the words (for translation) |

It gives back `view()`, `filter()`, `find()`, `reset()`, `pick()` and `panel()`.

## Other pieces

| Piece | How |
|---|---|
| Search window (`/` or Ctrl+K) | `GalleryKit.finder({ groups: [{ id, label, items: [{ title, sub, media, words, go }] }] })` and `data-gl-find` on a button |
| Chart with dots | `GalleryKit.chart(element, [{ id, x, y, label, color }], { label, format })` |
| Message | `GalleryKit.toast('Saved')` |
| One-choice buttons | `.gl-seg` with `data-gl-seg` |
| Light / dark / auto | `.gl-seg` with `data-gl-theme` |
| Drop-down menu | `.gl-menu` with `data-gl-menu` on the button |
| Phone menu | `<dialog class="gl-drawer" id="menu">` and `data-gl-drawer="#menu"` |
| Slides | `.gl-hero` > `.gl-hero__track` > `.gl-slide`, then `.gl-hero__bars` |
| Folding banner | `.gl-banner` with `data-gl-fold` on a button |
| Tabs | `.gl-tabs` with `role="tab"` and `aria-controls` |
| Item page | `.gl-item`, `.gl-trio`, `.gl-price`, `.gl-traits` |
| Ranking list, stats, badges, tooltip, loading shapes | `.gl-rank`, `.gl-stats`, `.gl-badge`, `data-gl-tip`, `.gl-skeleton` |

On phones the filters and the side panel come up from the bottom.
All animation turns off for people who choose "reduce motion".

Fonts: Libre Franklin and JetBrains Mono (free, from Google Fonts).
