/* Lantern UI Kit: everything that moves. Load scene.js first. No libraries. */
(function () {
  'use strict';
  var $ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); }, page = document.querySelector('.ln-page') || document.body, S = window.LanternScene;
  var store = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

  /* drawn market: <div data-ln-scene='{"tree":0.8}'> */
  $('[data-ln-scene]').forEach(function (el) { S.mount(el, JSON.parse(el.dataset.lnScene || '{}')); });
  $('[data-ln-lantern]').forEach(function (el) { el.outerHTML = S.lantern(); });
  $('[data-ln-lights]').forEach(S.toggle);

  /* countdown: [data-ln-count] holds [data-d] [data-h] [data-m] [data-s]; [data-ln-line] gets one line of text */
  S.countdown(function (t) {
    $('[data-ln-count]').forEach(function (el) { ['d', 'h', 'm', 's'].forEach(function (k) { var n = el.querySelector('[data-' + k + ']'); if (n) n.textContent = t[k]; }); });
    $('[data-ln-line]').forEach(function (el) { el.textContent = t.day ? el.dataset.lnDay || 'Merry Christmas!' : t.d + 'd ' + t.h + 'h ' + t.m + 'm ' + t.s + 's'; });
  });

  /* page colour follows the section in the middle of the screen */
  var themed = $('[data-ln-theme]');
  if (themed.length) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) page.dataset.lnNow = e.target.dataset.lnTheme; }); }, { rootMargin: '-50% 0px -50% 0px' }).observe(themed[0]), themed.slice(1).forEach(function (el) { new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) page.dataset.lnNow = el.dataset.lnTheme; }); }, { rootMargin: '-50% 0px -50% 0px' }).observe(el); });

  /* gentle rise on scroll */
  var rise = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); rise.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  $('.ln-rise').forEach(function (el) { rise.observe(el); });
  var top = document.querySelector('.ln-top'); if (top) addEventListener('scroll', function () { top.classList.toggle('is-stuck', scrollY > 50); }, { passive: true });

  /* rows: arrows, progress line and the tilt of cards past the edge */
  $('[data-ln-row]').forEach(function (box) {
    var row = box.querySelector('.ln-row'), cards = $('.ln-card', row), b = $('[data-ln-step]', box), line = box.querySelector('.ln-progress i');
    function upd() {
      var max = row.scrollWidth - row.clientWidth, edge = row.getBoundingClientRect().right;
      cards.forEach(function (c) { c.classList.toggle('is-out', c.offsetLeft + c.offsetWidth - row.offsetLeft - row.scrollLeft > row.clientWidth - 8); });
      if (line) { var w = row.clientWidth / row.scrollWidth; line.style.width = w * 100 + '%'; line.style.transform = 'translateX(' + (max > 0 ? row.scrollLeft / max * (1 / w - 1) * 100 : 0) + '%)'; }
      b.forEach(function (x) { x.disabled = +x.dataset.lnStep < 0 ? row.scrollLeft < 4 : row.scrollLeft > max - 4; });
    }
    b.forEach(function (x) { x.addEventListener('click', function () { row.scrollBy({ left: x.dataset.lnStep * (cards[0].offsetWidth + 18) * 2, behavior: 'smooth' }); }); });
    row.addEventListener('scroll', upd, { passive: true }); new ResizeObserver(upd).observe(row); upd();
  });

  /* 24 doors: <div class="ln-doors" data-ln-doors='[["🍪","Bake"], …]'> */
  $('[data-ln-doors]').forEach(function (el) {
    var gifts = JSON.parse(el.dataset.lnDoors), n = new Date(), today = n.getMonth() === 11 ? Math.min(24, n.getDate()) : 0, key = 'ln-doors-' + n.getFullYear(), open = store.get(key) || [];
    if (el.dataset.lnToday) today = +el.dataset.lnToday;
    for (var i = 1; i <= 24; i++) (function (d) {
      var g = gifts[(d - 1) % gifts.length], b = document.createElement('button'); b.type = 'button'; b.className = 'ln-door' + (d === today ? ' is-today' : '');
      b.innerHTML = '<span class="ln-door__in"><span></span><em style="font-style:normal"></em></span><span class="ln-door__lid">' + d + '</span>'; b.querySelector('.ln-door__in span').textContent = g[0]; b.querySelector('em').textContent = g[1];
      function set(v) { b.classList.toggle('is-open', v); b.setAttribute('aria-expanded', String(v)); b.setAttribute('aria-label', 'Door ' + d + (v ? ': ' + g[1] : '')); }
      set(open.indexOf(d) > -1);
      b.addEventListener('click', function () {
        if (d > today) { b.classList.remove('is-shake'); void b.offsetWidth; b.classList.add('is-shake'); toast('Door ' + d + ' opens on ' + d + ' December'); return; }
        var v = !b.classList.contains('is-open'); set(v); open = open.filter(function (x) { return x !== d; }); if (v) open.push(d); store.set(key, open);
      });
      el.append(b);
    })(i);
  });

  /* drawer */
  $('[data-ln-open]').forEach(function (b) { var d = document.getElementById(b.dataset.lnOpen); b.addEventListener('click', function () { d.showModal(); }); d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('a,[data-ln-close]')) d.close(); }); });

  /* email box (demo only: sends nothing) */
  $('.ln-form').forEach(function (f) { f.noValidate = true; f.addEventListener('submit', function (e) { e.preventDefault(); var i = f.querySelector('input'), ok = i.checkValidity() && i.value; i.setAttribute('aria-invalid', String(!ok)); f.querySelector('p').textContent = ok ? 'Thank you! See you at the market.' : 'Please check your email address.'; if (ok) f.reset(); else i.focus(); }); });

  var box, timer; function toast(t) { if (!box) { box = document.createElement('div'); box.className = 'ln-toast'; box.setAttribute('role', 'status'); page.append(box); } box.textContent = t; requestAnimationFrame(function () { box.classList.add('is-on'); }); clearTimeout(timer); timer = setTimeout(function () { box.classList.remove('is-on'); }, 2600); }
  window.LanternKit = { toast: toast };
})();
