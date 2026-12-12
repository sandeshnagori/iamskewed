// The Overfitter: tune a moving-average strategy on past data, then go live
Arcade.register({
  id: "overfitter",
  title: "The Overfitter",
  lede: "Here's 600 days of a stock. Build a moving-average strategy and tune the knobs until the backtest looks amazing. Then press Go Live and trade the next 400 days.",
  rules: [
    "The strategy buys when the fast moving average is above the slow one. In long-short mode it also shorts when it's below.",
    "Tune the fast MA, slow MA, stop-loss and direction. Every new setting you test is counted.",
    "Or press Auto-optimise to test 2,000+ settings and keep the best one.",
    "Go Live runs your final setting on the next 400 days it has never seen. Each trade costs 0.05%."],
  study: "This stock is simulated as a pure random walk, so <b>no strategy has a real edge</b>. Bailey, Borwein, López de Prado and Zhu (2014) showed that after testing enough variations, an impressive backtest Sharpe ratio is almost guaranteed, even with no edge at all.",
  mount(m, { end }) {
    const { sayBox, chart, pct } = Arcade;
    const N = 1000, IS = 600, FEE = .0005;
    m.innerHTML = `
      <div class="stats">
        <div class="stat"><span>Backtest return</span><b id="of-ret"></b></div>
        <div class="stat"><span>Backtest Sharpe</span><b id="of-sh"></b></div>
        <div class="stat"><span>Settings tested</span><b id="of-tried"></b></div>
        <div class="stat"><span>Buy &amp; hold</span><b id="of-bh"></b></div>
      </div>
      <div class="fig"><canvas id="of-chart"></canvas></div>
      <div class="legend"><span><i style="background:var(--or)"></i>Your strategy (backtest)</span><span id="of-lg-live" hidden><i style="background:var(--red)"></i>Your strategy (live)</span><span><i style="background:#6b6e78"></i>Buy &amp; hold</span></div>
      <div class="of-knobs">
        <label>Fast MA <b id="of-fv"></b><input type="range" id="of-f" min="2" max="40" step="1" value="10"></label>
        <label>Slow MA <b id="of-sv"></b><input type="range" id="of-s" min="10" max="150" step="5" value="50"></label>
        <div><span class="of-l">Stop-loss</span><div class="chips" id="of-stop">${[0, .02, .05, .1].map((v, i) => `<button class="chip${i ? "" : " on"}" data-v="${v}">${v ? v * 100 + "%" : "None"}</button>`).join("")}</div></div>
        <div><span class="of-l">Direction</span><div class="chips" id="of-dir"><button class="chip on" data-v="1">Long only</button><button class="chip" data-v="2">Long-short</button></div></div>
      </div>
      <div class="pt-row"><button class="btn ghost" id="of-opt">Auto-optimise</button><button class="btn" id="of-live">Go Live</button></div>
      ${sayBox("of-say")}
      <style>
        .of-knobs{display:grid;grid-template-columns:1fr 1fr;gap:10px 16px;margin-top:14px}
        .of-knobs label{display:grid;gap:4px;font-size:14px;color:var(--soft)}
        .of-knobs label b{font-family:"JetBrains Mono",monospace;color:var(--ink);float:right}
        .of-knobs input[type=range]{width:100%;accent-color:var(--or);min-height:30px}
        .of-l{font-size:14px;color:var(--soft)}.of-knobs .chips{margin:4px 0 0}
        .pt-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
        @media(max-width:600px){.of-knobs{grid-template-columns:1fr}}
      </style>`;
    const $ = id => m.querySelector("#of-" + id);
    const say = t => Arcade.type($("say"), t);
    const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    let G;
    const P = () => ({ f: +$("f").value, s: +$("s").value, stop: +m.querySelector("#of-stop .on").dataset.v, dir: +m.querySelector("#of-dir .on").dataset.v });
    // backtest from day a to day b (inclusive): returns equity curve (index a..b) and daily returns
    function bt(px, cs, { f, s, stop, dir }, a, b) {
      const ma = (t, n) => (cs[t + 1] - cs[t + 1 - n]) / n;
      let pos = 0, entry = 0, blocked = null, eq = 1; const curve = [1], rets = [];
      for (let t = a; t < b; t++) {
        let sig = t >= s - 1 ? (ma(t, f) > ma(t, s) ? 1 : dir === 2 ? -1 : 0) : 0;
        if (blocked !== null) { if (sig !== blocked) blocked = null; else sig = 0; }
        if (stop && pos !== 0 && (pos > 0 ? px[t] < entry * (1 - stop) : px[t] > entry * (1 + stop))) { blocked = sig; sig = 0; }
        let r = 0;
        if (sig !== pos) { r -= FEE * Math.abs(sig - pos); pos = sig; entry = px[t]; }
        r += pos * (px[t + 1] / px[t] - 1);
        eq *= 1 + r; curve.push(eq); rets.push(r);
      }
      return { curve, rets };
    }
    const sharpe = r => { const mu = r.reduce((a, b) => a + b, 0) / r.length, sd = Math.sqrt(r.reduce((a, b) => a + (b - mu) ** 2, 0) / r.length); return sd ? mu / sd * Math.sqrt(252) : 0; };
    const key = p => `${p.f}|${p.s}|${p.stop}|${p.dir}`;
    function newGame() {
      const px = [100]; for (let t = 1; t < N; t++) px.push(px[t - 1] * Math.exp(.0002 + .015 * gauss()));
      const cs = [0]; px.forEach(v => cs.push(cs.at(-1) + v));
      G = { px, cs, tried: new Set(), live: null, over: false };
      end.hidden = true; $("lg-live").hidden = true; ["opt", "live", "f", "s"].forEach(b => $(b).disabled = false);
      m.querySelectorAll(".chip").forEach(c => c.disabled = false);
      $("bh").textContent = pct(px[IS] / px[0] - 1, 1);
      say("Move the knobs. Watch the orange line. Find a setting that makes the backtest look great. Nobody's judging. Yet.");
      update();
    }
    function update() {
      const p = P(); if (p.f >= p.s) { $("s").value = Math.min(150, Math.ceil((p.f + 5) / 5) * 5); return update(); }
      $("fv").textContent = p.f; $("sv").textContent = p.s;
      G.tried.add(key(p)); G.cur = bt(G.px, G.cs, p, 0, IS);
      const ret = G.cur.curve.at(-1) - 1, sh = sharpe(G.cur.rets);
      $("ret").textContent = (ret >= 0 ? "+" : "") + pct(ret, 1); $("sh").textContent = sh.toFixed(2); $("tried").textContent = G.tried.size;
      $("ret").style.color = ret >= 0 ? "var(--good)" : "var(--red)";
      if (!G.over && G.tried.size > 1) say(sh > 1.2 ? `Sharpe ${sh.toFixed(2)}. That's hedge-fund pitch-deck territory.` : sh > .6 ? "Getting better. Keep tweaking…" : "Meh. Another setting will look better. One always does.");
      draw();
    }
    function draw() {
      if (!G) return;
      const bh = G.px.map(v => v / G.px[0]), showN = G.live ? N - 1 : IS;
      const s = G.cur.curve.slice(); let live = [];
      if (G.live) { const k = s.at(-1); live = Array(IS).fill(null).concat(G.live.curve.map(v => v * k)); }
      const vals = [...bh.slice(0, showN + 1), ...s, ...live.filter(v => v != null)];
      const lo = Math.min(...vals) * .97, hi = Math.max(...vals) * 1.03;
      chart($("chart"), { N: G.live ? N - 1 : IS, min: lo, max: hi, guides: [[1, "start"]], vlines: G.live ? [[IS, "GO LIVE", "#FF7A3D"]] : [],
        series: [{ data: bh.slice(0, showN + 1), color: "#6b6e78", width: 1.5 }, { data: s, color: "#FF7A3D", width: 2.2 }, { data: live, color: "#D34843", width: 2.2 }] });
    }
    function optimise() {
      Arcade.sfx("spin", 20);
      let best = null, bs = -1e9, n = 0;
      for (let f = 2; f <= 40; f += 2) for (let s = 10; s <= 150; s += 10) { if (f >= s) continue; for (const stop of [0, .02, .05, .1]) for (const dir of [1, 2]) {
        const p = { f, s, stop, dir }; n++; G.tried.add(key(p));
        const sh = sharpe(bt(G.px, G.cs, p, 0, IS).rets); if (sh > bs) { bs = sh; best = p; }
      } }
      $("f").value = best.f; $("s").value = best.s;
      m.querySelectorAll("#of-stop .chip").forEach(c => c.classList.toggle("on", +c.dataset.v === best.stop));
      m.querySelectorAll("#of-dir .chip").forEach(c => c.classList.toggle("on", +c.dataset.v === best.dir));
      update(); say(`Tested ${n.toLocaleString("en-IN")} settings in a blink. The winner: fast ${best.f}, slow ${best.s}, ${best.stop ? best.stop * 100 + "% stop" : "no stop"}, ${best.dir === 2 ? "long-short" : "long only"}. Sharpe ${bs.toFixed(2)}. Ready to go live?`);
    }
    function goLive() {
      const p = P(); G.over = true; G.live = bt(G.px, G.cs, p, IS, N - 1);
      ["opt", "live", "f", "s"].forEach(b => $(b).disabled = true); m.querySelectorAll(".chip").forEach(c => c.disabled = true); $("lg-live").hidden = false; draw();
      const isR = G.cur.curve.at(-1) - 1, isS = sharpe(G.cur.rets), lvR = G.live.curve.at(-1) - 1, lvS = sharpe(G.live.rets);
      Arcade.result("overfitter", Math.round(lvR * 1000) / 10);
      if (G.tried.size <= 3) Arcade.unlock("honest");
      if (lvR < 0) { Arcade.sfx("bust"); Arcade.shake(m); } else Arcade.sfx("win");
      // every grid setting: backtest Sharpe vs live Sharpe
      const pts = [];
      for (let f = 2; f <= 40; f += 2) for (let s = 10; s <= 150; s += 10) { if (f >= s) continue; for (const stop of [0, .05]) for (const dir of [1, 2]) { const q = { f, s, stop, dir }; pts.push([sharpe(bt(G.px, G.cs, q, 0, IS).rets), sharpe(bt(G.px, G.cs, q, IS, N - 1).rets)]); } }
      const avgLive = pts.reduce((a, b) => a + b[1], 0) / pts.length;
      const top = pts.slice().sort((a, b) => b[0] - a[0]).slice(0, Math.ceil(pts.length * .1)), topLive = top.reduce((a, b) => a + b[1], 0) / top.length;
      end.innerHTML = `<h2>Backtest ${isR >= 0 ? "+" : ""}${pct(isR, 1)} → live ${lvR >= 0 ? "+" : ""}${pct(lvR, 1)}</h2>
        <p>Backtest Sharpe <b>${isS.toFixed(2)}</b>, live Sharpe <b>${lvS.toFixed(2)}</b>. You tested <b>${G.tried.size.toLocaleString("en-IN")}</b> settings before picking this one.</p>
        <div class="of-sc"><canvas id="of-sc"></canvas></div>
        <div class="legend"><span>Each dot is one setting: backtest Sharpe (across) vs live Sharpe (up). If backtests predicted the future, the dots would climb to the right.</span></div>
        <p style="margin-top:10px">The top 10% of backtests averaged a live Sharpe of <b>${topLive.toFixed(2)}</b>. All settings together: <b>${avgLive.toFixed(2)}</b>. Picking the best backtest didn't pick the best future.</p>
        <div class="lesson"><b>This stock was a random walk. There was nothing to find.</b> Test enough settings on the same data and one will always look brilliant, because it fits the noise. Fixes quants use: keep data the strategy has never seen, count how many things you tried, demand a simple reason the edge should exist, and expect live results to be worse than the backtest.</div>
        <div class="btns"><button class="btn" id="of-again">New stock</button></div>
        <style>.of-sc{position:relative;height:240px;background:var(--deep);border-radius:10px;margin-top:12px}.of-sc canvas{position:absolute;inset:0;width:100%;height:100%}</style>`;
      end.hidden = false;
      const cv = end.querySelector("#of-sc"), r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d;
      const x = cv.getContext("2d"); x.scale(d, d);
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs, -1), x1 = Math.max(...xs, 1), y0 = Math.min(...ys, -1), y1 = Math.max(...ys, 1), pd = 26;
      const X = v => pd + (v - x0) / (x1 - x0) * (r.width - 2 * pd), Y = v => r.height - pd - (v - y0) / (y1 - y0) * (r.height - 2 * pd);
      x.strokeStyle = "#3A3D47"; x.beginPath(); x.moveTo(X(0), pd / 2); x.lineTo(X(0), r.height - pd / 2); x.moveTo(pd / 2, Y(0)); x.lineTo(r.width - pd / 2, Y(0)); x.stroke();
      x.fillStyle = "rgba(242,240,234,.45)"; pts.forEach(([a, b]) => { x.beginPath(); x.arc(X(a), Y(b), 2.2, 0, 7); x.fill(); });
      x.fillStyle = "#FF7A3D"; x.beginPath(); x.arc(X(isS), Y(lvS), 6, 0, 7); x.fill();
      x.font = "11px JetBrains Mono"; x.fillStyle = "#9A9AA3"; x.fillText("backtest Sharpe →", r.width - pd - 120, r.height - 8); x.fillText("↑ live Sharpe", 4, 14);
      x.fillStyle = "#FF7A3D"; x.fillText("you", X(isS) + 8, Y(lvS) + 4);
      end.scrollIntoView({ behavior: "smooth", block: "nearest" });
      end.querySelector("#of-again").onclick = newGame;
      say(lvS < isS / 2 ? "The backtest was a beautiful story about the past. The future didn't read it." : "Live held up this time. On a random walk, that's luck. Try a new stock.");
    }
    let lastTick = 0; ["f", "s"].forEach(k => $(k).addEventListener("input", () => { if (performance.now() - lastTick > 70) { lastTick = performance.now(); Arcade.sfx("tick"); } update(); }));
    ["stop", "dir"].forEach(k => $(k).addEventListener("click", e => { const c = e.target.closest(".chip"); if (!c || G.over) return; $(k).querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === c)); update(); }));
    $("opt").onclick = optimise; $("live").onclick = goLive;
    const ro = new ResizeObserver(draw); ro.observe($("chart"));
    newGame();
    return () => ro.disconnect();
  }
});
