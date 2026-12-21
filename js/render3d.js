/* Atomix: small 3D canvas renderer (no libraries).
   AtomView draws a Bohr model, MoleculeView a ball-and-stick model. Both turn with drag. */
(function () {
  "use strict";
  const TAU = Math.PI * 2;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- math ---------- */
  const rotX = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; };
  const rotY = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
  const rotZ = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; };

  function rng(seed) { // small seeded random, so the same atom looks the same every time
    let s = seed >>> 0 || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  function shade(hex, amt) { // lighten (amt>0) or darken (amt<0) a #rrggbb colour
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const t = amt > 0 ? 255 : 0, a = Math.abs(amt);
    r = Math.round(r + (t - r) * a); g = Math.round(g + (t - g) * a); b = Math.round(b + (t - b) * a);
    return `rgb(${r},${g},${b})`;
  }

  function ball(ctx, x, y, r, color, alpha) {
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, shade(color, 0.55));
    g.addColorStop(0.55, color);
    g.addColorStop(1, shade(color, -0.35));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, Math.max(r, 0.5), 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
  }

  /* ---------- base viewer: canvas sizing, drag, animation loop ---------- */
  class Viewer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.yaw = 0.5; this.pitch = 0.35;
      this.vel = reduceMotion ? 0 : 0.004;
      this.running = false;
      this.t = 0;
      let drag = null;
      canvas.addEventListener("pointerdown", e => {
        drag = { x: e.clientX, y: e.clientY };
        canvas.setPointerCapture(e.pointerId);
        canvas.classList.add("grabbing");
      });
      canvas.addEventListener("pointermove", e => {
        if (!drag) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        drag = { x: e.clientX, y: e.clientY };
        this.yaw += dx * 0.01;
        this.pitch = Math.max(-1.4, Math.min(1.4, this.pitch + dy * 0.01));
        this.vel = reduceMotion ? 0 : Math.max(-0.03, Math.min(0.03, dx * 0.0015)) || this.vel;
        if (!this.running) this.draw();
      });
      const end = () => { drag = null; canvas.classList.remove("grabbing"); };
      canvas.addEventListener("pointerup", end);
      canvas.addEventListener("pointercancel", end);
      new ResizeObserver(() => this.resize()).observe(canvas);
    }
    resize() {
      const r = this.canvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      this.w = r.width; this.h = r.height;
      this.canvas.width = Math.round(r.width * dpr);
      this.canvas.height = Math.round(r.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.draw();
    }
    view(p) { return rotX(rotY(p, this.yaw), this.pitch); }
    project(p, scale) { // perspective projection to screen
      const f = 4.2, s = f / (f + p[2]);
      return { x: this.w / 2 + p[0] * scale * s, y: this.h / 2 + p[1] * scale * s, s, z: p[2] };
    }
    start() {
      if (this.running) return;
      this.running = true;
      let last = performance.now();
      const loop = now => {
        if (!this.running) return;
        const dt = Math.min(50, now - last); last = now;
        if (!reduceMotion) { this.t += dt / 1000; this.yaw += this.vel * dt / 16; }
        this.draw();
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
    stop() { this.running = false; }
  }

  /* ---------- Bohr model ---------- */
  class AtomView extends Viewer {
    setElement(el, colors) {
      this.el = el; this.colors = colors;
      const r = rng(el.z * 7919);
      // nucleus: protons + neutrons packed in a ball (capped so heavy atoms stay quick)
      const neutrons = Math.max(0, Math.round(el.mass) - el.z);
      const total = Math.min(el.z + neutrons, 70);
      const pShare = el.z / (el.z + neutrons || 1);
      const rad = 0.07 * Math.cbrt(total);
      this.nucleus = [];
      for (let i = 0; i < total; i++) {
        const y = 1 - (i + 0.5) * 2 / total, rr = Math.sqrt(1 - y * y), th = i * 2.39996;
        const d = rad * Math.cbrt((i + 1) / total);
        this.nucleus.push({ p: [Math.cos(th) * rr * d, y * d, Math.sin(th) * rr * d], proton: r() < pShare });
      }
      // electron shells: each ring gets its own tilt
      const n = el.shells.length;
      this.rings = el.shells.map((count, i) => ({
        count,
        radius: 0.42 + (i + 1) * (0.58 / Math.max(n, 2)) * (n > 4 ? 1 : 1.25),
        tiltX: 1.25 + (r() - 0.5) * 0.9,
        tiltZ: (i * 0.95 + r() * 0.5),
        speed: (0.9 - i * 0.08) * (r() < 0.5 ? 1 : -1),
        phase: r() * TAU
      }));
      this.nucleusR = rad;
      this.draw();
    }
    draw() {
      if (!this.el || !this.w) return;
      const ctx = this.ctx, scale = Math.min(this.w, this.h) * 0.47;
      ctx.clearRect(0, 0, this.w, this.h);
      const items = [];
      const ink = this.colors.ink;
      for (const ring of this.rings) {
        const tf = p => this.view(rotZ(rotX(p, ring.tiltX), ring.tiltZ));
        const segs = 72;
        let prev = this.project(tf([ring.radius, 0, 0]), scale);
        for (let i = 1; i <= segs; i++) {
          const a = i / segs * TAU;
          const cur = this.project(tf([Math.cos(a) * ring.radius, Math.sin(a) * ring.radius, 0]), scale);
          items.push({ z: (prev.z + cur.z) / 2, kind: "seg", a: prev, b: cur });
          prev = cur;
        }
        for (let k = 0; k < ring.count; k++) {
          const a = ring.phase + this.t * ring.speed + k / ring.count * TAU;
          const p = this.project(tf([Math.cos(a) * ring.radius, Math.sin(a) * ring.radius, 0]), scale);
          items.push({ z: p.z, kind: "e", p });
        }
      }
      for (const n of this.nucleus) {
        const p = this.project(this.view(n.p), scale);
        items.push({ z: p.z, kind: "n", p, proton: n.proton });
      }
      items.sort((a, b) => b.z - a.z);
      const nr = Math.max(3.2, Math.min(9, scale * 0.032));
      for (const it of items) {
        const depth = Math.max(0.25, Math.min(1, 0.65 - it.z * 0.5));
        if (it.kind === "seg") {
          ctx.strokeStyle = ink; ctx.globalAlpha = 0.12 + depth * 0.4; ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.moveTo(it.a.x, it.a.y); ctx.lineTo(it.b.x, it.b.y); ctx.stroke();
          ctx.globalAlpha = 1;
        } else if (it.kind === "e") {
          ball(ctx, it.p.x, it.p.y, 4.6 * it.p.s, this.colors.electron, 0.55 + depth * 0.45);
        } else {
          ball(ctx, it.p.x, it.p.y, nr * it.p.s, it.proton ? "#ef4444" : "#94a3b8", 1);
        }
      }
    }
  }

  /* ---------- molecule model ---------- */
  const ATOM_COLORS = {
    H: "#f1f5f9", C: "#3f3f46", N: "#2563eb", O: "#e11d48", F: "#65a30d", Cl: "#16a34a", Br: "#9f1239",
    I: "#7e22ce", S: "#eab308", P: "#f97316", B: "#fb923c", Si: "#a8a29e", Na: "#8b5cf6", K: "#7c3aed",
    Li: "#a78bfa", Ca: "#64748b", Mg: "#15803d", Fe: "#c2410c", Cu: "#b45309", Zn: "#6b7280", Al: "#94a3b8",
    Ag: "#cbd5e1", Au: "#f59e0b", Xe: "#0891b2", Hg: "#9ca3af", Pb: "#475569", Ti: "#9ca3af", Mn: "#9333ea",
    Cr: "#0e7490", Ba: "#0d9488", U: "#16a34a", Sn: "#78716c"
  };
  const VALENCE = { H: 1, B: 3, C: 4, N: 3, O: 2, F: 1, Si: 4, P: 5, S: 6, Se: 2, Xe: 4, Cl: 7, Br: 5, I: 7 };

  /* Guess bonds for a formula: a simple model, good for small molecules and ions. */
  function buildBonds(atoms, Chem) {
    const syms = new Set(atoms);
    const isMetal = s => Chem.METAL_CATS.has(Chem.BY_SYMBOL[s].cat);
    const hasCore = [...syms].some(s => ["C", "N", "P", "S", "Si", "B"].includes(s) || isMetal(s));
    const val = s => {
      if (["Cl", "Br", "I"].includes(s) && hasCore) return 1;
      if (VALENCE[s]) return VALENCE[s];
      const ox = Chem.BY_SYMBOL[s].ox.filter(x => x > 0);
      return Math.max(1, ...ox);
    };
    const onlyOH = [...syms].every(s => s === "O" || s === "H");
    const allMetal = [...syms].every(isMetal);
    const allowed = (a, b) => {
      if (isMetal(a) && isMetal(b) && !allMetal) return false;
      if (a === "O" && b === "O" && !onlyOH && syms.size > 1) return false;
      if (a === "H" && b === "H" && syms.size > 1) return false;
      return true;
    };
    const cap = atoms.map(val), deg = atoms.map(() => 0), bonds = [];
    const terminal = atoms.map(s => s === "H" || (val(s) === 1 && s !== "H" && !isMetal(s) && atoms.length > 1));
    let heavy = atoms.map((s, i) => i).filter(i => !terminal[i]);
    if (!heavy.length) heavy = [0];
    heavy.sort((a, b) => cap[b] - cap[a]);
    const placed = [heavy[0]];
    const attach = (i, pool) => {
      let best = -1, bestScore = -1;
      for (const j of pool) {
        if (!allowed(atoms[i], atoms[j])) continue;
        const rem = cap[j] - deg[j];
        if (rem > 0 && rem >= bestScore) { best = j; bestScore = rem; }
      }
      if (best < 0) { // nothing has room: pick the allowed atom with fewest bonds
        for (const j of pool) if (allowed(atoms[i], atoms[j]) && (best < 0 || deg[j] < deg[best])) best = j;
      }
      if (best < 0) return false;
      bonds.push([i, best]); deg[i]++; deg[best]++;
      return true;
    };
    let queue = heavy.slice(1), guard = 0;
    while (queue.length && guard++ < 500) {
      const i = queue.shift();
      if (attach(i, placed)) placed.push(i);
      else if (guard > 200) { bonds.push([i, placed[placed.length - 1]]); placed.push(i); }
      else queue.push(i);
    }
    for (let i = 0; i < atoms.length; i++) {
      if (placed.includes(i)) continue;
      if (!attach(i, placed)) { bonds.push([i, placed[0]]); }
      placed.push(i);
    }
    return bonds;
  }

  /* Spread atoms out in 3D: springs on bonds, push between all atoms. */
  function layout(atoms, bonds) {
    const n = atoms.length, r = rng(n * 31 + bonds.length);
    const pos = atoms.map(() => [r() - 0.5, r() - 0.5, r() - 0.5]);
    const nb = atoms.map(() => []);
    for (const [a, b] of bonds) { nb[a].push(b); nb[b].push(a); }
    const len = (a, b) => (atoms[a] === "H" || atoms[b] === "H") ? 0.75 : 1;
    for (let it = 0; it < 500; it++) {
      const f = pos.map(() => [0, 0, 0]);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const d = [pos[j][0] - pos[i][0], pos[j][1] - pos[i][1], pos[j][2] - pos[i][2]];
        const dist = Math.hypot(...d) || 0.01;
        const shareNb = nb[i].some(x => nb[j].includes(x));
        const k = (shareNb ? 0.35 : 0.12) / (dist * dist);
        for (let c = 0; c < 3; c++) { f[i][c] -= d[c] / dist * k; f[j][c] += d[c] / dist * k; }
      }
      for (const [a, b] of bonds) {
        const d = [pos[b][0] - pos[a][0], pos[b][1] - pos[a][1], pos[b][2] - pos[a][2]];
        const dist = Math.hypot(...d) || 0.01, k = (dist - len(a, b)) * 0.5;
        for (let c = 0; c < 3; c++) { f[a][c] += d[c] / dist * k; f[b][c] -= d[c] / dist * k; }
      }
      const step = 0.2 * (1 - it / 600);
      for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) pos[i][c] += Math.max(-0.3, Math.min(0.3, f[i][c])) * step;
    }
    const mid = [0, 1, 2].map(c => pos.reduce((s, p) => s + p[c], 0) / n);
    pos.forEach(p => { for (let c = 0; c < 3; c++) p[c] -= mid[c]; });
    const far = Math.max(0.6, ...pos.map(p => Math.hypot(...p)));
    return pos.map(p => p.map(v => v / far));
  }

  class MoleculeView extends Viewer {
    setFormula(comp, Chem) {
      const atoms = [];
      // heavy atoms first keeps the shape stable
      Object.keys(comp).sort((a, b) => (a === "H") - (b === "H")).forEach(s => { for (let i = 0; i < comp[s]; i++) atoms.push(s); });
      this.atoms = atoms.slice(0, 60);
      this.bonds = this.atoms.length > 1 ? buildBonds(this.atoms, Chem) : [];
      this.pos = this.atoms.length > 1 ? layout(this.atoms, this.bonds) : [[0, 0, 0]];
      this.Chem = Chem;
      this.draw();
    }
    colorOf(s) {
      if (ATOM_COLORS[s]) return ATOM_COLORS[s];
      const cat = this.Chem.BY_SYMBOL[s].cat;
      return getComputedStyle(document.documentElement).getPropertyValue(`--ink-${cat}`).trim() || "#64748b";
    }
    radiusOf(s) {
      if (s === "H") return 0.16;
      const m = this.Chem.BY_SYMBOL[s].mass;
      return Math.min(0.34, 0.2 + Math.log10(m) * 0.06);
    }
    draw() {
      if (!this.atoms || !this.w) return;
      const ctx = this.ctx, n = this.atoms.length;
      const scale = Math.min(this.w, this.h) * (n === 1 ? 0.5 : n < 4 ? 0.3 : 0.36);
      ctx.clearRect(0, 0, this.w, this.h);
      const P = this.pos.map(p => this.project(this.view(p), scale));
      const items = [];
      this.bonds.forEach(([a, b]) => items.push({ z: (P[a].z + P[b].z) / 2 + 0.02, kind: "b", a, b }));
      this.atoms.forEach((s, i) => items.push({ z: P[i].z, kind: "a", i }));
      items.sort((a, b) => b.z - a.z);
      const showLabels = n <= 24;
      for (const it of items) {
        if (it.kind === "b") {
          const A = P[it.a], B = P[it.b];
          ctx.lineCap = "round";
          ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 7 * (A.s + B.s) / 2;
          ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
          ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 2.2 * (A.s + B.s) / 2;
          ctx.beginPath(); ctx.moveTo(A.x, A.y - 1); ctx.lineTo(B.x, B.y - 1); ctx.stroke();
        } else {
          const s = this.atoms[it.i], p = P[it.i];
          const r = this.radiusOf(s) * scale * p.s * (n === 1 ? 1.6 : 1);
          ball(ctx, p.x, p.y, r, this.colorOf(s), 1);
          if (s === "H") { ctx.strokeStyle = "rgba(15,23,42,.18)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.stroke(); }
          if (showLabels && r > 9) {
            ctx.font = `700 ${Math.round(Math.min(r * 0.8, 22))}px Figtree, system-ui, sans-serif`;
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillStyle = ["H", "S", "Ag", "Au", "B", "F"].includes(s) || this.colorOf(s) === "#f1f5f9" ? "#0f172a" : "#fff";
            ctx.fillText(s, p.x, p.y + 1);
          }
        }
      }
    }
  }

  window.Render3D = { AtomView, MoleculeView };
})();
