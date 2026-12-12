// Lab: Drawdown Recovery
Arcade.registerLab({
  id: "drawdown",
  title: "Drawdown Recovery",
  d: "Why −50% needs +100%, how long the climb back takes, and how a losing streak becomes a drawdown.",
  lede: "Losses and gains aren't symmetric. Drag the slider and watch how fast the climb back gets steep.",
  rules: [
    "Drawdown: how far your account has fallen from its peak.",
    "Gain needed: the return that takes you back to the old peak. Formula: 1 ÷ (1 − drawdown) − 1.",
    "Years to recover: at a steady yearly return you choose, compounded.",
    "Losing streak: a run of losses at a fixed % risk per trade, each sized on what's left."],
  study: "This is why survival comes first. A −10% month needs +11% to fix. A −50% year needs +100%, which at a solid 12% a year takes about <b>6 years</b> of doing everything right.",
  mount(m) {
    const { slider, bindSliders, chart, sayBox, pct } = Arcade;
    const F = { dd: v => "−" + v + "%", ar: v => v + "% / year", rk: v => v + "%", ls: v => v + " in a row" };
    const need = d => 1 / (1 - d) - 1, years = (d, r) => Math.log(1 / (1 - d)) / Math.log(1 + r);
    m.innerHTML = `
      <div class="readout">
        <div class="stat"><span>Gain needed to get back</span><b id="dr-need">–</b></div>
        <div class="stat"><span>Years to recover</span><b id="dr-yrs">–</b></div>
        <div class="stat"><span>₹1,00,000 becomes</span><b id="dr-left">–</b></div>
        <div class="stat"><span>Gain ÷ loss</span><b id="dr-ratio">–</b></div>
      </div>
      <div class="fig" style="height:240px"><canvas id="dr-c"></canvas></div>
      <div class="legend"><span><i style="background:var(--or)"></i>Gain needed (log scale) for each drawdown from 0% to 90%</span></div>
      <div class="knobs">
        ${slider("dd", "Drawdown", { min: 1, max: 95, step: 1, value: 50, f: F.dd })}
        ${slider("ar", "Yearly return while recovering", { min: 2, max: 40, step: 1, value: 12, f: F.ar })}
      </div>
      <h3 style="margin:18px 0 6px;font-size:18px">From losing streak to drawdown</h3>
      <div class="knobs">
        ${slider("rk", "Risk per trade", { min: .5, max: 20, step: .5, value: 2, f: F.rk })}
        ${slider("ls", "Losses in a row", { min: 1, max: 30, step: 1, value: 10, f: F.ls })}
      </div>
      <p class="note" id="dr-streak" style="font-size:15px;color:var(--soft)"></p>
      <table class="tbl"><thead><tr><th>Drawdown</th><th>Gain needed</th><th>Years at your return</th></tr></thead><tbody id="dr-tb"></tbody></table>
      ${sayBox("dr-say")}`;
    const $ = id => m.querySelector("#dr-" + id);
    let v0 = null;
    function run(v) {
      v0 = v; const d = v.dd / 100, r = v.ar / 100, n = need(d), y = years(d, r);
      $("need").textContent = "+" + pct(n, n < 1 ? 1 : 0); $("yrs").textContent = y.toFixed(1);
      $("left").textContent = "₹" + Math.round(100000 * (1 - d)).toLocaleString("en-IN"); $("ratio").textContent = (n / d).toFixed(2) + "×";
      const sd = 1 - (1 - v.rk / 100) ** v.ls;
      $("streak").innerHTML = `${v.ls} losses in a row at ${v.rk}% risk each = <b style="color:var(--red)">${pct(-sd, 1)}</b> drawdown, which needs <b style="color:var(--or)">+${pct(need(sd), 1)}</b> to recover. At a 50% win rate, a new streak of ${v.ls}+ losses starts about once every ${Math.round(2 ** (v.ls + 1)).toLocaleString("en-IN")} trades.`;
      const rows = [10, 20, 30, 40, 50, 60, 75, 90];
      $("tb").innerHTML = rows.map(x => `<tr class="${Math.abs(x - v.dd) < 5 ? "on" : ""}"><td>−${x}%</td><td>+${pct(need(x / 100), 1)}</td><td>${years(x / 100, r).toFixed(1)} yrs</td></tr>`).join("");
      Arcade.type($("say"), v.dd <= 10 ? "Small drawdowns are cheap to fix. This is where you want to live." : v.dd < 40 ? `−${v.dd}% already needs +${pct(n, 0)}. The gap grows faster than the loss.` : v.dd < 75 ? `At −${v.dd}% you need +${pct(n, 0)}. That's ${y.toFixed(1)} years of good returns just to get back to where you were.` : "This deep, recovery is a lottery ticket. The only fix is never getting here.");
      draw();
    }
    function draw() {
      if (!v0) return;
      const xs = Array.from({ length: 91 }, (_, i) => i), ys = xs.map(x => Math.max(.5, need(x / 100) * 100));
      chart($("c"), { N: 90, min: .5, max: 1200, log: true, guides: [[100, "+100%"], [10, "+10%"]], vlines: v0.dd <= 90 ? [[v0.dd, "−" + v0.dd + "%", "#FF7A3D"]] : [], series: [{ data: ys, color: "#FF7A3D", width: 2.5 }] });
    }
    bindSliders(m, F, run);
    const ro = new ResizeObserver(draw); ro.observe($("c"));
    return () => ro.disconnect();
  }
});
