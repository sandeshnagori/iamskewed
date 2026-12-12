// Lab: Monte Carlo Equity Curves (lump sum + monthly SIP, normal or fat-tailed returns)
Arcade.registerLab({
  id: "monte-carlo",
  title: "Monte Carlo Equity Curves",
  d: "One investing plan, 2,000 possible futures. See the range, not just the average.",
  lede: "Calculators show one smooth line at 12% a year. Real markets give you one of thousands of bumpy paths. Here are 2,000 of them for your plan.",
  rules: [
    "Start amount plus a monthly SIP, invested at the start of each month.",
    "Expected return and volatility describe the market you invest in. These are your assumptions: equity indices have historically delivered double-digit average returns with big swings, but the past is no promise.",
    "Fat tails: draws monthly returns from a Student-t distribution (4 degrees of freedom) with the same volatility, so extreme months happen far more often than a bell curve allows. Over long horizons they mostly average out; the damage is in the worst months.",
    "The fan shows the 5th, 25th, 50th, 75th and 95th percentile at each month. Taxes, fees and inflation are ignored."],
  study: "The <b>median</b> outcome is below the 'average return' line, because volatility drags compounding down. And the spread is huge: the lucky and unlucky futures of the same plan can differ by several times. <b>Plan for the bad paths</b>, not the average one.",
  mount(m) {
    const { slider, bindSliders, chart, sayBox, pct } = Arcade;
    const P = 2000;
    const inr = v => v >= 1e7 ? "₹" + (v / 1e7).toFixed(2) + " Cr" : v >= 1e5 ? "₹" + (v / 1e5).toFixed(1) + " L" : "₹" + Math.round(v).toLocaleString("en-IN");
    const F = { st: v => inr(v), sip: v => inr(v) + " / mo", mu: v => v + "%", sg: v => v + "%", yr: v => v + " years" };
    m.innerHTML = `
      <div class="readout">
        <div class="stat"><span>Median ending value</span><b id="mc-med">–</b></div>
        <div class="stat"><span>You invest</span><b id="mc-inv">–</b></div>
        <div class="stat"><span>Unlucky 5% end below</span><b id="mc-p5">–</b></div>
        <div class="stat"><span>Chance you end below what you put in</span><b id="mc-loss">–</b></div>
      </div>
      <div class="fig" style="height:270px"><canvas id="mc-c"></canvas></div>
      <div class="legend"><span><i style="background:var(--or)"></i>Median</span><span><i style="background:rgba(255,122,61,.55)"></i>25th–75th</span><span><i style="background:rgba(255,122,61,.25)"></i>5th–95th</span><span><i style="background:var(--ink)"></i>Money put in</span><span><i style="background:#5B9BFF"></i>Smooth "12% a year" line</span></div>
      <p class="note" id="mc-wm" style="font-size:14px;color:var(--soft)"></p>
      <div class="chips" style="margin-top:14px" id="mc-tail"><button class="chip on" data-t="0">Normal returns</button><button class="chip" data-t="1">Fat tails</button></div>
      <div class="knobs">
        ${slider("st", "Start amount", { min: 0, max: 5000000, step: 50000, value: 500000, f: F.st })}
        ${slider("sip", "Monthly SIP", { min: 0, max: 200000, step: 1000, value: 10000, f: F.sip })}
        ${slider("mu", "Expected yearly return", { min: 0, max: 20, step: .5, value: 12, f: F.mu })}
        ${slider("sg", "Yearly volatility", { min: 2, max: 40, step: 1, value: 18, f: F.sg })}
        ${slider("yr", "Years", { min: 1, max: 40, step: 1, value: 15, f: F.yr })}
      </div>
      ${sayBox("mc-say")}`;
    const $ = id => m.querySelector("#mc-" + id);
    const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const tdraw = () => { const z = gauss(); let c = 0; for (let i = 0; i < 4; i++) { const g = gauss(); c += g * g; } return z / Math.sqrt(c / 4) * Math.SQRT1_2; };
    let fat = false, R = null, V = null;
    function run(v) {
      V = v; const M = v.yr * 12, mu = v.mu / 100, s = v.sg / 100, sm = s / Math.sqrt(12), drift = Math.log(1 + mu) / 12 - sm * sm / 2;
      const all = new Float64Array(P * (M + 1)), fin = new Float64Array(P), worst = new Float64Array(P); let crashes = 0;
      for (let k = 0; k < P; k++) {
        let x = v.st, mn = 0; all[k * (M + 1)] = x;
        for (let t = 1; t <= M; t++) { const r = drift + sm * (fat ? tdraw() : gauss()); if (r < mn) mn = r; if (r < Math.log(.85)) crashes++; x = (x + v.sip) * Math.exp(r); all[k * (M + 1) + t] = x; }
        fin[k] = x; worst[k] = Math.exp(mn) - 1;
      }
      const step = Math.max(1, Math.floor(M / 160)), idx = []; for (let t = 0; t <= M; t += step) idx.push(t); if (idx.at(-1) !== M) idx.push(M);
      const qs = [.05, .25, .5, .75, .95], bands = qs.map(() => []);
      idx.forEach(t => { const col = new Float64Array(P); for (let k = 0; k < P; k++) col[k] = all[k * (M + 1) + t]; col.sort(); qs.forEach((q, j) => bands[j].push(col[Math.floor(q * (P - 1))])); });
      const inv = idx.map(t => v.st + v.sip * t), smooth = []; idx.forEach(t => { let x = v.st; for (let j = 0; j < t; j++) x = (x + v.sip) * (1 + mu) ** (1 / 12); smooth.push(x); });
      const sorted = Array.from(fin).sort((a, b) => a - b), invested = v.st + v.sip * M, below = sorted.filter(x => x < invested).length / P;
      R = { idx, bands, inv, smooth };
      $("med").textContent = inr(sorted[Math.floor(P / 2)]); $("inv").textContent = inr(invested); $("p5").textContent = inr(sorted[Math.floor(.05 * P)]);
      $("loss").textContent = pct(below, 1); $("loss").style.color = below > .1 ? "var(--red)" : below > .02 ? "var(--or)" : "var(--good)";
      const medVsSmooth = sorted[Math.floor(P / 2)] / smooth.at(-1), wSorted = Array.from(worst).sort((a, b) => a - b), wMed = wSorted[Math.floor(P / 2)], w5 = wSorted[Math.floor(.05 * P)];
      $("wm").innerHTML = `Worst single month in a typical future: <b style="color:var(--red)">${pct(wMed, 1)}</b> · in the unlucky 1-in-20: <b style="color:var(--red)">${pct(w5, 1)}</b> · months worse than −15%: <b>${(crashes / P).toFixed(2)}</b> per future.`;
      Arcade.type($("say"), invested === 0 ? "Put some money in first." :
        `The smooth ${v.mu}% line says ${inr(smooth.at(-1))}. The median future gets ${inr(sorted[Math.floor(P / 2)])} (${pct(medVsSmooth - 1, 0)}). One in 20 futures ends below ${inr(sorted[Math.floor(.05 * P)])}.${fat ? " Fat tails barely move the long-run range (months average out), but look at the worst months below: that's where people panic-sell." : " Now switch on fat tails and watch the worst months."}`);
      draw();
    }
    function draw() {
      if (!R) return;
      const [p5, p25, p50, p75, p95] = R.bands, vals = [...p5, ...p95, ...R.smooth].filter(x => x > 0);
      const lo = Math.max(1000, Math.min(...vals) * .8), hi = Math.max(...vals) * 1.15;
      const r = chart($("c"), { N: R.idx.length - 1, min: lo, max: hi, log: true, series: [] });
      if (!r) return;
      const { x, X, Y } = r, band = (a, b, alpha) => { x.fillStyle = `rgba(255,122,61,${alpha})`; x.beginPath(); a.forEach((v, i) => i ? x.lineTo(X(i), Y(v)) : x.moveTo(X(i), Y(v))); for (let i = b.length - 1; i >= 0; i--) x.lineTo(X(i), Y(b[i])); x.closePath(); x.fill(); };
      band(p95, p5, .16); band(p75, p25, .3);
      const line = (d, c, w, dash = []) => { x.strokeStyle = c; x.lineWidth = w; x.setLineDash(dash); x.beginPath(); d.forEach((v, i) => i ? x.lineTo(X(i), Y(v)) : x.moveTo(X(i), Y(v))); x.stroke(); x.setLineDash([]); };
      line(R.inv, "#F2F0EA", 1.5, [4, 4]); line(R.smooth, "#5B9BFF", 1.5); line(p50, "#FF7A3D", 3);
    }
    const k = bindSliders(m, F, run);
    $("tail").addEventListener("click", e => { const c = e.target.closest(".chip"); if (!c) return; fat = c.dataset.t === "1"; $("tail").querySelectorAll(".chip").forEach(b => b.classList.toggle("on", b === c)); run(k.read()); });
    const ro = new ResizeObserver(draw); ro.observe($("c"));
    return () => ro.disconnect();
  }
});
