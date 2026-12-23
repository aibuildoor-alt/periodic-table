/* Atomix: English / Portuguese.
   Runs after the data files and before chem.js. In Portuguese it swaps the
   element and lab names and facts for the ones in data/pt-*.js, translates the
   page text, and adds the EN / PT switch to the top bar.
   The choice is saved; ?lang=pt or ?lang=en in the address also sets it. */
(function () {
  "use strict";
  const KEY = "atomix.lang";
  const fromUrl = new URLSearchParams(location.search).get("lang");
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* ignore */ }
  let lang = fromUrl === "pt" || fromUrl === "en" ? fromUrl
    : saved === "pt" || saved === "en" ? saved
    : (navigator.language || "").toLowerCase().startsWith("pt") ? "pt" : "en";
  if (fromUrl === lang) { try { localStorage.setItem(KEY, JSON.stringify(lang)); } catch { /* ignore */ } }

  const S = {
    en: {
      title: "Atomix · Periodic table & molecule lab",
      description: "Explore all 118 elements with 3D atom models, then mix them to discover molecules and ions.",
      home: "Atomix home", modeGroup: "What happens when you click an element",
      learn: "Learn", mix: "Mix", searchLabel: "Search elements", searchPh: "Search: gold, Fe, 26…",
      yourDiscoveries: "Your discoveries", langGroup: "Language",
      tableLabel: "Periodic table", groupsLabel: "Element groups",
      prev: "Previous element", next: "Next element", close: "Close",
      atomCanvas: "3D Bohr model of the atom", bohrNote: "Bohr model · drag to turn",
      flaskLabel: "Mixing flask", flask: "Flask", clear: "Clear",
      molCanvas: "3D model of the result", simpleNote: "Simple 3D model · drag to turn",
      unitNote: "Simple model of one formula unit · drag to turn", yourAtomsNote: "Your atoms · drag to turn",
      switchToMix: "Switch to <b>Mix</b> and click elements", clickToAdd: "Click elements to add atoms",
      atoms1: "atom", atomsN: "atoms",
      mixingT: "Mixing", mixingP: "Bright tiles can join what's in your flask. Faded ones are not in any recipe with it.",
      mixModeT: "Mix mode", mixModeP: "Click elements to drop atoms into the flask, then press <b>Mix</b>. Try H, H and O. For an <b>ion</b>, use the charge − / + buttons in the flask, or mix one atom like Na.",
      chargeTip: "Ions are atoms with electrons added (−) or taken away (+)", chargeAdd: "Add an electron (charge goes down)", chargeTake: "Take away an electron (charge goes up)",
      noIonP: "These atoms don't make an ion with this charge in our lab list. Try another charge.", otherCharge: "These atoms make ions with another charge",
      idleT: "118 elements", idleP: "Point at an element to preview it. Click to open its 3D atom. Switch to <b>Mix</b> to build molecules and ions.",
      ancient: "Known since ancient times", unknown: "Unknown", fblock: "f-block",
      atomicMass: "Atomic mass", shells: "Electrons per shell", groupPeriod: "Group · Period",
      commonIons: "Common ions", noIons: "Does not usually form ions", en: "Electronegativity",
      melt: "Melting point", boil: "Boiling point", density: "Density", discovered: "Discovered",
      addToFlask: "Add {s} to flask", inRecipes1: "In 1 recipe in the lab", inRecipesN: "In {n} recipes in the lab",
      noRecipes: "Not in any lab recipe yet", flaskFull: "The flask is full for that element",
      removeOne: "Remove one {n}", addOne: "Add one {n}",
      sameAtomsAlso: "The same atoms can also be", newDiscoveryToast: "New discovery: {n}!",
      noMatch: "No match", noMatchP: "These atoms don't make anything in our lab list. Real chemistry needs the right amounts of each atom.",
      prediction: "Prediction",
      predictP: "{metal} likes to lose {plus} {electrons} ({mion}) and {non} likes to gain {minus} ({nion}). Balance the charges and you get <b>{name}</b>.",
      electron1: "electron", electronN: "electrons",
      useAmounts: "Use these amounts", tryOther: "Try other amounts of the same elements", addMore: "Add more elements to make",
      newDiscovery: "✨ New discovery", youMade: "You made", molarMass: "Molar mass", atomsL: "Atoms", charge: "Charge",
      lost: " (lost electrons)", gained: " (gained electrons)", neutral: "Neutral", massShare: "Mass of each element",
      loadAtoms: "Load these atoms into the flask",
      foundSome: "You have found {n} of {all}. Click one to put its atoms in the flask.",
      foundNone: "Nothing yet. Switch to Mix, add atoms and press Mix. There are {all} things to find.",
      molecules: "Molecules", ionic: "Ionic compounds", ions: "Ions", notFound: "Not found yet",
      "type.Molecule": "Molecule", "type.Element molecule": "Element molecule", "type.Ionic compound": "Ionic compound",
      "type.Ion": "Ion", "type.Polyatomic ion": "Polyatomic ion",
      /* map guide menu */
      metals: "Metals", nonmetals: "Nonmetals", between: "In between", sideLabel: "Element groups and discoveries",
      menu: "Menu", elementGuide: "Element guide", guideSub: "118 elements · 11 groups", closeMenu: "Close menu",
      showAll: "Show all", hideAll: "Hide all", showHide: "Show or hide {g}", discoveries: "Discoveries",
      ofAll: "of {n}", seeAll: "See all discoveries",
      tip: "Tip: hide groups to focus. In <b>Mix</b> mode, faded tiles can't join your flask.",
      /* christmas */
      xmDay: "🎄 <b>Merry Christmas!</b> Mix up something festive today",
      xmCount: "🎄 Christmas in <b class=\"xm-timer\">{t}</b> · Try mixing C, O and O for the bubbles in your Christmas drinks",
      xmDayUnit: "d", snow: "Snow on or off",
      noResultsT: "No element found", noResultsP: "Nothing matches “{q}”. Try a name like gold, a symbol like Fe, or a number like 26.",
      underPressure: " (only under high pressure)", sublimes: " (turns straight into gas)"
    },
    pt: {
      title: "Atomix · Tabela periódica e laboratório de moléculas",
      description: "Explora os 118 elementos com átomos em 3D e mistura-os para descobrir moléculas e iões.",
      home: "Início do Atomix", modeGroup: "O que acontece quando clicas num elemento",
      learn: "Aprender", mix: "Misturar", searchLabel: "Procurar elementos", searchPh: "Procurar: ouro, Fe, 26…",
      yourDiscoveries: "As tuas descobertas", langGroup: "Idioma",
      tableLabel: "Tabela periódica", groupsLabel: "Grupos de elementos",
      prev: "Elemento anterior", next: "Elemento seguinte", close: "Fechar",
      atomCanvas: "Modelo de Bohr do átomo em 3D", bohrNote: "Modelo de Bohr · arrasta para rodar",
      flaskLabel: "Frasco de mistura", flask: "Frasco", clear: "Limpar",
      molCanvas: "Modelo 3D do resultado", simpleNote: "Modelo 3D simples · arrasta para rodar",
      unitNote: "Modelo simples de uma unidade · arrasta para rodar", yourAtomsNote: "Os teus átomos · arrasta para rodar",
      switchToMix: "Muda para <b>Misturar</b> e clica nos elementos", clickToAdd: "Clica nos elementos para juntar átomos",
      atoms1: "átomo", atomsN: "átomos",
      mixingT: "A misturar", mixingP: "Os quadrados com cor podem juntar-se ao que está no frasco. Os apagados não estão em nenhuma receita com ele.",
      mixModeT: "Modo Misturar", mixModeP: "Clica nos elementos para pôr átomos no frasco e depois carrega em <b>Misturar</b>. Experimenta H, H e O. Para um <b>ião</b>, usa os botões − / + da carga no frasco, ou mistura só um átomo, como Na.",
      chargeTip: "Os iões são átomos com eletrões a mais (−) ou a menos (+)", chargeAdd: "Juntar um eletrão (a carga desce)", chargeTake: "Tirar um eletrão (a carga sobe)",
      noIonP: "Estes átomos não fazem nenhum ião com esta carga na lista do laboratório. Experimenta outra carga.", otherCharge: "Estes átomos fazem iões com outra carga",
      idleT: "118 elementos", idleP: "Passa por cima de um elemento para o ver. Clica para abrir o seu átomo em 3D. Muda para <b>Misturar</b> para fazer moléculas e iões.",
      ancient: "Conhecido desde a Antiguidade", unknown: "Desconhecido", fblock: "bloco f",
      atomicMass: "Massa atómica", shells: "Eletrões por camada", groupPeriod: "Grupo · Período",
      commonIons: "Iões comuns", noIons: "Normalmente não forma iões", en: "Eletronegatividade",
      melt: "Ponto de fusão", boil: "Ponto de ebulição", density: "Densidade", discovered: "Descoberto em",
      addToFlask: "Pôr {s} no frasco", inRecipes1: "Está em 1 receita do laboratório", inRecipesN: "Está em {n} receitas do laboratório",
      noRecipes: "Ainda não está em nenhuma receita", flaskFull: "O frasco está cheio para esse elemento",
      removeOne: "Tirar um átomo de {n}", addOne: "Juntar um átomo de {n}",
      sameAtomsAlso: "Os mesmos átomos também podem ser", newDiscoveryToast: "Nova descoberta: {n}!",
      noMatch: "Sem resultado", noMatchP: "Estes átomos não fazem nada da lista do laboratório. A química a sério precisa das quantidades certas de cada átomo.",
      prediction: "Previsão",
      predictP: "O átomo de {metal} gosta de perder {plus} {electrons} ({mion}) e o de {non} gosta de ganhar {minus} ({nion}). Equilibra as cargas e tens <b>{name}</b>.",
      electron1: "eletrão", electronN: "eletrões",
      useAmounts: "Usar estas quantidades", tryOther: "Experimenta outras quantidades dos mesmos elementos", addMore: "Junta mais elementos para fazer",
      newDiscovery: "✨ Nova descoberta", youMade: "Fizeste", molarMass: "Massa molar", atomsL: "Átomos", charge: "Carga",
      lost: " (perdeu eletrões)", gained: " (ganhou eletrões)", neutral: "Neutra", massShare: "Massa de cada elemento",
      loadAtoms: "Pôr estes átomos no frasco",
      foundSome: "Já encontraste {n} de {all}. Clica num para pôr os seus átomos no frasco.",
      foundNone: "Ainda nada. Muda para Misturar, junta átomos e carrega em Misturar. Há {all} coisas para descobrir.",
      molecules: "Moléculas", ionic: "Compostos iónicos", ions: "Iões", notFound: "Ainda não encontrado",
      "type.Molecule": "Molécula", "type.Element molecule": "Molécula de um elemento", "type.Ionic compound": "Composto iónico",
      "type.Ion": "Ião", "type.Polyatomic ion": "Ião poliatómico",
      metals: "Metais", nonmetals: "Não metais", between: "No meio", sideLabel: "Grupos de elementos e descobertas",
      menu: "Menu", elementGuide: "Guia dos elementos", guideSub: "118 elementos · 11 grupos", closeMenu: "Fechar o menu",
      showAll: "Mostrar todos", hideAll: "Esconder todos", showHide: "Mostrar ou esconder: {g}", discoveries: "Descobertas",
      ofAll: "de {n}", seeAll: "Ver todas as descobertas",
      tip: "Dica: esconde grupos para te concentrares. No modo <b>Misturar</b>, os quadrados apagados não se juntam ao frasco.",
      xmDay: "🎄 <b>Feliz Natal!</b> Mistura hoje algo de festivo",
      xmCount: "🎄 Faltam <b class=\"xm-timer\">{t}</b> para o Natal · Experimenta misturar C, O e O para as bolhas das bebidas de Natal",
      xmDayUnit: "d", snow: "Ligar ou desligar a neve",
      noResultsT: "Nenhum elemento encontrado", noResultsP: "Nada corresponde a “{q}”. Experimenta um nome como ouro, um símbolo como Fe ou um número como 26.",
      underPressure: " (só a pressão muito alta)", sublimes: " (passa logo a gás)"
    }
  };

  function t(key, vars) {
    let s = (S[lang] && S[lang][key]) ?? S.en[key] ?? key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return s;
  }

  /* ---------- swap the data before chem.js reads it ---------- */
  const EN_NAMES = window.ELEMENT_ROWS.map(r => r[1]);
  if (lang === "pt" && window.PT_ELEMENTS && window.PT_COMPOUNDS) {
    window.ELEMENT_ROWS.forEach((r, i) => { const p = window.PT_ELEMENTS[i]; if (p) { r[1] = p[0]; r[10] = p[1]; } });
    Object.assign(window.CATEGORIES, window.PT_CATEGORIES);
    window.COMPOUNDS.forEach((r, i) => { const p = window.PT_COMPOUNDS[i]; if (p) { r[1] = p[0]; r[3] = p[1]; } });
  }

  /* Portuguese name for a predicted ionic compound: "Nitreto de magnésio". */
  const PT_ANIONS = { H: "Hidreto", C: "Carboneto", N: "Nitreto", O: "Óxido", F: "Fluoreto", P: "Fosforeto", S: "Sulfureto",
    Cl: "Cloreto", Se: "Seleneto", Br: "Brometo", I: "Iodeto", As: "Arseneto", Te: "Telureto", Si: "Silicieto", B: "Boreto",
    At: "Astateto", Sb: "Antimoneto" };
  function ionicName(metal, non, enName) {
    if (lang !== "pt") return enName;
    const anion = PT_ANIONS[non.sym] || non.name.replace(/[oa]$/i, "") + "eto";
    return `${anion} de ${metal.name.toLowerCase()}`;
  }

  /* ---------- page text ---------- */
  const $ = s => document.querySelector(s);
  function setText(sel, key) { const n = $(sel); if (n) n.textContent = t(key); }
  function setAttr(sel, attr, key) { document.querySelectorAll(sel).forEach(n => n.setAttribute(attr, t(key))); }

  document.documentElement.lang = lang === "pt" ? "pt-PT" : "en";
  document.title = t("title");
  setAttr('meta[name="description"]', "content", "description");
  setAttr(".brand", "aria-label", "home");
  setAttr(".mode", "aria-label", "modeGroup");
  setText('[data-mode="learn"]', "learn");
  setText('[data-mode="mix"]', "mix");
  setText(".search .sr-only", "searchLabel");
  setAttr("#search", "placeholder", "searchPh");
  setAttr("#openFound", "title", "yourDiscoveries");
  setAttr(".table-wrap", "aria-label", "tableLabel");
  setAttr("#legend", "aria-label", "groupsLabel");
  setAttr("#sheetPrev", "aria-label", "prev");
  setAttr("#sheetNext", "aria-label", "next");
  setAttr("#sheetClose, .modal-close", "aria-label", "close");
  setAttr("#atomCanvas", "aria-label", "atomCanvas");
  setText("#sheet .stage-note", "bohrNote");
  setAttr("#flask", "aria-label", "flaskLabel");
  setText(".flask-label strong", "flask");
  setText("#clearFlask", "clear");
  setText("#mixBtn", "mix");
  setAttr("#molCanvas", "aria-label", "molCanvas");
  setText("#molNote", "simpleNote");
  setText("#foundTitle", "yourDiscoveries");

  /* ---------- EN / PT switch in the top bar ---------- */
  const box = document.createElement("div");
  box.className = "mode lang";
  box.setAttribute("role", "radiogroup");
  box.setAttribute("aria-label", t("langGroup"));
  box.innerHTML = [["en", "EN", "English"], ["pt", "PT", "Português"]].map(([code, label, full]) =>
    `<button class="mode-btn lang-btn" type="button" role="radio" data-lang="${code}" lang="${code}" title="${full}" aria-label="${full}" aria-checked="${code === lang}">${label}</button>`).join("");
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-lang]");
    if (!b || b.dataset.lang === lang) return;
    try { localStorage.setItem(KEY, JSON.stringify(b.dataset.lang)); } catch { /* ignore */ }
    const url = new URL(location.href); url.searchParams.delete("lang");
    location.replace(url.href);
  });
  const top = $(".top");
  if (top) top.insertBefore(box, $("#openFound"));

  /* other files add their own words: I18N.add({ en: {...}, pt: {...} }) */
  function add(words) { for (const k of ["en", "pt"]) Object.assign(S[k], words[k] || {}); }
  /* numbers in the reader's language: 1,5 in Portuguese, 1.5 in English */
  const nf = (v, o) => Number(v).toLocaleString(lang === "pt" ? "pt-PT" : "en", o);

  window.I18N = { lang, t, add, nf, ionicName, enName: i => EN_NAMES[i] };
})();
