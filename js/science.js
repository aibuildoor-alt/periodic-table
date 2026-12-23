/* Atomix: science helpers for the teacher tools.
   Electron configurations and orbital boxes, emission spectra and photon energy,
   a formula reader, and the equation solver used by "Acertar as equações".
   Also adds the new parts of the element panel. Runs after chem.js. */
(function () {
  "use strict";
  const { ELEMENTS, BY_SYMBOL } = window.Chem;
  const SD = window.SCIENCE_DATA;
  const I = window.I18N, T = I.t, lang = I.lang, nf = I.nf;

  I.add({
    en: {
      config: "Electron configuration", configShort: "Short form", configBoxes: "Orbital boxes",
      configNote: "Electrons fill the sub-levels from the lowest energy up. Each box is one orbital: 2 electrons at most, with opposite spins (↑↓). In a sub-level, electrons spread out one per box before they pair up (Hund's rule).",
      configExc: "This element is an exception: one electron moves to make a half-full or full d sub-level, which is more stable.",
      configPred: "Predicted: this atom lasts too short a time to measure.",
      valenceBoxes: "Outer (valence) sub-levels", allBoxes: "All sub-levels",
      radius: "Atomic radius", ie: "1st ionization energy", props: "More properties",
      spectrum: "Light spectrum", emission: "Emission (the light it gives off)", absorption: "Absorption (the light it takes in)",
      specNote: "Each line is light of one wavelength. It is given off when an electron jumps down to a lower energy level, and taken in when it jumps up. Every element has its own lines, like a fingerprint.",
      specNone: "Atomix doesn't have the visible lines of this element yet.",
      lineT: "λ (nm)", freqT: "f (10¹⁴ Hz)", energyT: "E (10⁻¹⁹ J)", evT: "E (eV)", jumpT: "Jump",
      photonNote: "Photon energy: E = h·f = h·c/λ, with h = 6,63 × 10⁻³⁴ J·s and c = 3,00 × 10⁸ m/s.",
      flame: "Flame test colour", noFlame: "No clear flame colour",
      fErrEmpty: "Write a formula, for example H2O.", fErrChar: "I don't understand “{c}”.", fErrEl: "“{c}” is not an element symbol. Check the capital letters: Co is cobalt, CO is carbon + oxygen.",
      fErrParen: "A bracket is not closed."
    },
    pt: {
      config: "Configuração eletrónica", configShort: "Forma abreviada", configBoxes: "Diagrama de caixas",
      configNote: "Os eletrões ocupam as subcamadas da energia mais baixa para a mais alta (Princípio da Construção). Cada caixa é uma orbital: no máximo 2 eletrões, com spins opostos (↑↓, Princípio de Exclusão de Pauli). Numa subcamada, os eletrões ficam um em cada caixa antes de emparelhar (Regra de Hund).",
      configExc: "Este elemento é uma exceção: um eletrão muda de lugar para a subcamada d ficar meio cheia ou cheia, o que é mais estável.",
      configPred: "Prevista: este átomo dura tão pouco que não se consegue medir.",
      valenceBoxes: "Subcamadas de valência", allBoxes: "Todas as subcamadas",
      radius: "Raio atómico", ie: "1.ª energia de ionização", props: "Mais propriedades",
      spectrum: "Espectro da luz", emission: "Emissão (a luz que emite)", absorption: "Absorção (a luz que absorve)",
      specNote: "Cada risca é luz de um só comprimento de onda. É emitida quando um eletrão desce para um nível de energia mais baixo, e absorvida quando sobe. Cada elemento tem as suas riscas, como uma impressão digital.",
      specNone: "O Atomix ainda não tem as riscas visíveis deste elemento.",
      lineT: "λ (nm)", freqT: "f (10¹⁴ Hz)", energyT: "E (10⁻¹⁹ J)", evT: "E (eV)", jumpT: "Transição",
      photonNote: "Energia do fotão: E = h·f = h·c/λ, com h = 6,63 × 10⁻³⁴ J·s e c = 3,00 × 10⁸ m/s.",
      flame: "Cor no teste de chama", noFlame: "Sem cor de chama clara",
      fErrEmpty: "Escreve uma fórmula, por exemplo H2O.", fErrChar: "Não percebo “{c}”.", fErrEl: "“{c}” não é o símbolo de um elemento. Vê as maiúsculas: Co é cobalto, CO é carbono + oxigénio.",
      fErrParen: "Falta fechar um parêntese."
    }
  });

  /* ---------- electron configuration ---------- */
  const ORDER = ["1s","2s","2p","3s","3p","4s","3d","4p","5s","4d","5p","6s","4f","5d","6p","7s","5f","6d","7p"];
  const CAP = { s: 2, p: 6, d: 10, f: 14 };
  const NOBLE = [[2, "He"], [10, "Ne"], [18, "Ar"], [36, "Kr"], [54, "Xe"], [86, "Rn"]];
  // measured ground states that break the filling order (written after the noble gas core)
  const EXC = {
    24: "3d5 4s1", 29: "3d10 4s1", 41: "4d4 5s1", 42: "4d5 5s1", 44: "4d7 5s1", 45: "4d8 5s1", 46: "4d10",
    47: "4d10 5s1", 57: "5d1 6s2", 58: "4f1 5d1 6s2", 64: "4f7 5d1 6s2", 78: "4f14 5d9 6s1", 79: "4f14 5d10 6s1",
    89: "6d1 7s2", 90: "6d2 7s2", 91: "5f2 6d1 7s2", 92: "5f3 6d1 7s2", 93: "5f4 6d1 7s2", 96: "5f7 6d1 7s2", 103: "5f14 7s2 7p1"
  };
  function fill(z) {
    const out = []; let left = z;
    for (const s of ORDER) { if (!left) break; const e = Math.min(CAP[s[1]], left); out.push({ s, e }); left -= e; }
    return out;
  }
  function coreOf(z) { let c = null; for (const n of NOBLE) if (n[0] < z) c = n; return c; }
  function config(z) {
    const core = coreOf(z);
    let subs;
    if (EXC[z]) {
      const outer = EXC[z].split(" ").map(t => ({ s: t.slice(0, 2), e: +t.slice(2) }));
      subs = [...fill(core[0]), ...outer].sort((a, b) => ORDER.indexOf(a.s) - ORDER.indexOf(b.s));
    } else subs = fill(z);
    const coreN = core ? fill(core[0]).length : 0;
    const sup = n => String(n).replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
    const txt = list => list.map(x => x.s + sup(x.e)).join(" ");
    const valence = subs.slice(coreN); // the core sub-levels always come first
    return {
      subs, valence, exception: !!EXC[z], predicted: z >= 104,
      full: txt(subs),
      short: core ? `[${core[1]}] ${txt(valence)}` : txt(subs)
    };
  }
  /* boxes for some sub-levels: Hund's rule (one up in each box, then pair) */
  function boxesHTML(list) {
    return `<div class="ox-row">${list.map(({ s, e }) => {
      const n = CAP[s[1]] / 2, box = Array.from({ length: n }, (_, i) => (e > i ? "↑" : "") + (e > i + n ? "↓" : ""));
      return `<div class="ox-sub"><div class="ox-boxes">${box.map(b => `<span class="ox-box">${b}</span>`).join("")}</div><span class="ox-lab">${s}</span></div>`;
    }).join("")}</div>`;
  }

  /* ---------- light ---------- */
  function wlColor(w) {
    let r = 0, g = 0, b = 0;
    if (w < 440) { r = (440 - w) / 60; b = 1; }
    else if (w < 490) { g = (w - 440) / 50; b = 1; }
    else if (w < 510) { g = 1; b = (510 - w) / 20; }
    else if (w < 580) { r = (w - 510) / 70; g = 1; }
    else if (w < 645) { r = 1; g = (645 - w) / 65; }
    else r = 1;
    const f = w < 420 ? .3 + .7 * (w - 380) / 40 : w > 700 ? .3 + .7 * (780 - w) / 80 : 1;
    const c = v => Math.round(255 * Math.pow(Math.max(0, v * f), .8));
    return `rgb(${c(r)},${c(g)},${c(b)})`;
  }
  const MIN = 380, MAX = 780, pos = w => ((w - MIN) / (MAX - MIN) * 100).toFixed(2) + "%";
  const RAINBOW = `linear-gradient(90deg, ${Array.from({ length: 41 }, (_, i) => `${wlColor(MIN + i * 10)} ${(i * 2.5).toFixed(1)}%`).join(", ")})`;
  const photon = w => { const E = 6.626e-34 * 2.998e8 / (w * 1e-9); return { f: 2.998e8 / (w * 1e-9), E, eV: E / 1.602e-19 }; };
  function spectrumHTML(el) {
    const lines = SD.SPECTRA[el.sym];
    const flame = SD.FLAME[el.sym];
    let html = `<h3 class="sci-h">${T("spectrum")}</h3>`;
    if (!lines) html += `<p class="muted small">${T("specNone")}</p>`;
    else {
      const emit = lines.map(([w, a]) => `<i style="left:${pos(w)};background:${wlColor(w)};opacity:${(.45 + a * .55).toFixed(2)};box-shadow:0 0 ${(3 + a * 6).toFixed(0)}px ${wlColor(w)}"></i>`).join("");
      const absorb = lines.map(([w, a]) => `<i style="left:${pos(w)};opacity:${(.5 + a * .5).toFixed(2)}"></i>`).join("");
      const scale = [400, 500, 600, 700].map(w => `<span style="left:${pos(w)}">${w}</span>`).join("") + `<span class="u">nm</span>`;
      const top = lines.slice().sort((a, b) => b[1] - a[1]).slice(0, 6).sort((a, b) => a[0] - b[0]);
      const hasJump = top.some(l => l[2]);
      html += `<p class="sci-cap">${T("emission")}</p><div class="spec spec-emit" role="img" aria-label="${T("emission")}: ${lines.map(l => nf(l[0]) + " nm").join(", ")}">${emit}</div>
        <p class="sci-cap">${T("absorption")}</p><div class="spec spec-abs" style="background:${RAINBOW}" aria-hidden="true">${absorb}</div>
        <div class="spec-scale" aria-hidden="true">${scale}</div>
        <p class="muted small">${T("specNote")}</p>
        <div class="sci-table-wrap"><table class="sci-table"><thead><tr><th></th><th>${T("lineT")}</th>${hasJump ? `<th>${T("jumpT")}</th>` : ""}<th>${T("freqT")}</th><th>${T("energyT")}</th><th>${T("evT")}</th></tr></thead><tbody>
        ${top.map(([w, , lab]) => { const p = photon(w); return `<tr><td><span class="sw" style="background:${wlColor(w)}"></span></td><td>${nf(w, { minimumFractionDigits: 1 })}</td>${hasJump ? `<td>${lab || ""}</td>` : ""}<td>${nf(p.f / 1e14, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td><td>${nf(p.E / 1e-19, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td><td>${nf(p.eV, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td></tr>`; }).join("")}
        </tbody></table></div><p class="muted small">${T("photonNote")}</p>`;
    }
    html += `<div class="flame-row"><span>${T("flame")}</span>${flame
      ? `<span class="flame"><i style="--f:${flame[0]}"></i>${lang === "pt" ? flame[2] : flame[1]}</span>`
      : `<span class="muted">${T("noFlame")}</span>`}</div>`;
    return html;
  }

  /* ---------- the new parts of the element panel ---------- */
  function sheetHTML(el) {
    const c = config(el.z);
    const r = SD.RADIUS[el.z - 1], ie = SD.IE1[el.z - 1];
    const showAll = el.z <= 20;
    const note = c.predicted ? T("configPred") : c.exception ? T("configExc") : "";
    return `
      <h3 class="sci-h">${T("props")}</h3>
      <dl class="facts">
        <div><dt>${T("radius")}</dt><dd>${r == null ? T("unknown") : nf(r) + " pm"}</dd></div>
        <div><dt>${T("ie")}</dt><dd>${ie == null ? T("unknown") : nf(ie) + " kJ/mol"}</dd></div>
      </dl>
      <h3 class="sci-h">${T("config")}</h3>
      <p class="config">${c.full}</p>
      ${c.subs.length > 3 ? `<p class="config-short"><span class="muted">${T("configShort")}:</span> ${c.short}</p>` : ""}
      ${note ? `<p class="small sci-warn">${note}</p>` : ""}
      <p class="sci-cap">${T("configBoxes")} · ${showAll ? T("allBoxes") : T("valenceBoxes")}</p>
      ${boxesHTML(showAll ? c.subs : c.valence)}
      <p class="muted small">${T("configNote")}</p>
      ${spectrumHTML(el)}`;
  }

  /* ---------- formulas ---------- */
  const SUBS = "₀₁₂₃₄₅₆₇₈₉";
  function parseFormula(str) {
    const s = String(str || "").replace(/\s+/g, "").replace(/[₀-₉]/g, d => SUBS.indexOf(d));
    if (!s) throw new Error(T("fErrEmpty"));
    const total = {};
    for (const part of s.split(/[·.*]/)) {
      if (!part) continue;
      let i = 0;
      const lead = /^\d+/.exec(part); let k = 1;
      if (lead) { k = +lead[0]; i = lead[0].length; }
      const num = () => { const m = /^\d+/.exec(part.slice(i)); if (!m) return 1; i += m[0].length; return +m[0]; };
      const group = () => {
        const out = {};
        while (i < part.length) {
          const ch = part[i];
          if (ch === "(" || ch === "[") { i++; const g = group(); if (part[i] !== ")" && part[i] !== "]") throw new Error(T("fErrParen")); i++; const n = num(); for (const e in g) out[e] = (out[e] || 0) + g[e] * n; }
          else if (ch === ")" || ch === "]") return out;
          else if (/[A-Z]/.test(ch)) {
            let sym = ch; i++;
            if (/[a-z]/.test(part[i] || "")) { sym += part[i]; i++; }
            if (!BY_SYMBOL[sym]) throw new Error(T("fErrEl", { c: sym }));
            const n = num(); out[sym] = (out[sym] || 0) + n;
          } else throw new Error(T("fErrChar", { c: ch }));
        }
        return out;
      };
      const g = group();
      if (i < part.length) throw new Error(T("fErrChar", { c: part[i] }));
      for (const e in g) total[e] = (total[e] || 0) + g[e] * k;
    }
    if (!Object.keys(total).length) throw new Error(T("fErrEmpty"));
    return total;
  }
  const massOf = comp => Object.entries(comp).reduce((m, [s, n]) => m + BY_SYMBOL[s].mass * n, 0);
  const subHTML = f => String(f).replace(/(\d+)/g, "<sub>$1</sub>");
  // keep leading numbers of hydrates big: CuSO4·5H2O
  const formulaHTML = f => String(f).split("·").map((p, i) => i && /^\d+/.test(p) ? p.replace(/^(\d+)(.*)$/, (m, a, b) => a + subHTML(b)) : subHTML(p)).join("·");

  /* ---------- balancing: find the smallest whole numbers ---------- */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
  const fsub = (a, b) => fr(a.n * b.d - b.n * a.d, a.d * b.d), fmul = (a, b) => fr(a.n * b.n, a.d * b.d), fdiv = (a, b) => fr(a.n * b.d, a.d * b.n);
  /* species: [{ comp, side: 1 for reactants, -1 for products }]. Returns whole numbers, or null. */
  function solve(species) {
    const els = [...new Set(species.flatMap(s => Object.keys(s.comp)))], n = species.length;
    const M = els.map(e => species.map(s => fr((s.comp[e] || 0) * s.side)));
    const piv = []; let r = 0;
    for (let c = 0; c < n && r < M.length; c++) {
      let p = r; while (p < M.length && M[p][c].n === 0) p++;
      if (p === M.length) continue;
      [M[r], M[p]] = [M[p], M[r]];
      const pv = M[r][c]; M[r] = M[r].map(x => fdiv(x, pv));
      for (let i = 0; i < M.length; i++) if (i !== r && M[i][c].n !== 0) { const f = M[i][c]; M[i] = M[i].map((x, j) => fsub(x, fmul(f, M[r][j]))); }
      piv.push(c); r++;
    }
    const free = [...Array(n).keys()].filter(c => !piv.includes(c));
    if (free.length !== 1) return null;
    const x = Array(n).fill(null); x[free[0]] = fr(1);
    piv.forEach((c, i) => { x[c] = fr(-M[i][free[0]].n, M[i][free[0]].d); });
    const l = x.reduce((a, v) => a * v.d / gcd(a, v.d), 1);
    let ints = x.map(v => v.n * l / v.d);
    if (ints.every(v => v < 0)) ints = ints.map(v => -v);
    if (ints.some(v => v <= 0)) return null;
    const g = ints.reduce(gcd);
    return ints.map(v => v / g);
  }
  /* "CH4 + 2 O2 -> CO2 + 2 H2O" → [{ f, comp, side }] */
  function parseEquation(str) {
    const sides = String(str).split(/->|→|⟶|=>|=/);
    if (sides.length !== 2) throw new Error(lang === "pt" ? "Escreve os reagentes, uma seta (->) e os produtos." : "Write the reactants, an arrow (->) and the products.");
    return sides.flatMap((side, k) => side.split("+").map(t => t.trim()).filter(Boolean).map(t => {
      const f = t.replace(/^\d+\s*/, "");
      return { f, comp: parseFormula(f), side: k ? -1 : 1 };
    }));
  }

  /* ---------- big and small numbers: 1,20 × 10²⁴ ---------- */
  function sci(v, digits = 3) {
    if (!isFinite(v)) return "–";
    if (v !== 0 && (Math.abs(v) >= 1e5 || Math.abs(v) < 1e-3)) {
      const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e;
      return `${nf(m, { minimumFractionDigits: digits - 1, maximumFractionDigits: digits - 1 })} × 10<sup>${String(e).replace("-", "−")}</sup>`;
    }
    const d = Math.max(digits, String(Math.floor(Math.abs(v))).length);
    return nf(v, { maximumSignificantDigits: d, minimumSignificantDigits: Math.min(d, digits) });
  }

  window.Science = { config, boxesHTML, wlColor, photon, spectrumHTML, sheetHTML, parseFormula, parseEquation, solve, massOf, formulaHTML, sci, gcd, radius: z => SD.RADIUS[z - 1], ie: z => SD.IE1[z - 1] };
})();
