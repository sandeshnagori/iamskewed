// Real or Random? Real market windows vs a random walk with the same average move and volatility
Arcade.register({
  id: "real-or-random",
  title: "Real or Random?",
  lede: "One chart is about 6 months of a real market: Nifty, Sensex, Bitcoin, Reliance and more. The other is a computer flipping coins. Which one is real?",
  rules: [
    "10 rounds. Tap the chart you think is the real market.",
    "The fake chart is a random walk with the same average daily move and the same volatility as the real one, so you can't spot it by size or direction.",
    "After each round you see what the real chart was and when."],
  study: "Real data: daily closes from 10 markets between 2013 and early 2025, at least 30 days old. In 1973 Burton Malkiel showed students a chart made by flipping coins, and a chartist told him to <b>buy it immediately</b>.",
  mount(m, { end }) {
    const { sayBox, chart, shuffle, rnd } = Arcade;
    const ROUNDS = 10, W = window.REAL_WINDOWS;
    m.innerHTML = `
      <div class="stats">
        <div class="stat"><span>Round</span><b id="rr-round"></b></div>
        <div class="stat"><span>Correct</span><b id="rr-score"></b></div>
        <div class="stat"><span>Coin flip would get</span><b>50%</b></div>
        <div class="stat"><span>Streak</span><b id="rr-streak"></b></div>
      </div>
      <div class="rr-pair">
        ${["A", "B"].map(k => `<button class="rr-card" id="rr-${k}" aria-label="Chart ${k} is real"><span class="rr-k pix">${k}</span><div class="fig"><canvas id="rr-c${k}"></canvas></div><span class="rr-tag mono" id="rr-t${k}">Tap if this one is real</span></button>`).join("")}
      </div>
      <button class="btn" id="rr-next" hidden style="width:100%;margin-top:12px">Next round</button>
      ${sayBox("rr-say")}
      <style>
        .rr-pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}
        .rr-card{position:relative;padding:10px;background:var(--deep);border:2px solid var(--line);border-radius:12px;color:var(--ink);text-align:left}
        .rr-card:hover:not(:disabled){border-color:var(--or)}
        .rr-card:disabled{cursor:default}
        .rr-card .fig{height:200px;background:transparent}
        .rr-k{position:absolute;top:8px;left:12px;font-size:16px;z-index:1}
        .rr-tag{display:block;font-size:12px;color:var(--dim);margin-top:6px;min-height:2.6em}
        .rr-card.real{border-color:var(--good)}.rr-card.real .rr-tag{color:var(--good)}
        .rr-card.wrong{border-color:var(--red)}
        @media(max-width:600px){.rr-pair{grid-template-columns:1fr}.rr-card .fig{height:170px}}
      </style>`;
    const $ = id => m.querySelector("#rr-" + id);
    const say = t => Arcade.type($("say"), t);
    let order, round, score, streak, R, results;
    const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    function fake(real) {
      const r = real.slice(1).map((x, i) => Math.log(x / real[i]));
      const mu = r.reduce((a, b) => a + b, 0) / r.length;
      const sd = Math.sqrt(r.reduce((a, b) => a + (b - mu) ** 2, 0) / (r.length - 1));
      let p = 100; const out = [100];
      for (let i = 1; i < real.length; i++) { p *= Math.exp(mu + sd * gauss()); out.push(Math.round(p * 10) / 10); }
      return out;
    }
    const draw = () => {
      if (!R) return;
      ["A", "B"].forEach((k, i) => {
        const d = R.series[i], lo = Math.min(...d), hi = Math.max(...d), pad = (hi - lo) * .08 || 1;
        chart($("c" + k), { N: d.length - 1, min: lo - pad, max: hi + pad, series: [{ data: d, color: R.done ? (i === R.realIdx ? "#7BD389" : "#9A9AA3") : "#FF7A3D", width: 2 }] });
      });
    };
    function newGame() {
      order = shuffle(W.map((_, i) => i)).slice(0, ROUNDS); round = 0; score = 0; streak = 0; results = [];
      end.hidden = true; nextRound();
    }
    function nextRound() {
      const w = W[order[round]], realIdx = rnd(2), f = fake(w.vals);
      R = { w, realIdx, series: realIdx === 0 ? [w.vals, f] : [f, w.vals], done: false };
      ["A", "B"].forEach(k => { $(k).disabled = false; $(k).classList.remove("real", "wrong"); $("t" + k).textContent = "Tap if this one is real"; });
      $("next").hidden = true;
      $("round").textContent = `${round + 1}/${ROUNDS}`; $("score").textContent = score; $("streak").textContent = streak;
      say(round === 0 ? "One of these is a real market. The other is me flipping coins. Trends, crashes, 'support levels'… you tell me." : "New pair. Trust your chart-reading instincts.");
      draw();
    }
    function guess(i) {
      if (R.done) return;
      R.done = true; const ok = i === R.realIdx;
      if (ok) { score++; streak++; } else streak = 0;
      results.push(ok); Arcade.sfx(ok ? "coin" : "lose");
      ["A", "B"].forEach((k, j) => {
        $(k).disabled = true;
        if (j === R.realIdx) { $(k).classList.add("real"); $("t" + k).textContent = `REAL: ${R.w.name}, ${R.w.from} to ${R.w.to}`; }
        else { if (j === i) $(k).classList.add("wrong"); $("t" + k).textContent = "RANDOM: coin-flip walk"; }
      });
      $("score").textContent = score; $("streak").textContent = streak;
      say(ok ? ["Correct. Lucky, or did you spot something?", "Nice eye. Or a nice coin.", "Right. Now do it 10 times in a row."][rnd(3)] :
        ["Wrong one. That 'trend' you saw was pure randomness.", "Fooled. The coin-flip chart looked more like a market than the market.", "Nope. Random walks love to draw head-and-shoulders patterns."][rnd(3)]);
      draw(); round++;
      if (round < ROUNDS) $("next").hidden = false; else setTimeout(finish, 700);
    }
    function finish() {
      // chance of scoring this well by pure guessing
      const C = (n, k) => { let r = 1; for (let j = 1; j <= k; j++) r = r * (n - k + j) / j; return r; };
      Arcade.result("real-or-random", score); if (score >= 8) { Arcade.unlock("chart"); Arcade.burst(); Arcade.sfx("jackpot"); } else Arcade.sfx(score >= 5 ? "win" : "lose");
      const pAtLeast = Array.from({ length: ROUNDS - score + 1 }, (_, j) => C(ROUNDS, score + j)).reduce((a, b) => a + b, 0) / 2 ** ROUNDS;
      end.innerHTML = `<h2>You spotted the real market ${score} out of 10 times.</h2>
        <p>Someone guessing blindly scores ${score} or more about <b>${Arcade.pct(pAtLeast)}</b> of the time.${score <= 6 ? " So far, your chart-reading looks a lot like a coin." : score >= 9 ? " That's genuinely hard to do by luck. You might be spotting the tells below." : ""}</p>
        <div class="rr-dots">${results.map(r => `<i style="background:${r ? "var(--good)" : "var(--red)"}"></i>`).join("")}</div>
        <div class="lesson"><b>Day to day, markets move close to a random walk.</b> Trends, double tops and "breakouts" show up in coin flips too. Two small tells give real markets away: they have <b>fat tails</b> (rare, huge days) and <b>volatility clustering</b> (calm weeks, then wild weeks), while a coin flip is evenly bumpy. If a pattern also appears in random data, it is not an edge until a backtest proves it.</div>
        <div class="btns"><button class="btn" id="rr-again">Play 10 new rounds</button></div>
        <style>.rr-dots{display:flex;gap:6px;margin:12px 0}.rr-dots i{width:22px;height:22px;border-radius:4px;display:block}</style>`;
      end.hidden = false; end.scrollIntoView({ behavior: "smooth", block: "nearest" });
      end.querySelector("#rr-again").onclick = newGame;
      say(score <= 5 ? "Don't feel bad. Most chart patterns are this convincing in pure noise." : "Good score. Want to see if it holds over another 10?");
    }
    $("A").onclick = () => guess(0); $("B").onclick = () => guess(1); $("next").onclick = nextRound;
    const ro = new ResizeObserver(draw); ro.observe($("cA")); ro.observe($("cB"));
    newGame();
    return () => ro.disconnect();
  }
});
