/* Christmas touches for Atomix: countdown strip (EN/PT), drawn market, snow button. Needs scene.js of the Lantern UI Kit. */
(function () {
  "use strict";
  const S = window.LanternScene, T = window.I18N?.t, top = document.querySelector(".top"); if (!S || !T) return;
  const strip = document.createElement("div"); strip.className = "xm-strip"; document.body.prepend(strip);
  /* the Christmas words live here, so the normal designs stay free of them */
  window.I18N.add({
    en: {
      xmDay: "🎄 <b>Merry Christmas!</b> Mix up something festive today",
      xmCount: "🎄 Christmas in <b class=\"xm-timer\">{t}</b> · Try mixing C, O and O for the bubbles in your Christmas drinks",
      snow: "Snow on or off",
      xmAfter: "🎄 <b>Happy holidays and a happy new year!</b>",
    },
    pt: {
      xmDay: "🎄 <b>Feliz Natal!</b> Mistura hoje algo de festivo",
      xmCount: "🎄 Faltam <b class=\"xm-timer\">{t}</b> para o Natal · Experimenta misturar C, O e O para as bolhas das bebidas de Natal",
      snow: "Ligar ou desligar a neve",
      xmAfter: "🎄 <b>Boas festas e feliz ano novo!</b>",
    },
  });
  /* 26 December to 6 January */
  const after = () => { const n = new Date(), m = n.getMonth(), d = n.getDate(); return m === 11 && d > 25 || m === 0 && d < 7; };
  S.countdown((t) => { strip.innerHTML = after() ? T("xmAfter") : t.day ? T("xmDay") : T("xmCount", { t: `${t.d}d ${t.h}h ${t.m}m ${t.s}s` }); });
  S.mount(top, { ground: false, garland: false });
  const band = document.createElement("div"); band.className = "xm-band"; band.setAttribute("aria-hidden", "true"); document.querySelector("main").append(band); S.mount(band, { tree: .84 });
  const b = document.createElement("button"); b.type = "button"; b.className = "xm-snowbtn"; b.textContent = "❄"; b.setAttribute("aria-label", T("snow")); top.append(b); S.toggle(b);
})();
