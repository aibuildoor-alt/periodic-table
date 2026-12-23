/* Atomix: colour the periodic table by a property (periodic trends),
   or by solid / liquid / gas at a temperature you choose with a slider.
   The bar sits on top of the periodic table. Runs after app.js. */
(function () {
  "use strict";
  const { ELEMENTS } = window.Chem, S = window.Science;
  const I = window.I18N, T = I.t, nf = I.nf;
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("atomix." + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("atomix." + k, JSON.stringify(v)); } catch { /* ignore */ } } };

  I.add({
    en: {
      colourBy: "Colour by", vGroups: "Element groups", vState: "Solid, liquid or gas (temperature)", vRadius: "Atomic radius",
      vEn: "Electronegativity", vIe: "Ionization energy", vDensity: "Density", vMelt: "Melting point", vBoil: "Boiling point", vYear: "Year discovered",
      low: "Low", high: "High", noData: "No data", older: "Ancient", temp: "Temperature",
      sSolid: "Solid", sLiquid: "Liquid", sGas: "Gas", sUnknown: "Not known",
      pAbs: "Absolute zero", pIce: "Water freezes", pRoom: "Room", pBody: "Human body", pBoilW: "Water boils", pLava: "Lava", pSun: "Surface of the Sun",
      trRadius: "Atoms get bigger going down a group (more shells) and smaller going right across a period (more protons pull the electrons in).",
      trEn: "Grows going right across a period and going up a group. Fluorine pulls electrons the hardest. Noble gases have no value.",
      trIe: "Grows going right across a period and going up a group. Noble gases hold their electrons the tightest; alkali metals lose one most easily.",
      trDensity: "The densest metals are in the middle of the d-block: osmium and iridium. Gases are the lightest.",
      trMelt: "Highest in the middle of the d-block (tungsten) and for carbon. Lowest for the noble gases.",
      trBoil: "Highest for rhenium and tungsten. Lowest for helium.",
      trYear: "Light tiles were known first. The last row was made in labs after 1940.",
      trState: "Drag the slider. Below the melting point an element is solid; between melting and boiling it is liquid; above the boiling point it is a gas (at normal air pressure).",
      stateCount: "{s} solid · {l} liquid · {g} gas"
    },
    pt: {
      colourBy: "Colorir por", vGroups: "Famílias de elementos", vState: "Sólido, líquido ou gasoso (temperatura)", vRadius: "Raio atómico",
      vEn: "Eletronegatividade", vIe: "Energia de ionização", vDensity: "Densidade", vMelt: "Ponto de fusão", vBoil: "Ponto de ebulição", vYear: "Ano da descoberta",
      low: "Baixo", high: "Alto", noData: "Sem dados", older: "Antiguidade", temp: "Temperatura",
      sSolid: "Sólido", sLiquid: "Líquido", sGas: "Gasoso", sUnknown: "Não se sabe",
      pAbs: "Zero absoluto", pIce: "A água congela", pRoom: "Ambiente", pBody: "Corpo humano", pBoilW: "A água ferve", pLava: "Lava", pSun: "Superfície do Sol",
      trRadius: "O raio atómico aumenta ao longo de um grupo (mais camadas) e diminui ao longo de um período, da esquerda para a direita (mais protões puxam os eletrões).",
      trEn: "A eletronegatividade aumenta ao longo de um período e diminui ao longo de um grupo. O flúor é o mais eletronegativo. Os gases nobres não têm valor.",
      trIe: "A energia de ionização aumenta ao longo de um período e diminui ao longo de um grupo. Os gases nobres seguram melhor os eletrões; os metais alcalinos perdem um com mais facilidade.",
      trDensity: "Os metais mais densos estão no meio do bloco d: ósmio e irídio. Os gases são os menos densos.",
      trMelt: "Mais alto no meio do bloco d (tungsténio) e no carbono. Mais baixo nos gases nobres.",
      trBoil: "Mais alto no rénio e no tungsténio. Mais baixo no hélio.",
      trYear: "As peças claras foram conhecidas primeiro. A última linha foi feita em laboratório depois de 1940.",
      trState: "Arrasta o cursor. Abaixo do ponto de fusão o elemento é sólido; entre a fusão e a ebulição é líquido; acima do ponto de ebulição é gasoso (à pressão normal do ar).",
      stateCount: "{s} sólidos · {l} líquidos · {g} gasosos"
    }
  });

  const SD = window.SCIENCE_DATA;
  const PROPS = {
    radius: { get: e => SD.RADIUS[e.z - 1], unit: "pm", label: "vRadius", trend: "trRadius" },
    en: { get: e => e.en, unit: "", label: "vEn", trend: "trEn" },
    ie: { get: e => SD.IE1[e.z - 1], unit: "kJ/mol", label: "vIe", trend: "trIe" },
    density: { get: e => e.density, unit: "g/cm³", label: "vDensity", trend: "trDensity" },
    melt: { get: e => e.melt, unit: "°C", label: "vMelt", trend: "trMelt" },
    boil: { get: e => e.boil, unit: "°C", label: "vBoil", trend: "trBoil" },
    year: { get: e => e.year == null ? null : e.year === 0 ? 1600 : e.year, unit: "", label: "vYear", trend: "trYear" }
  };
  // viridis: dark purple (low) to yellow (high); reads well in light and dark looks and for colour-blind eyes
  const RAMP = ["#440154", "#482878", "#3e4a89", "#31688e", "#26828e", "#1f9e89", "#35b779", "#6ece58", "#b5de2b", "#fde725"];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function ramp(t) {
    t = Math.min(1, Math.max(0, t));
    const x = t * (RAMP.length - 1), i = Math.min(RAMP.length - 2, Math.floor(x)), f = x - i;
    const a = hex(RAMP[i]), b = hex(RAMP[i + 1]);
    return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(",")})`;
  }
  const STATE = { solid: ["#4b5d7a", "#eef3ff"], liquid: ["#1d6fd1", "#ffffff"], gas: ["#e2702a", "#1d0c00"], unknown: ["#30333b", "#a7b0c0"] };

  const view = { kind: store.get("view", "groups"), tempK: store.get("tempK", 298) };
  if (view.kind !== "groups" && view.kind !== "state" && !PROPS[view.kind]) view.kind = "groups";

  /* ---------- the bar ---------- */
  const wrap = document.querySelector(".table-wrap");
  const bar = document.createElement("div");
  bar.className = "vbar";
  bar.innerHTML = `
    <label class="vbar-pick"><span>${T("colourBy")}</span>
      <select id="viewSel">
        <option value="groups">${T("vGroups")}</option>
        <option value="state">${T("vState")}</option>
        ${Object.entries(PROPS).map(([k, p]) => `<option value="${k}">${T(p.label)}</option>`).join("")}
      </select></label>
    <div class="vbar-scale" id="vScale"></div>
    <div class="vbar-temp" id="vTemp" hidden>
      <label class="vbar-slider"><span class="sr-only">${T("temp")}</span>
        <input type="range" id="tempRange" min="0" max="6000" step="1" aria-describedby="tempOut"></label>
      <output id="tempOut" class="vbar-out"></output>
      <div class="vbar-presets">${[[0, "pAbs"], [273, "pIce"], [298, "pRoom"], [310, "pBody"], [373, "pBoilW"], [1473, "pLava"], [5800, "pSun"]]
        .map(([k, l]) => `<button type="button" class="vbar-pre" data-k="${k}">${T(l)}</button>`).join("")}</div>
    </div>
    <p class="vbar-trend" id="vTrend"></p>`;
  wrap.prepend(bar);
  const sel = bar.querySelector("#viewSel"), range = bar.querySelector("#tempRange");

  const tiles = [...document.querySelectorAll("#ptable .tile")];
  const bySym = Object.fromEntries(ELEMENTS.map(e => [e.sym, e]));
  tiles.forEach(t => { if (!t.querySelector(".t-val")) t.insertAdjacentHTML("beforeend", '<span class="t-val" aria-hidden="true"></span>'); });

  function stateAt(e, K) {
    const C = K - 273.15;
    if (e.melt == null && e.boil == null) return "unknown";
    if (e.melt != null && e.boil != null && e.melt > e.boil) return C < e.boil ? "solid" : "gas"; // goes straight to gas (arsenic)
    if (e.boil != null && C >= e.boil) return "gas";
    if (e.melt == null) return "unknown";
    return C < e.melt ? "solid" : e.boil == null ? "unknown" : "liquid";
  }
  function fmt(k, v) {
    if (v == null) return "–";
    if (k === "year") return String(v);
    if (k === "density") return v < .01 ? "<" + nf(.01) : nf(v, { maximumSignificantDigits: v < 10 ? 2 : 3 });
    if (k === "en") return nf(v, { minimumFractionDigits: 1, maximumFractionDigits: 2 });
    return nf(Math.round(v));
  }
  function valueText(k, e) {
    if (k === "state") return T({ solid: "sSolid", liquid: "sLiquid", gas: "sGas", unknown: "sUnknown" }[stateAt(e, view.tempK)]);
    const p = PROPS[k], v = p.get(e);
    if (v == null) return T("noData");
    if (k === "year") return e.year === 0 ? T("older") : String(e.year);
    return `${fmt(k, v)}${p.unit ? " " + p.unit : ""}`;
  }

  function paint() {
    const k = view.kind;
    document.body.dataset.view = k;
    sel.value = k;
    const scale = bar.querySelector("#vScale"), temp = bar.querySelector("#vTemp"), trend = bar.querySelector("#vTrend");
    temp.hidden = k !== "state";
    if (k === "groups") {
      tiles.forEach(t => { t.style.removeProperty("--c-bg"); t.style.removeProperty("--c-ink"); t.querySelector(".t-val").textContent = ""; t.classList.remove("no-data"); });
      scale.innerHTML = ""; trend.textContent = "";
      return;
    }
    if (k === "state") {
      const n = { solid: 0, liquid: 0, gas: 0, unknown: 0 };
      const short = { solid: "s", liquid: "l", gas: "g", unknown: "?" };
      tiles.forEach(t => {
        const s = stateAt(bySym[t.dataset.sym], view.tempK); n[s]++;
        t.style.setProperty("--c-bg", STATE[s][0]); t.style.setProperty("--c-ink", STATE[s][1]);
        t.querySelector(".t-val").textContent = `(${short[s]})`;
        t.classList.toggle("no-data", s === "unknown");
      });
      const C = view.tempK - 273.15;
      bar.querySelector("#tempOut").innerHTML = `<b>${nf(Math.round(C))} °C</b> = ${nf(view.tempK)} K`;
      range.value = view.tempK;
      range.setAttribute("aria-valuetext", `${Math.round(C)} °C, ${view.tempK} K`);
      bar.querySelectorAll(".vbar-pre").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.k === view.tempK)));
      scale.innerHTML = ["solid", "liquid", "gas", "unknown"].map(s => `<span class="vkey"><i style="background:${STATE[s][0]}"></i>${T({ solid: "sSolid", liquid: "sLiquid", gas: "sGas", unknown: "sUnknown" }[s])} <b>${n[s]}</b></span>`).join("");
      trend.textContent = T("trState");
      return;
    }
    const p = PROPS[k];
    const vals = ELEMENTS.map(p.get).filter(v => v != null), lo = Math.min(...vals), hi = Math.max(...vals);
    tiles.forEach(t => {
      const e = bySym[t.dataset.sym], v = p.get(e);
      t.classList.toggle("no-data", v == null);
      if (v == null) { t.style.setProperty("--c-bg", "#2b2e36"); t.style.setProperty("--c-ink", "#9aa3b2"); t.querySelector(".t-val").textContent = "–"; return; }
      const f = (v - lo) / (hi - lo || 1);
      t.style.setProperty("--c-bg", ramp(f)); t.style.setProperty("--c-ink", f > .62 ? "#1a1a1a" : "#ffffff");
      t.querySelector(".t-val").textContent = k === "year" && e.year === 0 ? "" : fmt(k, v);
    });
    const ends = k === "year" ? [T("older"), String(hi)] : [fmt(k, lo), fmt(k, hi)];
    scale.innerHTML = `<span class="vlo">${ends[0]}</span><span class="vgrad" style="background:linear-gradient(90deg,${RAMP.join(",")})"></span><span class="vhi">${ends[1]}${p.unit ? " " + p.unit : ""}</span><span class="vkey"><i class="nd"></i>${T("noData")}</span>`;
    trend.textContent = T(p.trend);
  }

  sel.addEventListener("change", () => { view.kind = sel.value; store.set("view", view.kind); paint(); });
  range.addEventListener("input", () => { view.tempK = +range.value; store.set("tempK", view.tempK); paint(); });
  bar.querySelectorAll(".vbar-pre").forEach(b => b.addEventListener("click", () => { view.tempK = +b.dataset.k; store.set("tempK", view.tempK); paint(); }));

  /* the preview at the top of the table also shows the value */
  tiles.forEach(t => {
    const show = () => {
      if (view.kind === "groups") return;
      const pv = document.querySelector("#preview .pv-text");
      if (!pv || document.querySelector("#preview .pv-sym")?.textContent !== t.dataset.sym) return;
      pv.querySelector(".pv-val")?.remove();
      const label = view.kind === "state" ? `${T("vState").split(" (")[0]} · ${nf(Math.round(view.tempK - 273.15))} °C` : T(PROPS[view.kind].label);
      pv.querySelector("strong").insertAdjacentHTML("afterend", `<span class="pv-val">${label}: <b>${valueText(view.kind, bySym[t.dataset.sym])}</b></span>`);
    };
    t.addEventListener("mouseenter", show); t.addEventListener("focus", show);
  });

  paint();
  window.AtomixViews = { set(k) { view.kind = k; store.set("view", k); paint(); }, stateAt };
})();
