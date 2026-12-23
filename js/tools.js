/* Atomix: the teacher tools window (Ferramentas) and teacher / projector mode.
   Tabs: amount of substance calculator, "Acertar as equações" (balancing equations), quiz.
   Open straight from a link with #acertar, #calculadora or #quiz. Runs after app.js. */
(function () {
  "use strict";
  const { ELEMENTS, BY_SYMBOL, COMPOUNDS, formulaHTML: chemF, chargeText, METAL_CATS } = window.Chem;
  const S = window.Science, I = window.I18N, T = I.t, nf = I.nf, pt = I.lang === "pt";
  const A = window.Atomix;
  const CATS = window.CATEGORIES;
  const $ = (s, r = document) => r.querySelector(s);
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("atomix." + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("atomix." + k, JSON.stringify(v)); } catch { /* ignore */ } } };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  I.add({
    en: {
      tools: "Tools", toolsT: "Teacher tools", teacher: "Teacher mode", teacherTip: "Teacher / projector mode: bigger text and hidden answers",
      teacherOn: "Teacher mode on: bigger text, and answers stay blurred until you click them.", teacherOff: "Teacher mode off",
      reveal: "Click to show", tCalc: "Amount of substance", tEq: "Balance equations", tQuiz: "Quiz",
      /* calculator */
      cIntro: "Write a formula and an amount. Atomix shows the molar mass, the amount of substance (mol), the number of particles and of atoms, step by step.",
      cFormula: "Formula", cAmount: "Amount", uG: "g (mass)", uMol: "mol (amount)", uN: "particles", uV: "dm³ of gas (STP)",
      cM: "Molar mass", cN: "Amount of substance", cParticles: "Number of particles", cAtoms: "Number of atoms", cV: "Volume if it is a gas (STP)", cMass: "Mass",
      cAtomsOf: "atoms of {s}", cTotalAtoms: "atoms in total", cIs: "This is {n}.", cNA: "N<sub>A</sub> = 6,022 × 10²³ mol⁻¹ (Avogadro constant) · V<sub>m</sub> = 22,4 dm³/mol (gas at 0 °C and 1 atm)",
      cPos: "Write an amount bigger than zero.", particles: "particles",
      /* equations */
      eIntro: "Change the numbers in front of each substance (the coefficients) until there are the same atoms on both sides of the arrow. Atoms are not made or destroyed in a reaction: they only change partners.",
      easy: "Easy", medium: "Medium", hard: "Hard", mine: "Your own", eDone: "{n} of {all} balanced by you",
      eAtoms: "Atoms of each element", eLeft: "Reactants", eRight: "Products",
      eOk: "Balanced! Well done.", eOkBig: "It is balanced, but the numbers can be smaller: divide them all by {g}.",
      eNot: "Not balanced yet: {list} still don't match.", eHint: "Hint", eShow: "Show the solution", eReset: "Start again", eNext: "Next equation",
      eHintT: "Count the {el} atoms: {a} on the left, {b} on the right. Change a coefficient of a substance that has {el}.",
      eHintStart: "Start with an element that appears in only one substance on each side. Leave hydrogen and oxygen to the end.",
      eShown: "This is the solution. Try the next one on your own!",
      eMass: "Conservation of mass (Lavoisier's law): {a} g of reactants = {b} g of products.",
      eOwn: "Write your own equation", eOwnPh: "e.g. Fe + Cl2 -> FeCl3", eUse: "Use it", eBad: "This equation can't be balanced. Check the formulas.",
      coef: "coefficient of {f}", more: "More", less: "Less",
      /* quiz */
      qIntro: "10 quick questions about the elements and the lab. In teacher mode the answer only shows when you press the button.",
      qStart: "Start", qNext: "Next question", qShow: "Show the answer", qAgain: "Play again", qOf: "Question {i} of {n}",
      qRight: "Right!", qWrong: "Not quite. The answer is {a}.", qScore: "You got {s} of {n} right.", qBest: "Best score: {b} / {n}",
      qSym: "What is the symbol of {n}?", qName: "Which element has the symbol {s}?", qZ: "What is the atomic number of {n}?",
      qForm: "What is the formula of {n}?", qCat: "Which group does {n} belong to?", qVal: "How many valence electrons does an atom of {n} have?",
      qEn: "Which of these elements is the most electronegative?", qConf: "What is the electron configuration of {n}?",
      qState: "At room temperature (25 °C), {n} is…", qPol: "Is the {n} molecule polar or nonpolar?", qIon: "Which ion does {n} usually form?",
      polar: "Polar", nonpolar: "Nonpolar",
      xSym: "{n} → {s}.", xZ: "{n} has {z} protons, so its atomic number is {z}.", xVal: "{n} is in group {g}, so it has {v} electrons in its outer shell.",
      xEn: "Electronegativity grows to the right and up the table. {n} has {v}.", xConf: "{n} has {z} electrons.",
      xIon: "{n} {how} to have the same electrons as a noble gas.", xGives: "gives away {k}", xTakes: "takes {k}",
      el1: "electron", elN: "electrons"
    },
    pt: {
      tools: "Ferramentas", toolsT: "Ferramentas do professor", teacher: "Modo professor", teacherTip: "Modo professor / projetor: letras maiores e respostas escondidas",
      teacherOn: "Modo professor ligado: letras maiores, e as respostas ficam desfocadas até clicares nelas.", teacherOff: "Modo professor desligado",
      reveal: "Clica para mostrar", tCalc: "Quantidade de matéria", tEq: "Acertar as equações", tQuiz: "Quiz",
      cIntro: "Escreve uma fórmula e uma quantidade. O Atomix mostra a massa molar, a quantidade de matéria (mol), o número de partículas e de átomos, passo a passo.",
      cFormula: "Fórmula", cAmount: "Quantidade", uG: "g (massa)", uMol: "mol (quantidade de matéria)", uN: "partículas", uV: "dm³ de gás (PTN)",
      cM: "Massa molar", cN: "Quantidade de matéria", cParticles: "Número de partículas", cAtoms: "Número de átomos", cV: "Volume se for um gás (PTN)", cMass: "Massa",
      cAtomsOf: "átomos de {s}", cTotalAtoms: "átomos no total", cIs: "É {n}.", cNA: "N<sub>A</sub> = 6,022 × 10²³ mol⁻¹ (constante de Avogadro) · V<sub>m</sub> = 22,4 dm³/mol (gás a 0 °C e 1 atm, PTN)",
      cPos: "Escreve uma quantidade maior do que zero.", particles: "partículas",
      eIntro: "Muda os números à frente de cada substância (os coeficientes) até haver os mesmos átomos dos dois lados da seta. Numa reação os átomos não se criam nem se destroem: só trocam de par.",
      easy: "Fácil", medium: "Médio", hard: "Difícil", mine: "A tua", eDone: "{n} de {all} acertadas por ti",
      eAtoms: "Átomos de cada elemento", eLeft: "Reagentes", eRight: "Produtos",
      eOk: "Equação acertada! Muito bem.", eOkBig: "Está acertada, mas os números podem ser mais pequenos: divide-os todos por {g}.",
      eNot: "Ainda não está acertada: faltam acertar {list}.", eHint: "Dica", eShow: "Ver a solução", eReset: "Recomeçar", eNext: "Equação seguinte",
      eHintT: "Conta os átomos de {el}: há {a} à esquerda e {b} à direita. Muda o coeficiente de uma substância que tenha {el}.",
      eHintStart: "Começa por um elemento que só aparece numa substância de cada lado. Deixa o hidrogénio e o oxigénio para o fim.",
      eShown: "Esta é a solução. Tenta a seguinte sozinho!",
      eMass: "Conservação da massa (Lei de Lavoisier): {a} g de reagentes = {b} g de produtos.",
      eOwn: "Escreve a tua equação", eOwnPh: "ex.: Fe + Cl2 -> FeCl3", eUse: "Usar", eBad: "Esta equação não se consegue acertar. Verifica as fórmulas.",
      coef: "coeficiente de {f}", more: "Mais", less: "Menos",
      qIntro: "10 perguntas rápidas sobre os elementos e o laboratório. No modo professor, a resposta só aparece quando carregas no botão.",
      qStart: "Começar", qNext: "Pergunta seguinte", qShow: "Mostrar a resposta", qAgain: "Jogar outra vez", qOf: "Pergunta {i} de {n}",
      qRight: "Certo!", qWrong: "Não é bem. A resposta é {a}.", qScore: "Acertaste {s} de {n}.", qBest: "Melhor resultado: {b} / {n}",
      qSym: "Qual é o símbolo do elemento {n}?", qName: "Que elemento tem o símbolo {s}?", qZ: "Qual é o número atómico do elemento {n}?",
      qForm: "Qual é a fórmula de: {n}?", qCat: "A que família pertence o elemento {n}?", qVal: "Quantos eletrões de valência tem um átomo de {n}?",
      qEn: "Qual destes elementos é o mais eletronegativo?", qConf: "Qual é a configuração eletrónica do elemento {n}?",
      qState: "À temperatura ambiente (25 °C), o elemento {n} é…", qPol: "A molécula de {n} é polar ou apolar?", qIon: "Que ião forma normalmente o elemento {n}?",
      polar: "Polar", nonpolar: "Apolar",
      xSym: "{n} → {s}.", xZ: "O elemento {n} tem {z} protões, por isso o número atómico é {z}.", xVal: "O elemento {n} está no grupo {g}, por isso tem {v} eletrões na última camada.",
      xEn: "A eletronegatividade aumenta para a direita e para cima na tabela. O elemento {n} tem {v}.", xConf: "O elemento {n} tem {z} eletrões.",
      xIon: "O átomo de {n} {how} para ficar com os eletrões de um gás nobre.", xGives: "perde {k}", xTakes: "ganha {k}",
      el1: "eletrão", elN: "eletrões"
    }
  });

  /* ---------- teacher mode ---------- */
  let teacher = store.get("teacher", false);
  const shown = new Set();               // spoilers the teacher has opened
  const spoil = (key, html) => `<div class="spoiler${shown.has(key) ? " shown" : ""}" data-spoil="${key}" title="${T("reveal")}">${html}</div>`;
  function setTeacher(on, quiet) {
    teacher = on; store.set("teacher", on);
    document.body.classList.toggle("teacher", on);
    document.querySelectorAll("[data-teacher]").forEach(b => { b.setAttribute("aria-pressed", String(on)); if (b.type === "checkbox") b.checked = on; });
    if (!quiet && A.toast) A.toast(T(on ? "teacherOn" : "teacherOff"));
    if (quizState.q) renderQuiz();
  }
  document.addEventListener("click", e => {
    const s = e.target.closest(".spoiler");
    if (!s || !teacher || s.classList.contains("shown")) return;
    e.preventDefault(); e.stopPropagation();
    s.classList.add("shown"); if (s.dataset.spoil) shown.add(s.dataset.spoil);
  }, true);

  /* ---------- buttons in the top bar ---------- */
  const top = $(".top"), before = $("#openFound");
  const tb = document.createElement("button");
  tb.type = "button"; tb.className = "tools-btn"; tb.id = "openTools";
  tb.innerHTML = `<span aria-hidden="true">🧪</span><span class="tools-lab">${T("tools")}</span>`;
  tb.setAttribute("aria-label", T("toolsT"));
  const teach = document.createElement("button");
  teach.type = "button"; teach.className = "teach-btn"; teach.dataset.teacher = "";
  teach.innerHTML = `<span aria-hidden="true">🎓</span>`; teach.title = T("teacherTip"); teach.setAttribute("aria-label", T("teacher"));
  top.insertBefore(tb, before); top.insertBefore(teach, before);
  teach.addEventListener("click", () => setTeacher(!teacher));

  /* ---------- window and tabs ---------- */
  const modal = $("#tools"), body = $("#toolsBody");
  $("#toolsTitle").textContent = T("toolsT");
  $("#tools .modal-close").setAttribute("aria-label", T("close"));
  const TABS = [["calc", "tCalc", "⚖️"], ["eq", "tEq", "⚗️"], ["quiz", "tQuiz", "❓"]];
  let tab = store.get("toolTab", "eq");
  body.innerHTML = `
    <div class="tl-head">
      <div class="tl-tabs" role="tablist" aria-label="${T("toolsT")}">${TABS.map(([id, k, ic]) => `<button type="button" role="tab" class="tl-tab" id="tab-${id}" data-tab="${id}" aria-controls="pane-${id}"><span aria-hidden="true">${ic}</span> ${T(k)}</button>`).join("")}</div>
      <label class="tl-teach"><input type="checkbox" data-teacher> 🎓 ${T("teacher")}</label>
    </div>
    ${TABS.map(([id]) => `<section class="tl-pane" role="tabpanel" id="pane-${id}" aria-labelledby="tab-${id}" hidden></section>`).join("")}`;
  body.querySelector(".tl-teach input").addEventListener("change", e => setTeacher(e.target.checked));
  const tabBtns = [...body.querySelectorAll(".tl-tab")];
  function showTab(id) {
    tab = id; store.set("toolTab", id);
    tabBtns.forEach(b => { const on = b.dataset.tab === id; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
    TABS.forEach(([t]) => { $("#pane-" + t).hidden = t !== id; });
    if (id === "calc") renderCalc(); if (id === "eq") renderEq(); if (id === "quiz") renderQuiz();
  }
  tabBtns.forEach((b, i) => {
    b.addEventListener("click", () => showTab(b.dataset.tab));
    b.addEventListener("keydown", e => { // arrow keys move between tabs
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
      const n = tabBtns[(i + d + tabBtns.length) % tabBtns.length]; n.focus(); showTab(n.dataset.tab);
    });
  });
  function openTools(id) { if (id) tab = id; showTab(tab); A.openModal("#tools"); }
  tb.addEventListener("click", () => openTools());
  const HASH = { acertar: "eq", equacoes: "eq", calculadora: "calc", quiz: "quiz" };
  function fromHash() { const id = HASH[location.hash.slice(1).toLowerCase()]; if (id) openTools(id); }
  window.addEventListener("hashchange", fromHash);

  /* ================= amount of substance calculator ================= */
  const calc = store.get("calc", { f: "H2O", v: 36, u: "g" });
  const NA = 6.022e23, VM = 22.4;
  function nameOf(comp) {
    const key = JSON.stringify(Object.keys(comp).sort().map(k => [k, comp[k]]));
    const c = COMPOUNDS.find(c => c.q === 0 && JSON.stringify(Object.keys(c.comp).sort().map(k => [k, c.comp[k]])) === key);
    return c ? c.name : null;
  }
  function renderCalc() {
    const pane = $("#pane-calc");
    if (!pane.dataset.built) {
      pane.dataset.built = "1";
      pane.innerHTML = `<p class="tl-intro">${T("cIntro")}</p>
        <div class="calc-form">
          <label class="fld"><span>${T("cFormula")}</span><input id="cF" type="text" autocomplete="off" spellcheck="false" list="cList" value="${esc(calc.f)}"></label>
          <label class="fld"><span>${T("cAmount")}</span><input id="cV" type="number" min="0" step="any" value="${calc.v}"></label>
          <label class="fld"><span class="sr-only">Unit</span><select id="cU">
            ${[["g", "uG"], ["mol", "uMol"], ["N", "uN"], ["V", "uV"]].map(([u, k]) => `<option value="${u}">${T(k)}</option>`).join("")}</select></label>
        </div>
        <datalist id="cList">${COMPOUNDS.filter(c => c.q === 0).slice(0, 120).map(c => `<option value="${esc(c.f)}">${esc(c.name)}</option>`).join("")}</datalist>
        <div id="cOut" aria-live="polite"></div>`;
      $("#cU").value = calc.u;
      pane.querySelectorAll("input, select").forEach(n => n.addEventListener("input", () => {
        calc.f = $("#cF").value; calc.v = $("#cV").value; calc.u = $("#cU").value; store.set("calc", calc);
        shown.delete("calc"); drawCalc();
      }));
    }
    drawCalc();
  }
  function drawCalc() {
    const out = $("#cOut");
    let comp;
    try { comp = S.parseFormula(calc.f); } catch (e) { out.innerHTML = `<p class="tl-err">${esc(e.message)}</p>`; return; }
    const v = parseFloat(String(calc.v).replace(",", "."));
    if (!(v > 0)) { out.innerHTML = `<p class="tl-err">${T("cPos")}</p>`; return; }
    const F = S.formulaHTML(calc.f.replace(/\s+/g, "")), syms = Object.keys(comp);
    const M = S.massOf(comp), atomsPer = syms.reduce((a, s) => a + comp[s], 0);
    const two = x => nf(x, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const sumParts = syms.map(s => `${comp[s] > 1 ? comp[s] + " × " : ""}A<sub>r</sub>(${s})`).join(" + ");
    const sumNums = syms.map(s => `${comp[s] > 1 ? comp[s] + " × " : ""}${nf(BY_SYMBOL[s].mass, { maximumFractionDigits: 3 })}`).join(" + ");
    let n, from;
    if (calc.u === "g") { n = v / M; from = `n = m / M = ${S.sci(v)} g ÷ ${two(M)} g/mol = <b>${S.sci(n)} mol</b>`; }
    else if (calc.u === "mol") { n = v; from = `n = <b>${S.sci(n)} mol</b>`; }
    else if (calc.u === "N") { n = v / NA; from = `n = N / N<sub>A</sub> = ${S.sci(v)} ÷ 6,022 × 10<sup>23</sup> mol<sup>−1</sup> = <b>${S.sci(n)} mol</b>`; }
    else { n = v / VM; from = `n = V / V<sub>m</sub> = ${S.sci(v)} dm³ ÷ 22,4 dm³/mol = <b>${S.sci(n)} mol</b>`; }
    const N = n * NA, m = n * M, V = n * VM;
    const name = nameOf(comp);
    const fixNum = s => pt ? s : s.replace(/6,022/g, "6.022").replace(/22,4/g, "22.4");
    const steps = `
      ${name ? `<p class="muted">${T("cIs", { n: esc(name[0].toLowerCase() + name.slice(1)) })}</p>` : ""}
      <ol class="steps">
        <li><span class="st-k">${T("cM")}</span><span>M(${F}) = ${sumParts}<br>= ${sumNums} = <b>${two(M)} g/mol</b></span></li>
        <li><span class="st-k">${T("cN")}</span><span>${fixNum(from)}</span></li>
        ${calc.u !== "g" ? `<li><span class="st-k">${T("cMass")}</span><span>m = n × M = ${S.sci(n)} mol × ${two(M)} g/mol = <b>${S.sci(m)} g</b></span></li>` : ""}
        ${calc.u !== "N" ? `<li><span class="st-k">${T("cParticles")}</span><span>${fixNum(`N = n × N<sub>A</sub> = ${S.sci(n)} mol × 6,022 × 10<sup>23</sup> mol<sup>−1</sup>`)} = <b>${S.sci(N)} ${T("particles")}</b></span></li>` : ""}
        <li><span class="st-k">${T("cAtoms")}</span><span>${syms.map(s => `N(${s}) = ${comp[s]} × ${S.sci(N)} = <b>${S.sci(comp[s] * N)}</b> ${T("cAtomsOf", { s })}`).join("<br>")}${syms.length > 1 ? `<br>${atomsPer} × ${S.sci(N)} = <b>${S.sci(atomsPer * N)}</b> ${T("cTotalAtoms")}` : ""}</span></li>
        ${calc.u !== "V" ? `<li><span class="st-k">${T("cV")}</span><span>${fixNum(`V = n × V<sub>m</sub> = ${S.sci(n)} mol × 22,4 dm³/mol`)} = <b>${S.sci(V)} dm³</b></span></li>` : ""}
      </ol>
      <p class="muted small">${fixNum(T("cNA"))}</p>`;
    out.innerHTML = spoil("calc", steps);
  }

  /* ================= Acertar as equações ================= */
  const EQS = [
    ["easy", "H2 + O2 -> H2O", "Water from hydrogen", "Síntese da água"],
    ["easy", "N2 + H2 -> NH3", "Making ammonia", "Síntese do amoníaco"],
    ["easy", "Na + Cl2 -> NaCl", "Table salt", "Formação do sal de cozinha"],
    ["easy", "Mg + O2 -> MgO", "Burning magnesium", "Combustão do magnésio"],
    ["easy", "H2 + Cl2 -> HCl", "Hydrogen chloride", "Síntese do cloreto de hidrogénio"],
    ["easy", "C + O2 -> CO", "Carbon monoxide", "Formação do monóxido de carbono"],
    ["easy", "Zn + HCl -> ZnCl2 + H2", "Zinc in acid", "Zinco em ácido clorídrico"],
    ["easy", "H2O2 -> H2O + O2", "Hydrogen peroxide breaks down", "Decomposição da água oxigenada"],
    ["easy", "Na + H2O -> NaOH + H2", "Sodium in water", "Sódio na água"],
    ["medium", "CH4 + O2 -> CO2 + H2O", "Burning natural gas", "Combustão do metano"],
    ["medium", "Al + O2 -> Al2O3", "Aluminium in air", "Oxidação do alumínio"],
    ["medium", "Fe + O2 -> Fe2O3", "Rust", "Formação da ferrugem"],
    ["medium", "KClO3 -> KCl + O2", "Potassium chlorate breaks down", "Decomposição do clorato de potássio"],
    ["medium", "NaOH + H2SO4 -> Na2SO4 + H2O", "Acid + base", "Neutralização do ácido sulfúrico"],
    ["medium", "HCl + Ca(OH)2 -> CaCl2 + H2O", "Acid + base", "Neutralização com hidróxido de cálcio"],
    ["medium", "Al + HCl -> AlCl3 + H2", "Aluminium in acid", "Alumínio em ácido clorídrico"],
    ["medium", "Fe2O3 + CO -> Fe + CO2", "Blast furnace", "Alto-forno: obter ferro"],
    ["medium", "Pb(NO3)2 + KI -> PbI2 + KNO3", "Golden rain", "Chuva dourada (precipitação)"],
    ["medium", "C3H8 + O2 -> CO2 + H2O", "Burning propane", "Combustão do propano"],
    ["hard", "NH3 + O2 -> NO + H2O", "Making nitric oxide", "Oxidação do amoníaco"],
    ["hard", "C2H6 + O2 -> CO2 + H2O", "Burning ethane", "Combustão do etano"],
    ["hard", "C6H12O6 + O2 -> CO2 + H2O", "Respiration", "Respiração celular"],
    ["hard", "CO2 + H2O -> C6H12O6 + O2", "Photosynthesis", "Fotossíntese"],
    ["hard", "C4H10 + O2 -> CO2 + H2O", "Burning butane", "Combustão do butano"],
    ["hard", "FeS2 + O2 -> Fe2O3 + SO2", "Roasting pyrite", "Ustulação da pirite"],
    ["hard", "Cu + HNO3 -> Cu(NO3)2 + NO + H2O", "Copper in nitric acid", "Cobre em ácido nítrico"],
    ["hard", "KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O", "Making chlorine", "Obtenção de cloro"],
    ["hard", "C8H18 + O2 -> CO2 + H2O", "Burning petrol", "Combustão da gasolina (octano)"],
    ["hard", "Ca3(PO4)2 + SiO2 + C -> CaSiO3 + P4 + CO", "Making phosphorus", "Produção de fósforo"]
  ].map(([level, eq, en, ptName], id) => ({ id, level, eq, name: pt ? ptName : en, sp: S.parseEquation(eq) }));
  EQS.forEach(e => { e.sol = S.solve(e.sp); });
  const done = new Set(store.get("eqDone", []));
  const eqState = { level: store.get("eqLevel", "easy"), cur: null, coef: [], helped: false, hint: "" };
  function loadEq(e) { eqState.cur = e; eqState.coef = e.sp.map(() => 1); eqState.helped = false; eqState.hint = ""; shown.delete("eq"); }

  function counts() {
    const c = eqState.cur, L = {}, R = {};
    c.sp.forEach((s, i) => { for (const [el, n] of Object.entries(s.comp)) { const box = s.side > 0 ? L : R; box[el] = (box[el] || 0) + n * eqState.coef[i]; } });
    // metals first, then other nonmetals, then hydrogen, then oxygen: the usual order for balancing
    const rank = el => el === "O" ? 3 : el === "H" ? 2 : METAL_CATS.has(BY_SYMBOL[el].cat) ? 0 : 1;
    const els = [...new Set(c.sp.flatMap(s => Object.keys(s.comp)))].sort((a, b) => rank(a) - rank(b));
    return { L, R, els };
  }
  function renderEq() {
    const pane = $("#pane-eq");
    if (!eqState.cur) loadEq(EQS.find(e => e.level === eqState.level && !done.has(e.id)) || EQS.find(e => e.level === eqState.level));
    const c = eqState.cur;
    const levels = ["easy", "medium", "hard"];
    const list = EQS.filter(e => e.level === eqState.level);
    const { L, R, els } = counts();
    const bad = els.filter(el => (L[el] || 0) !== (R[el] || 0));
    const g = eqState.coef.reduce(S.gcd);
    let status, cls;
    if (bad.length) { status = T("eNot", { list: bad.join(", ") }); cls = "no"; }
    else if (g > 1) { status = T("eOkBig", { g }); cls = "half"; }
    else {
      status = T("eOk"); cls = "ok";
      if (!eqState.helped && c.id >= 0 && !done.has(c.id)) { done.add(c.id); store.set("eqDone", [...done]); }
    }
    const massL = c.sp.reduce((a, s, i) => a + (s.side > 0 ? S.massOf(s.comp) * eqState.coef[i] : 0), 0);
    const massR = c.sp.reduce((a, s, i) => a + (s.side < 0 ? S.massOf(s.comp) * eqState.coef[i] : 0), 0);
    const term = (s, i) => `<span class="eq-term"><span class="eq-coef">
        <button type="button" class="eq-step" data-i="${i}" data-d="-1" aria-label="${T("less")}: ${T("coef", { f: s.f })}" ${eqState.coef[i] <= 1 ? "disabled" : ""}>−</button>
        <input class="eq-n${eqState.coef[i] === 1 ? " one" : ""}" type="number" min="1" max="99" inputmode="numeric" value="${eqState.coef[i]}" data-i="${i}" aria-label="${T("coef", { f: s.f })}">
        <button type="button" class="eq-step" data-i="${i}" data-d="1" aria-label="${T("more")}: ${T("coef", { f: s.f })}" ${eqState.coef[i] >= 99 ? "disabled" : ""}>+</button></span>
        <span class="eq-f">${S.formulaHTML(s.f)}</span></span>`;
    const side = k => c.sp.map((s, i) => [s, i]).filter(([s]) => s.side === k).map(([s, i]) => term(s, i)).join('<span class="eq-plus">+</span>');
    const check = `<div class="eq-status ${cls}" role="status">${status}</div>
      ${cls === "ok" ? `<p class="eq-mass">${T("eMass", { a: nf(massL, { maximumFractionDigits: 2 }), b: nf(massR, { maximumFractionDigits: 2 }) })}</p>` : ""}
      <table class="eq-table"><caption>${T("eAtoms")}</caption><thead><tr><th></th><th>${T("eLeft")}</th><th>${T("eRight")}</th><th></th></tr></thead><tbody>
      ${els.map(el => { const ok = (L[el] || 0) === (R[el] || 0); return `<tr class="${ok ? "ok" : "no"}"><th>${el}</th><td>${L[el] || 0}</td><td>${R[el] || 0}</td><td aria-label="${ok ? "OK" : "✗"}">${ok ? "✓" : "✗"}</td></tr>`; }).join("")}
      </tbody></table>`;
    pane.innerHTML = `<p class="tl-intro">${T("eIntro")}</p>
      <div class="eq-levels" role="group">${levels.map(l => `<button type="button" class="eq-lvl" data-l="${l}" aria-pressed="${l === eqState.level}">${T(l)}</button>`).join("")}
        <span class="eq-done">${T("eDone", { n: done.size, all: EQS.length })}</span></div>
      <div class="eq-pick">${list.map(e => `<button type="button" class="eq-chip${e === c ? " on" : ""}" data-id="${e.id}" title="${esc(e.eq)}">${done.has(e.id) ? "✓ " : ""}${esc(e.name)}</button>`).join("")}</div>
      <h3 class="eq-name">${esc(c.name)}</h3>
      <div class="eq-row">${side(1)}<span class="eq-arrow" aria-label="→">⟶</span>${side(-1)}</div>
      ${spoil("eq", check)}
      ${eqState.hint ? `<p class="eq-hint">💡 ${eqState.hint}</p>` : ""}
      <div class="eq-actions">
        <button type="button" class="btn ghost" data-a="hint">💡 ${T("eHint")}</button>
        <button type="button" class="btn ghost" data-a="show">${T("eShow")}</button>
        <button type="button" class="btn ghost" data-a="reset">${T("eReset")}</button>
        <button type="button" class="btn primary" data-a="next">${T("eNext")} →</button>
      </div>
      <form class="eq-own"><label class="fld grow"><span>${T("eOwn")}</span><input id="eqOwn" type="text" autocomplete="off" spellcheck="false" placeholder="${T("eOwnPh")}"></label><button class="btn ghost" type="submit">${T("eUse")}</button></form>
      <p class="tl-err" id="eqErr" role="alert"></p>`;
    const focusAfter = document.activeElement && document.activeElement.dataset ? { i: document.activeElement.dataset.i, d: document.activeElement.dataset.d, cls: document.activeElement.className } : null;
    pane.querySelectorAll(".eq-lvl").forEach(b => b.addEventListener("click", () => { eqState.level = b.dataset.l; store.set("eqLevel", eqState.level); loadEq(EQS.find(e => e.level === eqState.level && !done.has(e.id)) || EQS.find(e => e.level === eqState.level)); renderEq(); }));
    pane.querySelectorAll(".eq-chip").forEach(b => b.addEventListener("click", () => { loadEq(EQS[+b.dataset.id]); renderEq(); }));
    pane.querySelectorAll(".eq-step").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.i; eqState.coef[i] = Math.min(99, Math.max(1, eqState.coef[i] + +b.dataset.d)); eqState.hint = ""; renderEq(); refocus(`.eq-step[data-i="${i}"][data-d="${b.dataset.d}"]`); }));
    pane.querySelectorAll(".eq-n").forEach(n => n.addEventListener("change", () => { const i = +n.dataset.i; eqState.coef[i] = Math.min(99, Math.max(1, parseInt(n.value, 10) || 1)); eqState.hint = ""; renderEq(); refocus(`.eq-n[data-i="${i}"]`); }));
    pane.querySelector('[data-a="hint"]').addEventListener("click", () => {
      const k = counts(), first = k.els.find(el => (k.L[el] || 0) !== (k.R[el] || 0));
      const elName = el => BY_SYMBOL[el].name.toLowerCase();
      eqState.hint = first ? T("eHintT", { el: `${elName(first)} (${first})`, a: k.L[first] || 0, b: k.R[first] || 0 }) : T("eHintStart");
      renderEq();
    });
    pane.querySelector('[data-a="show"]').addEventListener("click", () => { if (c.sol) { eqState.coef = c.sol.slice(); eqState.helped = true; eqState.hint = T("eShown"); shown.add("eq"); renderEq(); } });
    pane.querySelector('[data-a="reset"]').addEventListener("click", () => { loadEq(c); renderEq(); });
    pane.querySelector('[data-a="next"]').addEventListener("click", () => {
      const all = EQS.filter(e => e.level === eqState.level), i = all.indexOf(c);
      const nxt = all.slice(i + 1).find(e => !done.has(e.id)) || all[(i + 1) % all.length] || all[0];
      loadEq(nxt); renderEq(); refocus('[data-a="next"]');
    });
    pane.querySelector(".eq-own").addEventListener("submit", e => {
      e.preventDefault();
      const txt = $("#eqOwn").value.trim(); if (!txt) return;
      try {
        const sp = S.parseEquation(txt), sol = S.solve(sp);
        if (!sol) throw new Error(T("eBad"));
        loadEq({ id: -1, level: eqState.level, eq: txt, name: T("mine") + ": " + txt, sp, sol }); renderEq();
      } catch (err) { $("#eqErr").textContent = err.message; }
    });
    function refocus(sel) { const n = pane.querySelector(sel); if (n && !n.disabled) n.focus(); else pane.querySelector(".eq-n")?.focus(); }
    void focusAfter;
  }

  /* ================= quiz ================= */
  const quizState = { list: [], i: 0, score: 0, picked: null, open: false, q: null };
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const common = ELEMENTS.filter(e => e.z <= 56 || [78, 79, 80, 82, 86, 92].includes(e.z));
  const others = (pool, n, avoid) => shuffle(pool.filter(x => !avoid.includes(x))).slice(0, n);
  const MAIN = e => e.group && (e.group <= 2 || e.group >= 13);
  const valence = e => e.z === 2 ? 2 : e.group <= 2 ? e.group : e.group - 10;
  const INFO = window.COMPOUND_INFO || [];
  const nm = e => pt ? e.name.toLowerCase() : e.name;
  const GEN = [
    () => { const e = rnd(common), wrong = others(common.map(x => x.sym), 3, [e.sym]); return { q: T("qSym", { n: nm(e) }), a: e.sym, opts: [e.sym, ...wrong], x: T("xSym", { n: e.name, s: e.sym }) }; },
    () => { const e = rnd(common), wrong = others(common.map(x => x.name), 3, [e.name]); return { q: T("qName", { s: `<b>${e.sym}</b>` }), a: e.name, opts: [e.name, ...wrong], x: T("xSym", { n: e.name, s: e.sym }) }; },
    () => { const e = rnd(common), w = shuffle([e.z - 1, e.z + 1, e.z + 2, e.z - 2, Math.round(e.mass)].filter(v => v > 0 && v !== e.z)).slice(0, 3); return { q: T("qZ", { n: nm(e) }), a: String(e.z), opts: [e.z, ...w].map(String), x: T("xZ", { n: nm(e), z: e.z }) }; },
    () => {
      const pool = COMPOUNDS.filter(c => c.q === 0 && c.atoms <= 9), c = rnd(pool);
      const near = pool.filter(o => o !== c && o.f !== c.f && Object.keys(o.comp).some(s => c.comp[s]));
      const wrong = shuffle(near.length >= 3 ? near : pool.filter(o => o !== c)).slice(0, 3).map(o => chemF(o.f, 0));
      return { q: T("qForm", { n: `<b>${esc(c.name)}</b>` }), a: chemF(c.f, 0), opts: [chemF(c.f, 0), ...wrong], x: `${esc(c.name)} → ${chemF(c.f, 0)}` };
    },
    () => { const e = rnd(common.filter(x => x.cat !== "un")), w = others(Object.keys(CATS).filter(k => k !== "un"), 3, [e.cat]).map(k => CATS[k]); return { q: T("qCat", { n: nm(e) }), a: CATS[e.cat], opts: [CATS[e.cat], ...w], x: `${e.name}: ${CATS[e.cat]}.` }; },
    () => { const e = rnd(common.filter(x => MAIN(x) && x.z <= 54)), v = valence(e), w = others([1, 2, 3, 4, 5, 6, 7, 8], 3, [v]); return { q: T("qVal", { n: nm(e) }), a: String(v), opts: [v, ...w].map(String), x: T("xVal", { n: nm(e), g: e.group, v }) }; },
    () => { const pool = shuffle(common.filter(x => x.en != null && x.cat !== "ng")); const four = []; for (const e of pool) { if (!four.some(f => f.en === e.en)) four.push(e); if (four.length === 4) break; } const best = four.reduce((a, b) => b.en > a.en ? b : a); return { q: T("qEn"), a: best.name, opts: four.map(e => e.name), x: T("xEn", { n: nm(best), v: nf(best.en) }) }; },
    () => { const z = 3 + Math.floor(Math.random() * 34), e = ELEMENTS[z - 1]; const w = [z - 1, z + 1, z + 2].map(k => S.config(k).full); return { q: T("qConf", { n: `${nm(e)} (Z = ${z})` }), a: S.config(z).full, opts: [S.config(z).full, ...w], x: T("xConf", { n: nm(e), z }) }; },
    () => {
      const st = e => window.AtomixViews ? window.AtomixViews.stateAt(e, 298) : "solid";
      const fluid = common.filter(e => st(e) !== "solid" && st(e) !== "unknown");
      const e = Math.random() < .55 ? rnd(fluid) : rnd(common.filter(x => st(x) === "solid"));
      const W = { solid: T("sSolid"), liquid: T("sLiquid"), gas: T("sGas") };
      return { q: T("qState", { n: nm(e) }), a: W[st(e)], opts: [W.solid, W.liquid, W.gas], keep: true, x: `${e.name}: ${T("melt").toLowerCase()} ${e.melt == null ? "–" : nf(e.melt)} °C, ${T("boil").toLowerCase()} ${e.boil == null ? "–" : nf(e.boil)} °C.` };
    },
    () => {
      const pool = COMPOUNDS.filter(c => c.q === 0 && INFO[c.id] && /^[^|]*\|[^|]*\|[pn]\|/.test(INFO[c.id]) && c.type === "Molecule");
      const c = rnd(pool), p = INFO[c.id].split("|")[2] === "p";
      return { q: T("qPol", { n: `${esc(c.name)} (${chemF(c.f, 0)})` }), a: T(p ? "polar" : "nonpolar"), opts: [T("polar"), T("nonpolar")], keep: true, x: "" };
    },
    () => {
      const e = rnd(ELEMENTS.filter(x => ["am", "ae", "hl"].includes(x.cat) && x.z <= 56 || ["O", "S", "N"].includes(x.sym)));
      const q = e.cat === "am" ? 1 : e.cat === "ae" ? 2 : e.cat === "hl" ? -1 : e.sym === "N" ? -3 : -2;
      const ion = k => `${e.sym}<sup>${chargeText(k)}</sup>`;
      const w = others([1, 2, 3, -1, -2, -3], 3, [q]);
      const k = Math.abs(q);
      return { q: T("qIon", { n: nm(e) }), a: ion(q), opts: [q, ...w].map(ion), x: T("xIon", { n: e.name.toLowerCase(), how: T(q > 0 ? "xGives" : "xTakes", { k: `${k} ${T(k > 1 ? "elN" : "el1")}` }) }) };
    }
  ];
  function newRound() {
    const list = [], seen = new Set();
    const order = shuffle(GEN.map((g, i) => i)).concat(shuffle(GEN.map((g, i) => i)));
    for (const gi of order) {
      if (list.length === 10) break;
      for (let t = 0; t < 5; t++) { const q = GEN[gi](); if (!seen.has(q.q)) { seen.add(q.q); q.opts = q.keep ? q.opts : shuffle([...new Set(q.opts)]); list.push(q); break; } }
    }
    Object.assign(quizState, { list, i: 0, score: 0, picked: null, open: false, q: list[0] });
  }
  function renderQuiz() {
    const pane = $("#pane-quiz"), st = quizState, best = store.get("quizBest", null);
    if (!st.list.length) {
      pane.innerHTML = `<p class="tl-intro">${T("qIntro")}</p>${best != null ? `<p class="muted">${T("qBest", { b: best, n: 10 })}</p>` : ""}<button type="button" class="btn primary" data-a="start">${T("qStart")}</button>`;
      pane.querySelector('[data-a="start"]').addEventListener("click", () => { newRound(); renderQuiz(); pane.querySelector(".qz-opt")?.focus(); });
      return;
    }
    if (st.i >= st.list.length) {
      pane.innerHTML = `<div class="qz-end"><p class="qz-big">${st.score} / ${st.list.length}</p><p>${T("qScore", { s: st.score, n: st.list.length })}</p>${best != null ? `<p class="muted">${T("qBest", { b: best, n: 10 })}</p>` : ""}<button type="button" class="btn primary" data-a="again">${T("qAgain")}</button></div>`;
      pane.querySelector('[data-a="again"]').addEventListener("click", () => { newRound(); renderQuiz(); pane.querySelector(".qz-opt")?.focus(); });
      return;
    }
    const q = st.q, open = st.open;
    pane.innerHTML = `<div class="qz">
      <div class="qz-top"><span>${T("qOf", { i: st.i + 1, n: st.list.length })}</span><span class="qz-score">✓ ${st.score}</span></div>
      <div class="qz-prog"><i style="width:${(st.i / st.list.length) * 100}%"></i></div>
      <h3 class="qz-q">${q.q}</h3>
      <div class="qz-opts">${q.opts.map((o, k) => {
        let cls = "";
        if (open) cls = o === q.a ? " right" : o === st.picked ? " wrong" : "";
        else if (o === st.picked) cls = " picked";
        return `<button type="button" class="qz-opt${cls}" data-k="${k}" ${open ? "disabled" : ""}>${o}</button>`;
      }).join("")}</div>
      <div class="qz-feed" role="status">${open ? `<strong>${st.picked === q.a ? T("qRight") : T("qWrong", { a: q.a })}</strong> ${q.x || ""}` : ""}</div>
      <div class="qz-actions">${!open && teacher && st.picked != null ? `<button type="button" class="btn primary" data-a="show">${T("qShow")}</button>` : ""}${!open && teacher && st.picked == null ? `<button type="button" class="btn ghost" data-a="show">${T("qShow")}</button>` : ""}${open ? `<button type="button" class="btn primary" data-a="next">${T("qNext")} →</button>` : ""}</div>
    </div>`;
    const reveal = () => { st.open = true; if (st.picked === q.a) st.score++; if (st.i === st.list.length - 1) store.set("quizBest", Math.max(best ?? 0, st.score)); renderQuiz(); pane.querySelector('[data-a="next"]')?.focus(); };
    pane.querySelectorAll(".qz-opt").forEach(b => b.addEventListener("click", () => {
      st.picked = q.opts[+b.dataset.k];
      if (teacher) { renderQuiz(); pane.querySelector(`.qz-opt[data-k="${b.dataset.k}"]`)?.focus(); } else reveal();
    }));
    pane.querySelector('[data-a="show"]')?.addEventListener("click", reveal);
    pane.querySelector('[data-a="next"]')?.addEventListener("click", () => { st.i++; st.q = st.list[st.i]; st.picked = null; st.open = false; renderQuiz(); pane.querySelector(".qz-opt, [data-a='again']")?.focus(); });
  }

  /* ---------- start ---------- */
  setTeacher(teacher, true);
  fromHash();
})();
