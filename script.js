/* ==========================================================================
   GRUPO REYES SE — script.js
   Cargador · motor de scroll · estructura 3D en canvas · WhatsApp · formulario
   ========================================================================== */

/* Único lugar donde vive el número de WhatsApp (10 dígitos, sin lada país). */
const WHATSAPP = "7737347726";

(function () {
  'use strict';
  window.__gr = true;

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;

  /* ------------------------------------------------------------------
     WhatsApp
  ------------------------------------------------------------------ */
  const DEFAULT_MSG = 'Hola, quiero cotizar un proyecto con Grupo Reyes SE.';
  const waURL = (msg) => `https://wa.me/52${WHATSAPP}?text=${encodeURIComponent(msg || DEFAULT_MSG)}`;
  if (!WHATSAPP) {
    root.classList.add('no-wa');
    const alt = $('#formAlt'); if (alt) alt.hidden = false;
    const send = $('#formSend'); if (send) send.hidden = true;
    const note = $('.form__note'); if (note) note.hidden = true;
  } else {
    $$('[data-wa]').forEach((a) => {
      a.href = waURL(a.dataset.waMsg);
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ------------------------------------------------------------------
     Cargador (≤ 2.5 s)
  ------------------------------------------------------------------ */
  let ready = false;
  function finishLoad() {
    if (ready) return;
    ready = true;
    root.classList.remove('is-loading');
    root.classList.add('is-ready');
    const ld = $('#loader');
    if (ld) { ld.classList.add('is-out'); setTimeout(() => ld.remove(), 850); }
    setTimeout(() => { const t = $('#wafabTip'); if (t && WHATSAPP) t.classList.add('is-on'); }, 4000);
    setTimeout(() => { const t = $('#wafabTip'); if (t) t.classList.remove('is-on'); }, 9000);
  }
  (function runLoader() {
    const ld = $('#loader'), num = $('#ldNum'), bar = $('#ldBar');
    if (!ld) { finishLoad(); return; }
    const DUR = RM ? 500 : 1650;
    const t0 = performance.now();
    function tick(now) {
      const t = clamp((now - t0) / DUR);
      const e = 1 - Math.pow(1 - t, 3);
      if (num) num.textContent = String(Math.round(e * 100)).padStart(3, '0');
      if (bar) bar.style.transform = `scaleX(${e})`;
      if (t < 1) requestAnimationFrame(tick); else setTimeout(finishLoad, 60);
    }
    requestAnimationFrame(tick);
    setTimeout(finishLoad, 2300); // tope duro
  })();

  /* ------------------------------------------------------------------
     Revelados (IntersectionObserver + respaldo por geometría)
  ------------------------------------------------------------------ */
  const revealEls = $$('[data-reveal]');
  const showEl = (el) => el.classList.add('is-in');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { showEl(e.target); io.unobserve(e.target); }
    }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach((el) => io.observe(el));
  }
  function geoReveal() {
    const vh = innerHeight;
    revealEls.forEach((el) => {
      if (el.classList.contains('is-in')) return;
      if (el.getBoundingClientRect().top < vh * 0.92) showEl(el);
    });
  }
  setTimeout(geoReveal, 2000);
  setTimeout(geoReveal, 3500);
  if (RM) revealEls.forEach(showEl);

  /* ------------------------------------------------------------------
     Manifiesto: palabras
  ------------------------------------------------------------------ */
  const maniWords = (function wrap() {
    const rootEl = $('#maniTxt'); const words = [];
    if (!rootEl) return words;
    (function walk(n) {
      Array.from(n.childNodes).forEach((c) => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) frag.appendChild(document.createTextNode(t));
            else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.appendChild(s); words.push(s); }
          });
          n.replaceChild(frag, c);
        } else if (c.nodeType === 1) walk(c);
      });
    })(rootEl);
    return words;
  })();

  /* ------------------------------------------------------------------
     Contadores (anime.js con respaldo)
  ------------------------------------------------------------------ */
  function runCount(el) {
    const to = +el.dataset.count, pad = +el.dataset.pad || 0;
    const fmt = (v) => String(Math.round(v)).padStart(pad, '0');
    if (!window.anime || RM) { el.textContent = fmt(to); return; }
    const o = { v: 0 };
    el.textContent = fmt(0);
    window.anime({ targets: o, v: to, duration: 1600, easing: 'easeOutExpo', update: () => { el.textContent = fmt(o.v); }, complete: () => { el.textContent = fmt(to); } });
  }
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } }), { threshold: 0.6 });
    $$('[data-count]').forEach((el) => cio.observe(el));
  }

  /* ------------------------------------------------------------------
     Puntero
  ------------------------------------------------------------------ */
  const ptr = { x: -999, y: -999, nx: 0, ny: 0, sx: 0, sy: 0 };
  const lights = $$('.has-light');
  addEventListener('pointermove', (e) => {
    ptr.x = e.clientX; ptr.y = e.clientY;
    ptr.nx = e.clientX / innerWidth * 2 - 1; ptr.ny = e.clientY / innerHeight * 2 - 1;
    if (FINE) lights.forEach((el) => {
      const r = el.getBoundingClientRect();
      const inside = e.clientY >= r.top && e.clientY <= r.bottom;
      el.classList.toggle('is-lit', inside);
      if (inside) { el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
    });
  }, { passive: true });

  /* ------------------------------------------------------------------
     Estructura 3D (wireframe, proyección manual)
  ------------------------------------------------------------------ */
  const MODEL = (function () {
    const nodes = [], edges = [];
    const NI = 4, NK = 3, NL = 5;
    const idx = (i, k, l) => (l * NI + i) * NK + k;
    for (let l = 0; l < NL; l++) for (let i = 0; i < NI; i++) for (let k = 0; k < NK; k++) {
      nodes.push({ p: [i - 1.5, l * 0.9 - 1.8, k - 1], l });
    }
    for (let l = 0; l < NL; l++) {
      for (let i = 0; i < NI; i++) for (let k = 0; k < NK; k++) {
        if (l > 0) edges.push({ a: idx(i, k, l - 1), b: idx(i, k, l), l, t: 'c' });
        if (i < NI - 1) edges.push({ a: idx(i, k, l), b: idx(i + 1, k, l), l, t: 'b' });
        if (k < NK - 1) edges.push({ a: idx(i, k, l), b: idx(i, k + 1, l), l, t: 'b' });
      }
      if (l > 0) {
        [0, NK - 1].forEach((k) => {
          for (let i = 0; i < NI - 1; i++) {
            edges.push({ a: idx(i, k, l - 1), b: idx(i + 1, k, l), l, t: 'br' });
            edges.push({ a: idx(i + 1, k, l - 1), b: idx(i, k, l), l, t: 'br' });
          }
        });
        [0, NI - 1].forEach((i) => {
          for (let k = 0; k < NK - 1; k++) {
            edges.push({ a: idx(i, k, l - 1), b: idx(i, k + 1, l), l, t: 'br' });
          }
        });
      }
    }
    return { nodes, edges };
  })();

  function drawFrame(ctx, W, H, o) {
    ctx.clearRect(0, 0, W, H);
    const al = o.alpha == null ? 1 : o.alpha;
    if (al <= 0.01) return;
    const cr = Math.cos(o.rot), sr = Math.sin(o.rot), ct = Math.cos(o.tilt), st = Math.sin(o.tilt);
    const sc = Math.min(W, H) * 0.2 * (o.zoom || 1), cam = o.cam || 7, oy = (o.oy || 0) * H;
    const P = (p) => {
      const x = p[0] * cr - p[2] * sr, z = p[0] * sr + p[2] * cr, y = p[1];
      const y2 = y * ct + z * st, z2 = -y * st + z * ct, f = cam / (cam + z2);
      return [W / 2 + x * f * sc, H / 2 + oy - y2 * f * sc, f];
    };
    const pn = MODEL.nodes.map((n) => P(n.p));
    const prog = (e) => {
      const b = o.build - (e.l - 1);
      if (e.t === 'c') return clamp(b / 0.6);
      if (e.t === 'b') return clamp((b - 0.4) / 0.6);
      return o.brace == null ? clamp((b - 0.8) / 0.2) : (b >= 1 ? clamp(o.brace) : 0);
    };
    const tips = [];
    const pass = (types, style, lw, extra) => {
      ctx.beginPath();
      MODEL.edges.forEach((e) => {
        if (types.indexOf(e.t) < 0) return;
        const t = prog(e); if (t <= 0) return;
        if (extra && !extra(e, t)) return;
        const a = pn[e.a], b = pn[e.b];
        ctx.moveTo(a[0], a[1]);
        const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
        ctx.lineTo(x, y);
        if (t < 1 && e.t !== 'br') tips.push([x, y]);
      });
      ctx.strokeStyle = style; ctx.lineWidth = lw; ctx.stroke();
    };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    pass(['br'], `rgba(140,185,255,${0.55 * al})`, 1);
    pass(['b', 'c'], `rgba(255,255,255,${0.85 * al})`, 1.6);
    if (o.inspect != null) {
      ctx.save(); ctx.shadowColor = '#5C9BFF'; ctx.shadowBlur = 12;
      pass(['b', 'c', 'br'], `rgba(92,155,255,${0.95 * al})`, 2.4, (e) => {
        const y = (MODEL.nodes[e.a].p[1] + MODEL.nodes[e.b].p[1]) / 2;
        return Math.abs((y + 1.8) / 3.6 - o.inspect) < 0.1;
      });
      ctx.restore();
    }
    // nodos
    MODEL.nodes.forEach((n, i) => {
      if (o.build < n.l - 0.35) return;
      const q = pn[i], r = 2.4 * q[2];
      const pulse = (Math.sin(o.time * 2.2 + i * 0.7) + 1) / 2;
      ctx.fillStyle = `rgba(92,155,255,${0.95 * al})`;
      ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 6.2832); ctx.fill();
      if (pulse > 0.55) {
        ctx.strokeStyle = `rgba(92,155,255,${(1 - pulse) * 1.6 * al})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(q[0], q[1], r + pulse * 5, 0, 6.2832); ctx.stroke();
      }
    });
    // puntas de dibujo
    tips.forEach((t) => {
      ctx.fillStyle = `rgba(210,230,255,${al})`;
      ctx.shadowColor = '#5C9BFF'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(t[0], t[1], 2.6, 0, 6.2832); ctx.fill();
    });
    ctx.shadowBlur = 0;
    // burbujas de ejes
    if (o.labels) {
      ctx.font = '600 11px "Chakra Petch", Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const bubble = (from, to, txt) => {
        const a = P(from), b = P(to);
        ctx.strokeStyle = `rgba(169,184,214,${0.4 * al})`; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = `rgba(92,155,255,${0.9 * al})`;
        ctx.beginPath(); ctx.arc(b[0], b[1], 9, 0, 6.2832); ctx.stroke();
        ctx.fillStyle = `rgba(210,225,255,${al})`; ctx.fillText(txt, b[0], b[1] + 0.5);
      };
      ['A', 'B', 'C', 'D'].forEach((t, i) => bubble([i - 1.5, -1.8, 1], [i - 1.5, -1.8, 2.1], t));
      ['1', '2', '3'].forEach((t, k) => bubble([-1.5, -1.8, k - 1], [-2.6, -1.8, k - 1], t));
    }
    // cotas de nivel
    if (o.cotas) {
      ctx.font = '600 10px "Chakra Petch", Arial, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      for (let l = 0; l <= 4; l++) {
        if (o.build < l - 0.1) continue;
        const q = P([1.5, l * 0.9 - 1.8, 1]);
        ctx.strokeStyle = `rgba(92,155,255,${0.5 * al})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(q[0] + 6, q[1]); ctx.lineTo(q[0] + 24, q[1]); ctx.stroke();
        ctx.fillStyle = `rgba(169,200,255,${0.9 * al})`;
        ctx.fillText('N+' + l.toFixed(2), q[0] + 28, q[1]);
      }
    }
  }

  /* ------------------------------------------------------------------
     Canvases
  ------------------------------------------------------------------ */
  function mkCanvas(sel) { const el = $(sel); return el ? { el, ctx: el.getContext('2d'), w: 0, h: 0 } : null; }
  function fit(c) {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = c.el.clientWidth, h = c.el.clientHeight;
    if (!w || !h) return false;
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (c.el.width !== W || c.el.height !== H) { c.el.width = W; c.el.height = H; }
    c.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.w = w; c.h = h;
    return true;
  }
  const field = mkCanvas('#fieldCanvas'), hframe = mkCanvas('#frameCanvas'), bcv = mkCanvas('#buildCanvas');
  const vis = { hero: true, method: false };

  /* campo de nodos */
  let nodes = [], sparks = [];
  function initField() {
    if (!field || !fit(field)) return;
    const n = field.w < 700 ? 36 : 70;
    nodes = Array.from({ length: n }, () => ({
      x: Math.random() * field.w, y: Math.random() * field.h,
      vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 14, ax: 0, ay: 0
    }));
    sparks = Array.from({ length: 8 }, () => ({
      x: Math.random() * field.w, y: Math.random() * field.h, v: 30 + Math.random() * 50, len: 40 + Math.random() * 60
    }));
  }
  function drawField(dt) {
    const c = field; if (!c || !nodes.length) return;
    const ctx = c.ctx, W = c.w, H = c.h;
    ctx.clearRect(0, 0, W, H);
    const r = c.el.getBoundingClientRect(), px = ptr.x - r.left, py = ptr.y - r.top;
    nodes.forEach((n) => {
      const dx = n.x - px, dy = n.y - py, d = Math.hypot(dx, dy);
      if (d < 90 && d > 0.1) { const f = (1 - d / 90) * 220; n.ax += dx / d * f * dt; n.ay += dy / d * f * dt; }
      n.x += (n.vx + n.ax) * dt; n.y += (n.vy + n.ay) * dt;
      n.ax *= 0.93; n.ay *= 0.93;
      if (n.x < -10) n.x = W + 10; else if (n.x > W + 10) n.x = -10;
      if (n.y < -10) n.y = H + 10; else if (n.y > H + 10) n.y = -10;
    });
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 120) { ctx.strokeStyle = `rgba(92,155,255,${(1 - d / 120) * 0.32})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
    }
    ctx.fillStyle = 'rgba(92,155,255,.55)';
    nodes.forEach((n) => { ctx.beginPath(); ctx.arc(n.x, n.y, 1.6, 0, 6.2832); ctx.fill(); });
    sparks.forEach((s) => {
      s.y -= s.v * dt;
      if (s.y + s.len < 0) { s.y = H + 10; s.x = Math.random() * W; }
      const g = ctx.createLinearGradient(0, s.y, 0, s.y + s.len);
      g.addColorStop(0, 'rgba(150,200,255,.9)'); g.addColorStop(1, 'rgba(92,155,255,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x, s.y + s.len); ctx.stroke();
    });
  }

  /* estructura del hero: ciclo de ~14 s */
  const ease = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  function drawHero(T) {
    const c = hframe; if (!c || !fit(c)) return;
    const cy = RM ? 7 : T % 14;
    const build = RM ? 4 : (cy < 6 ? ease(cy / 6) * 4 : 4);
    const alpha = RM ? 1 : (cy > 11.5 ? clamp(1 - (cy - 11.5) / 2) : clamp(cy / 0.5));
    ptr.sx += (ptr.nx - ptr.sx) * 0.05; ptr.sy += (ptr.ny - ptr.sy) * 0.05;
    drawFrame(c.ctx, c.w, c.h, {
      rot: 0.6 + T * 0.14 + ptr.sx * 0.4, tilt: 0.38 + ptr.sy * 0.06, zoom: 1.12 + Math.sin(T * 0.8) * 0.015,
      build, alpha, time: T, labels: true, cam: 7
    });
  }

  /* estructura del método (atada al scroll) */
  let mp = 0;
  function drawBuild(T) {
    const c = bcv; if (!c || !fit(c)) return;
    const p = mp;
    drawFrame(c.ctx, c.w, c.h, {
      rot: 0.55 + p * Math.PI * 1.2, tilt: 0.62, zoom: c.w > 600 ? 1.15 : 1.0, cam: 30, oy: 0.02,
      build: clamp(p / 0.7) * 4, brace: clamp((p - 0.7) / 0.2),
      inspect: p > 0.9 ? clamp((p - 0.9) / 0.1) * 1.2 - 0.1 : null,
      time: T, labels: true, cotas: true
    });
  }

  if ('IntersectionObserver' in window) {
    const hero = $('#inicio'), met = $('#metodo');
    const vio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.target === hero) vis.hero = e.isIntersecting;
      if (e.target === met) vis.method = e.isIntersecting;
    }), { rootMargin: '80px' });
    if (hero) vio.observe(hero); if (met) vio.observe(met);
  }

  /* ------------------------------------------------------------------
     Bucle principal
  ------------------------------------------------------------------ */
  let last = performance.now(), T = 0, lastY = scrollY, mqT = 1, mqR = 1, mqAnims = null;
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (document.hidden) return;
    T += dt;
    if (!RM) {
      if (vis.hero) { drawField(dt); drawHero(T); }
      if (vis.method) drawBuild(T);
      // marquesinas reaccionan a la velocidad del scroll
      mqT += (1 - mqT) * 0.05; mqR += (mqT - mqR) * 0.08;
      if (!mqAnims) mqAnims = $$('.mq__t').map((el) => (el.getAnimations ? el.getAnimations()[0] : null)).filter(Boolean);
      if (Math.abs(mqR - 1) > 0.01 || mqAnims._moved) { mqAnims.forEach((a) => { a.playbackRate = mqR; }); mqAnims._moved = Math.abs(mqR - 1) > 0.01; }
    }
  }
  requestAnimationFrame(loop);

  /* ------------------------------------------------------------------
     Motor de scroll
  ------------------------------------------------------------------ */
  const scrubs = $$('[data-scrub]').map((el) => ({ el, type: el.dataset.scrub, p: 0 }));
  const S = {}; scrubs.forEach((s) => { S[s.el.id] = s; });
  const navLinks = $$('.hdr__nav a');
  const navSecs = ['servicios', 'metodo', 'compromisos', 'ubicacion', 'faq'].map((id) => ({ id, el: $('#' + id) }));
  const hdr = $('#hdr'), prog = $('#prog'), totop = $('#totop');
  const hs = $('#hs'), track = $('#track'), panels = $$('.panel');
  const segs = $$('#hsSegs i'), hsNow = $('#hsNow');
  const expandMedia = $('.expand__media'), exImg = $('.expand__media img');
  const exH = $('.ex__h'), exEb = $('.ex__eb'), exMore = $('.ex__more');
  const steps = $$('.step'), phNow = $('#phNow'), mCta = $('.method__cta');
  const compBig = $('#compBig'), footBig = $('#footBig');
  let shift = 0, lastStep = -1, lastPanel = -1;

  function measure() { if (track) shift = Math.max(0, track.scrollWidth - innerWidth); }

  function update() {
    ticking = false;
    const y = scrollY, vh = innerHeight, vw = innerWidth, dk = vw >= 1024;
    const docH = document.documentElement.scrollHeight;

    prog.style.transform = `scaleX(${clamp(y / Math.max(1, docH - vh))})`;
    hdr.classList.toggle('is-solid', y > 80);
    if (totop) totop.style.setProperty('--tp', clamp(y / Math.max(1, docH - vh)).toFixed(3));
    mqT = 1 + Math.min(Math.abs(y - lastY) * 0.12, 5); lastY = y;

    // scrub genérico
    scrubs.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      let p;
      if (s.type === 'sticky') p = -r.top / Math.max(1, r.height - vh);
      else if (s.type === 'hero') p = -r.top / Math.max(1, r.height);
      else p = (vh - r.top) / (vh + r.height);
      s.p = clamp(p);
      s.el.style.setProperty('--p', s.p.toFixed(4));
    });

    // manifiesto
    const mani = S.nosotros;
    if (mani && maniWords.length) {
      const lit = RM ? maniWords.length : Math.round(clamp((mani.p - 0.06) / 0.78) * maniWords.length);
      maniWords.forEach((w, i) => w.classList.toggle('on', i < lit));
    }

    // especialidades
    if (hs && panels.length) {
      if (dk) {
        const r = hs.getBoundingClientRect();
        const p = clamp(-r.top / Math.max(1, r.height - vh));
        track.style.transform = `translate3d(${(-p * shift).toFixed(1)}px,0,0)`;
        let best = 0, bestD = 9;
        panels.forEach((pn, i) => {
          const b = pn.getBoundingClientRect();
          const off = ((b.left + b.width / 2) - vw / 2) / vw;
          pn.style.setProperty('--off', off.toFixed(3));
          pn.style.setProperty('--abs', Math.min(1, Math.abs(off) * 1.6).toFixed(3));
          if (Math.abs(off) < bestD) { bestD = Math.abs(off); best = i; }
        });
        if (best !== lastPanel) {
          panels.forEach((pn, i) => pn.classList.toggle('is-active', i === best));
          if (hsNow) hsNow.textContent = String(best + 1).padStart(2, '0');
          lastPanel = best;
        }
        segs.forEach((sg, i) => sg.style.setProperty('--f', clamp(p * panels.length - i).toFixed(3)));
      } else {
        track.style.transform = '';
        lastPanel = -1;
        panels.forEach((pn, i) => {
          const b = pn.getBoundingClientRect();
          pn.classList.toggle('is-active', b.top < vh * 0.65 && b.bottom > vh * 0.25);
          const nx = panels[i + 1];
          let cov = 0;
          if (nx) {
            const stickyTop = 84 + (i + 1) * 14;
            cov = clamp((vh * 0.85 - nx.getBoundingClientRect().top) / (vh * 0.85 - stickyTop));
          }
          pn.style.setProperty('--cov', cov.toFixed(3));
        });
      }
    }

    // imagen que se abre
    const ex = S.industria;
    if (ex && expandMedia) {
      const k = RM ? 1 : clamp(ex.p / 0.7);
      const e = 1 - Math.pow(1 - k, 3);
      const iy = (dk ? 22 : 14) * (1 - e), ix = (dk ? 24 : 6) * (1 - e), rr = 28 * (1 - e);
      expandMedia.style.setProperty('--iy', iy.toFixed(2) + '%');
      expandMedia.style.setProperty('--ix', ix.toFixed(2) + '%');
      expandMedia.style.setProperty('--r', rr.toFixed(1) + 'px');
      expandMedia.style.setProperty('--sc', (1.25 - 0.25 * e).toFixed(3));
      const on1 = RM || ex.p > 0.5, on2 = RM || ex.p > 0.75;
      exH && exH.classList.toggle('on', on1); exEb && exEb.classList.toggle('on', on1);
      exMore && exMore.classList.toggle('on', on2);
    }

    // método
    const me = S.metodo;
    if (me) {
      mp = RM ? 1 : me.p;
      const idx = Math.min(3, Math.floor(mp * 4));
      if (idx !== lastStep) {
        steps.forEach((s, i) => s.classList.toggle('on', i === idx));
        if (phNow) phNow.textContent = String(idx + 1).padStart(2, '0');
        lastStep = idx;
      }
      if (mCta) mCta.classList.toggle('on', mp > 0.92);
      if (RM || !vis.method) { if (RM) drawBuild(0); }
    }

    // textos que se rellenan
    const fill = (el) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const f = RM ? 1 : clamp((vh * 0.92 - r.top) / (vh * 0.55 + r.height * 0.3));
      el.style.setProperty('--f', (f * 100).toFixed(1) + '%');
    };
    fill(compBig); fill(footBig);

    // navegación activa
    navLinks.forEach((a) => a.classList.remove('is-active'));
    navSecs.forEach((s) => {
      if (!s.el) return;
      const r = s.el.getBoundingClientRect();
      if (r.top < vh * 0.4 && r.bottom > vh * 0.4) navLinks.forEach((a) => { if (a.getAttribute('href') === '#' + s.id) a.classList.add('is-active'); });
    });

    geoReveal();
    if (Math.abs(mqT - 1) > 0.01) req();
  }
  let ticking = false;
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { measure(); initField(); req(); });
  addEventListener('load', () => { measure(); initField(); req(); });
  document.addEventListener('visibilitychange', () => { last = performance.now(); });
  measure(); initField(); update();
  if (RM) { drawHero(0); drawBuild(0); setTimeout(() => { drawHero(0); drawBuild(0); }, 800); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); req(); });

  /* ------------------------------------------------------------------
     Menú móvil
  ------------------------------------------------------------------ */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.setAttribute('aria-hidden', !open);
  }
  if (burger && menu) {
    burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
    addEventListener('resize', () => { if (innerWidth >= 1024) setMenu(false); });
  }

  /* ------------------------------------------------------------------
     Tarjetas con inclinación 3D, cartel
  ------------------------------------------------------------------ */
  $$('.card3d').forEach((c) => {
    const inn = $('.card3d__in', c);
    if (!FINE) { c.classList.add('floaty'); return; }
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      inn.style.setProperty('--ry', ((px - 0.5) * 16).toFixed(2) + 'deg');
      inn.style.setProperty('--rx', ((0.5 - py) * 16).toFixed(2) + 'deg');
      inn.style.setProperty('--sx', (px * 100).toFixed(1) + '%');
      inn.style.setProperty('--sy', (py * 100).toFixed(1) + '%');
      inn.style.setProperty('--so', 1);
    });
    c.addEventListener('pointerleave', () => {
      ['--ry', '--rx'].forEach((v) => inn.style.setProperty(v, '0deg'));
      inn.style.setProperty('--so', 0);
    });
  });
  const pw = $('#posterWrap'), poster = $('#poster');
  if (pw && poster && FINE) {
    pw.addEventListener('pointermove', (e) => {
      const r = pw.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      poster.style.setProperty('--ry', (px * 10).toFixed(2) + 'deg');
      poster.style.setProperty('--rx', (-py * 8).toFixed(2) + 'deg');
    });
    pw.addEventListener('pointerleave', () => { poster.style.removeProperty('--ry'); poster.style.removeProperty('--rx'); });
  }

  /* ------------------------------------------------------------------
     FAQ con altura animada
  ------------------------------------------------------------------ */
  $$('.qa').forEach((d) => {
    if (d.open) d.classList.add('is-open');
    const sm = $('summary', d);
    sm.addEventListener('click', (e) => {
      e.preventDefault();
      if (d.open && d.classList.contains('is-open')) {
        d.classList.remove('is-open');
        setTimeout(() => { if (!d.classList.contains('is-open')) d.open = false; }, 460);
      } else {
        d.open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-open')));
      }
    });
  });

  /* ------------------------------------------------------------------
     Copiar dirección
  ------------------------------------------------------------------ */
  const copyBtn = $('#copyAddr');
  if (copyBtn) copyBtn.addEventListener('click', async () => {
    const txt = 'Bernardo Soto 10, Colonia Loma Bonita, Primera Sección, C.P. 42980, Atotonilco de Tula, Hidalgo';
    try { await navigator.clipboard.writeText(txt); }
    catch (_) { const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (__) { /* sin portapapeles */ } t.remove(); }
    const old = copyBtn.textContent;
    copyBtn.textContent = '¡Dirección copiada!';
    const live = $('#copyLive'); if (live) live.textContent = 'Dirección copiada al portapapeles';
    setTimeout(() => { copyBtn.textContent = old; }, 2200);
  });

  /* ------------------------------------------------------------------
     Formulario → WhatsApp
  ------------------------------------------------------------------ */
  const form = $('#form');
  if (form) {
    const rules = [
      ['f-nombre', 'e-nombre', (v) => v.trim().length >= 2, 'Escribe tu nombre.'],
      ['f-serv', 'e-serv', (v) => v !== '', 'Elige una especialidad.'],
      ['f-msg', 'e-msg', (v) => v.trim().length >= 8, 'Cuéntanos brevemente tu proyecto.']
    ];
    const check = ([id, eid, ok, msg]) => {
      const el = document.getElementById(id), er = document.getElementById(eid);
      const good = ok(el.value);
      er.textContent = good ? '' : msg;
      el.closest('.field').classList.toggle('is-bad', !good);
      el.setAttribute('aria-invalid', !good);
      return good;
    };
    rules.forEach((r) => document.getElementById(r[0]).addEventListener('input', () => { if (document.getElementById(r[0]).closest('.field').classList.contains('is-bad')) check(r); }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!WHATSAPP) return;
      const results = rules.map(check);
      if (results.indexOf(false) >= 0) { const bad = form.querySelector('.is-bad input, .is-bad select, .is-bad textarea'); if (bad) bad.focus(); return; }
      const nombre = $('#f-nombre').value.trim(), emp = $('#f-empresa').value.trim();
      const serv = $('#f-serv').value, msg = $('#f-msg').value.trim();
      const texto = `Hola, soy ${nombre}${emp ? ' de ' + emp : ''}. Me interesa: ${serv}. Mi proyecto: ${msg}. Los contacto desde la página de Grupo Reyes SE.`;
      window.open(waURL(texto), '_blank', 'noopener');
    });
  }

  /* ------------------------------------------------------------------
     Volver arriba
  ------------------------------------------------------------------ */
  if (totop) totop.addEventListener('click', () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));
})();
