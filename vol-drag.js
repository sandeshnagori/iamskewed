// Lab: Volatility Drag (1x vs 2x vs 3x daily-leveraged)
Arcade.registerLab({
  id: "vol-drag",
  title: "Volatility Drag",
  d: "Same index, 1x vs 2x vs 3x leverage. Why more leverage can mean less money.",
  lede: "+50% then −50% leaves you at −25%. That gap is volatility drag, and leverage multiplies it. See how 1x, 2x and 3x versions of the same index really grow.",
  rules: [
    "Average yearly return: the index's average (arithmetic) return. Volatility: how much it swings each year.",
    "2x and 3x funds reset their leverage every day, like real leveraged ETFs.",
    "Growth rate uses the standard formula: leverage × return − leverage² × volatility² ÷ 2.",
    "The chart is one simulated path of daily returns; press New path to see another. No fees or borrowing costs, so real funds do worse."],
  study: "Your money grows at roughly <b>μ − σ²/2</b>, not at the average return μ. Leverage L multiplies the return by L but the drag by <b>L²</b>. That's why 3x funds can shrink in years when the index ends flat or even slightly up.",
  mount(m) {
    const { slider, bindSliders, chart, sayBox, pct } = Arcade;
    const F = { mu: v => v + "%", sg: v => v + "%", yr: v => v + (v === 1 ? " year" : " years") };
    const L = [1, 2, 3], COL = ["#F2F0EA", "#FFD166", "#FF7A3D"];
    m.innerHTML = `
      <div class="readout">
        <div class="stat"><span>3x grows per year</span><b id="vd-g3">–</b></div>
        <div class="stat"><span>1x grows per year</span><b id="vd-g1">–</b></div>
        <div class="stat"><span>2x grows per year</span><b id="vd-g2">–</b></div>
        <div class="stat"><span>3x loses to 1x above</span><b id="vd-be">–</b></div>
      </div>
      <div class="fig" style="height:250px"><canvas id="vd-c"></canvas></div>
      <div class="legend">${L.map((l, i) => `<span><i style="background:${COL[i]}"></i>${l}x</span>`).join("")}<span>₹1,00,000 start · one simulated path · log scale</span></div>
      <div class="knobs">
        ${slider("mu", "Index average yearly return", { min: 0, max: 25, step: 1, value: 12, f: F.mu })}
        ${slider("sg", "Index volatility", { min: 5, max: 60, step: 1, value: 20, f: F.sg })}
        ${slider("yr", "Years held", { min: 1, max: 20, step: 1, value: 10, f: F.yr })}
        <div class="kn"><span>Same path, new luck</span><b></b><button class="btn ghost" id="vd-new" style="grid-column:1/-1">New path</button></div>
      </div>
      <div id="vd-rows"></div>
      ${sayBox("vd-say")}`;
    const $ = id => m.querySelector("#vd-" + id);
    const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    let Z = [], V = null;
    const needZ = n => { while (Z.length < n) Z.push(gauss()); };
    function run(v) {
      V = v; const mu = v.mu / 100, s = v.sg / 100, g = l => l * mu - l * l * s * s / 2;
      L.forEach(l => { const e = $("g" + l); e.textContent = (g(l) >= 0 ? "+" : "") + pct(g(l), 1); e.style.color = g(l) < 0 ? "var(--red)" : ""; });
      const be = Math.sqrt(mu / 2); $("be").textContent = mu > 0 ? pct(be, 1) + " vol" : "always";
      const fin = l => 100000 * Math.exp(g(l) * v.yr);
      $("rows").innerHTML = Arcade.bars(L.map((l, i) => [`${l}x after ${v.yr} yrs`, fin(l), Math.max(...L.map(fin)), COL[i], "₹" + Math.round(fin(l)).toLocaleString("en-IN")]));
      Arcade.type($("say"), g(3) < g(1) ? `At ${v.sg}% volatility, 3x grows slower than plain 1x. Triple the leverage, less money. That's the drag.` :
        g(3) < 0 ? "The index makes money but 3x shrinks. Leverage turned a winner into a loser." :
        `Calm markets: 3x wins here. Push volatility above ${pct(be, 0)} and watch it flip.`);
      draw();
    }
    function draw() {
      if (!V) return;
      const days = V.yr * 252, mu = V.mu / 100, s = V.sg / 100; needZ(days);
      const step = Math.max(1, Math.floor(days / 300));
      const paths = L.map(l => { let x = 100000; const out = [x]; for (let d = 0; d < days; d++) { x *= Math.max(0, 1 + l * (mu / 252 + s / Math.sqrt(252) * Z[d])); if ((d + 1) % step === 0) out.push(x); } return out; });
      const all = paths.flat().filter(x => x > 0), lo = Math.max(100, Math.min(...all) * .8), hi = Math.max(...all) * 1.2;
      chart($("c"), { N: paths[0].length - 1, min: lo, max: hi, log: true, guides: [[100000, "₹1L"]], series: paths.map((d, i) => ({ data: d, color: COL[i], width: i === 2 ? 2.6 : 1.8 })) });
    }
    const k = bindSliders(m, F, run);
    $("new").onclick = () => { Z = []; draw(); };
    const ro = new ResizeObserver(draw); ro.observe($("c"));
    return () => ro.disconnect();
  }
});
