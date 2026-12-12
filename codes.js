// Cheat Codes: short, illustrated explainers of quant ideas. Data + SVG illustrations.
(() => {
  // ---------- illustration kit (600 x 300 SVG) ----------
  const C = { or: "#FF7A3D", ink: "#F2F0EA", dim: "#9A9AA3", red: "#D34843", good: "#7BD389", blue: "#5B9BFF", yel: "#FFD166", grid: "#2A2D36", dark: "#2E3037" };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gaussR = r => () => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const svg = (inner, label) => `<svg class="ill" viewBox="0 0 600 300" role="img" aria-label="${label}"><rect width="600" height="300" fill="none"/>${inner}</svg>`;
  const T = (x, y, s, c = C.dim, a = "start", sz = 14, w = 400) => `<text x="${x}" y="${y}" fill="${c}" font-size="${sz}" font-weight="${w}" text-anchor="${a}" font-family="JetBrains Mono, monospace">${s}</text>`;
  const P = pts => "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L");
  const L = (pts, c, w = 3, extra = "") => `<path class="draw" d="${P(pts)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const H = (y, c = C.grid, dash = "5 6") => `<line x1="40" x2="570" y1="${y}" y2="${y}" stroke="${c}" stroke-dasharray="${dash}"/>`;
  const V = (x, c = C.dim, dash = "4 5") => `<line x1="${x}" x2="${x}" y1="30" y2="270" stroke="${c}" stroke-dasharray="${dash}"/>`;
  const map = (vals, x0 = 50, x1 = 560, y0 = 255, y1 = 45, lo = null, hi = null) => {
    const a = lo ?? Math.min(...vals), b = hi ?? Math.max(...vals);
    return vals.map((v, i) => [x0 + i / (vals.length - 1) * (x1 - x0), y0 - (v - a) / (b - a || 1) * (y0 - y1)]);
  };
  const bar = (x, y0, w, h, c, d = 0) => `<rect class="grow" style="animation-delay:${d}s" x="${x}" y="${y0 - h}" width="${w}" height="${Math.max(1, h)}" rx="3" fill="${c}"/>`;
  const walk = (seed, n, mu = 0, sd = 1) => { const g = gaussR(rng(seed)); let x = 0; return Array.from({ length: n }, (_, i) => i ? (x += mu + sd * g()) : 0); };

  const ILL = {
    kelly: () => {
      const g = f => .6 * Math.log(1 + f) + .4 * Math.log(1 - f), fs = Array.from({ length: 51 }, (_, i) => i / 100);
      const pts = map(fs.map(g), 60, 560, 250, 60, -.04, .025), x = f => 60 + f / .5 * 500;
      return svg(H(pts[0][1] + 0) + T(560, pts[0][1] - 6, "zero growth", C.dim, "end", 12) + L(pts, C.or, 4) + V(x(.2), C.good) + V(x(.4), C.red) + T(x(.2) + 8, 50, "bet 20%: fastest growth", C.good) + T(x(.4) - 8, 205, "bet 40%:", C.red, "end") + T(x(.4) - 8, 223, "≈ nothing", C.red, "end") + T(60, 285, "share of money bet on each flip →") + T(60, 40, "↑ long-run growth"), "Kelly growth curve peaking at 20% and falling to about zero at 40%");
    },
    tails: () => {
      const xs = Array.from({ length: 121 }, (_, i) => -6 + i / 10), n = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI), t = x => .375 * (1 + x * x / 3) ** -2 * 1.2;
      const nm = map(xs.map(n), 40, 560, 250, 50, 0, .45), tm = map(xs.map(t), 40, 560, 250, 50, 0, .45);
      return svg(H(250) + L(nm, C.dim, 2.5, 'stroke-dasharray="6 6"') + L(tm, C.or, 4) + `<rect x="40" y="200" width="110" height="50" fill="${C.red}" opacity=".12"/><rect x="450" y="200" width="110" height="50" fill="${C.red}" opacity=".12"/>` + T(60, 190, "crashes", C.red) + T(540, 190, "booms", C.red, "end") + `<line x1="380" x2="410" y1="46" y2="46" stroke="${C.dim}" stroke-dasharray="6 6" stroke-width="2.5"/>` + T(418, 51, "bell curve", C.dim) + `<line x1="380" x2="410" y1="70" y2="70" stroke="${C.or}" stroke-width="4"/>` + T(418, 75, "real markets", C.or), "Bell curve versus fat-tailed curve with thicker tails");
    },
    voldrag: () => {
      const v = [100, 150, 75], lab = ["start", "+50%", "−50%"];
      return svg(H(250) + v.map((x, i) => bar(110 + i * 150, 250, 90, x * 1.3, i === 2 ? C.red : i ? C.good : C.dim, i * .2) + T(155 + i * 150, 245 - x * 1.3 - 10, "₹" + x, C.ink, "middle", 18, 700) + T(155 + i * 150, 278, lab[i], C.dim, "middle")).join("") + H(250 - 130, C.dim) + T(570, 250 - 136, "where you started", C.dim, "end", 12), "Bars: 100 goes up 50% to 150 then down 50% to 75");
    },
    ergodic: () => {
      const n = 20, mean = Array.from({ length: n + 1 }, (_, t) => Math.log(1.05 ** t)), typ = Array.from({ length: n + 1 }, (_, t) => Math.log(.9 ** (t / 2)));
      const lo = Math.min(...typ), hi = Math.max(...mean);
      return svg(H(map([0], 50, 560, 250, 50, lo, hi)[0][1]) + L(map(mean, 50, 560, 250, 50, lo, hi), C.good, 4) + L(map(typ, 50, 560, 250, 50, lo, hi), C.red, 4) + T(300, 95, "average of 1,000 players ↗", C.good, "middle") + T(300, 215, "what happens to one player ↘", C.red, "middle") + T(50, 285, "20 coin flips: heads +50%, tails −40% →"), "Average of the crowd rises while a typical single player falls");
    },
    survivors: () => {
      const r = rng(7), alive = new Set(); while (alive.size < 30) alive.add(Math.floor(r() * 100));
      let s = ""; for (let i = 0; i < 100; i++) { const x = 70 + (i % 20) * 24, y = 60 + Math.floor(i / 20) * 34, a = alive.has(i); s += `<rect class="grow" style="animation-delay:${(i % 20) * .02}s" x="${x}" y="${y}" width="16" height="22" rx="3" fill="${a ? C.or : C.dark}" ${a ? "" : 'opacity=".55"'}/>`; }
      return svg(s + T(70, 40, "100 funds launched", C.dim) + T(70, 260, "30 still alive: the only ones in the ads", C.or) + T(70, 282, "the other 70 quietly closed", C.dim, "start", 12), "Grid of 100 funds where only 30 orange survivors remain");
    },
    pairs: () => {
      const g = gaussR(rng(11)); let m = 0, s = 0; const A = [], B = [];
      for (let t = 0; t < 120; t++) { m += .02 + .25 * g(); s += .12 * (-s) + .35 * g() + (t > 55 && t < 70 ? .35 : 0); A.push(m + s / 2); B.push(m - s / 2); }
      const all = A.concat(B), lo = Math.min(...all), hi = Math.max(...all);
      return svg(L(map(B, 50, 560, 250, 50, lo, hi), C.ink, 3) + L(map(A, 50, 560, 250, 50, lo, hi), C.or, 3) + `<rect x="${50 + 60 / 119 * 510}" y="40" width="${18 / 119 * 510}" height="220" fill="${C.yel}" opacity=".1"/>` + T(50 + 62 / 119 * 510, 34, "gap stretches → trade", C.yel) + T(560, 285, "…and snaps back", C.good, "end"), "Two stock lines that move together, separate, then reconnect");
    },
    stop37: () => {
      const v = [38, 61, 22, 70, 45, 30, 52, 41, 58, 84, 47, 95, 33, 66, 50, 27, 73, 39, 88, 55];
      return svg(H(250) + v.map((x, i) => bar(55 + i * 26, 250, 18, x * 2, i < 7 ? C.dim : i === 9 ? C.or : C.dark, i * .03)).join("") + V(55 + 7 * 26 - 4, C.or) + T(60, 40, "look, don't touch (first 37%)", C.dim) + T(55 + 9 * 26 + 9, 250 - 84 * 2 - 10, "take it", C.or, "middle", 14, 700) + T(55 + 11 * 26 + 24, 250 - 95 * 2 + 12, "← the best, missed", C.dim, "start", 12), "20 options; the first 7 are only observed, then the first better one is picked");
    },
    double: () => {
      const v = [1, 2, 4, 8, 16, 32, 64], lim = 50;
      return svg(H(250) + v.map((x, i) => bar(70 + i * 70, 250, 50, x * 3.1, x > lim ? C.red : C.or, i * .12) + T(95 + i * 70, 278, "₹" + (x * 100).toLocaleString("en-IN"), C.dim, "middle", 12)).join("") + `<line x1="50" x2="570" y1="${250 - lim * 3.1}" y2="${250 - lim * 3.1}" stroke="${C.red}" stroke-dasharray="6 5"/>` + T(60, 250 - lim * 3.1 - 8, "table limit ₹5,000", C.red) + T(60, 40, "bet after each loss", C.dim), "Bets doubling after each loss until they exceed the table limit");
    },
    ruin: () => {
      let s = H(250, C.red) + T(560, 270, "₹0: game over", C.red, "end");
      [3, 5, 8, 13, 21].forEach((seed, k) => { const g = gaussR(rng(seed)); let x = 100; const pts = [x]; for (let t = 1; t < 120 && x > 0; t++) { x = Math.max(0, x - 2.6 + 7 * g()); pts.push(x); } s += L(pts.map((v, i) => [50 + i / 119 * 510, 250 - v / 200 * 200]), k === 0 ? C.or : C.ink, k === 0 ? 3 : 1.5, k ? 'opacity=".5"' : ""); });
      return svg(s + T(50, 40, "₹1,000 vs the house, slight edge against you", C.dim), "Several bankroll paths drifting down until they hit zero");
    },
    doors: () => {
      const d = (x, label, open, c) => `<rect x="${x}" y="70" width="120" height="170" rx="8" fill="${open ? "#15161b" : C.dark}" stroke="${c}" stroke-width="3" ${open ? 'stroke-dasharray="6 5"' : ""}/>` + T(x + 60, 165, label, open ? C.dim : C.ink, "middle", 20, 700);
      return svg(d(70, "1", 0, C.or) + d(240, "GOAT", 1, C.dim) + d(410, "3", 0, C.good) + T(130, 270, "your pick: 1/3", C.or, "middle") + T(470, 270, "switch: 2/3", C.good, "middle") + T(300, 50, "host opens a goat", C.dim, "middle"), "Three doors: your pick has 1 in 3 odds, switching has 2 in 3");
    },
    turkey: () => {
      const pts = Array.from({ length: 101 }, (_, i) => [50 + i * 4.6, 250 - Math.min(190, 40 + i * 1.5 + 50 * Math.log1p(i) / Math.log(101))]);
      pts.push([515, 250]);
      return svg(H(250) + L(pts, C.or, 4) + T(60, 40, "turkey's trust in the farmer", C.dim) + T(500, 50, "day 1,000: 99.9%", C.or, "end") + T(560, 238, "day 1,001", C.red, "end", 14, 700), "Line rising for 1,000 days then dropping straight to zero");
    },
    overfit: () => {
      const a = walk(4, 70, .9, .6), b = walk(9, 50, -.25, 1.4).map(v => v + a.at(-1)), all = a.concat(b), lo = Math.min(...all), hi = Math.max(...all);
      const pa = map(a, 50, 360, 250, 50, lo, hi), pb = map(b, 360, 560, 250, 50, lo, hi);
      return svg(L(pa, C.or, 4) + L(pb, C.red, 4) + V(360, C.or) + T(60, 40, "backtest: looks genius", C.or) + T(370, 34, "go live →", C.or) + T(560, 285, "the future didn't read the backtest", C.red, "end"), "A smooth rising backtest followed by a falling live result");
    },
    sharpe: () => {
      const g = gaussR(rng(21)); let a = 0, b = 0; const A = [], B = [];
      for (let t = 0; t < 120; t++) { a += .5 + .5 * g(); b += .5 + 3.2 * g(); A.push(a); B.push(b); }
      const all = A.concat(B), lo = Math.min(...all), hi = Math.max(...all);
      return svg(L(map(B, 50, 560, 250, 50, lo, hi), C.dim, 2) + L(map(A, 50, 560, 250, 50, lo, hi), C.good, 4) + T(60, 40, "similar return, very different ride", C.dim) + T(560, 285, "smooth = higher Sharpe", C.good, "end"), "Two return paths ending near each other, one smooth and one jagged");
    },
    expect: () => {
      const z = 170;
      return svg(H(z, C.dim) + bar(130, z, 110, 20 * 2.2 * -1, C.red) + `<rect class="grow" x="130" y="${z}" width="110" height="${20 * 2.2}" rx="3" fill="${C.red}"/>` + bar(360, z, 110, 60 * 2.2, C.good, .2)  + T(185, z + 20 * 2.2 + 24, "−₹20 per trade", C.red, "middle", 16, 700) + T(415, z - 60 * 2.2 - 12, "+₹60 per trade", C.good, "middle", 16, 700) + T(185, 280, "wins 80%: +₹100 / −₹500", C.ink, "middle", 13) + T(415, 280, "wins 40%: +₹300 / −₹100", C.ink, "middle", 13), "The 80% win-rate trader loses 20 per trade, the 40% one makes 60");
    },
    drawdown: () => {
      const d = [10, 25, 50, 75], need = d.map(x => (1 / (1 - x / 100) - 1) * 100), k = .62;
      return svg(H(250) + d.map((x, i) => bar(70 + i * 130, 250, 44, x * k, C.red, i * .1) + bar(118 + i * 130, 250, 44, Math.min(need[i], 300) * k, C.good, i * .1 + .05) + T(115 + i * 130, 278, "−" + x + "%", C.red, "middle") + T(140 + i * 130, 245 - Math.min(need[i], 300) * k - 8, "+" + need[i].toFixed(0) + "%", C.good, "middle", 13, 700)).join("") + T(60, 40, "loss vs gain needed to get back", C.dim), "Paired bars: losses of 10, 25, 50, 75% need gains of 11, 33, 100, 300%");
    },
    fan: () => {
      let s = ""; const ends = [];
      for (let k = 0; k < 30; k++) { const w = walk(100 + k, 90, .35, 2.2); ends.push(w.at(-1)); s += L(map(w, 50, 560, 250, 50, -30, 80), C.or, 1.4, 'opacity=".35"'); }
      return svg(s + L(map(Array.from({ length: 90 }, (_, i) => i * .35), 50, 560, 250, 50, -30, 80), C.blue, 3) + T(60, 40, "one plan, 30 possible futures", C.dim) + T(560, 285, "blue: the smooth line calculators show", C.blue, "end"), "A fan of 30 random future paths around a smooth average line");
    },
    corr: () => {
      const g = gaussR(rng(31)); let a = "", b = "";
      for (let i = 0; i < 60; i++) { const x = g(), y = g(); a += `<circle cx="${160 + x * 38}" cy="${150 - y * 38}" r="4" fill="${C.ink}" opacity=".7"/>`; const z = g(), e = g() * .25; b += `<circle cx="${440 + z * 38}" cy="${150 - (z + e) * 38}" r="4" fill="${C.red}" opacity=".8"/>`; }
      return svg(a + b + T(160, 40, "calm: assets do their own thing", C.dim, "middle", 13) + T(440, 40, "panic: everything falls together", C.red, "middle", 13) + V(300, C.grid), "Two scatter plots: scattered in calm times, a tight line in a crisis");
    },
    momentum: () => {
      let s = ""; [[.9, C.good], [.5, C.ink], [.1, C.dim], [-.3, C.red]].forEach(([mu, c], k) => { const w = walk(41 + k, 100, mu, 1.6); s += L(map(w, 50, 560, 250, 50, -40, 90), c, k === 0 ? 3.5 : 2); });
      return svg(s + V(305, C.or) + T(60, 40, "past 6 months", C.dim) + T(315, 40, "next months", C.or) + T(560, 285, "winners tended to keep winning… for a while", C.good, "end"), "Lines that were rising keep rising after a dividing line");
    },
    simpson: () => {
      const g = [["bull market", .8, .9], ["bear market", .1, .2], ["all trades", .736, .264]], h = 190;
      return svg(H(250) + g.map(([n, a, b], i) => bar(70 + i * 175, 250, 55, a * h, C.or, i * .15) + bar(130 + i * 175, 250, 55, b * h, C.blue, i * .15 + .05) + T(127 + i * 175, 278, n, C.dim, "middle", 13) + T(97 + i * 175, 242 - a * h, Math.round(a * 100) + "%", C.or, "middle", 13, 700) + T(157 + i * 175, 242 - b * h, Math.round(b * 100) + "%", C.blue, "middle", 13, 700)).join("") + T(60, 36, "A", C.or, "start", 16, 700) + T(80, 36, "vs", C.dim, "start", 14) + T(110, 36, "B", C.blue, "start", 16, 700) + T(140, 36, "win rate: B wins both markets, A wins overall", C.dim, "start", 13), "Grouped bars where B beats A in each market but A wins overall");
    },
    benford: () => {
      const p = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => Math.log10(1 + 1 / d));
      return svg(H(250) + p.map((v, i) => bar(70 + i * 55, 250, 40, v * 600, i ? C.ink : C.or, i * .06) + T(90 + i * 55, 272, i + 1, C.dim, "middle") + T(90 + i * 55, 242 - v * 600, (v * 100).toFixed(0) + "%", i ? C.dim : C.or, "middle", 12, 700)).join("") + T(60, 36, "how often each first digit appears", C.dim), "Bars of first-digit frequency falling from 30% for 1 to 5% for 9");
    },
    regress: () => {
      const g = gaussR(rng(51)); let s = "";
      for (let i = 0; i < 70; i++) { const x = g(), y = .35 * x + .9 * g(); s += `<circle cx="${300 + x * 70}" cy="${150 - y * 55}" r="4" fill="${C.ink}" opacity=".55"/>`; }
      return svg(s + `<line x1="90" y1="${150 + 3 * 55}" x2="510" y2="${150 - 3 * 55}" stroke="${C.dim}" stroke-dasharray="6 6"/>` + L([[90, 150 + 1.05 * 55], [510, 150 - 1.05 * 55]], C.or, 3.5) + T(60, 40, "this year's return → next year's", C.dim) + T(50, 62, "dashed: if results fully repeated", C.dim, "start", 11) + T(560, 285, "what actually happens: pulled to the middle", C.or, "end"), "Scatter of this year versus next year with a flatter fitted line");
    },
    barbell: () => svg(`<rect x="110" y="146" width="380" height="10" fill="${C.dim}"/>` + `<rect class="grow" x="60" y="60" width="70" height="180" rx="8" fill="${C.good}"/><rect class="grow" style="animation-delay:.2s" x="470" y="110" width="40" height="80" rx="6" fill="${C.or}"/>` + T(95, 262, "90% very safe", C.good, "middle", 14, 700) + T(490, 212, "10% wild bets", C.or, "middle", 14, 700) + T(300, 136, "nothing in the middle", C.dim, "middle"), "A barbell with a big safe weight and a small risky weight"),
    cluster: () => {
      const g = gaussR(rng(61)); let v = .01, s = "";
      for (let t = 0; t < 100; t++) { if (t === 40) v = .06; v = Math.sqrt(.00001 + .12 * (v * g()) ** 2 + .86 * v * v); const r = Math.abs(v * g()); s += bar(50 + t * 5.1, 250, 3.4, Math.min(200, r * 2600), r > .05 ? C.red : C.or); }
      return svg(H(250) + s + T(60, 40, "size of each day's move", C.dim) + T(260, 285, "wild days arrive in packs", C.red, "middle"), "Daily move sizes: quiet, then a burst of big days, then calming");
    },
    merger: () => {
      const a = Array.from({ length: 80 }, (_, i) => 480 + i * .25 + Math.sin(i * .7) * 1.5), y = v => 250 - (v - 360) * 1.25;
      return svg(`<line x1="50" x2="560" y1="${y(500)}" y2="${y(500)}" stroke="${C.good}" stroke-dasharray="6 5"/>` + T(560, y(500) - 8, "deal price ₹500", C.good, "end") + L(a.map((v, i) => [50 + i * 5, y(v)]), C.or, 3.5) + L([[445, y(500)], [470, y(500)]], C.good, 3.5) + L([[445, y(a.at(-1))], [470, y(380)], [560, y(378)]], C.red, 3, 'stroke-dasharray="7 6"') + T(60, y(480) + 26, "trades at ₹480", C.or) + T(560, y(380) + 22, "if the deal breaks: ₹380", C.red, "end"), "Price creeping towards the deal price, with a dashed drop if the deal fails");
    },
    walk: () => {
      const a = walk(71, 80, .1, 1.5), b = walk(73, 80, .1, 1.5);
      return svg(L(map(a, 40, 280, 250, 60), C.or, 3) + L(map(b, 320, 560, 250, 60), C.ink, 3) + V(300, C.grid) + T(160, 40, "real market?", C.or, "middle") + T(440, 40, "coin flips?", C.ink, "middle") + T(300, 285, "(both are coin flips)", C.dim, "middle", 12), "Two charts side by side; both are random walks");
    }
  };

  // ---------- the 25 cheat codes ----------
  const CODES = [
    { id: "kelly", t: "Kelly Criterion", cat: "Risk", lvl: 2, ill: "kelly", tags: "bet sizing position size thorp growth", rel: ["coin-flip", "kelly-sizer"], reel: 1,
      hook: "There's a perfect bet size. Bet more than it, and you grow slower, not faster.",
      idea: "Kelly is a formula for how much of your money to put on a bet that has an edge. Bet too little and your edge barely grows your money. Bet too much and the losses compound faster than the wins.",
      formula: "f* = p − (1 − p) ÷ b   (p = win rate, b = win ÷ loss)",
      ex: "A coin lands heads 60% of the time and pays 1:1. Kelly says bet 20% of your money each flip. Bet 40% instead and your typical long-run result is about the same as betting nothing.",
      catch: "Kelly assumes you know your true win rate. You never do. That's why professionals bet half Kelly or less.",
      take: "Size is a strategy. The right edge with the wrong size still loses." },
    { id: "fat-tails", t: "Fat Tails", cat: "Stats", lvl: 1, ill: "tails", tags: "crash kurtosis bell curve normal distribution extreme", rel: ["real-or-random", "monte-carlo"], reel: 1,
      hook: "Markets crash far more often than the bell curve says they should.",
      idea: "A bell curve says huge market days are almost impossible. Real returns have fat tails: giant up and down days keep showing up, again and again.",
      ex: "On 19 October 1987 the Dow fell 22.6% in a single day. A bell curve fitted to normal times calls that practically impossible. It happened on a Monday.",
      catch: "Risk models built on the bell curve look safest right before they fail.",
      take: "Size every bet as if the 'impossible' day is coming. It is." },
    { id: "volatility-drag", t: "Volatility Drag", cat: "Risk", lvl: 1, ill: "voldrag", tags: "compounding leverage leveraged etf geometric arithmetic", rel: ["vol-drag"], reel: 1,
      hook: "+50% then −50% isn't zero. It's −25%.",
      idea: "A loss hurts more than an equal gain helps, because the gain is calculated on a smaller amount. The more something swings, the more value leaks out over time.",
      formula: "growth ≈ average return − volatility² ÷ 2",
      ex: "₹100 goes up 50% to ₹150, then down 50% to ₹75. The 'average' return is 0%, but you've lost a quarter of your money.",
      catch: "Leverage multiplies the swings, so the leak grows with the square of it. A 3x fund can lose money in a year the index goes nowhere.",
      take: "Smoother returns compound better. Volatility isn't free." },
    { id: "ergodicity", t: "Ergodicity", cat: "Probability", lvl: 3, ill: "ergodic", tags: "time average ensemble average peters taleb ruin", rel: ["risk-of-ruin", "coin-flip"],
      hook: "A bet can make the average person richer and you poorer.",
      idea: "Averaging across a crowd is not the same as averaging across your one life. You only get one timeline, and if it hits zero you can't come back.",
      ex: "Coin flip: heads +50%, tails −40%. Across 1,000 players the average grows 5% per flip. But one player who keeps playing almost always shrinks, because one win and one loss leave you at 1.5 × 0.6 = 0.9.",
      catch: "Most finance advice quotes the crowd average. Your life is the time average.",
      take: "Avoid anything that can wipe you out, however good its 'expected value' looks." },
    { id: "survivorship-bias", t: "Survivorship Bias", cat: "Biases", lvl: 1, ill: "survivors", tags: "wald planes funds backtest dead stocks", rel: ["walds-plane", "spot-the-genius"], reel: 1,
      hook: "You only see the winners, because the losers left the room.",
      idea: "When failures quietly disappear from the data, whatever is left looks far better than reality.",
      ex: "Fund ads show the funds that are still alive. The ones that closed after bad years aren't in the brochure. In WWII, Abraham Wald pointed out that bullet holes on returning planes showed where a plane could be hit and still fly home.",
      catch: "Backtests run on today's index members silently skip every company that went bust along the way.",
      take: "Always ask: what am I not seeing, and why?" },
    { id: "pairs-trading", t: "Pairs Trading", cat: "Strategies", lvl: 2, ill: "pairs", tags: "spread mean reversion z-score market neutral", rel: ["pairs-trader"], reel: 1,
      hook: "Two stocks on a rubber band. Bet on the snap back.",
      idea: "Find two stocks that usually move together. When the gap between them stretches unusually wide, short the expensive one, buy the cheap one, and wait for the gap to close.",
      ex: "Two IT companies usually trade within 1% of each other. Suddenly they're 3% apart. You bet on the gap closing, not on whether the market goes up or down.",
      catch: "Sometimes the band breaks: a merger, a lost client, a scandal. The gap never comes back, which is why every pairs trade needs a stop.",
      take: "Small, steady wins while the relationship holds. Respect the day it doesn't." },
    { id: "37-percent-rule", t: "The 37% Rule", cat: "Probability", lvl: 1, ill: "stop37", tags: "optimal stopping secretary problem decision", rel: ["37-percent-rule"], reel: 1,
      hook: "Look at the first 37%. Then take the first one better than all of them.",
      idea: "When options arrive one at a time and you can't go back (flats, job candidates, even partners), the best plan is to look without committing for the first 37%, then grab the first one that beats everything you've seen.",
      ex: "20 flats: skip the first 7, then take the next flat that beats them all. You land the very best one about 38% of the time. Picking at random: 5%.",
      catch: "It still misses the best most of the time. It's just better than every other strategy without extra information.",
      take: "Explore first, then commit. Don't marry the first option, don't wait forever." },
    { id: "martingale", t: "Martingale", cat: "Strategies", lvl: 1, ill: "double", tags: "doubling down roulette averaging down casino", rel: ["martingale"], reel: 1,
      hook: "Double after every loss. Win small, often. Lose everything, once.",
      idea: "Bet ₹100. Lose? Bet ₹200. Lose again? ₹400. The first win gets back every loss plus ₹100. It feels like it can't fail.",
      ex: "Six losses in a row on red costs ₹6,300, and the next bet would be ₹6,400. At a roulette table that streak happens about 1.8% of the time per round, so over a long night it's likely.",
      catch: "Table limits and empty wallets stop the doubling. Averaging down on a falling stock is the same trap.",
      take: "Hiding risk isn't removing it. It's just waiting for you." },
    { id: "gamblers-ruin", t: "Gambler's Ruin", cat: "Probability", lvl: 2, ill: "ruin", tags: "casino house edge bankroll random walk", rel: ["martingale", "risk-of-ruin"], reel: 1,
      hook: "Keep playing a slightly unfair game and you will go broke. Not maybe. Will.",
      idea: "If the odds are even a little against you and there's no point where you stop, the chance of eventually losing everything goes to 100%.",
      ex: "Bet ₹100 at a time on red at roulette, where you win 18 times in 37. Start with ₹1,000 against a casino with endless money and keep going: you will hit zero. Even a perfectly fair coin ruins you against an opponent who can't run out.",
      catch: "The casino doesn't need a big edge. It just needs you to keep playing.",
      take: "Edge decides the direction. Bankroll and stopping decide whether you survive." },
    { id: "monty-hall", t: "Monty Hall Problem", cat: "Probability", lvl: 1, ill: "doors", tags: "conditional probability doors switch game show", rel: ["monty-hall"],
      hook: "Switch doors. It doubles your odds.",
      idea: "You pick one of three doors. The host, who knows where the prize is, opens a goat door. Switching to the other closed door wins 2 times out of 3.",
      ex: "Your first pick had a 1 in 3 chance, and nothing the host does changes that. So the remaining 2 in 3 moves to the one door he left shut. With 100 doors and 98 opened, it's obvious.",
      catch: "It only works because the host knows and never reveals the prize. Random reveals would make it 50/50.",
      take: "When someone who knows more acts, update your odds." },
    { id: "black-swan", t: "Black Swans", cat: "Biases", lvl: 1, ill: "turkey", tags: "taleb turkey rare events tail risk", rel: ["turkey-day"], reel: 1,
      hook: "1,000 days of evidence the farmer loves you. Then day 1,001.",
      idea: "A black swan is a rare, huge event nobody's model expected, which everyone explains perfectly afterwards. Long calm streaks make you feel safest right before one.",
      ex: "Taleb's turkey is fed every day for 1,000 days. Its confidence in the farmer peaks at 99.9% on the day before Thanksgiving.",
      catch: "No amount of calm history proves tomorrow is safe.",
      take: "Keep some insurance (cash, stops, hedges) even when it looks pointless." },
    { id: "overfitting", t: "Backtest Overfitting", cat: "Biases", lvl: 2, ill: "overfit", tags: "data mining curve fitting optimisation p-hacking", rel: ["overfitter"], reel: 1,
      hook: "Torture the data long enough and it will confess.",
      idea: "Try enough settings on the same history and one will look amazing purely by luck. It fitted the noise, not a real pattern.",
      ex: "In our Overfitter game, testing 2,000+ moving-average settings on a pure random walk finds a backtest Sharpe ratio around 1.3. Live, those same winners average about zero.",
      catch: "The more versions you test, the more impressive a fake result looks.",
      take: "Keep data you never touched, count your tries, and demand a reason the edge exists." },
    { id: "sharpe-ratio", t: "Sharpe Ratio", cat: "Stats", lvl: 2, ill: "sharpe", tags: "risk adjusted return volatility performance", rel: ["overfitter"],
      hook: "Return per unit of pain.",
      idea: "The Sharpe ratio tells you how much extra return you earned for every unit of up-and-down you had to sit through.",
      formula: "Sharpe = (return − risk-free rate) ÷ volatility",
      ex: "With a 6% risk-free rate: Fund A returns 15% with 30% volatility, a Sharpe of 0.3. Fund B returns 12% with 10% volatility, a Sharpe of 0.6. B is the better ride.",
      catch: "Strategies that sell crash insurance show smooth returns and great Sharpe ratios, right until the crash. Volatility isn't the only risk.",
      take: "Judge returns by the ride, and check what the smooth ride is hiding." },
    { id: "win-rate-trap", t: "The Win-Rate Trap", cat: "Stats", lvl: 1, ill: "expect", tags: "expectancy expected value payoff risk reward", rel: ["risk-of-ruin"], reel: 1,
      hook: "A 40% win rate can beat 80%.",
      idea: "What matters isn't how often you win, it's expectancy: how much you make on average per trade, wins and losses together.",
      formula: "expectancy = win rate × avg win − loss rate × avg loss",
      ex: "Trader A wins 80% of the time, makes ₹100 per win and loses ₹500 per loss: −₹20 per trade. Trader B wins 40%, makes ₹300, loses ₹100: +₹60 per trade.",
      catch: "High win rates feel great and often hide rare, big losses.",
      take: "Ask 'how much per trade', never 'how often'." },
    { id: "drawdown-math", t: "Drawdown Math", cat: "Risk", lvl: 1, ill: "drawdown", tags: "loss recovery compounding survival", rel: ["drawdown"],
      hook: "−50% needs +100% to get back.",
      idea: "A loss shrinks the base you recover from, so the climb back is always steeper than the fall. Small losses are cheap to fix; big ones become mountains.",
      formula: "gain needed = 1 ÷ (1 − loss) − 1",
      ex: "−10% needs +11%. −50% needs +100%. −90% needs +900%. At a solid 12% a year, climbing back from −50% takes about 6 years.",
      catch: "Big drawdowns also break you emotionally. Most people quit before they recover.",
      take: "Defence first. The best way to recover from −50% is never getting there." },
    { id: "monte-carlo", t: "Monte Carlo Simulation", cat: "Stats", lvl: 2, ill: "fan", tags: "simulation scenarios sip planning uncertainty ulam", rel: ["monte-carlo", "risk-of-ruin"], reel: 1,
      hook: "Don't predict one future. Simulate thousands.",
      idea: "Instead of assuming a smooth 12% a year, a Monte Carlo simulation replays your plan thousands of times with random good and bad years, so you see the whole range of outcomes.",
      ex: "Same SIP, same 12% average: the lucky and unlucky futures can end several times apart. The method is named after the Monte Carlo casino and was developed in the 1940s by Stanislaw Ulam and John von Neumann.",
      catch: "A simulation is only as good as its assumptions. Garbage in, beautiful fan chart out.",
      take: "Plan for the bad paths, not the average one." },
    { id: "correlation-crash", t: "Correlation Crash", cat: "Risk", lvl: 2, ill: "corr", tags: "diversification crisis panic portfolio", rel: ["monte-carlo"], reel: 1,
      hook: "Diversification works until you need it.",
      idea: "In calm times, different assets move fairly independently. In a panic, everyone sells everything at once, and correlations jump towards 1.",
      ex: "In March 2020, stocks across almost every country and sector fell together, and even gold dipped for a while as investors scrambled for cash.",
      catch: "A portfolio tested only in calm markets overestimates how safe it is.",
      take: "True diversification is what still works on the worst day." },
    { id: "momentum", t: "Momentum", cat: "Strategies", lvl: 1, ill: "momentum", tags: "trend following winners factor jegadeesh titman", rel: ["real-or-random"], reel: 1,
      hook: "Winners tend to keep winning. For a while.",
      idea: "Stocks that rose the most over the past 3 to 12 months have, on average, kept beating the market over the next few months. It's one of the most studied effects in finance.",
      ex: "Jegadeesh and Titman documented it in 1993: buying recent winners and selling recent losers made money in US stocks for decades. Similar effects show up in many markets.",
      catch: "Momentum crashes: when markets snap back from a bottom, last year's losers rocket and momentum strategies can lose a lot, fast, as in 2009.",
      take: "Trends are real, until the turn. Size for the turn." },
    { id: "simpsons-paradox", t: "Simpson's Paradox", cat: "Stats", lvl: 2, ill: "simpson", tags: "statistics aggregation groups misleading averages", rel: [], reel: 1,
      hook: "A strategy can win in every market and still lose overall.",
      idea: "A pattern that shows up in every group can flip when you add the groups together, because the groups are different sizes.",
      ex: "Strategy B beats A in bull markets (90% vs 80% win rate) and in bear markets (20% vs 10%). But A traded mostly in the bull market, so overall A wins 74% and B only 26%.",
      catch: "Any comparison that mixes groups of different sizes can lie with true numbers.",
      take: "Before trusting an average, split it by the groups inside it." },
    { id: "benfords-law", t: "Benford's Law", cat: "Stats", lvl: 1, ill: "benford", tags: "first digit fraud accounting forensic", rel: [], reel: 1,
      hook: "In real-world numbers, 1 is the first digit about 30% of the time.",
      idea: "In many natural datasets (populations, prices, company accounts) small first digits are far more common than big ones. 1 leads about 30% of the time; 9 only about 5%.",
      formula: "P(first digit d) = log₁₀(1 + 1/d)",
      ex: "Fraud investigators use it on accounts: people inventing numbers tend to spread first digits too evenly, which stands out against Benford's curve.",
      catch: "It only works for data spread across several orders of magnitude, not for things like heights or PIN codes.",
      take: "Even 'random' numbers have a shape. Fakes often get the shape wrong." },
    { id: "regression-to-the-mean", t: "Regression to the Mean", cat: "Biases", lvl: 1, ill: "regress", tags: "luck skill fund performance hot hand", rel: ["spot-the-genius"],
      hook: "This year's top fund is usually next year's average fund.",
      idea: "Extreme results are part skill, part luck. Luck doesn't repeat on schedule, so the next result is usually closer to average.",
      ex: "S&P's persistence scorecards keep finding that very few top-performing funds stay at the top year after year.",
      catch: "When a bad streak ends, don't credit your new trick. It was probably going to end anyway.",
      take: "Judge skill over many results, never on one hot streak." },
    { id: "barbell-strategy", t: "Barbell Strategy", cat: "Strategies", lvl: 1, ill: "barbell", tags: "taleb antifragile asymmetric safe risky allocation", rel: ["drawdown"], reel: 1,
      hook: "Be very safe and a little bit wild. Never medium.",
      idea: "Taleb's barbell puts most of your money (say 85–90%) in very safe assets and a small slice (10–15%) in high-risk, high-upside bets, with nothing in the middle.",
      ex: "Put ₹90 somewhere very safe and ₹10 into long shots. The worst case is losing about ₹10. The best case is the ₹10 multiplying many times.",
      catch: "The safe side has to be truly safe, and the wild side needs real, asymmetric upside, not just risk.",
      take: "Cap your downside, leave your upside open." },
    { id: "volatility-clustering", t: "Volatility Clustering", cat: "Stats", lvl: 2, ill: "cluster", tags: "garch engle mandelbrot regimes calm storm", rel: ["real-or-random"], reel: 1,
      hook: "Wild days come in packs.",
      idea: "Big market moves tend to be followed by more big moves, and calm by calm. Mandelbrot pointed this out in the 1960s; Robert Engle's ARCH models, which won him the 2003 Nobel, forecast it.",
      ex: "After the crash days of March 2020, huge daily swings kept coming for weeks before markets calmed down.",
      catch: "Long calm periods lure traders into bigger positions right before the next storm.",
      take: "Size by today's weather, not last month's." },
    { id: "merger-arbitrage", t: "Merger Arbitrage", cat: "Strategies", lvl: 2, ill: "merger", tags: "deal spread acquisition event driven", rel: [], reel: 1,
      hook: "Collect the gap between the deal price and the market price.",
      idea: "When company A agrees to buy B for ₹500 a share, B usually trades a little below that, because the deal might fail. Arbitrageurs buy the gap.",
      ex: "B trades at ₹480 with a ₹500 offer on the table. If the deal closes, you make ₹20, about 4.2%.",
      catch: "If the deal breaks, B can fall back to ₹380 overnight. Many small wins, the occasional huge loss.",
      take: "Know what you lose when the 'sure thing' isn't." },
    { id: "random-walk", t: "Random Walk", cat: "Stats", lvl: 1, ill: "walk", tags: "efficient markets bachelier malkiel noise charts", rel: ["real-or-random"],
      hook: "Day to day, prices look a lot like coin flips.",
      idea: "Louis Bachelier argued in 1900 that short-term price moves are close to random, and Burton Malkiel later popularised the idea. Trends and patterns show up even in pure noise.",
      ex: "Try telling real Nifty charts from coin-flip charts in our Real or Random game. It's harder than it looks.",
      catch: "Close to random isn't perfectly random: fat tails, volatility clustering and momentum are the cracks quants hunt for.",
      take: "If a pattern also shows up in random data, it isn't an edge yet." }
  ];
  window.CHEAT = { CODES, ILL };
})();
