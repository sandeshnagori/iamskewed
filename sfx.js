// Skewed Arcade sound chip: every sound is synthesised with WebAudio (no audio files, nothing copyrighted)
window.SFX = (() => {
  let ac = null, master = null, musicGain = null, noiseBuf = null;
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  let muted = store("skewed.muted") === "1", musicOn = store("skewed.music") === "1";
  function ctx() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : .55; master.connect(ac.destination);
      musicGain = ac.createGain(); musicGain.gain.value = .32; musicGain.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * .6, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  function tone({ f = 440, f2 = null, type = "square", dur = .1, vol = .12, delay = 0, out = null }) {
    const a = ctx(); if (!a || muted) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(out || master); o.start(t); o.stop(t + dur + .02);
  }
  function noise({ dur = .1, vol = .1, delay = 0, freq = 2000, q = 1, f2 = null, type = "bandpass" }) {
    const a = ctx(); if (!a || muted) return;
    const t = a.currentTime + delay, s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; fl.type = type; fl.frequency.setValueAtTime(freq, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + dur + .02);
  }
  const N = n => 440 * 2 ** ((n - 69) / 12);
  const seq = (notes, step, opt = {}) => notes.forEach((n, i) => n != null && tone({ f: N(n), dur: step * 1.4, delay: i * step, ...opt }));
  const S = {
    click: () => tone({ f: 740, dur: .035, vol: .07 }),
    hover: () => tone({ f: 1480, dur: .018, vol: .025, type: "triangle" }),
    blip: () => tone({ f: 560 + Math.random() * 140, dur: .025, vol: .025, type: "square" }),
    tick: () => noise({ dur: .03, vol: .08, freq: 3200, q: 4 }),
    coin: () => { tone({ f: 988, dur: .06, vol: .1 }); tone({ f: 1319, dur: .3, vol: .1, delay: .06 }); },
    flip: () => noise({ dur: .3, vol: .12, freq: 600, f2: 4000, q: 2 }),
    win: () => seq([72, 76, 79, 84], .07, { vol: .09 }),
    lose: () => tone({ f: 330, f2: 140, dur: .32, vol: .09, type: "sawtooth" }),
    bust: () => { seq([67, 63, 60, 55, 48], .1, { vol: .1, type: "sawtooth" }); noise({ dur: .6, vol: .15, freq: 400, f2: 80, q: .7, delay: .35 }); },
    jackpot: () => { seq([72, 76, 79, 84, 79, 84, 88, 91], .06, { vol: .08 }); seq([60, 64, 67, 72], .12, { vol: .06, type: "triangle" }); },
    thud: () => { tone({ f: 120, f2: 40, dur: .25, vol: .2, type: "sine" }); noise({ dur: .15, vol: .1, freq: 300, q: .5 }); },
    open: () => tone({ f: 180, f2: 420, dur: .35, vol: .06, type: "square" }),
    clank: () => { tone({ f: 220, dur: .08, vol: .1, type: "square" }); noise({ dur: .08, vol: .1, freq: 5000, q: 6 }); },
    whoosh: () => noise({ dur: .7, vol: .12, freq: 300, f2: 2500, q: 1.5 }),
    alarm: () => [0, .22, .44].forEach(d => tone({ f: 880, f2: 660, dur: .18, vol: .07, delay: d, type: "square" })),
    unlock: () => { seq([79, 84, 88], .08, { vol: .08 }); tone({ f: N(91), dur: .4, vol: .07, delay: .24, type: "triangle" }); },
    start: () => seq([60, 64, 67, 72, 76, 79, 84], .045, { vol: .07 }),
    spin: (n = 12) => { for (let i = 0; i < n; i++) noise({ dur: .02, vol: .07, freq: 3000, q: 5, delay: i * (.025 + i * .006) }); }
  };
  // music: an original 140 bpm chiptune loop (A minor), off by default
  const STEP = 60 / 140 / 2; // eighth notes
  const BASS = [45, 45, 57, 45, 45, 57, 45, 52, 41, 41, 53, 41, 41, 53, 41, 48, 48, 48, 60, 48, 48, 60, 48, 55, 43, 43, 55, 43, 43, 55, 47, 50];
  const LEAD = [69, null, 72, 76, 74, null, 72, 71, 69, null, 65, 69, 72, null, 71, 69, 67, null, 72, 76, 79, null, 76, 74, 71, null, 74, 79, 83, 81, 79, 76];
  let mTimer = null, mStep = 0, mNext = 0;
  function sched() {
    const a = ctx(); if (!a) return;
    while (mNext < a.currentTime + .25) {
      const i = mStep % 32, bar = Math.floor(mStep / 32) % 2;
      const t = mNext - a.currentTime;
      if (!muted) {
        tone({ f: N(BASS[i]), dur: STEP * .9, vol: .07, type: "triangle", delay: t, out: musicGain });
        if (bar === 1 && LEAD[i] != null) tone({ f: N(LEAD[i]), dur: STEP * .8, vol: .035, type: "square", delay: t, out: musicGain });
        if (i % 4 === 0) noise({ dur: .05, vol: .05, freq: 120, q: .8, type: "lowpass", delay: t });
        if (i % 4 === 2) noise({ dur: .03, vol: .025, freq: 7000, q: 3, delay: t });
      }
      mNext += STEP; mStep++;
    }
  }
  function music(on) {
    musicOn = on; store("skewed.music", on ? "1" : "0");
    if (on) { const a = ctx(); if (!a) return; if (!mTimer) { mNext = a.currentTime + .05; mTimer = setInterval(sched, 60); } }
    else { clearInterval(mTimer); mTimer = null; }
  }
  function mute(m) { muted = m; store("skewed.muted", m ? "1" : "0"); if (master) master.gain.value = m ? 0 : .55; }
  return {
    play: (n, ...a) => { try { S[n] && S[n](...a); } catch (e) {} },
    unlock: () => { ctx(); if (musicOn) music(true); },
    mute, music, get muted() { return muted; }, get musicOn() { return musicOn; }
  };
})();
