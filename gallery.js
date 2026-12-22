/* Gallery look for Atomix: filters, views, search window and chart, built with the Gallery UI Kit. */
(function () {
  'use strict';
  const { ELEMENTS, COMPOUNDS } = window.Chem, CATS = window.CATEGORIES, T = window.I18N.t, pt = window.I18N.lang === 'pt';
  const $ = (s) => document.querySelector(s), Kit = window.GalleryKit;
  const W = pt ? {
    view: 'Vista', table: 'Tabela periódica', grid: 'Cartões', small: 'Cartões pequenos', list: 'Lista', group: 'Família', state: 'Estado a 25 °C', period: 'Período', lab: 'Laboratório',
    solid: 'Sólido', liquid: 'Líquido', gas: 'Gás', unknown: 'Desconhecido', inLab: 'Entra em receitas', notLab: 'Sem receitas', number: 'Número', name: 'Nome', heavy: 'Mais pesados', dense: 'Mais densos', hot: 'Maior ponto de fusão', old: 'Descobertos primeiro',
    mass: 'Massa', year: 'Ano', ancient: 'Antiguidade', chart: 'Gráfico', chartT: 'Compara os elementos', hint: 'Escolhe um ponto para ver o elemento.', dot: 'Número atómico', find: 'Procurar', elements: 'Elementos', groups: 'Famílias', found: 'Descobertas', all: 'Tudo', none: 'Nada encontrado',
    text: { filters: 'Filtros', search: 'Procurar elementos', sort: 'Ordenar', items: 'elementos', of: 'de', clear: 'Tirar', clearAll: 'Limpar filtros', none: 'Nenhum elemento encontrado', noneTip: 'Experimenta menos filtros ou outra palavra.', view: 'Vista', close: 'Fechar', done: 'Ver resultados', name: 'Nome', act: 'Pôr no frasco' }
  } : {
    view: 'View', table: 'Periodic table', grid: 'Cards', small: 'Small cards', list: 'List', group: 'Group', state: 'State at 25 °C', period: 'Period', lab: 'Lab',
    solid: 'Solid', liquid: 'Liquid', gas: 'Gas', unknown: 'Unknown', inLab: 'Used in recipes', notLab: 'No recipes yet', number: 'Number', name: 'Name', heavy: 'Heaviest', dense: 'Densest', hot: 'Highest melting point', old: 'Discovered first',
    mass: 'Mass', year: 'Year', ancient: 'Ancient', chart: 'Chart', chartT: 'Compare the elements', hint: 'Choose a dot to see the element.', dot: 'Atomic number', find: 'Search', elements: 'Elements', groups: 'Groups', found: 'Discoveries', all: 'All', none: 'Nothing found',
    text: { search: 'Search elements', items: 'elements', none: 'No element found', noneTip: 'Try fewer filters or another word.', act: 'Add to flask' }
  };
  const ink = (c) => getComputedStyle(document.documentElement).getPropertyValue('--ink-' + c).trim();
  const used = new Set(COMPOUNDS.flatMap((c) => Object.keys(c.comp))), room = 25;
  const stateOf = (e) => e.boil != null && e.boil <= room ? 'gas' : e.melt == null ? 'unknown' : e.melt <= room ? 'liquid' : 'solid';
  // the element's picture: one dotted ring for each electron shell
  const art = (e) => `<svg class="atx-art" data-cat="${e.cat}" viewBox="0 0 200 200" aria-hidden="true">${e.shells.map((n, i) => { const r = 38 + i * (54 / Math.max(e.shells.length - 1, 3)); return `<g><circle cx="100" cy="100" r="${r}" opacity=".25"/><circle cx="100" cy="100" r="${r}" pathLength="${n}" stroke-width="${n > 18 ? 4 : 6}" stroke-linecap="round" stroke-dasharray="0 1"/></g>`; }).join('')}<text x="100" y="${115}">${e.sym}</text></svg>`;
  const deg = (v) => v == null ? '–' : `${v} °C`, tiles = new Map([...document.querySelectorAll('.tile')].map((t) => [t.dataset.sym, t])), tile = (sym) => tiles.get(sym), bySym = new Map(ELEMENTS.map((e) => [e.sym, e]));
  const items = ELEMENTS.map((e, i) => ({ id: e.sym, sym: e.sym, z: e.z, title: e.name, en: window.I18N.enName(i), media: art(e), value: `${e.sym} · ${e.z}`, note: CATS[e.cat], cat: e.cat, period: e.period, state: stateOf(e), lab: used.has(e.sym) ? 'yes' : 'no', mass: e.mass, melt: e.melt, density: e.density, year: e.year }));

  /* gallery around the periodic table */
  let dots = null;
  const wrap = $('.table-wrap'), root = $('#elements'), ptable = $('#ptable'), preview = $('#preview');
  const gallery = Kit.gallery(root, {
    items, url: true, select: false, batch: 118, searchKeys: ['sym', 'z', 'en'], text: { ...W.text, panel: W.chart },
    views: [{ id: 'ptable', label: W.table, node: wrap, icon: '<path d="M3 4v16h18V4h-5v5H8V4zM3 14h18M8 9v11M16 9v11"/>' }, { id: 'grid', label: W.grid }, { id: 'compact', label: W.small }, { id: 'table', label: W.list, icon: 'lines' }],
    facets: [
      { key: 'cat', label: W.group, open: true, options: Object.entries(CATS).map(([value, label]) => ({ value, label, color: `var(--ink-${value})` })) },
      { key: 'state', label: W.state, options: ['solid', 'liquid', 'gas', 'unknown'].map((v) => ({ value: v, label: W[v] })) },
      { key: 'period', label: W.period, options: [1, 2, 3, 4, 5, 6, 7].map((v) => ({ value: String(v), label: `${W.period} ${v}` })) },
      { key: 'lab', label: W.lab, options: [{ value: 'yes', label: W.inLab }, { value: 'no', label: W.notLab }] }
    ],
    sorts: [{ id: 'z', label: W.number, key: 'z' }, { id: 'name', label: W.name, key: 'title' }, { id: 'heavy', label: W.heavy, key: 'mass', dir: -1 }, { id: 'dense', label: W.dense, key: 'density', dir: -1 }, { id: 'hot', label: W.hot, key: 'melt', dir: -1 }, { id: 'old', label: W.old, key: 'year' }],
    columns: [{ key: 'z', label: W.number, num: true }, { key: 'cat', label: W.group, wide: true, format: (v) => CATS[v] }, { key: 'mass', label: W.mass, num: true, format: (v) => +v.toFixed(3) }, { key: 'state', label: W.state, wide: true, format: (v) => W[v] }, { key: 'melt', label: T('melt'), num: true, wide: true, format: deg }, { key: 'density', label: T('density'), num: true, wide: true, format: (v) => v ?? '–' }, { key: 'year', label: W.year, num: true, wide: true, format: (v) => v === 0 ? W.ancient : v }],
    onOpen: (i) => tile(i.sym).click(),            // Learn opens the atom, Mix adds it to the flask
    onAct: ([i]) => window.Atomix.add(i.sym),
    panel: fillPanel,
    onFilter(list) {
      const ids = new Set(list.map((i) => i.id)); items.forEach((i) => tile(i.sym).classList.toggle('gl-off', !ids.has(i.id))); dots?.only(ids);
      const pv = preview; if (!list.length) { pv.removeAttribute('data-cat'); pv.dataset.empty = '1'; pv.innerHTML = `<div class="pv-text"><strong>${W.text.none}</strong><p>${W.text.noneTip}</p></div>`; } else if (pv.dataset.empty) { delete pv.dataset.empty; ptable.dispatchEvent(new Event('mouseleave')); }
      queueMicrotask(sync);
    }
  });
  if (innerWidth < 700) $('.gl-search input').placeholder = W.find;
  if (innerWidth < 1250) root.dataset.side = 'off';
  $('.gl-search input').addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; const q = e.target.value.trim().toLowerCase(); if (!q) return; gallery.find(e.target.value); const l = items.filter((i) => !tile(i.sym).classList.contains('gl-off')), hit = l.find((i) => i.sym.toLowerCase() === q || String(i.z) === q) || l.find((i) => i.title.toLowerCase().startsWith(q)) || l[0]; if (hit) tile(hit.sym).click(); });

  /* cards and rows follow the flask, the faded tiles and the open element */
  function sync() { root.querySelectorAll('[data-id]').forEach((el) => { const t = tile(el.dataset.id), n = t.querySelector('.t-count').textContent; el.classList.toggle('is-dim', t.classList.contains('dim')); el.classList.toggle('is-current', t.classList.contains('current')); n ? el.dataset.count = n : delete el.dataset.count; }); }
  const sheet = $('#sheet'); let folded = false;
  // the filters fold away while a right panel is open, so the whole table still fits
  function fold() { const right = innerWidth > 1000 && (sheet.getAttribute('aria-hidden') === 'false' || root.dataset.panel === 'on'); if (right && innerWidth < 1750 && root.dataset.side === 'on') { root.dataset.side = 'off'; folded = true; } else if (!right && folded) { root.dataset.side = 'on'; folded = false; } }
  new MutationObserver(fold).observe(root, { attributes: true, attributeFilter: ['data-panel'] });
  new MutationObserver(sync).observe($('#flaskItems'), { childList: true }); new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['data-mode'] });
  new MutationObserver(() => {
    const open = sheet.getAttribute('aria-hidden') === 'false'; sheet.inert = !open; sync();
    if (open) { gallery.closeSheet(); if (root.dataset.panel === 'on') gallery.panel(false); } fold();
  }).observe(sheet, { attributes: true, attributeFilter: ['aria-hidden'] }); sheet.inert = true;
  root.addEventListener('click', (e) => { if (e.target.closest('[data-a="panel"]') && innerWidth > 1000 && root.dataset.panel === 'on' && sheet.getAttribute('aria-hidden') === 'false') $('#sheetClose').click(); });

  /* chart panel: any property against the atomic number, plus what you have found */
  const PROPS = [['en', T('en')], ['melt', T('melt')], ['density', T('density')], ['mass', T('atomicMass')]], UNIT = { en: '', melt: ' °C', density: '', mass: ' u' }; let prop = 'en';
  function fillPanel(el, list) {
    el.innerHTML = `<div class="atx-panel"><h2 class="gl-h2">${W.chartT}</h2><div class="gl-row">${PROPS.map(([k, l]) => `<button class="gl-chip" type="button" data-prop="${k}">${l}</button>`).join('')}</div><div data-chart></div><div class="atx-got"></div></div>`;
    const draw = () => { el.querySelectorAll('[data-prop]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.prop === prop))); dots = Kit.chart(el.querySelector('[data-chart]'), ELEMENTS.filter((e) => e[prop] != null).map((e) => ({ id: e.sym, x: e.z, y: e[prop], label: e.name, color: ink(e.cat) })), { label: `${PROPS.find((p) => p[0] === prop)[1]} · ${W.dot}`, start: '1', end: '118', format: (v) => +v.toFixed(2) + UNIT[prop], hint: W.hint, onPick: (id) => window.Atomix.open(bySym.get(id)) }); dots.only(new Set(items.filter((i) => !tile(i.sym).classList.contains('gl-off')).map((i) => i.id))); };
    el.onclick = (e) => { const b = e.target.closest('[data-prop]'); if (b) { prop = b.dataset.prop; draw(); } if (e.target.closest('[data-found]')) { gallery.closeSheet(); $('#openFound').click(); } }; draw(); got();
  }
  function got() {
    const el = $('.atx-got'); if (!el) return; const f = window.Atomix.found, sets = [[T('molecules'), (c) => c.type === 'Molecule' || c.type === 'Element molecule'], [T('ionic'), (c) => c.type === 'Ionic compound'], [T('ions'), (c) => c.q !== 0]];
    el.innerHTML = `<h2 class="gl-h2">${T('discoveries')}</h2>${sets.map(([l, test]) => { const all = COMPOUNDS.filter(test), n = all.filter((c) => f.has(c.id)).length; return `<div><span>${l}</span><span class="gl-num">${n} / ${all.length}</span></div><span class="atx-bar"><i style="width:${n / all.length * 100}%"></i></span>`; }).join('')}<button class="gl-btn" type="button" data-found>${T('seeAll')}</button>`;
  }
  new MutationObserver(got).observe($('#foundCount'), { childList: true, characterData: true, subtree: true });

  /* search window */
  const b = document.createElement('button'); b.type = 'button'; b.className = 'gl-btn atx-find'; b.dataset.glFind = ''; b.setAttribute('aria-label', W.find); b.innerHTML = `${Kit.icon('search')}${W.find} <span class="gl-kbd">/</span>`; $('.top > .search').before(b);
  Kit.finder({ text: { placeholder: T('searchPh'), all: W.all, none: W.none, close: T('close') }, groups: [
    { id: 'el', label: W.elements, items: items.map((i) => ({ title: i.title, sub: `${i.sym} · ${i.z}`, media: i.media, words: [i.sym, String(i.z), i.en], go: () => tile(i.sym).click() })) },
    { id: 'gr', label: W.groups, items: Object.entries(CATS).map(([k, l]) => ({ title: l, sub: `${items.filter((i) => i.cat === k).length} ${W.text.items}`, media: items.find((i) => i.cat === k).media, go: () => { gallery.reset(); gallery.filter('cat', k); } })) },
    { id: 'fo', label: W.found, items: () => COMPOUNDS.filter((c) => window.Atomix.found.has(c.id)).map((c) => ({ title: c.name, sub: T('type.' + c.type), media: art(bySym.get(Object.keys(c.comp)[0])), words: [c.f], go: () => window.Atomix.make(c.comp, c.q) })) }
  ] });
  document.addEventListener('keydown', (e) => { if ($('.modal[aria-hidden="false"]') && (e.key === '/' || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)))) e.stopImmediatePropagation(); }, true);

  /* keep everything between the top bar and the flask */
  const fit = () => { const s = document.documentElement.style; s.setProperty('--top', $('.top').offsetHeight + 'px'); s.setProperty('--flask', $('#flask').offsetHeight + 'px'); }; const ro = new ResizeObserver(fit); ro.observe($('.top')); ro.observe($('#flask')); fit();
})();
