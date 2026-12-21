/* Festive UI Kit — interactions. No libraries. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Shared scrim ---------- */
  let scrim = $(".fx-scrim");
  if (!scrim) { scrim = document.createElement("div"); scrim.className = "fx-scrim"; document.body.appendChild(scrim); }
  const openLayers = new Set();
  function syncScrim() {
    const drawerOpen = [...openLayers].some((el) => el.classList.contains("fx-drawer"));
    scrim.classList.toggle("is-open", drawerOpen);
    document.documentElement.style.overflow = drawerOpen ? "hidden" : "";
  }
  function openLayer(el) { el.classList.add("is-open"); openLayers.add(el); syncScrim(); const f = $("input, button, a", el); if (f && el.matches(".fx-search")) f.focus(); }
  function closeLayer(el) { el.classList.remove("is-open"); openLayers.delete(el); syncScrim(); $$(`[aria-controls="${el.id}"]`).forEach((b) => b.setAttribute("aria-expanded", "false")); }
  function closeAll() { [...openLayers].forEach(closeLayer); }
  scrim.addEventListener("click", closeAll);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });

  /* [data-fx-open="id"] toggles drawers, search and mega menus; [data-fx-close] closes its layer */
  $$("[data-fx-open]").forEach((btn) => {
    const el = document.getElementById(btn.dataset.fxOpen);
    if (!el) return;
    btn.setAttribute("aria-controls", el.id);
    btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", () => {
      const isOpen = el.classList.contains("is-open");
      closeAll();
      if (!isOpen) { openLayer(el); btn.setAttribute("aria-expanded", "true"); }
    });
  });
  $$("[data-fx-close]").forEach((b) => b.addEventListener("click", () => closeLayer(b.closest(".fx-drawer, .fx-search, .fx-mega"))));

  /* Mega menus also open on hover (desktop) */
  $$("[data-fx-mega]").forEach((btn) => {
    const el = document.getElementById(btn.dataset.fxMega);
    if (!el) return;
    btn.setAttribute("aria-controls", el.id); btn.setAttribute("aria-expanded", "false");
    let t;
    const open = () => { clearTimeout(t); t = setTimeout(() => { $$(".fx-mega.is-open").forEach((m) => m !== el && closeLayer(m)); openLayer(el); btn.setAttribute("aria-expanded", "true"); }, 120); };
    const close = () => { clearTimeout(t); t = setTimeout(() => closeLayer(el), 180); };
    btn.addEventListener("mouseenter", open); btn.addEventListener("mouseleave", close);
    el.addEventListener("mouseenter", () => clearTimeout(t)); el.addEventListener("mouseleave", close);
    btn.addEventListener("click", () => (el.classList.contains("is-open") ? closeLayer(el) : open()));
  });

  /* ---------- Sticky header shadow ---------- */
  const header = $(".fx-header");
  if (header) { const onScroll = () => header.classList.toggle("is-stuck", scrollY > 10); addEventListener("scroll", onScroll, { passive: true }); onScroll(); }

  /* ---------- Promo bar: rotating messages + pause ---------- */
  $$(".fx-promo").forEach((bar) => {
    const msgs = $$(".fx-promo__msg", bar); if (msgs.length < 2) return;
    const pauseBtn = $(".fx-promo__pause", bar);
    let i = 0, paused = false, hover = false;
    msgs[0].classList.add("is-active");
    const time = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--fx-promo-time")) * 1000 || 4500;
    setInterval(() => {
      if (paused || hover || document.hidden) return;
      const cur = msgs[i]; i = (i + 1) % msgs.length;
      cur.classList.remove("is-active"); cur.classList.add("is-leaving");
      setTimeout(() => cur.classList.remove("is-leaving"), 500);
      msgs[i].classList.add("is-active");
    }, time);
    bar.addEventListener("mouseenter", () => (hover = true));
    bar.addEventListener("mouseleave", () => (hover = false));
    if (pauseBtn) pauseBtn.addEventListener("click", () => { paused = !paused; pauseBtn.textContent = paused ? "▶" : "❚❚"; pauseBtn.setAttribute("aria-label", paused ? "Play messages" : "Pause messages"); });
  });

  /* ---------- Hero slider with "1 / 6" counter ---------- */
  $$("[data-fx-slider]").forEach((hero) => {
    const slides = $$(".fx-slide", hero); if (!slides.length) return;
    const count = $("[data-fx-count]", hero);
    let i = 0, timer;
    const time = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--fx-slide-time")) * 1000 || 6000;
    function go(n) {
      slides[i].classList.remove("is-active"); slides[i].setAttribute("aria-hidden", "true");
      i = (n + slides.length) % slides.length;
      slides[i].classList.add("is-active"); slides[i].removeAttribute("aria-hidden");
      if (count) count.textContent = `${i + 1} / ${slides.length}`;
    }
    function restart() { clearInterval(timer); if (!calm) timer = setInterval(() => { if (!document.hidden) go(i + 1); }, time); }
    slides.forEach((s, k) => k && s.setAttribute("aria-hidden", "true"));
    go(0); restart();
    $("[data-fx-prev]", hero)?.addEventListener("click", () => { go(i - 1); restart(); });
    $("[data-fx-next]", hero)?.addEventListener("click", () => { go(i + 1); restart(); });
    let x0 = null;
    hero.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    hero.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); restart(); } x0 = null; });
  });

  /* ---------- Countdown: data-fx-countdown="2026-12-25T00:00:00" ---------- */
  $$("[data-fx-countdown]").forEach((el) => {
    let target = new Date(el.dataset.fxCountdown);
    if (el.dataset.fxCountdown === "christmas" || isNaN(target)) {
      const now = new Date(); target = new Date(now.getFullYear(), 11, 25);
      if (now >= new Date(now.getFullYear(), 11, 26)) target = new Date(now.getFullYear() + 1, 11, 25);
    }
    const units = { d: 864e5, h: 36e5, m: 6e4, s: 1e3 };
    const out = {}; Object.keys(units).forEach((k) => (out[k] = $(`[data-u="${k}"]`, el)));
    const done = $("[data-fx-done]", el.parentElement);
    function tick() {
      let left = Math.max(0, target - Date.now());
      Object.entries(units).forEach(([k, ms]) => { const v = Math.floor(left / ms); left -= v * ms; if (out[k]) out[k].textContent = String(v).padStart(2, "0"); });
      if (target - Date.now() <= 0 && done) { done.hidden = false; el.hidden = true; }
    }
    tick(); setInterval(tick, 1000);
  });

  /* ---------- Copy coupon code ---------- */
  $$("[data-fx-copy]").forEach((btn) => btn.addEventListener("click", async () => {
    const val = btn.dataset.fxCopy;
    try { await navigator.clipboard.writeText(val); } catch (e) { /* clipboard blocked: still confirm */ }
    const old = btn.textContent; btn.textContent = "Copied!";
    setTimeout(() => (btn.textContent = old), 1600);
    toast(`Code ${val} copied`);
  }));

  /* ---------- Snow (canvas) on any [data-fx-snow] section + toggle ---------- */
  const snowLayers = [];
  $$("[data-fx-snow]").forEach((host) => {
    const c = document.createElement("canvas"); c.className = "fx-snow"; c.setAttribute("aria-hidden", "true");
    host.prepend(c);
    const ctx = c.getContext("2d"); let flakes = [], w, h;
    const amount = +host.dataset.fxSnow || 60;
    function size() { const r = host.getBoundingClientRect(); w = c.width = r.width; h = c.height = r.height; flakes = Array.from({ length: amount }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.4 + .8, s: Math.random() * .6 + .3, d: Math.random() * Math.PI * 2 })); }
    size(); addEventListener("resize", size);
    snowLayers.push({ c, ctx, get w() { return w; }, get h() { return h; }, flakes: () => flakes, host });
  });
  let snowOn = !calm && localStorage.getItem("fx-snow") !== "off";
  const visible = new Set();
  const io0 = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target))));
  snowLayers.forEach((L) => io0.observe(L.host));
  function snowFrame() {
    snowLayers.forEach((L) => {
      const { ctx } = L; ctx.clearRect(0, 0, L.w, L.h);
      if (!snowOn || !visible.has(L.host)) return;
      ctx.fillStyle = "rgba(255,255,255,.85)";
      L.flakes().forEach((f) => {
        f.y += f.s; f.d += .01; f.x += Math.sin(f.d) * .4;
        if (f.y > L.h + 4) { f.y = -4; f.x = Math.random() * L.w; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      });
    });
    requestAnimationFrame(snowFrame);
  }
  if (snowLayers.length && !calm) requestAnimationFrame(snowFrame);
  $$("[data-fx-snow-toggle]").forEach((b) => {
    if (calm) { b.hidden = true; return; }
    b.setAttribute("aria-pressed", String(snowOn));
    b.addEventListener("click", () => { snowOn = !snowOn; localStorage.setItem("fx-snow", snowOn ? "on" : "off"); b.setAttribute("aria-pressed", String(snowOn)); toast(snowOn ? "Snow is on ❄" : "Snow is off"); });
  });

  /* ---------- Chips filter: data-fx-filter on chips, data-tags on cards ---------- */
  $$("[data-fx-chips]").forEach((group) => {
    const target = document.getElementById(group.dataset.fxChips);
    $$(".fx-chip", group).forEach((chip) => chip.addEventListener("click", () => {
      $$(".fx-chip", group).forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      const f = chip.dataset.fxFilter;
      if (target) $$(".fx-card", target).forEach((card) => (card.hidden = f !== "all" && !(card.dataset.tags || "").split(" ").includes(f)));
    }));
  });

  /* ---------- Favourites, swatches, sizes ---------- */
  const favCount = $("[data-fx-fav-count]");
  document.addEventListener("click", (e) => {
    const fav = e.target.closest(".fx-fav");
    if (fav) {
      const on = fav.getAttribute("aria-pressed") !== "true";
      fav.setAttribute("aria-pressed", String(on)); fav.textContent = on ? "♥" : "♡";
      if (favCount) { const n = $$('.fx-fav[aria-pressed="true"]').length; favCount.textContent = n; favCount.dataset.n = n; bump(favCount); }
      toast(on ? "Saved to your wishlist" : "Removed from your wishlist");
    }
    const sw = e.target.closest(".fx-swatch");
    if (sw) {
      const card = sw.closest(".fx-card");
      $$(".fx-swatch", sw.parentElement).forEach((s) => s.setAttribute("aria-pressed", String(s === sw)));
      const media = card && $(".fx-card__media", card); if (media) media.style.setProperty("--ph", sw.dataset.ph || sw.style.getPropertyValue("--s"));
    }
    const size = e.target.closest(".fx-size");
    if (size && !size.disabled) $$(".fx-size", size.parentElement).forEach((s) => s.setAttribute("aria-pressed", String(s === size)));
  });

  /* ---------- Bag: data-fx-add="Name|Price|Emoji" ---------- */
  const bag = []; const bagCount = $("[data-fx-bag-count]"); const bagList = $("[data-fx-bag-list]"); const bagTotal = $("[data-fx-bag-total]");
  const shipBar = $("[data-fx-ship]"); const shipNote = $("[data-fx-ship-note]");
  const freeAt = shipBar ? +shipBar.dataset.fxShip : 0;
  const money = (n) => n.toLocaleString("pt-PT", { style: "currency", currency: "EUR" });
  function renderBag() {
    const n = bag.reduce((a, b) => a + b.q, 0), total = bag.reduce((a, b) => a + b.q * b.p, 0);
    if (bagCount) { bagCount.textContent = n; bagCount.dataset.n = n; bump(bagCount); }
    if (bagList) bagList.innerHTML = bag.length ? bag.map((b) => `<div class="fx-bag__item"><div class="fx-bag__thumb">${b.e}</div><div>${b.name}<br><small>Qty ${b.q}</small></div><b>${money(b.p * b.q)}</b></div>`).join("") : '<p class="fx-bag__empty">Your bag is empty.</p>';
    if (bagTotal) bagTotal.textContent = money(total);
    if (shipBar) { $("span", shipBar).style.width = Math.min(100, (total / freeAt) * 100) + "%"; if (shipNote) shipNote.textContent = total >= freeAt ? "You get free shipping 🎉" : `${money(freeAt - total)} away from free shipping`; }
  }
  $$("[data-fx-add]").forEach((btn) => btn.addEventListener("click", () => {
    const [name, price, emoji = "🎁"] = btn.dataset.fxAdd.split("|");
    const found = bag.find((b) => b.name === name);
    found ? found.q++ : bag.push({ name, p: parseFloat(price), e: emoji, q: 1 });
    renderBag(); toast(`${name} added to your bag`);
  }));
  if (bagList) renderBag();

  /* ---------- Accordion ---------- */
  $$(".fx-acc > button").forEach((b) => {
    const panel = b.nextElementSibling; b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", () => { const on = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", String(on)); panel.classList.toggle("is-open", on); });
  });

  /* ---------- Gift finder: steps with data-fx-step, options with data-pick ---------- */
  $$("[data-fx-finder]").forEach((box) => {
    const steps = $$(".fx-finder__step", box); const bar = $(".fx-finder__bar span", box); const picks = [];
    let i = 0;
    function show(n) { steps.forEach((s, k) => s.classList.toggle("is-active", k === n)); i = n; if (bar) bar.style.setProperty("--p", `${(n / (steps.length - 1)) * 100}%`); }
    $$(".fx-finder__opt", box).forEach((o) => o.addEventListener("click", () => {
      picks[i] = o.dataset.pick; show(i + 1);
      const out = $("[data-fx-result]", box); if (out && i === steps.length - 1) out.textContent = picks.filter(Boolean).join(" · ");
    }));
    $$("[data-fx-restart]", box).forEach((b) => b.addEventListener("click", () => { picks.length = 0; show(0); }));
    show(0);
  });

  /* ---------- Newsletter ---------- */
  $$("[data-fx-news]").forEach((f) => f.addEventListener("submit", (e) => { e.preventDefault(); f.reset(); toast("Thanks! Watch your inbox for Christmas ideas"); }));

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: .12 });
  $$(".fx-reveal").forEach((el) => io.observe(el));

  /* ---------- Helpers ---------- */
  function bump(el) { el.classList.remove("is-bump"); void el.offsetWidth; el.classList.add("is-bump"); setTimeout(() => el.classList.remove("is-bump"), 250); }
  let toastEl, toastT;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "fx-toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("is-show");
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("is-show"), 2400);
  }
  window.fxToast = toast;
})();
