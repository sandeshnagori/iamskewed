// Deep dives for the 10 Arcade games: the maths, real-world history, strategy guide and a live simulator.
(() => {
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const P = (x, d = 1) => (x * 100).toFixed(d) + "%";
  const inr = v => (v < 0 ? "−₹" : "₹") + Math.round(Math.abs(v)).toLocaleString("en-IN");
  const median = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  const panel = (A, id, knobs, extra = "") => `<div class="knobs">${knobs}</div>${extra}<div id="${id}-out"></div>`;

  window.DEEP = {
    "coin-flip": {
      maths: `<h3>The Kelly formula</h3><p>For a bet that pays even money (win ₹1 for every ₹1 risked), the bet size that makes your money grow fastest over many rounds is:</p>
        <div class="formula mono">f* = p − q = 2p − 1</div>
        <p>Here p is the chance of winning and q = 1 − p. With a 60% coin, f* = 0.6 − 0.4 = <b>20% of your current bankroll</b>. For bets with other payoffs the general form is f* = p − q ÷ b, where b is what you win per ₹1 risked.</p>
        <h3>Why not bet more?</h3><p>Over many flips your money grows at the <b>average of the log returns</b>, not the average return. For a bet fraction f:</p>
        <div class="formula mono">growth per flip = p·ln(1 + f) + q·ln(1 − f)</div>
        <table><tr><th>Bet each flip</th><th>Growth per flip</th><th>After 100 flips (typical)</th></tr>
        <tr><td>10% (half Kelly)</td><td>+1.50%</td><td>about 4.5×</td></tr><tr><td>20% (Kelly)</td><td>+2.01%</td><td>about 7.5×</td></tr>
        <tr><td>40% (2× Kelly)</td><td>−0.25%</td><td>about 0.8×</td></tr><tr><td>100% (all in)</td><td>−∞</td><td>bust with 99.99…% certainty</td></tr></table>
        <p>Losses hurt more than gains help: +20% then −20% leaves you at 0.96, not 1. Bet too big and that asymmetry eats the edge. Half Kelly keeps about <b>75% of the growth</b> with far smaller swings, which is why many professionals use it.</p>
        <h3>The cap changes the answer slightly</h3><p>This game stops at ₹25,000. Once reaching the cap is all that matters, you only need to get there safely, so a bet a bit below Kelly (10–15%) has a slightly higher chance of maxing out. Near the cap, betting just enough to reach it is smarter still.</p>`,
      real: `<h3>The 2016 experiment</h3><p>Victor Haghani and Richard Dewey gave 61 people, many of them finance students and young professionals, $25 and a coin they were told lands heads 60% of the time. They had 30 minutes and a $250 cap. <b>28% went bust</b> and only <b>21% reached the cap</b>. Many bet on tails at some point, and some went all in early. A simple fixed-fraction rule would have done far better than most players did.</p>
        <h3>Where Kelly came from</h3><p>John Kelly, a scientist at Bell Labs, published the formula in 1956 while studying noisy telephone signals. Mathematician Ed Thorp later used it to size bets in blackjack after he showed card counting could beat the casino, and again at his investment fund.</p>
        <h3>Why traders care</h3><p>A trading strategy with a real edge is a biased coin with messier payoffs. Most blow-ups are not caused by a strategy with no edge; they come from <b>sizing too big</b>, so one normal losing streak does permanent damage. That is the lesson of this game.</p>`,
      guide: `<ol><li><b>Always bet heads.</b> Tails has negative expected value on every single flip.</li><li><b>Bet a fraction, not a fixed amount.</b> 10–20% of your current bankroll. When you lose, your next bet shrinks automatically; when you win, it grows.</li>
        <li><b>Expect losing streaks.</b> Three tails in a row happens about 6% of the time (0.4³), so over 300 flips you will see several. Your sizing has to survive them.</li>
        <li><b>Protect the cap.</b> When you're close to ₹25,000, bet only what you need to reach it.</li><li><b>Never go all in.</b> One tails and the edge never gets a chance to work.</li></ol>`,
      simIntro: `<p>Pick a bet size and 1,000 players play the full game with it (300 flips, ₹25,000 cap, bust under ₹200). The curve shows the long-run growth rate for every bet size.</p>`,
      sim(root, A) {
        root.innerHTML = panel(A, "cs", A.slider("cs-f", "Bet this share of bankroll every flip", { min: 1, max: 100, step: 1, value: 20, f: v => v + "%" }),
          `<div class="fig" style="height:180px"><canvas id="cs-c"></canvas></div><p class="muted mono">Growth per flip for bets from 1% to 60%. Orange line: your choice. Above zero = money grows over time.</p>`);
        const g = f => .6 * Math.log(1 + f) + .4 * Math.log(Math.max(1e-9, 1 - f));
        A.bindSliders(root, { "cs-f": v => v + "%" }, v => {
          const f = v["cs-f"] / 100, fin = []; let bust = 0, cap = 0;
          for (let p = 0; p < 1000; p++) { let b = 2500; for (let i = 0; i < 300 && b >= 200 && b < 25000; i++) { const s = Math.max(1, Math.floor(b * f)); b = Math.min(25000, b + (Math.random() < .6 ? s : -s)); } if (b < 200) bust++; if (b >= 25000) cap++; fin.push(b); }
          root.querySelector("#cs-out").innerHTML = A.bars([["Went bust", bust, 1000, "var(--red)", P(bust / 1000)], ["Hit the ₹25k cap", cap, 1000, "var(--good)", P(cap / 1000)], ["Median final", median(fin), 25000, "var(--or)", inr(median(fin))]]);
          const xs = Array.from({ length: 60 }, (_, i) => g((i + 1) / 100));
          A.chart(root.querySelector("#cs-c"), { N: 59, min: -.1, max: .04, series: [{ data: xs, color: "#F2F0EA", width: 2 }], guides: [[0, "zero growth"]], vlines: v["cs-f"] <= 60 ? [[v["cs-f"] - 1, v["cs-f"] + "%", "#FF7A3D"]] : [] });
        });
      }
    },

    "37-percent-rule": {
      maths: `<h3>The rule</h3><p>Look at the first r − 1 options without taking any. Then take the first one that beats everything you've seen. The chance this finds the single best of n options is:</p>
        <div class="formula mono">P(r) = (r − 1)/n × Σ 1/(i − 1), for i = r … n</div>
        <p>For 20 flats the best plan is to skip the first <b>7</b> and then pounce, which finds the best flat <b>38.4%</b> of the time. As n grows, the best share to skip approaches 1/e ≈ <b>36.8%</b> and so does the success rate. Picking at random would find the best flat only 1 time in 20 (5%).</p>
        <h3>Why it works</h3><p>Skip too few and your benchmark is weak, so you settle early. Skip too many and the best one has probably already gone by. The 37% point balances the two risks.</p>
        <h3>Your edge in this game</h3><p>The classic puzzle assumes you can only rank options against each other. Here you see actual scores from 1 to 99, so you know that a 96 is excellent even early on. With full information like this, a smarter rule uses a falling threshold, and mathematicians Gilbert and Mosteller (1966) showed it can find the best option about <b>58%</b> of the time for large n.</p>`,
      real: `<h3>Origins</h3><p>The "secretary problem" spread through mathematicians in the 1950s and became famous after Martin Gardner's 1960 column in Scientific American. A popular story says astronomer Johannes Kepler interviewed 11 candidates for his second marriage in 1611, and regretted moving on from an early one.</p>
        <h3>Where it shows up</h3><ul><li><b>Flat hunting and hiring:</b> when you must decide on the spot and can't go back.</li><li><b>Selling an asset with offers arriving one at a time,</b> when a rejected offer is gone.</li><li><b>Dating:</b> the classic example in Brian Christian and Tom Griffiths' book <i>Algorithms to Live By</i> (2016).</li></ul>
        <h3>Limits</h3><p>Real life rarely fits exactly: you can often go back, you don't always know how many options are coming, and second-best is usually fine. If you'd be happy with "very good" rather than "the very best", you should stop looking earlier.</p>`,
      guide: `<ol><li><b>Skip the first 7 of 20,</b> but note the best score you saw.</li><li><b>Take the first flat that beats it.</b></li><li><b>Use the numbers:</b> a score in the high 90s is close to the maximum possible, so take it even if it comes early.</li><li><b>Late in the round, lower your bar.</b> With 2 flats left, a good score is worth taking because the forced last flat is a lottery.</li></ol>`,
      simIntro: `<p>Change the number of options and how many you skip. The curve shows the exact success chance for every possible cutoff; the readout checks it against 10,000 simulated searches.</p>`,
      sim(root, A) {
        root.innerHTML = panel(A, "sr", A.slider("sr-n", "Number of options", { min: 3, max: 100, step: 1, value: 20 }) + A.slider("sr-k", "Skip this many first", { min: 0, max: 99, step: 1, value: 7 }),
          `<div class="fig" style="height:180px"><canvas id="sr-c"></canvas></div><p class="muted mono">Chance of finding the very best, by number skipped. White dashed line: 1/e ≈ 36.8%.</p>`);
        const pr = (n, k) => { if (k === 0) return 1 / n; let s = 0; for (let i = k + 1; i <= n; i++) s += 1 / (i - 1); return k / n * s; };
        A.bindSliders(root, { "sr-n": v => v, "sr-k": v => v }, v => {
          const n = v["sr-n"], k = Math.min(v["sr-k"], n - 1); const curve = Array.from({ length: n }, (_, j) => pr(n, j)); const best = curve.indexOf(Math.max(...curve));
          let hit = 0; for (let t = 0; t < 10000; t++) { const a = Array.from({ length: n }, () => Math.random()); const bar = Math.max(-1, ...a.slice(0, k)); let pick = a.findIndex((x, i) => i >= k && x > bar); if (pick < 0) pick = n - 1; if (a[pick] === Math.max(...a)) hit++; }
          root.querySelector("#sr-out").innerHTML = `<div class="readout"><div class="stat"><span>Your success chance (exact)</span><b>${P(pr(n, k))}</b></div><div class="stat"><span>10,000 simulated searches</span><b>${P(hit / 10000)}</b></div><div class="stat"><span>Best cutoff for ${n}</span><b>skip ${best} (${P(best / n, 0)})</b></div><div class="stat"><span>Picking at random</span><b>${P(1 / n)}</b></div></div>`;
          A.chart(root.querySelector("#sr-c"), { N: n - 1, min: 0, max: .6, series: [{ data: curve, color: "#F2F0EA", width: 2 }], guides: [[1 / Math.E, "1/e"]], vlines: [[k, "you", "#FF7A3D"]] });
        });
      }
    },

    "monty-hall": {
      maths: `<h3>Why switching wins 2 out of 3</h3><p>Your first pick is right 1 time in 3. That never changes, because the host can always open a goat door whatever you picked. So staying wins <b>1/3</b> of the time, and the remaining <b>2/3</b> moves to the one door the host left closed.</p>
        <p>Another way to see it: switching wins exactly when your first pick was a goat, which happens 2 times in 3.</p>
        <h3>With 100 doors</h3><p>Pick 1 door, the host opens 98 goats, and one other door stays shut. Staying wins 1/100. Switching wins <b>99/100</b>. In general, with n doors switching wins (n − 1)/n.</p>
        <h3>The host's knowledge is the whole trick</h3><p>If the host opens doors at random and just happens to reveal goats, switching and staying are both <b>50/50</b>. The information comes from the fact that the host knows where the car is and is forced to avoid it. In Bayesian terms, what matters is how likely the evidence was under each possibility, not just the evidence itself.</p>`,
      real: `<h3>The famous column</h3><p>Statistician Steve Selvin posed the puzzle in a 1975 letter to <i>The American Statistician</i>. It became famous in 1990, when Marilyn vos Savant answered it in her "Ask Marilyn" column in <i>Parade</i> magazine. About 10,000 readers wrote in, many with PhDs, insisting she was wrong. She wasn't. Even the great mathematician Paul Erdős reportedly stayed unconvinced until he saw a computer simulation.</p>
        <h3>Why it matters for traders</h3><p>Markets are full of "hosts": information that isn't random. A broker report, a company's choice of which numbers to highlight, a fund showing only its best product. Ask <b>why you're being shown this</b>, because the selection process carries information too.</p>`,
      guide: `<ol><li><b>Always switch.</b> It wins two-thirds of the time with 3 doors and 99% with 100.</li><li>If it still feels wrong, use the 100-door mode. The intuition usually clicks there.</li><li>Run the 10,000-game simulation and compare your own stay and switch records to it.</li></ol>`,
      simIntro: `<p>Change the number of doors and whether the host knows where the car is. A random host sometimes opens the car door by accident; those games are thrown out, as in the classic "Monty Fall" version.</p>`,
      sim(root, A) {
        root.innerHTML = panel(A, "mh", A.slider("mh-n", "Doors", { min: 3, max: 100, step: 1, value: 3 }) + A.slider("mh-k", "Host knows where the car is (1 = yes, 0 = random)", { min: 0, max: 1, step: 1, value: 1, f: v => v ? "knows" : "random" }));
        A.bindSliders(root, { "mh-n": v => v, "mh-k": v => v ? "knows" : "random" }, v => {
          const n = v["mh-n"], knows = v["mh-k"] === 1; let st = 0, sw = 0, used = 0;
          for (let t = 0; t < 10000; t++) {
            const car = Math.floor(Math.random() * n), pick = Math.floor(Math.random() * n); let other;
            if (knows) other = pick === car ? (car + 1 + Math.floor(Math.random() * (n - 1))) % n : car;
            else { other = Math.floor(Math.random() * (n - 1)); if (other >= pick) other++; if (car !== pick && car !== other) continue; }
            used++; if (pick === car) st++; if (other === car) sw++;
          }
          root.querySelector("#mh-out").innerHTML = A.bars([["Stay wins", st, used, "var(--ink)", P(st / used)], ["Switch wins", sw, used, "var(--or)", P(sw / used)]]) + `<p class="muted mono">${used.toLocaleString("en-IN")} valid games${knows ? "" : " (games where the random host revealed the car were dropped)"}. Theory: ${knows ? `switch ${P((n - 1) / n)}` : "50% each"}.</p>`;
        });
      }
    },

    "martingale": {
      maths: `<h3>The doubling trap</h3><p>Start at ₹100 and double after each loss: 100, 200, 400, 800, 1,600, 3,200. After 6 losses you have lost <b>₹6,300</b> and the next bet would be ₹6,400, above the ₹5,000 table limit. One win at any point recovers everything and makes ₹100.</p>
        <h3>The odds</h3><p>Red wins 18 of 37 spins. The chance of 6 losses in a row is (19/37)⁶ ≈ <b>1.83%</b>. So one "cycle" usually wins ₹100 (98.2% of the time) and sometimes loses ₹6,300 (1.8%):</p>
        <div class="formula mono">EV per cycle ≈ 0.982 × ₹100 − 0.018 × ₹6,300 ≈ −₹17</div>
        <p>Every spin has the same expected loss of 1/37 ≈ <b>2.7% of the amount bet</b>, because of the green zero. No betting pattern can change that. Martingale only changes the <b>shape</b> of the results: many small wins and a rare huge loss. That shape is called negative skew.</p>
        <h3>Why the limit and the bankroll matter</h3><p>With infinite money and no table limit, doubling would always recover. In reality both run out, and they run out exactly when the losing streak is longest.</p>`,
      real: `<h3>History</h3><p>The system is named after 18th-century French gambling. It has been tried in casinos for centuries, which is one reason casinos set table limits.</p>
        <h3>The trading version</h3><p>"Averaging down" on a losing position and "doubling to get back to break-even" are Martingale in disguise. So are strategies that sell options for small, steady income. They produce smooth profits for months, then one move takes out years of gains. When a track record looks unusually smooth, ask whether it's hiding a Martingale.</p>`,
      guide: `<ol><li><b>The only winning move is a small one:</b> take a few early wins and walk away. Over a long session, the green zero and the limit always catch up.</li><li><b>Know your ruin streak in advance.</b> Here it's 6 losses in a row. Over 200 spins, the chance of hitting at least one such streak is much higher than 1.8%.</li><li><b>Flat betting</b> (₹100 every spin) loses slowly and predictably. Martingale loses rarely and violently. Neither beats the house.</li></ol>`,
      simIntro: `<p>Change the starting bet, the table limit and the session length. 1,000 players with ₹10,000 each run the system. Watch how many walk away up, and how big the losses are when it breaks.</p>`,
      sim(root, A) {
        const F = { "ms-b": v => "₹" + v, "ms-l": v => "₹" + v.toLocaleString("en-IN"), "ms-n": v => v + " spins" };
        root.innerHTML = panel(A, "ms", A.slider("ms-b", "Starting bet", { min: 50, max: 1000, step: 50, value: 100, f: F["ms-b"] }) + A.slider("ms-l", "Table limit", { min: 1000, max: 20000, step: 1000, value: 5000, f: F["ms-l"] }) + A.slider("ms-n", "Session length", { min: 50, max: 500, step: 50, value: 200, f: F["ms-n"] }));
        A.bindSliders(root, F, v => {
          const fin = []; let up = 0, bust = 0, staked = 0;
          for (let p = 0; p < 1000; p++) { let bank = 10000, next = v["ms-b"]; for (let i = 0; i < v["ms-n"] && bank >= v["ms-b"]; i++) { const b = Math.min(next, v["ms-l"], bank); staked += b; if (Math.random() * 37 < 18) { bank += b; next = v["ms-b"]; } else { bank -= b; next *= 2; } } fin.push(bank); if (bank > 10000) up++; if (bank < v["ms-b"]) bust++; }
          const avg = fin.reduce((a, b) => a + b, 0) / 1000;
          root.querySelector("#ms-out").innerHTML = A.bars([["Walked away up", up, 1000, "var(--good)", P(up / 1000)], ["Busted", bust, 1000, "var(--red)", P(bust / 1000)]]) +
            `<div class="readout"><div class="stat"><span>Median finish</span><b>${inr(median(fin))}</b></div><div class="stat"><span>Average finish</span><b>${inr(avg)}</b></div><div class="stat"><span>Average loss per ₹100 bet</span><b>₹${((10000 - avg) * 1000 / staked * 100).toFixed(2)}</b></div><div class="stat"><span>Theory (green zero)</span><b>₹2.70</b></div></div>`;
        });
      }
    },

    "turkey-day": {
      maths: `<h3>The trust meter</h3><p>After n days of being fed and no bad days, Laplace's rule of succession estimates the chance tomorrow is also fine as:</p>
        <div class="formula mono">trust = (n + 1) ÷ (n + 2)</div>
        <p>After 1,000 days that's 99.9%. The rule is reasonable if every day is a fresh draw from the same process. Here it isn't: the farmer has a calendar.</p>
        <h3>The real danger was rising, not falling</h3><p>In this game Thanksgiving comes 85% of the time, on a random day between 100 and 1,000. Each day you survive makes the turkey more confident, but it also means fewer days remain for Thanksgiving to happen in. By day 800 the true chance that Thanksgiving is still coming is about <b>56%</b>, and the real daily risk is more than twice what the trust meter implies.</p>
        <h3>Is the hatch worth it?</h3><p>The hatch costs 6 grain a day, but closing it risks everything you've saved plus everything you'd still earn. Try every possible closing day and keeping it open to the end gives the highest average: about <b>2,470 grain</b>, versus about <b>1,500</b> for never opening it and about 1,970 for closing on day 800.</p>`,
      real: `<h3>Taleb's turkey</h3><p>The story comes from Bertrand Russell's chicken and was made famous by Nassim Taleb in <i>The Black Swan</i> (2007). The point is not that turkeys are dumb. It's that <b>a long calm record can describe a dangerous situation</b>.</p>
        <h3>Market turkeys</h3><ul><li>Volatility-selling funds that made money nearly every month before February 2018.</li><li>Banks that modelled housing risk on years of rising prices before 2008.</li><li>Any strategy that has "never had a losing year" because the bad scenario simply hasn't happened yet.</li></ul>
        <p>The hatch is insurance: stop-losses, cash buffers, hedges. It always looks expensive on the days you don't need it.</p>`,
      guide: `<ol><li><b>Keep the hatch open the whole time.</b> It costs 40% of your income but protects 100% of your savings.</li><li><b>Ignore the trust meter.</b> It measures how long it's been calm, not how safe you are.</li><li><b>Closing late is the worst time to close.</b> You've saved the most, so you have the most to lose.</li></ol>`,
      simIntro: `<p>Pick the day you close the hatch (0 = never open, 1,000 = always open). 10,000 turkeys play with the same Thanksgiving rules as the game.</p>`,
      sim(root, A) {
        root.innerHTML = panel(A, "ts", A.slider("ts-d", "Close the hatch on day", { min: 0, max: 1000, step: 25, value: 500, f: v => v === 1000 ? "never close" : "day " + v }));
        A.bindSliders(root, { "ts-d": v => v === 1000 ? "never close" : "day " + v }, v => {
          const D = v["ts-d"]; let sum = 0, eaten = 0, esc = 0, ret = 0;
          for (let r = 0; r < 10000; r++) { const t = Math.random() < .85 ? 100 + Math.floor(Math.random() * 901) : Infinity;
            if (t === Infinity) { sum += 10000 - 6 * Math.min(D, 1000); ret++; } else if (t <= D) { sum += 4 * (t - 1); esc++; } else eaten++; }
          root.querySelector("#ts-out").innerHTML = `<div class="readout"><div class="stat"><span>Average grain</span><b>${Math.round(sum / 10000).toLocaleString("en-IN")}</b></div><div class="stat"><span>Eaten</span><b style="color:var(--red)">${P(eaten / 10000)}</b></div><div class="stat"><span>Escaped</span><b>${P(esc / 10000)}</b></div><div class="stat"><span>Reached day 1,000</span><b>${P(ret / 10000)}</b></div></div>`;
        });
      }
    },

    "spot-the-genius": {
      maths: `<h3>How many perfect records does luck produce?</h3><p>If a manager is just a coin flip, the chance of beating the market 10 years in a row is (1/2)¹⁰ = 1 in 1,024. With 990 unskilled managers you expect about <b>0.97 lucky perfect records</b>.</p>
        <p>The 10 skilled managers here win each year with 60% probability. Their chance of a perfect decade is 0.6¹⁰ ≈ 0.6%, so together they produce only about <b>0.06 perfect records</b>.</p>
        <h3>So who is the perfect manager?</h3><p>Using Bayes' rule: chance a perfect record belongs to a skilled manager ≈ 0.06 ÷ (0.06 + 0.97) ≈ <b>6%</b>. A perfect decade is far more likely to be luck. Skill is real, but it's small compared with noise, and there are many more lucky managers than skilled ones.</p>
        <h3>What would separate them?</h3><p>Time and a bigger edge. A 60% yearly hit rate needs many decades of data to be confirmed statistically. That's why serious investors look at process, costs and consistency, not one great track record.</p>`,
      real: `<h3>The data</h3><p>S&amp;P's SPIVA scorecards have found for years that most active equity funds, in India and abroad, trail their benchmark over 10 years after fees. Their persistence reports show that top-quartile funds rarely stay in the top quartile for several years running.</p>
        <h3>Survivorship makes it worse</h3><p>Funds that do badly get closed or merged, so the funds you can see today look better than all the funds that ever existed.</p>
        <h3>Buffett's coin-flippers</h3><p>In a 1984 talk, Warren Buffett described a national coin-flipping contest where, after 20 rounds, a few hundred winners would remain and write books about their method. His point was that it matters <b>where the winners come from</b>: if they share a clear, sensible approach, it's less likely to be luck.</p>`,
      guide: `<ol><li><b>Assume the top of the leaderboard is mostly luck.</b></li><li>Skilled managers often show up just below perfect (8/10 or 9/10). Spreading picks across good records beats betting on the one perfect one.</li><li>After the reveal, compare how your picks did in the next decade. Luck doesn't persist; skill does, a bit.</li></ol>`,
      simIntro: `<p>Change the size of the industry, how many are skilled and how skilled they are. The numbers are exact probabilities, not simulations.</p>`,
      sim(root, A) {
        const F = { "gs-m": v => v.toLocaleString("en-IN"), "gs-s": v => v, "gs-p": v => v + "%", "gs-y": v => v + " years" };
        root.innerHTML = panel(A, "gs", A.slider("gs-m", "Managers", { min: 100, max: 10000, step: 100, value: 1000, f: F["gs-m"] }) + A.slider("gs-s", "Of which skilled", { min: 0, max: 200, step: 1, value: 10 }) + A.slider("gs-p", "Skilled win rate per year", { min: 50, max: 80, step: 1, value: 60, f: F["gs-p"] }) + A.slider("gs-y", "Years", { min: 3, max: 20, step: 1, value: 10, f: F["gs-y"] }));
        A.bindSliders(root, F, v => {
          const s = Math.min(v["gs-s"], v["gs-m"]), luck = (v["gs-m"] - s) * .5 ** v["gs-y"], sk = s * (v["gs-p"] / 100) ** v["gs-y"], post = sk / (sk + luck || 1);
          root.querySelector("#gs-out").innerHTML = `<div class="readout"><div class="stat"><span>Lucky perfect records</span><b>${luck.toFixed(2)}</b></div><div class="stat"><span>Skilled perfect records</span><b>${sk.toFixed(2)}</b></div><div class="stat"><span>Chance a perfect record is skill</span><b>${P(post)}</b></div><div class="stat"><span>Chance of no perfect record at all</span><b>${P(Math.exp(-(luck + sk)), 0)}</b></div></div><p class="muted mono">Last figure uses a Poisson approximation.</p>`;
        });
      }
    },

    "real-or-random": {
      maths: `<h3>What a random walk is</h3><p>Each day the fake price moves by a random amount drawn from a bell curve, with the same average and the same volatility as the real market in that round. With those two numbers matched, size and direction can't give the fake away.</p>
        <h3>The tells</h3><ul><li><b>Fat tails.</b> Real daily returns have more extreme days than a bell curve allows. A common measure is kurtosis: about 3 for a bell curve, often 5 or more for stock indices.</li><li><b>Volatility clustering.</b> Calm weeks follow calm weeks and wild weeks follow wild weeks. A simple random walk wiggles evenly.</li><li><b>Crashes are sharper than rallies.</b> Real markets often fall faster than they rise.</li></ul>
        <h3>Why it's still hard</h3><p>Over a few months, those differences are subtle. Our eyes are built to find patterns, so we see trends, heads-and-shoulders and support lines in pure noise.</p>`,
      real: `<h3>Malkiel's coin</h3><p>In <i>A Random Walk Down Wall Street</i> (1973), Burton Malkiel described having students build a "stock chart" from coin flips. A chartist he showed it to reportedly said to buy immediately.</p>
        <h3>Mandelbrot and the cotton prices</h3><p>In the 1960s Benoit Mandelbrot studied cotton prices and showed their changes had far fatter tails than a bell curve. Robert Engle's ARCH model (1982) captured volatility clustering, work that later earned him a share of the 2003 Nobel Prize.</p>
        <h3>Why it matters</h3><p>If you can't tell a real chart from noise, be careful about trading patterns you see in charts. Test them on data first.</p>`,
      guide: `<ol><li>Look for <b>bursts</b>: a quiet stretch, then a cluster of big candles. That's usually the real one.</li><li>Look for <b>one or two shocking single-day moves</b>. Random walks rarely produce them.</li><li>Don't use direction or trend. Both charts have the same drift.</li></ol>`,
      simIntro: `<p>Build your own fake. Grey is a plain random walk. Orange adds fat tails and volatility clustering with the same overall volatility. Watch how kurtosis and the biggest daily move change.</p>`,
      sim(root, A) {
        const F = { "rr-d": v => v >= 30 ? "bell curve" : v + " (lower = fatter)", "rr-c": v => v + "%" };
        root.innerHTML = panel(A, "rr", A.slider("rr-d", "Tail thickness (Student-t degrees of freedom)", { min: 3, max: 30, step: 1, value: 4, f: F["rr-d"] }) + A.slider("rr-c", "Volatility clustering (persistence)", { min: 0, max: 95, step: 5, value: 85, f: F["rr-c"] }) + `<div class="kn"><span>New random seed</span><b></b><button class="btn ghost" id="rr-new" style="grid-column:1/-1">New paths</button></div>`,
          `<div class="fig" style="height:200px"><canvas id="rr-cv"></canvas></div>`);
        const tdraw = df => { if (df >= 30) return gauss(); let c = 0; for (let i = 0; i < df; i++) { const g = gauss(); c += g * g; } return gauss() / Math.sqrt(c / df) / Math.sqrt(df / (df - 2)); };
        const kurt = r => { const n = r.length, m = r.reduce((a, b) => a + b, 0) / n; let s2 = 0, s4 = 0; r.forEach(x => { const d = x - m; s2 += d * d; s4 += d ** 4; }); s2 /= n; s4 /= n; return s4 / (s2 * s2); };
        const sd = r => { const m = r.reduce((a, b) => a + b, 0) / r.length; return Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / r.length); };
        let V = null; const run = v => { V = v; const n = 750, pers = v["rr-c"] / 100, a = pers > 0 ? Math.min(.12, pers) : 0, b = pers - a, w = 1 - a - b;
          let s2 = 1, e = 0; const r1 = [], r2 = [];
          for (let i = 0; i < n; i++) { s2 = w + a * e * e + b * s2; e = Math.sqrt(s2) * tdraw(v["rr-d"]); r2.push(.01 * e); r1.push(.01 * gauss()); }
          const p1 = [100], p2 = [100]; r1.forEach(x => p1.push(p1.at(-1) * Math.exp(x))); r2.forEach(x => p2.push(p2.at(-1) * Math.exp(x)));
          const lo = Math.min(...p1, ...p2), hi = Math.max(...p1, ...p2);
          A.chart(root.querySelector("#rr-cv"), { N: n, min: lo * .97, max: hi * 1.03, log: true, series: [{ data: p1, color: "#9A9AA3", width: 1.5 }, { data: p2, color: "#FF7A3D", width: 2 }] });
          const mx = r => Math.max(...r.map(Math.abs)) / sd(r);
          root.querySelector("#rr-out").innerHTML = `<div class="readout"><div class="stat"><span>Kurtosis · plain walk</span><b>${kurt(r1).toFixed(1)}</b></div><div class="stat"><span>Kurtosis · realistic</span><b>${kurt(r2).toFixed(1)}</b></div><div class="stat"><span>Biggest day · plain</span><b>${mx(r1).toFixed(1)}σ</b></div><div class="stat"><span>Biggest day · realistic</span><b>${mx(r2).toFixed(1)}σ</b></div></div><p class="muted mono">3 years of simulated daily prices. Kurtosis of a bell curve is 3.</p>`;
        };
        A.bindSliders(root, F, run); root.querySelector("#rr-new").onclick = () => run(V);
      }
    },

    "pairs-trader": {
      maths: `<h3>The spread and the z-score</h3><p>Pairs traders watch the gap between two related stocks, usually as a log price difference: spread = ln(A) − β·ln(B). If the gap tends to snap back, its distance from normal is measured in standard deviations:</p>
        <div class="formula mono">z = (spread − average spread) ÷ standard deviation</div>
        <p>A z of +2 means the gap is unusually wide. The classic rules: enter at ±2, exit near 0, and stop out at ±4 if the gap keeps widening.</p>
        <h3>How fast it snaps back</h3><p>Mean-reverting spreads are often modelled as an Ornstein–Uhlenbeck process. In this game the spread closes about 8% of its gap each day, a <b>half-life</b> of about ln(2) ÷ 0.08 ≈ 8–9 days. Shorter half-lives mean more trades and faster profits.</p>
        <h3>The break</h3><p>In each game a news event shifts the fair gap by 0.12, about <b>5.9 standard deviations</b>, within 8 days. Every rule based on the old average now says "the gap must close", but it never will. The bot without a stop keeps holding and does worse than the stop-loss bot in 93% of simulated years; the stop-loss bot takes a small loss and survives.</p>`,
      real: `<h3>Origins</h3><p>Pairs trading is usually traced to a quant group at Morgan Stanley in the mid-1980s. Gatev, Goetzmann and Rouwenhorst (2006) tested a simple version on US stocks from 1962 to 2002 and found solid excess returns, which shrank in later years as more people traded it.</p>
        <h3>When pairs break</h3><ul><li><b>Mergers and acquisitions:</b> one stock suddenly tracks the deal price.</li><li><b>Lost clients, scandals, regulation:</b> one company's fortunes change for good.</li><li><b>Crowding:</b> in August 2007 many quant funds holding similar pairs lost heavily in the same week as positions were unwound.</li></ul>
        <p>The companies in this game are made up and the prices are simulated.</p>`,
      guide: `<ol><li><b>Trade the extremes</b> (|z| above 2), not every wiggle. Each trade costs ₹200.</li><li><b>Take profit near 0.</b> Waiting for the opposite extreme adds risk.</li><li><b>Respect the stop.</b> When the headline hits and z runs past 4, get out. The old average no longer applies.</li><li>After a break, <b>wait</b> until the gap settles at a new normal.</li></ol>`,
      simIntro: `<p>A simplified version of the game's spread: one year, ₹1,00,000 per leg, ₹200 per trade. Change the entry level, the stop and the chance of a structural break, then compare the same rules with and without a stop across 2,000 simulated years.</p>`,
      sim(root, A) {
        const F = { "ps-e": v => "z = ±" + v.toFixed(1), "ps-x": v => "z = ±" + v.toFixed(1), "ps-b": v => v + "%" };
        root.innerHTML = panel(A, "ps", A.slider("ps-e", "Enter when the gap reaches", { min: 1, max: 3, step: .1, value: 2, f: F["ps-e"] }) + A.slider("ps-x", "Stop-loss at", { min: 3, max: 8, step: .5, value: 4, f: F["ps-x"] }) + A.slider("ps-b", "Chance of a structural break this year", { min: 0, max: 100, step: 5, value: 100, f: F["ps-b"] }));
        const TH = .08, SG = .008, SD = SG / Math.sqrt(1 - (1 - TH) ** 2), SHIFT = .12, NOT = 100000, COST = 200;
        A.bindSliders(root, F, v => {
          const out = [[], []];
          for (let y = 0; y < 2000; y++) {
            const brk = Math.random() < v["ps-b"] / 100 ? 20 + Math.floor(Math.random() * 200) : 1e9; let s = SD * gauss(), mu = 0; const S = [];
            for (let t = 0; t < 250; t++) { if (t >= brk && t < brk + 8) mu += SHIFT / 8; if (t) s += TH * (mu - s) + SG * gauss(); S.push(s); }
            [true, false].forEach((useStop, k) => { let pos = 0, ent = 0, pnl = 0, armed = true;
              S.forEach(x => { const z = x / SD;
                if (pos === 0) { if (Math.abs(z) < .5) armed = true; if (armed && Math.abs(z) >= v["ps-e"]) { pos = z > 0 ? -1 : 1; ent = x; pnl -= COST; } }
                else { const close = pos * z >= 0 || (useStop && Math.abs(z) >= v["ps-x"]); if (close) { pnl += pos * (x - ent) * NOT - COST; if (Math.abs(z) >= v["ps-x"]) armed = false; pos = 0; } } });
              if (pos) pnl += pos * (S.at(-1) - ent) * NOT - COST; out[k].push(pnl); });
          }
          const st = a => ({ avg: a.reduce((p, q) => p + q, 0) / a.length, win: a.filter(x => x > 0).length / a.length, worst: Math.min(...a) });
          const a = st(out[0]), b = st(out[1]);
          root.querySelector("#ps-out").innerHTML = `<table class="mono" style="width:100%;font-size:14px;margin-top:8px"><tr><th style="text-align:left;color:var(--dim);font-weight:400">2,000 years</th><th style="text-align:right">With stop</th><th style="text-align:right">No stop</th></tr>
            <tr><td>Average P&amp;L</td><td style="text-align:right">${inr(a.avg)}</td><td style="text-align:right">${inr(b.avg)}</td></tr><tr><td>Profitable years</td><td style="text-align:right">${P(a.win, 0)}</td><td style="text-align:right">${P(b.win, 0)}</td></tr><tr><td>Worst year</td><td style="text-align:right;color:var(--red)">${inr(a.worst)}</td><td style="text-align:right;color:var(--red)">${inr(b.worst)}</td></tr></table><p class="muted mono">Simplified model: z measured from the original average; after a stop, no new trades until the gap returns near it.</p>`;
        });
      }
    },

    "walds-plane": {
      maths: `<h3>What the holes really tell you</h3><p>Suppose bullets hit each part of a plane in proportion to its size. A hit on the wings rarely brings a plane down; a hit on an engine often does. Among planes that <b>made it home</b>, you'll see:</p>
        <div class="formula mono">holes seen on a part ∝ hits on that part × (1 − lethality)</div>
        <p>So the parts with the fewest holes on returning planes are the ones where hits were most deadly. To estimate where planes were actually being hit, divide what you see by the survival rate: true hits ∝ observed holes ÷ (1 − lethality).</p>
        <h3>In this game</h3><p>Engines and the cockpit bring a plane down 45% of the time when hit, the fuel tank 30%, the tail 8%, wings and fuselage just 4%. Each plane takes about 3 hits, and armour cuts a part's lethality by 80%. With no armour about 641 of 1,000 planes return; Wald's plan (engines and cockpit) brings home about <b>796</b>, the best of all 56 possible three-part plans.</p>`,
      real: `<h3>The story</h3><p>Abraham Wald worked with the Statistical Research Group at Columbia University during the Second World War. His memos on estimating aircraft vulnerability from the damage on returning planes were later republished (1980). The tidy version with a sketch of a dotted plane is a simplification, but the idea is real and powerful.</p>
        <h3>Survivorship bias in finance</h3><ul><li><b>Fund databases</b> often drop funds that closed, so average past returns look higher than investors actually got.</li><li><b>Index backtests</b> built on today's members ignore the companies that fell out or went bust.</li><li><b>Trading advice</b> comes from the traders who survived. The ones who blew up with the same method aren't posting.</li></ul>`,
      guide: `<ol><li><b>Armour where you see the fewest holes:</b> the engines and the cockpit.</li><li>Ask: what would I see if the worst outcomes were missing from my data?</li><li>Compare your plan with the 56-plan leaderboard at the end to see how far each choice moved the result.</li></ol>`,
      simIntro: `<p>Change how deadly a hit is on each part and see how the picture of holes on returning planes moves away from where planes are really hit (one-hit approximation, hit chance in proportion to area).</p>`,
      sim(root, A) {
        const Z = [["Engines", 1920, 45], ["Cockpit", 1200, 45], ["Fuel tank", 1200, 30], ["Tail", 2200, 8], ["Fuselage", 3300, 4], ["Wings", 5670, 4]];
        const F = {}; Z.forEach((z, i) => F["wd" + i] = v => v + "% deadly");
        root.innerHTML = panel(A, "wd", Z.map((z, i) => A.slider("wd" + i, z[0], { min: 0, max: 90, step: 1, value: z[2], f: F["wd" + i] })).join(""));
        A.bindSliders(root, F, v => {
          const tot = Z.reduce((a, z) => a + z[1], 0), seen = Z.map((z, i) => z[1] * (1 - v["wd" + i] / 100)), st = seen.reduce((a, b) => a + b, 0);
          root.querySelector("#wd-out").innerHTML = `<table class="mono" style="width:100%;font-size:14px"><tr><th style="text-align:left;color:var(--dim);font-weight:400">Part</th><th style="text-align:right">Share of real hits</th><th style="text-align:right">Share of holes you see</th></tr>${Z.map((z, i) => `<tr><td>${z[0]}</td><td style="text-align:right">${P(z[1] / tot, 0)}</td><td style="text-align:right;color:${seen[i] / st < z[1] / tot * .8 ? "var(--red)" : "var(--ink)"}">${P(seen[i] / st, 0)}</td></tr>`).join("")}</table><p class="muted mono">Red: parts that look safer than they are, because the planes hit there didn't come back.</p>`;
        });
      }
    },

    "overfitter": {
      maths: `<h3>Why the best backtest lies</h3><p>Even with no edge, a strategy's measured Sharpe ratio over T years is noisy, with a standard error of roughly <b>1 ÷ √T</b>. Test many settings and keep the best, and you're picking the luckiest draw:</p>
        <div class="formula mono">best of N random Sharpes ≈ √(2·ln N) ÷ √T</div>
        <p>With 600 trading days (about 2.4 years) the noise alone is ±0.65. Test 2,000 independent ideas and the best would look like a Sharpe of 2 or more. The settings in this game overlap heavily, so the best one in practice is "only" about 1.3, still impressive and still pure luck. Live, it drops to about zero, minus costs.</p>
        <h3>How professionals adjust</h3><ul><li><b>Out-of-sample testing:</b> keep data the strategy has never seen, like the Go Live period here.</li><li><b>Deflated Sharpe ratio</b> (Bailey and López de Prado, 2014): lowers the reported Sharpe based on how many trials were run.</li><li><b>Fewer, simpler rules</b> with an economic reason behind them.</li></ul>`,
      real: `<h3>The research</h3><p>Bailey, Borwein, López de Prado and Zhu (2014) showed that with enough trials you can make almost any random strategy look excellent in a backtest. Harvey, Liu and Zhu (2016) argued that because hundreds of market "factors" have been tested, a new one should clear a much higher bar of statistical evidence (a t-statistic above about 3).</p>
        <h3>Where you'll see it</h3><ul><li>Indicator settings tuned until the chart looks perfect.</li><li>Strategy courses showing only the best backtest.</li><li>Funds launched after a great backtest that disappoint live.</li></ul>`,
      guide: `<ol><li><b>Test few settings.</b> The "Honest Backtester" achievement is for going live after 3 or fewer.</li><li><b>Prefer round, simple numbers</b> (like 20/50) to oddly specific ones (like 17/43).</li><li><b>Expect live results to be much worse</b> than the backtest. If they aren't, be suspicious of luck.</li></ol>`,
      simIntro: `<p>Every strategy here has zero true edge. Choose how many you test and how long the backtest is. We repeat the whole search 300 times and report the best backtest Sharpe and how that "winner" does live.</p>`,
      sim(root, A) {
        const Ns = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000], F = { "of-n": v => Ns[v].toLocaleString("en-IN") + (Ns[v] === 1 ? " strategy" : " strategies"), "of-t": v => v + (v === 1 ? " year" : " years") };
        root.innerHTML = panel(A, "of", A.slider("of-n", "Strategies tested", { min: 0, max: 11, step: 1, value: 10, f: F["of-n"] }) + A.slider("of-t", "Backtest length", { min: 1, max: 20, step: 1, value: 2, f: F["of-t"] }));
        A.bindSliders(root, F, v => {
          const N = Ns[v["of-n"]], T = v["of-t"], se = 1 / Math.sqrt(T); let bs = 0, live = 0, over1 = 0;
          for (let r = 0; r < 300; r++) { let mx = -1e9; for (let i = 0; i < N; i++) { const g = gauss(); if (g > mx) mx = g; } const b = mx * se; bs += b; if (b > 1) over1++; live += gauss() / Math.sqrt(1.6); }
          root.querySelector("#of-out").innerHTML = `<div class="readout"><div class="stat"><span>Best backtest Sharpe (avg)</span><b>${(bs / 300).toFixed(2)}</b></div><div class="stat"><span>Searches where best Sharpe &gt; 1</span><b>${P(over1 / 300, 0)}</b></div><div class="stat"><span>Same strategy live (avg)</span><b>${(live / 300).toFixed(2)}</b></div><div class="stat"><span>True Sharpe of every strategy</span><b>0.00</b></div></div><p class="muted mono">Strategies are independent here; overlapping ones (like neighbouring settings) produce a smaller but similar effect.</p>`;
        });
      }
    }
  };
})();
