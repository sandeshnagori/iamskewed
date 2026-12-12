// The 37% Rule (optimal stopping / secretary problem), framed as a flat hunt
Arcade.register({
  id: "37-percent-rule",
  title: "The 37% Rule",
  lede: "You're hunting for a flat. 20 flats, shown one at a time, in random order. Take one and the hunt ends. Skip one and it's gone forever. You only win if you take the best of all 20.",
  rules: [
    "Each flat gets a hidden score from 1 to 99. You see a flat's score only when you visit it.",
    "Take it, or move on. You can never go back to a flat you skipped.",
    "If you reach flat 20, you have to take it. Play 5 rounds."],
  study: "Mathematicians solved this in the 1960s. The best strategy: <b>look at the first 37% without committing</b>, then take the first one better than everything you've seen. It finds the very best about <b>37% of the time</b>, whether there are 20 options or 20,000.",
  mount(m, { end }) {
    const { sayBox, rnd, shuffle } = Arcade;
    const N = 20, ROUNDS = 5, CUT = 7;
    m.innerHTML = `
      <div class="stats">
        <div class="stat"><span>Round</span><b id="sr-round"></b></div>
        <div class="stat"><span>Flat</span><b id="sr-pos"></b></div>
        <div class="stat"><span>Best seen</span><b id="sr-best"></b></div>
        <div class="stat"><span>Wins</span><b id="sr-wins"></b></div>
      </div>
      <div class="sr-slots" id="sr-slots"></div>
      <div class="sr-now">
        <div class="sr-card" id="sr-card"><span class="mono">FLAT</span><b class="pix" id="sr-num"></b><span class="mono">SCORE</span><strong class="pix" id="sr-score"></strong></div>
        <div class="sr-act">
          <div class="choice"><button id="sr-take">Take this flat</button><button class="alt" id="sr-next">Next flat →</button></div>
          <button class="btn ghost" id="sr-round-btn" hidden style="width:100%;margin-top:10px">Next round</button>
        </div>
      </div>
      ${sayBox("sr-say")}
      <style>
        .sr-slots{display:grid;grid-template-columns:repeat(20,minmax(0,1fr));gap:4px;height:120px;align-items:end;background:var(--deep);border-radius:10px;padding:10px}
        .sr-slot{position:relative;height:100%;display:flex;align-items:flex-end}
        .sr-slot i{display:block;width:100%;border-radius:3px 3px 0 0;background:#3A3D47;transition:height .25s}
        .sr-slot.q i{height:8px;background:#22242b}
        .sr-slot.cur i{background:var(--or)}
        .sr-slot.pick i{background:var(--or)}
        .sr-slot.best i{background:var(--good)}
        .sr-slot.best.pick i{background:repeating-linear-gradient(45deg,var(--good) 0 4px,var(--or) 4px 8px)}
        .sr-now{display:grid;grid-template-columns:minmax(0,180px) minmax(0,1fr);gap:16px;align-items:center;margin-top:14px}
        .sr-card{display:grid;justify-items:center;gap:2px;padding:14px;border-radius:12px;background:var(--deep);border:2px solid var(--or)}
        .sr-card span{font-size:11px;color:var(--dim)}.sr-card b{font-size:22px}.sr-card strong{font-size:46px;line-height:1;color:var(--or)}
        @media(max-width:520px){.sr-slots{grid-template-columns:repeat(10,minmax(0,1fr));height:150px}.sr-now{grid-template-columns:1fr}}
      </style>`;
    const $ = id => m.querySelector("#sr-" + id);
    let R, rounds = [], wins = 0, round = 0;
    const say = t => Arcade.type($("say"), t);
    const newList = () => shuffle(Array.from({ length: 99 }, (_, i) => i + 1)).slice(0, N);
    function startRound() {
      round++; R = { v: newList(), i: 0, done: false, pick: -1 };
      $("take").disabled = $("next").disabled = false; $("round-btn").hidden = true;
      say(round === 1 ? "Flat 1. Nice balcony. But is it the best of all 20? Take it, or move on?" : `Round ${round}. Fresh list of 20 flats. New strategy?`);
      render();
    }
    function render() {
      const best = Math.max(...R.v.slice(0, R.i + 1));
      $("round").textContent = `${round}/${ROUNDS}`; $("pos").textContent = `${R.i + 1}/${N}`;
      $("best").textContent = R.i ? Math.max(...R.v.slice(0, R.i)) : "–"; $("wins").textContent = wins;
      $("num").textContent = R.i + 1; $("score").textContent = R.v[R.i];
      const top = Math.max(...R.v);
      $("slots").innerHTML = R.v.map((v, j) => {
        const shown = R.done || j <= R.i;
        const cls = !shown ? "q" : R.done ? (j === R.pick ? "pick " : "") + (v === top ? "best" : "") : j === R.i ? "cur" : "";
        return `<div class="sr-slot ${cls}" title="${shown ? "Flat " + (j + 1) + ": " + v : ""}"><i style="height:${shown ? v : 8}%"></i></div>`;
      }).join("");
      $("next").disabled = R.done || R.i === N - 1;
    }
    function take() {
      if (R.done) return;
      R.done = true; R.pick = R.i;
      const top = Math.max(...R.v), got = R.v[R.i], won = got === top;
      if (won) { wins++; Arcade.sfx("win"); Arcade.burst(); } else Arcade.sfx("lose");
      rounds.push(R.v.slice());
      $("take").disabled = $("next").disabled = true;
      const rank = R.v.filter(v => v > got).length + 1;
      say(won ? `You got the best flat (score ${got}). Was that skill or luck? Play on and find out.` :
        `You took a ${got}. The best was a ${top} at flat ${R.v.indexOf(top) + 1}. Yours ranked #${rank} of 20.${R.v.indexOf(top) > R.i ? " It was still ahead of you." : " You'd already walked past it."}`);
      render();
      if (round < ROUNDS) { $("round-btn").hidden = false; } else finish();
    }
    function next() {
      if (R.done || R.i >= N - 1) return;
      R.i++; Arcade.sfx("tick");
      const prevBest = Math.max(...R.v.slice(0, R.i));
      if (R.i === N - 1) say("Last flat. You have to take this one.");
      else if (R.v[R.i] > prevBest) say(`Flat ${R.i + 1} beats everything you've seen so far. Take it?`);
      else say(`Flat ${R.i + 1} is worse than your best so far (${prevBest}). Keep going?`);
      render();
      if (R.i === N - 1) { $("next").disabled = true; }
    }
    // exact win probability for cutoff r (reject first r, then take first record)
    const P = r => r === 0 ? 1 / N : (r / N) * Array.from({ length: N - r }, (_, j) => 1 / (r + j)).reduce((a, b) => a + b, 0);
    const ruleOn = v => { const bar = Math.max(...v.slice(0, CUT)); let k = v.findIndex((x, j) => j >= CUT && x > bar); if (k < 0) k = N - 1; return v[k] === Math.max(...v); };
    function finish() {
      const ruleWins = rounds.filter(ruleOn).length;
      Arcade.result("37-percent-rule", wins); if (wins >= 2) Arcade.unlock("flat");
      const probs = Array.from({ length: N }, (_, r) => P(r)), pmax = Math.max(...probs);
      end.innerHTML = `<h2>You found the best flat ${wins} of 5 times.</h2>
        <p>On your exact 5 lists, the 37% rule would have found it <b>${ruleWins} of 5</b> times. Over thousands of rounds it wins about ${Arcade.pct(P(CUT))} of the time.</p>
        <div class="sr-curve"><div class="sr-cbars">${probs.map((p, r) => `<div title="Skip ${r}: ${Arcade.pct(p, 1)}"><i style="height:${p / pmax * 100}%;background:${r === CUT ? "var(--or)" : "#3A3D47"}"></i></div>`).join("")}</div>
        <div class="sr-cap mono"><span>skip 0</span><span>chance of finding the best flat, by how many you skip first</span><span>skip 19</span></div></div>
        <div class="lesson"><b>Skip the first 7 of 20 flats (37%)</b> just to learn what "good" looks like. Then take the first flat that beats all of them. Skip too few and you commit before you know the market. Skip too many and the best one has already gone. The same logic applies to hiring, house hunting and waiting for a trade setup.</div>
        <div class="btns"><button class="btn" id="sr-again">Play 5 more rounds</button></div>
        <style>.sr-curve{margin:14px 0}.sr-cbars{display:grid;grid-template-columns:repeat(20,minmax(0,1fr));gap:3px;height:110px;align-items:end;background:var(--deep);border-radius:10px;padding:10px}.sr-cbars div{height:100%;display:flex;align-items:flex-end}.sr-cbars i{display:block;width:100%;border-radius:3px 3px 0 0}.sr-cap{display:flex;justify-content:space-between;gap:8px;font-size:11px;color:var(--dim);margin-top:6px}@media(max-width:520px){.sr-cap span:nth-child(2){display:none}}</style>`;
      end.hidden = false; end.scrollIntoView({ behavior: "smooth", block: "nearest" });
      end.querySelector("#sr-again").onclick = () => { wins = 0; round = 0; rounds = []; end.hidden = true; startRound(); };
      say(ruleWins > wins ? "The rule beat you on your own lists. Annoying, I know." : ruleWins === wins ? "You matched the 37% rule. Did you use it without knowing?" : "You beat the rule this time. Over 1,000 rounds, the rule wins. Luck runs out.");
    }
    $("take").onclick = take; $("next").onclick = next; $("round-btn").onclick = startRound;
    startRound();
  }
});
