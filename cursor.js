/* Atomix custom cursor: an atom that follows the mouse.
   - the nucleus dot sits exactly on the mouse, the orbit ring follows smoothly
   - over buttons it grows, over an element tile it takes that element's colour
   - in Mix mode it shows a + over tiles; dragging the 3D model shows a dashed ring
   Off on phones and tablets (no mouse), and calmer for people who ask for less motion. */
(function () {
  if (!window.matchMedia || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const cur = document.createElement("div");
  cur.className = "ax-cur";
  cur.setAttribute("aria-hidden", "true");
  cur.innerHTML = '<div class="ax-cur__ring"><div class="ax-cur__orbit"><span class="ax-cur__e"></span></div>' +
    '<span class="ax-cur__plus">+</span></div><div class="ax-cur__dot"></div>';
  document.body.appendChild(cur);
  document.documentElement.classList.add("ax-cur-on");
  const ring = cur.querySelector(".ax-cur__ring"), dot = cur.querySelector(".ax-cur__dot");

  const CLICK = 'a[href], button, [role="button"], [role="tab"], [role="option"], label, select, summary, ' +
    '.tile, .chip, input[type="range"], input[type="checkbox"], input[type="radio"], [data-load], .spoiler';
  const TEXT = 'input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]), textarea, [contenteditable="true"]';

  let mx = -100, my = -100, rx = -100, ry = -100, down = false, raf = 0;
  const place = () => {
    dot.style.transform = `translate(${mx}px, ${my}px)` + (down ? " scale(1.4)" : "");
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
  };
  const tick = () => {
    rx += (mx - rx) * 0.28; ry += (my - ry) * 0.28;
    if (Math.abs(mx - rx) < 0.1 && Math.abs(my - ry) < 0.1) { rx = mx; ry = my; raf = 0; }
    else raf = requestAnimationFrame(tick);
    place();
  };

  function look(target) {
    const el = target instanceof Element ? target : null;
    const typing = !!(el && el.closest(TEXT));
    const btn = el && !typing ? el.closest(CLICK) : null;
    const tile = btn && btn.classList.contains("tile") ? btn : null;
    const off = btn && (btn.disabled || btn.getAttribute("aria-disabled") === "true");
    cur.classList.toggle("is-text", typing);
    cur.classList.toggle("is-link", !!btn && !off);
    cur.classList.toggle("is-add", !!tile && !off && document.body.dataset.mode === "mix");
    let c = "";
    if (tile) { const sym = tile.querySelector(".t-sym") || tile; c = getComputedStyle(sym).color; }
    cur.style.setProperty("--cur-ring", c || "");
  }

  addEventListener("pointermove", (e) => {
    if (e.pointerType && e.pointerType !== "mouse") return;
    mx = e.clientX; my = e.clientY;
    if (!cur.classList.contains("is-in")) { rx = mx; ry = my; cur.classList.add("is-in"); }
    if (calm) { rx = mx; ry = my; place(); } else if (!raf) raf = requestAnimationFrame(tick);
    look(e.target);
  }, { passive: true });
  addEventListener("pointerdown", (e) => {
    down = true; cur.classList.add("is-down");
    if (e.target instanceof Element && e.target.closest(".stage canvas")) cur.classList.add("is-drag");
    place();
  });
  addEventListener("pointerup", () => { down = false; cur.classList.remove("is-down", "is-drag"); place(); });
  document.addEventListener("mouseleave", () => cur.classList.remove("is-in"));
  document.documentElement.addEventListener("mouseleave", () => cur.classList.remove("is-in"));
  addEventListener("blur", () => cur.classList.remove("is-in"));
  // the page can change under a still mouse (a window opens, Learn/Mix switches): look again
  new MutationObserver(() => {
    const el = document.elementFromPoint(mx, my);
    if (el) look(el);
  }).observe(document.body, { attributes: true, attributeFilter: ["data-mode", "class"] });
})();
