// Turkey Day: Taleb's turkey, with an escape hatch that costs grain every day
Arcade.register({
  id: "turkey-day",
  title: "Turkey Day",
  lede: "You are a turkey. Every morning the farmer brings you 10 grain. Every day the evidence says: this farmer loves me. Keep the escape hatch open, or save the grain?",
  rules: [
    "Each day you earn 10 grain. Keeping the escape hatch open costs 6 grain a day.",
    "Somewhere before day 1,000 Thanksgiving might come, or it might not. Nobody tells you when.",
    "On Thanksgiving, an open hatch saves you and you keep your grain. A closed hatch: game over, grain worth ₹0.",
    "Make it to day 1,000 and you retire with everything you saved."],
  study: "From Nassim Taleb's <b>The Black Swan</b> (2007): a turkey fed for 1,000 days grows more confident every day, and its confidence is highest on the day before Thanksgiving. The trust meter uses Laplace's rule of succession: after n good days out of n, the chance tomorrow is good is (n+1)/(n+2).",
  mount(m, { end }) {
    const { sayBox, chart, rnd, pct } = Arcade;
    const FEED = 10, COST = 6, MAX = 1000;
    m.innerHTML = `
      <div class="stats">
        <div class="stat"><span>Day</span><b id="tk-day"></b></div>
        <div class="stat"><span>Grain</span><b id="tk-grain"></b></div>
        <div class="stat"><span>Trust in farmer</span><b id="tk-trust"></b></div>
        <div class="stat"><span>Spent on hatch</span><b id="tk-spent"></b></div>
      </div>
      <div class="fig"><canvas id="tk-chart"></canvas></div>
      <div class="legend"><span><i style="background:var(--or)"></i>Your grain</span><span><i style="background:var(--ink)"></i>Grain if you'd never paid for the hatch</span></div>
      <div class="tk-row">
        <button class="tk-hatch" id="tk-hatch" aria-pressed="true"><span class="pix">ESCAPE HATCH</span><b id="tk-hs">OPEN</b><small class="mono">−6 grain / day</small></button>
        <div class="tk-go">
          <button class="btn" id="tk-d1">Next day</button>
          <button class="btn ghost" id="tk-d10">+10 days</button>
          <button class="btn ghost" id="tk-d100">+100 days</button>
        </div>
      </div>
      ${sayBox("tk-say")}
      <style>
        .tk-row{display:grid;grid-template-columns:minmax(0,200px) minmax(0,1fr);gap:14px;margin-top:14px;align-items:stretch}
        .tk-hatch{display:grid;gap:2px;justify-items:start;padding:12px 14px;border-radius:12px;border:2px solid var(--good);background:rgba(123,211,137,.08);color:var(--ink);text-align:left}
        .tk-hatch span{font-size:12px}.tk-hatch b{font:22px Silkscreen,monospace;color:var(--good)}.tk-hatch small{color:var(--dim);font-size:11px}
        .tk-hatch[aria-pressed=false]{border-color:var(--line);background:transparent}.tk-hatch[aria-pressed=false] b{color:var(--dim)}
        .tk-go{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
        .tk-go .btn{padding:0 8px}
        @media(max-width:600px){.tk-row{grid-template-columns:1fr}}
      </style>`;
    const $ = id => m.querySelector("#tk-" + id);
    const say = t => Arcade.type($("say"), t);
    let G;
    const trust = n => (n + 1) / (n + 2);
    const draw = () => G && chart($("chart"), { N: MAX, min: 0, max: MAX * FEED, guides: [], series: [{ data: G.free, color: "#F2F0EA", width: 1.2, alpha: .5 }, { data: G.hist, color: "#FF7A3D", width: 2.5 }] });
    function upd() {
      $("day").textContent = G.day; $("grain").textContent = G.grain.toLocaleString("en-IN"); $("spent").textContent = G.spent.toLocaleString("en-IN");
      $("trust").textContent = pct(trust(G.day), G.day > 200 ? 2 : 1);
      $("hatch").setAttribute("aria-pressed", G.open); $("hs").textContent = G.open ? "OPEN" : "CLOSED";
    }
    function newGame() {
      G = { day: 0, grain: 0, spent: 0, open: true, over: false, closedDays: 0, hist: [0], free: [0], tday: Math.random() < .85 ? 100 + rnd(901) : Infinity };
      end.hidden = true; ["d1", "d10", "d100", "hatch"].forEach(b => $(b).disabled = false);
      say("Day 0. A kind farmer. Free food. Still, the hatch is open, just in case. It costs 6 grain a day."); upd(); draw();
    }
    const lines = [[1, "Fed again. Data point #1 says: farmer = good."], [30, "A month of meals. The hatch is starting to feel expensive."], [100, "100 days, 100 meals. Every analyst agrees: the farmer is a friend."],
      [250, "Day 250. You've spent a fortune on a hatch you've never used."], [500, "500 days of evidence. Statistically, you've never been safer."], [800, "Day 800. Trust at 99.9%. Closing the hatch would double your daily grain…"]];
    function step(n) {
      Arcade.sfx("tick");
      for (let k = 0; k < n && !G.over; k++) {
        G.day++;
        if (G.day === G.tday) { thanksgiving(); return; }
        G.grain += FEED; if (G.open) { G.grain -= COST; G.spent += COST; } else G.closedDays++;
        G.hist.push(G.grain); G.free.push(G.day * FEED);
        if (G.day >= MAX) { finish("retired"); return; }
      }
      const l = lines.filter(([d]) => d <= G.day).at(-1);
      if (l) say(G.open || G.day < 30 ? l[1] : `Day ${G.day}. Hatch closed, grain flowing. Trust: ${pct(trust(G.day), 2)}.`);
      upd(); draw();
    }
    function thanksgiving() {
      const t = trust(G.day - 1);
      if (G.open) { G.hist.push(G.grain); G.free.push(0); finish("escaped", t); }
      else { G.hist.push(0); G.free.push(0); G.grain = 0; finish("eaten", t); }
    }
    function finish(how, t) {
      G.over = true; ["d1", "d10", "d100", "hatch"].forEach(b => $(b).disabled = true); upd(); draw();
      Arcade.result("turkey-day", G.grain);
      if (how === "eaten") { Arcade.sfx("bust"); Arcade.shake(m); } else if (how === "escaped") { Arcade.sfx("jackpot"); Arcade.burst(); Arcade.unlock("turkey"); } else Arcade.sfx("win");
      const head = how === "eaten" ? `Day ${G.day}: Thanksgiving. Game over.` : how === "escaped" ? `Day ${G.day}: Thanksgiving. You escaped!` : "Day 1,000. You retired, uneaten.";
      const txt = how === "eaten" ? `Yesterday your trust in the farmer was ${pct(t, 2)}, the highest it had ever been. The hatch was closed. All your grain is now worth nothing.` :
        how === "escaped" ? `The farmer came with an axe. You slipped out through the hatch with ${G.grain.toLocaleString("en-IN")} grain. Your trust the day before: ${pct(t, 2)}.` :
        `Thanksgiving never came this time. ${G.closedDays ? `Closing the hatch for ${G.closedDays} days paid off, this time.` : "You paid for the hatch every day and never used it. That's what insurance looks like when it works."}`;
      const always = how === "retired" ? MAX * (FEED - COST) : (G.day - 1) * (FEED - COST), never = how === "retired" ? MAX * FEED : 0;
      end.innerHTML = `<h2>${head}</h2><p>${txt}</p>
        ${Arcade.bars([["You", G.grain, MAX * FEED, "var(--or)", G.grain.toLocaleString("en-IN")], ["Hatch always open", always, MAX * FEED, "var(--ink)", always.toLocaleString("en-IN")], ["Hatch never open", never, MAX * FEED, "var(--red)", how === "retired" ? never.toLocaleString("en-IN") : "eaten"]])}
        <div class="lesson"><b>A thousand good days told the turkey nothing about day 1,001.</b> Its confidence was highest exactly when the danger was highest. Every day without a crash makes protection look like a waste: stop-losses, hedges, cash. Selling options, leverage and "it has never gone below this level" all feel safest just before they stop working.</div>
        <div class="btns"><button class="btn" id="tk-again">Play again</button></div>`;
      end.hidden = false; end.scrollIntoView({ behavior: "smooth", block: "nearest" });
      end.querySelector("#tk-again").onclick = newGame;
      say(how === "eaten" ? "1,000 days of data. Zero information about the one day that mattered." : how === "escaped" ? "Paranoid turkeys live longer." : "This time it worked out. In this game Thanksgiving comes 85% of the time. Feeling lucky again?");
    }
    $("d1").onclick = () => step(1); $("d10").onclick = () => step(10); $("d100").onclick = () => step(100);
    $("hatch").onclick = () => { if (G.over) return; Arcade.sfx("clank"); G.open = !G.open; upd(); say(G.open ? "Hatch open. Safe, but 6 grain a day poorer." : "Hatch closed. +6 grain a day. The farmer has never let you down, right?"); };
    const ro = new ResizeObserver(draw); ro.observe($("chart"));
    newGame();
    return () => ro.disconnect();
  }
});
