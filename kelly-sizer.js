// Lab: Position Size & Kelly
Arcade.registerLab({
  id: "kelly-sizer",
  title: "Position Size & Kelly",
  d: "How many shares to buy for a given stop-loss, and where your risk sits on the Kelly curve.",
  lede: "Two questions every trade should answer before the buy button: how many shares, and is this size helping or hurting my long-run growth?",
  rules: [
    "Top half: your capital, entry price, stop-loss and % of capital you're willing to lose give you the exact share count.",
    "Bottom half: your strategy's win rate and average win ÷ average loss draw the Kelly growth curve.",
    "The orange marker is your risk %. Left of the peak: safer, slower. Right of the peak: more pain AND less growth.",
    "Assumes the stop fills at your price. Gaps, slippage and fees make real losses bigger."],
  study: "John Kelly (Bell Labs, 1956) found the bet size that maximises long-run growth: <b>f* = p − (1 − p) ÷ b</b>, where p is the win rate and b is average win ÷ average loss. Ed Thorp later used it at the blackjack table and in markets. Most pros use half Kelly or less, because real win rates are uncertain.",
  mount(m) {
    const { slider, bindSliders, chart, sayBox } = Arcade;
    const inr = v => "₹" + Math.round(v).toLocaleString("en-IN");
    const num = (id, label, v, step) => `<label class="kn"><span>${label}</span><b></b><input type="number" id="${id}" value="${v}" step="${step}" min="0" inputmode="decimal" style="grid-column:1/-1;min-height:44px;background:var(--deep);border:1px solid var(--line);border-radius:8px;color:var(--ink);font:16px 'JetBrains Mono',monospace;padding:0 10px"></label>`;
    const F = { rk: v => v + "%", wr: v => v + "%", b: v => v.toFixed(1) + " : 1" };
    m.innerHTML = `
      <div class="readout">
        <div class="stat"><span>Shares to buy</span><b id="ks-sh">–</b></div>
        <div class="stat"><span>Position value</span><b id="ks-pv">–</b></div>
        <div class="stat"><span>Max loss at stop</span><b id="ks-ml">–</b></div>
        <div class="stat"><span>Full Kelly</span><b id="ks-k">–</b></div>
      </div>
      <div class="knobs">
        ${num("cap", "Capital (₹)", 500000, 1000)}
        ${num("en", "Entry price (₹)", 1500, .05)}
        ${num("st", "Stop-loss price (₹)", 1455, .05)}
        ${slider("rk", "Risk per trade", { min: .25, max: 20, step: .25, value: 1, f: F.rk })}
      </div>
      <p class="note" id="ks-pnote"></p>
      <h3 style="margin:18px 0 6px;font-size:18px">Your strategy on the Kelly curve</h3>
      <div class="fig" style="height:230px"><canvas id="ks-c"></canvas></div>
      <div class="legend"><span><i style="background:var(--or)"></i>Typical (median) growth per 100 trades at each risk %</span></div>
      <div class="knobs">
        ${slider("wr", "Win rate", { min: 20, max: 85, step: 1, value: 45, f: F.wr })}
        ${slider("b", "Average win ÷ average loss", { min: .3, max: 5, step: .1, value: 2, f: F.b })}
      </div>
      ${sayBox("ks-say")}`;
    const $ = id => m.querySelector("#ks-" + id);
    let curve = null;
    function run() {
      const cap = +m.querySelector("#cap").value || 0, en = +m.querySelector("#en").value || 0, st = +m.querySelector("#st").value || 0;
      const v = { rk: +m.querySelector("#rk").value, wr: +m.querySelector("#wr").value, b: +m.querySelector("#b").value };
      const per = Math.abs(en - st), riskAmt = cap * v.rk / 100, sh = per > 0 ? Math.floor(riskAmt / per) : 0, pv = sh * en;
      $("sh").textContent = sh.toLocaleString("en-IN"); $("pv").textContent = inr(pv); $("ml").textContent = inr(sh * per);
      $("pnote").textContent = per === 0 ? "Set a stop-loss different from the entry price." :
        `${st < en ? "Long" : "Short"} trade. Stop is ${(per / en * 100).toFixed(2)}% away. Position = ${(pv / Math.max(cap, 1) * 100).toFixed(0)}% of capital${pv > cap ? ": bigger than your capital, so this needs leverage or a wider stop with fewer shares." : "."}`;
      const p = v.wr / 100, b = v.b, k = p - (1 - p) / b, f = v.rk / 100;
      const g = x => p * Math.log(1 + b * x) + (1 - p) * Math.log(1 - x);
      const fmax = Math.min(.95, Math.max(.2, k * 2.4, f * 1.3)), Npts = 200;
      const xs = Array.from({ length: Npts + 1 }, (_, i) => i / Npts * fmax);
      curve = { xs, ys: xs.map(x => (Math.exp(100 * g(x)) - 1) * 100), f, k, fmax, Npts };
      $("k").textContent = k > 0 ? (k * 100).toFixed(1) + "%" : "0% (no edge)"; $("k").style.color = k > 0 ? "var(--good)" : "var(--red)";
      const gYou = (Math.exp(100 * g(f)) - 1) * 100, gK = k > 0 ? (Math.exp(100 * g(k)) - 1) * 100 : 0;
      Arcade.type($("say"), k <= 0 ? "With these numbers there's no edge. Kelly says bet nothing. Any size loses money over time." :
        f > 2 * k ? `Risking ${v.rk}% is more than twice Kelly (${(k * 100).toFixed(1)}%). Around 2× Kelly growth falls to about zero, and past it, it goes negative. Here: ${gYou >= 0 ? "+" : ""}${gYou.toFixed(0)}% per 100 trades.` :
        f > k ? `Over Kelly. You'd grow ${gYou.toFixed(0)}% per 100 trades vs ${gK.toFixed(0)}% at Kelly, with bigger drawdowns. Size down.` :
        `At ${v.rk}% a typical run grows about +${gYou.toFixed(0)}% per 100 trades. Full Kelly (${(k * 100).toFixed(1)}%) gives +${gK.toFixed(0)}%, with far deeper drawdowns.`);
      draw();
    }
    function draw() {
      if (!curve) return;
      const c = curve, ys = c.ys.map(y => Math.max(y, -100)), lo = Math.max(-100, Math.min(...ys)), hi = Math.max(...ys, 10);
      const ix = x => Math.round(x / c.fmax * c.Npts);
      chart($("c"), { N: c.Npts, min: lo - 5, max: hi * 1.1, guides: [[0, "0%"]],
        vlines: [[ix(c.f), "you", "#FF7A3D"], ...(c.k > 0 ? [[ix(c.k), "Kelly", "#7BD389"], [ix(c.k / 2), "½ Kelly", "#9A9AA3"]] : [])],
        series: [{ data: ys, color: "#FF7A3D", width: 2.5 }] });
    }
    bindSliders(m, F, run);
    ["cap", "en", "st"].forEach(id => m.querySelector("#" + id).addEventListener("input", run));
    const ro = new ResizeObserver(draw); ro.observe($("c"));
    return () => ro.disconnect();
  }
});
