// Martingale Machine: double after every loss at a European roulette table
Arcade.register({
  id: "martingale",
  title: "Martingale Machine",
  lede: "The oldest 'can't lose' system: bet ₹100 on red. Lose? Double it. Lose again? Double again. The first win gets everything back plus ₹100. What could go wrong?",
  rules: [
    "You start with ₹10,000 at a European roulette table: 18 red, 18 black, 1 green zero.",
    "The big button always bets the Martingale amount: ₹100 after a win, double after a loss.",
    "Table maximum is ₹5,000 per spin. Play up to 200 spins, or walk away whenever you like.",
    "At the end, 1,000 players run the same system so you can see how it usually ends."],
  study: "Red wins <b>18 out of 37</b> spins (48.6%). Losing 6 in a row happens only about <b>1.8% of the time</b>. That's all it takes: ₹100 + ₹200 + … + ₹3,200 = ₹6,300 gone, and the next bet (₹6,400) is over the table limit.",
  mount(m, { end }) {
    const { sayBox, fmt, chart, rnd } = Arcade;
    const START = 10000, BASE = 100, MAX = 5000, N = 200;
    const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
    m.innerHTML = `
      <div class="stats">
        <div class="stat"><span>Bankroll</span><b id="mg-bank"></b></div>
        <div class="stat"><span>Spins left</span><b id="mg-left"></b></div>
        <div class="stat"><span>Next bet</span><b id="mg-next"></b></div>
        <div class="stat"><span>Loss streak</span><b id="mg-streak"></b></div>
      </div>
      <div class="fig"><canvas id="mg-chart"></canvas></div>
      <div class="legend"><span><i style="background:var(--or)"></i>Your bankroll</span><span>Each step up = one ₹100 win</span></div>
      <div class="mg-play">
        <div class="mg-wheel" id="mg-wheel"><b>–</b></div>
        <div>
          <div class="mg-hist" id="mg-hist" aria-label="Last spins"></div>
          <div class="choice"><button id="mg-spin">Bet on red</button><button class="alt" id="mg-auto">Auto × 10</button></div>
          <button class="btn ghost" id="mg-walk" style="width:100%;margin-top:10px">Walk away with the money</button>
        </div>
      </div>
      ${sayBox("mg-say")}
      <style>
        .mg-play{display:grid;grid-template-columns:auto minmax(0,1fr);gap:18px;align-items:center;margin-top:16px}
        .mg-wheel{width:104px;height:104px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#D34843 0 10%,#121317 0 20%,#D34843 0 30%,#121317 0 40%,#D34843 0 50%,#121317 0 60%,#D34843 0 70%,#121317 0 80%,#D34843 0 90%,#2f7d4f 0);border:4px solid #3A3D47}
        .mg-wheel b{width:58px;height:58px;border-radius:50%;display:grid;place-items:center;background:var(--card);font:22px Silkscreen,monospace;border:2px solid var(--ink)}
        .mg-wheel.spin{animation:mgspin .5s cubic-bezier(.2,.7,.3,1)}@keyframes mgspin{to{transform:rotate(720deg)}}
        .mg-hist{display:flex;gap:4px;flex-wrap:wrap;min-height:28px;margin-bottom:10px}
        .mg-hist span{width:24px;height:24px;border-radius:4px;display:grid;place-items:center;font:10px "JetBrains Mono",monospace}
        @media(max-width:520px){.mg-play{grid-template-columns:1fr;justify-items:center}.mg-play>div{width:100%}}
      </style>`;
    const $ = id => m.querySelector("#mg-" + id);
    const say = t => Arcade.type($("say"), t);
    let G, timer = null;
    const nextBet = () => Math.min(G.next, MAX, Math.floor(G.bank));
    const upd = () => {
      $("bank").textContent = fmt(G.bank); $("left").textContent = N - G.i; $("streak").textContent = G.streak;
      const nb = nextBet(); $("next").textContent = fmt(nb);
      $("spin").textContent = `Bet ${fmt(nb)} on red`;
      $("hist").innerHTML = G.last.slice(-14).map(n => `<span style="background:${n === 0 ? "#2f7d4f" : REDS.has(n) ? "#D34843" : "#2E3037"}">${n}</span>`).join("");
    };
    const draw = () => G && chart($("chart"), { N, min: 0, max: Math.max(START * 1.3, ...G.hist), guides: [[START, "₹10k start"]], series: [{ data: G.hist, color: "#FF7A3D", width: 2.5 }] });
    function newGame() {
      G = { bank: START, next: BASE, i: 0, streak: 0, worst: 0, cycles: 0, hist: [START], last: [], over: false };
      end.hidden = true; ["spin", "auto", "walk"].forEach(b => $(b).disabled = false); $("wheel").firstElementChild.textContent = "–";
      say("₹100 on red. If it loses, we double. Can't lose, right?"); upd(); draw();
    }
    function spin() {
      if (G.over) return;
      const b = nextBet(), n = rnd(37), red = REDS.has(n);
      const w = $("wheel"); w.classList.remove("spin"); void w.offsetWidth; w.classList.add("spin");
      w.firstElementChild.textContent = n; Arcade.sfx("spin", 8); setTimeout(() => Arcade.sfx(red ? "coin" : "tick"), 330);
      const capped = b < G.next;
      G.i++; G.last.push(n);
      if (red) { G.bank += b; G.cycles++; G.streak = 0; G.next = BASE; }
      else { G.bank -= b; G.streak++; G.worst = Math.max(G.worst, G.streak); G.next = G.next * 2; }
      G.hist.push(G.bank);
      if (capped && !red) say(`The system needed ${fmt(G.next / 2)} but you could only bet ${fmt(b)}. The doubling broke. You can't win the losses back with one spin anymore.`);
      else if (red && capped) say(`Red, but your bet was capped at ${fmt(b)}. That only wins back part of the losses. The system is broken now.`);
      else if (red) say(G.streak === 0 && b > BASE ? `Red! The ${fmt(b)} bet wins back every loss, plus ₹100. Feels genius.` : "Red. +₹100. Easy money.");
      else if (G.streak >= 5) say(`${G.streak} losses in a row. Next bet: ${fmt(Math.min(G.next, MAX))}. Your sweaty-palm phase has begun.`);
      else if (G.streak >= 3) say(`${G.streak} in a row. Doubling to ${fmt(G.next)}. It has to come red soon… right? (It doesn't have to.)`);
      else say(n === 0 ? "Zero. Green. The house wins. That little green slot is why the casino never loses." : "Black. Double the bet and go again.");
      upd(); draw();
      if (G.bank < BASE || G.i >= N) finish(G.bank < BASE ? "bust" : "time");
    }
    function auto() {
      if (timer || G.over) return;
      let k = 0; $("auto").disabled = true;
      timer = setInterval(() => { if (G.over || k++ >= 10) { clearInterval(timer); timer = null; if (!G.over) $("auto").disabled = false; return; } spin(); }, 180);
    }
    function simulate() {
      const P = 1000, res = [];
      for (let p = 0; p < P; p++) {
        let bank = START, next = BASE;
        for (let i = 0; i < N && bank >= BASE; i++) {
          const b = Math.min(next, MAX, bank);
          if (rnd(37) < 18) { bank += b; next = BASE; } else { bank -= b; next *= 2; }
        }
        res.push(bank);
      }
      return { bust: res.filter(v => v < BASE).length / P, up: res.filter(v => v > START).length / P, avg: res.reduce((a, b) => a + b, 0) / P };
    }
    function finish(why) {
      G.over = true; clearInterval(timer); timer = null; ["spin", "auto", "walk"].forEach(b => $(b).disabled = true); draw();
      Arcade.result("martingale", Math.round(G.bank));
      if (why === "bust") { Arcade.sfx("bust"); Arcade.shake(m); Arcade.unlock("bust"); } else if (G.bank > START) { Arcade.sfx("win"); if (why === "walk") { Arcade.unlock("walk"); Arcade.burst(); } } else Arcade.sfx("lose");
      const s = simulate(), d = G.bank - START;
      const head = why === "bust" ? "Bust." : why === "walk" ? (d >= 0 ? `You walked away ${fmt(d)} up.` : `You walked away ${fmt(-d)} down.`) : `200 spins done: ${d >= 0 ? "+" : ""}${fmt(d)}.`;
      end.innerHTML = `<h2>${head}</h2><p>You won ${G.cycles} small rounds. Your longest losing streak was ${G.worst} spins.</p>
        <p style="margin-top:10px">Then 1,000 players ran the same system for 200 spins, without walking away:</p>
        ${Arcade.bars([["Went bust", s.bust, 1, "var(--red)", Arcade.pct(s.bust)], ["Finished up", s.up, 1, "var(--or)", Arcade.pct(s.up)]])}
        <p>Average result: <b>${s.avg - START >= 0 ? "+" : ""}${fmt(s.avg - START)}</b> per player. Lots of tiny wins, a few huge losses, and the average is negative.</p>
        <div class="lesson"><b>Martingale doesn't remove risk, it hides it.</b> It turns hundreds of small ₹100 wins into one rare, giant loss, and a table limit or empty wallet guarantees that loss arrives eventually. Traders do the same when they average down on a losing position. The equity curve looks smooth right up until it doesn't.</div>
        <div class="btns"><button class="btn" id="mg-again">Play again</button></div>`;
      end.hidden = false; end.scrollIntoView({ behavior: "smooth", block: "nearest" });
      end.querySelector("#mg-again").onclick = newGame;
      if (why === "walk") say(d > 0 ? "Smart exit. The system 'worked' because you stopped before the streak found you." : "Walking away is the only move the casino can't beat.");
      if (why === "bust") say("And there it is. One bad streak wiped out every ₹100 you won.");
    }
    $("spin").onclick = spin; $("auto").onclick = auto; $("walk").onclick = () => finish("walk");
    const ro = new ResizeObserver(draw); ro.observe($("chart"));
    newGame();
    return () => { ro.disconnect(); clearInterval(timer); };
  }
});
