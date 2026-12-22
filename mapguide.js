/* Map Guide touches for Atomix, from the Map Guide UI Kit:
   a side menu with element groups (eye switches, counts, show/hide all, search)
   and discovery progress with green bars, like the kit's "found" places. */
(function () {
  "use strict";
  const { ELEMENTS, COMPOUNDS } = window.Chem;
  const CATS = window.CATEGORIES;
  const T = window.I18N ? window.I18N.t : (k => k);
  const $ = s => document.querySelector(s);
  const KEY = "atomix.mg-hidden";
  const wide = matchMedia("(min-width: 1100px)");

  const GROUPS = [
    ["metals", ["am", "ae", "tm", "pt", "la", "ac"]],
    ["nonmetals", ["nm", "hl", "ng"]],
    ["between", ["md", "un"]]
  ];
  let hidden = new Set();
  try { hidden = new Set(JSON.parse(localStorage.getItem(KEY)) || []); } catch { /* ignore */ }

  /* ---------- build the side menu ---------- */
  const side = document.createElement("aside");
  side.className = "mg-sidebar mga-side";
  side.setAttribute("aria-label", T("sideLabel"));
  const firstSym = cat => ELEMENTS.find(e => e.cat === cat).sym;
  const count = cat => ELEMENTS.filter(e => e.cat === cat).length;
  side.innerHTML = `
    <button class="mg-sidebar__tab" type="button" aria-expanded="false"><span>☰</span> ${T("menu")}</button>
    <div class="mg-sidebar__body">
      <div class="mg-brand"><span class="mg-dot" aria-hidden="true"></span>
        <span class="mg-brand__name">${T("elementGuide")}<small>${T("guideSub")}</small></span>
        <button class="mg-btn mg-btn--icon mga-close" type="button" aria-label="${T("closeMenu")}">✕</button></div>
      <div class="mg-split">
        <button class="mg-btn mg-btn--sm" type="button" data-all="show">${T("showAll")}</button>
        <button class="mg-btn mg-btn--sm" type="button" data-all="hide">${T("hideAll")}</button>
      </div>
      ${GROUPS.map(([g, cats]) => `
        <div class="mg-group">
          <div class="mg-group__head"><span class="mg-label">${T(g)}</span>
            <button class="mg-eye" type="button" data-eye="${g}" aria-label="${T("showHide", { g: T(g) })}"></button></div>
          ${cats.map(c => `
            <button class="mg-cat" type="button" data-cat="${c}" aria-pressed="true">
              <span class="mg-cat__icon" aria-hidden="true">${firstSym(c)}</span>
              <span class="mg-cat__name">${CATS[c]}</span>
              <span class="mg-count">${count(c)}</span>
            </button>`).join("")}
        </div>`).join("")}
      <div class="mga-found">
        <span class="mg-label">${T("discoveries")}</span>
        <div class="mga-found__big"><b data-found-n>0</b><span class="mg-count" data-found-of></span></div>
        <div class="mg-progress"><span data-bar="all" style="width:0"></span></div>
        ${[["Molecules", "molecules"], ["Ionic compounds", "ionic"], ["Ions", "ions"]].map(([t, k]) => `
          <div class="mga-row"><span>${T(k)}</span><span class="mg-count" data-count="${t}"></span></div>
          <div class="mg-progress"><span data-bar="${t}" style="width:0"></span></div>`).join("")}
        <button class="mg-btn" type="button" data-open-found>${T("seeAll")}</button>
      </div>
      <p class="mga-tip">${T("tip")}</p>
    </div>`;
  document.body.appendChild(side);
  const scrim = document.createElement("div");
  scrim.className = "mga-scrim";
  document.body.appendChild(scrim);

  /* ---------- open / close ---------- */
  const tab = side.querySelector(".mg-sidebar__tab");
  function setOpen(open) {
    side.classList.toggle("is-open", open);
    document.body.classList.toggle("mga-open", open);
    tab.setAttribute("aria-expanded", String(open));
    tab.innerHTML = open ? `<span>✕</span> ${T("close")}` : `<span>☰</span> ${T("menu")}`;
  }
  side.querySelector(".mga-close").addEventListener("click", () => setOpen(false));
  scrim.addEventListener("click", () => setOpen(false));
  tab.addEventListener("click", () => setOpen(!side.classList.contains("is-open")));
  setOpen(wide.matches);
  wide.addEventListener("change", e => setOpen(e.matches));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !wide.matches && side.classList.contains("is-open")) setOpen(false);
  });

  // keep the menu under the sticky top bar
  const top = $(".top");
  const fitTop = () => document.documentElement.style.setProperty("--mg-top", top.offsetHeight + "px");
  new ResizeObserver(fitTop).observe(top); fitTop();

  /* ---------- show / hide groups ---------- */
  function apply() {
    side.querySelectorAll(".mg-cat").forEach(b => b.setAttribute("aria-pressed", String(!hidden.has(b.dataset.cat))));
    GROUPS.forEach(([g, cats]) => {
      const on = cats.some(c => !hidden.has(c));
      const eye = side.querySelector(`[data-eye="${g}"]`);
      eye.setAttribute("aria-pressed", String(on)); eye.textContent = on ? "👁" : "◌";
    });
    document.querySelectorAll(".tile").forEach(t => t.classList.toggle("mg-off", hidden.has(t.dataset.cat)));
    try { localStorage.setItem(KEY, JSON.stringify([...hidden])); } catch { /* ignore */ }
  }
  side.addEventListener("click", e => {
    const cat = e.target.closest(".mg-cat"), eye = e.target.closest(".mg-eye"), all = e.target.closest("[data-all]");
    if (cat) { const c = cat.dataset.cat; hidden.has(c) ? hidden.delete(c) : hidden.add(c); apply(); }
    if (eye) {
      const cats = GROUPS.find(([g]) => g === eye.dataset.eye)[1];
      const anyOn = cats.some(c => !hidden.has(c));
      cats.forEach(c => anyOn ? hidden.add(c) : hidden.delete(c)); apply();
    }
    if (all) { hidden = all.dataset.all === "hide" ? new Set(Object.keys(CATS)) : new Set(); apply(); }
    if (e.target.closest("[data-open-found]")) { $("#openFound").click(); if (!wide.matches) setOpen(false); }
  });
  apply();

  /* ---------- discovery progress ---------- */
  const types = {
    Molecules: c => c.q === 0 && (c.type === "Molecule" || c.type === "Element molecule"),
    "Ionic compounds": c => c.q === 0 && c.type === "Ionic compound",
    Ions: c => c.q !== 0
  };
  function progress() {
    let found;
    try { found = new Set(JSON.parse(localStorage.getItem("atomix.found")) || []); } catch { found = new Set(); }
    side.querySelector("[data-found-n]").textContent = found.size;
    side.querySelector("[data-found-of]").textContent = T("ofAll", { n: COMPOUNDS.length });
    side.querySelector('[data-bar="all"]').style.width = (found.size / COMPOUNDS.length * 100) + "%";
    for (const [t, test] of Object.entries(types)) {
      const list = COMPOUNDS.filter(test), got = list.filter(c => found.has(c.id)).length;
      side.querySelector(`[data-count="${t}"]`).textContent = `${got} / ${list.length}`;
      side.querySelector(`[data-bar="${t}"]`).style.width = (got / list.length * 100) + "%";
    }
  }
  // the app updates this counter whenever something new is found
  new MutationObserver(progress).observe($("#foundCount"), { childList: true, characterData: true, subtree: true });
  progress();
})();
