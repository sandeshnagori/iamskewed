// Coin Flip Challenge (Haghani & Dewey 2016)
Arcade.register({
  id: "coin-flip",
  title: "Coin Flip Challenge",
  lede: "The coin lands heads 60% of the time. You start with ₹2,500. You have 300 flips. How much would you bet?",
  rules: [
    "Bet any amount on heads or tails. Win and you get the bet back doubled; lose and it's gone.",
    "The game ends after 300 flips, if you hit the ₹25,000 cap, or if you go bust: under ₹200, the same 8% line the study used.",
    "At the end, a Kelly bot plays the exact same 300 flips so you can compare."],
  study: "This copies a real 2016 experiment by Victor Haghani and Richard Dewey: <b>61 finance-trained players</b>, $25 each, a 60% coin and a $250 cap. <b>28% went bust</b> (ended under $2). Only <b>21% hit the cap</b>. Can you beat them?",
  mount(m, { end, signal }) {
    const { fmt, chart, sayBox } = Arcade;
    const START = 2500, CAP = 25000, N = 300, BUST = 200;
    m.innerHTML = `
      <div class="stats">
        <div class="stat"><span>Bankroll</span><b id="cf-bank"></b></div>
        <div class="stat"><span>Flips left</span><b id="cf-left"></b></div>
        <div class="stat"><span>Won · lost</span><b id="cf-wl"></b></div>
        <div class="stat"><span>Peak</span><b id="cf-peak"></b></div>
      </div>
      <div class="fig"><canvas id="cf-chart"></canvas></div>
      <div class="legend"><span><i style="background:var(--or)"></i>You</span><span id="cf-lg" hidden><i style="background:var(--ink)"></i>Kelly bot (20% on heads)</span><span>Log scale · cap ₹25,000</span></div>
      <div class="cf-play">
        <div class="cf-coin" id="cf-coin">?</div>
        <div>
          <div class="cf-amt"><label for="cf-bet">Bet ₹</label><input id="cf-bet" type="number" inputmode="numeric" min="1" value="250"></div>
          <div class="chips">${[[.05, "5%"], [.1, "10%"], [.2, "20%"], [.5, "50%"], [1, "All in"]].map(([f, t]) => `<button class="chip" data-f="${f}">${t}</button>`).join("")}</div>
          <div class="choice"><button id="cf-h">Heads (60%)</button><button class="alt" id="cf-t">Tails (40%)</button></div>
        </div>
      </div>
      ${sayBox("cf-say")}
      <style>
        .cf-play{display:grid;grid-template-columns:auto minmax(0,1fr);gap:18px;align-items:center;margin-top:16px}
        .cf-coin{width:96px;height:96px;border-radius:50%;display:grid;place-items:center;font:28px Silkscreen,monospace;background:radial-gradient(circle at 35% 30%,#ffb38a,#FF7A3D 55%,#c9531f);color:#121317;box-shadow:inset 0 -6px 0 rgba(0,0,0,.25)}
        .cf-coin.spin{animation:cfspin .45s linear}@keyframes cfspin{50%{transform:scaleX(.05)}}
        .cf-amt{display:flex;align-items:center;gap:8px;background:var(--deep);border:1px solid var(--line);border-radius:10px;padding:0 12px}
        .cf-amt label{color:var(--dim);font-size:14px;white-space:nowrap}
        .cf-amt input{width:100%;background:none;border:0;color:var(--ink);font:16px "JetBrains Mono",monospace;min-height:46px}
        .cf-amt input:focus{outline:none}
        @media(max-width:520px){.cf-play{grid-template-columns:1fr;justify-items:center}.cf-play>div{width:100%}}
      </style>`;
    const $ = id => m.querySelector("#cf-" + id);
    let G;
    const say = t => Arcade.type($("say"), t);
    const upd = () => { $("bank").textContent = fmt(G.bank); $("left").textContent = N - G.i; $("wl").textContent = G.w + " · " + G.l; $("peak").textContent = fmt(G.peak); };
    const kellyPath = () => { let k = START; const h = [k]; for (let j = 0; j < G.i; j++) { if (k < CAP) { const b = Math.floor(k * .2); k = Math.min(CAP, k + (G.flips[j] ? b : -b)); } h.push(k); } return h; };
    const draw = () => G && chart($("chart"), {
      N, min: 10, max: CAP, log: true, guides: [[START, "₹2.5k start"], [CAP, "₹25k cap"], [250, "₹250"]],
      series: [...(G.over ? [{ data: kellyPath(), color: "#F2F0EA", width: 1.5 }] : []), { data: G.hist, color: "#FF7A3D", width: 2.5 }]
    });
    function newGame() {
      G = { bank: START, peak: START, i: 0, w: 0, l: 0, streak: 0, hist: [START], over: false, flips: Array.from({ length: N }, () => Math.random() < .6) };
      end.hidden = true; $("lg").hidden = true; $("coin").textContent = "?"; $("bet").value = 250;
      $("h").disabled = $("t").disabled = false;
      say("Free money, right? 60% heads. Pick a bet size. Keys: H or T."); upd(); draw();
    }
    function comment(b, heads, win, before) {
      const f = b / before;
      if (!heads) return say(win ? "Tails paid this time. It is still the 40% side. Every tails bet loses money on average." : "Betting tails on a 60% heads coin. Bold. Also negative expected value.");
      if (f >= .95) return say(win ? "All in and it worked. Do that ten times in a row and your chance of surviving is 0.6¹⁰ = 0.6%." : "All in, coin said tails. One flip, everything gone. The edge never mattered.");
      if (f > .35) return say(win ? "Big bet, big win. But at this size, two tails in a row and you're cut in half." : "Ouch. Big bets on a good coin still lose 40% of the time.");
      if (G.streak <= -3) return say("Three tails in a row. On a 60% coin that happens about 6% of the time. It will happen.");
      if (f < .03) return say("Tiny bets. Safe, but you'll finish near where you started. The edge is wasted.");
      say(win ? "Nice. Steady sizing lets the 60% edge compound." : "Lost one. Fine. At this size you can take a few hits and keep playing.");
    }
    function bet(heads) {
      if (G.over) return;
      let b = Math.floor(+$("bet").value || 0);
      if (b < 1) return say("Bet at least ₹1.");
      if (b > G.bank) b = Math.floor(G.bank);
      const before = G.bank, isH = G.flips[G.i], win = isH === heads;
      Arcade.sfx("flip"); setTimeout(() => Arcade.sfx(win ? "coin" : "lose"), 240);
      const c = $("coin"); c.classList.remove("spin"); void c.offsetWidth; c.classList.add("spin"); setTimeout(() => c.textContent = isH ? "H" : "T", 220);
      G.bank = Math.min(CAP, G.bank + (win ? b : -b)); G.i++; win ? G.w++ : G.l++;
      G.streak = win ? Math.max(0, G.streak) + 1 : Math.min(0, G.streak) - 1;
      G.peak = Math.max(G.peak, G.bank); G.hist.push(G.bank);
      if (+$("bet").value > G.bank) $("bet").value = Math.max(1, Math.floor(G.bank));
      comment(b, heads, win, before); upd(); draw();
      if (G.bank < BUST || G.i >= N || G.bank >= CAP) finish();
    }
    function finish() {
      G.over = true; $("h").disabled = $("t").disabled = true; $("lg").hidden = false; draw();
      Arcade.result("coin-flip", Math.round(G.bank));
      if (G.bank < BUST) { Arcade.sfx("bust"); Arcade.shake(m); Arcade.unlock("bust"); } else if (G.bank >= CAP) { Arcade.sfx("jackpot"); Arcade.burst(); Arcade.unlock("cap"); } else Arcade.sfx(G.bank > START ? "win" : "lose");
      if (G.bank >= 20000) Arcade.unlock("kelly");
      const k = kellyPath().at(-1);
      let allin = START; for (let j = 0; j < G.i && allin; j++) allin = G.flips[j] ? Math.min(CAP, allin * 2) : 0;
      const verdict = G.bank < BUST ? "Bust." : G.bank >= CAP ? "Max payout!" : G.bank > START ? "You made money." : "You lost money.";
      const line = G.bank < BUST ? "You joined the 28% of the 2016 players who went bust on a coin that was rigged in their favour." : G.bank >= CAP ? "You're in the top 21%: only that share of the 2016 players hit the cap." : "You survived, which already beats 28% of the 2016 players.";
      end.innerHTML = `<h2>${verdict} ${fmt(G.bank)}</h2><p>${line}</p>
        ${Arcade.bars([["You", G.bank, CAP, "var(--or)", fmt(G.bank)], ["Kelly bot (20%)", k, CAP, "var(--ink)", fmt(k)], ["Always all-in", allin, CAP, "var(--red)", fmt(allin)]])}
        <div class="lesson">Same coin, same flips, different bet size. <b>Kelly says bet 2p − 1 = 20% of your bankroll</b> on a 60% coin. Bet more and the losses compound faster than the wins. Bet less and the edge grows slowly. (With a cap on winnings, a bit less than Kelly, around 10–15%, does slightly better, because you only need to reach the cap safely.) In trading, the strategy matters less than how much you risk per trade.</div>
        <div class="btns"><button class="btn" id="cf-again">Play again</button></div>`;
      end.hidden = false; end.scrollIntoView({ behavior: "smooth", block: "nearest" });
      end.querySelector("#cf-again").onclick = newGame;
      say(G.bank < BUST ? "A 60% edge and still bust. Position size killed you, not the coin." : "Now look at the white line. That's what boring 20% bets would have done.");
    }
    $("h").onclick = () => bet(true); $("t").onclick = () => bet(false);
    m.querySelectorAll(".chip").forEach(c => c.onclick = () => $("bet").value = Math.max(1, Math.floor(G.bank * +c.dataset.f)));
    addEventListener("keydown", e => { if (e.target.tagName === "INPUT") return; if (e.key === "h" || e.key === "H") bet(true); if (e.key === "t" || e.key === "T") bet(false); }, { signal });
    const ro = new ResizeObserver(draw); ro.observe($("chart"));
    newGame();
    return () => ro.disconnect();
  }
});
