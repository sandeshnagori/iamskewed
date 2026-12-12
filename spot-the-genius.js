// Spot the Genius: 1,000 managers, 10 secretly skilled, 10 years of track records
Arcade.register({
  id: "spot-the-genius",
  title: "Spot the Genius",
  lede: "1,000 fund managers. Each year, each one either beats the market or doesn't. 10 of them have real skill: a 60% chance of beating the market every year. The other 990 are flipping coins. Can you find the skilled ones?",
  rules: [
    "Run the decade and watch 10 years of results come in.",
    "Pick 3 managers from the top of the leaderboard to invest with.",
    "Then we reveal who was skilled, who was lucky, and how your picks do over the next 10 years."],
  study: "With 1,000 coin-flippers, about <b>1 will beat the market 10 years in a row</b> by pure luck (1,000 ÷ 2¹⁰). Real data agrees: S&P's SPIVA reports find most Indian active equity funds trail their benchmark over 10 years, and past winners rarely stay on top.",
  mount(m, { end }) {
    const { sayBox, rnd, shuffle } = Arcade;
    const M = 1000, SK = 10, Y = 10, PICK = 3;
    const A = ["Alpha", "Banyan", "Peak", "Tiger", "Lotus", "Vertex", "Monsoon", "Saffron", "Granite", "Falcon", "Nova", "Orbit", "Harbor", "Summit", "Indus", "Cedar", "Kestrel", "Meridian", "Aravali", "Ganga"];
    const B = ["Capital", "Partners", "Investments", "Asset Mgmt", "Fund", "Advisors"];
    m.innerHTML = `
      <div class="stats">
        <div class="stat"><span>Year</span><b id="sg-year"></b></div>
        <div class="stat"><span>Perfect records left</span><b id="sg-perfect"></b></div>
        <div class="stat"><span>Best record</span><b id="sg-best"></b></div>
        <div class="stat"><span>Picked</span><b id="sg-picked"></b></div>
      </div>
      <div class="sg-grid" id="sg-grid" aria-label="1,000 managers, brighter means more winning years"></div>
      <div class="legend"><span>Each square is one manager. Brighter = more years beating the market. Orange outline = perfect record so far.</span></div>
      <button class="btn" id="sg-run" style="width:100%;margin-top:12px">Run the decade</button>
      <div id="sg-board" hidden></div>
      ${sayBox("sg-say")}
      <style>
        .sg-grid{display:grid;grid-template-columns:repeat(50,minmax(0,1fr));gap:2px;background:var(--deep);border-radius:10px;padding:10px}
        .sg-grid i{display:block;aspect-ratio:1;border-radius:1px;background:#2A2D36}
        .sg-grid i.p{outline:1px solid var(--or)}
        .sg-board{margin-top:14px;display:grid;gap:6px}
        .sg-m{display:grid;grid-template-columns:2.2em minmax(0,1fr) auto auto;gap:10px;align-items:center;padding:8px 12px;border-radius:10px;border:2px solid var(--line);background:var(--deep);color:var(--ink);text-align:left;font-size:14px}
        .sg-m.on{border-color:var(--or)}
        .sg-m .rec{display:flex;gap:2px}.sg-m .rec i{width:9px;height:16px;border-radius:2px;display:block}
        .sg-m b{font-family:"JetBrains Mono",monospace;white-space:nowrap}
        .sg-m .who{font-size:11px;font-family:"JetBrains Mono",monospace}
        @media(max-width:600px){.sg-grid{grid-template-columns:repeat(25,minmax(0,1fr))}.sg-m{grid-template-columns:2em minmax(0,1fr) auto}.sg-m .rec{grid-column:2/-1}}
      </style>`;
    const $ = id => m.querySelector("#sg-" + id);
    const say = t => Arcade.type($("say"), t);
    let G, timer = null;
    const rec = r => `<span class="rec">${r.map(w => `<i style="background:${w ? "var(--or)" : "#3A3D47"}"></i>`).join("")}</span>`;
    function newGame() {
      const skilled = new Set(shuffle([...Array(M).keys()]).slice(0, SK));
      const names = shuffle(A.flatMap(a => B.map(b => a + " " + b)));
      G = { year: 0, picks: [], done: false, mgr: Array.from({ length: M }, (_, i) => ({ i, p: skilled.has(i) ? .6 : .5, rec: [], name: names[i % names.length] + " #" + (i + 1) })) };
      end.hidden = true; $("board").hidden = true; $("run").hidden = false; $("run").disabled = false;
      say("1,000 managers, all with slick decks and confident CEOs. 10 of them are actually good. Let's run the decade.");
      render();
    }
    const wins = mg => mg.rec.filter(Boolean).length;
    function render() {
      const perfect = G.year ? G.mgr.filter(mg => wins(mg) === G.year).length : M;
      $("year").textContent = `${G.year}/${Y}`; $("perfect").textContent = perfect;
      $("best").textContent = G.year ? `${Math.max(...G.mgr.map(wins))}/${G.year}` : "–"; $("picked").textContent = `${G.picks.length}/${PICK}`;
      $("grid").innerHTML = G.mgr.map(mg => { const w = wins(mg), a = G.year ? w / Y : 0; return `<i class="${G.year && w === G.year ? "p" : ""}" style="background:rgba(255,122,61,${(.08 + a * .92).toFixed(2)})"></i>`; }).join("");
    }
    function run() {
      $("run").disabled = true;
      timer = setInterval(() => {
        G.year++; G.mgr.forEach(mg => mg.rec.push(Math.random() < mg.p)); Arcade.sfx(G.year === Y ? "alarm" : "tick");
        const perfect = G.mgr.filter(mg => wins(mg) === G.year).length;
        say(G.year === 1 ? `Year 1: ${perfect} managers beat the market. Half the industry looks brilliant.` : G.year < Y ? `Year ${G.year}: ${perfect} still have a perfect record. The financial press is writing profiles.` : `Year 10. ${perfect} manager${perfect === 1 ? " has" : "s have"} beaten the market every single year. Pick your 3 geniuses below.`);
        render();
        if (G.year >= Y) { clearInterval(timer); timer = null; $("run").hidden = true; board(); }
      }, 450);
    }
    function board() {
      G.top = G.mgr.slice().sort((a, b) => wins(b) - wins(a) || Math.random() - .5).slice(0, 12);
      const el = $("board"); el.hidden = false;
      el.innerHTML = `<h3 style="margin:16px 0 6px">Leaderboard: top 12 after 10 years</h3><div class="sg-board">${G.top.map((mg, k) => `<button class="sg-m" data-i="${mg.i}"><b>#${k + 1}</b><span>${mg.name}</span>${rec(mg.rec)}<b>${wins(mg)}/10</b></button>`).join("")}</div>
        <button class="btn" id="sg-invest" disabled style="width:100%;margin-top:12px">Invest with my 3 picks</button>`;
      el.querySelectorAll(".sg-m").forEach(b => b.onclick = () => {
        if (G.done) return; const i = +b.dataset.i, k = G.picks.indexOf(i);
        if (k >= 0) G.picks.splice(k, 1); else if (G.picks.length < PICK) G.picks.push(i); Arcade.sfx("click");
        el.querySelectorAll(".sg-m").forEach(x => x.classList.toggle("on", G.picks.includes(+x.dataset.i)));
        el.querySelector("#sg-invest").disabled = G.picks.length !== PICK; render();
      });
      el.querySelector("#sg-invest").onclick = reveal;
    }
    function reveal() {
      G.done = true;
      const future = new Map(G.picks.map(i => [i, Array.from({ length: Y }, () => Math.random() < G.mgr[i].p)]));
      const found = G.picks.filter(i => G.mgr[i].p > .5).length;
      const topSk = G.top.filter(mg => mg.p > .5).length;
      Arcade.result("spot-the-genius", found);
      if (found) { Arcade.sfx("jackpot"); Arcade.burst(); Arcade.unlock("scout"); } else Arcade.sfx("lose");
      const sk = G.mgr.filter(mg => mg.p > .5).sort((a, b) => wins(b) - wins(a));
      const rank = mg => 1 + G.mgr.filter(o => wins(o) > wins(mg)).length;
      $("board").querySelectorAll(".sg-m").forEach(b => { b.disabled = true; const mg = G.mgr[+b.dataset.i]; b.insertAdjacentHTML("beforeend", `<span class="who" style="color:${mg.p > .5 ? "var(--good)" : "var(--dim)"}">${mg.p > .5 ? "SKILLED" : "LUCKY"}</span>`); });
      // histogram: actual vs pure luck expectation
      const C = (n, k) => { let r = 1; for (let j = 1; j <= k; j++) r = r * (n - k + j) / j; return r; };
      const hist = Array.from({ length: Y + 1 }, (_, k) => G.mgr.filter(mg => wins(mg) === k).length);
      const exp = Array.from({ length: Y + 1 }, (_, k) => M * C(Y, k) / 2 ** Y), hmax = Math.max(...hist, ...exp);
      end.innerHTML = `<h2>You found ${found} of the 10 skilled managers.</h2>
        <p>Your top 12 had ${topSk} skilled manager${topSk === 1 ? "" : "s"} in it. The 10 skilled ones finished with these records: ${sk.map(mg => `<b>${wins(mg)}/10</b> (#${rank(mg)})`).join(", ")}.</p>
        <h3 style="margin:16px 0 6px">Your picks, next 10 years</h3>
        <div class="sg-board">${G.picks.map(i => { const mg = G.mgr[i], f = future.get(i); return `<div class="sg-m"><b>${mg.p > .5 ? "★" : "·"}</b><span>${mg.name}<br><span class="who" style="color:${mg.p > .5 ? "var(--good)" : "var(--dim)"}">${mg.p > .5 ? "SKILLED" : "LUCKY"} · past ${wins(mg)}/10</span></span>${rec(f)}<b>${f.filter(Boolean).length}/10</b></div>`; }).join("")}</div>
        <h3 style="margin:16px 0 6px">All 1,000 track records vs pure luck</h3>
        <div class="sg-h">${hist.map((h, k) => `<div><i style="height:${h / hmax * 100}%"></i><u style="bottom:${exp[k] / hmax * 100}%"></u><span>${k}</span></div>`).join("")}</div>
        <div class="legend"><span><i style="background:var(--or)"></i>Managers with that many winning years</span><span><i style="background:var(--ink)"></i>What pure coin-flipping predicts</span></div>
        <div class="lesson"><b>10 years is not enough to tell a 60% manager from a lucky one.</b> A coin-flipper has a 1 in 1,024 chance of a perfect decade, and with 990 of them, someone almost always gets it. The skilled managers mostly sit in the crowd at 6 or 7 wins out of 10. When you pick a fund by its past returns, you are mostly picking luck.</div>
        <div class="btns"><button class="btn" id="sg-again">Play again</button></div>
        <style>.sg-h{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:4px;height:150px;background:var(--deep);border-radius:10px;padding:10px 10px 24px}.sg-h div{position:relative;height:100%;display:flex;align-items:flex-end}.sg-h i{display:block;width:100%;background:var(--or);border-radius:3px 3px 0 0}.sg-h u{position:absolute;left:-2px;right:-2px;height:2px;background:var(--ink)}.sg-h span{position:absolute;bottom:-20px;width:100%;text-align:center;font:11px "JetBrains Mono",monospace;color:var(--dim)}</style>`;
      end.hidden = false; end.scrollIntoView({ behavior: "smooth", block: "nearest" });
      end.querySelector("#sg-again").onclick = newGame;
      say(found ? "You found some skill, but look how few of the top 12 were actually good." : "Zero skilled picks. The leaderboard was mostly a luck leaderboard.");
    }
    $("run").onclick = run;
    newGame();
    return () => clearInterval(timer);
  }
});
