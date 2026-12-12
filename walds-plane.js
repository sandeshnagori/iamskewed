// Wald's Plane: survivorship bias. Armour where the holes are, or where they aren't?
Arcade.register({
  id: "walds-plane",
  title: "Wald's Plane",
  lede: "1943. Bombers come back from missions full of bullet holes. You have armour for just 3 parts of the plane, because armour is heavy. Here are the holes on the planes that came back. Where do you put it?",
  rules: [
    "The orange dots are bullet holes from planes that made it home.",
    "Tap 3 parts of the plane to armour them. Armour stops most hits on that part.",
    "Then send 1,000 planes on a mission and see how many come back."],
  study: "As the story is usually told, statistician <b>Abraham Wald</b>, working for the US military's Statistical Research Group, pointed out that the holes showed where a plane <b>could</b> be hit and still fly home. The missing holes were on the planes that never returned. Hit rates in this game are illustrative.",
  mount(m, { end }) {
    const { sayBox, pct } = Arcade;
    const LAMBDA = 3, ARM = .2, PICK = 3, FLEET = 1000;
    const Z = [
      { id: "engL", name: "Left engine", r: [[70, 100, 24, 40]], L: .45 },
      { id: "engR", name: "Right engine", r: [[206, 100, 24, 40]], L: .45 },
      { id: "cock", name: "Cockpit", r: [[135, 40, 30, 40]], L: .45 },
      { id: "fuel", name: "Fuel tank", r: [[135, 130, 30, 40]], L: .30 },
      { id: "fus", name: "Fuselage", r: [[135, 80, 30, 50], [135, 170, 30, 60]], L: .04 },
      { id: "wL", name: "Left wing", r: [[30, 125, 40, 35], [94, 125, 41, 35]], L: .04 },
      { id: "wR", name: "Right wing", r: [[165, 125, 41, 35], [230, 125, 40, 35]], L: .04 },
      { id: "tail", name: "Tail", r: [[100, 230, 100, 22]], L: .08 }];
    Z.forEach(z => z.area = z.r.reduce((a, [, , w, h]) => a + w * h, 0));
    const TOT = Z.reduce((a, z) => a + z.area, 0);
    const surv = armed => Math.exp(-LAMBDA * Z.reduce((a, z) => a + z.area / TOT * z.L * (armed.includes(z.id) ? ARM : 1), 0));
    const pois = l => { let k = 0, p = Math.exp(-l), s = p; const u = Math.random(); while (u > s) { k++; p *= l / k; s += p; } return k; };
    const pickZone = () => { let u = Math.random() * TOT; for (const z of Z) { if ((u -= z.area) < 0) return z; } return Z[Z.length - 1]; };
    const pt = z => { let u = Math.random() * z.area; for (const [x, y, w, h] of z.r) { if (u < w * h) return [x + 2 + Math.random() * (w - 4), y + 2 + Math.random() * (h - 4)]; u -= w * h; } };
    // fly sorties with no armour: holes on returning planes vs downed planes
    function sorties(n) {
      const back = [], lost = []; let home = 0;
      while (home < n) {
        const hits = Array.from({ length: pois(LAMBDA) }, () => { const z = pickZone(); return { z, xy: pt(z), kill: Math.random() < z.L }; });
        if (hits.some(h => h.kill)) lost.push(...hits); else { back.push(...hits); home++; }
      }
      return { back, lost };
    }
    m.innerHTML = `
      <div class="wp-wrap">
        <svg class="wp-svg" id="wp-svg" viewBox="0 10 300 255" role="group" aria-label="Plane seen from above"></svg>
        <div class="wp-side">
          <div class="stat"><span>Armour plates left</span><b id="wp-left"></b></div>
          <div class="wp-list" id="wp-list"></div>
          <button class="btn" id="wp-go" disabled style="width:100%">Send 1,000 planes</button>
        </div>
      </div>
      ${sayBox("wp-say")}
      <style>
        .wp-wrap{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:14px;align-items:start}
        .wp-svg{width:100%;background:var(--deep);border-radius:12px;display:block}
        .wp-z{cursor:pointer}.wp-z rect{fill:#2E3037;stroke:#F2F0EA;stroke-width:1.2;transition:fill .15s}
        .wp-z:hover rect{fill:#3a3d47}.wp-z.on rect{fill:#5c6472;stroke:#7BD389;stroke-width:2.5}
        .wp-z:focus-visible rect{stroke:var(--or);stroke-width:3}
        .wp-side{display:grid;gap:10px}
        .wp-list{display:grid;gap:4px;font-size:14px;color:var(--soft)}
        .wp-list div{display:flex;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:8px;background:var(--deep)}
        .wp-list b{font-family:"JetBrains Mono",monospace;font-size:13px;color:var(--ink)}
        @media(max-width:600px){.wp-wrap{grid-template-columns:1fr}}
      </style>`;
    const $ = id => m.querySelector("#wp-" + id);
    const say = t => Arcade.type($("say"), t);
    let G;
    function render() {
      const dots = (arr, c, r) => arr.map(h => `<circle cx="${h.xy[0].toFixed(1)}" cy="${h.xy[1].toFixed(1)}" r="${r}" fill="${c}"/>`).join("");
      $("svg").innerHTML = `<path d="M150 18 L165 40 L135 40 Z" fill="#2E3037" stroke="#F2F0EA" stroke-width="1.2"/>
        ${Z.map(z => `<g class="wp-z ${G.armed.includes(z.id) ? "on" : ""}" data-z="${z.id}" tabindex="0" role="button" aria-pressed="${G.armed.includes(z.id)}" aria-label="${z.name}">${z.r.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`).join("")}</g>`).join("")}
        <g pointer-events="none">${dots(G.S.back, "#FF7A3D", 1.8)}${G.done ? dots(G.S.lost, "#D34843", 1.6) : ""}</g>`;
      $("left").textContent = PICK - G.armed.length; $("go").disabled = G.done || G.armed.length !== PICK;
      const per = z => G.S.back.filter(h => h.z === z).length / (z.area / 1000);
      $("list").innerHTML = `<span class="mono" style="font-size:11px;color:var(--dim)">HOLES PER 1,000 PX², RETURNING PLANES</span>` + Z.slice().sort((a, b) => per(b) - per(a)).map(z => `<div><span>${z.name}${G.armed.includes(z.id) ? " · armoured" : ""}</span><b>${per(z).toFixed(1)}</b></div>`).join("");
    }
    function newGame() {
      G = { S: sorties(70), armed: [], done: false };
      end.hidden = true;
      say("These 70 planes made it home. The wings and fuselage are full of holes. The engines barely have any. Pick 3 parts to armour.");
      render();
    }
    function toggle(id) {
      if (G.done) return;
      const k = G.armed.indexOf(id);
      if (k >= 0) G.armed.splice(k, 1); else if (G.armed.length < PICK) G.armed.push(id); else return say("You only have 3 plates. Tap an armoured part to remove its plate.");
      Arcade.sfx("clank");
      const z = Z.find(z => z.id === id);
      if (k < 0) say(z.L > .2 ? `${z.name}: hardly any holes on the planes that came back. Interesting choice.` : `${z.name}: lots of holes here. Seems like the obvious place.`);
      render();
    }
    function go() {
      G.done = true; render(); Arcade.sfx("whoosh");
      const you = surv(G.armed), none = surv([]), holes = surv(["wL", "wR", "fus"]), wald = surv(["engL", "engR", "cock"]);
      const n = p => Math.round(FLEET * p);
      Arcade.result("walds-plane", n(you));
      if (you >= wald - 1e-9) { setTimeout(() => { Arcade.sfx("jackpot"); Arcade.burst(); }, 600); Arcade.unlock("wald"); } else setTimeout(() => Arcade.sfx("thud"), 600);
      end.innerHTML = `<h2>${n(you).toLocaleString("en-IN")} of 1,000 planes came home.</h2>
        <p>The red dots are now visible: the hits on the planes that <b>didn't</b> come back. They're on the engines, the cockpit and the fuel tank.</p>
        ${Arcade.bars([["No armour", n(none), FLEET, "#3A3D47", n(none) + " home"], ["Armour the holes", n(holes), FLEET, "var(--red)", n(holes) + " home"], ["Your armour", n(you), FLEET, "var(--or)", n(you) + " home"], ["Wald's armour", n(wald), FLEET, "var(--good)", n(wald) + " home"]])}
        <p>Wald's armour: engines and cockpit. Moving the plates from the hole-covered parts to the empty ones brings home about <b>${n(wald) - n(holes)} more planes per 1,000</b>.</p>
        <div class="lesson"><b>The data you see has already been filtered by survival.</b> Holes on returning planes show where a plane can be hit and still fly. In markets: backtests on today's index members skip the companies that died, fund ads show the funds that survived, and trading gurus are the ones who didn't blow up. Always ask: what am I not seeing?</div>
        <div class="btns"><button class="btn" id="wp-again">New fleet</button></div>`;
      end.hidden = false; end.scrollIntoView({ behavior: "smooth", block: "nearest" });
      end.querySelector("#wp-again").onclick = newGame;
      const best = you >= wald - 1e-9;
      say(best ? "You armoured the empty spots. Wald would hire you." : `Look at the red dots. Planes hit there didn't make it back to be counted. ${pct(wald - you)} more of the fleet could have survived.`);
    }
    $("svg").addEventListener("click", e => { const g = e.target.closest("[data-z]"); if (g) toggle(g.dataset.z); });
    $("svg").addEventListener("keydown", e => { const g = e.target.closest("[data-z]"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); toggle(g.dataset.z); } });
    $("go").onclick = go;
    newGame();
  }
});
