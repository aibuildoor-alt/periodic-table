/* Christmas touches for Atomix, from the Festive UI Kit:
   live countdown strip, twinkling lights, falling snow in the header with an on/off button. */
(function () {
  "use strict";
  const T = window.I18N ? window.I18N.t : null;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const top = document.querySelector(".top");

  /* Countdown strip above the header */
  function left() {
    const now = new Date(), y = now.getFullYear();
    let x = new Date(y, 11, 25);
    if (now >= new Date(y, 11, 26)) x = new Date(y + 1, 11, 25);
    return Math.max(0, x - now);
  }
  const p2 = n => String(n).padStart(2, "0");
  function text() {
    const ms = left();
    if (ms === 0) return T ? T("xmDay") : "🎄 <b>Merry Christmas!</b> Mix up something festive today";
    const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
    const t = `${d}d ${p2(h)}h ${p2(m)}m ${p2(s)}s`;
    if (T) return T("xmCount", { t });
    return `🎄 Christmas in <b class="xm-timer">${d}d ${p2(h)}h ${p2(m)}m ${p2(s)}s</b> · Try mixing C, O and O for the bubbles in your Christmas drinks`;
  }
  const strip = document.createElement("div");
  strip.className = "xm-strip"; strip.setAttribute("role", "timer"); strip.innerHTML = text();
  document.body.prepend(strip);
  setInterval(() => { strip.innerHTML = text(); }, 1000);

  /* Twinkling lights under the header */
  const lights = document.createElement("div");
  lights.className = "xm-lights"; lights.setAttribute("aria-hidden", "true");
  lights.innerHTML = "<i></i>".repeat(24);
  top.after(lights);

  if (calm) return;

  /* Snow in the header */
  let on = localStorage.getItem("xm-snow") !== "off";
  const c = document.createElement("canvas");
  c.className = "xm-snow"; c.setAttribute("aria-hidden", "true");
  top.prepend(c);
  const ctx = c.getContext("2d");
  let flakes = [];
  function size() {
    const r = top.getBoundingClientRect();
    c.width = r.width; c.height = r.height;
    flakes = Array.from({ length: Math.round(r.width / 14) }, () => ({
      x: Math.random() * r.width, y: Math.random() * r.height, r: Math.random() * 2.2 + .8, s: Math.random() * .5 + .3, d: Math.random() * 6
    }));
  }
  size();
  new ResizeObserver(size).observe(top);
  (function frame() {
    ctx.clearRect(0, 0, c.width, c.height);
    if (on && top.getBoundingClientRect().bottom > 0) {
      ctx.fillStyle = "rgba(255,255,255,.85)";
      for (const f of flakes) {
        f.y += f.s; f.d += .01; f.x += Math.sin(f.d) * .35;
        if (f.y > c.height + 4) { f.y = -4; f.x = Math.random() * c.width; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill();
      }
    }
    requestAnimationFrame(frame);
  })();

  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "xm-snowbtn"; btn.textContent = "❄";
  btn.setAttribute("aria-label", T ? T("snow") : "Snow on or off");
  btn.setAttribute("aria-pressed", String(on));
  btn.addEventListener("click", () => {
    on = !on; localStorage.setItem("xm-snow", on ? "on" : "off");
    btn.setAttribute("aria-pressed", String(on));
  });
  top.appendChild(btn);
})();
