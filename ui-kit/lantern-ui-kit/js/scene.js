/* Lantern UI Kit: the drawn Christmas market.
   Everything here is drawn by code (no pictures), so it works at any size and on any site.

   LanternScene.mount(host, { tree: .84, stalls: true, garland: true, snow: true, dim: 0 })
   LanternScene.countdown(cb)   calls cb({ d, h, m, s, day, total }) every second
   LanternScene.lantern()       SVG text of the hanging lantern
   LanternScene.toggle(btn)     makes a button switch snow and twinkling on or off */
(function () {
  'use strict';
  var KEY = 'ln-lights', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = true; try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  var scenes = [], buttons = [], running = false, last = 0;
  var WARM = ['#ffd98a', '#ffc566', '#fff0c2', '#ffb45c'], COLOR = ['#ff6b5e', '#ffd98a', '#7fd6a2', '#8fc4ff', '#ffb45c'];

  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function glow(c, x, y, r, color, a) {
    var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.globalAlpha = 1;
  }
  function hill(c, w, y, amp, seed, color) {
    c.fillStyle = color; c.beginPath(); c.moveTo(0, y + 400);
    for (var x = 0; x <= w + 20; x += 20) c.lineTo(x, y + Math.sin(x / 170 + seed) * amp + Math.sin(x / 61 + seed * 2) * amp * .3);
    c.lineTo(w + 20, y + 400); c.fill();
  }
  function pine(c, x, y, h, color, snow) {
    c.fillStyle = '#2a1714'; c.fillRect(x - h * .03, y - h * .1, h * .06, h * .11);
    for (var i = 0; i < 5; i++) {
      var b = y - h * .07 - i * h * .165, hw = h * (.33 - i * .056), t = b - h * .3;
      c.fillStyle = color; c.beginPath(); c.moveTo(x, t);
      c.quadraticCurveTo(x + hw * .35, b - h * .08, x + hw, b); c.quadraticCurveTo(x + hw * .5, b + h * .035, x, b + h * .02);
      c.quadraticCurveTo(x - hw * .5, b + h * .035, x - hw, b); c.quadraticCurveTo(x - hw * .35, b - h * .08, x, t); c.fill();
      if (snow) { c.strokeStyle = 'rgba(255,244,236,' + snow + ')'; c.lineWidth = Math.max(1, h * .012); c.lineCap = 'round';
        c.beginPath(); c.moveTo(x + hw * .98, b); c.quadraticCurveTo(x + hw * .35, b - h * .08, x + hw * .1, t + h * .1); c.stroke(); }
    }
  }
  function star(c, x, y, r) {
    glow(c, x, y, r * 5, '#ffe3a0', .75); c.fillStyle = '#fff2c9'; c.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.fill();
  }
  function stall(c, x, y, s, a, b, L, R) {
    glow(c, x, y - s * .3, s * 1.25, '#ffb45c', .42);
    c.fillStyle = '#3b211b'; c.fillRect(x - s * .5, y - s * .62, s, s * .62);
    var g = c.createLinearGradient(0, y - s * .56, 0, y - s * .2); g.addColorStop(0, '#ffe2a3'); g.addColorStop(1, '#f09a45');
    c.fillStyle = g; c.fillRect(x - s * .42, y - s * .54, s * .84, s * .32);
    var goods = ['#a92f38', '#2f6b4c', '#f7ead2', '#c98a35'];
    for (var i = 0; i < 6; i++) { c.fillStyle = goods[i % 4]; c.beginPath(); c.arc(x - s * .34 + i * s * .136, y - s * .265, s * .045, 0, 7); c.fill(); }
    c.fillStyle = '#5a3328'; c.fillRect(x - s * .54, y - s * .235, s * 1.08, s * .06);
    var n = 8, wd = s * 1.2 / n;
    for (i = 0; i < n; i++) { var l = x - s * .6 + i * wd; c.fillStyle = i % 2 ? b : a;
      c.beginPath(); c.moveTo(x - s * .44 + i * s * .88 / n, y - s * .92); c.lineTo(x - s * .44 + (i + 1) * s * .88 / n, y - s * .92); c.lineTo(l + wd, y - s * .6);
      c.arc(l + wd / 2, y - s * .6, wd / 2, 0, Math.PI); c.fill(); }
    c.fillStyle = '#fff4ea'; c.beginPath(); c.ellipse(x, y - s * .925, s * .48, s * .05, 0, 0, 7); c.fill();
    for (i = 0; i < 7; i++) L.push({ x: x - s * .54 + i * s * .18, y: y - s * .5, r: Math.max(1.3, s * .018), c: WARM[i % 4], p: R() * 6 });
  }

  function paint(S) {
    var w = S.w, h = S.h, o = S.o, R = rng(4217), L = S.lights = [], base = document.createElement('canvas');
    base.width = w * S.k; base.height = h * S.k; var c = base.getContext('2d'); c.scale(S.k, S.k);
    var u = Math.min(h, 640), g = c.createLinearGradient(0, 0, 0, h), i;
    g.addColorStop(0, '#171120'); g.addColorStop(.55, '#35202f'); g.addColorStop(1, '#5a3236'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (i = 0; i < w / 16; i++) { c.globalAlpha = .15 + R() * .5; c.fillStyle = '#fff'; c.fillRect(R() * w, R() * h * .55, 1.4, 1.4); } c.globalAlpha = 1;
    for (i = 0; i < w / 60; i++) glow(c, R() * w, h * (.08 + R() * .62), 8 + R() * u * .06, WARM[i % 4], .1 + R() * .2);
    if (o.ground !== false) {
      var gy = h - u * .11;
      hill(c, w, gy - u * .17, u * .035, 1, '#2b1b28');
      for (i = 0; i < w / 55; i++) pine(c, R() * w, gy - u * .06 + R() * u * .03, u * (.16 + R() * .15), i % 2 ? '#1d2a27' : '#18231f', .1);
      hill(c, w, gy, u * .018, 3, '#cdb4b4');
      var narrow = w < 640, tx = w * (o.tree == null ? .84 : o.tree);
      if (o.stalls !== false) {
        var pos = narrow ? [.18] : [.07, .23, .64], pal = [['#a92f38', '#f7ead2'], ['#2f6b4c', '#f7ead2'], ['#c98a35', '#f7ead2']];
        pos.forEach(function (p, j) { if (Math.abs(p * w - tx) > u * .3) stall(c, p * w, gy + u * .035, u * (narrow ? .17 : .215), pal[j][0], pal[j][1], L, R); });
      }
      if (tx >= 0) {
        var th = u * (narrow ? .4 : .66), ty = gy + u * .05; glow(c, tx, ty - th * .45, th * .85, '#ffb45c', .4);
        pine(c, tx, ty, th, '#1f4a3a', .32); star(c, tx, ty - th * 1.04, th * .04);
        for (i = 0; i < 74; i++) { var q = Math.pow(R(), .75), y = ty - th * .1 - (1 - q) * th * .82; L.push({ x: tx + (R() - .5) * th * .58 * q, y: y, r: Math.max(1.3, th * .0085), c: COLOR[i % 5], p: R() * 6 }); }
      }
      hill(c, w, h - u * .055, u * .012, 5, '#f1e4e1');
    }
    if (o.garland !== false) {
      var step = Math.max(190, w / Math.round(w / 270)), sag = Math.min(42, h * .16);
      c.strokeStyle = 'rgba(20,12,14,.9)'; c.lineWidth = 1.6;
      for (var x = 0; x < w; x += step) {
        c.beginPath(); c.moveTo(x, -2); c.quadraticCurveTo(x + step / 2, sag * 2, x + step, -2); c.stroke();
        for (i = 1; i < 9; i++) { var t = i / 9; L.push({ x: x + step * t, y: -2 + 2 * t * (1 - t) * (sag * 2 + 2) + 5, r: 3.1, c: WARM[i % 4], p: R() * 6, bulb: 1 }); }
      }
    }
    if (o.dim) { c.fillStyle = 'rgba(23,14,24,' + o.dim + ')'; c.fillRect(0, 0, w, h); }
    S.base = base;
    S.flakes = o.snow === false ? [] : Array.from({ length: Math.min(150, Math.round(w * h / 5200)) }, function () { return { x: R() * w, y: R() * h, r: .7 + R() * 2.1, s: .25 + R() * .6, d: R() * 6 }; });
  }
  function draw(S, now) {
    var c = S.ctx, live = on && !calm; c.setTransform(S.k, 0, 0, S.k, 0, 0); c.drawImage(S.base, 0, 0, S.w, S.h);
    S.lights.forEach(function (l) {
      var a = live ? .62 + .38 * Math.sin(now / 520 + l.p) : .9;
      if (l.bulb || l.r > 2) glow(c, l.x, l.y, l.r * 5, l.c, a * .5); else { c.globalAlpha = a * .3; c.fillStyle = l.c; c.beginPath(); c.arc(l.x, l.y, l.r * 2.6, 0, 7); c.fill(); }
      c.globalAlpha = a; c.fillStyle = l.c; c.beginPath(); c.arc(l.x, l.y, l.r, 0, 7); c.fill();
    });
    c.globalAlpha = .85; c.fillStyle = '#fff';
    if (live) S.flakes.forEach(function (f) { f.y += f.s; f.d += .012; f.x += Math.sin(f.d) * .4; if (f.y > S.h + 4) { f.y = -4; f.x = Math.random() * S.w; } c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill(); });
    c.globalAlpha = 1;
  }
  function size(S) {
    var r = S.host.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height); if (!w || !h || (w === S.w && h === S.h)) return;
    S.w = w; S.h = h; S.k = Math.min(devicePixelRatio || 1, 1.5); S.c.width = w * S.k; S.c.height = h * S.k; paint(S); draw(S, 0);
  }
  function loop(now) {
    scenes = scenes.filter(function (S) { if (S.host.isConnected) return true; S.ro.disconnect(); return false; });
    if (!on || calm || !scenes.length) { running = false; return; }
    if (now - last > 32) { last = now; scenes.forEach(function (S) { if (!S.w) return; var r = S.host.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) draw(S, now); }); }
    requestAnimationFrame(loop);
  }
  function start() { if (!running && on && !calm && scenes.length) { running = true; requestAnimationFrame(loop); } }

  window.LanternScene = {
    mount: function (host, o) {
      if (!host || host.querySelector(':scope > .ln-scene')) return;
      var c = document.createElement('canvas'); c.className = 'ln-scene'; c.setAttribute('aria-hidden', 'true');
      c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:0;border-radius:inherit'; host.prepend(c);
      var S = { host: host, c: c, ctx: c.getContext('2d'), o: o || {}, lights: [], flakes: [] };
      S.ro = new ResizeObserver(function () { size(S); }); S.ro.observe(host); size(S); scenes.push(S); start();
    },
    countdown: function (cb) {
      function tick() {
        var n = new Date(), y = n.getFullYear(), x = new Date(y, 11, 25); if (n >= new Date(y, 11, 26)) x = new Date(y + 1, 11, 25);
        var t = Math.max(0, x - n), p = function (v) { return (v < 10 ? '0' : '') + v; };
        cb({ total: t, day: t === 0, d: Math.floor(t / 864e5), h: p(Math.floor(t / 36e5) % 24), m: p(Math.floor(t / 6e4) % 60), s: p(Math.floor(t / 1e3) % 60) });
      }
      tick(); setInterval(tick, 1000); return tick;
    },
    toggle: function (b) {
      buttons.push(b); b.setAttribute('aria-pressed', String(on));
      b.addEventListener('click', function () { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {}
        document.documentElement.classList.toggle('ln-still', !on); buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(on)); }); scenes.forEach(function (S) { if (S.w) draw(S, 0); }); start(); });
    },
    lantern: function () {
      return '<svg class="ln-lantern" viewBox="0 0 80 150" aria-hidden="true"><path d="M40 0v26" stroke="#c2a779" stroke-width="2"/><circle cx="40" cy="31" r="6" fill="none" stroke="#c2a779" stroke-width="3"/><path d="M22 52 40 37l18 15z" fill="#7a1f2b"/><path d="M16 52h48v7H16z" fill="#c2a779"/><path d="M20 59h40v58H20z" fill="#ffcf7d"/><circle class="ln-lantern__glow" cx="40" cy="92" r="19" fill="#fff3cf"/><path d="M34 98h12v19H34z" fill="#fffaf0"/><path d="M40 79c6 8 5 12 0 16-5-4-6-8 0-16z" fill="#e8622c"/><path d="M20 59v58M40 59v14M60 59v58M20 88h12M48 88h12" stroke="#5a3328" stroke-width="3"/><path d="M14 117h52v8H14z" fill="#c2a779"/><path d="M40 125l7 9-7 12-7-12z" fill="#7a1f2b"/></svg>';
    }
  };
  if (!on) document.documentElement.classList.add('ln-still');
})();
