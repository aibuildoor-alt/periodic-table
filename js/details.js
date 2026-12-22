/* Atomix: the "more about it" part of a mixing result.
   Facts from data/compound-info.js (state, shape, where found, uses, safety)
   plus things worked out from the atoms: bond type, protons and electrons,
   outer electrons, and a simple story of how the electrons join. */
(function () {
  "use strict";
  const { ELEMENTS, BY_SYMBOL, COMPOUNDS, METAL_CATS, formulaHTML, chargeText } = window.Chem;
  const lang = window.I18N ? window.I18N.lang : "en";
  const W = window.INFO_WORDS[lang] || window.INFO_WORDS.en;
  const NOBLE = [2, 10, 18, 36, 54, 86];

  const S = {
    en: {
      more: "More about it", state: "At room temperature", shape: "Shape", angle: "Bond angle", bonds: "Bonds",
      polarity: "Polarity", polar: "Polar: one end is slightly − and the other slightly +", nonpolar: "Nonpolar: the charge is spread evenly",
      madeOf: "Made of", pe: "Protons · electrons", outer: "Outer (valence) electrons",
      foundIn: "Where you find it", usedFor: "What it is used for", safety: "Safety", how: "How the electrons join",
      noBonds: "No bonds: it is a single charged atom", ionicB: "Ionic bonds between + and − ions",
      ionicPlus: "Ionic bonds between + and − ions, and covalent bonds inside the group ions",
      covN: "Covalent bonds (shared electrons, shared equally)", covP: "Polar covalent bonds (shared electrons, shared unequally)",
      inIon: "Covalent bonds inside the ion",
      lost: "{el} has {z} protons. It lost {n} {electrons}, so now it has {e}. {z} positive charges and {e} negative charges leave a charge of {q}.",
      gained: "{el} has {z} protons. It gained {n} {electrons}, so now it has {e}. {z} positive charges and {e} negative charges leave a charge of {q}.",
      noble: " Its electrons are now arranged like the noble gas {ng}, which is very stable. That is why this ion is so common.",
      ionic: "{metal} atoms give away their outer electrons and become {mion} ions. The other atoms take those electrons and become negative ions. Opposite charges attract, so the ions pack into a crystal grid where every + ion is surrounded by − ions. That is why it is a hard solid with a high melting point.",
      ionicNH4: "The ammonium ion ({mion}) acts like a metal ion: it is the + part. The other atoms form the − part. Opposite charges attract and the ions pack into a crystal grid.",
      network: "Every atom shares electrons with its neighbours, building one giant 3D network of covalent bonds. That is why it is so hard and melts only at very high temperatures.",
      elementMol: "All the atoms are {el}, so they share their electrons perfectly equally. Each shared pair of electrons is one bond, and sharing lets every atom fill its outer shell.",
      covalent: "The atoms share pairs of electrons; each shared pair is one bond. Sharing lets every atom fill its outer shell (2 electrons for hydrogen, 8 for most others).",
      polarWhy: " {el} pulls the shared electrons hardest (electronegativity {en}), so its end is slightly negative (δ−) and the other end slightly positive (δ+).",
      cancel: " The pulls are uneven, but the shape is symmetric, so they cancel out and the whole molecule is nonpolar.",
      polyIon: "Inside the ion the atoms share electrons in covalent bonds. The whole group has {n} {electrons} {moreLess} than its atoms have protons, so it carries a charge of {q}.",
      more1: "more", less1: "fewer",
      partner: " Joined with an ion of opposite charge it makes salts such as {ex}.",
      electron1: "electron", electronN: "electrons", valenceNote: "counting all atoms, with the charge"
    },
    pt: {
      more: "Mais sobre isto", state: "À temperatura ambiente", shape: "Forma", angle: "Ângulo das ligações", bonds: "Ligações",
      polarity: "Polaridade", polar: "Polar: uma ponta é ligeiramente − e a outra ligeiramente +", nonpolar: "Apolar: a carga está bem distribuída",
      madeOf: "Feito de", pe: "Protões · eletrões", outer: "Eletrões de valência (exteriores)",
      foundIn: "Onde se encontra", usedFor: "Para que se usa", safety: "Segurança", how: "Como os eletrões se juntam",
      noBonds: "Sem ligações: é um só átomo com carga", ionicB: "Ligações iónicas entre iões + e −",
      ionicPlus: "Ligações iónicas entre iões + e −, e ligações covalentes dentro dos iões de grupo",
      covN: "Ligações covalentes (eletrões partilhados por igual)", covP: "Ligações covalentes polares (eletrões partilhados de forma desigual)",
      inIon: "Ligações covalentes dentro do ião",
      lost: "O átomo de {el} tem {z} protões. Perdeu {n} {electrons} e agora tem {e}. {z} cargas positivas e {e} negativas dão uma carga de {q}.",
      gained: "O átomo de {el} tem {z} protões. Ganhou {n} {electrons} e agora tem {e}. {z} cargas positivas e {e} negativas dão uma carga de {q}.",
      noble: " Agora os seus eletrões estão arrumados como os do gás nobre {ng}, o que é muito estável. É por isso que este ião é tão comum.",
      ionic: "Os átomos de {metal} dão os seus eletrões exteriores e ficam iões {mion}. Os outros átomos recebem esses eletrões e ficam iões negativos. Cargas opostas atraem-se, por isso os iões arrumam-se numa grelha de cristal onde cada ião + fica rodeado de iões −. É por isso que é um sólido duro que só derrete a temperaturas altas.",
      ionicNH4: "O ião amónio ({mion}) porta-se como um ião de metal: é a parte +. Os outros átomos formam a parte −. Cargas opostas atraem-se e os iões arrumam-se numa grelha de cristal.",
      network: "Cada átomo partilha eletrões com os vizinhos e forma-se uma enorme rede 3D de ligações covalentes. É por isso que é tão duro e só derrete a temperaturas muito altas.",
      elementMol: "Todos os átomos são de {el}, por isso partilham os eletrões de forma perfeitamente igual. Cada par de eletrões partilhado é uma ligação, e partilhar deixa cada átomo completar a sua camada exterior.",
      covalent: "Os átomos partilham pares de eletrões; cada par partilhado é uma ligação. Partilhar deixa cada átomo completar a sua camada exterior (2 eletrões no hidrogénio, 8 na maioria dos outros).",
      polarWhy: " O {el} puxa os eletrões partilhados com mais força (eletronegatividade {en}), por isso a sua ponta fica ligeiramente negativa (δ−) e a outra ligeiramente positiva (δ+).",
      cancel: " As forças são desiguais, mas a forma é simétrica, por isso anulam-se e a molécula toda é apolar.",
      polyIon: "Dentro do ião os átomos partilham eletrões em ligações covalentes. O grupo todo tem {n} {electrons} {moreLess} do que os protões dos seus átomos, por isso tem uma carga de {q}.",
      more1: "a mais", less1: "a menos",
      partner: " Junto com um ião de carga oposta forma sais como {ex}.",
      electron1: "eletrão", electronN: "eletrões", valenceNote: "somando todos os átomos, com a carga"
    }
  }[lang] || {};

  const t = (k, v) => (S[k] || k).replace(/\{(\w+)\}/g, (m, x) => (v && x in v ? v[x] : m));
  const el = s => BY_SYMBOL[s];
  const qText = q => Math.abs(q) + (q > 0 ? "+" : "−"); // always with the number: 1+, 2−
  const lower = n => lang === "pt" ? n.toLowerCase() : n;

  function valenceOf(e) {
    if (e.sym === "He") return 2;
    if (e.group === 1 || e.group === 2) return e.group;
    if (e.group >= 13 && e.group <= 18) return e.group - 10;
    return null; // transition metals and f-block: no simple number
  }

  function bondInfo(c) {
    const syms = Object.keys(c.comp);
    const ens = syms.map(s => el(s).en).filter(x => x != null);
    const dEN = ens.length > 1 ? Math.max(...ens) - Math.min(...ens) : 0;
    const hasMetal = syms.some(s => METAL_CATS.has(el(s).cat));
    if (c.type === "Ion") return { kind: "none", text: t("noBonds") };
    if (c.type === "Polyatomic ion") return { kind: "polyion", text: t("inIon") };
    if (c.type === "Ionic compound") {
      const nonmetalKinds = syms.filter(s => !METAL_CATS.has(el(s).cat)).length;
      const groupIon = c.f.includes("(") || c.f.includes("NH4") || nonmetalKinds > 1;
      return { kind: "ionic", text: t(groupIon ? "ionicPlus" : "ionicB"), hasMetal };
    }
    return { kind: "covalent", text: t(dEN < 0.4 ? "covN" : "covP"), dEN };
  }

  function story(c, info, bond) {
    const syms = Object.keys(c.comp);
    const v = n => T(n > 1 ? "electronN" : "electron1");
    function T(k) { return t(k); }
    if (c.type === "Ion") {
      const e0 = el(syms[0]), n = Math.abs(c.q), e = e0.z - c.q;
      let s = t(c.q > 0 ? "lost" : "gained", { el: lower(e0.name), z: e0.z, n, electrons: v(n), e, q: qText(c.q) });
      if (NOBLE.includes(e)) s += t("noble", { ng: lower(ELEMENTS[e - 1].name) });
      return s;
    }
    if (c.type === "Polyatomic ion") {
      const n = Math.abs(c.q);
      let s = t("polyIon", { n, electrons: v(n), moreLess: t(c.q < 0 ? "more1" : "less1"), q: qText(c.q) });
      const ex = COMPOUNDS.filter(x => x.q === 0 && x.type === "Ionic compound" &&
        Object.keys(c.comp).every(k => (x.comp[k] || 0) >= c.comp[k])).sort((a, b) => a.atoms - b.atoms)[0];
      if (ex) s += t("partner", { ex: `${formulaHTML(ex.f)} (${lower(ex.name)})` });
      return s;
    }
    if (c.type === "Ionic compound") {
      const metal = syms.map(el).find(e => METAL_CATS.has(e.cat));
      if (!metal && c.f.includes("NH4")) return t("ionicNH4", { mion: "NH<sub>4</sub><sup>+</sup>" });
      if (!metal) return t("network");
      const plus = metal.ox.find(x => x > 0) || 1;
      return t("ionic", { metal: lower(metal.name), mion: `${metal.sym}<sup>${chargeText(plus)}</sup>` });
    }
    if (info.shape === "lattice") return t("network");
    if (c.type === "Element molecule") return t("elementMol", { el: lower(el(syms[0]).name) });
    let s = t("covalent");
    if (bond.dEN >= 0.4) {
      if (info.pol === "n") s += t("cancel");
      else {
        const top = syms.map(el).filter(e => e.en != null).sort((a, b) => b.en - a.en)[0];
        s += t("polarWhy", { el: lower(top.name), en: top.en });
      }
    }
    return s;
  }

  const chips = (list, dict, cls) => list.filter(x => x && x !== "-" && dict[x])
    .map(x => `<span class="info-chip ${cls || ""}" data-tag="${x}">${dict[x]}</span>`).join("");

  function html(c) {
    const raw = (window.COMPOUND_INFO || [])[c.id];
    if (!raw) return "";
    const [state, shape, pol, found, uses, safety] = raw.split("|");
    const info = { state, shape, pol };
    const bond = bondInfo(c);
    const syms = Object.keys(c.comp);
    const protons = syms.reduce((a, s) => a + el(s).z * c.comp[s], 0);
    const electrons = protons - c.q;
    const vals = syms.map(s => valenceOf(el(s)));
    const valence = vals.every(x => x != null) ? syms.reduce((a, s, i) => a + vals[i] * c.comp[s], 0) - c.q : null;
    const made = syms.map(s => `${c.comp[s]} × ${el(s).name}`).join(", ");
    const angle = W.angle[shape];
    const showPol = pol === "p" || pol === "n";
    const safe = safety.split(",");
    return `
      <h3>${t("more")}</h3>
      <dl class="facts compact info-facts">
        <div><dt>${t("state")}</dt><dd>${W.state[state] || "–"}</dd></div>
        <div><dt>${t("shape")}</dt><dd>${W.shape[shape] || "–"}</dd></div>
        ${angle ? `<div><dt>${t("angle")}</dt><dd>${angle}</dd></div>` : ""}
        <div><dt>${t("bonds")}</dt><dd>${bond.text}</dd></div>
        ${showPol ? `<div><dt>${t("polarity")}</dt><dd>${t(pol === "p" ? "polar" : "nonpolar")}</dd></div>` : ""}
        <div><dt>${t("madeOf")}</dt><dd>${made}</dd></div>
        <div><dt>${t("pe")}</dt><dd>${protons} · ${electrons}</dd></div>
        ${valence != null && c.atoms > 1 ? `<div><dt>${t("outer")}</dt><dd>${valence}</dd></div>` : ""}
      </dl>
      <h3>${t("how")}</h3>
      <p class="info-story">${story(c, info, bond)}</p>
      ${found !== "-" ? `<h3>${t("foundIn")}</h3><div class="info-chips">${chips(found.split(","), W.found)}</div>` : ""}
      ${uses !== "-" ? `<h3>${t("usedFor")}</h3><div class="info-chips">${chips(uses.split(","), W.uses)}</div>` : ""}
      ${safety !== "-" ? `<h3>${t("safety")}</h3><div class="info-chips">${chips(safe, W.safety, "safety")}</div>` : ""}`;
  }

  window.Details = { html };
})();
