// Monty Hall Doors
Arcade.register({
  id: "monty-hall",
  title: "Monty Hall Doors",
  lede: "Behind one door is ₹10 lakh. Behind the others, goats. Pick a door. The host, who knows where the money is, opens a goat door. Do you stay or switch?",
  rules: [
    "Pick any door. The host then opens every other door except one, always showing goats.",
    "Stay with your first pick, or switch to the one door left closed.",
    "Play as many rounds as you like. Your stay and switch records are tracked separately.",
    "Not convinced? Run 10,000 games in one click, or try the 100-door version."],
  study: "When this puzzle ran in a 1990 magazine column, about <b>10,000 readers wrote in</b> to say the answer (switch) was wrong, including many with PhDs. The answer was right.",
  mount(m, { end }) {
    const { sayBox, rnd, pct } = Arcade;
    m.innerHTML = `
      <div class="chips" style="margin-top:0"><button class="chip on" data-n="3">3 doors</button><button class="chip" data-n="100">100 doors</button></div>
      <div class="mh-doors" id="mh-doors"></div>
      <div class="choice" id="mh-choice" hidden><button id="mh-stay">Stay</button><button class="alt" id="mh-switch">Switch</button></div>
      <button class="btn ghost" id="mh-again" hidden style="width:100%;margin-top:10px">Play again</button>
      ${sayBox("mh-say")}
      <div class="mh-tally">
        <div><span class="mono">STAYED</span><b id="mh-st"></b></div>
        <div><span class="mono">SWITCHED</span><b id="mh-sw"></b></div>
        <button class="btn ghost" id="mh-sim">Simulate 10,000 games</button>
      </div>
      <style>
        .mh-doors{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:6px 0 14px}
        .mh-doors.many{grid-template-columns:repeat(20,minmax(0,1fr));gap:4px}
        .mh-door{aspect-ratio:3/4;border-radius:10px 10px 4px 4px;border:2px solid var(--ink);background:#2E3037;color:var(--ink);font:clamp(18px,4vw,30px) Silkscreen,monospace;display:grid;place-items:center;position:relative;padding:0}
        .many .mh-door{border-width:1px;border-radius:3px;font-size:9px;aspect-ratio:3/4}
        .mh-door:hover:not(:disabled){border-color:var(--or)}
        .mh-door.pick{background:#3a2a22;border-color:var(--or);box-shadow:0 0 0 3px rgba(255,122,61,.25)}
        .mh-door.open{background:var(--deep);border-style:dashed;border-color:#3A3D47;color:var(--dim)}
        .mh-door.money{background:var(--or);color:#121317;border-color:var(--or)}
        .mh-door:disabled{cursor:default}
        .mh-door small{position:absolute;bottom:6px;font-size:11px;font-family:"JetBrains Mono",monospace}
        .many .mh-door small{display:none}
        .mh-tally{display:grid;grid-template-columns:1fr 1fr auto;gap:10px;align-items:center;margin-top:14px}
        .mh-tally div{background:var(--deep);border-radius:10px;padding:10px 12px}.mh-tally span{font-size:11px;color:var(--dim)}.mh-tally b{display:block;font:20px "JetBrains Mono",monospace;white-space:nowrap}
        @media(max-width:520px){.mh-doors.many{grid-template-columns:repeat(10,minmax(0,1fr))}.mh-tally{grid-template-columns:1fr 1fr}.mh-tally .btn{grid-column:1/-1}}
      </style>`;
    const $ = id => m.querySelector("#mh-" + id);
    const say = t => Arcade.type($("say"), t);
    let n = 3, S, T = { 3: { st: [0, 0], sw: [0, 0] }, 100: { st: [0, 0], sw: [0, 0] } };
    const fmtT = ([w, p]) => p ? `${w}/${p} · ${pct(w / p)}` : "–";
    function tally() { $("st").textContent = fmtT(T[n].st); $("sw").textContent = fmtT(T[n].sw); }
    function newGame() {
      S = { money: rnd(n), pick: -1, other: -1, phase: "pick", final: -1 };
      $("choice").hidden = true; $("again").hidden = true;
      say(n === 3 ? "Three doors. One has ₹10 lakh. Pick one." : "100 doors. One has ₹10 lakh. Your odds of picking it: 1%. Go on, pick one.");
      render(); tally();
    }
    function render() {
      $("doors").className = "mh-doors" + (n > 3 ? " many" : "");
      $("doors").innerHTML = Array.from({ length: n }, (_, i) => {
        const opened = S.phase !== "pick" && i !== S.pick && i !== S.other;
        const revealed = S.phase === "done";
        let cls = "mh-door", label = i + 1, sub = "";
        if (opened || (revealed && i !== S.money)) { cls += " open"; label = "GOAT"; }
        if (revealed && i === S.money) { cls += " money"; label = "₹10L"; }
        if (i === (S.phase === "done" ? S.final : S.pick)) { cls += " pick"; sub = S.phase === "done" ? "final" : "yours"; }
        return `<button class="${cls}" data-i="${i}" ${S.phase !== "pick" ? "disabled" : ""} aria-label="Door ${i + 1}">${label}${sub ? `<small>${sub}</small>` : ""}</button>`;
      }).join("");
    }
    function pick(i) {
      if (S.phase !== "pick") return;
      S.pick = i;
      if (i === S.money) { let o; do o = rnd(n); while (o === i); S.other = o; } else S.other = S.money;
      S.phase = "decide"; Arcade.sfx("click"); setTimeout(() => Arcade.sfx("open"), 150); render();
      $("stay").textContent = `Stay with ${i + 1}`; $("switch").textContent = `Switch to ${S.other + 1}`; $("choice").hidden = false;
      say(n === 3 ? `The host opens door ${[0, 1, 2].find(d => d !== i && d !== S.other) + 1}: a goat. Stay with ${i + 1} or switch to ${S.other + 1}?` :
        `The host just opened 98 doors. All goats. Only your door (${i + 1}) and door ${S.other + 1} are left. Still feel 50/50?`);
    }
    function decide(sw) {
      S.final = sw ? S.other : S.pick; S.phase = "done";
      const won = S.final === S.money, t = T[n][sw ? "sw" : "st"]; t[1]++; if (won) t[0]++;
      $("choice").hidden = true; $("again").hidden = false; render(); tally();
      if (won) { Arcade.sfx("jackpot"); Arcade.burst(); } else Arcade.sfx("lose");
      if (won && sw) { const k = Arcade.bump("switch"); Arcade.result("monty-hall", k); if (k >= 5) Arcade.unlock("switch"); } else Arcade.result("monty-hall", Arcade.SAVE.n.switch || 0);
      say(won ? (sw ? "Switched and won. Not luck: switching wins 2 times out of 3." : "Stayed and won. Lucky. Staying only wins 1 time in 3.") :
        (sw ? "Switched and lost. It happens 1 time in 3. Keep playing and watch the tally." : "Stayed and lost. Your first pick was a 1-in-3 shot, and it still is."));
    }
    function sim() {
      Arcade.sfx("spin", 16);
      const K = 10000; let st = 0, sw = 0;
      for (let k = 0; k < K; k++) { const money = rnd(n), p = rnd(n); if (p === money) st++; else sw++; }
      end.innerHTML = `<h2>10,000 games, ${n} doors</h2><p>Same game, played by a computer that never gets tired.</p>
        ${Arcade.bars([["Always stay", st, K, "#3A3D47", pct(st / K, 1)], ["Always switch", sw, K, "var(--or)", pct(sw / K, 1)]])}
        <div class="lesson">Your first pick had a <b>1 in ${n}</b> chance and nothing the host does changes that. The host knows where the money is and never opens it, so all the remaining odds (${n - 1} in ${n}) pile onto the one door he leaves closed. <b>Switching wins ${n - 1} times out of ${n}.</b> In markets, too: when someone who knows more acts, update your odds.</div>`;
      end.hidden = false; end.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    $("doors").addEventListener("click", e => { const d = e.target.closest("[data-i]"); if (d) pick(+d.dataset.i); });
    $("stay").onclick = () => decide(false); $("switch").onclick = () => decide(true);
    $("again").onclick = newGame; $("sim").onclick = sim;
    m.querySelectorAll("[data-n]").forEach(c => c.onclick = () => { m.querySelectorAll("[data-n]").forEach(x => x.classList.toggle("on", x === c)); n = +c.dataset.n; end.hidden = true; newGame(); });
    newGame();
  }
});
