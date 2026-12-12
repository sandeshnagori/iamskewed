// Lab: Risk-of-Ruin Simulator (fixed-fractional position sizing, Monte Carlo)
Arcade.registerLab({
  id: "risk-of-ruin",
  title: "Risk-of-Ruin Simulator",
  d: "Win rate, reward-to-risk, % risked per trade. 1,000 futures, how many blow up.",
  lede: "Put in your real trading numbers. We run 1,000 possible futures of the same strategy and count how many hit a crushing drawdown along the way.",
  rules: [
    "Win rate: how often a trade hits target. Reward-to-risk: average win divided by average loss (2 means you win ₹2 for every ₹1 you risk).",
    "Risk per trade: % of your current capital you lose when a trade fails. Each trade re-sizes to your capital (fixed-fractional sizing).",
    "Drawdown limit: the fall from your highest point that you'd call ruin. Most traders quit or get margin-called well before −50%.",
    "Every slider re-runs 1,000 simulated futures instantly. Start capital ₹1,00,000. No fees or slippage."],
  study: "<b>Edge per trade</b> = win rate × reward − loss rate, in units of risk (R). Positive edge is necessary, not sufficient: with too much size, even a good edge goes bust. The Kelly fraction (win rate − loss rate ÷ reward) is the size that grows fastest; risking more than it adds drawdown and <b>lowers</b> growth.",
  mount(m) {
    const { slider, bindSliders, chart, sayBox } = Arcade;
    const P = 1000, CAP = 100000;
    const inr = v => v >= 1e7 ? "₹" + (v / 1e7).toFixed(2) + " Cr" : v >= 1e5 ? "₹" + (v / 1e5).toFixed(2) + " L" : "₹" + Math.round(v).toLocaleString("en-IN");
    const F = { wr: v => v + "%", rr: v => v.toFixed(2) + " : 1", rk: v => v + "%", n: v => v + " trades", dd: v => "−" + v + "%" };
    m.innerHTML = `
      <div class="readout">
        <div class="stat"><span>Futures that hit the drawdown limit</span><b id="rr-ruin">–</b></div>
        <div class="stat"><span>Median ending capital</span><b id="rr-med">–</b></div>
        <div class="stat"><span>Unlucky 5% end below</span><b id="rr-p5">–</b></div>
        <div class="stat"><span>Edge per trade</span><b id="rr-edge">–</b></div>
      </div>
      <div class="fig" style="height:260px"><canvas id="rr-c"></canvas></div>
      <div class="legend"><span><i style="background:rgba(242,240,234,.5)"></i>40 sample futures</span><span><i style="background:var(--or)"></i>Median</span><span><i style="background:var(--good)"></i>Lucky 5%</span><span><i style="background:var(--red)"></i>Unlucky 5%</span><span>Log scale</span></div>
      <div class="chips" style="margin-top:14px">${[["Scalper", 70, .5, 3], ["Trend follower", 35, 3, 2], ["Option seller", 85, .25, 5], ["Coin-flip YOLO", 50, 1, 25], ["Disciplined", 50, 1.5, 1]].map(([n, a, b, c]) => `<button class="chip" data-p="${a},${b},${c}">${n}</button>`).join("")}</div>
      <div class="knobs">
        ${slider("wr", "Win rate", { min: 20, max: 90, step: 1, value: 50, f: F.wr })}
        ${slider("rr", "Reward-to-risk", { min: .25, max: 5, step: .25, value: 1.5, f: F.rr })}
        ${slider("rk", "Risk per trade", { min: .25, max: 25, step: .25, value: 5, f: F.rk })}
        ${slider("n", "Number of trades", { min: 50, max: 1000, step: 50, value: 300, f: F.n })}
        ${slider("dd", "Drawdown you'd call ruin", { min: 20, max: 90, step: 5, value: 50, f: F.dd })}
        <div class="kn"><span>Kelly says risk</span><b id="rr-kelly">–</b><span class="note" style="grid-column:1/-1;margin:0">The size that grows fastest for this win rate and reward.</span></div>
      </div>
      ${sayBox("rr-say")}`;
    const $ = id => m.querySelector("#rr-" + id);
    let last = null;
    function run({ wr, rr, rk, n, dd }) {
      const p = wr / 100, f = rk / 100, lim = 1 - dd / 100;
      const all = new Float32Array(P * (n + 1)); let ruined = 0; const finals = new Float64Array(P);
      for (let k = 0; k < P; k++) {
        let eq = 1, peak = 1, hit = false; all[k * (n + 1)] = 1;
        for (let t = 1; t <= n; t++) {
          eq *= Math.random() < p ? 1 + f * rr : 1 - f;
          if (eq > peak) peak = eq; if (!hit && eq <= peak * lim) hit = true;
          all[k * (n + 1) + t] = eq;
        }
        if (hit) ruined++; finals[k] = eq;
      }
      const q = (arr, pc) => { const s = Array.from(arr).sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(pc * s.length))]; };
      const step = Math.max(1, Math.floor(n / 150)), idx = []; for (let t = 0; t <= n; t += step) idx.push(t); if (idx.at(-1) !== n) idx.push(n);
      const band = pc => idx.map(t => { const col = new Float64Array(P); for (let k = 0; k < P; k++) col[k] = all[k * (n + 1) + t]; return q(col, pc) * CAP; });
      const samples = Array.from({ length: 40 }, (_, k) => idx.map(t => all[k * (n + 1) + t] * CAP));
      last = { idx, p5: band(.05), p50: band(.5), p95: band(.95), samples };
      const edge = p * rr - (1 - p), kelly = p - (1 - p) / rr, ruin = ruined / P;
      $("ruin").textContent = Arcade.pct(ruin, 1); $("ruin").style.color = ruin > .2 ? "var(--red)" : ruin > .05 ? "var(--or)" : "var(--good)";
      $("med").textContent = inr(q(finals, .5) * CAP); $("p5").textContent = inr(q(finals, .05) * CAP);
      $("edge").textContent = (edge >= 0 ? "+" : "−") + Math.abs(edge).toFixed(2) + "R"; $("edge").style.color = edge > 0 ? "var(--good)" : "var(--red)";
      $("kelly").textContent = kelly > 0 ? (kelly * 100).toFixed(1) + "%" : "don't trade";
      Arcade.type($("say"), edge <= 0 ? "No edge. Each trade loses money on average. No position size fixes that: smaller size only makes you lose slower." :
        f > kelly * 2 ? `You're risking ${rk}% but Kelly says ${(kelly * 100).toFixed(1)}%. Around twice Kelly, even a real edge stops growing your money; beyond that it shrinks it.` :
        f > kelly ? `Over Kelly (${(kelly * 100).toFixed(1)}%). You get bigger drawdowns AND less growth than a smaller size. Pure pain.` :
        ruin > .2 ? `${Math.round(ruin * 100)} in 100 futures hit −${dd}%. Would you survive that emotionally?` :
        f <= kelly / 2 ? "Half-Kelly or less. Slower, but this is how pros size: most of the growth, a fraction of the pain." : "Inside Kelly. Decent sizing for this edge. Now go check your win rate is real.");
      draw();
    }
    function draw() {
      if (!last) return;
      const vals = [...last.p5, ...last.p95, ...last.samples.flat()].filter(v => v > 0);
      const lo = Math.max(1, Math.min(...vals) * .8), hi = Math.max(...vals) * 1.2;
      chart($("c"), { N: last.idx.length - 1, min: lo, max: hi, log: true, guides: [[CAP, "₹1L start"]],
        series: [...last.samples.map(s => ({ data: s, color: "#F2F0EA", width: 1, alpha: .18 })), { data: last.p5, color: "#D34843", width: 2 }, { data: last.p95, color: "#7BD389", width: 2 }, { data: last.p50, color: "#FF7A3D", width: 3 }] });
    }
    const k = bindSliders(m, F, run);
    m.querySelectorAll("[data-p]").forEach(c => c.onclick = () => { const [a, b, d] = c.dataset.p.split(",").map(Number); k.set({ wr: a, rr: b, rk: d }); });
    const ro = new ResizeObserver(draw); ro.observe($("c"));
    return () => ro.disconnect();
  }
});
