/* Atomix: chemistry helpers (no drawing here). */
(function () {
  "use strict";

  const ORDER = ["1s","2s","2p","3s","3p","4s","3d","4p","5s","4d","5p","6s","4f","5d","6p","7s","5f","6d","7p"];
  const CAP = { s: 2, p: 6, d: 10, f: 14 };
  const EXCEPTIONS = {
    24: [2,8,13,1], 29: [2,8,18,1], 41: [2,8,18,12,1], 42: [2,8,18,13,1], 44: [2,8,18,15,1],
    45: [2,8,18,16,1], 46: [2,8,18,18], 47: [2,8,18,18,1], 57: [2,8,18,18,9,2], 58: [2,8,18,19,9,2],
    64: [2,8,18,25,9,2], 78: [2,8,18,32,17,1], 79: [2,8,18,32,18,1], 89: [2,8,18,32,18,9,2],
    90: [2,8,18,32,18,10,2], 91: [2,8,18,32,20,9,2], 92: [2,8,18,32,21,9,2], 93: [2,8,18,32,22,9,2],
    96: [2,8,18,32,25,9,2], 103: [2,8,18,32,32,8,3]
  };
  const METAL_CATS = new Set(["am", "ae", "tm", "pt", "la", "ac"]);

  /* ---------- elements ---------- */
  const ELEMENTS = window.ELEMENT_ROWS.map((r, i) => {
    const z = i + 1;
    const el = {
      z, sym: r[0], name: r[1], mass: r[2], cat: r[3], en: r[4],
      ox: r[5] ? r[5].split(",").map(Number) : [],
      melt: r[6], boil: r[7], density: r[8], year: r[9], fact: r[10]
    };
    Object.assign(el, gridPosition(z));
    el.shells = shellsFor(z);
    return el;
  });
  const BY_SYMBOL = Object.fromEntries(ELEMENTS.map(e => [e.sym, e]));

  /* Where each element sits: row 1-7 main table, rows 9-10 the f-block. */
  function gridPosition(z) {
    const starts = [1, 3, 11, 19, 37, 55, 87, 119];
    let period = 1;
    while (z >= starts[period]) period++;
    const k = z - starts[period - 1];
    let group = null, col, row = period;
    if (period === 1) col = z === 1 ? 1 : 18;
    else if (period <= 3) col = k < 2 ? k + 1 : k + 11;
    else if (period <= 5) col = k + 1;
    else {
      if (k < 3) col = k + 1;                    // Cs/Ba/La, Fr/Ra/Ac
      else if (k <= 16) { col = k + 1; row = period + 3; } // Ce–Lu, Th–Lr
      else col = k - 13;
    }
    if (row === period) group = col;
    return { period, group, col, row };
  }

  /* Electrons per shell: fill sub-shells in energy order, with the known exceptions. */
  function shellsFor(z) {
    if (EXCEPTIONS[z]) return EXCEPTIONS[z].slice();
    const shells = [];
    let left = z;
    for (const sub of ORDER) {
      if (!left) break;
      const n = +sub[0], take = Math.min(CAP[sub[1]], left);
      shells[n - 1] = (shells[n - 1] || 0) + take;
      left -= take;
    }
    return Array.from(shells, s => s || 0);
  }

  /* ---------- formulas ---------- */
  /* "Ca(OH)2" -> { Ca: 1, O: 2, H: 2 } */
  function parseFormula(f) {
    let i = 0;
    function group() {
      const out = {};
      while (i < f.length && f[i] !== ")") {
        let part;
        if (f[i] === "(") { i++; part = group(); i++; }
        else {
          const m = /^[A-Z][a-z]?/.exec(f.slice(i));
          if (!m) throw new Error("Bad formula: " + f);
          i += m[0].length;
          part = { [m[0]]: 1 };
        }
        const n = /^\d+/.exec(f.slice(i));
        const times = n ? +n[0] : 1;
        if (n) i += n[0].length;
        for (const k in part) out[k] = (out[k] || 0) + part[k] * times;
      }
      return out;
    }
    return group();
  }
  const keyOf = comp => Object.keys(comp).filter(k => comp[k] > 0).sort().map(k => k + comp[k]).join("");
  const setKeyOf = comp => Object.keys(comp).filter(k => comp[k] > 0).sort().join("-");

  function molarMass(comp) {
    let m = 0;
    for (const k in comp) m += BY_SYMBOL[k].mass * comp[k];
    return m;
  }

  /* Hill order (C, H, then A–Z) for formulas we write ourselves. */
  function hillFormula(comp) {
    const keys = Object.keys(comp).filter(k => comp[k] > 0);
    const hasC = keys.includes("C");
    keys.sort((a, b) => {
      if (hasC) {
        if (a === "C") return -1; if (b === "C") return 1;
        if (a === "H") return -1; if (b === "H") return 1;
      }
      return a.localeCompare(b);
    });
    return keys.map(k => k + (comp[k] > 1 ? comp[k] : "")).join("");
  }

  function chargeText(q) {
    if (!q) return "";
    const n = Math.abs(q);
    return (n > 1 ? n : "") + (q > 0 ? "+" : "−");
  }
  /* Formula as HTML with subscripts and charge. */
  function formulaHTML(f, q) {
    const body = f.replace(/(\d+)/g, "<sub>$1</sub>");
    return body + (q ? `<sup>${chargeText(q)}</sup>` : "");
  }

  /* ---------- compounds ---------- */
  const COMPOUNDS = window.COMPOUNDS.map(([f, name, q, fact], idx) => {
    const comp = parseFormula(f);
    const metals = Object.keys(comp).filter(k => METAL_CATS.has(BY_SYMBOL[k].cat));
    const atoms = Object.values(comp).reduce((a, b) => a + b, 0);
    let type;
    if (q) type = atoms === 1 ? "Ion" : "Polyatomic ion";
    else if (metals.length || f.includes("NH4")) type = "Ionic compound";
    else type = Object.keys(comp).length === 1 ? "Element molecule" : "Molecule";
    return { id: idx, f, name, q, fact, comp, key: keyOf(comp), setKey: setKeyOf(comp), type, atoms };
  });

  /* What can be made from the atoms in the flask. */
  function analyse(flask) {
    const key = keyOf(flask), setKey = setKeyOf(flask);
    const syms = Object.keys(flask).filter(k => flask[k] > 0);
    const exact = COMPOUNDS.filter(c => c.key === key)
      .sort((a, b) => Math.abs(a.q) - Math.abs(b.q));
    const sameSet = COMPOUNDS.filter(c => c.setKey === setKey && c.key !== key)
      .sort((a, b) => a.atoms - b.atoms);
    const bigger = COMPOUNDS.filter(c => c.setKey !== setKey && syms.every(s => c.comp[s]))
      .sort((a, b) => Object.keys(a.comp).length - Object.keys(b.comp).length || a.atoms - b.atoms);
    return { key, exact, sameSet, bigger, predicted: predictIonic(syms) };
  }

  /* Two elements, a metal and a nonmetal: balance the charges. */
  function predictIonic(syms) {
    if (syms.length !== 2) return null;
    const [a, b] = syms.map(s => BY_SYMBOL[s]);
    let metal, non;
    if (METAL_CATS.has(a.cat) && !METAL_CATS.has(b.cat)) { metal = a; non = b; }
    else if (METAL_CATS.has(b.cat) && !METAL_CATS.has(a.cat)) { metal = b; non = a; }
    else return null;
    const plus = metal.ox.find(x => x > 0), minus = non.ox.find(x => x < 0);
    if (!plus || !minus) return null;
    const g = gcd(plus, -minus);
    const comp = { [metal.sym]: -minus / g, [non.sym]: plus / g };
    const f = metal.sym + (comp[metal.sym] > 1 ? comp[metal.sym] : "") + non.sym + (comp[non.sym] > 1 ? comp[non.sym] : "");
    return { f, comp, metal, non, plus, minus, name: metal.name + " " + anionName(non) };
  }
  function anionName(el) {
    const roots = { H: "hydride", C: "carbide", N: "nitride", O: "oxide", F: "fluoride", P: "phosphide", S: "sulfide",
      Cl: "chloride", Se: "selenide", Br: "bromide", I: "iodide", As: "arsenide", Te: "telluride", Si: "silicide", B: "boride", At: "astatide", Sb: "antimonide" };
    return roots[el.sym] || el.name.toLowerCase() + "ide";
  }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }

  /* Which elements appear together with all of these in some compound. */
  function partnersOf(syms) {
    const out = new Set();
    for (const c of COMPOUNDS) {
      if (syms.every(s => c.comp[s])) for (const k in c.comp) out.add(k);
    }
    return out;
  }

  window.Chem = {
    ELEMENTS, BY_SYMBOL, COMPOUNDS, METAL_CATS,
    parseFormula, keyOf, molarMass, hillFormula, formulaHTML, chargeText, analyse, partnersOf
  };
})();
