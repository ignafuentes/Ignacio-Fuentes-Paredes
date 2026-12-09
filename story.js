{
  // ── Reading progress bar ──────────────────────────────────
  const bar = document.querySelector(".progress i");
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ── Header turns dark over dark sections ──────────────────
  const head = document.querySelector(".bar");
  const darkOn = new Set();
  const darkObs = new IntersectionObserver(entries => {
    entries.forEach(en => en.isIntersecting ? darkOn.add(en.target) : darkOn.delete(en.target));
    head.classList.toggle("on-dark", darkOn.size > 0);
  }, { rootMargin: "0px 0px -92% 0px" });
  document.querySelectorAll(".story, .dark, .funnel-band").forEach(el => darkObs.observe(el));

  // ── "How I work": scroll-driven particle story ────────────
  // Each dot is a customer. Six scenes; the scroll position morphs one into the next.
  const sec = document.getElementById("story");
  const cv = sec && sec.querySelector("canvas");
  const ctx = cv && cv.getContext && cv.getContext("2d");
  if (sec && ctx) {
    sec.classList.add("live");
    const pin = sec.querySelector(".story-pin");
    const track = sec.querySelector(".story-track");
    const steps = [...sec.querySelectorAll(".st")];
    const rail = [...sec.querySelectorAll(".rail button")];
    const S = steps.length;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const rng = seed => () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const C = {
      mute: [118, 128, 196], dim: [52, 60, 112],
      cob: [104, 120, 255], pink: [255, 190, 214], lime: [200, 245, 96], white: [238, 240, 255]
    };
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

    const TXT = {
      en: { groups: ["Funds", "Brokerage", "Deposits"], persona: "Buyer persona per group", mail: "Email + banner designed in Figma",
            landing: "Landing page", signups: "Sign-ups", report: "Leadership report", growth: "Growth", note: "Illustrative simulation, not real data" },
      es: { groups: ["Fondos", "Bróker", "Depósitos"], persona: "Buyer persona por grupo", mail: "Email + banner diseñados en Figma",
            landing: "Landing page", signups: "Registros", report: "Reporte para dirección", growth: "Crecimiento", note: "Simulación ilustrativa, sin datos reales" }
    };

    let W = 0, H = 0, dpr = 1, N = 0, mobile = false;
    let parts = [], L = [], box = null;

    const initParts = n => {
      const r = rng(11);
      parts = Array.from({ length: n }, () => {
        const u = r();
        const g = u < 0.4 ? 0 : u < 0.73 ? 1 : 2;
        return { g, conv: g === 0 && r() < 0.36, d: r(), s: 0.75 + r() * 0.7, ph: r() * 6.283 };
      });
    };

    // Vogel (sunflower) spiral: even packing inside a circle
    const vogel = (k, n, cx, cy, R) => {
      const rr = R * Math.sqrt((k + 0.5) / n), th = k * 2.39996;
      return [cx + rr * Math.cos(th), cy + rr * Math.sin(th)];
    };

    const layout = () => {
      const r = rng(29);
      mobile = W < 760;
      const gx = mobile ? W * 0.06 : W * 0.43;
      const gy = mobile ? Math.max(H * 0.12, 140) : H * 0.14;
      const gw = mobile ? W * 0.88 : W * 0.52;
      const gh = mobile ? Math.max(160, H - 330 - gy) : H * 0.7;
      box = { gx, gy, gw, gh };
      const n = parts.length;
      L = Array.from({ length: S }, () => ({ x: new Float32Array(n), y: new Float32Array(n), a: new Float32Array(n), z: new Float32Array(n), c: new Array(n) }));
      const set = (s, i, x, y, c, a, z = 1) => { L[s].x[i] = x; L[s].y[i] = y; L[s].c[i] = c; L[s].a[i] = a; L[s].z[i] = z; };
      const gcol = [C.cob, C.pink, C.lime];
      const byG = [[], [], []];
      parts.forEach((p, i) => byG[p.g].push(i));
      const seg = byG[0];
      const conv = seg.filter(i => parts[i].conv);
      const rest = seg.filter(i => !parts[i].conv);

      // 0 · Visibility: the audience scattered over the whole screen
      parts.forEach((p, i) => set(0, i, r() * W, r() * H, C.mute, 0.55, 0.9));

      // 1 · Segmentation: three clusters by product
      const nmax = Math.max(...byG.map(a => a.length));
      const Rmax = Math.min(gw * 0.15, gh * 0.3);
      const cy1 = gy + gh * 0.46;
      box.cl = byG.map((arr, g) => {
        const cx = gx + gw * (g * 2 + 1) / 6, R = Rmax * Math.sqrt(arr.length / nmax);
        arr.forEach((i, k) => { const [x, y] = vogel(k, arr.length, cx, cy1, R); set(1, i, x, y, gcol[g], 0.95); });
        return { cx, cy: cy1, R };
      });

      // 2 · Campaign: the chosen segment draws an email with a banner; the rest fades back
      const ew = Math.min(gw * 0.78, gh * 1.15), eh = ew * 0.62;
      const ex = gx + (gw - ew) / 2, ey = gy + (gh - eh) / 2 + gh * 0.04;
      box.env = { ex, ey, ew, eh };
      const path = [[ex, ey], [ex + ew, ey], [ex + ew, ey + eh], [ex, ey + eh], [ex, ey], [ex + ew / 2, ey + eh * 0.5], [ex + ew, ey]];
      const lens = []; let tot = 0;
      for (let k = 1; k < path.length; k++) { const l = Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]); lens.push(l); tot += l; }
      const along = dist => {
        for (let k = 0; k < lens.length; k++) {
          if (dist <= lens[k]) { const t = dist / lens[k]; return [path[k][0] + (path[k + 1][0] - path[k][0]) * t, path[k][1] + (path[k + 1][1] - path[k][1]) * t]; }
          dist -= lens[k];
        }
        return path[path.length - 1];
      };
      const nOut = Math.round(seg.length * 0.66);
      const bx = ex + ew * 0.2, by = ey + eh * 0.64, bw = ew * 0.6, bh = eh * 0.2;
      const nIn = seg.length - nOut, cols = Math.max(1, Math.round(Math.sqrt(nIn * bw / bh)));
      seg.forEach((i, k) => {
        if (k < nOut) { const [x, y] = along((k / nOut) * tot); set(2, i, x + (r() - 0.5) * 2, y + (r() - 0.5) * 2, C.cob, 1, 1.05); }
        else { const q = k - nOut, rows = Math.ceil(nIn / cols); set(2, i, bx + ((q % cols) + 0.5) * bw / cols, by + (Math.floor(q / cols) + 0.5) * bh / rows, C.pink, 1); }
      });
      [...byG[1], ...byG[2]].forEach(i => set(2, i, L[1].x[i], L[1].y[i], C.dim, 0.22, 0.8));

      // 3 · Landing and conversion: the segment falls through a funnel, sign-ups exit in lime
      const ft = gy + gh * 0.04, fb = gy + gh * 0.58, fcx = gx + gw / 2, tw = gw * 0.82, bw2 = gw * 0.14;
      box.fun = { ft, fb, fcx, tw, bw2 };
      rest.forEach(i => {
        const y = ft + r() * (fb - ft), hw = (tw / 2) + ((bw2 / 2) - (tw / 2)) * ((y - ft) / (fb - ft));
        set(3, i, fcx + (r() * 2 - 1) * hw * 0.9, y, C.cob, 0.8);
      });
      const Rc = Math.min(gh * 0.17, gw * 0.2) * Math.sqrt(conv.length / Math.max(1, nmax * 0.36));
      box.sign = { x: fcx, y: gy + gh * 0.82, R: Rc };
      conv.forEach((i, k) => { const [x, y] = vogel(k, conv.length, fcx, gy + gh * 0.82, Rc); set(3, i, x, y, C.lime, 1, 1.3); });
      [...byG[1], ...byG[2]].forEach(i => set(3, i, L[1].x[i] * 0.2 + r() * W * 0.8, r() * H, C.dim, 0.1, 0.7));

      // 4 · Measurement: every dot stacks into a rising bar chart (sign-ups on top)
      const fr = [0.3, 0.4, 0.52, 0.64, 0.8, 1], sum = fr.reduce((a, b) => a + b, 0);
      const order = parts.map((_, i) => i).filter(i => !parts[i].conv).concat(conv);
      const slot = gw / 6, bW = slot * 0.64, base = gy + gh * 0.96;
      const counts = fr.map(f => Math.round(n * f / sum));
      counts[5] = n - counts.slice(0, 5).reduce((a, b) => a + b, 0);
      const sp = Math.sqrt((bW * gh * 0.86) / counts[5]);
      const bc = Math.max(1, Math.floor(bW / sp));
      box.bars = { slot, bW, base, sp, bc, counts };
      let o = 0;
      counts.forEach((c, b) => {
        const col = mix(C.cob, C.lime, b / 5);
        for (let k = 0; k < c; k++, o++) {
          const i = order[o];
          set(4, i, gx + b * slot + (slot - bW) / 2 + ((k % bc) + 0.5) * bW / bc, base - (Math.floor(k / bc) + 0.5) * sp, parts[i].conv ? C.lime : col, 0.95);
        }
      });

      // 5 · Growth: everything becomes one rising curve, widening as it grows
      parts.forEach((p, i) => {
        const t = Math.pow(r(), 0.85);
        const yv = 0.9 - 0.8 * (0.45 * t + 0.55 * t * t * t);
        const spread = (r() - 0.5) * gh * 0.09 * (0.25 + t);
        const col = t < 0.5 ? mix(C.cob, C.pink, t * 2) : mix(C.pink, C.lime, (t - 0.5) * 2);
        set(5, i, gx + t * gw + (r() - 0.5) * 6, gy + gh * yv + spread, col, 0.95, 0.9 + t * 0.5);
      });
    };

    const resize = () => {
      const rect = pin.getBoundingClientRect();
      W = rect.width; H = rect.height; dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const want = W < 760 ? 460 : 900;
      if (want !== N) { N = want; initParts(N); }
      layout();
      draw(true);
    };

    const progress = () => {
      const top = track.getBoundingClientRect().top;
      const span = track.offsetHeight - pin.offsetHeight;
      return clamp(-top / Math.max(1, span), 0, 1) * (S - 1);
    };

    let shown = 0, last = -1, active = -1;
    const label = (txt, x, y, a, opt = {}) => {
      if (a <= 0.01) return;
      ctx.globalAlpha = a;
      ctx.fillStyle = opt.color || "#eef0ff";
      ctx.font = `${opt.w || 600} ${opt.size || (mobile ? 13 : 15)}px Inter, system-ui, sans-serif`;
      ctx.textAlign = opt.align || "center";
      ctx.fillText(txt, x, y);
    };

    const draw = force => {
      const target = progress();
      shown = reduce ? target : shown + (target - shown) * 0.14;
      if (Math.abs(target - shown) < 0.0005) shown = target;
      const now = performance.now() / 1000;
      const w0 = clamp(1 - shown * 1.4, 0, 1);
      if (!force && shown === last && (reduce || w0 === 0)) return;
      last = shown;

      const k = Math.min(S - 2, Math.floor(shown)), f = shown - k;
      const A = L[k], B = L[k + 1];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const lang = document.documentElement.lang === "es" ? "es" : "en";
      const T = TXT[lang];
      const wS = s => clamp(1 - Math.abs(shown - s) * 2.4, 0, 1);

      // guides drawn under the dots
      const fu = box.fun, w3 = wS(3);
      if (w3 > 0) {
        ctx.globalAlpha = w3 * 0.5; ctx.strokeStyle = "#5b6cff"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(fu.fcx - fu.tw / 2, fu.ft); ctx.lineTo(fu.fcx - fu.bw2 / 2, fu.fb); ctx.lineTo(fu.fcx - fu.bw2 / 2, fu.fb + 14);
        ctx.moveTo(fu.fcx + fu.tw / 2, fu.ft); ctx.lineTo(fu.fcx + fu.bw2 / 2, fu.fb); ctx.lineTo(fu.fcx + fu.bw2 / 2, fu.fb + 14); ctx.stroke();
      }
      const bb = box.bars, w4 = wS(4);
      if (w4 > 0) {
        ctx.globalAlpha = w4 * 0.6; ctx.strokeStyle = "#3a4280"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(box.gx, bb.base + 6); ctx.lineTo(box.gx + box.gw, bb.base + 6); ctx.stroke();
      }

      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const t = ease(clamp((f - 0.1 - p.d * 0.3) / 0.5, 0, 1));
        let x = A.x[i] + (B.x[i] - A.x[i]) * t;
        let y = A.y[i] + (B.y[i] - A.y[i]) * t;
        if (!reduce) {
          const dw = 7 * w0 + 1.2;
          x += Math.sin(now * 0.7 + p.ph) * dw; y += Math.cos(now * 0.55 + p.ph * 1.3) * dw;
        }
        const ca = A.c[i], cb = B.c[i];
        const a = A.a[i] + (B.a[i] - A.a[i]) * t;
        const z = (A.z[i] + (B.z[i] - A.z[i]) * t) * p.s * (mobile ? 1.7 : 2.1);
        ctx.globalAlpha = a;
        ctx.fillStyle = `rgb(${ca[0] + (cb[0] - ca[0]) * t | 0},${ca[1] + (cb[1] - ca[1]) * t | 0},${ca[2] + (cb[2] - ca[2]) * t | 0})`;
        ctx.beginPath(); ctx.arc(x, y, z, 0, 6.283); ctx.fill();
      }

      // labels for each scene
      const w1 = wS(1);
      box.cl.forEach((c, g) => label(T.groups[g], c.cx, c.cy + box.cl[0].R + 30, w1, { size: mobile ? 13 : 16 }));
      label(T.persona, box.gx + box.gw / 2, box.gy + box.gh * 0.08, w1, { color: "#a9afd6", w: 500 });
      const e = box.env, w2 = wS(2);
      label(T.mail, e.ex + e.ew / 2, e.ey - 18, w2, { size: mobile ? 13 : 16 });
      label(T.landing, fu.fcx, fu.ft - 14, w3, { size: mobile ? 13 : 16 });
      const sg = box.sign;
      label(T.signups, sg.x + sg.R + 14, sg.y + 5, w3, { align: "left", color: "#c8f560", size: mobile ? 13 : 16 });
      label(T.report, box.gx, box.gy - 6, w4, { align: "left", size: mobile ? 13 : 16 });
      label(T.growth, box.gx + box.gw, box.gy + box.gh * 0.02, wS(5), { align: "right", color: "#c8f560", size: mobile ? 15 : 20, w: 700 });
      if (mobile) label(T.note, W / 2, H - 3, 0.6, { color: "#7b82b5", w: 400, size: 11 });
      else label(T.note, W - 16, H - 14, 0.55, { align: "right", color: "#7b82b5", w: 400, size: 12 });
      ctx.globalAlpha = 1;

      const now2 = Math.round(shown);
      if (now2 !== active) {
        active = now2;
        steps.forEach((s, j) => { s.classList.toggle("on", j === active); s.setAttribute("aria-hidden", String(j !== active)); s.inert = j !== active; });
        rail.forEach((b, j) => { b.classList.toggle("on", j === active); b.classList.toggle("done", j < active); if (j === active) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
      }
    };

    let raf = 0, visible = false;
    const loop = () => { draw(false); raf = visible ? requestAnimationFrame(loop) : 0; };
    const visObs = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    visObs.observe(track);

    rail.forEach((b, j) => b.addEventListener("click", () => {
      const top = track.getBoundingClientRect().top + scrollY;
      const span = track.offsetHeight - pin.offsetHeight;
      scrollTo({ top: top + span * (j / (S - 1)) + 2, behavior: reduce ? "auto" : "smooth" });
    }));

    const ro = new ResizeObserver(resize);
    ro.observe(pin);
    const langObs = new MutationObserver(() => draw(true));
    langObs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
}
