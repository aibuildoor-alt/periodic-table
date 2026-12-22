/* Christmas touches for Atomix: countdown strip (EN/PT), drawn market, snow button. Needs scene.js of the Lantern UI Kit. */
(function () {
  "use strict";
  const S = window.LanternScene, T = window.I18N?.t, top = document.querySelector(".top"); if (!S || !T) return;
  const strip = document.createElement("div"); strip.className = "xm-strip"; document.body.prepend(strip);
  S.countdown((t) => { strip.innerHTML = t.day ? T("xmDay") : T("xmCount", { t: `${t.d}d ${t.h}h ${t.m}m ${t.s}s` }); });
  S.mount(top, { ground: false, garland: false });
  const band = document.createElement("div"); band.className = "xm-band"; band.setAttribute("aria-hidden", "true"); document.querySelector("main").append(band); S.mount(band, { tree: .84 });
  const b = document.createElement("button"); b.type = "button"; b.className = "xm-snowbtn"; b.textContent = "❄"; b.setAttribute("aria-label", T("snow")); top.append(b); S.toggle(b);
})();
