// Pairs Trader: trade the spread between two related stocks, until the relationship breaks
Arcade.register({
  id: "pairs-trader",
  title: "Pairs Trader",
  lede: "Indra Tech and Varuna Soft are two IT companies that usually move together. When the gap between them stretches, bet on it snapping back. You have one year of trading days.",
  rules: [
    "The bottom chart is the z-score: how stretched the gap is compared with its history. Above +2 is unusually wide, below −2 unusually narrow.",
    "Short the spread (sell Indra, buy Varuna) when z is high. Long the spread when z is low. Close when it comes back near 0.",
    "Each leg is ₹1,00,000. Every trade costs ₹200. Pause any time.",
    "At the end, two rule-following bots trade the exact same prices: one uses a stop-loss at z = ±4, one doesn't."],
  study: "Pairs trading is a classic quant strategy, studied by Gatev, Goetzmann and Rouwenhorst (2006). Its weak spot is a <b>structural break</b>: a merger, a lost client or a scandal can move two stocks apart permanently. Prices here are simulated; the companies are made up.",
  mount(m, { end }) {
    const { sayBox, chart, fmt, rnd } = Arcade;
    const H = 60, T = H + 250, NOT = 100000, COST = 200, TH = .08, SG = .008, SD = SG / Math.sqrt(1 - (1 - TH) ** 2), SHIFT = .12;
    m.innerHTML = `
      <div class="stats">
        <div class="stat"><span>Day</span><b id="pt-day"></b></div>
        <div class="stat"><span>Z-score</span><b id="pt-z"></b></div>
        <div class="stat"><span>Position</span><b id="pt-pos" style="font-size:16px"></b></div>
        <div class="stat"><span>P&amp;L</span><b id="pt-pnl"></b></div>
      </div>
      <div class="fig" style="height:170px"><canvas id="pt-px"></canvas></div>
      <div class="legend"><span><i style="background:var(--or)"></i>Indra Tech (A)</span><span><i style="background:var(--ink)"></i>Varuna Soft (B)</span><span>Simulated prices</span></div>
      <div class="fig" style="height:150px;margin-top:10px"><canvas id="pt-zc"></canvas></div>
      <div class="legend"><span><i style="background:#5B9BFF"></i>Z-score of the gap</span><span>Entry lines ±2 · danger lines ±4</span></div>
      <div class="pt-ctl">
        <button class="btn" id="pt-play">Start trading</button>
        <button class="btn ghost" id="pt-short">Short spread</button>
        <button class="btn ghost" id="pt-long">Long spread</button>
        <button class="btn ghost" id="pt-close">Close</button>
      </div>
      ${sayBox("pt-say")}
      <style>
        .pt-ctl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:14px}
        .pt-ctl .btn{padding:0 8px;font-size:15px}
        @media(max-width:600px){.pt-ctl{grid-template-columns:1fr 1fr}}
      </style>`;
    const $ = id => m.querySelector("#pt-" + id);
    const say = t => Arcade.type($("say"), t);
    const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    let G, timer = null;
    function makePath() {
      const brk = H + 40 + rnd(90); let s = SD * gauss(), mk = 0, mu = 0; const S = [], A = [], B = [];
      for (let t = 0; t < T; t++) {
        if (t >= brk && t < brk + 8) mu += SHIFT / 8;
        if (t) { s += TH * (mu - s) + SG * gauss(); mk += .0003 + .012 * gauss(); }
        S.push(s); A.push(100 * Math.exp(mk + s / 2)); B.push(100 * Math.exp(mk - s / 2));
      }
      return { brk, S, A, B, Z: S.map(v => v / SD) };
    }
    function bot(P, useStop) {
      let p = 0, armed = true, pnl = 0; const eq = [0];
      for (let t = H + 1; t < T; t++) {
        pnl += p * NOT * (P.S[t] - P.S[t - 1]);
        const z = P.Z[t];
        if (p !== 0) {
          if ((p < 0 && z <= 0) || (p > 0 && z >= 0)) { p = 0; pnl -= COST; }
          else if (useStop && Math.abs(z) >= 4) { p = 0; pnl -= COST; armed = false; }
        } else {
          if (!armed && Math.abs(z) < 2) armed = true;
          if (armed && z >= 2) { p = -1; pnl -= COST; } else if (armed && z <= -2) { p = 1; pnl -= COST; }
        }
        eq.push(pnl);
      }
      return eq;
    }
    const posTxt = p => p === 0 ? "Flat" : p < 0 ? "Short spread" : "Long spread";
    function upd() {
      const z = G.P.Z[G.t];
      $("day").textContent = `${G.t - H}/${T - H - 1}`; $("z").textContent = (z >= 0 ? "+" : "") + z.toFixed(2);
      $("z").style.color = Math.abs(z) >= 4 ? "var(--red)" : Math.abs(z) >= 2 ? "var(--or)" : "";
      $("pos").textContent = posTxt(G.p); $("pnl").textContent = (G.pnl >= 0 ? "+" : "") + fmt(G.pnl);
      $("pnl").style.color = G.pnl >= 0 ? "var(--good)" : "var(--red)";
      $("short").disabled = G.over || G.p === -1; $("long").disabled = G.over || G.p === 1; $("close").disabled = G.over || G.p === 0;
    }
    const draw = () => {
      if (!G) return; const P = G.P, upto = G.t + 1;
      const A = P.A.slice(0, upto), B = P.B.slice(0, upto), all = A.concat(B), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * .1 || 1;
      chart($("px"), { N: T - 1, min: lo - pad, max: hi + pad, series: [{ data: B, color: "#F2F0EA", width: 1.8 }, { data: A, color: "#FF7A3D", width: 1.8 }], vlines: [[H, "you start"]] });
      const Z = P.Z.slice(0, upto), zm = Math.max(5, ...Z.map(Math.abs)) * 1.05;
      chart($("zc"), { N: T - 1, min: -zm, max: zm, guides: [[4, "+4", "#D34843"], [2, "+2", "#FF7A3D"], [0, "0"], [-2, "−2", "#FF7A3D"], [-4, "−4", "#D34843"]], series: [{ data: Z, color: "#5B9BFF", width: 2 }] });
    };
    function newGame() {
      clearInterval(timer); timer = null;
      G = { P: makePath(), t: H, p: 0, pnl: 0, trades: 0, over: false, running: false, hist: [0], news: false };
      end.hidden = true; $("play").disabled = false; $("play").textContent = "Start trading";
      say("This is 60 days of history. Press Start, then watch the z-score. Above +2? Short the spread. Below −2? Long it."); upd(); draw();
    }
    function trade(np) {
      if (G.over || np === G.p) return;
      G.p = np; G.pnl -= COST; G.trades++;
      const z = G.P.Z[G.t];
      say(np === 0 ? `Closed at z = ${z.toFixed(2)}. P&L so far: ${fmt(G.pnl)}.` :
        np < 0 ? (z >= 2 ? "Short the spread: you're betting the gap shrinks back. Textbook entry." : "Short the spread, but z isn't stretched yet. Early entries cost money.") :
          (z <= -2 ? "Long the spread: betting the gap widens back to normal. Textbook entry." : "Long the spread without a stretched z. Bold."));
      upd();
    }
    function tick() {
      if (G.t >= T - 1) return finish();
      G.t++; G.pnl += G.p * NOT * (G.P.S[G.t] - G.P.S[G.t - 1]); G.hist.push(G.pnl);
      const z = G.P.Z[G.t];
      if (!G.news && G.t >= G.P.brk + 3) { G.news = true; Arcade.sfx("alarm"); say("Headline: Indra Tech wins a ₹6,000 crore deal from a global bank. Its shares jump. Varuna Soft doesn't."); }
      else if (G.news && G.t < G.P.brk + 40 && Math.abs(z) >= 4 && G.p < 0 && rnd(6) === 0) say(`z = ${z.toFixed(1)}. Your model says this is a once-in-a-lifetime stretch. Or the relationship is broken.`);
      upd(); draw();
      if (G.t >= T - 1) finish();
    }
    function playPause() {
      if (G.over) return;
      if (timer) { clearInterval(timer); timer = null; $("play").textContent = "Resume"; return; }
      timer = setInterval(tick, 140); $("play").textContent = "Pause";
      if (G.t === H) say("Market's open. Watch the blue line.");
    }
    function finish() {
      clearInterval(timer); timer = null; G.over = true; $("play").disabled = true; upd(); draw();
      const withStop = bot(G.P, true).at(-1), noStop = bot(G.P, false).at(-1);
      Arcade.result("pairs-trader", Math.round(G.pnl));
      if (G.pnl > 0) { Arcade.sfx("jackpot"); Arcade.burst(); Arcade.unlock("pairs"); } else { Arcade.sfx(G.pnl < -20000 ? "bust" : "lose"); if (G.pnl < -20000) Arcade.shake(m); }
      const all = [G.pnl, withStop, noStop], mx = Math.max(...all.map(Math.abs), 1);
      const row = (l, v, c) => `<div class="row"><span>${l}</span><div class="bar" style="position:relative"><i style="position:absolute;left:${v < 0 ? 50 - Math.abs(v) / mx * 50 : 50}%;width:${Math.max(.5, Math.abs(v) / mx * 50)}%;background:${c}"></i></div><b style="color:${v >= 0 ? "var(--good)" : "var(--red)"}">${v >= 0 ? "+" : ""}${fmt(v)}</b></div>`;
      end.innerHTML = `<h2>One year done: ${G.pnl >= 0 ? "+" : ""}${fmt(G.pnl)}</h2>
        <p>You made ${G.trades} trade${G.trades === 1 ? "" : "s"}. On day ${G.P.brk - H}, the pair broke: Indra Tech's big deal moved the gap to a new level, and it never came back.</p>
        <div class="rows">${row("You", G.pnl, "var(--or)")}${row("Bot with stop at ±4", withStop, "var(--ink)")}${row("Bot without stop", noStop, "var(--red)")}</div>
        <div class="lesson"><b>Pairs trading makes small, steady money while the relationship holds.</b> The danger is the day it stops holding. The z-score is built on history, so after a real change it screams "extreme, trade more!" exactly when the old pattern is dead. A stop-loss (or a time limit on each trade) costs a little on normal days and saves you on the one day that matters.</div>
        <div class="btns"><button class="btn" id="pt-again">Trade a new year</button></div>`;
      end.hidden = false; end.scrollIntoView({ behavior: "smooth", block: "nearest" });
      end.querySelector("#pt-again").onclick = newGame;
      say(noStop < withStop ? "See the bot without a stop? It kept trusting the model after the world changed." : "This time the break was kind. Play again and it may not be.");
    }
    $("play").onclick = playPause; $("short").onclick = () => trade(-1); $("long").onclick = () => trade(1); $("close").onclick = () => trade(0);
    const ro = new ResizeObserver(draw); ro.observe($("px")); ro.observe($("zc"));
    newGame();
    return () => { ro.disconnect(); clearInterval(timer); };
  }
});
