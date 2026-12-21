/* Atomix: page behaviour. */
(function () {
  "use strict";
  const { ELEMENTS, BY_SYMBOL, COMPOUNDS, formulaHTML, chargeText, molarMass, hillFormula, analyse, partnersOf } = window.Chem;
  const CATS = window.CATEGORIES;
  const $ = s => document.querySelector(s);
  const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const MAX_EACH = 20, MAX_TOTAL = 60;

  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("atomix." + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("atomix." + k, JSON.stringify(v)); } catch { /* private mode */ } }
  };

  const state = {
    mode: store.get("mode", "learn"),
    flask: store.get("flask", {}),            // { H: 2, O: 1 }
    found: new Set(store.get("found", [])),   // compound ids
    current: null,                            // element open in the sheet
    catFilter: null
  };

  /* ---------- table ---------- */
  const table = $("#ptable"), preview = $("#preview");
  const tiles = {};
  for (const el of ELEMENTS) {
    const b = document.createElement("button");
    b.className = "tile";
    b.dataset.cat = el.cat;
    b.dataset.sym = el.sym;
    b.style.gridColumn = el.col;
    b.style.gridRow = el.row;
    b.setAttribute("aria-label", `${el.z}, ${el.sym}, ${el.name}, ${CATS[el.cat]}`);
    b.innerHTML = `<span class="t-num">${el.z}</span><span class="t-sym">${el.sym}</span><span class="t-name">${el.name}</span><span class="t-count" aria-hidden="true"></span>`;
    b.addEventListener("click", () => onTile(el));
    b.addEventListener("mouseenter", () => showPreview(el));
    b.addEventListener("focus", () => showPreview(el));
    table.appendChild(b);
    tiles[el.sym] = b;
  }
  // markers in the main table pointing to the f-block rows
  [["57–71", 6], ["89–103", 7]].forEach(([label, row]) => {
    const m = document.createElement("div");
    m.className = "fmark"; m.style.gridRow = row + 3; m.style.gridColumn = "2 / 4";
    m.textContent = label;
    table.appendChild(m);
  });

  function showPreview(el) {
    if (state.mode === "mix" && Object.keys(state.flask).length) return; // keep the flask hints visible
    preview.dataset.cat = el.cat;
    preview.innerHTML = `
      <div class="pv-tile"><span class="t-num">${el.z}</span><span class="pv-sym">${el.sym}</span><span class="pv-mass">${fmtMass(el.mass)}</span></div>
      <div class="pv-text"><strong>${el.name}</strong><span class="cat-dot" data-cat="${el.cat}">${CATS[el.cat]}</span><p>${el.fact}</p></div>`;
  }
  function idlePreview() {
    preview.removeAttribute("data-cat");
    if (state.mode === "mix") {
      const syms = Object.keys(state.flask);
      preview.innerHTML = syms.length
        ? `<div class="pv-text"><strong>Mixing</strong><p>Bright tiles can join what's in your flask. Faded ones are not in any recipe with it.</p></div>`
        : `<div class="pv-text"><strong>Mix mode</strong><p>Click elements to drop atoms into the flask, then press <b>Mix</b>. Try H, H and O.</p></div>`;
    } else {
      preview.innerHTML = `<div class="pv-text"><strong>118 elements</strong><p>Point at an element to preview it. Click to open its 3D atom. Switch to <b>Mix</b> to build molecules and ions.</p></div>`;
    }
  }

  function onTile(el) {
    if (state.mode === "mix") addAtom(el.sym);
    else openSheet(el);
  }

  /* ---------- legend ---------- */
  const legend = $("#legend");
  for (const [k, label] of Object.entries(CATS)) {
    const b = document.createElement("button");
    b.className = "chip"; b.dataset.cat = k;
    b.innerHTML = `<i></i>${label}`;
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      state.catFilter = state.catFilter === k ? null : k;
      legend.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.cat === state.catFilter)));
      refreshTiles();
    });
    legend.appendChild(b);
  }

  /* ---------- search ---------- */
  const search = $("#search");
  search.addEventListener("input", refreshTiles);
  search.addEventListener("keydown", e => {
    if (e.key !== "Enter") return;
    const hit = ELEMENTS.find(matchesSearch);
    if (hit) { onTile(hit); }
  });
  function matchesSearch(el) {
    const q = search.value.trim().toLowerCase();
    if (!q) return true;
    return el.name.toLowerCase().startsWith(q) || el.sym.toLowerCase() === q || String(el.z) === q;
  }

  function refreshTiles() {
    const syms = Object.keys(state.flask);
    const partners = state.mode === "mix" && syms.length ? partnersOf(syms) : null;
    const q = search.value.trim();
    for (const el of ELEMENTS) {
      const t = tiles[el.sym];
      let dim = false;
      if (q && !matchesSearch(el)) dim = true;
      if (state.catFilter && el.cat !== state.catFilter) dim = true;
      if (partners && !partners.has(el.sym) && !state.flask[el.sym]) dim = true;
      t.classList.toggle("dim", dim);
      const n = state.flask[el.sym] || 0;
      t.classList.toggle("in-flask", n > 0);
      t.querySelector(".t-count").textContent = n ? "×" + n : "";
    }
  }

  /* ---------- mode ---------- */
  document.querySelectorAll(".mode-btn").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));
  function setMode(m) {
    state.mode = m; store.set("mode", m);
    document.body.dataset.mode = m;
    document.querySelectorAll(".mode-btn").forEach(b => b.setAttribute("aria-checked", String(b.dataset.mode === m)));
    if (m === "mix") closeSheet();
    idlePreview(); refreshTiles(); renderFlask();
  }

  /* ---------- element sheet ---------- */
  const sheet = $("#sheet"), sheetBody = $("#sheetBody");
  const atomView = new Render3D.AtomView($("#atomCanvas"));

  function openSheet(el) {
    state.current = el;
    sheet.dataset.cat = el.cat;
    atomView.setElement(el, { ink: css(`--ink-${el.cat}`), electron: css(`--ink-${el.cat}`) });
    const year = el.year === 0 ? "Known since ancient times" : el.year;
    const temp = v => v == null ? "Unknown" : `${v} °C`;
    const ions = el.ox.filter(x => x !== 0).map(x => el.sym + `<sup>${chargeText(x)}</sup>`).join("  ");
    const used = COMPOUNDS.filter(c => c.comp[el.sym]);
    sheetBody.innerHTML = `
      <div class="sheet-head">
        <h2 id="sheetTitle">${el.name} <span class="muted">(${el.sym})</span></h2>
        <span class="num-badge">${el.z}</span>
      </div>
      <span class="cat-dot" data-cat="${el.cat}">${CATS[el.cat]}</span>
      <p class="fact">${el.fact}</p>
      <dl class="facts">
        <div><dt>Atomic mass</dt><dd>${fmtMass(el.mass)} u</dd></div>
        <div><dt>Electrons per shell</dt><dd>${el.shells.join(", ")}</dd></div>
        <div><dt>Group · Period</dt><dd>${el.group ?? "f-block"} · ${el.period}</dd></div>
        <div><dt>Common ions</dt><dd>${ions || "Does not usually form ions"}</dd></div>
        <div><dt>Electronegativity</dt><dd>${el.en ?? "Unknown"}</dd></div>
        <div><dt>Melting point</dt><dd>${temp(el.melt)}</dd></div>
        <div><dt>Boiling point</dt><dd>${temp(el.boil)}</dd></div>
        <div><dt>Density</dt><dd>${el.density == null ? "Unknown" : el.density + " g/cm³"}</dd></div>
        <div><dt>Discovered</dt><dd>${year}</dd></div>
      </dl>
      <div class="sheet-actions">
        <button class="btn primary" id="addCurrent">Add ${el.sym} to flask</button>
        <span class="muted small">${used.length ? `In ${used.length} recipe${used.length > 1 ? "s" : ""} in the lab` : "Not in any lab recipe yet"}</span>
      </div>`;
    $("#addCurrent").addEventListener("click", () => { addAtom(el.sym); });
    sheet.setAttribute("aria-hidden", "false");
    document.body.classList.add("sheet-open");
    atomView.resize(); atomView.start();
    Object.values(tiles).forEach(t => t.classList.remove("current"));
    tiles[el.sym].classList.add("current");
  }
  function closeSheet() {
    sheet.setAttribute("aria-hidden", "true");
    document.body.classList.remove("sheet-open");
    atomView.stop();
    if (state.current) tiles[state.current.sym].classList.remove("current");
    state.current = null;
  }
  $("#sheetClose").addEventListener("click", closeSheet);
  $("#sheetPrev").addEventListener("click", () => state.current && openSheet(ELEMENTS[(state.current.z + 116) % 118]));
  $("#sheetNext").addEventListener("click", () => state.current && openSheet(ELEMENTS[state.current.z % 118]));

  /* ---------- flask ---------- */
  function total() { return Object.values(state.flask).reduce((a, b) => a + b, 0); }
  function addAtom(sym, n = 1) {
    const cur = state.flask[sym] || 0;
    if (cur + n > MAX_EACH || total() + n > MAX_TOTAL) { toast("The flask is full for that element"); return; }
    state.flask[sym] = cur + n;
    saveFlask(); bump(sym);
  }
  function removeAtom(sym) {
    if (!state.flask[sym]) return;
    if (--state.flask[sym] <= 0) delete state.flask[sym];
    saveFlask();
  }
  function saveFlask() { store.set("flask", state.flask); renderFlask(); refreshTiles(); if (state.mode === "mix") idlePreview(); }
  function bump(sym) {
    const chip = document.querySelector(`.f-chip[data-sym="${sym}"]`);
    if (chip) { chip.classList.remove("pop"); void chip.offsetWidth; chip.classList.add("pop"); }
  }

  const flaskItems = $("#flaskItems"), mixBtn = $("#mixBtn");
  function renderFlask() {
    const syms = Object.keys(state.flask);
    flaskItems.innerHTML = "";
    for (const s of syms) {
      const el = BY_SYMBOL[s];
      const chip = document.createElement("div");
      chip.className = "f-chip"; chip.dataset.sym = s; chip.dataset.cat = el.cat;
      chip.innerHTML = `<button class="f-btn" aria-label="Remove one ${el.name}">−</button><span class="f-sym">${s}<sub>${state.flask[s] > 1 ? state.flask[s] : ""}</sub></span><button class="f-btn" aria-label="Add one ${el.name}">+</button>`;
      const [minus, plus] = chip.querySelectorAll("button");
      minus.addEventListener("click", () => removeAtom(s));
      plus.addEventListener("click", () => addAtom(s));
      flaskItems.appendChild(chip);
    }
    const n = total();
    $("#flaskSummary").innerHTML = n
      ? `${hillFormula(state.flask).replace(/(\d+)/g, "<sub>$1</sub>")} · ${n} atom${n > 1 ? "s" : ""} · ${fmtMolar(molarMass(state.flask))} g/mol`
      : (state.mode === "mix" ? "Click elements to add atoms" : "Switch to <b>Mix</b> and click elements");
    mixBtn.disabled = !n;
    $("#flask").classList.toggle("has-items", n > 0);
  }
  $("#clearFlask").addEventListener("click", () => { state.flask = {}; saveFlask(); });
  mixBtn.addEventListener("click", mix);

  /* ---------- mixing ---------- */
  const molView = new Render3D.MoleculeView($("#molCanvas"));

  function mix() {
    const res = analyse(state.flask);
    const body = $("#resultBody");
    let html = "";
    if (res.exact.length) {
      const main = res.exact[0];
      const isNew = !state.found.has(main.id);
      res.exact.forEach(c => state.found.add(c.id));
      store.set("found", [...state.found]);
      updateFoundCount();
      html += resultCard(main, isNew);
      if (res.exact.length > 1) {
        html += `<h3>The same atoms can also be</h3><div class="mini-list">${res.exact.slice(1).map(c => miniCard(c, true)).join("")}</div>`;
      }
      molView.setFormula(main.comp, window.Chem);
      $("#molNote").textContent = main.type === "Ionic compound" ? "Simple model of one formula unit · drag to turn" : "Simple 3D model · drag to turn";
      if (isNew) toast(`New discovery: ${main.name}!`);
    } else {
      const f = hillFormula(state.flask);
      html += `<p class="kicker">No match</p><h2 id="resultTitle" class="formula">${formulaHTML(f)}</h2>
        <p>These atoms don't make anything in our lab list. Real chemistry needs the right amounts of each atom.</p>`;
      if (res.predicted) {
        const p = res.predicted;
        html += `<div class="predict"><strong>Prediction: ${formulaHTML(p.f)}</strong>
          <p>${p.metal.name} likes to lose ${p.plus} electron${p.plus > 1 ? "s" : ""} (${p.metal.sym}<sup>${chargeText(p.plus)}</sup>) and ${p.non.name.toLowerCase()} likes to gain ${-p.minus} (${p.non.sym}<sup>${chargeText(p.minus)}</sup>). Balance the charges and you get <b>${p.name}</b>.</p>
          <button class="btn small-btn" data-load='${JSON.stringify(p.comp)}'>Use these amounts</button></div>`;
      }
      molView.setFormula(state.flask, window.Chem);
      $("#molNote").textContent = "Your atoms · drag to turn";
    }
    if (res.sameSet.length) {
      html += `<h3>Try other amounts of the same elements</h3><div class="mini-list">${res.sameSet.slice(0, 8).map(c => miniCard(c)).join("")}</div>`;
    }
    if (res.bigger.length) {
      html += `<h3>Add more elements to make</h3><div class="mini-list">${res.bigger.slice(0, 6).map(c => miniCard(c)).join("")}</div>`;
    }
    body.innerHTML = html;
    body.querySelectorAll("[data-load]").forEach(b => b.addEventListener("click", () => {
      state.flask = JSON.parse(b.dataset.load); saveFlask(); mix();
    }));
    openModal("#result");
    molView.resize(); molView.start();
  }

  function typeBadge(c) { return `<span class="type-badge" data-type="${c.type}">${c.type}</span>`; }
  function resultCard(c, isNew) {
    const mass = molarMass(c.comp);
    const parts = Object.keys(c.comp).map(s => {
      const share = BY_SYMBOL[s].mass * c.comp[s] / mass * 100;
      return `<div class="bar-row"><span>${s}</span><div class="bar"><i data-cat="${BY_SYMBOL[s].cat}" style="width:${share.toFixed(1)}%"></i></div><span>${share.toFixed(1)}%</span></div>`;
    }).join("");
    return `
      <p class="kicker">${isNew ? "✨ New discovery" : "You made"}</p>
      <h2 id="resultTitle" class="formula">${formulaHTML(c.f, c.q)}</h2>
      <p class="result-name">${c.name} ${typeBadge(c)}</p>
      <p class="fact">${c.fact}</p>
      <dl class="facts compact">
        <div><dt>Molar mass</dt><dd>${fmtMolar(mass)} g/mol</dd></div>
        <div><dt>Atoms</dt><dd>${c.atoms}</dd></div>
        <div><dt>Charge</dt><dd>${c.q ? chargeText(c.q) + (c.q > 0 ? " (lost electrons)" : " (gained electrons)") : "Neutral"}</dd></div>
      </dl>
      <h3>Mass of each element</h3>${parts}`;
  }
  function miniCard(c, sameAtoms) {
    const known = state.found.has(c.id);
    return `<button class="mini" data-load='${JSON.stringify(c.comp)}' title="${sameAtoms ? "" : "Load these atoms into the flask"}">
      <span class="mini-f">${formulaHTML(c.f, c.q)}</span>
      <span class="mini-n">${known || sameAtoms ? c.name : "???"}</span></button>`;
  }

  /* ---------- discoveries ---------- */
  function updateFoundCount() { $("#foundCount").textContent = `${state.found.size}/${COMPOUNDS.length}`; }
  $("#openFound").addEventListener("click", () => {
    const grid = $("#foundGrid");
    $("#foundIntro").textContent = state.found.size
      ? `You have found ${state.found.size} of ${COMPOUNDS.length}. Click one to put its atoms in the flask.`
      : `Nothing yet. Switch to Mix, add atoms and press Mix. There are ${COMPOUNDS.length} things to find.`;
    const groups = [["Molecules", c => c.type === "Molecule" || c.type === "Element molecule"],
                    ["Ionic compounds", c => c.type === "Ionic compound"],
                    ["Ions", c => c.q !== 0]];
    grid.innerHTML = groups.map(([title, test]) => {
      const list = COMPOUNDS.filter(test);
      const got = list.filter(c => state.found.has(c.id));
      return `<section><h3>${title} <span class="muted">${got.length}/${list.length}</span></h3><div class="mini-list">
        ${list.map(c => state.found.has(c.id)
          ? `<button class="mini" data-load='${JSON.stringify(c.comp)}'><span class="mini-f">${formulaHTML(c.f, c.q)}</span><span class="mini-n">${c.name}</span></button>`
          : `<span class="mini locked" aria-label="Not found yet"><span class="mini-f">?</span><span class="mini-n">${"•".repeat(Math.min(c.atoms, 6))}</span></span>`).join("")}
      </div></section>`;
    }).join("");
    grid.querySelectorAll("[data-load]").forEach(b => b.addEventListener("click", () => {
      state.flask = JSON.parse(b.dataset.load); saveFlask(); closeModal("#found");
      if (state.mode !== "mix") setMode("mix");
      mix();
    }));
    openModal("#found");
  });

  /* ---------- modals & toast ---------- */
  let lastFocus = null;
  function openModal(sel) {
    lastFocus = document.activeElement;
    const m = $(sel); m.setAttribute("aria-hidden", "false");
    m.querySelector(".modal-close").focus();
  }
  function closeModal(sel) {
    const m = $(sel); m.setAttribute("aria-hidden", "true");
    if (sel === "#result") molView.stop();
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll(".modal").forEach(m => {
    m.addEventListener("click", e => { if (e.target === m || e.target.closest("[data-close]")) closeModal("#" + m.id); });
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    const open = document.querySelector('.modal[aria-hidden="false"]');
    if (open) closeModal("#" + open.id);
    else if (state.current) closeSheet();
  });

  let toastTimer;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  function fmtMass(m) { return Number.isInteger(m) ? `(${m})` : +m.toFixed(3); }
  function fmtMolar(m) { return m.toFixed(2); }

  /* ---------- start ---------- */
  table.addEventListener("mouseleave", idlePreview);
  updateFoundCount();
  setMode(state.mode);
})();
