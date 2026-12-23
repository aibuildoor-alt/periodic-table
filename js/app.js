/* Atomix: page behaviour. */
(function () {
  "use strict";
  const { ELEMENTS, BY_SYMBOL, COMPOUNDS, formulaHTML, chargeText, molarMass, hillFormula, analyse, partnersOf } = window.Chem;
  const CATS = window.CATEGORIES;
  const $ = s => document.querySelector(s);
  const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const MAX_EACH = 60, MAX_TOTAL = 80; // C60 needs 60 carbons, sucrose 22 hydrogens
  const T = window.I18N ? window.I18N.t : (k => k);
  const typeName = type => T("type." + type);

  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("atomix." + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("atomix." + k, JSON.stringify(v)); } catch { /* private mode */ } }
  };

  const state = {
    mode: store.get("mode", "learn"),
    flask: store.get("flask", {}),            // { H: 2, O: 1 }
    charge: store.get("charge", 0),           // extra charge: electrons taken away (+) or added (−)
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
        ? `<div class="pv-text"><strong>${T("mixingT")}</strong><p>${T("mixingP")}</p></div>`
        : `<div class="pv-text"><strong>${T("mixModeT")}</strong><p>${T("mixModeP")}</p></div>`;
    } else {
      preview.innerHTML = `<div class="pv-text"><strong>${T("idleT")}</strong><p>${T("idleP")}</p></div>`;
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
    const en = window.I18N ? window.I18N.enName(el.z - 1).toLowerCase() : "";
    return el.name.toLowerCase().startsWith(q) || en.startsWith(q) || el.sym.toLowerCase() === q || String(el.z) === q;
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
    if (q && !ELEMENTS.some(matchesSearch)) {
      preview.removeAttribute("data-cat"); preview.dataset.none = "1";
      preview.innerHTML = `<div class="pv-text"><strong>${T("noResultsT")}</strong><p>${T("noResultsP", { q: q.replace(/[<>&"]/g, "") })}</p></div>`;
    } else if (preview.dataset.none) { delete preview.dataset.none; idlePreview(); }
  }

  /* ---------- mode ---------- */
  document.querySelectorAll(".mode-btn[data-mode]").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));
  function setMode(m) {
    state.mode = m; store.set("mode", m);
    document.body.dataset.mode = m;
    document.querySelectorAll(".mode-btn[data-mode]").forEach(b => b.setAttribute("aria-checked", String(b.dataset.mode === m)));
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
    const year = el.year === 0 ? T("ancient") : el.year;
    const temp = v => v == null ? T("unknown") : `${v} °C`;
    const sublimes = el.melt != null && el.boil != null && el.melt > el.boil;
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
        <div><dt>${T("atomicMass")}</dt><dd>${fmtMass(el.mass)} u</dd></div>
        <div><dt>${T("shells")}</dt><dd>${el.shells.join(", ")}</dd></div>
        <div><dt>${T("groupPeriod")}</dt><dd>${el.group ?? T("fblock")} · ${el.period}</dd></div>
        <div><dt>${T("commonIons")}</dt><dd>${ions || T("noIons")}</dd></div>
        <div><dt>${T("en")}</dt><dd>${el.en ?? T("unknown")}</dd></div>
        <div><dt>${T("melt")}</dt><dd>${temp(el.melt)}${sublimes ? T("underPressure") : ""}</dd></div>
        <div><dt>${T("boil")}</dt><dd>${temp(el.boil)}${sublimes ? T("sublimes") : ""}</dd></div>
        <div><dt>${T("density")}</dt><dd>${el.density == null ? T("unknown") : el.density + " g/cm³"}</dd></div>
        <div><dt>${T("discovered")}</dt><dd>${year}</dd></div>
      </dl>
      <div class="sheet-actions">
        <button class="btn primary" id="addCurrent">${T("addToFlask", { s: el.sym })}</button>
        <span class="muted small">${used.length ? T(used.length > 1 ? "inRecipesN" : "inRecipes1", { n: used.length }) : T("noRecipes")}</span>
      </div>
      ${window.Science ? window.Science.sheetHTML(el) : ""}`;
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
    if (cur + n > MAX_EACH || total() + n > MAX_TOTAL) { toast(T("flaskFull")); return; }
    state.flask[sym] = cur + n;
    saveFlask(); bump(sym);
  }
  function removeAtom(sym) {
    if (!state.flask[sym]) return;
    if (--state.flask[sym] <= 0) delete state.flask[sym];
    saveFlask();
  }
  function saveFlask() {
    if (!total()) state.charge = 0;
    store.set("flask", state.flask); store.set("charge", state.charge); renderFlask(); refreshTiles(); if (state.mode === "mix") idlePreview(); }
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
      chip.innerHTML = `<button class="f-btn" aria-label="${T("removeOne", { n: el.name })}">−</button><span class="f-sym">${s}<sub>${state.flask[s] > 1 ? state.flask[s] : ""}</sub></span><button class="f-btn" aria-label="${T("addOne", { n: el.name })}">+</button>`;
      const [minus, plus] = chip.querySelectorAll("button");
      minus.addEventListener("click", () => removeAtom(s));
      plus.addEventListener("click", () => addAtom(s));
      flaskItems.appendChild(chip);
    }
    const n = total();
    if (n) {
      // charge: take electrons away (+) or add them (−) to make an ion
      const q = state.charge;
      const chip = document.createElement("div");
      chip.className = "f-chip f-charge"; chip.title = T("chargeTip");
      chip.innerHTML = `<button class="f-btn" aria-label="${T("chargeAdd")}">−</button><span class="f-sym f-q"><small>${T("charge")}</small>${q ? chargeText(q) : "0"}</span><button class="f-btn" aria-label="${T("chargeTake")}">+</button>`;
      const [minus, plus] = chip.querySelectorAll("button");
      minus.disabled = q <= -4; plus.disabled = q >= 4;
      minus.addEventListener("click", () => { state.charge--; saveFlask(); });
      plus.addEventListener("click", () => { state.charge++; saveFlask(); });
      flaskItems.prepend(chip); // first, so it is always in view
    }
    $("#flaskSummary").innerHTML = n
      ? `${hillFormula(state.flask).replace(/(\d+)/g, "<sub>$1</sub>")}${state.charge ? `<sup>${chargeText(state.charge)}</sup>` : ""} · ${n} ${T(n > 1 ? "atomsN" : "atoms1")} · ${fmtMolar(molarMass(state.flask))} g/mol`
      : (state.mode === "mix" ? T("clickToAdd") : T("switchToMix"));
    mixBtn.disabled = !n;
    $("#flask").classList.toggle("has-items", n > 0);
  }
  $("#clearFlask").addEventListener("click", () => { state.flask = {}; state.charge = 0; saveFlask(); });
  mixBtn.addEventListener("click", mix);

  /* ---------- mixing ---------- */
  const molView = new Render3D.MoleculeView($("#molCanvas"));

  function mix() {
    const res = analyse(state.flask);
    const q = state.charge;
    let otherQ = [];
    if (q) { otherQ = res.exact.filter(c => c.q !== q); res.exact = res.exact.filter(c => c.q === q); }
    const body = $("#resultBody");
    let html = "";
    if (res.exact.length) {
      const main = res.exact[0];
      const isNew = !state.found.has(main.id);
      res.exact.filter(c => c.q === main.q).forEach(c => state.found.add(c.id));
      store.set("found", [...state.found]);
      updateFoundCount();
      html += resultCard(main, isNew);
      if (res.exact.length > 1) {
        html += `<h3>${T("sameAtomsAlso")}</h3><div class="mini-list">${res.exact.slice(1).map(c => miniCard(c, true)).join("")}</div>`;
      }
      molView.setFormula(main.comp, window.Chem);
      $("#molNote").textContent = main.type === "Ionic compound" ? T("unitNote") : T("simpleNote");
      if (isNew) toast(T("newDiscoveryToast", { n: main.name }));
    } else {
      const f = hillFormula(state.flask);
      html += `<p class="kicker">${T("noMatch")}</p><h2 id="resultTitle" class="formula">${formulaHTML(f, q)}</h2>
        <p>${T(q ? "noIonP" : "noMatchP")}</p>`;
      if (otherQ.length) {
        html += `<h3>${T("otherCharge")}</h3><div class="mini-list">${otherQ.map(c => miniCard(c, true)).join("")}</div>`;
      }
      if (res.predicted && !q) {
        const p = res.predicted;
        const pName = window.I18N ? window.I18N.ionicName(p.metal, p.non, p.name) : p.name;
        html += `<div class="predict"><strong>${T("prediction")}: ${formulaHTML(p.f)}</strong>
          <p>${T("predictP", { metal: window.I18N && window.I18N.lang === "pt" ? p.metal.name.toLowerCase() : p.metal.name, plus: p.plus, electrons: T(p.plus > 1 ? "electronN" : "electron1"),
            mion: `${p.metal.sym}<sup>${chargeText(p.plus)}</sup>`, non: p.non.name.toLowerCase(), minus: -p.minus,
            nion: `${p.non.sym}<sup>${chargeText(p.minus)}</sup>`, name: pName })}</p>
          <button class="btn small-btn" data-load='${JSON.stringify(p.comp)}'>${T("useAmounts")}</button></div>`;
      }
      molView.setFormula(state.flask, window.Chem);
      $("#molNote").textContent = T("yourAtomsNote");
    }
    if (res.sameSet.length) {
      html += `<h3>${T("tryOther")}</h3><div class="mini-list">${res.sameSet.slice(0, 8).map(c => miniCard(c)).join("")}</div>`;
    }
    if (res.bigger.length) {
      html += `<h3>${T("addMore")}</h3><div class="mini-list">${res.bigger.slice(0, 6).map(c => miniCard(c)).join("")}</div>`;
    }
    body.innerHTML = html;
    body.querySelectorAll("[data-load]").forEach(b => b.addEventListener("click", () => {
      state.flask = JSON.parse(b.dataset.load); state.charge = +(b.dataset.q || 0); saveFlask(); mix();
    }));
    openModal("#result");
    molView.resize(); molView.start();
  }

  function typeBadge(c) { return `<span class="type-badge" data-type="${c.type}">${typeName(c.type)}</span>`; }
  function resultCard(c, isNew) {
    const mass = molarMass(c.comp);
    const parts = Object.keys(c.comp).map(s => {
      const share = BY_SYMBOL[s].mass * c.comp[s] / mass * 100;
      return `<div class="bar-row"><span>${s}</span><div class="bar"><i data-cat="${BY_SYMBOL[s].cat}" style="width:${share.toFixed(1)}%"></i></div><span>${share.toFixed(1)}%</span></div>`;
    }).join("");
    return `
      <p class="kicker">${isNew ? T("newDiscovery") : T("youMade")}</p>
      <h2 id="resultTitle" class="formula">${formulaHTML(c.f, c.q)}</h2>
      <div class="spoiler" title="${T("reveal")}"><p class="result-name">${c.name} ${typeBadge(c)}</p>
      <p class="fact">${c.fact}</p></div>
      <dl class="facts compact">
        <div><dt>${T("molarMass")}</dt><dd>${fmtMolar(mass)} g/mol</dd></div>
        <div><dt>${T("atomsL")}</dt><dd>${c.atoms}</dd></div>
        <div><dt>${T("charge")}</dt><dd>${c.q ? chargeText(c.q) + (c.q > 0 ? T("lost") : T("gained")) : T("neutral")}</dd></div>
      </dl>
      <h3>${T("massShare")}</h3>${parts}
      ${window.Details ? window.Details.html(c) : ""}`;
  }
  function miniCard(c, sameAtoms) {
    const known = state.found.has(c.id);
    return `<button class="mini" data-load='${JSON.stringify(c.comp)}' data-q="${c.q}" title="${sameAtoms ? "" : T("loadAtoms")}">
      <span class="mini-f">${formulaHTML(c.f, c.q)}</span>
      <span class="mini-n">${known || sameAtoms ? c.name : "???"}</span></button>`;
  }

  /* ---------- discoveries ---------- */
  function updateFoundCount() { $("#foundCount").textContent = `${state.found.size}/${COMPOUNDS.length}`; }
  $("#openFound").addEventListener("click", () => {
    const grid = $("#foundGrid");
    $("#foundIntro").textContent = state.found.size
      ? T("foundSome", { n: state.found.size, all: COMPOUNDS.length })
      : T("foundNone", { all: COMPOUNDS.length });
    const groups = [[T("molecules"), c => c.type === "Molecule" || c.type === "Element molecule"],
                    [T("ionic"), c => c.type === "Ionic compound"],
                    [T("ions"), c => c.q !== 0]];
    grid.innerHTML = groups.map(([title, test]) => {
      const list = COMPOUNDS.filter(test);
      const got = list.filter(c => state.found.has(c.id));
      return `<section><h3>${title} <span class="muted">${got.length}/${list.length}</span></h3><div class="mini-list">
        ${list.map(c => state.found.has(c.id)
          ? `<button class="mini" data-load='${JSON.stringify(c.comp)}' data-q="${c.q}"><span class="mini-f">${formulaHTML(c.f, c.q)}</span><span class="mini-n">${c.name}</span></button>`
          : `<span class="mini locked" aria-label="${T("notFound")}"><span class="mini-f">?</span><span class="mini-n">${"•".repeat(Math.min(c.atoms, 6))}</span></span>`).join("")}
      </div></section>`;
    }).join("");
    grid.querySelectorAll("[data-load]").forEach(b => b.addEventListener("click", () => {
      state.flask = JSON.parse(b.dataset.load); state.charge = +(b.dataset.q || 0); saveFlask(); closeModal("#found");
      if (state.mode !== "mix") setMode("mix");
      mix();
    }));
    openModal("#found");
  });

  /* ---------- modals & toast ---------- */
  let lastFocus = null;
  function openModal(sel) {
    const act = document.activeElement;
    if (!act || !act.closest(".modal")) lastFocus = act; // keep the place to return to outside the dialogs
    const m = $(sel); m.inert = false; m.setAttribute("aria-hidden", "false");
    m.querySelector(".modal-close").focus();
  }
  function closeModal(sel) {
    const m = $(sel);
    // move focus out first, so it is never left inside a hidden dialog
    if (lastFocus && document.contains(lastFocus) && !m.contains(lastFocus)) lastFocus.focus();
    else if (m.contains(document.activeElement)) document.activeElement.blur();
    m.setAttribute("aria-hidden", "true"); m.inert = true;
    if (sel === "#result") molView.stop();
  }
  document.querySelectorAll(".modal").forEach(m => {
    m.addEventListener("click", e => { if (e.target === m || e.target.closest("[data-close]")) closeModal("#" + m.id); });
  });
  document.querySelectorAll('.modal[aria-hidden="true"]').forEach(m => { m.inert = true; });
  document.addEventListener("keydown", e => {
    const openM = document.querySelector('.modal[aria-hidden="false"]');
    if (e.key === "Tab" && openM) { // keep keyboard focus inside the open dialog
      const f = [...openM.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")].filter(n => !n.disabled && n.offsetParent);
      if (f.length) {
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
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
  const h1 = document.createElement("h1"); h1.className = "sr-only"; h1.textContent = document.title;
  document.querySelector("main").prepend(h1);
  updateFoundCount();
  setMode(state.mode);
  /* used by the other files (views.js, tools.js) */
  window.Atomix = {
    add: addAtom, open: openSheet, found: state.found, openModal, closeModal, toast,
    make(comp, q) { state.flask = { ...comp }; state.charge = q || 0; saveFlask(); if (state.mode !== "mix") setMode("mix"); mix(); }
  };
})();
