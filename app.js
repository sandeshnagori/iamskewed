// The Skewed Arcade: shared core (sprites, sound hooks, effects, scores, achievements, router, charts)
window.Arcade = (() => {
  const S = window.SFX;
  // ---------- pixel art ----------
  const PAL = { o: "#F2F0EA", O: "#FF7A3D", P: "#C9531F", r: "#D34843", d: "#2E3037", D: "#1F2025", g: "#5B5D6A", B: "#5B9BFF", G: "#7BD389", y: "#FFD166",
    b: "#2E3037", s: "#1F2025", h: "#5B5D6A", k: "#EE814D", e: "#D34843", w: "#2D3241" };
  // the real @iamskewed swan, traced from the Instagram profile picture (24 x 19)
  const SWAN = [
    ".....ooooo...ooo........", "....obbbbbo....o........", "...obbebbbbo..o.........", ".ookkbbbbbbo............",
    "..oooobbbbbo..o.........", "......obbbbo............", ".......obbbbo...........", ".......obbbbo.......oo..",
    "......obbbbo.....ooohho.", "......obbbbo...oohhhbbho", "......obbbboooobbhbbbbbo", ".....obbbbbbbbbbbbhbbbbo",
    "....obbbbbbhbbbbbbbbbbbo", "....obbbbbhbbbbbbbbbbsbo", "....osbbbbbbbbbbbbbbsso.", ".....ossbbbbbbbbbbbsso..",
    "......oosssssssssssoo...", "........ooooooooooo.....", "ww.ww.ww.ww.ww.ww.ww.ww."];
  const grid = (w, h, fn) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => fn(x, y) || ".").join(""));
  const circle = (fn, r = 5.6) => grid(12, 12, (x, y) => { const dx = x - 5.5, dy = y - 5.5, d = Math.hypot(dx, dy); return d <= r ? fn(dx, dy, d, Math.atan2(dy, dx)) : null; });
  const SPR = {
    coin: ["...OOOOOO...", "..OyyyyyyO..", ".OyyyyyyyyO.", "OyyOyyyyOyyO", "OyyOyyyyOyyO", "OyyOOOOOOyyO", "OyyOyyyyOyyO", "OyyOyyyyOyyO", ".OyyyyyyyyO.", "..OyyyyyyO..", "...OOOOOO...", "............"],
    flat: [".....OO.....", "....OPPO....", "...OPPPPO...", "..OPPPPPPO..", ".OOOOOOOOOO.", "..dddddddd..", "..dyydyydd..", "..dyydyydd..", "..dddddddd..", "..dyyddood..", "..dddddood..", "oooooooooooo"],
    door: ["oooooooooooo", "oddddddddddo", "oddOOOOOdddo", "odOdddddOddo", "oddddddOdddo", "odddddOddddo", "oddddOddddyo", "oddddOdddddo", "oddddddddddo", "oddddOdddddo", "oddddddddddo", "oooooooooooo"],
    wheel: circle((dx, dy, d, a) => d > 4.3 ? "g" : d < 1.6 ? "y" : d < 2.2 ? "d" : (Math.floor((a + Math.PI) / (Math.PI / 6)) === 0 ? "G" : Math.floor((a + Math.PI) / (Math.PI / 6)) % 2 ? "r" : "D")),
    leg: ["........oo..", ".......oooo.", "........ooo.", ".......OO...", "......OOO...", "....OOOOO...", "...OOOOrO...", "..OOOOrOO...", "..OOOrOOO...", "..OOOOOO....", "...OOOO.....", "............"],
    trophy: ["..yyyyyyyy..", "yyyyyyyyyyyy", "y.yyyyyyyy.y", "y.yyOyyyyy.y", ".yyyyyyyyyy.", "..yyyyyyyy..", "...yyyyyy...", ".....yy.....", ".....yy.....", "....yyyy....", "...gggggg...", "...gggggg..."],
    candles: grid(12, 12, (x, y) => { const c = [[1, 2, 8, "G"], [4, 4, 9, "r"], [7, 1, 6, "G"], [10, 3, 10, "r"]]; for (const [cx, top, bot, col] of c) { if (x === cx || x === cx + 1) { if (y > top && y < bot - 1) return col; } if (x === cx && (y === top || y === bot - 1 || y === bot)) return "o"; } return null; }),
    pairs: grid(12, 12, (x, y) => { const a = Math.round(4 + 2 * Math.sin(x * .7)), b = Math.round(a + 3 + (x > 8 ? (x - 8) * 1.2 : 0)); return y === a ? "O" : y === b ? "o" : null; }),
    plane: [".....oo.....", ".....oo.....", "....oooo....", "oooooooooooo", "orooooooooro", "....oooo....", ".....or.....", ".....oo.....", ".....oo.....", "...oooooo...", "...orooro...", "............"],
    knob: circle((dx, dy, d) => { if (d > 4.6) return "g"; const t = (dx * .7 - dy * .7); if (Math.abs(dx * .7 + dy * .7) < .7 && t > 0 && t < 4.2) return "O"; return "d"; }),
    skull: ["...oooooo...", "..oooooooo..", ".oooooooooo.", ".ooddooddoo.", ".ooddooddoo.", ".oooooooooo.", "..oooddooo..", "...oooooo...", "...ododod...", "...oooooo...", "............", "............"],
    pie: circle((dx, dy, d, a) => d > 4.9 ? "o" : (a > -Math.PI / 2 && a < -Math.PI / 2 + Math.PI * 2 * .2) ? "O" : "d"),
    arrows: ["..rr....GG..", "..rr...GGGG.", "..rr..GGGGGG", "..rr....GG..", "rrrrrr..GG..", ".rrrr...GG..", "..rr....GG..", "............", "oooooooooooo", "............", "............", "............"],
    zig: grid(12, 12, (x, y) => { const v = [3, 1, 6, 3, 8, 5, 10, 7, 11, 9, 11, 10][x]; return y === v ? "O" : y === 6 ? (x % 2 ? "g" : null) : null; }),
    dice: ["............", ".oooooooooo.", ".oddooooddo.", ".oddooooddo.", ".oooooooooo.", ".ooooddoooo.", ".ooooddoooo.", ".oooooooooo.", ".oddooooddo.", ".oddooooddo.", ".oooooooooo.", "............"]
  };
  const sprite = (rows, cls = "", label = "") => {
    const W = rows[0].length, Hh = rows.length;
    const r = rows.map((row, y) => [...row.padEnd(W, ".")].map((c, x) => PAL[c] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${PAL[c]}"/>` : "").join("")).join("");
    return `<svg class="${cls}" viewBox="0 0 ${W} ${Hh}" shape-rendering="crispEdges" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${r}</svg>`;
  };
  const swan = (cls = "") => sprite(SWAN, "swan " + cls);

  // ---------- helpers ----------
  const fmt = v => (v < 0 ? "−₹" : "₹") + Math.round(Math.abs(v)).toLocaleString("en-IN");
  const pct = (v, d = 0) => (v < 0 ? "−" : "") + (Math.abs(v) * 100).toFixed(d) + "%";
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sayBox = id => `<div class="msg">${swan("talk")}<div class="say pix" id="${id}" aria-live="polite"></div></div>`;
  const bars = rows => `<div class="rows">${rows.map(([label, v, max, color, txt]) =>
    `<div class="row"><span>${label}</span><div class="bar"><i style="width:${Math.max(.5, Math.min(1, v / max) * 100)}%;background:${color}"></i></div><b>${txt}</b></div>`).join("")}</div>`;

  // typewriter speech with sound blips
  const typing = new WeakMap();
  function type(el, text) {
    if (!el) return;
    clearInterval(typing.get(el));
    el.setAttribute("aria-label", text);
    if (reduced()) { el.textContent = text; return; }
    let i = 0; el.textContent = "";
    const swanEl = el.parentElement && el.parentElement.querySelector(".swan"); if (swanEl) swanEl.classList.add("speaking");
    const t = setInterval(() => {
      i += 2; el.textContent = text.slice(0, i);
      if (i % 6 === 0) S.play("blip");
      if (i >= text.length) { clearInterval(t); el.textContent = text; if (swanEl) swanEl.classList.remove("speaking"); }
    }, 18);
    typing.set(el, t);
  }
  function shake(el = document.body) { if (reduced()) return; el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); }
  function count(el, from, to, f = v => Math.round(v), ms = 600) {
    if (reduced()) { el.textContent = f(to); return; }
    const t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / ms), e = 1 - (1 - k) ** 3; el.textContent = f(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  // pixel confetti
  let fxc = null;
  function burst(x = innerWidth / 2, y = innerHeight / 3, n = 70) {
    if (reduced()) return;
    if (!fxc) { fxc = document.createElement("canvas"); fxc.className = "fx"; document.body.appendChild(fxc); }
    const d = devicePixelRatio || 1; fxc.width = innerWidth * d; fxc.height = innerHeight * d;
    const c = fxc.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0);
    const cols = ["#FF7A3D", "#F2F0EA", "#FFD166", "#7BD389", "#5B9BFF"];
    const ps = Array.from({ length: n }, () => ({ x, y, vx: (Math.random() - .5) * 9, vy: -Math.random() * 9 - 3, s: 4 + rnd(4), c: cols[rnd(5)], life: 1 }));
    const t0 = performance.now();
    (function frame(now) {
      c.clearRect(0, 0, innerWidth, innerHeight);
      ps.forEach(p => { p.vy += .32; p.x += p.vx; p.y += p.vy; c.fillStyle = p.c; c.globalAlpha = Math.max(0, 1 - (now - t0) / 1400); c.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); });
      if (now - t0 < 1400) requestAnimationFrame(frame); else c.clearRect(0, 0, innerWidth, innerHeight);
    })(t0);
  }


  // ---------- lab kit: labelled sliders + readouts ----------
  const slider = (id, label, { min, max, step, value, f = v => v }) =>
    `<label class="kn"><span>${label}</span><b id="${id}-v">${f(value)}</b><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}" data-f="${id}"></label>`;
  function bindSliders(root, fmts, cb) {
    let last = 0, raf = 0;
    const read = () => Object.fromEntries(Object.keys(fmts).map(k => [k, +root.querySelector("#" + k).value]));
    const paint = () => { const v = read(); Object.entries(fmts).forEach(([k, f]) => root.querySelector("#" + k + "-v").textContent = f(v[k])); return v; };
    Object.keys(fmts).forEach(k => root.querySelector("#" + k).addEventListener("input", () => {
      if (performance.now() - last > 60) { last = performance.now(); S.play("tick"); }
      paint(); cancelAnimationFrame(raf); raf = requestAnimationFrame(() => cb(read()));
    }));
    const set = vals => { Object.entries(vals).forEach(([k, v]) => { const el = root.querySelector("#" + k); if (el) el.value = v; }); cb(paint()); };
    cb(paint());
    return { read, set };
  }
  // ---------- canvas line chart ----------
  function chart(cv, { series, N, min, max, log = false, guides = [], vlines = [] }) {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const d = devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d;
    const x = cv.getContext("2d"); x.scale(d, d);
    const W = r.width, H = r.height, p = 10;
    const f = v => log ? Math.log10(Math.max(v, min)) : v, lo = f(min), hi = f(max);
    const Y = v => H - p - (f(Math.max(min, Math.min(max, v))) - lo) / (hi - lo) * (H - 2 * p);
    const X = i => p + i / N * (W - 2 * p);
    x.font = "11px 'JetBrains Mono', monospace";
    guides.forEach(([v, t, c]) => {
      x.strokeStyle = c || "#2A2D36"; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(p, Y(v)); x.lineTo(W - p, Y(v)); x.stroke();
      x.setLineDash([]); x.fillStyle = c || "#9A9AA3"; x.fillText(t, W - p - x.measureText(t).width, Y(v) - 4);
    });
    vlines.forEach(([i, t, c]) => {
      x.strokeStyle = c || "#9A9AA3"; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(X(i), p); x.lineTo(X(i), H - p); x.stroke();
      x.setLineDash([]); x.fillStyle = c || "#9A9AA3"; x.fillText(t, Math.min(X(i) + 4, W - p - x.measureText(t).width), p + 12);
    });
    series.forEach(s => {
      if (!s.data.length) return;
      x.strokeStyle = s.color; x.lineWidth = s.width || 2; x.setLineDash(s.dash || []); x.globalAlpha = s.alpha ?? 1; x.lineJoin = "round";
      x.beginPath(); let pen = false;
      s.data.forEach((v, i) => { if (v == null || Number.isNaN(v)) { pen = false; return; } if (pen) x.lineTo(X(i), Y(v)); else { x.moveTo(X(i), Y(v)); pen = true; } });
      x.stroke();
    });
    x.globalAlpha = 1; x.setLineDash([]);
    return { x, X, Y, W, H };
  }

  // ---------- saved progress (this browser only) ----------
  const KEY = "skewed.v1";
  let SAVE = { best: {}, plays: {}, ach: {}, n: {}, hi: {}, hist: {}, last: {}, eggs: {} };
  try { SAVE = Object.assign(SAVE, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  ["hi", "hist", "last", "eggs", "read"].forEach(k => SAVE[k] = SAVE[k] || {});
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) {} };
  const ACH = [
    ["kelly", "Kelly Disciple", "Finish the Coin Flip Challenge with ₹20,000 or more"],
    ["cap", "Max Payout", "Hit the ₹25,000 cap in the Coin Flip Challenge"],
    ["bust", "Learned It the Hard Way", "Go bust at the coin table or the roulette table"],
    ["flat", "House Hunter", "Find the best flat at least twice in one 37% Rule run"],
    ["switch", "Switch Hitter", "Win 5 Monty Hall games by switching"],
    ["walk", "Walked Away", "Leave the Martingale table richer than you came"],
    ["turkey", "Paranoid Turkey", "Survive Thanksgiving with the hatch open"],
    ["scout", "Talent Scout", "Find at least one genuinely skilled fund manager"],
    ["chart", "Not Fooled", "Score 8 or more out of 10 in Real or Random"],
    ["pairs", "Survived the Break", "Finish a Pairs Trader year in profit"],
    ["wald", "Wald Would Hire You", "Find the armour plan that brings home the most planes"],
    ["honest", "Honest Backtester", "Go live in The Overfitter after testing 3 settings or fewer"],
    ["regular", "Arcade Regular", "Play all 10 games"],
    ["reader", "Bookworm", "Read 10 Cheat Codes"],
    ["hunter", "Cheat Code Hunter", "Find 3 hidden keyboard cheat codes"]];
  let toastBox = null;
  function toast(title, sub, icon = "trophy") {
    if (!toastBox) { toastBox = document.createElement("div"); toastBox.className = "toasts"; toastBox.setAttribute("aria-live", "polite"); document.body.appendChild(toastBox); }
    const t = document.createElement("div"); t.className = "toast";
    t.innerHTML = `${sprite(SPR[icon])}<div><b class="pix">${title}</b><span>${sub}</span></div>`;
    toastBox.appendChild(t); setTimeout(() => t.classList.add("out"), 3400); setTimeout(() => t.remove(), 3900);
  }
  function unlock(k) {
    if (SAVE.ach[k]) return; const a = ACH.find(a => a[0] === k); if (!a) return;
    SAVE.ach[k] = Date.now(); persist(); S.play("unlock"); toast("Achievement: " + a[1], a[2]);
  }
  function bump(k, by = 1) { SAVE.n[k] = (SAVE.n[k] || 0) + by; persist(); return SAVE.n[k]; }
  // report a finished game: returns true when it's a new best
  let pending = null;
  function result(id, score) {
    SAVE.plays[id] = (SAVE.plays[id] || 0) + 1;
    SAVE.last[id] = score; (SAVE.hist[id] = SAVE.hist[id] || []).push(score); if (SAVE.hist[id].length > 30) SAVE.hist[id].shift();
    pending = { id, score };
    const prev = SAVE.best[id], isBest = prev == null || score > prev;
    if (isBest) SAVE.best[id] = score;
    persist();
    if (ARC.every(g => SAVE.plays[g.id])) unlock("regular");
    if (isBest && prev != null) { S.play("jackpot"); burst(); toast("New high score!", ARC.find(g => g.id === id).t + ": " + ARC.find(g => g.id === id).best(score), "coin"); }
    return isBest && prev != null;
  }

  // ---------- catalogue ----------
  const GAMES = {};
  const register = g => { GAMES[g.id] = g; };
  const ARC = [
    { id: "coin-flip", t: "Coin Flip Challenge", d: "A coin that lands heads 60% of the time. ₹2,500. 300 flips. Most smart people still go bust.", spr: "coin", m: "#FFD166", best: v => fmt(v), reel: "Kelly Criterion" , sh: v => `I turned ₹2,500 into ${fmt(v)} betting on a 60% coin.` },
    { id: "37-percent-rule", t: "The 37% Rule", d: "20 flats, one at a time, no going back. When do you stop looking?", spr: "flat", m: "#FF7A3D", best: v => v + "/5 best flats", reel: "37% Rule" , sh: v => `I found the best flat ${v} times out of 5 using (or ignoring) the 37% rule.`, noHi: 0 },
    { id: "monty-hall", t: "Monty Hall Doors", d: "Pick a door. The host opens a goat. Stay or switch? Your gut is wrong.", spr: "door", m: "#5B9BFF", best: v => v + " switch wins" , sh: v => `I've won ${v} games of Monty Hall by switching doors.`, noHi: 1 },
    { id: "martingale", t: "Martingale Machine", d: "Double after every loss. Can't lose, right? Until the table limit.", spr: "wheel", m: "#D34843", best: v => fmt(v), reel: "Martingale" , sh: v => `I walked away from the Martingale Machine with ${fmt(v)} (started with ₹10,000).` },
    { id: "turkey-day", t: "Turkey Day", d: "1,000 days of free food. Trust at 99.9%. What could go wrong?", spr: "leg", m: "#FF7A3D", best: v => v.toLocaleString("en-IN") + " grain", reel: "Taleb's Turkey" , sh: v => `My turkey banked ${v.toLocaleString("en-IN")} grain before Thanksgiving.` },
    { id: "spot-the-genius", t: "Spot the Genius", d: "1,000 fund managers, 10 years. Pick the genius. Then meet the coin.", spr: "trophy", m: "#FFD166", best: v => v + " skilled found", reel: "Monkey vs Fund Manager" , sh: v => `I spotted ${v} truly skilled fund managers out of 1,000 (the rest were lucky coins).` },
    { id: "real-or-random", t: "Real or Random?", d: "Real Nifty, Bitcoin, Reliance… or a coin-flip walk? Tell them apart.", spr: "candles", m: "#7BD389", best: v => v + "/10" , sh: v => `I told real market charts from random ones ${v} times out of 10.` },
    { id: "pairs-trader", t: "Pairs Trader", d: "Two stocks on a rubber band. Trade the stretch. Watch out for the snap.", spr: "pairs", m: "#F2F0EA", best: v => (v >= 0 ? "+" : "") + fmt(v), reel: "Pairs Trading" , sh: v => `I finished a year of pairs trading at ${(v >= 0 ? "+" : "") + fmt(v)}, structural break included.` },
    { id: "walds-plane", t: "Wald's Plane", d: "Bombers come home full of holes. Where do you add armour?", spr: "plane", m: "#5B9BFF", best: v => v + "/1,000 home", reel: "Missing Bullet Holes" , sh: v => `I armoured the bombers like Abraham Wald and brought ${v} of 1,000 home.` },
    { id: "overfitter", t: "The Overfitter", d: "Tune the knobs to a perfect backtest. Then press Go Live.", spr: "knob", m: "#D34843", best: v => (v >= 0 ? "+" : "") + pct(v / 100, 1) + " live", reel: "Backtest Overfitting" , sh: v => `My "perfect" backtest went live and returned ${(v >= 0 ? "+" : "") + pct(v / 100, 1)}.` }];
  const LAB = [
    { id: "risk-of-ruin", t: "Risk-of-Ruin Simulator", spr: "skull" }, { id: "kelly-sizer", t: "Position Size & Kelly", spr: "pie" },
    { id: "drawdown", t: "Drawdown Recovery", spr: "arrows" }, { id: "vol-drag", t: "Volatility Drag", spr: "zig" }, { id: "monte-carlo", t: "Monte Carlo Equity Curves", spr: "dice" }];
  const LABS = {}; const registerLab = l => { LABS[l.id] = l; };
  const TICKER = [["KELLY BET", "20.0%", 1], ["MARTINGALE", "−₹6,300", 0], ["TURKEY TRUST", "99.90%", 1], ["37% RULE", "38.4%", 1], ["MONTY SWITCH", "66.7%", 1], ["COIN-FLIP GENIUSES", "≈1 / 1,000", 0], ["−50% NEEDS", "+100%", 0], ["BACKTEST SHARPE", "1.28 → −0.04", 0], ["WALD ARMOUR", "+119 PLANES", 1], ["+50% −50%", "−25%", 0], ["NIFTY KURTOSIS", "5.0", 1], ["PAIRS NO-STOP", "LOSES 93%", 0]];
  const ATTRACT = ["60% COIN. 28% WENT BUST.", "SWITCH. ALWAYS SWITCH.", "DAY 1,001 IS COMING.", "1 IN 1,024 GENIUSES IS A COIN.", "−50% NEEDS +100%.", "THE TAILS ARE WHERE THE STORY IS."];

  // ---------- homepage ----------
  function cab(g, i) {
    const live = GAMES[g.id], b = SAVE.best[g.id];
    const meta = live ? (b != null ? `<span class="best">BEST ${g.best(b)}</span>` : `<span class="new">NOT PLAYED</span>`) : `<span class="new">COMING SOON</span>`;
    return `<a class="cab${i === 0 || g.id === "pairs-trader" ? " big" : ""}${live ? "" : " off"}" href="${live ? "#" + g.id : "#lab"}" style="--m:${g.m || "#5B5D6A"}" data-sfx="hover">
      <div class="cab-top pix"><span>CAB ${String(i + 1).padStart(2, "0")}</span>${g.reel ? `<span class="reel">ON INSTA</span>` : ""}</div>
      <div class="cab-scr">${sprite(SPR[g.spr], "spr")}<span class="ps pix">PRESS START</span></div>
      <div class="cab-body"><h3>${g.t}</h3><p>${g.d}</p><div class="cab-meta mono">${meta}</div></div></a>`;
  }
  function renderHome() {
    document.getElementById("arcade-grid").innerHTML = ARC.map(cab).join("");
    document.getElementById("lab-list").innerHTML = LAB.map(l => {
      const live = LABS[l.id];
      return live ? `<a class="tool" href="#${l.id}" data-sfx="hover">${sprite(SPR[l.spr])}<div><b>${l.t}</b><span>${live.d}</span></div><i class="mono">OPEN →</i></a>`
        : `<div class="tool off">${sprite(SPR[l.spr])}<div><b>${l.t}</b><span class="mono">on the workbench</span></div><i class="mono">SOON</i></div>`;
    }).join("");
    const played = ARC.filter(g => SAVE.plays[g.id]).length, got = ACH.filter(a => SAVE.ach[a[0]]).length;
    document.getElementById("player").innerHTML = `
      <div class="pc-head"><div><span class="mono">YOUR RUN · SAVED IN THIS BROWSER</span><h3><span id="pc-played">${played}</span>/10 games played · <span>${got}</span>/${ACH.length} achievements</h3></div></div>
      <div class="badges">${ACH.map(([k, n, d]) => `<div class="badge ${SAVE.ach[k] ? "on" : ""}" title="${d}">${sprite(SPR.trophy)}<b>${n}</b><span>${d}</span></div>`).join("")}</div>`;
    document.querySelectorAll(".swan-slot").forEach(s => s.innerHTML = swan(s.dataset.cls || ""));
  }
  function ticker() {
    const html = TICKER.map(([k, v, up]) => `<span>${k} <b class="${up ? "up" : "dn"}">${v} ${up ? "▲" : "▼"}</b></span>`).join("");
    const t = document.getElementById("ticker"); if (t) t.innerHTML = `<div class="tk-run">${html}${html}</div>`;
  }
  function attract() {
    const el = document.getElementById("attract"); if (!el) return; let k = 0;
    setInterval(() => { k = (k + 1) % ATTRACT.length; el.classList.remove("in"); void el.offsetWidth; el.textContent = ATTRACT[k]; el.classList.add("in"); }, 3200);
    el.textContent = ATTRACT[0];
  }
  function randomGame() {
    const unplayed = ARC.filter(g => GAMES[g.id] && !SAVE.plays[g.id]), pool = unplayed.length ? unplayed : ARC.filter(g => GAMES[g.id]);
    S.play("start"); setTimeout(() => location.hash = pool[rnd(pool.length)].id, 350);
  }

  // ---------- cheat codes ----------
  const CH = window.CHEAT || { CODES: [], ILL: {} };
  const CATC = { Risk: "#D34843", Probability: "#5B9BFF", Strategies: "#FF7A3D", Biases: "#FFD166", Stats: "#7BD389", Options: "#C08BFF", Markets: "#5BD6D6" };
  let codeCat = "All", codeQ = "";
  const norm = s => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9% ]/g, " ");
  function renderCodes() {
    const grid = document.getElementById("code-grid"); if (!grid) return;
    const words = norm(codeQ).split(/\s+/).filter(Boolean);
    const hits = CH.CODES.filter(c => (codeCat === "All" || c.cat === codeCat) && words.every(w => norm([c.t, c.tags, c.cat, c.hook, c.idea, c.ex, c.catch, c.take].join(" ")).includes(w)));
    const read = SAVE.read || {};
    grid.innerHTML = hits.map(c => `<a class="ctile" href="#code-${c.id}" data-sfx="hover"><div class="cthumb">${CH.draw(c.ill)}</div><div class="cb"><div class="ctop mono"><span class="tag" style="--c:${CATC[c.cat]}">${c.cat}</span><span>${"●".repeat(c.lvl)}${"○".repeat(3 - c.lvl)}</span>${read[c.id] ? `<span class="done">READ ✓</span>` : ""}</div><h3>${c.t}</h3><p>${c.hook}</p></div></a>`).join("")
      || `<div class="empty">${swan()}<p>No cheat code for "<b></b>" yet. Tell <a href="https://instagram.com/iamskewed">@iamskewed</a> what to explain next.</p></div>`;
    const em = grid.querySelector(".empty b"); if (em) em.textContent = codeQ;
    document.getElementById("code-count").textContent = `${hits.length} of ${CH.CODES.length} cheat codes${codeCat !== "All" ? " · " + codeCat : ""}`;
  }
  function codesUI() {
    const q = document.getElementById("code-q"), cats = document.getElementById("code-cats"); if (!q) return;
    cats.innerHTML = ["All", ...Object.keys(CATC)].map(c => `<button class="chip${c === "All" ? " on" : ""}" data-c="${c}">${c}</button>`).join("");
    cats.onclick = e => { const b = e.target.closest("[data-c]"); if (!b) return; codeCat = b.dataset.c; cats.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === b)); renderCodes(); };
    let last = 0; q.addEventListener("input", () => { codeQ = q.value; if (performance.now() - last > 80) { last = performance.now(); S.play("tick"); } renderCodes(); });
    addEventListener("keydown", e => { if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !q.offsetParent && window.HOME) { e.preventDefault(); HOME.openSearch(); return; } if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && q.offsetParent) { e.preventDefault(); q.focus(); document.getElementById("codes").scrollIntoView({ behavior: "smooth" }); } });
  }
  const LINK = id => { const g = ARC.find(a => a.id === id); if (g) return `<a class="btn" href="#${id}">Play: ${g.t}</a>`; const l = LAB.find(a => a.id === id); return l ? `<a class="btn ghost" href="#${id}">Try: ${l.t}</a>` : ""; };
  function codePage(c) {
    const i = CH.CODES.indexOf(c), prev = CH.CODES[(i - 1 + CH.CODES.length) % CH.CODES.length], next = CH.CODES[(i + 1) % CH.CODES.length];
    const D = (CH.DEEP && CH.DEEP[c.id]) || {};
    const words = [c.hook, c.idea, c.ex, c.catch, c.take, D.how || "", (D.use || []).join(" "), (D.mistakes || []).join(" "), D.india || ""].join(" ").split(/\s+/).length, mins = Math.max(1, Math.round(words / 180));
    const li = a => `<ul class="pts">${a.map(x => `<li>${x}</li>`).join("")}</ul>`;
    const more = CH.CODES.filter(x => x.cat === c.cat && x !== c).slice(0, 5);
    return `<section class="band code"><div class="wrap">
      <div class="hud mono"><a class="back" href="#codes">← Cheat Codes</a><span>CODE ${String(i + 1).padStart(2, "0")}</span><span class="tag" style="--c:${CATC[c.cat]}">${c.cat}</span><span>${"●".repeat(c.lvl)}${"○".repeat(3 - c.lvl)} ${["", "easy", "medium", "brainy"][c.lvl]}</span><span>${mins} min read</span></div>
      <div class="code-grid"><article>
        <h1>${c.t}</h1><p class="hook">${c.hook}</p>
        <figure class="ill-card">${CH.draw(c.ill)}</figure>
        <div class="blk"><span class="k mono">01 · THE IDEA</span><p>${c.idea}</p>${c.formula ? `<div class="formula mono">${c.formula}</div>` : ""}</div>
        ${D.how ? `<div class="blk"><span class="k mono">02 · HOW IT WORKS</span>${D.how.split("\n\n").map(p => `<p>${p}</p>`).join("")}</div>` : ""}
        <div class="blk"><span class="k mono">${D.how ? "03" : "02"} · IN NUMBERS</span><p>${c.ex}</p></div>
        ${D.use ? `<div class="blk"><span class="k mono">04 · IN PRACTICE</span>${li(D.use)}</div>` : ""}
        ${D.india ? `<div class="blk"><span class="k mono">05 · IN INDIA</span><p>${D.india}</p></div>` : ""}
        ${D.mistakes ? `<div class="blk"><span class="k mono">COMMON MISTAKES</span>${li(D.mistakes)}</div>` : ""}
        <div class="blk catch"><span class="k mono">THE CATCH</span><p>${c.catch}</p></div>
        ${sayBox("code-say")}
        ${c.reel ? `<div class="btns" style="margin-top:18px"><a class="btn ghost" href="https://instagram.com/iamskewed">More on Instagram ↗</a></div>` : ""}
        <nav class="pn"><a href="#code-${prev.id}" data-sfx="hover"><span class="mono">← PREVIOUS</span><b>${prev.t}</b></a><a href="#code-${next.id}" data-sfx="hover"><span class="mono">NEXT →</span><b>${next.t}</b></a></nav>
      </article>
      <aside class="panel rules"><h2>More ${c.cat.toLowerCase()} codes</h2><div class="more">${more.map(x => `<a href="#code-${x.id}" data-sfx="hover"><b>${x.t}</b><span>${x.hook}</span></a>`).join("")}</div><div class="study">Plain-English explainers from the @iamskewed reels. Educational only, not investment advice.</div></aside>
      </div></div></section>`;
  }

  // ---------- boot screen ----------
  function boot() {
    let seen = false; try { seen = sessionStorage.getItem("skewed.boot") === "1"; } catch (e) {}
    const b = document.getElementById("boot"); if (!b) return;
    const go = () => { S.unlock(); S.play("coin"); b.classList.add("gone"); setTimeout(() => b.remove(), 450); try { sessionStorage.setItem("skewed.boot", "1"); } catch (e) {} };
    if (seen) { b.remove(); addEventListener("pointerdown", () => S.unlock(), { once: true }); addEventListener("keydown", () => S.unlock(), { once: true }); return; }
    const lines = ["SKEWED OS  v1.0", "CHECKING FAT TAILS ........ OK", "LOADING 10 CABINETS ....... OK", "CALIBRATING SWAN .......... OK", "SOUND CHIP ................ READY", ""];
    const out = b.querySelector("pre"); let i = 0;
    const t = setInterval(() => { out.textContent += lines[i++] + "\n"; if (i >= lines.length) { clearInterval(t); b.querySelector(".tap").hidden = false; } }, reduced() ? 1 : 170);
    b.addEventListener("click", go); addEventListener("keydown", function k(e) { if (document.getElementById("boot")) { go(); removeEventListener("keydown", k); } });
  }

  // ---------- sound controls ----------
  function soundUI() {
    const sb = document.getElementById("snd"), mb = document.getElementById("mus");
    const slash = '<path d="M2 2 L14 14" stroke="currentColor" stroke-width="1.6"/>';
    const spk = on => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/>${on ? '<path d="M11 5.5c1.2 1.4 1.2 3.6 0 5M12.8 3.8c2.1 2.4 2.1 6 0 8.4" fill="none" stroke="currentColor" stroke-width="1.3"/>' : slash}</svg>`;
    const note = on => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l8-2v9.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 3v9" stroke="currentColor" stroke-width="1.5"/><circle cx="4.3" cy="12.3" r="2" fill="currentColor"/><circle cx="12.3" cy="10.6" r="2" fill="currentColor"/>${on ? "" : slash}</svg>`;
    const paint = () => { sb.innerHTML = spk(!S.muted); sb.setAttribute("aria-pressed", !S.muted); sb.title = sb.ariaLabel = S.muted ? "Sound off (click to turn on)" : "Sound on (click to mute)"; mb.innerHTML = note(S.musicOn); mb.setAttribute("aria-pressed", S.musicOn); mb.title = mb.ariaLabel = S.musicOn ? "Music on (click to stop)" : "Music off (click to play)"; };
    sb.onclick = () => { S.mute(!S.muted); S.unlock(); S.play("click"); paint(); };
    mb.onclick = () => { S.unlock(); S.music(!S.musicOn); S.play("click"); paint(); };
    paint();
    // global UI sounds
    document.addEventListener("click", e => { if (e.target.closest(".btn,.chip,.choice button,.ctl")) S.play("click"); });
    let last = 0; document.addEventListener("pointerover", e => { const h = e.target.closest("[data-sfx=hover]"); if (h && performance.now() - last > 90 && matchMedia("(hover:hover)").matches) { last = performance.now(); S.play("hover"); } });
  }

  // ---------- high-score table (arcade initials) ----------
  const hiTable = id => { const t = SAVE.hi[id] || [], m = ARC.find(a => a.id === id);
    return t.length ? `<ol class="hiscore mono">${t.map((e, i) => `<li${e.me ? ' class="me"' : ""}><span>${i + 1}.</span><b>${e.n}</b><i>${m.best(e.s)}</i></li>`).join("")}</ol>` : `<p class="muted mono">No high scores yet. Finish a game to get on the board.</p>`; };
  function initials(box, id, score, done) {
    const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", L = (SAVE.lastName || "AAA").split("").map(ch => Math.max(0, A.indexOf(ch)));
    let pos = 0;
    box.innerHTML = `<div class="ini"><span class="mono">NEW HIGH SCORE · ENTER YOUR INITIALS</span><div class="ini-row">${[0, 1, 2].map(i => `<div class="ini-c" data-i="${i}"><button aria-label="Next letter" data-d="1">▲</button><b class="pix"></b><button aria-label="Previous letter" data-d="-1">▼</button></div>`).join("")}<button class="btn" id="ini-ok">ENTER</button></div><p class="muted">Type letters, or use the arrows. Saved on this device.</p></div>`;
    const paint = () => box.querySelectorAll(".ini-c").forEach((c, i) => { c.querySelector("b").textContent = A[L[i]]; c.classList.toggle("on", i === pos); });
    box.querySelectorAll(".ini-c").forEach((c, i) => { c.onclick = e => { pos = i; const d = e.target.dataset.d; if (d) { L[i] = (L[i] + +d + A.length) % A.length; S.play("tick"); } paint(); }; });
    const key = e => { if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key.toUpperCase();
      if (k.length === 1 && A.includes(k)) { L[pos] = A.indexOf(k); pos = Math.min(2, pos + 1); S.play("tick"); paint(); e.preventDefault(); e.stopPropagation(); }
      else if (e.key === "Backspace") { pos = Math.max(0, pos - 1); paint(); e.preventDefault(); }
      else if (e.key === "Enter") { e.preventDefault(); ok(); } };
    addEventListener("keydown", key, true);
    function ok() { removeEventListener("keydown", key, true); const n = L.map(i => A[i]).join(""); SAVE.lastName = n;
      const t = (SAVE.hi[id] || []).map(e => ({ n: e.n, s: e.s, d: e.d })); t.push({ n, s: score, d: Date.now(), me: 1 }); t.sort((a, b) => b.s - a.s); SAVE.hi[id] = t.slice(0, 5); persist();
      S.play("unlock"); done(); }
    box.querySelector("#ini-ok").onclick = ok; paint();
  }
  // ---------- share card (1080x1920 story image) ----------
  async function card(id, score) {
    const m = ARC.find(a => a.id === id), W = 1080, H = 1920, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d");
    try { await Promise.all(["800 90px 'Bricolage Grotesque'", "40px Silkscreen", "600 40px 'JetBrains Mono'"].map(f => document.fonts.load(f))); } catch (e) {}
    x.fillStyle = "#121317"; x.fillRect(0, 0, W, H); x.strokeStyle = "#1A1C21"; x.lineWidth = 2;
    for (let i = 0; i <= W; i += 54) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j <= H; j += 54) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
    x.fillStyle = "#F2F0EA"; x.font = "40px Silkscreen"; x.fillText("@iamskewed", 72, 120);
    x.strokeStyle = "#FF7A3D"; x.lineWidth = 3; x.strokeRect(W - 452, 78, 380, 60); x.fillStyle = "#FF7A3D"; x.font = "28px Silkscreen"; x.textAlign = "center"; x.fillText("THE SKEWED ARCADE", W - 262, 119);
    const c = 26, ox = (W - 24 * c) / 2, oy = 300; SWAN.forEach((row, yy) => [...row].forEach((ch, xx) => { if (PAL[ch]) { x.fillStyle = PAL[ch]; x.fillRect(ox + xx * c, oy + yy * c, c + 1, c + 1); } }));
    x.fillStyle = "#9A9AA3"; x.font = "600 36px 'JetBrains Mono'"; x.fillText(score === SAVE.best[id] ? "MY HIGH SCORE" : "MY SCORE", W / 2, 920);
    x.fillStyle = "#F2F0EA"; x.font = "800 84px 'Bricolage Grotesque'"; x.fillText(m.t, W / 2, 1020);
    const big = m.best(score); let fs = 170; x.font = `800 ${fs}px 'Bricolage Grotesque'`; while (x.measureText(big).width > W - 140 && fs > 60) { fs -= 8; x.font = `800 ${fs}px 'Bricolage Grotesque'`; }
    x.fillStyle = "#FF7A3D"; x.fillText(big, W / 2, 1220);
    x.fillStyle = "#cfcdc6"; x.font = "44px 'Bricolage Grotesque'"; const words = m.sh(score).split(" "); let line = "", y = 1340;
    words.forEach(w => { if (x.measureText(line + w).width > W - 180) { x.fillText(line.trim(), W / 2, y); line = ""; y += 62; } line += w + " "; }); x.fillText(line.trim(), W / 2, y);
    x.fillStyle = "#1A1C22"; x.fillRect(120, 1560, W - 240, 170); x.strokeStyle = "#FF7A3D"; x.strokeRect(120, 1560, W - 240, 170);
    x.fillStyle = "#F2F0EA"; x.font = "800 56px 'Bricolage Grotesque'"; x.fillText("Can you beat it?", W / 2, 1640); x.fillStyle = "#FF7A3D"; x.font = "34px Silkscreen"; x.fillText("PLAY FREE · LINK IN BIO", W / 2, 1696);
    x.fillStyle = "#6c6c75"; x.font = "26px 'JetBrains Mono'"; x.fillText("Simulated game. Educational only, not investment advice.", W / 2, 1830);
    return new Promise(res => cv.toBlob(res, "image/png"));
  }
  function shareBar(box, id, score) {
    const m = ARC.find(a => a.id === id), url = location.href.split("#")[0] + "#" + id, text = m.sh(score) + " Can you beat it? Play The Skewed Arcade by @iamskewed";
    box.innerHTML = `<div class="share"><span class="mono">SHARE YOUR SCORE</span><div class="btns"><button class="btn" data-s="share">Share score card</button><button class="btn ghost" data-s="dl">Download story image</button><button class="btn ghost" data-s="copy">Copy text</button></div></div>`;
    const b = k => box.querySelector(`[data-s=${k}]`);
    const file = async () => new File([await card(id, score)], `iamskewed-${id}-score.png`, { type: "image/png" });
    const dl = async () => { const f = await file(), a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
    b("share").onclick = async () => { try { const f = await file(); if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], text, url }); else if (navigator.share) await navigator.share({ text, url }); else { await dl(); b("share").textContent = "Saved the image"; } } catch (e) { if (e.name !== "AbortError") { await dl(); } } };
    b("dl").onclick = () => dl().then(() => b("dl").textContent = "Downloaded ✓");
    b("copy").onclick = async () => { try { await navigator.clipboard.writeText(text + " " + url); b("copy").textContent = "Copied ✓"; } catch (e) { b("copy").textContent = "Couldn't copy"; } };
  }
  function postGame(id, end) {
    const m = ARC.find(a => a.id === id), score = SAVE.last[id]; if (score == null || !m) return;
    const post = document.createElement("div"); post.className = "post"; post.innerHTML = `<div class="post-hi"></div><div class="post-share"></div>`; end.appendChild(post);
    const t = SAVE.hi[id] || [], fresh = pending && pending.id === id, qual = fresh && !m.noHi && (t.length < 5 || score > t[t.length - 1].s);
    const showTable = () => { post.querySelector(".post-hi").innerHTML = `<span class="mono k2">HIGH SCORES · THIS DEVICE</span>${hiTable(id)}`; const st = document.getElementById("dd-stats"); if (st) st.innerHTML = statsHTML(id); drawSpark(id); };
    if (qual) { pending = null; initials(post.querySelector(".post-hi"), id, score, showTable); } else { pending = null; if (!m.noHi) showTable(); }
    shareBar(post.querySelector(".post-share"), id, score);
  }
  // ---------- game deep dive (stats, maths, history, strategy, simulator) ----------
  function statsHTML(id) {
    const m = ARC.find(a => a.id === id), h = SAVE.hist[id] || [], avg = h.length ? h.reduce((a, b) => a + b, 0) / h.length : null;
    return `<div class="readout"><div class="stat"><span>Games played</span><b>${SAVE.plays[id] || 0}</b></div><div class="stat"><span>Best</span><b>${SAVE.best[id] != null ? m.best(SAVE.best[id]) : "–"}</b></div><div class="stat"><span>Average</span><b>${avg != null ? m.best(Math.round(avg * 10) / 10) : "–"}</b></div><div class="stat"><span>Last game</span><b>${SAVE.last[id] != null ? m.best(SAVE.last[id]) : "–"}</b></div></div>
      ${h.length > 1 ? `<div class="fig" style="height:150px"><canvas id="dd-spark"></canvas></div><p class="muted mono">Your last ${h.length} results, oldest on the left.</p>` : `<p class="muted">Play a few rounds and your results chart shows up here.</p>`}
      <h3 class="dd-h">High scores on this device</h3>${hiTable(id)}`;
  }
  function drawSpark(id) { const cv = document.getElementById("dd-spark"), h = SAVE.hist[id] || []; if (!cv || h.length < 2) return; let lo = Math.min(...h), hi = Math.max(...h); if (lo === hi) { lo -= 1; hi += 1; } const pad = (hi - lo) * .1; chart(cv, { N: h.length - 1, min: lo - pad, max: hi + pad, series: [{ data: h, color: "#FF7A3D", width: 2.5 }], guides: [[SAVE.best[id], "best"]] }); }
  function deepDive(id) {
    const box = document.getElementById("g-deep"), D = (window.DEEP || {})[id]; if (!box) return;
    const tabs = [["stats", "Your stats"], ...(D ? [["maths", "The maths"], ["real", "In the real world"], ["guide", "Strategy guide"], ["sim", "Simulator"]] : [])];
    box.innerHTML = `<section class="deep panel"><div class="deep-top"><span class="mono k2">DEEP DIVE</span><h2>Go beyond the game</h2></div>
      <div class="dtabs" role="tablist">${tabs.map(([k, t], i) => `<button role="tab" class="dtab${i ? "" : " on"}" data-t="${k}" aria-selected="${!i}">${t}</button>`).join("")}</div>
      <div class="dpane" data-p="stats"><div id="dd-stats">${statsHTML(id)}</div></div>
      ${D ? `<div class="dpane prose" data-p="maths" hidden>${D.maths}</div><div class="dpane prose" data-p="real" hidden>${D.real}</div><div class="dpane prose" data-p="guide" hidden>${D.guide}</div><div class="dpane" data-p="sim" hidden><div class="prose">${D.simIntro || ""}</div><div id="dd-sim"></div></div>` : ""}</section>`;
    let simOn = false;
    box.querySelectorAll(".dtab").forEach(b => b.onclick = () => {
      box.querySelectorAll(".dtab").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); });
      box.querySelectorAll(".dpane").forEach(p => p.hidden = p.dataset.p !== b.dataset.t);
      if (b.dataset.t === "stats") drawSpark(id);
      if (b.dataset.t === "sim" && !simOn && D && D.sim) { simOn = true; D.sim(document.getElementById("dd-sim"), Arcade); }
    });
    setTimeout(() => drawSpark(id), 50);
  }
  // ---------- hidden keyboard cheat codes ----------
  function eggs() {
    const CODES = {
      KELLY: () => { burst(innerWidth / 2, innerHeight / 3, 140); S.play("jackpot"); toast("Cheat code: KELLY", "Bet 2p − 1 of your bankroll. Never more.", "coin"); },
      SWAN: () => { const d = document.createElement("div"); d.className = "flyswan"; d.innerHTML = swan(); document.body.appendChild(d); S.play("whoosh"); setTimeout(() => d.remove(), 4200); toast("Cheat code: SWAN", "The tails are where the story is.", "trophy"); },
      CRASH: () => { document.body.classList.add("crash"); S.play("bust"); shake(); toast("Cheat code: CRASH", "19 Oct 1987: the Dow fell 22.6% in one day.", "skull"); setTimeout(() => document.body.classList.remove("crash"), 3200); },
      SKEW: () => { document.body.classList.add("skewed"); S.play("spin"); toast("Cheat code: SKEW", "Lopsided, like real market returns.", "zig"); setTimeout(() => document.body.classList.remove("skewed"), 3000); },
      KONAMI: () => { if (!S.musicOn) S.music(true); for (let i = 0; i < 5; i++) setTimeout(() => burst(Math.random() * innerWidth, innerHeight / 3, 60), i * 220); S.play("jackpot"); toast("CHEAT ACTIVATED", "Konami code. Respect. Music on.", "trophy"); }
    };
    const fire = k => { CODES[k](); SAVE.eggs[k] = 1; persist(); if (Object.keys(SAVE.eggs).length >= 3) unlock("hunter"); };
    let buf = "", keys = []; const KON = "ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a";
    addEventListener("keydown", e => {
      keys.push(e.key.length === 1 ? e.key.toLowerCase() : e.key); keys = keys.slice(-10); if (keys.join(" ") === KON) { keys = []; fire("KONAMI"); return; }
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.key.length !== 1) return;
      buf = (buf + e.key.toUpperCase()).slice(-8); const hit = Object.keys(CODES).find(k => k !== "KONAMI" && buf.endsWith(k)); if (hit) { buf = ""; fire(hit); }
    });
    let taps = [], logo = document.querySelector(".logo");
    if (logo) logo.addEventListener("click", () => { const t = Date.now(); taps = taps.filter(x => t - x < 2500); taps.push(t); if (taps.length >= 5) { taps = []; fire("SWAN"); } });
  }

  // ---------- game shell + router ----------
  const shell = (g, meta, i, kind) => `<section class="band game"><div class="wrap">
    <div class="hud mono"><a class="back" href="#${kind === "lab" ? "lab" : "arcade"}">← ${kind === "lab" ? "Lab" : "Arcade"}</a><span>${kind === "lab" ? "LAB" : "CAB " + String(i + 1).padStart(2, "0")}</span>${meta && meta.best && SAVE.best[g.id] != null ? `<span>BEST <b>${meta.best(SAVE.best[g.id])}</b></span>` : ""}${meta && meta.reel ? `<a href="https://instagram.com/iamskewed" class="reel-link">See ${meta.reel} on Instagram ↗</a>` : ""}</div>
    <div class="gwrap"><div><h1>${g.title}</h1><p class="lede">${g.lede}</p>
    <div class="panel crt" id="g-main"></div><div class="panel end" id="g-end" hidden></div></div>
    <aside class="panel rules"><h2>How it works</h2><ul>${g.rules.map(r => `<li>${r}</li>`).join("")}</ul>${g.study ? `<div class="study">${g.study}</div>` : ""}</aside></div>
    ${kind === "lab" ? "" : `<div id="g-deep"></div>`}
  </div></section>`;
  let cleanup = null;
  const PAGES = [];
  const registerPage = p => PAGES.push(p);
  let lastView = null;
  function crt() { if (reduced()) return; const f = document.getElementById("crtfx"); if (!f) return; f.classList.remove("on"); void f.offsetWidth; f.classList.add("on"); }
  function route() {
    const id = location.hash.slice(1), g = GAMES[id] || LABS[id], kind = LABS[id] ? "lab" : "game";
    const page = !g && PAGES.find(p => p.match(id));
    const SECT = { "": "home", home: "home", arcade: "play", play: "play", lab: "test", test: "test", codes: "learn", learn: "learn", about: "about" };
    const sect = SECT[id] || "home";
    const viewKey = (g || page || id.startsWith("code-")) ? id : "sect:" + sect;
    document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("on", !g && !page && a.dataset.nav === sect));
    document.querySelectorAll("[data-tab]").forEach(a => a.classList.toggle("on", (g || page || id.startsWith("code-")) ? false : a.dataset.tab === sect));
    if (lastView !== null && viewKey !== lastView) { crt(); S.play("whoosh"); }
    lastView = viewKey;
    const home = document.getElementById("home-view"), view = document.getElementById("game-view");
    if (cleanup) { cleanup(); cleanup = null; }
    if (page) {
      home.hidden = true; view.hidden = false; view.innerHTML = ""; window.scrollTo(0, 0);
      const done = page.render(view, id); cleanup = () => { if (typeof done === "function") done(); view.innerHTML = ""; };
      return;
    }
    const code = id.startsWith("code-") && CH.CODES.find(c => "code-" + c.id === id);
    if (code) {
      home.hidden = true; view.hidden = false; view.innerHTML = codePage(code); window.scrollTo(0, 0);
      document.title = code.t + " · Cheat Codes · @iamskewed";
      setTimeout(() => type(document.getElementById("code-say"), code.take), 500);
      SAVE.lastCode = code.id; persist();
      SAVE.read = SAVE.read || {}; if (!SAVE.read[code.id]) { SAVE.read[code.id] = 1; persist(); if (Object.keys(SAVE.read).length >= 10) unlock("reader"); }
      cleanup = () => { view.innerHTML = ""; };
      return;
    }
    home.hidden = !!g; view.hidden = !g;
    if (g) {
      const i = kind === "lab" ? -1 : ARC.findIndex(a => a.id === id);
      view.innerHTML = shell(g, kind === "lab" ? null : ARC[i], i, kind); window.scrollTo(0, 0);
      document.title = g.title + " · The Skewed Arcade";
      const ac = new AbortController();
      const endEl = document.getElementById("g-end");
      const done = g.mount(document.getElementById("g-main"), { end: endEl, signal: ac.signal });
      let mo = null;
      if (kind !== "lab") {
        pending = null; deepDive(id);
        mo = new MutationObserver(() => { if (!endEl.hidden && !endEl.querySelector(".post")) postGame(id, endEl); });
        mo.observe(endEl, { attributes: true, attributeFilter: ["hidden"], childList: true });
      }
      cleanup = () => { ac.abort(); if (mo) mo.disconnect(); if (typeof done === "function") done(); view.innerHTML = ""; };
    } else {
      document.title = { home: "The Skewed Arcade · @iamskewed", learn: "Learn · The Skewed Arcade", play: "Play · The Skewed Arcade", test: "Test · The Skewed Arcade", about: "About · The Skewed Arcade" }[sect];
      document.querySelectorAll("#home-view [data-show]").forEach(el => el.hidden = !el.dataset.show.split(" ").includes(sect));
      renderHome();
      renderCodes();
      if (window.HOME) HOME.render();
      if (id === "codes") setTimeout(() => document.getElementById("codes")?.scrollIntoView(), 0); else window.scrollTo(0, 0);
    }
  }
  function favicon() {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='-1 -3 26 26'><rect x='-1' y='-3' width='26' height='26' rx='4' fill='#121317'/>${SWAN.slice(0, 18).map((row, y) => [...row].map((c, x) => PAL[c] ? `<rect x='${x}' y='${y}' width='1.02' height='1.02' fill='${PAL[c]}'/>` : "").join("")).join("")}</svg>`;
    const l = document.createElement("link"); l.rel = "icon"; l.href = "data:image/svg+xml," + encodeURIComponent(svg); document.head.appendChild(l);
  }
  function start() {
    favicon(); ticker(); attract(); soundUI(); boot(); codesUI(); eggs();
    const fx = document.createElement("div"); fx.id = "crtfx"; fx.setAttribute("aria-hidden", "true"); document.body.appendChild(fx);
    document.querySelectorAll(".swan-slot").forEach(s => s.innerHTML = swan(s.dataset.cls || ""));
    document.getElementById("start-btn").onclick = randomGame;
    document.getElementById("coin-slot").onclick = randomGame;
    addEventListener("hashchange", route); route();
  }
  return { slider, bindSliders, ARC, LAB, GAMES, LABS, ACH, SPR, registerPage, SWAN, PAL, toast, persist, route, CH, register, registerLab, start, swan, sprite, SPR, sayBox, fmt, pct, rnd, shuffle, chart, bars, type, shake, burst, count, result, unlock, bump, sfx: S.play, SAVE };
})();
