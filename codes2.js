// Cheat Codes, part 2: a reusable illustration kit + 75 more topics (100 total)
(() => {
  const CH = window.CHEAT;
  const C = { or: "#FF7A3D", ink: "#F2F0EA", dim: "#9A9AA3", red: "#D34843", good: "#7BD389", blue: "#5B9BFF", yel: "#FFD166", grid: "#2A2D36", dark: "#2E3037", pur: "#C08BFF", teal: "#5BD6D6" };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gaussR = r => () => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const svg = (inner, label) => `<svg class="ill" viewBox="0 0 600 300" role="img" aria-label="${label}">${inner}</svg>`;
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const T = (x, y, s, c = C.dim, a = "start", sz = 14, w = 400) => `<text x="${x}" y="${y}" fill="${c}" font-size="${sz}" font-weight="${w}" text-anchor="${a}" font-family="JetBrains Mono, monospace">${esc(s)}</text>`;
  const P = pts => "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L");
  const L = (pts, c, w = 3, extra = "") => `<path class="draw" d="${P(pts)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const HL = (y, c = C.grid, dash = "5 6") => `<line x1="40" x2="570" y1="${y}" y2="${y}" stroke="${c}" stroke-dasharray="${dash}"/>`;
  const map = (vals, x0 = 50, x1 = 560, y0 = 250, y1 = 50, lo = null, hi = null) => { const a = lo ?? Math.min(...vals), b = hi ?? Math.max(...vals); return vals.map((v, i) => [x0 + i / (vals.length - 1) * (x1 - x0), y0 - (v - a) / (b - a || 1) * (y0 - y1)]); };
  const walk = (seed, n, mu = 0, sd = 1) => { const g = gaussR(rng(seed)); let x = 0; return Array.from({ length: n }, (_, i) => i ? (x += mu + sd * g()) : 0); };
  const ou = (seed, n, th = .15, sd = 1) => { const g = gaussR(rng(seed)); let x = 0; return Array.from({ length: n }, (_, i) => i ? (x += -th * x + sd * g()) : 0); };
  const title = t => t ? T(50, 36, t, C.dim) : "";
  const foot = t => t ? T(560, 288, t, C.dim, "end", 12) : "";

  const GEN = {
    // vertical bars, negatives allowed. {v, l, c (string|array), fmt, title, foot}
    bars: o => {
      const v = o.v, n = v.length, hi = Math.max(0, ...v), lo = Math.min(0, ...v), top = 62, bot = lo < 0 ? 224 : 246, z = top + (hi / (hi - lo || 1)) * (bot - top), k = (bot - top) / (hi - lo || 1);
      const bw = Math.min(90, 440 / n), gap = (500 - bw * n) / (n + 1), f = o.fmt || (x => x);
      let s = HL(z, C.dim, "0");
      v.forEach((x, i) => {
        const c = Array.isArray(o.c) ? o.c[i] : (o.c || (x < 0 ? C.red : C.or)), xL = 55 + gap + i * (bw + gap), h = Math.abs(x) * k;
        s += `<rect class="grow" style="animation-delay:${i * .07}s;transform-origin:${x < 0 ? "top" : "bottom"}" x="${xL}" y="${x < 0 ? z : z - h}" width="${bw}" height="${Math.max(1.5, h)}" rx="3" fill="${c}"/>`;
        s += T(xL + bw / 2, x < 0 ? z + h + 17 : z - h - 8, f(x), c === C.dark ? C.dim : c, "middle", 14, 700);
        s += T(xL + bw / 2, lo < 0 ? 284 : 272, o.l[i], C.dim, "middle", n > 6 ? 11 : 13);
      });
      return svg(title(o.title) + s + foot(o.foot), o.title || "bar chart");
    },
    // two big numbers side by side
    versus: o => svg(title(o.title) + [o.a, o.b].map(([big, lab, c], i) => `<rect x="${60 + i * 250}" y="70" width="230" height="160" rx="14" fill="#1A1C22" stroke="${c || C.or}" stroke-width="2"/>` + T(175 + i * 250, 160, big, c || C.or, "middle", 40, 800) + T(175 + i * 250, 200, lab, C.dim, "middle", 13)).join("") + (o.mid ? T(300, 160, o.mid, C.ink, "middle", 22, 700) : "") + foot(o.foot), o.title || "comparison"),
    // boxes with arrows; loop draws a return arrow
    flow: o => {
      const n = o.steps.length, w = Math.min(150, 520 / n - 16), gap = (520 - w * n) / (n - 1 || 1);
      let s = "";
      o.steps.forEach((t, i) => {
        const x = 40 + i * (w + gap), c = (o.c && o.c[i]) || (i === n - 1 ? C.or : C.ink), words = t.split(" "), lines = []; let cur = "";
        words.forEach(wd => { if ((cur + " " + wd).trim().length > Math.floor(w / 9.2)) { lines.push(cur.trim()); cur = wd; } else cur += " " + wd; }); lines.push(cur.trim());
        s += `<rect class="grow" style="animation-delay:${i * .12}s" x="${x}" y="105" width="${w}" height="90" rx="12" fill="#1A1C22" stroke="${c}" stroke-width="2"/>`;
        lines.forEach((ln, j) => s += T(x + w / 2, 150 - (lines.length - 1) * 9 + j * 18, ln, c, "middle", 14, 600));
        if (i < n - 1) s += `<path d="M${x + w + 4} 150 L${x + w + gap - 6} 150" stroke="${C.dim}" stroke-width="2"/><path d="M${x + w + gap - 12} 144 L${x + w + gap - 5} 150 L${x + w + gap - 12} 156" fill="none" stroke="${C.dim}" stroke-width="2"/>`;
      });
      if (o.loop) s += `<path d="M${40 + (n - 1) * (w + gap) + w / 2} 200 Q ${300} 268 ${40 + w / 2} 200" fill="none" stroke="${C.red}" stroke-width="2" stroke-dasharray="6 5"/>` + T(300, 262, o.loop, C.red, "middle", 13);
      return svg(title(o.title) + s + foot(o.foot), o.title || "flow");
    },
    // grid of dots, coloured groups first
    dots: o => {
      const n = o.n, cols = o.cols || (n > 400 ? 50 : n > 100 ? 25 : 20), rows = Math.ceil(n / cols), cw = 500 / cols, ch = Math.min(cw, 170 / rows), r = Math.max(1.6, Math.min(cw, ch) * .36);
      const colour = Array(n).fill(C.dark), r0 = rng(o.seed || 3);
      let idx = Array.from({ length: n }, (_, i) => i); if (o.scatter) idx.sort(() => r0() - .5);
      let p = 0; o.groups.forEach(([k, c]) => { for (let j = 0; j < k; j++) colour[idx[p++]] = c; });
      let s = ""; for (let i = 0; i < n; i++) s += `<circle cx="${50 + (i % cols) * cw + cw / 2}" cy="${60 + Math.floor(i / cols) * ch + ch / 2}" r="${r}" fill="${colour[i]}"/>`;
      const legend = o.groups.map(([k, c, lab], i) => T(50 + i * 250, 268, `■ ${lab}`, c, "start", 13)).join("");
      return svg(title(o.title) + s + legend + foot(o.foot), o.title || "dot grid");
    },
    // row of squares: string of letters (B black, R red, G green, W win, L loss, ? mystery)
    seq: o => {
      const s = [...o.s], n = s.length, w = Math.min(36, 500 / n - 4), col = { B: "#0b0c0f", R: C.red, G: C.good, W: C.good, L: C.red, "?": C.or };
      let out = ""; s.forEach((ch, i) => { const x = 50 + i * (w + 4); out += `<rect class="grow" style="animation-delay:${i * .03}s" x="${x}" y="120" width="${w}" height="${w}" rx="4" fill="${col[ch]}" stroke="${ch === "B" ? C.dim : "none"}"/>` + (ch === "?" ? T(x + w / 2, 120 + w / 2 + 6, "?", "#121317", "middle", 18, 800) : ""); });
      return svg(title(o.title) + out + T(50, 210, o.sub || "", C.ink, "start", 15, 600) + foot(o.foot), o.title || "sequence");
    },
    // lines: {s:[{d|seed,mu,sd,ou, c, lab, w}], n, h:[[value,label,color]], title, foot}
    lines: o => {
      const ser = o.s.map(x => x.d || (x.ou ? ou(x.seed, o.n || 120, x.th, x.sd) : walk(x.seed, o.n || 120, x.mu, x.sd)));
      const all = ser.flat().concat((o.h || []).map(h => h[0])), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * .08;
      let s = (o.h || []).map(([v, lab, c]) => { const y = 250 - (v - lo + pad) / (hi - lo + 2 * pad) * 190; return HL(y, c || C.dim) + T(560, y - 6, lab, c || C.dim, "end", 12); }).join("");
      ser.forEach((d, i) => { const x = o.s[i]; s += L(map(d, 50, 560, 250, 60, lo - pad, hi + pad), x.c || C.or, x.w || 3, x.a ? `opacity="${x.a}"` : ""); });
      s += o.s.map((x, i) => x.lab ? T(x.lx ?? 60, x.ly ?? (60 + i * 18), x.lab, x.c || C.or, "start", 13) : "").join("");
      if (o.v) s += `<line x1="${50 + o.v[0] * 510}" x2="${50 + o.v[0] * 510}" y1="50" y2="255" stroke="${C.dim}" stroke-dasharray="4 5"/>` + T(o.v[0] > .65 ? 44 + o.v[0] * 510 : 56 + o.v[0] * 510, 48, o.v[1], C.dim, o.v[0] > .65 ? "end" : "start", 12);
      return svg(title(o.title) + s + foot(o.foot), o.title || "chart");
    },
    // distribution curves: shape normal | fat | skewL | skewR | flat-vs-bell; shade left5 | sd
    dist: o => {
      const xs = Array.from({ length: 141 }, (_, i) => -7 + i / 10);
      const f = { normal: x => Math.exp(-x * x / 2), fat: x => (1 + x * x / 3) ** -2, skewL: x => { const z = (x - 1.6) / 1.9; return Math.exp(-z * z / 2) * (1 + Math.tanh(-2.4 * z)); }, skewR: x => { const z = (x + 1.6) / 1.9; return Math.exp(-z * z / 2) * (1 + Math.tanh(2.4 * z)); } }[o.shape || "normal"];
      const ys = xs.map(f), pts = map(ys, 40, 560, 250, 70, 0, Math.max(...ys)), X = x => 40 + (x + 7) / 14 * 520;
      let s = "";
      if (o.shade === "left5") { const cut = o.shape === "fat" ? -2.4 : -1.65, area = pts.filter((p, i) => xs[i] <= cut); s += `<path d="${P(area)} L${area.at(-1)[0]} 250 L${area[0][0]} 250 Z" fill="${C.red}" opacity=".35"/><line x1="${X(cut)}" x2="${X(cut)}" y1="80" y2="250" stroke="${C.red}" stroke-dasharray="5 5"/>` + T(X(cut) - 6, 100, o.cutLab || "VaR", C.red, "end", 13, 700); }
      if (o.shade === "sd") { [[1, .28], [2, .14]].forEach(([k, a]) => { const area = pts.filter((p, i) => Math.abs(xs[i]) <= k); s += `<path d="${P(area)} L${area.at(-1)[0]} 250 L${area[0][0]} 250 Z" fill="${C.or}" opacity="${a}"/>`; }); s += T(300, 215, "68% within 1σ", C.ink, "middle", 13, 700) + T(300, 238, "95% within 2σ", C.dim, "middle", 12); }
      if (o.ghost) s += L(map(xs.map(x => Math.exp(-x * x / 2)), 40, 560, 250, 70, 0, 1), C.dim, 2, 'stroke-dasharray="6 6"');
      s += HL(250, C.dim, "0") + L(pts, C.or, 4);
      (o.labels || []).forEach(([x, y, t, c]) => s += T(x, y, t, c || C.ink, "middle", 13));
      return svg(title(o.title) + s + foot(o.foot), o.title || "distribution");
    },
    // option payoff at expiry: call | put | covered | shortput
    payoff: o => {
      const K = 100, xs = Array.from({ length: 81 }, (_, i) => 60 + i), prem = o.prem || 5;
      const pay = { call: s => Math.max(0, s - K) - prem, put: s => Math.max(0, K - s) - prem, covered: s => Math.min(s, K + 10) - K + prem, shortput: s => prem - Math.max(0, K - s) }[o.type];
      const ys = xs.map(pay), lo = -40, hi = 40, Y = v => 150 - v / hi * 100, X = s => 50 + (s - 60) / 80 * 510;
      let s = HL(Y(0), C.dim, "0") + T(560, Y(0) - 6, "break-even line", C.dim, "end", 11) + `<line x1="${X(K)}" x2="${X(K)}" y1="45" y2="255" stroke="${C.grid}" stroke-dasharray="4 5"/>` + T(X(K) + 6, 270, "strike", C.dim, "start", 12);
      s += L(xs.map((x, i) => [X(x), Y(Math.max(lo, Math.min(hi, ys[i])))]), C.or, 4);
      s += T(60, 286, "stock price at expiry →", C.dim, "start", 12);
      (o.labels || []).forEach(([x, y, t, c]) => s += T(x, y, t, c || C.ink, "middle", 13, 700));
      return svg(title(o.title) + s, o.title || "option payoff");
    },
    scatter: o => {
      const g = gaussR(rng(o.seed || 9)); let s = "";
      for (let i = 0; i < 80; i++) { const x = g(), y = o.rho * x + Math.sqrt(1 - o.rho * o.rho) * g(); s += `<circle cx="${300 + x * 75}" cy="${155 - y * 48}" r="4.5" fill="${C.or}" opacity=".75"/>`; }
      return svg(title(o.title) + s + (o.xl ? T(560, 262, o.xl, C.dim, "end", 12) : "") + (o.yl ? T(50, 60, o.yl, C.dim, "start", 12) : "") + foot(o.foot), o.title || "scatter");
    },
    // stacked 100% bars: rows [[label, a, b]]
    split: o => {
      let s = ""; o.rows.forEach(([lab, a, b], i) => { const y = 70 + i * 60, w = 360; s += T(50, y + 26, lab, C.ink, "start", 13) + `<rect class="grow" style="transform-origin:left" x="190" y="${y}" width="${w * a / 100}" height="38" rx="4" fill="${C.or}"/><rect x="${190 + w * a / 100}" y="${y}" width="${w * b / 100}" height="38" rx="4" fill="${C.blue}"/>` + T(196, y + 25, a + "%", "#121317", "start", 13, 700) + T(544, y + 25, b + "%", "#121317", "end", 13, 700); });
      return svg(title(o.title) + s + T(190, 268, "■ " + o.la, C.or, "start", 13) + T(330, 268, "■ " + o.lb, C.blue, "start", 13), o.title || "split");
    },
    converge: o => {
      const r = rng(17); let h = 0; const avg = []; for (let i = 1; i <= 400; i++) { if (r() < .5) h++; avg.push(h / i); }
      return svg(title(o.title) + HL(250 - .5 * 190, C.good) + T(560, 250 - .5 * 190 - 6, "true odds 50%", C.good, "end", 12) + L(avg.map((v, i) => [50 + i / 399 * 510, 250 - v * 190]), C.or, 3) + T(60, 286, "number of flips →", C.dim, "start", 12), o.title || "running average converging");
    },
    dd: () => {
      const g = gaussR(rng(23)); let x = 100; const d = [x]; for (let i = 1; i < 120; i++) { x *= 1 + (i > 40 && i < 70 ? -.012 : .004) + .015 * g(); d.push(x); }
      let peak = 0, pi = 0; d.slice(0, 70).forEach((v, i) => { if (v > peak) { peak = v; pi = i; } }); let tr = Infinity, ti = 0; d.forEach((v, i) => { if (i > pi && v < tr) { tr = v; ti = i; } });
      const pts = map(d, 50, 560, 250, 60), dd = ((tr / peak - 1) * 100).toFixed(0);
      return svg(L(pts, C.or, 3) + `<circle cx="${pts[pi][0]}" cy="${pts[pi][1]}" r="6" fill="${C.good}"/><circle cx="${pts[ti][0]}" cy="${pts[ti][1]}" r="6" fill="${C.red}"/><line x1="${pts[pi][0]}" x2="${pts[pi][0]}" y1="${pts[pi][1]}" y2="${pts[ti][1]}" stroke="${C.red}" stroke-dasharray="4 4"/>` + T(pts[pi][0] + 8, pts[pi][1] - 10, "peak", C.good) + T(pts[ti][0] + 12, pts[ti][1] + 22, `max drawdown ${dd}%`, C.red, "start", 14, 700) + T(50, 36, "an illustrative account", C.dim), "Account value with the peak-to-trough fall marked");
    },
    clt: () => {
      let s = ""; for (let i = 0; i < 6; i++) s += `<rect class="grow" x="${60 + i * 34}" y="140" width="26" height="100" rx="3" fill="${C.dim}"/>` + T(73 + i * 34, 262, i + 1, C.dim, "middle", 12);
      const xs = Array.from({ length: 61 }, (_, i) => -3 + i / 10), pts = map(xs.map(x => Math.exp(-x * x / 2)), 330, 560, 240, 80, 0, 1);
      return svg(s + T(150, 110, "one die: flat", C.dim, "middle", 13) + `<path d="M285 160 L310 160" stroke="${C.dim}" stroke-width="2"/><path d="M304 154 L311 160 L304 166" fill="none" stroke="${C.dim}" stroke-width="2"/>` + L(pts, C.or, 4) + T(445, 70, "average of 30 dice: bell", C.or, "middle", 13), "A flat single-die distribution becoming a bell curve when averaged");
    },
    kalman: () => {
      const g = gaussR(rng(29)); let t = 0; const tr = [], ob = []; for (let i = 0; i < 90; i++) { t += .05 * g() + (i > 45 ? .04 : 0); tr.push(t); ob.push(t + .6 * g()); }
      let est = ob[0], P = 1; const ka = ob.map(z => { P += .003; const K = P / (P + .36); est += K * (z - est); P *= 1 - K; return est; });
      const all = ob.concat(tr), lo = Math.min(...all), hi = Math.max(...all);
      const dots = map(ob, 50, 560, 250, 60, lo, hi).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.dim}" opacity=".7"/>`).join("");
      return svg(dots + L(map(ka, 50, 560, 250, 60, lo, hi), C.or, 3.5) + T(60, 40, "grey: noisy measurements", C.dim) + T(560, 285, "orange: Kalman's best guess", C.or, "end"), "Noisy dots with a smooth filtered line through them");
    }
  };
  // bespoke path data reused by a few topics
  const seqRisk = (() => { const r = [-.25, -.15, .2, .12, .1, .15, .12, .1, .15, .12]; const run = rs => { let x = 100; const d = [x]; rs.forEach(v => { x = Math.max(0, (x - 8) * (1 + v)); d.push(x); }); return d; }; return [run(r), run(r.slice().reverse())]; })();
  const carry = Array.from({ length: 100 }, (_, i) => i < 85 ? i * .4 + Math.sin(i * .6) * .6 : 34 - (i - 85) * 3.2);
  const jump = (a, b) => Array.from({ length: 100 }, (_, i) => (i < 50 ? 0 : a) + (i > 50 ? (i - 50) * b : 0) + Math.sin(i * .9) * .4);
  const vrpI = Array.from({ length: 100 }, (_, i) => 19 + 3 * Math.sin(i * .15) + (i > 70 && i < 76 ? 8 : 0)), vrpR = Array.from({ length: 100 }, (_, i) => 15 + 3 * Math.sin(i * .15 + .3) + (i > 70 && i < 78 ? 18 : 0));

  CH.draw = ill => typeof ill === "string" ? CH.ILL[ill]() : GEN[ill.k](ill);
  const red = C.red, or = C.or, ink = C.ink, good = C.good, blue = C.blue, dark = C.dark, dim = C.dim;
  const pc = x => x + "%";

  const MORE = [
    // ---------------- RISK ----------------
    { id: "value-at-risk", t: "Value at Risk (VaR)", cat: "Risk", lvl: 2, tags: "var risk management bank 95% confidence loss", rel: ["monte-carlo"],
      ill: { k: "dist", shape: "normal", shade: "left5", cutLab: "95% VaR", title: "daily returns", labels: [[300, 60, "95% of days are better than the line", ink]] },
      hook: "The loss you'll beat on 95 days out of 100. It says nothing about day 100.",
      idea: "VaR answers: on a normal bad day, how much could I lose? A 1-day 95% VaR of ₹10,000 means that on 95 of 100 days you should lose less than ₹10,000.",
      ex: "A ₹10 lakh portfolio with 1% daily volatility has a 95% one-day VaR of about ₹16,450 (1.645 × 1% × ₹10 lakh), if returns followed a bell curve.",
      catch: "VaR is silent about how bad the worst 5% of days get, and with fat tails they're often far worse. Banks leaned on it heavily before 2008.",
      take: "Know your VaR, then ask: and if it's worse?" },
    { id: "expected-shortfall", t: "Expected Shortfall", cat: "Risk", lvl: 3, tags: "cvar tail risk conditional var basel frtb", rel: ["monte-carlo"],
      ill: { k: "dist", shape: "fat", shade: "left5", cutLab: "VaR", ghost: 1, title: "fat-tailed returns", labels: [[110, 200, "ES = average of this", red]] },
      hook: "When it's bad, how bad is it on average?",
      idea: "Expected shortfall (also called CVaR) averages the losses beyond the VaR line, the worst 5% of days. It looks into the tail instead of stopping at its edge.",
      ex: "With the same ₹10 lakh portfolio, if 95% VaR is ₹16,450 under a bell curve, the average loss on the worst 5% of days is about ₹20,600. With fat tails it's larger.",
      catch: "It needs data about rare events, and rare events are rare, so estimates are noisy. Still, bank regulators' newer market-risk rules (Basel's FRTB) switched from VaR to expected shortfall.",
      take: "Measure the tail, not just its doorstep." },
    { id: "maximum-drawdown", t: "Maximum Drawdown", cat: "Risk", lvl: 1, tags: "peak to trough pain loss mdd", rel: ["drawdown"],
      ill: { k: "dd" },
      hook: "The deepest hole your account fell into, from peak to bottom.",
      idea: "Max drawdown is the biggest fall from a high point to the next low before a new high. It measures pain, which is closer to how investing feels than any average return.",
      ex: "In early 2020 the Nifty 50 fell close to 40% from its January peak to its March low in about two months.",
      catch: "A backtest shows one history's worst drop. The future can deliver a deeper one.",
      take: "Ask every strategy: what's the worst fall, and could I sit through it?" },
    { id: "leverage", t: "Leverage", cat: "Risk", lvl: 1, tags: "borrowing margin futures multiply", rel: ["vol-drag", "risk-of-ruin"],
      ill: { k: "bars", v: [20, 40, 100], l: ["1x", "2x", "5x"], c: red, fmt: x => "−" + x + "%", title: "your loss when the market falls 20%" },
      hook: "Borrowed money multiplies your wins, your losses and your chance of being wiped out.",
      idea: "Leverage means investing more than your own money. 2x leverage turns a 10% move into 20%, in both directions.",
      ex: "At 5x leverage, a 20% fall in the market wipes out 100% of your capital.",
      catch: "Leverage also adds volatility drag and margin calls. You can be right in the long run and still be forced out in the short run.",
      take: "Use leverage only where a bad day can't end the game." },
    { id: "margin-call", t: "Margin Call", cat: "Risk", lvl: 1, tags: "broker forced selling futures cascade", rel: ["risk-of-ruin"],
      ill: { k: "flow", steps: ["price falls", "margin cushion shrinks", "broker sells for you", "price falls more"], loop: "the cascade feeds itself", c: [ink, ink, red, red] },
      hook: "The broker's call that turns a dip into a disaster.",
      idea: "When you trade with borrowed money, the broker needs a minimum cushion (margin). If losses eat into it, you must add money or the broker sells your positions, often at the worst moment.",
      ex: "Buy ₹5 lakh of futures with ₹1 lakh of margin. A 10% drop costs ₹50,000, half your cushion. Another 10% and the whole ₹1 lakh is gone.",
      catch: "When many traders get margin calls together, the forced selling pushes prices down further and triggers even more calls.",
      take: "Keep spare cash so a margin call is an annoyance, not an ending." },
    { id: "one-percent-rule", t: "The 1% Risk Rule", cat: "Risk", lvl: 1, tags: "position sizing risk per trade stop loss", rel: ["kelly-sizer", "risk-of-ruin"],
      ill: { k: "bars", v: [9.6, 40.1, 65.1], l: ["1% per trade", "5% per trade", "10% per trade"], c: [good, or, red], fmt: x => "−" + x + "%", title: "account after 10 losses in a row" },
      hook: "Never lose more than 1% of your account on a single trade.",
      idea: "Size each trade so that if your stop-loss hits, you lose about 1% of capital (some traders use 2%). A bad trade becomes a scratch, not a wound.",
      ex: "₹5 lakh account, so 1% is ₹5,000. Your stop is ₹50 below entry, so you buy 100 shares. Even 10 losers in a row leave you down only about 9.6%.",
      catch: "It controls the size of each loss, not whether your strategy has an edge.",
      take: "Survive the streaks. The edge needs time to show up." },
    { id: "stop-loss", t: "Stop-Loss", cat: "Risk", lvl: 1, tags: "exit gap slippage risk", rel: ["pairs-trader", "kelly-sizer"],
      ill: { k: "lines", n: 100, s: [{ seed: 44, mu: -.12, sd: 1.1, c: or }], h: [[-6, "stop-loss", red]], title: "exit decided before entry" },
      hook: "Decide where you're wrong before you enter.",
      idea: "A stop-loss is a pre-set exit that sells if the price falls to a level. It turns hope into a plan and caps the damage of any single trade.",
      ex: "Buy at ₹1,000 with a stop at ₹950: your planned worst case is −5%, plus slippage.",
      catch: "Prices can gap overnight and fill far below your stop, and stops set too tight get knocked out by normal noise.",
      take: "A stop is a guess about volatility. Set it outside the normal wiggle." },
    { id: "risk-parity", t: "Risk Parity", cat: "Risk", lvl: 2, tags: "all weather bridgewater bonds allocation", rel: ["monte-carlo"],
      ill: { k: "split", rows: [["60/40 money", 60, 40], ["60/40 risk", 90, 10], ["risk parity", 50, 50]], la: "stocks", lb: "bonds", title: "where the risk really comes from (approx.)" },
      hook: "Split your risk equally, not your money.",
      idea: "A 60/40 stock-bond portfolio gets most of its risk from stocks, because stocks swing far more. Risk parity sizes each asset so each contributes the same risk, which usually means more bonds, often with leverage.",
      ex: "A commonly cited estimate: in a classic 60/40 portfolio, stocks drive roughly 90% of the ups and downs. Bridgewater's All Weather fund popularised the risk-parity idea.",
      catch: "Stocks and bonds can fall together, as they did in 2022, which hurt risk-parity funds that leaned on bonds.",
      take: "Count risk, not rupees." },
    { id: "volatility-targeting", t: "Volatility Targeting", cat: "Risk", lvl: 2, tags: "position sizing regime exposure vol", rel: ["vol-drag"],
      ill: { k: "bars", v: [100, 67, 33], l: ["market vol 10%", "market vol 15%", "market vol 30%"], c: [good, or, red], fmt: pc, title: "exposure needed for a steady 10% volatility" },
      hook: "Trade smaller when markets get wild.",
      idea: "Volatility targeting adjusts position size so the portfolio's expected swings stay roughly constant: cut exposure when volatility rises, add when it falls.",
      ex: "Targeting 10% volatility: if the market's volatility jumps from 15% to 30%, exposure drops from about 67% to 33%.",
      catch: "Volatility can spike in a single gap, before you get a chance to cut.",
      take: "Because wild days cluster, today's volatility is a decent guide to tomorrow's." },
    { id: "sequence-risk", t: "Sequence-of-Returns Risk", cat: "Risk", lvl: 2, tags: "retirement withdrawals order of returns swp", rel: ["monte-carlo"],
      ill: { k: "lines", s: [{ d: seqRisk[0], c: red, lab: "bad years first" }, { d: seqRisk[1], c: good, lab: "same years, bad ones last" }], title: "", foot: "illustrative: same returns, withdrawals each year" },
      hook: "Same average return, different order, very different retirement.",
      idea: "When you're adding or withdrawing money, the order of good and bad years matters. A crash just after you start withdrawing hurts far more than the same crash 20 years later.",
      ex: "Two retirees get exactly the same yearly returns, just in reverse order. With the same withdrawals, the one who gets the bad years first can end with far less, or run out.",
      catch: "Average returns and smooth calculators hide this completely.",
      take: "Near big withdrawals, keep a cash buffer so you don't sell in a crash." },
    { id: "liquidity-risk", t: "Liquidity Risk", cat: "Risk", lvl: 1, tags: "small caps exit slippage panic volume", rel: [],
      ill: { k: "versus", a: ["₹20 L", "traded in a whole day", ink], b: ["₹2 Cr", "your sell order", red], title: "try getting out" },
      hook: "The price on screen isn't the price you'll get in a panic.",
      idea: "Liquidity is how easily you can sell without moving the price. Small caps, some bonds and niche funds can become hard to sell exactly when everyone wants out.",
      ex: "A stock that trades ₹20 lakh a day can't absorb a ₹2 crore sell order without the price dropping a lot.",
      catch: "Liquidity tends to vanish in crises, the very moment you need it.",
      take: "Size positions by how fast you can exit, not just by conviction." },
    { id: "diversification", t: "Diversification", cat: "Risk", lvl: 1, tags: "free lunch markowitz portfolio correlation", rel: ["monte-carlo"],
      ill: { k: "bars", v: [20, 20, 14.1], l: ["asset A", "asset B", "50/50 mix"], c: [dark, dark, good], fmt: pc, title: "volatility (two uncorrelated assets)" },
      hook: "The closest thing to a free lunch in finance.",
      idea: "Holding assets that don't move in lockstep lowers your swings without necessarily lowering your average return. Harry Markowitz turned this into maths in 1952.",
      ex: "Two assets, each with 20% volatility and zero correlation, mixed 50/50: the portfolio's volatility drops to about 14%.",
      catch: "In crashes correlations rise, so the free lunch shrinks just when you're hungriest.",
      take: "Own things that fail for different reasons." },

    // ---------------- PROBABILITY ----------------
    { id: "law-of-large-numbers", t: "Law of Large Numbers", cat: "Probability", lvl: 1, tags: "sample size averages converge edge", rel: ["coin-flip"],
      ill: { k: "converge", title: "share of heads as you keep flipping" },
      hook: "Luck averages out, but only over many tries.",
      idea: "As you repeat a random experiment, the average result gets closer to the true expected value. One flip tells you nothing; 10,000 flips tell you a lot.",
      ex: "Flip a fair coin 10 times and getting 7 or more heads happens about 17% of the time. Flip it 10,000 times and you'll almost always land between 49% and 51% heads.",
      catch: "It says nothing about the next flip. And trading edges are small, so you need many trades before your results mean anything.",
      take: "Judge a strategy on hundreds of trades, not ten." },
    { id: "gamblers-fallacy", t: "Gambler's Fallacy", cat: "Probability", lvl: 1, tags: "streak due independent roulette monte carlo 1913", rel: ["martingale"],
      ill: { k: "seq", s: "BBBBBBBBBBBBBBBB?", title: "black, black, black, black…", sub: "is red 'due'? No. Still 18 in 37." },
      hook: "Black came up 10 times. Red is NOT 'due'.",
      idea: "Independent events have no memory. After a streak, the next outcome has exactly the same odds as always.",
      ex: "On 18 August 1913 at the Monte Carlo casino, black came up 26 times in a row. Gamblers lost fortunes betting that red was due.",
      catch: "The opposite mistake exists too: assuming a streak will continue when the outcomes are independent.",
      take: "Coins and roulette wheels don't keep score." },
    { id: "hot-hand", t: "The Hot Hand", cat: "Probability", lvl: 2, tags: "streaks basketball luck skill traders", rel: ["spot-the-genius"],
      ill: { k: "seq", s: "WLWWWWWWLLWLWWWLLLLWLWWWWWWWLW", title: "30 coin flips (pure luck)", sub: "streaks of 7 happen in random data" },
      hook: "Sometimes streaks are real. Usually they're noise.",
      idea: "The hot-hand question: is someone on a streak more likely to succeed next time? Older studies said no. Newer work by Miller and Sanjurjo (2018) found a small real effect in basketball after fixing a subtle statistical bias.",
      ex: "Among thousands of traders, some will win 8 trades in a row by pure chance. That's expected, not impressive.",
      catch: "Random sequences contain far more streaks than people expect, so most 'hot hands' are luck.",
      take: "Before believing a streak, ask how many people were flipping." },
    { id: "birthday-paradox", t: "Birthday Paradox", cat: "Probability", lvl: 1, tags: "coincidence pairs combinations", rel: [],
      ill: { k: "bars", v: [11.7, 50.7, 70.6, 97], l: ["10 people", "23 people", "30 people", "50 people"], c: [dark, or, or, red], fmt: pc, title: "chance two people share a birthday" },
      hook: "In a room of 23 people, two probably share a birthday.",
      idea: "The number of pairs grows much faster than the number of people. 23 people make 253 pairs, so a match is more likely than not.",
      ex: "With 23 people the chance is about 50.7%. With 50 people it's about 97%.",
      catch: "In finance, test enough strategies against the same data and some will 'match' the market purely by coincidence.",
      take: "Coincidences are cheap when there are many chances." },
    { id: "bayes-theorem", t: "Bayes' Theorem", cat: "Probability", lvl: 2, tags: "update beliefs evidence prior posterior test", rel: [],
      ill: { k: "dots", n: 1000, groups: [[1, or, "sick and tests positive"], [10, red, "healthy but tests positive"]], scatter: 1, title: "1,000 people, a 99%-accurate test" },
      hook: "Update your beliefs by the right amount, not more.",
      idea: "Bayes' theorem combines what you believed before with new evidence to give an updated probability.",
      formula: "P(A | B) = P(B | A) × P(A) ÷ P(B)",
      ex: "A test is 99% accurate for a disease 1 in 1,000 people have. If you test positive, the chance you're actually sick is only about 9%, because healthy false positives outnumber real cases.",
      catch: "A bad starting belief gives a bad updated belief. Garbage in, confident garbage out.",
      take: "Strong claims need strong evidence and a sensible starting point." },
    { id: "base-rate-fallacy", t: "Base Rate Fallacy", cat: "Probability", lvl: 1, tags: "prior rare events gurus signals", rel: ["spot-the-genius"],
      ill: { k: "dots", n: 400, groups: [[4, good, "really skilled"], [26, or, "lucky streak"]], scatter: 1, seed: 5, title: "traders with a great 3-month record" },
      hook: "Rare things stay rare, even after a convincing signal.",
      idea: "The base rate fallacy is ignoring how common something is overall when judging a single case.",
      ex: "A trader with a great 3-month record is far more likely to be lucky than skilled, because lucky traders are plentiful and truly skilled ones are rare.",
      catch: "Vivid evidence feels stronger than dull statistics, so we overreact to it.",
      take: "Always ask: how common is this to begin with?" },
    { id: "expected-value", t: "Expected Value", cat: "Probability", lvl: 1, tags: "ev average payoff bet edge", rel: ["coin-flip", "risk-of-ruin"],
      ill: { k: "bars", v: [90, -70, 20], l: ["0.3 × ₹300 win", "0.7 × ₹100 loss", "expected value"], c: [good, red, or], fmt: x => (x < 0 ? "−₹" : "+₹") + Math.abs(x), title: "a ₹100 bet, per play on average" },
      hook: "What you'd make per bet if you could play forever.",
      idea: "Expected value is each possible outcome multiplied by its probability, all added up.",
      formula: "EV = Σ (probability × payoff)",
      ex: "A bet that wins ₹300 with 30% probability and loses ₹100 otherwise has an expected value of 0.3 × 300 − 0.7 × 100 = +₹20 per bet.",
      catch: "A positive EV isn't enough if one loss can ruin you. See Ergodicity.",
      take: "Positive EV plus survivable size: that's an edge." },
    { id: "st-petersburg-paradox", t: "St. Petersburg Paradox", cat: "Probability", lvl: 3, tags: "infinite expected value bernoulli utility", rel: [],
      ill: { k: "bars", v: [50, 25, 12.5, 6.25, 3.1, 1.6], l: ["₹2", "₹4", "₹8", "₹16", "₹32", "₹64"], c: or, fmt: pc, title: "chance of winning each prize" },
      hook: "A game with infinite expected value that nobody would pay ₹1,000 to play.",
      idea: "Flip a coin until it lands heads. Heads on flip 1 pays ₹2, on flip 2 pays ₹4, on flip 3 pays ₹8, and so on. Every round adds ₹1 to the expected value, so the total is infinite.",
      ex: "Yet half the time you win just ₹2, and three times out of four you win ₹4 or less.",
      catch: "Daniel Bernoulli's 1738 answer: each extra rupee matters less to you the more you have. Also, no real casino can pay an infinite prize.",
      take: "Expected value alone isn't a decision rule." },
    { id: "law-of-small-numbers", t: "Law of Small Numbers", cat: "Probability", lvl: 1, tags: "small sample kahneman tversky luck", rel: ["spot-the-genius"],
      ill: { k: "bars", v: [50, 25, 12.5], l: ["1 year", "2 years", "3 years"], c: or, fmt: pc, title: "chance a coin-flip fund beats the market every year" },
      hook: "Small samples swing wildly, and we trust them anyway.",
      idea: "Kahneman and Tversky (1971) named our habit of treating small samples as if they represent the whole truth.",
      ex: "A fund that's pure luck still has a 1 in 8 chance of beating the market three years in a row.",
      catch: "Three years of returns feels like a lot of evidence. Statistically, it's very little.",
      take: "Small samples, big claims, little proof." },
    { id: "explore-exploit", t: "Explore vs Exploit", cat: "Probability", lvl: 2, tags: "multi armed bandit learning decision", rel: ["37-percent-rule"],
      ill: { k: "bars", v: [3, 7, 4, 9, 2], l: ["setup A", "setup B", "setup C", "setup D", "setup E"], c: [dark, dark, dark, or, dark], fmt: x => x + "/10", title: "keep testing, but back your best setup" },
      hook: "Keep trying new things, or stick with what works?",
      idea: "The multi-armed bandit problem: several slot machines pay out unpredictably. Explore too little and you miss better options; explore too much and you waste money on bad ones.",
      ex: "A trader testing five setups might spread effort evenly at first, then put most capital behind the best performer while still testing the others a little.",
      catch: "Markets change, so yesterday's best option may fade. Some exploration should never stop.",
      take: "Explore early, exploit later, never stop checking." },

    // ---------------- STRATEGIES ----------------
    { id: "trend-following", t: "Trend Following", cat: "Strategies", lvl: 1, tags: "turtle traders breakout cta momentum", rel: ["real-or-random"], reel: 1,
      ill: { k: "lines", n: 120, s: [{ seed: 61, mu: .35, sd: 1.4, c: good, lab: "ride the trend" }], v: [.25, "enter on breakout"], title: "" },
      hook: "Buy what's rising, sell what's falling, cut losers fast.",
      idea: "Trend followers bet that prices moving in one direction will keep moving. They lose often but small, and win rarely but big.",
      ex: "The famous Turtle Traders, taught by Richard Dennis in the 1980s, followed simple breakout rules: buy new highs, cut losses quickly.",
      catch: "Long sideways markets bleed trend followers with many small losses.",
      take: "Low win rate, big winners. You must survive the chop." },
    { id: "mean-reversion", t: "Mean Reversion", cat: "Strategies", lvl: 1, tags: "snap back oversold average bollinger", rel: ["pairs-trader"],
      ill: { k: "lines", n: 120, s: [{ ou: 1, seed: 63, th: .12, sd: 1, c: or }], h: [[0, "average", ink], [3, "stretched", red], [-3, "stretched", red]], title: "" },
      hook: "What stretches too far tends to snap back.",
      idea: "Mean-reversion strategies bet that prices which moved unusually far from their average will drift back towards it.",
      ex: "Pairs trading is a mean-reversion trade on the gap between two related stocks.",
      catch: "Sometimes the average itself has moved. Then 'cheap' keeps getting cheaper.",
      take: "Mean reversion needs a stop for when the mean moves." },
    { id: "market-making", t: "Market Making", cat: "Strategies", lvl: 2, tags: "spread liquidity provider adverse selection", rel: [], reel: 1,
      ill: { k: "flow", steps: ["buy at ₹99.95", "sell at ₹100.05", "keep ₹0.10", "repeat millions of times"] },
      hook: "Buy at ₹99.95, sell at ₹100.05, all day long.",
      idea: "Market makers quote both a buy and a sell price and earn the small gap, the spread, thousands of times a day. They provide the liquidity everyone else trades against.",
      ex: "Earning ₹0.10 a share on a million shares a day is ₹1 lakh a day, as long as prices don't run away from them.",
      catch: "Traders who know more pick them off (adverse selection), and sharp moves leave them holding losing inventory.",
      take: "Tiny edge, huge volume, strict risk limits." },
    { id: "statistical-arbitrage", t: "Statistical Arbitrage", cat: "Strategies", lvl: 3, tags: "stat arb quant quake 2007 crowding", rel: ["pairs-trader"],
      ill: { k: "dots", n: 200, groups: [[112, good, "small winners"], [88, red, "small losers"]], scatter: 1, seed: 8, title: "hundreds of small, hedged bets" },
      hook: "Pairs trading with hundreds of stocks at once.",
      idea: "Statistical arbitrage spreads many small mean-reversion bets across lots of stocks, hedged against the market, so that luck averages out.",
      ex: "In the August 2007 'Quant Quake', many stat-arb funds holding similar positions lost heavily in the same week as those trades were unwound.",
      catch: "When everyone runs similar models, they all head for the same exit together.",
      take: "Same edge as everyone else means the same exit door." },
    { id: "cash-futures-arbitrage", t: "Cash-Futures Arbitrage", cat: "Strategies", lvl: 2, tags: "arbitrage fund basis expiry hedge", rel: [],
      ill: { k: "versus", a: ["₹1,000", "buy the stock", good], b: ["₹1,006", "sell 1-month future", or], mid: "→", foot: "gap of ₹6 closes at expiry" },
      hook: "Buy the stock, sell its future, pocket the gap.",
      idea: "A future usually trades a little above the stock because of the cost of carrying it until expiry. Buying the stock and selling the future locks in that gap, which closes at expiry.",
      ex: "Stock at ₹1,000, one-month future at ₹1,006: about 0.6% locked in for the month, before costs. Indian arbitrage funds run this trade at scale.",
      catch: "Gaps shrink when lots of money chases them, and costs and taxes can eat a thin margin.",
      take: "Low risk, low return, hard to scale." },
    { id: "convertible-arbitrage", t: "Convertible Arbitrage", cat: "Strategies", lvl: 3, tags: "convertible bond hedge option crowded", rel: [], reel: 1,
      ill: { k: "flow", steps: ["buy convertible bond", "short the stock", "hedged position", "earn the cheap option"] },
      hook: "Buy the bond, short the stock, harvest the option inside.",
      idea: "Convertible bonds can be swapped for shares. Arbitrageurs buy them, short the company's stock to hedge, and profit if the option built into the bond is priced too cheaply.",
      ex: "In 2008, convertible arbitrage funds suffered heavy losses as everyone tried to sell the same bonds at once while credit dried up.",
      catch: "Crowding, leverage and frozen credit markets can turn a hedge into a trap.",
      take: "Hedged doesn't mean safe if everyone holds the same hedge." },
    { id: "carry-trade", t: "Carry Trade", cat: "Strategies", lvl: 2, tags: "yen currency interest rate unwind 2024", rel: [],
      ill: { k: "lines", s: [{ d: carry, c: or, lab: "slow, steady carry…", ly: 60 }], title: "", foot: "…then the currency moves (illustrative)" },
      hook: "Borrow cheap, invest where rates are high, hope the currency sits still.",
      idea: "A carry trade borrows in a low-interest currency and invests in a higher-interest one, earning the rate gap.",
      ex: "In early August 2024, a rapid unwinding of yen carry trades contributed to a sharp global market sell-off.",
      catch: "Gains arrive slowly; losses come in sudden currency moves. Traders call it 'up the stairs, down the elevator'.",
      take: "Steady carry is often paid for with crash risk." },
    { id: "covered-calls", t: "Covered Calls", cat: "Strategies", lvl: 2, tags: "options income premium capped upside", rel: [],
      ill: { k: "payoff", type: "covered", prem: 5, title: "own the stock + sell a call", labels: [[480, 60, "upside capped", or]] },
      hook: "Rent out your shares' upside for cash today.",
      idea: "Own a stock and sell a call option on it. You collect a premium now but give up any gains above the strike price.",
      ex: "Own at ₹1,000, sell a ₹1,100 call for ₹20. If the stock ends at ₹1,300, you still get only ₹1,100 plus the ₹20.",
      catch: "You keep all of the downside but cap the upside.",
      take: "Income today, capped upside tomorrow." },
    { id: "option-selling", t: "Pennies in Front of a Steamroller", cat: "Strategies", lvl: 2, tags: "option selling short volatility premium volmageddon", rel: ["risk-of-ruin"], reel: 1,
      ill: { k: "payoff", type: "shortput", prem: 5, title: "selling a put: small gain, big possible loss", labels: [[470, 70, "keep the premium", good], [140, 240, "the steamroller", red]] },
      hook: "Option selling wins small, often, until it doesn't.",
      idea: "Selling out-of-the-money options earns steady premium because most expire worthless. The rare big move can cost more than many months of premium.",
      ex: "On 5 February 2018 ('Volmageddon'), a popular short-volatility product, XIV, lost over 90% of its value in a day.",
      catch: "High win rate, fat left tail. The smooth equity curve is hiding the risk.",
      take: "Size short-volatility trades for the steamroller day." },
    { id: "index-inclusion", t: "Index Inclusion Effect", cat: "Strategies", lvl: 2, tags: "nifty s&p 500 addition passive demand", rel: [],
      ill: { k: "lines", s: [{ d: jump(6, .02), c: or }], v: [.5, "added to the index"], title: "" },
      hook: "Stocks often jump when they're added to a big index.",
      idea: "When a stock joins an index like the Nifty 50 or S&P 500, index funds have to buy it, creating a burst of demand.",
      ex: "Studies of S&P 500 additions in the 1990s found large announcement-day jumps. The effect has shrunk as traders learned to position early.",
      catch: "It's well known and crowded now; much of the move happens before the stock is actually added.",
      take: "Known edges get arbitraged away." },
    { id: "post-earnings-drift", t: "Post-Earnings Drift", cat: "Strategies", lvl: 2, tags: "pead earnings surprise anomaly ball brown", rel: [], reel: 1,
      ill: { k: "lines", s: [{ d: jump(5, .09), c: good }], v: [.5, "surprise results"], title: "" },
      hook: "Good news can take weeks to be fully priced in.",
      idea: "After surprisingly good (or bad) results, stocks have tended to keep drifting in the same direction for weeks.",
      ex: "Ball and Brown documented it in 1968, making it one of the oldest known market anomalies.",
      catch: "It has weakened over time, and trading costs can eat what's left.",
      take: "Markets are efficient-ish, and sometimes slow." },
    { id: "low-volatility-anomaly", t: "Low-Volatility Anomaly", cat: "Strategies", lvl: 2, tags: "boring stocks risk return factor", rel: [], reel: 1,
      ill: { k: "lines", n: 120, s: [{ seed: 71, mu: .28, sd: .7, c: good, lab: "boring stocks" }, { seed: 73, mu: .3, sd: 2.6, c: red, lab: "exciting stocks" }], foot: "illustrative" },
      hook: "Boring stocks have often beaten exciting ones, risk-adjusted.",
      idea: "Theory says riskier stocks should earn more. In practice, low-volatility stocks have historically delivered similar or better returns with much less pain.",
      ex: "Baker, Bradley and Wurgler (2011) documented the effect across decades of US data.",
      catch: "Low-vol stocks can lag badly in roaring bull markets and get expensive when they're popular.",
      take: "Lottery-ticket stocks are often overpriced." },
    { id: "value-investing", t: "Value Investing", cat: "Strategies", lvl: 1, tags: "graham buffett margin of safety cheap", rel: [],
      ill: { k: "versus", a: ["₹100", "what it's worth", good], b: ["₹70", "what it costs", or], mid: ">", foot: "the gap is the margin of safety" },
      hook: "Buy a rupee for 70 paise.",
      idea: "Value investors buy companies trading cheaply compared with their earnings, assets or cash flow, expecting the gap to close.",
      ex: "Benjamin Graham called the gap the 'margin of safety'; Warren Buffett built on it.",
      catch: "Cheap can stay cheap for years (a value trap), and value stocks lagged growth stocks for much of the 2010s.",
      take: "Cheap isn't the same as good." },
    { id: "sip-rupee-cost-averaging", t: "SIP & Rupee-Cost Averaging", cat: "Strategies", lvl: 1, tags: "sip monthly investing dca mutual fund", rel: ["monte-carlo"],
      ill: { k: "versus", a: ["₹66.67", "your average cost", good], b: ["₹75", "average price", ink], mid: "<", foot: "₹10,000/month at ₹100, then at ₹50" },
      hook: "Invest the same amount every month; you automatically buy more when prices are low.",
      idea: "A fixed monthly amount buys more units when prices fall and fewer when they rise, smoothing your average cost and taking timing stress off you.",
      ex: "₹10,000 a month at ₹100, then ₹10,000 at ₹50, buys 100 + 200 = 300 units. Your average cost is ₹66.67, below the ₹75 average price.",
      catch: "If markets rise steadily, a lump sum invested earlier usually ends higher. SIP's real gift is discipline.",
      take: "The best plan is the one you'll stick to." },
    { id: "rebalancing", t: "Rebalancing", cat: "Strategies", lvl: 1, tags: "asset allocation 60 40 discipline", rel: ["monte-carlo"],
      ill: { k: "split", rows: [["target", 60, 40], ["after a rally", 70, 30], ["rebalanced", 60, 40]], la: "stocks", lb: "bonds", title: "back to the plan" },
      hook: "Sell a bit of what went up, buy a bit of what went down.",
      idea: "Rebalancing brings a portfolio back to its target mix after market moves push it away.",
      ex: "If a stock rally turns your 60/40 portfolio into 70/30, rebalancing sells some stocks and buys bonds to get back to 60/40.",
      catch: "It can lag in long one-way trends, and selling may trigger taxes.",
      take: "A built-in 'buy low, sell high' habit." },
    { id: "factor-investing", t: "Factor Investing", cat: "Strategies", lvl: 2, tags: "fama french value size momentum quality smart beta", rel: [], reel: 1,
      ill: { k: "flow", steps: ["market", "size", "value", "momentum", "quality"], c: [ink, ink, ink, ink, or], title: "ingredients behind returns" },
      hook: "Most returns can be explained by a few ingredients.",
      idea: "Factor investing tilts portfolios towards traits that have historically earned extra returns, like cheapness (value), small size, momentum and quality. Fama and French added size and value to the market factor in 1993.",
      ex: "A value factor fund overweights cheap stocks; a momentum fund overweights recent winners.",
      catch: "Factors can underperform for a decade, and some published 'factors' were probably data-mined.",
      take: "Know which ingredient you're paying for." },

    // ---------------- BIASES ----------------
    { id: "confirmation-bias", t: "Confirmation Bias", cat: "Biases", lvl: 1, tags: "echo chamber news conviction", rel: [],
      ill: { k: "flow", steps: ["buy the stock", "read bullish news", "skip bearish news", "feel certain"], c: [ink, good, red, or] },
      hook: "We hunt for proof we're right and skip the rest.",
      idea: "Confirmation bias is the habit of seeking out, believing and remembering information that supports what we already think.",
      ex: "After buying a stock, you read every bullish article and scroll past the bearish ones.",
      catch: "The market doesn't care what you read.",
      take: "Write down what would prove you wrong before you buy." },
    { id: "loss-aversion", t: "Loss Aversion", cat: "Biases", lvl: 1, tags: "prospect theory kahneman tversky pain", rel: [],
      ill: { k: "bars", v: [1, 2], l: ["joy of +₹1,000", "pain of −₹1,000"], c: [good, red], fmt: x => x + "×", title: "how it feels (roughly, in experiments)" },
      hook: "Losing ₹1,000 hurts about twice as much as winning ₹1,000 feels good.",
      idea: "Kahneman and Tversky's prospect theory found that losses loom larger than equal gains, around 2 to 1 in many experiments.",
      ex: "Many people turn down a coin flip that wins ₹1,500 or loses ₹1,000, even though it has positive expected value.",
      catch: "It makes us hold losers too long and sell winners too early.",
      take: "Judge bets by expected value and size, not by fear." },
    { id: "disposition-effect", t: "Disposition Effect", cat: "Biases", lvl: 1, tags: "odean sell winners hold losers break even", rel: [],
      ill: { k: "bars", v: [14.8, 9.8], l: ["winners sold", "losers sold"], c: [good, red], fmt: pc, title: "share of positions sold (Odean, 1998)" },
      hook: "Sell winners too early, hold losers too long.",
      idea: "Investors tend to lock in gains quickly but avoid realising losses, hoping to get back to break-even.",
      ex: "Terrance Odean (1998) studied 10,000 brokerage accounts and found investors sold winners about 1.5 times as readily as losers. The winners they sold went on to beat the losers they kept.",
      catch: "Your buy price feels important. It's irrelevant to what the stock does next.",
      take: "The market doesn't know your buy price." },
    { id: "overconfidence", t: "Overconfidence", cat: "Biases", lvl: 1, tags: "overtrading barber odean skill illusion", rel: ["spot-the-genius"],
      ill: { k: "bars", v: [17.9, 11.4], l: ["the market", "most active traders"], c: [good, red], fmt: x => x + "%/yr", title: "Barber & Odean (2000), US households" },
      hook: "Most drivers think they're above average. So do most traders.",
      idea: "We overrate our skill and the precision of our forecasts, which leads to trading too much.",
      ex: "Barber and Odean (2000) found the most active traders earned about 11.4% a year while the market returned 17.9%, largely because of the costs of overtrading.",
      catch: "Confidence feels like skill from the inside.",
      take: "Trade less, measure more." },
    { id: "recency-bias", t: "Recency Bias", cat: "Biases", lvl: 1, tags: "extrapolation latest news bull bear", rel: [],
      ill: { k: "lines", n: 120, s: [{ seed: 81, mu: .2, sd: 1.5, c: dim }], v: [.85, "what you remember"], title: "" },
      hook: "Whatever happened last feels like what will happen next.",
      idea: "We overweight recent events when judging the future.",
      ex: "After a long bull run, investors assume it will continue; right after a crash, they expect more crashes.",
      catch: "The most recent data is a tiny, unrepresentative slice of history.",
      take: "Zoom out before deciding." },
    { id: "anchoring", t: "Anchoring", cat: "Biases", lvl: 1, tags: "buy price reference point first number", rel: [],
      ill: { k: "lines", n: 100, s: [{ seed: 83, mu: -.15, sd: 1.2, c: or }], h: [[3, "your buy price", red]], title: "" },
      hook: "The first number you see sticks.",
      idea: "Anchoring is relying too much on an initial number when making later judgements.",
      ex: "Waiting for a stock to get back to the price you paid, even though that number means nothing to the market.",
      catch: "Analyst targets, 52-week highs and IPO prices all act as anchors.",
      take: "Price the asset from scratch, as if you'd never seen it." },
    { id: "herding", t: "Herd Behaviour", cat: "Biases", lvl: 1, tags: "bubble fomo crowd tulips dot com", rel: [],
      ill: { k: "dots", n: 200, groups: [[180, or, "buying because others are"], [20, ink, "thinking for themselves"]], title: "" },
      hook: "If everyone's buying, it feels safe. That's the danger.",
      idea: "Herding is copying what others do instead of relying on your own information.",
      ex: "Bubbles from Dutch tulips in the 1630s to dot-com stocks in 2000 were powered by people buying because others were buying.",
      catch: "The crowd is right most of the time, which makes the times it's wrong so costly.",
      take: "Popularity isn't a valuation." },
    { id: "hindsight-bias", t: "Hindsight Bias", cat: "Biases", lvl: 1, tags: "i knew it all along crash obvious", rel: [],
      ill: { k: "flow", steps: ["crash happens", "story appears", "'it was obvious'", "lesson missed"], c: [red, ink, or, red] },
      hook: "'I knew it all along.' You didn't.",
      idea: "After an event, we believe it was more predictable than it really was.",
      ex: "After every crash the warning signs look obvious. Before it, they were buried among thousands of false alarms.",
      catch: "It makes us overconfident about predicting the next one.",
      take: "Keep a decision journal, written before you know the outcome." },
    { id: "sunk-cost-fallacy", t: "Sunk Cost Fallacy", cat: "Biases", lvl: 1, tags: "averaging down past losses commitment", rel: ["martingale"],
      ill: { k: "flow", steps: ["lost ₹50,000", "'I can't stop now'", "buy more", "lose more"], c: [red, ink, or, red] },
      hook: "Money already lost shouldn't decide your next move.",
      idea: "The sunk cost fallacy is continuing something because of what you've already spent, not because of what it will deliver from here.",
      ex: "Adding to a losing trade to 'make it back', just because you've already lost so much on it.",
      catch: "Every rupee you add is a fresh decision. The old loss is gone either way.",
      take: "Ask: would I buy this today, at this price?" },
    { id: "look-ahead-bias", t: "Look-Ahead Bias", cat: "Biases", lvl: 2, tags: "backtest data leakage future information", rel: ["overfitter"],
      ill: { k: "flow", steps: ["quarter ends 31 March", "results released 15 May", "backtest trades on 31 March", "fake profit"], c: [ink, ink, red, red] },
      hook: "A backtest that peeks into the future always looks brilliant.",
      idea: "Look-ahead bias is using information in a backtest that wasn't actually available at the time of the trade.",
      ex: "Trading on quarterly results as of the quarter-end date, when the numbers were only published six weeks later.",
      catch: "It's often subtle: revised data, today's index members, adjusted prices.",
      take: "For every data point, ask: when exactly could I have known this?" },
    { id: "narrative-fallacy", t: "Narrative Fallacy", cat: "Biases", lvl: 1, tags: "stories taleb headlines explanation", rel: [],
      ill: { k: "flow", steps: ["random move", "headline explains it", "feels understood", "nothing learned"], c: [ink, or, or, red] },
      hook: "We love a story more than the statistics.",
      idea: "Nassim Taleb's term for forcing a neat cause-and-effect story onto events that were largely random.",
      ex: "'Markets fell because of X' headlines appear every single day, including days that were just noise.",
      catch: "A good story makes randomness feel predictable.",
      take: "Prefer base rates to stories." },

    // ---------------- STATS ----------------
    { id: "standard-deviation", t: "Standard Deviation", cat: "Stats", lvl: 1, tags: "volatility sigma risk spread", rel: ["vol-drag"],
      ill: { k: "dist", shape: "normal", shade: "sd", title: "a bell curve" },
      hook: "How much something usually wiggles around its average.",
      idea: "Standard deviation measures typical distance from the average. In finance, the annualised standard deviation of returns is called volatility.",
      ex: "In a bell curve, about 68% of outcomes fall within 1 standard deviation of the average and about 95% within 2.",
      catch: "Markets have fat tails, so '3-sigma' days come far more often than a bell curve predicts.",
      take: "Volatility measures normal wiggle, not the worst case." },
    { id: "correlation-vs-causation", t: "Correlation vs Causation", cat: "Stats", lvl: 1, tags: "spurious relationship third factor", rel: [],
      ill: { k: "scatter", rho: .8, seed: 91, title: "ice-cream sales vs drownings", xl: "ice-cream sales →", yl: "↑ drownings", foot: "the hidden cause: summer" },
      hook: "Ice-cream sales and drownings rise together. Ice cream isn't the killer.",
      idea: "Two things moving together doesn't mean one causes the other. A third factor, like hot weather, can drive both.",
      ex: "Plenty of unrelated market series trend together over a period purely by coincidence.",
      catch: "A strong correlation in a backtest can vanish the moment you trade it.",
      take: "Ask for a mechanism, not just a chart." },
    { id: "normal-distribution", t: "Normal Distribution", cat: "Stats", lvl: 1, tags: "bell curve gaussian sigma", rel: ["real-or-random"],
      ill: { k: "dist", shape: "normal", title: "the bell curve", labels: [[300, 60, "most outcomes near the average", ink], [120, 235, "rare", red], [480, 235, "rare", red]] },
      hook: "The bell curve: useful, elegant and wrong in the tails.",
      idea: "Many natural things, like heights or measurement errors, follow a bell curve: most values near the average, very few far away.",
      ex: "Under a bell curve, a 5-sigma daily drop should happen about once every 14,000 years of trading. Real markets have produced several within living memory.",
      catch: "Markets have fat tails; models assuming a bell curve underestimate crashes.",
      take: "Use the bell curve for intuition, never for worst cases." },
    { id: "central-limit-theorem", t: "Central Limit Theorem", cat: "Stats", lvl: 2, tags: "averages sampling bell curve dice", rel: [],
      ill: { k: "clt" },
      hook: "Average enough random things and you get a bell curve.",
      idea: "Averages of many independent random values tend towards a normal distribution, whatever shape the original values had.",
      ex: "A single die is flat: each face has a 1 in 6 chance. The average of 30 dice is bell-shaped around 3.5.",
      catch: "It needs independence and well-behaved tails. Market returns, with clustering and fat tails, bend the rule more than textbooks admit.",
      take: "Bell curves come from averaging, not from markets." },
    { id: "skewness", t: "Skewness", cat: "Stats", lvl: 2, tags: "lopsided tail asymmetry payoff", rel: ["risk-of-ruin"],
      ill: { k: "dist", shape: "skewL", title: "negative skew", labels: [[130, 220, "rare big losses", red], [420, 80, "frequent small gains", good]] },
      hook: "Which side the long tail is on.",
      idea: "Skewness measures lopsidedness. Negative skew: frequent small gains, rare big losses. Positive skew: frequent small losses, rare big wins.",
      ex: "Option selling is negatively skewed. Trend following and lottery tickets are positively skewed.",
      catch: "Negatively skewed strategies look great for a long time, which is exactly what makes them dangerous.",
      take: "Know which tail you're on." },
    { id: "t-statistic", t: "t-Statistic", cat: "Stats", lvl: 2, tags: "significance p value noise edge", rel: ["overfitter"], reel: 1,
      ill: { k: "versus", a: ["0.5", "your strategy's t-stat", red], b: ["3+", "bar for a new factor", good], title: "is the edge real?" },
      hook: "Is that return a real edge or just noise?",
      idea: "The t-statistic compares an average to its uncertainty. Above about 2 is traditionally called 'significant'.",
      formula: "t ≈ average ÷ (standard deviation ÷ √n)",
      ex: "A strategy averaging 0.1% a day with 2% daily volatility over 100 days has t = 0.1 ÷ (2 ÷ 10) = 0.5. That's indistinguishable from luck.",
      catch: "Harvey, Liu and Zhu (2016) argued new factors should clear t > 3, because so many have been tested.",
      take: "A great average over a short period proves very little." },
    { id: "sortino-ratio", t: "Sortino Ratio", cat: "Stats", lvl: 2, tags: "downside deviation risk adjusted return", rel: [],
      ill: { k: "dist", shape: "skewR", title: "only the bad side counts", labels: [[150, 230, "counted", red], [440, 100, "ignored", good]] },
      hook: "The Sharpe ratio, but only counting the bad swings.",
      idea: "Sortino divides your excess return by downside deviation, ignoring upward swings, which investors don't mind.",
      formula: "Sortino = (return − target) ÷ downside deviation",
      ex: "Two funds with the same Sharpe ratio: the one whose swings are mostly upward has the higher Sortino.",
      catch: "With few bad periods in the data, downside deviation is a noisy estimate.",
      take: "Volatility isn't the problem. Losses are." },
    { id: "cagr", t: "CAGR & Compounding", cat: "Stats", lvl: 1, tags: "compound annual growth rate returns on returns", rel: ["monte-carlo"],
      ill: { k: "bars", v: [1, 3.1, 9.6], l: ["today", "after 10 years", "after 20 years"], c: [dark, or, good], fmt: x => "₹" + x + " L", title: "₹1 lakh at 12% a year" },
      hook: "Returns on returns: slow, then suddenly.",
      idea: "CAGR is the constant yearly growth rate that takes you from your starting amount to your ending amount.",
      formula: "CAGR = (end ÷ start)^(1 ÷ years) − 1",
      ex: "₹1 lakh growing at 12% a year becomes about ₹3.1 lakh in 10 years and about ₹9.6 lakh in 20.",
      catch: "Average yearly return isn't CAGR. Volatility pulls CAGR below the simple average.",
      take: "Time does the heavy lifting. Don't interrupt it." },
    { id: "rule-of-72", t: "Rule of 72", cat: "Stats", lvl: 1, tags: "doubling time mental maths interest", rel: [],
      ill: { k: "bars", v: [12, 7.2, 6, 4.8, 3.6], l: ["6%", "10%", "12%", "15%", "20%"], c: or, fmt: x => x + " yrs", title: "years to double money at each rate" },
      hook: "Divide 72 by the return to get doubling time.",
      idea: "A quick mental shortcut for compounding: years to double ≈ 72 ÷ yearly return (in %).",
      ex: "At 12%, money doubles in about 6 years (exactly 6.1). At 6%, about 12 years (exactly 11.9).",
      catch: "It's most accurate between about 5% and 15%. And it works in reverse: 6% inflation halves your money's value in about 12 years.",
      take: "Small rate differences become huge over time." },
    { id: "mean-vs-median", t: "Mean vs Median", cat: "Stats", lvl: 1, tags: "average skewed outliers typical", rel: [],
      ill: { k: "bars", v: [109, 10], l: ["average profit", "median profit"], c: [or, good], fmt: x => "₹" + x + "k", title: "9 traders make ₹10k, 1 makes ₹10 lakh" },
      hook: "When a few extremes pull the average, the median tells the truer story.",
      idea: "The mean is the average; the median is the middle value. In lopsided data they can be wildly different.",
      ex: "Ten traders: nine make ₹10,000 and one makes ₹10 lakh. The average profit is ₹1.09 lakh; the median is ₹10,000.",
      catch: "Average returns, average incomes and average course results are often pulled up by a few outliers.",
      take: "For skewed data, ask for the median." },
    { id: "log-returns", t: "Log Returns", cat: "Stats", lvl: 3, tags: "continuous compounding ln additive quant", rel: ["vol-drag"],
      ill: { k: "bars", v: [40.5, -69.3, -28.8], l: ["+50% day", "−50% day", "total"], c: [good, red, red], fmt: x => (x > 0 ? "+" : "") + x, title: "log returns (×100) simply add up" },
      hook: "Why quants prefer ln(price ratio) to percentages.",
      idea: "Log returns add up over time: a year's log return is the sum of its daily log returns. Simple percentage returns don't add like that.",
      formula: "log return = ln(new price ÷ old price)",
      ex: "+50% then −50%: simple returns 'sum' to 0%, but the log returns are +0.405 and −0.693, summing to −0.288, which is exactly ln(0.75), your real 25% loss.",
      catch: "For small moves log and simple returns are nearly the same; the difference shows up in big moves.",
      take: "Add logs, not percentages." },
    { id: "cointegration", t: "Cointegration", cat: "Stats", lvl: 3, tags: "pairs trading spread stationary drunk dog", rel: ["pairs-trader"],
      ill: "pairs",
      hook: "A drunk walking a dog: both wander, but they can't drift far apart.",
      idea: "Two prices are cointegrated if each moves randomly but some combination of them, like the gap, stays stable over time. It's the maths behind pairs trading.",
      ex: "The drunk-and-dog picture comes from a 1994 paper by Michael Murray: each wanders, but the lead keeps them close.",
      catch: "Correlation isn't cointegration. Two correlated stocks can still drift apart forever.",
      take: "Trade the leash, not the walk." },
    { id: "kalman-filter", t: "Kalman Filter", cat: "Stats", lvl: 3, tags: "noise estimation tracking hedge ratio apollo", rel: [], reel: 1,
      ill: { k: "kalman" },
      hook: "The best guess of the truth from noisy measurements, updated every tick.",
      idea: "A Kalman filter blends a prediction with each new noisy measurement, weighting each by how reliable it is.",
      ex: "Rudolf Kálmán developed it around 1960 and it helped navigate the Apollo missions. Quants use it to track hedge ratios that change over time.",
      catch: "It's only as good as its assumptions about how noisy things are.",
      take: "Trust new data in proportion to how reliable it is." },
    { id: "lindy-effect", t: "Lindy Effect", cat: "Stats", lvl: 1, tags: "survival longevity ideas taleb", rel: [],
      ill: { k: "bars", v: [5, 20, 50, 100], l: ["5 yrs old", "20 yrs old", "50 yrs old", "100 yrs old"], c: or, fmt: x => "~" + x + " more", title: "a rough Lindy guess for ideas and books" },
      hook: "The longer something has lasted, the longer it's likely to last.",
      idea: "For non-perishable things like ideas, books and technologies, each year of survival hints at more years ahead.",
      ex: "A book still in print after 50 years is likely to be read for decades more; last month's bestseller may vanish.",
      catch: "It doesn't apply to perishable things like people, products or companies with a natural lifespan.",
      take: "Old ideas that survived have been stress-tested. New ones haven't." },

    // ---------------- OPTIONS ----------------
    { id: "calls-and-puts", t: "Calls & Puts", cat: "Options", lvl: 1, tags: "options basics strike premium expiry right", rel: [],
      ill: { k: "payoff", type: "call", prem: 5, title: "buying a call", labels: [[470, 70, "profit if it rises", good], [150, 220, "max loss = premium", red]] },
      hook: "A call is the right to buy. A put is the right to sell.",
      idea: "An option gives you the right, but not the obligation, to buy (call) or sell (put) at a set price (the strike) by expiry. You pay a premium for that right.",
      ex: "Pay ₹20 for a ₹1,000 call. If the stock ends at ₹1,080, you make ₹80 − ₹20 = ₹60. If it ends below ₹1,000, you lose the ₹20.",
      catch: "Most options bought by retail traders expire worthless; time works against the buyer.",
      take: "Options are insurance contracts. Know whether you're buying or selling the insurance." },
    { id: "implied-volatility", t: "Implied Volatility", cat: "Options", lvl: 2, tags: "iv vix option price expected move", rel: [],
      ill: { k: "versus", a: ["16%", "implied vol per year", or], b: ["≈1%", "typical daily move", good], mid: "÷16", title: "the 'rule of 16'" },
      hook: "The market's guess of how wild things will get, baked into option prices.",
      idea: "Implied volatility is the volatility figure that makes an option-pricing model match an option's actual market price.",
      ex: "Rule of 16: divide yearly implied volatility by 16 (roughly √256 trading days) to get the expected daily move. 16% a year means about 1% a day.",
      catch: "It's a market price, not a forecast you can trust; it includes fear and supply and demand.",
      take: "Expensive options mean the market expects (or fears) big moves." },
    { id: "iv-crush", t: "IV Crush", cat: "Options", lvl: 2, tags: "earnings results event option buyers", rel: [], reel: 1,
      ill: { k: "bars", v: [30, 15], l: ["implied vol before results", "implied vol after"], c: [or, red], fmt: pc, title: "illustrative event" },
      hook: "Right about the move, still lost money on the option.",
      idea: "Before big scheduled events like results, implied volatility rises. Once the news is out, it collapses and option prices shrink with it.",
      ex: "Buy a call before results, the stock rises 3%, but the call still loses value because implied volatility dropped more than the move helped.",
      catch: "You pay for the event in advance, in the option's price.",
      take: "To profit, the move has to beat what was already priced in." },
    { id: "option-greeks", t: "Option Greeks", cat: "Options", lvl: 2, tags: "delta gamma theta vega sensitivity", rel: [],
      ill: { k: "flow", steps: ["Delta: price move", "Gamma: delta's speed", "Theta: time decay", "Vega: volatility"], c: [or, or, red, good] },
      hook: "Four letters that tell you what moves your option's price.",
      idea: "Delta: change per ₹1 move in the stock. Gamma: how fast delta changes. Theta: value lost per day. Vega: sensitivity to volatility.",
      ex: "A call with a delta of 0.5 gains about ₹5 when the stock rises ₹10.",
      catch: "The Greeks change as price, time and volatility change, so yesterday's numbers go stale fast.",
      take: "Know which Greek is paying you, and which one is costing you." },
    { id: "black-scholes", t: "Black-Scholes", cat: "Options", lvl: 3, tags: "option pricing formula nobel merton 1973", rel: [], reel: 1,
      ill: { k: "payoff", type: "call", prem: 5, title: "the payoff it prices" },
      hook: "The 1973 formula that priced options and changed markets.",
      idea: "Fischer Black, Myron Scholes and Robert Merton showed an option's fair price could be worked out by continuously hedging it with the stock. Scholes and Merton won the 1997 Nobel Prize (Black had died in 1995).",
      ex: "Inputs: stock price, strike, time to expiry, interest rate and volatility. Only volatility isn't directly observable.",
      catch: "It assumes constant volatility and well-behaved returns. Real markets have fat tails and a volatility skew.",
      take: "A great model, used best by people who know where it breaks." },
    { id: "gamma-squeeze", t: "Gamma Squeeze", cat: "Options", lvl: 3, tags: "dealers hedging gamestop calls", rel: [], reel: 1,
      ill: { k: "flow", steps: ["traders buy calls", "dealers buy stock to hedge", "price rises", "dealers buy more"], loop: "feedback loop", c: [ink, or, good, or] },
      hook: "When option hedging forces dealers to keep buying as prices rise.",
      idea: "Dealers who sell call options hedge by buying the stock. As the price rises, their hedges require buying even more, pushing the price higher still.",
      ex: "Part of GameStop's surge in January 2021 was attributed to this dynamic, alongside a classic short squeeze.",
      catch: "It works in reverse too: when the calls expire or the price falls, the hedges unwind.",
      take: "Sometimes the price moves because of the plumbing, not the business." },
    { id: "volatility-skew", t: "Volatility Skew", cat: "Options", lvl: 3, tags: "smile puts crash protection 1987", rel: [],
      ill: { k: "bars", v: [32, 26, 21, 18, 16, 15, 15], l: ["−20%", "−15%", "−10%", "−5%", "now", "+5%", "+10%"], c: [red, red, or, or, ink, dark, dark], fmt: x => x, title: "implied vol by strike (illustrative index)" },
      hook: "Crash insurance costs more than boom insurance.",
      idea: "On stock indices, out-of-the-money puts usually carry higher implied volatility than equally distant calls. The skew became pronounced after the 1987 crash.",
      ex: "A put 10% below the market might trade at 21% implied vol while a call 10% above trades at 15% (illustrative).",
      catch: "Selling expensive puts looks like free money until a crash pays them out.",
      take: "The market remembers 1987 even when traders don't." },
    { id: "variance-risk-premium", t: "Variance Risk Premium", cat: "Options", lvl: 3, tags: "vix implied realised volatility insurance", rel: [], reel: 1,
      ill: { k: "lines", s: [{ d: vrpI, c: or, lab: "implied vol (what you pay)" }, { d: vrpR, c: blue, lab: "realised vol (what happened)", ly: 80 }], foot: "illustrative" },
      hook: "Implied volatility usually overestimates the volatility that actually shows up.",
      idea: "On average, option buyers pay more for protection than the volatility that later materialises. Sellers earn this premium in exchange for crash risk.",
      ex: "Historically the VIX has more often been above the S&P 500's subsequent realised volatility than below it.",
      catch: "The premium is payment for the rare days when realised volatility explodes far above implied.",
      take: "Insurance sellers earn steadily, until the claim arrives." },

    // ---------------- MARKETS ----------------
    { id: "bid-ask-spread", t: "Bid-Ask Spread", cat: "Markets", lvl: 1, tags: "liquidity cost trading market maker", rel: [],
      ill: { k: "versus", a: ["₹99.90", "bid: buyers pay", good], b: ["₹100.10", "ask: sellers want", red], mid: "↔", foot: "₹0.20 lost on an instant round trip" },
      hook: "Every trade starts slightly underwater.",
      idea: "The bid is the highest price buyers offer; the ask is the lowest price sellers accept. The gap between them is the spread.",
      ex: "Bid ₹99.90, ask ₹100.10: buy and immediately sell and you lose ₹0.20 a share.",
      catch: "Spreads widen in illiquid stocks and in panics, exactly when you most want to trade.",
      take: "The spread is a cost you pay on every round trip." },
    { id: "market-impact", t: "Market Impact", cat: "Markets", lvl: 2, tags: "slippage large orders square root law execution", rel: [], reel: 1,
      ill: { k: "bars", v: [1, 1.41, 2, 3.16], l: ["1% of volume", "2%", "4%", "10%"], c: or, fmt: x => x + "×", title: "price impact grows like √(order size)" },
      hook: "Big orders move the price against you.",
      idea: "When you trade a lot relative to normal volume, your own buying pushes the price up (or your selling pushes it down) before you're finished.",
      ex: "A widely used rule of thumb, the 'square-root law', says impact grows with the square root of order size: 4 times the size, about 2 times the impact.",
      catch: "A backtest that ignores impact can turn a losing strategy into a fake winner.",
      take: "Size isn't free. Check how much of the day's volume you'd be." },
    { id: "efficient-market-hypothesis", t: "Efficient Market Hypothesis", cat: "Markets", lvl: 2, tags: "fama emh information prices", rel: ["real-or-random"],
      ill: { k: "flow", steps: ["news arrives", "traders react", "price adjusts", "edge gone"], c: [ink, ink, or, red] },
      hook: "If there were free money lying around, someone would already have picked it up.",
      idea: "Eugene Fama's idea: prices quickly reflect available information, so consistently beating the market is hard. Fama shared the 2013 Nobel Prize.",
      ex: "Most active funds trail their benchmark over long periods once fees are counted, which is consistent with mostly efficient markets.",
      catch: "Markets are efficient-ish: anomalies exist, but they're small, risky or costly to exploit.",
      take: "Assume the obvious trade is already priced in." },
    { id: "alpha-vs-beta", t: "Alpha vs Beta", cat: "Markets", lvl: 2, tags: "capm skill market exposure fund", rel: ["spot-the-genius"],
      ill: { k: "bars", v: [12, 2], l: ["beta part (1.2 × 10%)", "alpha"], c: [ink, good], fmt: pc, title: "a fund returning 14% when the market made 10%" },
      hook: "Beta is the market's return. Alpha is the part that's actually skill.",
      idea: "Beta measures how much an investment moves with the market. Alpha is the return left over after accounting for that beta.",
      ex: "A fund with a beta of 1.2 returns 14% when the market returns 10% (ignoring the risk-free rate): 1.2 × 10% = 12% is beta, so alpha is about 2%.",
      catch: "Lots of 'alpha' turns out to be hidden beta: leverage, small caps or a style that happened to work.",
      take: "Don't pay alpha fees for beta returns." }
  ];
  CH.CODES.push(...MORE);
})();
