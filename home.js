// New home page (desktop: persona first + Skewed Times; phone: link-in-bio + scroll story) and site-wide search
(() => {
  const A = window.Arcade, CH = A.CH, B = window.BLOWUPS || { HALL: [], DAYS: [] }, P = window.PERSONA;
  const $ = id => document.getElementById(id);
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const CAT = { Risk: "#D34843", Probability: "#5B9BFF", Strategies: "#FF7A3D", Biases: "#FFD166", Stats: "#7BD389", Options: "#C08BFF", Markets: "#5BD6D6" };
  const CAUSEC = c => ({ Leverage: "#D34843", Concentration: "#D34843", Fraud: "#FFD166", "Hidden losses": "#FFD166", "Weak controls": "#FFD166", "Hidden risk": "#FFD166", "Tech failure": "#5B9BFF", "Gap risk": "#5B9BFF", "Selling volatility": "#C08BFF", "Fat tails": "#C08BFF", "Short squeeze": "#7BD389" }[c] || "#FF7A3D");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const now = new Date(), doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5), week = Math.floor(doy / 7);
  function today() {
    const m = now.getMonth() + 1, d = now.getDate(), k = (mm, dd) => (mm - 1) * 31 + dd, t = k(m, d);
    const exact = B.DAYS.filter(e => e[0] === m && e[1] === d);
    if (exact.length) return { label: "ON THIS DAY", e: exact[0] };
    const near = B.DAYS.map(e => ({ e, g: (k(e[0], e[1]) - t + 372) % 372 })).sort((a, b) => a.g - b.g)[0];
    return near ? { label: "COMING UP", e: near.e } : null;
  }
  const codeOfDay = () => CH.CODES[doy % CH.CODES.length];
  const blowOfWeek = () => B.HALL[week % B.HALL.length];
  const tomb = (h, sz) => `<a class="hm-tomb" href="#blowup-${h.id}" data-sfx="hover"><svg width="${sz}" height="${Math.round(sz * 1.1)}" viewBox="0 0 40 44" aria-hidden="true"><path d="M6 44V14Q6 2 20 2T34 14V44Z" fill="#23252c" stroke="${CAUSEC(h.causes[0])}" stroke-width="1.5"/><path d="M17 9h6M20 6v8" stroke="#6c6c75" stroke-width="1.6"/><text x="20" y="26" text-anchor="middle" font-family="Silkscreen,monospace" font-size="6" fill="#9A9AA3">RIP</text><text x="20" y="35" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="6.5" fill="#F2F0EA">${h.year}</text></svg><b>${esc(h.short)}</b><span>${esc(h.causes.slice(0, 2).join(" + "))}</span></a>`;

  function welcome() {
    const S = A.SAVE, plays = Object.values(S.plays || {}).reduce((a, b) => a + b, 0), read = Object.keys(S.read || {}).length;
    if (!plays && !read && !S.persona) return "";
    const bits = [`<span style="color:var(--yel)">WELCOME BACK ·</span>`];
    const lc = S.lastCode && CH.CODES.find(c => c.id === S.lastCode); if (lc) bits.push(`<a href="#code-${lc.id}">Continue: ${esc(lc.t)} →</a>`);
    const per = S.persona && P && P.P.find(p => p.id === S.persona); if (per) bits.push(`<a href="#persona">Your persona: ${esc(per.name)}</a>`);
    const best = Object.entries(S.best || {}).sort((a, b) => (S.plays[b[0]] || 0) - (S.plays[a[0]] || 0))[0];
    if (best) { const g = A.ARC.find(x => x.id === best[0]); if (g) bits.push(`<a href="#${g.id}">${esc(g.t)} best: ${g.best(best[1])}</a>`); }
    bits.push(`<span>${read} of ${CH.CODES.length} codes read</span>`);
    return bits.join("");
  }

  function render() {
    const t = today(), c = codeOfDay(), b = blowOfWeek(), w = welcome();
    // desktop
    if ($("hm-date")) $("hm-date").textContent = now.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).toUpperCase() + " · CHANGES EVERY DAY";
    if ($("hm-daily")) $("hm-daily").innerHTML =
      (t ? `<a class="dcard" href="${t.e[4] ? "#blowup-" + t.e[4] : "#history"}" data-sfx="hover"><span class="mono" style="color:var(--or)">${t.label} · ${t.e[1]} ${MON[t.e[0] - 1].toUpperCase()} ${t.e[2]}</span><b>${esc(t.e[3])}</b><i class="mono">Full market-history calendar →</i></a>` : "") +
      (c ? `<a class="dcard" href="#code-${c.id}" data-sfx="hover"><span class="mono" style="color:${CAT[c.cat]}">CHEAT CODE OF THE DAY · ${c.cat.toUpperCase()}</span><b>${esc(c.t)}</b><p>${esc(c.hook)}</p><i class="mono">2 min read →</i></a>` : "") +
      (b ? `<a class="dcard blow" href="#blowup-${b.id}" data-sfx="hover"><span class="mono" style="color:#e49b98">BLOW-UP OF THE WEEK · RIP ${b.year}</span><b>${esc(b.name)}</b><p>${esc(b.damage)}</p><i class="mono">Read the autopsy →</i></a>` : "");
    if ($("hm-tombs")) $("hm-tombs").innerHTML = ["harshad-mehta", "barings", "ltcm", "knight-capital", "volmageddon", "archegos"].map(id => B.HALL.find(h => h.id === id)).filter(Boolean).map(h => tomb(h, 78)).join("");
    ["hm-welcome", "ph-welcome"].forEach(id => { const el = $(id); if (el) { el.innerHTML = w; el.hidden = !w; } });
    const per = A.SAVE.persona && P && P.P.find(p => p.id === A.SAVE.persona);
    const pc = $("hm-pcard"); if (pc && per) { pc.style.setProperty("--pc", per.c); pc.querySelector("span.mono").textContent = "YOUR PERSONA"; pc.querySelector("b").textContent = per.name; pc.querySelector("i").textContent = (per.warn ? "Your answers look like " : "You trade like ") + per.who; }
    if (per) { if ($("hm-cta")) $("hm-cta").textContent = "Retake the quiz →"; if ($("ph-cta")) $("ph-cta").textContent = `You're ${per.name} · retake →`; }
    // phone
    if ($("ph-otd") && t) { $("ph-otd").innerHTML = `<span class="mono">${t.label} · ${t.e[1]} ${MON[t.e[0] - 1].toUpperCase()} ${t.e[2]}</span><span>${esc(t.e[3])}</span>`; }
    if ($("ph-tombs")) $("ph-tombs").innerHTML = ["ltcm", "harshad-mehta", "volmageddon"].map(id => B.HALL.find(h => h.id === id)).filter(Boolean).map(h => tomb(h, 62)).join("");
    document.querySelectorAll("#home-view .swan-slot").forEach(s => { if (!s.innerHTML) s.innerHTML = A.swan(s.dataset.cls || ""); });
  }

  // ---------- site-wide search ----------
  let IDX = null, sel = 0, hits = [];
  function index() {
    if (IDX) return IDX;
    const L = A.LAB || [], items = [];
    [["Find your persona", "Quiz · 10 questions · which famous trader you trade like", "#persona", "Page"], ["Hall of Blow-ups", "11 famous funds and traders that went to zero", "#blowups", "Page"], ["Market history calendar", "40 dates markets never forget", "#history", "Page"], ["Arcade", "All 10 games", "#play", "Page"], ["Lab", "Risk tools", "#test", "Page"], ["Cheat Codes", "All 100 explainers", "#codes", "Page"], ["About", "Who's behind @iamskewed", "#about", "Page"]]
      .forEach(([t, sub, href, kind]) => items.push({ t, sub, href, kind, text: t + " " + sub }));
    A.ARC.forEach(g => items.push({ t: g.t, sub: g.d || "Arcade game", href: "#" + g.id, kind: "Game", text: [g.t, g.d].join(" ") }));
    L.forEach(l => items.push({ t: l.t, sub: "Lab tool", href: "#" + l.id, kind: "Tool", text: l.t + " lab tool calculator" }));
    CH.CODES.forEach(c => items.push({ t: c.t, sub: c.hook, href: "#code-" + c.id, kind: c.cat, text: [c.t, c.tags, c.cat, c.hook, c.idea].join(" ") }));
    B.HALL.forEach(h => items.push({ t: h.name, sub: `Blow-up · ${h.year} · ${h.causes.join(", ")}`, href: "#blowup-" + h.id, kind: "Blow-up", text: [h.name, h.short, h.year, h.where, h.causes.join(" "), h.hook].join(" ") }));
    B.DAYS.forEach(e => items.push({ t: `${e[1]} ${MON[e[0] - 1]} ${e[2]}`, sub: e[3], href: e[4] ? "#blowup-" + e[4] : "#history", kind: "History", text: `${e[1]} ${MON[e[0] - 1]} ${e[2]} ${e[3]}` }));
    items.forEach(i => i.n = i.text.toLowerCase());
    return (IDX = items);
  }
  function search(q) {
    const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) return index().filter(i => i.kind === "Page");
    return index().map(i => { if (!words.every(w => i.n.includes(w))) return null; const tl = i.t.toLowerCase(); let s = 0; words.forEach(w => { if (tl.startsWith(w)) s += 6; else if (tl.includes(w)) s += 3; }); if (i.kind === "Page") s += 1; return { i, s }; }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 30).map(x => x.i);
  }
  function draw() {
    const box = $("srch-res"), q = $("srch-q").value; hits = search(q); sel = Math.min(sel, Math.max(0, hits.length - 1));
    box.innerHTML = hits.length ? hits.map((h, k) => `<a class="sr${k === sel ? " on" : ""}" href="${h.href}" role="option" aria-selected="${k === sel}"><span class="mono sr-k" style="--c:${CAT[h.kind] || (h.kind === "Blow-up" ? "#D34843" : h.kind === "Game" ? "#FF7A3D" : h.kind === "Tool" ? "#7BD389" : "#9A9AA3")}">${esc(h.kind)}</span><b>${esc(h.t)}</b><span>${esc(h.sub)}</span></a>`).join("")
      : `<p class="sr-none">Nothing for "<b>${esc(q)}</b>" yet. Try "kelly", "leverage", "1987" or "options".</p>`;
    if (!q) box.insertAdjacentHTML("afterbegin", `<p class="sr-hint mono">JUMP TO · or type to search ${index().length} items</p>`);
  }
  function openSearch() { const o = $("srch"); if (!o) return; o.hidden = false; document.body.classList.add("srch-open"); const q = $("srch-q"); q.value = ""; sel = 0; draw(); setTimeout(() => q.focus(), 20); A.sfx && A.sfx("open"); }
  function closeSearch() { const o = $("srch"); if (!o || o.hidden) return; o.hidden = true; document.body.classList.remove("srch-open"); }
  function searchUI() {
    const o = $("srch"); if (!o) return;
    $("srch-open").onclick = openSearch; if ($("srch-tab")) $("srch-tab").onclick = openSearch; $("srch-x").onclick = closeSearch;
    o.addEventListener("click", e => { if (e.target === o) closeSearch(); if (e.target.closest(".sr")) closeSearch(); });
    $("srch-q").addEventListener("input", () => { sel = 0; draw(); });
    $("srch-q").addEventListener("keydown", e => {
      if (e.key === "ArrowDown") { sel = Math.min(hits.length - 1, sel + 1); draw(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); }
      else if (e.key === "Enter" && hits[sel]) { location.hash = hits[sel].href.slice(1); closeSearch(); e.preventDefault(); }
      else if (e.key === "Escape") { closeSearch(); e.preventDefault(); }
      e.stopPropagation();
    });
    addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); o.hidden ? openSearch() : closeSearch(); }
      else if (e.key === "Escape") closeSearch();
    });
    addEventListener("hashchange", closeSearch);
  }

  window.HOME = { render, openSearch, closeSearch, search };
  searchUI(); render();
})();
