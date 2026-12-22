/* ==========================================================================
   Map Guide UI Kit — interactions (no libraries)
   <script src="js/kit.js" defer></script>

   Put your places in a JSON block inside .mg-app:
     <script type="application/json" class="mg-data">
       { "categories": [ { "id": "shop", "name": "Shops", "icon": "🛍", "color": "#f5b82e", "group": "Places" } ],
         "markers":    [ { "id": "s1", "cat": "shop", "x": 42.5, "y": 61, "title": "Corner shop", "text": "Open late" } ] }
     </script>
   x and y are percentages across the map picture (0–100).

   What it does:
   - drag to move the map, mouse wheel / pinch / + − buttons to zoom
   - click a marker for an info card; "Mark as found" is remembered
   - side menu: search, show/hide categories, eye switch per group,
     Show all / Hide all, hide places already found, counts and progress
   - [data-mg-scroll="#id"] buttons scroll the page to a section
   - .mg-to-top appears after you scroll down
   ========================================================================== */
(function () {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function setupApp(app) {
    const dataEl = app.querySelector('.mg-data');
    const data = dataEl ? JSON.parse(dataEl.textContent) : { categories: [], markers: [] };
    const map = app.querySelector('.mg-map');
    const world = app.querySelector('.mg-map__world');
    const storeKey = app.dataset.mgStorage || 'mg-found';
    const found = new Set(JSON.parse(localStorage.getItem(storeKey) || '[]'));
    const hiddenCats = new Set();
    let hideFound = false;
    const cats = Object.fromEntries(data.categories.map((c) => [c.id, c]));

    /* ---- Pan and zoom ---------------------------------------------------- */
    const SIZE = 1000; let s = 1, tx = 0, ty = 0;
    const MIN = () => Math.min(map.clientWidth, map.clientHeight) / SIZE * 0.6, MAX = 6;
    const apply = (animate) => {
      world.classList.toggle('is-animating', !!animate && !reduce);
      world.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
      world.style.setProperty('--inv', 1 / s);
      placePopup();
    };
    // Space the open side menu covers on wide screens, so the map centres beside it
    const menuGap = () => {
      const sb = app.querySelector('.mg-sidebar');
      return sb && sb.classList.contains('is-open') && window.innerWidth > 900 ? sb.offsetWidth : 0;
    };
    const fit = (animate) => {
      const gap = menuGap(), w = map.clientWidth - gap;
      s = Math.min(w, map.clientHeight) / SIZE * 0.92;
      tx = gap + (w - SIZE * s) / 2; ty = (map.clientHeight - SIZE * s) / 2; apply(animate);
    };
    const zoomAt = (factor, cx, cy, animate) => {
      const ns = Math.min(MAX, Math.max(MIN(), s * factor));
      tx = cx - (cx - tx) * (ns / s); ty = cy - (cy - ty) * (ns / s); s = ns; apply(animate);
    };
    const flyTo = (x, y, scale) => {
      s = Math.min(MAX, scale || Math.max(s, 2.2));
      const gap = menuGap();
      tx = gap + (map.clientWidth - gap) / 2 - (x / 100) * SIZE * s; ty = map.clientHeight / 2 - (y / 100) * SIZE * s; apply(true);
    };
    const pointers = new Map(); let last = null, pinch = null, moved = false;
    map.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.mg-popup')) return;
      map.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = false;
      if (pointers.size === 1) last = { x: e.clientX, y: e.clientY };
      if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
    });
    map.addEventListener('pointermove', (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2 && pinch) {
        const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); const r = map.getBoundingClientRect();
        zoomAt(d / pinch, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); pinch = d; moved = true; return;
      }
      if (!last) return;
      const dx = e.clientX - last.x, dy = e.clientY - last.y;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true; map.classList.add('is-dragging');
      tx += dx; ty += dy; last = { x: e.clientX, y: e.clientY }; apply(false);
    });
    const up = (e) => {
      pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null;
      if (!pointers.size) { last = null; map.classList.remove('is-dragging'); }
    };
    map.addEventListener('pointerup', up); map.addEventListener('pointercancel', up);
    map.addEventListener('wheel', (e) => {
      e.preventDefault(); const r = map.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
    app.querySelector('[data-mg-zoom="in"]')?.addEventListener('click', () => zoomAt(1.5, map.clientWidth / 2, map.clientHeight / 2, true));
    app.querySelector('[data-mg-zoom="out"]')?.addEventListener('click', () => zoomAt(1 / 1.5, map.clientWidth / 2, map.clientHeight / 2, true));
    app.querySelector('[data-mg-zoom="fit"]')?.addEventListener('click', () => fit(true));
    window.addEventListener('resize', () => fit(false));

    /* ---- Markers ---------------------------------------------------------- */
    const layer = document.createElement('div'); world.appendChild(layer);
    layer.innerHTML = data.markers.map((m) => {
      const c = cats[m.cat] || {};
      return `<div class="mg-marker" data-id="${esc(m.id)}" style="left:${m.x}%;top:${m.y}%;--cat:${esc(c.color)}">
        <button class="mg-marker__btn" type="button" aria-label="${esc(m.title)}">${esc(c.icon || '•')}</button></div>`;
    }).join('');
    const markerEl = (id) => layer.querySelector(`.mg-marker[data-id="${CSS.escape(id)}"]`);
    const refreshMarkers = () => data.markers.forEach((m) => {
      const el = markerEl(m.id);
      el.classList.toggle('is-found', found.has(m.id));
      el.hidden = hiddenCats.has(m.cat) || (hideFound && found.has(m.id));
    });

    /* ---- Info card ----------------------------------------------------------- */
    let popup = null, popupMarker = null;
    function placePopup() {
      if (!popup || !popupMarker) return;
      popup.style.left = tx + (popupMarker.x / 100) * SIZE * s + 'px';
      popup.style.top = ty + (popupMarker.y / 100) * SIZE * s + 'px';
    }
    function closePopup() {
      popup?.remove(); popup = null;
      if (popupMarker) markerEl(popupMarker.id)?.classList.remove('is-active');
      popupMarker = null;
    }
    function openPopup(m) {
      closePopup(); popupMarker = m; const c = cats[m.cat] || {};
      markerEl(m.id).classList.add('is-active');
      popup = document.createElement('div'); popup.className = 'mg-popup'; popup.setAttribute('role', 'dialog');
      popup.style.setProperty('--cat', c.color);
      const isFound = found.has(m.id);
      popup.innerHTML = `<button class="mg-popup__close" aria-label="Close">✕</button>
        <div class="mg-popup__head"><span class="mg-popup__icon">${esc(c.icon)}</span>
          <div><div class="mg-popup__title">${esc(m.title)}</div><div class="mg-popup__cat">${esc(c.name)}</div></div></div>
        ${m.text ? `<div class="mg-muted" style="font-size:.85rem">${esc(m.text)}</div>` : ''}
        <div class="mg-popup__actions">
          <button class="mg-btn" data-act="found" aria-pressed="${isFound}">${isFound ? '✓ Found' : 'Mark as found'}</button>
          <button class="mg-btn mg-btn--icon" data-act="center" aria-label="Centre the map here">◎</button>
        </div>`;
      map.appendChild(popup); placePopup();
      popup.addEventListener('pointerdown', (e) => e.stopPropagation());
      popup.addEventListener('click', (e) => {
        if (e.target.closest('.mg-popup__close')) closePopup();
        const act = e.target.closest('[data-act]')?.dataset.act;
        if (act === 'found') {
          found.has(m.id) ? found.delete(m.id) : found.add(m.id);
          localStorage.setItem(storeKey, JSON.stringify([...found]));
          const b = e.target.closest('[data-act]'); const on = found.has(m.id);
          b.setAttribute('aria-pressed', on); b.textContent = on ? '✓ Found' : 'Mark as found';
          refreshMarkers(); renderCounts();
        }
        if (act === 'center') flyTo(m.x, m.y);
      });
      popup.querySelector('[data-act="found"]').focus({ preventScroll: true });
    }
    layer.addEventListener('click', (e) => {
      if (moved) return;
      const el = e.target.closest('.mg-marker'); if (!el) return;
      openPopup(data.markers.find((m) => m.id === el.dataset.id));
    });
    map.addEventListener('click', (e) => { if (!moved && !e.target.closest('.mg-marker, .mg-popup')) closePopup(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePopup(); });

    /* ---- Side menu ------------------------------------------------------------ */
    const side = app.querySelector('.mg-sidebar');
    const list = app.querySelector('.mg-cats');
    const tab = app.querySelector('.mg-sidebar__tab');
    const setOpen = (open) => { side.classList.toggle('is-open', open); tab?.setAttribute('aria-expanded', open); };
    tab?.addEventListener('click', () => setOpen(!side.classList.contains('is-open')));
    if (window.innerWidth > 900 && side?.dataset.mgOpen !== 'false') setOpen(true);

    const groups = [...new Set(data.categories.map((c) => c.group || 'Places'))];
    function renderList() {
      if (!list) return;
      list.innerHTML = groups.map((g) => {
        const items = data.categories.filter((c) => (c.group || 'Places') === g);
        const allOn = items.every((c) => !hiddenCats.has(c.id));
        return `<div class="mg-group" data-group="${esc(g)}">
          <div class="mg-group__head"><span class="mg-label">${esc(g)}</span>
            <button class="mg-eye" data-eye="${esc(g)}" aria-pressed="${allOn}" aria-label="Show or hide ${esc(g)}">${allOn ? '👁' : '◌'}</button></div>
          ${items.map((c) => `<button class="mg-cat" data-cat="${esc(c.id)}" aria-pressed="${!hiddenCats.has(c.id)}" style="--cat:${esc(c.color)}">
              <span class="mg-cat__icon">${esc(c.icon)}</span><span class="mg-cat__name">${esc(c.name)}</span>
              <span class="mg-count" data-count="${esc(c.id)}"></span></button>`).join('')}
        </div>`;
      }).join('');
      renderCounts(); filterList();
    }
    function renderCounts() {
      data.categories.forEach((c) => {
        const all = data.markers.filter((m) => m.cat === c.id); const f = all.filter((m) => found.has(m.id)).length;
        const el = app.querySelector(`[data-count="${CSS.escape(c.id)}"]`); if (el) el.textContent = f ? `${f}/${all.length}` : all.length;
      });
      const total = data.markers.length, f = data.markers.filter((m) => found.has(m.id)).length;
      app.querySelectorAll('[data-mg-found-count]').forEach((el) => (el.textContent = f));
      app.querySelectorAll('.mg-progress span').forEach((el) => (el.style.width = (total ? (f / total) * 100 : 0) + '%'));
    }
    list?.addEventListener('click', (e) => {
      const c = e.target.closest('[data-cat]'); const eye = e.target.closest('[data-eye]');
      if (c) { hiddenCats.has(c.dataset.cat) ? hiddenCats.delete(c.dataset.cat) : hiddenCats.add(c.dataset.cat); }
      if (eye) {
        const items = data.categories.filter((x) => (x.group || 'Places') === eye.dataset.eye);
        const anyOn = items.some((x) => !hiddenCats.has(x.id));
        items.forEach((x) => (anyOn ? hiddenCats.add(x.id) : hiddenCats.delete(x.id)));
      }
      if (c || eye) { renderList(); refreshMarkers(); if (popupMarker && hiddenCats.has(popupMarker.cat)) closePopup(); }
    });
    app.querySelector('[data-mg-all="show"]')?.addEventListener('click', () => { hiddenCats.clear(); renderList(); refreshMarkers(); });
    app.querySelector('[data-mg-all="hide"]')?.addEventListener('click', () => { data.categories.forEach((c) => hiddenCats.add(c.id)); closePopup(); renderList(); refreshMarkers(); });
    const hideBtn = app.querySelector('[data-mg-hide-found]');
    hideBtn?.addEventListener('click', () => { hideFound = !hideFound; hideBtn.setAttribute('aria-pressed', hideFound); refreshMarkers(); });

    /* Search: filters the list; Enter jumps to the first place that matches */
    const search = app.querySelector('.mg-search input');
    const clear = app.querySelector('.mg-search__clear');
    function filterList() {
      const q = (search?.value || '').trim().toLowerCase();
      if (clear) clear.hidden = !q;
      app.querySelectorAll('.mg-cat').forEach((b) => {
        const c = cats[b.dataset.cat];
        const hit = !q || c.name.toLowerCase().includes(q) || data.markers.some((m) => m.cat === c.id && m.title.toLowerCase().includes(q));
        b.hidden = !hit;
      });
      app.querySelectorAll('.mg-group').forEach((g) => (g.hidden = ![...g.querySelectorAll('.mg-cat')].some((b) => !b.hidden)));
    }
    search?.addEventListener('input', filterList);
    search?.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const q = search.value.trim().toLowerCase(); if (!q) return;
      const m = data.markers.find((x) => x.title.toLowerCase().includes(q)) || data.markers.find((x) => cats[x.cat].name.toLowerCase().includes(q));
      if (m) { hiddenCats.delete(m.cat); renderList(); refreshMarkers(); flyTo(m.x, m.y, 2.6); setTimeout(() => openPopup(m), reduce ? 0 : 300); if (window.innerWidth < 640) setOpen(false); }
    });
    clear?.addEventListener('click', () => { search.value = ''; filterList(); search.focus(); });

    /* Toast */
    app.querySelector('.mg-toast [data-mg-dismiss]')?.addEventListener('click', (e) => e.target.closest('.mg-toast').remove());

    renderList(); refreshMarkers(); fit(false);
  }

  /* ---- Page helpers ------------------------------------------------------------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg-scroll]'); if (!b) return;
    const t = document.querySelector(b.dataset.mgScroll); if (t) { e.preventDefault(); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  });
  const toTop = document.querySelector('.mg-to-top');
  if (toTop) {
    const onScroll = () => toTop.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.8);
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  }

  function init() { document.querySelectorAll('.mg-app').forEach(setupApp); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* ---------- Extra pieces — December 2026 ---------- */
(() => {
  /* Compare: chips with data-mg-facts="Fact|Fact". Pick two, then press the button */
  document.addEventListener('click', (e) => {
    const box = e.target.closest('.mg-compare');
    if (!box) return;
    const chip = e.target.closest('.mg-compare__chip'), go = box.querySelector('.mg-compare__go'), out = box.querySelector('.mg-compare__result');
    const picked = () => [...box.querySelectorAll('.mg-compare__chip[aria-pressed="true"]')];
    if (chip) {
      const on = chip.getAttribute('aria-pressed') !== 'true';
      if (on && picked().length >= 2) return;
      chip.setAttribute('aria-pressed', String(on));
      const n = picked().length;
      box.classList.toggle('is-picking', n > 0);
      box.querySelector('.mg-compare__count').textContent = n + ' of 2 picked';
      go.disabled = n < 2;
      out.replaceChildren();
    } else if (e.target.closest('.mg-compare__go')) {
      out.replaceChildren(...picked().map((c) => {
        const d = document.createElement('div'), t = document.createElement('strong');
        t.textContent = c.textContent; d.append(t);
        (c.dataset.mgFacts || '').split('|').forEach((f) => { const p = document.createElement('p'); p.textContent = f; d.append(p); });
        return d;
      }));
    }
  });
})();
