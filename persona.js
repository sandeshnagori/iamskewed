// Find your trader persona: 10 questions → famous-trader style match + a personal risk check
(() => {
  const A = window.Arcade, CH = A.CH;
  const DIM = ["A", "H", "S", "C", "T", "X", "L", "M"];
  const LAB = { A: ["Careful", "Aggressive"], H: ["Fast", "Patient"], S: ["Gut feel", "Rules"], C: ["Spread out", "Concentrated"], T: ["Sells insurance", "Buys lottery tickets"], X: ["Follows the crowd", "Contrarian"], L: ["No leverage", "Heavy leverage"], M: ["Bottom-up", "Big-picture macro"] };
  const NAME = { A: "Risk appetite", H: "Time horizon", S: "Decision style", C: "Concentration", T: "Payoff shape", X: "Crowd", L: "Leverage", M: "Lens" };

  const Q = [
    { q: "What do you mostly trade or invest in?", o: [
      ["Buying options (calls and puts)", { T: 2, H: -1.5, A: 1, L: 1 }, "optbuy"], ["Selling options", { T: -2.5, A: .5, L: 1, H: -1 }, "optsell"],
      ["Futures or intraday stocks", { H: -2, A: 1, L: 1.5 }, "fut"], ["Stocks for days to months", { H: -.5 }, "swing"], ["Long-term stocks and mutual funds", { H: 2, A: -.5, L: -1 }, "long"]] },
    { q: "If a trade hits your stop-loss, how much of your total trading capital do you lose?", o: [
      ["Under 1%", { A: -1.5 }, .005], ["1–2%", { A: -.5 }, .015], ["2–5%", { A: .5 }, .035], ["5–10%", { A: 1.5 }, .075], ["More than 10%, or I don't use stops", { A: 2.5 }, .15]] },
    { q: "How long do you usually hold a position?", o: [["Minutes to hours", { H: -2 }], ["A few days", { H: -.8 }], ["Weeks to months", { H: .5 }], ["Years", { H: 2 }]] },
    { q: "What drives your decisions most?", o: [
      ["Rules I've tested on data", { S: 2.5 }], ["Price charts and patterns", { S: .5, H: -.5 }], ["Company fundamentals", { S: -.5, H: 1, M: -.5 }],
      ["The economy, interest rates and big news", { S: -1, M: 2.5 }], ["Tips, social media, what others are buying", { S: -2, X: -2 }]] },
    { q: "You've just lost three trades in a row. What do you do?", o: [
      ["Cut my size and review what's going on", { A: -1, S: .5 }], ["Keep the same size and follow my plan", { S: 1.5 }],
      ["Trade bigger to win it back", { A: 2, L: .5 }], ["Take a break, then go with my gut", { S: -1 }]] },
    { q: "How many positions do you usually hold at once?", o: [["1–2", { C: 2.5 }], ["3–5", { C: 1 }], ["6–15", { C: -.5 }], ["Dozens, or mostly funds", { C: -2.5 }]] },
    { q: "How do you use leverage (margin, F&O, borrowed money)?", o: [["Never", { L: -2 }], ["Occasionally", { L: 0 }], ["Regularly", { L: 1.5 }], ["As much as my broker allows", { L: 2.5, A: 1 }]] },
    { q: "Your account is down 30%. What do you do?", o: [
      ["Sell everything and stop", { A: -.5, H: -.5 }], ["Hold and wait it out", { H: 1 }], ["Buy more, it's cheaper now", { X: 1, C: .5, A: .5 }], ["I'd never get there, I cut risk much earlier", { A: -1, S: 1 }]] },
    { q: "Which pattern of returns would you pick?", o: [
      ["Small wins most days, with a rare big loss", { T: -2 }], ["Small losses most days, with a rare huge win", { T: 2 }], ["Steady and boring", { A: -1 }], ["Big swings both ways", { A: 1.5 }]] },
    { q: "Everyone is talking about the same hot stock. You…", o: [["Jump in before I miss it", { X: -2 }], ["Look for the opposite trade", { X: 2.5 }], ["Ignore it and stick to my plan", { S: 1 }], ["Research it before deciding", { X: .5, S: -.2 }]] }
  ];

  const P = [
    { id: "thorp", name: "The Card Counter", who: "Ed Thorp", spr: "dice", c: "#5B9BFF", v: [0, -.5, 2, -1.5, 0, .5, .5, -1],
      you: "You treat markets like a game with odds: find a measurable edge, size it properly, repeat.",
      bio: "Mathematician Ed Thorp showed that blackjack could be beaten by counting cards and wrote Beat the Dealer (1962). He used the Kelly criterion to size bets, then applied the same thinking to markets, running the hedge fund Princeton Newport Partners. He's often called one of the first quants.",
      plus: ["You think in probabilities, not hunches", "You care about position size", "You test before you trust"], minus: ["Models can miss rare events", "Small edges need lots of trades and low costs", "Over-trusting a backtest"], codes: ["kelly", "expected-value", "law-of-large-numbers"], ex: "ltcm" },
    { id: "simons", name: "The Code Breaker", who: "Jim Simons", spr: "knob", c: "#7BD389", v: [0, -1.5, 2.5, -2.5, 0, 0, 1, -1],
      you: "You'd rather let data and rules decide than your gut. Many small, fast bets beat one big opinion.",
      bio: "Jim Simons was a mathematician and former code breaker who founded the firm that became Renaissance Technologies. Its Medallion fund, run with teams of scientists rather than traditional traders, became famous for exceptional returns and was closed to outside investors. Simons died in 2024.",
      plus: ["Disciplined and systematic", "Diversified across many small bets", "Emotion stays out of decisions"], minus: ["Overfitting is a constant danger", "Costs and slippage can eat small edges", "Crowded quant trades can unwind together"], codes: ["overfitting", "statistical-arbitrage", "t-statistic"], ex: "knight-capital" },
    { id: "dalio", name: "The All-Weather Architect", who: "Ray Dalio", spr: "pie", c: "#FFD166", v: [-.5, 1, 1.5, -2.5, 0, .5, .5, 2],
      you: "You think about the big economic picture and want a portfolio that survives any season.",
      bio: "Ray Dalio founded Bridgewater Associates in 1975, which grew into one of the world's largest hedge funds. He is known for balancing risk across assets that behave differently in different economic conditions (the idea behind its All Weather approach) and for his book Principles.",
      plus: ["Thinks in scenarios", "Diversifies by risk, not just by rupees", "Process-driven"], minus: ["Correlations can rise in a crisis", "Macro calls are hard to get right", "Leverage on 'safe' assets can bite"], codes: ["risk-parity", "diversification", "correlation-crash"], ex: "ltcm" },
    { id: "soros", name: "The Reflexive Raider", who: "George Soros", spr: "arrows", c: "#FF7A3D", v: [1.5, 0, -1.5, 2, .5, 1, 1, 2.5],
      you: "When you're convinced, you go big. You read the macro story and the crowd's psychology at the same time.",
      bio: "George Soros ran the Quantum Fund. In September 1992 he bet heavily against the British pound, which was forced out of the European exchange-rate mechanism on Black Wednesday; his fund reportedly made about $1 billion. He's known for his theory of reflexivity: market beliefs can change the reality they're betting on.",
      plus: ["Bold when the odds are in your favour", "Thinks about how others will react", "Big-picture vision"], minus: ["Concentrated bets can cut both ways", "Hard to tell conviction from overconfidence", "Needs fast exits when wrong"], codes: ["carry-trade", "herding", "overconfidence"], ex: "swiss-franc" },
    { id: "dennis", name: "The Turtle", who: "Richard Dennis", spr: "candles", c: "#7BD389", v: [.5, 0, 2, -1, 2, -.5, .5, 0],
      you: "You follow trends with strict rules: cut losers fast, let winners run, accept being wrong often.",
      bio: "Chicago commodities trader Richard Dennis bet that trading could be taught. In 1983 he recruited and trained a group of beginners, the 'Turtles', to follow simple trend-following rules with strict risk control, and several went on to successful trading careers.",
      plus: ["Small losses, big winners", "Rules beat emotions", "Comfortable being wrong"], minus: ["Long flat or choppy periods are painful", "Easy to abandon the system at the worst time", "Needs many markets to work"], codes: ["trend-following", "win-rate-trap", "stop-loss"], ex: "volmageddon" },
    { id: "taleb", name: "The Tail Hunter", who: "Nassim Taleb", spr: "leg", c: "#C08BFF", v: [-1, 0, .5, -.5, 2.5, 2, -1, .5],
      you: "You'd rather lose small many times than ever lose big. You love trades that pay off in chaos.",
      bio: "Nassim Taleb is a former options trader and author of Fooled by Randomness (2001) and The Black Swan (2007). He argues for avoiding the risk of ruin and keeping exposure to rare, positive surprises, for example through a barbell of very safe assets plus small, high-upside bets.",
      plus: ["Survival comes first", "Thinks in fat tails", "Comfortable with small, regular losses"], minus: ["Bleeding premium can wear you down", "Hard to time the payoff", "Cheap options are cheap for a reason most of the time"], codes: ["black-swan", "barbell-strategy", "fat-tails"], ex: "volmageddon" },
    { id: "buffett", name: "The Compounder", who: "Warren Buffett", spr: "trophy", c: "#FFD166", v: [-1, 2.5, -.5, 1, 0, 1.5, -1.5, -1],
      you: "You buy good businesses at sensible prices and let time do the work.",
      bio: "Warren Buffett built Berkshire Hathaway into one of the world's largest companies by buying businesses and shares he understood, at prices below what he thought they were worth, and holding them for decades. He learned value investing from Benjamin Graham.",
      plus: ["Patient: time is your edge", "Thinks like a business owner", "Avoids leverage and fads"], minus: ["Can lag for years in hot markets", "Value traps exist", "Concentration needs real research"], codes: ["value-investing", "cagr", "rule-of-72"], ex: "harshad-mehta" },
    { id: "rj", name: "The Dalal Street Bull", who: "Rakesh Jhunjhunwala", spr: "coin", c: "#FF7A3D", v: [1, 1.5, -1.5, 1.5, .5, 0, .5, 0],
      you: "You back big ideas with conviction and hold on through the noise.",
      bio: "Rakesh Jhunjhunwala began investing in 1985 with about ₹5,000 and became India's best-known investor, nicknamed the 'Big Bull'. He combined trading with long-term, high-conviction bets on Indian companies, Titan being the most famous. He died in 2022.",
      plus: ["Conviction to hold winners for years", "Optimistic about long-term growth", "Willing to concentrate on best ideas"], minus: ["Concentration hurts when wrong", "Mixing trading and investing can blur discipline", "Big positions can be hard to exit"], codes: ["value-investing", "survivorship-bias", "cagr"], ex: "harshad-mehta" },
    { id: "burry", name: "The Lone Contrarian", who: "Michael Burry", spr: "flat", c: "#5BD6D6", v: [.5, 1, -.5, 2, 1.5, 2.5, -.5, 1],
      you: "You dig into the details everyone else skips, and you're happy to stand alone when the data says so.",
      bio: "Michael Burry, a physician turned investor who ran Scion Capital, studied US subprime mortgages and from 2005 bet against them using credit default swaps. He faced losses and angry investors before the bet paid off hugely in 2007–08, a story told in The Big Short.",
      plus: ["Deep independent research", "Willing to be early and alone", "Spots asymmetric payoffs"], minus: ["Being early can look exactly like being wrong", "Carrying costs while you wait", "Hard to know when the crowd is right"], codes: ["base-rate-fallacy", "confirmation-bias", "skewness"], ex: "gamestop" },
    { id: "livermore", name: "The Speculator", who: "Jesse Livermore", spr: "wheel", c: "#D34843", v: [2, -1, -1.5, 1.5, .5, 0, 1.5, 0],
      you: "You read price action, trade big and fast, and love the thrill of the market. Careful: so did he.",
      bio: "Jesse Livermore was one of the most famous speculators of the early 1900s. He made fortunes going short in the 1907 panic and the 1929 crash, and went broke several times in between. A fictionalised version of his life, Reminiscences of a Stock Operator (1923), is still read by traders.",
      plus: ["Fast and decisive", "Reads the tape and market mood", "Comfortable with risk"], minus: ["Booms and busts in your own account", "Big size plus leverage leaves no margin for error", "Discipline slips after big wins"], codes: ["gamblers-ruin", "drawdown-math", "overconfidence"], ex: "barings" },
    { id: "meriwether", name: "The Premium Collector", who: "John Meriwether (LTCM)", spr: "pairs", c: "#C08BFF", v: [.5, -.5, 2, -.5, -2.5, .5, 2.5, 0],
      you: "You like high-probability trades that pay a little, often. Just make sure the rare loss can't end you.",
      bio: "John Meriwether, a celebrated bond trader at Salomon Brothers, founded Long-Term Capital Management in 1994 with partners including two future Nobel laureates. Its leveraged convergence trades made steady profits until the 1998 Russian default, when the fund collapsed and needed a $3.6 billion rescue.",
      plus: ["High win rate", "Systematic and analytical", "Steady income in calm markets"], minus: ["Rare big losses (negative skew)", "Leverage magnifies the tail", "Calm periods hide the real risk"], codes: ["option-selling", "variance-risk-premium", "leverage"], ex: "ltcm" },
    { id: "mehta", name: "The Leverage Bull", who: "Harshad Mehta", spr: "skull", c: "#D34843", warn: 1, v: [2.5, -.5, -2, 2, -.5, -2, 2.5, -1],
      you: "Your answers lean on big size, borrowed money and the crowd's momentum. That's an exciting mix, and historically a dangerous one.",
      bio: "Harshad Mehta was the most famous broker of India's 1992 boom. The rally he drove was fuelled partly by money diverted from the banking system. When the scheme was exposed in April 1992 the market crashed; he faced numerous criminal cases and died in custody in 2001.",
      plus: ["Energy and conviction", "Spots momentum early", "Not afraid to act"], minus: ["Leverage plus crowd momentum ends badly", "No margin for error", "Hard to exit when the music stops"], codes: ["leverage", "herding", "margin-call"], ex: "harshad-mehta" }
  ];

  const S = { i: 0, a: [] };
  const vec = () => { const v = Object.fromEntries(DIM.map(d => [d, 0])); S.a.forEach((k, qi) => Object.entries(Q[qi].o[k][1]).forEach(([d, x]) => v[d] += x)); DIM.forEach(d => v[d] = Math.max(-2.5, Math.min(2.5, v[d]))); return v; };
  const match = v => P.map(p => { const d = Math.sqrt(DIM.reduce((s, k, i) => s + (v[k] - p.v[i]) ** 2, 0)); return { p, d, sim: Math.max(0, Math.round(100 * (1 - d / 11))) }; }).sort((a, b) => a.d - b.d);
  const streakP = (w, n, k) => { // chance of at least one run of k losses in n trades, win prob w
    let st = new Array(k).fill(0); st[0] = 1; let hit = 0;
    for (let t = 0; t < n; t++) { const nx = new Array(k).fill(0); st.forEach((p, j) => { nx[0] += p * w; if (j + 1 === k) hit += p * (1 - w); else nx[j + 1] += p * (1 - w); }); st = nx; }
    return hit; };

  function riskCheck(inst, r) {
    const pc = x => (x * 100).toFixed(x < .1 ? 1 : 0) + "%", ten = 1 - (1 - r) ** 10, half = Math.log(.5) / Math.log(1 - r);
    const W = { optbuy: [.35, "buying options"], optsell: [.75, "selling options"], fut: [.45, "short-term futures/intraday"], swing: [.45, "swing trading"], long: [.55, "longer-term positions"] }[inst];
    const sk = streakP(W[0], 200, 10), sk7 = streakP(W[0], 200, 7);
    let out = `<div class="readout"><div class="stat"><span>Risk per trade (your answer)</span><b>~${pc(r)}</b></div><div class="stat"><span>10 losses in a row costs</span><b style="color:${ten > .3 ? "var(--red)" : "var(--ink)"}">${pc(ten)}</b></div><div class="stat"><span>Full losses to halve your account</span><b>${Math.max(1, Math.floor(half))}</b></div><div class="stat"><span>Same streak at 1% risk</span><b>9.6%</b></div></div>`;
    out += `<p>If you win about <b>${Math.round(W[0] * 100)}%</b> of trades (an assumed, illustrative rate for ${W[1]}), the chance of at least one streak of <b>7 losses</b> somewhere in your next 200 trades is about <b>${pc(sk7)}</b>, and of <b>10 losses</b> about <b>${pc(sk)}</b>. Size so those streaks are survivable.</p>`;
    if (inst === "optbuy") out += `<p>Option buyers usually lose small amounts often and need occasional big winners, so long losing streaks are normal. Many professional traders risk around 0.5–2% of capital per trade; with a low win rate, the lower end is safer.</p>`;
    if (inst === "optsell") out += `<p>For option sellers the danger isn't a streak, it's one big move that costs many months of premium. Size for a gap several times bigger than a normal day, and prefer defined-risk spreads to naked positions.</p>`;
    if (inst === "fut") out += `<p>Futures are leveraged by design, so a small move in the market can be a big move in your account. Check what a 5% gap against you would cost before you take the trade.</p>`;
    if (inst === "optbuy" || inst === "optsell" || inst === "fut") out += `<p class="muted">For context: SEBI's 2024 study found that about 93% of individual F&O traders lost money between FY22 and FY24.</p>`;
    if (inst === "long") out += `<p>For long-term investors the bigger risks are usually concentration, leverage and selling in a panic. A 10-loss streak matters less than whether you can sit through a 30–50% market fall.</p>`;
    return out;
  }

  async function card(p) {
    const W = 1080, H = 1920, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d");
    try { await Promise.all(["800 90px 'Bricolage Grotesque'", "40px Silkscreen", "600 40px 'JetBrains Mono'"].map(f => document.fonts.load(f))); } catch (e) {}
    x.fillStyle = "#121317"; x.fillRect(0, 0, W, H); x.strokeStyle = "#1A1C21"; x.lineWidth = 2;
    for (let i = 0; i <= W; i += 54) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j <= H; j += 54) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
    x.fillStyle = "#F2F0EA"; x.font = "40px Silkscreen"; x.fillText("@iamskewed", 72, 120);
    x.textAlign = "center"; x.fillStyle = "#9A9AA3"; x.font = "600 38px 'JetBrains Mono'"; x.fillText("MY TRADER PERSONA", W / 2, 330);
    const c = 24, ox = (W - 24 * c) / 2, oy = 400; A.SWAN.forEach((row, yy) => [...row].forEach((ch, xx) => { if (A.PAL[ch]) { x.fillStyle = A.PAL[ch]; x.fillRect(ox + xx * c, oy + yy * c, c + 1, c + 1); } }));
    x.fillStyle = p.c; let fs = 104; x.font = `800 ${fs}px 'Bricolage Grotesque'`; while (x.measureText(p.name).width > W - 120) { fs -= 6; x.font = `800 ${fs}px 'Bricolage Grotesque'`; } x.fillText(p.name, W / 2, 1000);
    x.fillStyle = "#F2F0EA"; x.font = "48px 'Bricolage Grotesque'"; x.fillText(p.warn ? "My answers look like" : "I trade like", W / 2, 1100); x.font = "800 64px 'Bricolage Grotesque'"; x.fillText(p.who, W / 2, 1180);
    x.fillStyle = "#cfcdc6"; x.font = "40px 'Bricolage Grotesque'"; let line = "", y = 1290; p.you.split(" ").forEach(w => { if (x.measureText(line + w).width > W - 200) { x.fillText(line.trim(), W / 2, y); line = ""; y += 56; } line += w + " "; }); x.fillText(line.trim(), W / 2, y);
    x.fillStyle = "#1A1C22"; x.fillRect(120, 1580, W - 240, 160); x.strokeStyle = "#FF7A3D"; x.lineWidth = 3; x.strokeRect(120, 1580, W - 240, 160);
    x.fillStyle = "#F2F0EA"; x.font = "800 54px 'Bricolage Grotesque'"; x.fillText("Which trader are you?", W / 2, 1655); x.fillStyle = "#FF7A3D"; x.font = "32px Silkscreen"; x.fillText("10 QUESTIONS · LINK IN BIO", W / 2, 1708);
    x.fillStyle = "#6c6c75"; x.font = "26px 'JetBrains Mono'"; x.fillText("A playful style match. Not investment advice.", W / 2, 1840);
    return new Promise(res => cv.toBlob(res, "image/png"));
  }

  function render(view) {
    document.title = "Find your trader persona · @iamskewed";
    const shell = inner => `<section class="band"><div class="wrap persona"><div class="hud mono"><a href="#">← Home</a><span>FIND YOUR PERSONA</span><span>${S.i < Q.length ? `Q ${S.i + 1} / ${Q.length}` : "RESULT"}</span></div>${inner}</div></section>`;
    if (S.i === -1) {
      view.innerHTML = shell(`<h1 class="h1">Which famous trader <em>do you trade like?</em></h1><p class="lede">Ten quick questions about how you trade: what you buy, how much you risk, how you react to losses. You'll get your style match, how your answers map across 8 traits, and a risk check based on your own sizing.</p>${A.sayBox("pz-say")}<div class="btns"><button class="btn" id="pz-go">Start · 10 questions</button></div><p class="muted" style="margin-top:14px">A playful style match based on publicly known approaches. Not an endorsement, a suitability assessment or investment advice. Your answers stay in your browser.</p>`);
      A.type(document.getElementById("pz-say"), "No right answers. Answer how you actually trade, not how you think you should.");
      view.querySelector("#pz-go").onclick = () => { A.sfx("start"); S.i = 0; render(view); };
      return;
    }
    if (S.i < Q.length) {
      const q = Q[S.i];
      view.innerHTML = shell(`<div class="pz-bar"><i style="width:${S.i / Q.length * 100}%"></i></div><h2 class="pz-q">${q.q}</h2><div class="pz-opts">${q.o.map((o, k) => `<button class="choice pz-o${S.a[S.i] === k ? " on" : ""}" data-k="${k}"><span class="mono">${String.fromCharCode(65 + k)}</span>${o[0]}</button>`).join("")}</div><div class="btns">${S.i ? `<button class="btn ghost" id="pz-back">← Back</button>` : ""}</div><p class="muted mono" style="margin-top:10px">Tip: press A–E on your keyboard.</p>`);
      view.querySelectorAll(".pz-o").forEach(b => b.onclick = () => { S.a[S.i] = +b.dataset.k; A.sfx("blip"); S.i++; render(view); });
      const bk = view.querySelector("#pz-back"); if (bk) bk.onclick = () => { S.i--; render(view); };
      return;
    }
    const v = vec(), m = match(v), top = m[0], p = top.p, inst = Q[0].o[S.a[0]][2], r = Q[1].o[S.a[1]][2];
    A.SAVE.persona = p.id; A.persist(); A.sfx(p.warn ? "alarm" : "jackpot");
    const codes = p.codes.map(id => CH.CODES.find(c => c.id === id)).filter(Boolean), ex = window.BLOWUPS && window.BLOWUPS.HALL.find(h => h.id === p.ex);
    view.innerHTML = shell(`<div class="pz-res" style="--pc:${p.c}"><div class="pz-badge">${A.sprite(A.SPR[p.spr], "pz-spr")}</div><div><span class="mono k2">${p.warn ? "CAUTIONARY MATCH" : "YOUR PERSONA"} · ${top.sim}% MATCH</span><h1 class="h1" style="margin:4px 0">${p.name}</h1><p class="hook" style="margin:0">${p.warn ? "Your answers look most like" : "You trade most like"} <b>${p.who}</b></p></div></div>
      <p class="lede" style="margin-top:16px">${p.you}</p>
      <div class="pz-cols"><div class="blk"><span class="k mono">WHO ${p.warn ? "THIS IS" : "THEY ARE"}</span><p>${p.bio}</p></div>
      <div class="blk"><span class="k mono">YOUR STRENGTHS</span><ul class="pts">${p.plus.map(x => `<li>${x}</li>`).join("")}</ul><span class="k mono" style="margin-top:14px;display:block">WATCH OUT FOR</span><ul class="pts">${p.minus.map(x => `<li>${x}</li>`).join("")}</ul></div></div>
      <div class="blk"><span class="k mono">YOUR TRADING DNA</span><div class="dna">${DIM.map(d => `<div class="dna-r"><span class="mono">${NAME[d]}</span><div class="dna-t"><i style="left:${(v[d] + 2.5) / 5 * 100}%"></i></div><div class="dna-l mono"><span>${LAB[d][0]}</span><span>${LAB[d][1]}</span></div></div>`).join("")}</div></div>
      <div class="blk"><span class="k mono">YOUR RISK CHECK</span>${riskCheck(inst, r)}</div>
      <div class="blk"><span class="k mono">CLOSE RUNNERS-UP</span><div class="pz-runs">${m.slice(1, 3).map(x => `<div class="pz-run">${A.sprite(A.SPR[x.p.spr], "pz-mini")}<div><b>${x.p.name}</b><span class="mono">${x.p.who}${x.p.warn ? " (cautionary)" : ""} · ${x.sim}%</span></div></div>`).join("")}</div></div>
      <div class="blk"><span class="k mono">READ NEXT</span><div class="pz-runs">${codes.map(c => `<a class="mrow" href="#code-${c.id}"><b>${c.t}</b><span>${c.hook}</span></a>`).join("")}${ex ? `<a class="mrow" href="#blowup-${ex.id}"><b>Hall of Blow-ups: ${ex.name}</b><span>${ex.hook}</span></a>` : ""}</div></div>
      <div class="share"><span class="mono">SHARE YOUR PERSONA</span><div class="btns"><button class="btn" id="pz-sh">Share persona card</button><button class="btn ghost" id="pz-dl">Download story image</button><button class="btn ghost" id="pz-re">Retake the quiz</button></div></div>
      <p class="muted" style="margin-top:16px">A playful style match based on publicly known approaches of these investors. It is not an endorsement of any person, a suitability assessment or investment advice. Win rates in the risk check are illustrative assumptions.</p>`);
    if (!p.warn) A.burst(innerWidth / 2, 200, 80);
    const file = async () => new File([await card(p)], `iamskewed-persona-${p.id}.png`, { type: "image/png" });
    const dl = async () => { const f = await file(), a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); };
    const text = `${p.warn ? "My trading answers look like" : "I trade like"} ${p.who}: "${p.name}". Which trader are you? Take the quiz by @iamskewed`;
    view.querySelector("#pz-sh").onclick = async () => { try { const f = await file(); if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], text }); else if (navigator.share) await navigator.share({ text, url: location.href }); else await dl(); } catch (e) { if (e.name !== "AbortError") dl(); } };
    view.querySelector("#pz-dl").onclick = dl;
    view.querySelector("#pz-re").onclick = () => { S.i = -1; S.a = []; render(view); };
  }

  A.registerPage({ match: id => id === "persona", render(view) {
    if (!S.a.length) S.i = -1;
    render(view);
    const key = e => { if (S.i < 0 || S.i >= Q.length || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = "abcde".indexOf(e.key.toLowerCase()); if (k >= 0 && k < Q[S.i].o.length) { e.preventDefault(); e.stopPropagation(); S.a[S.i] = k; A.sfx("blip"); S.i++; render(view); } };
    addEventListener("keydown", key, true); return () => removeEventListener("keydown", key, true); } });
  window.PERSONA = { Q, P, match, vec, S };
})();
