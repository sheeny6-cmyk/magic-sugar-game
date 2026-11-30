/* 취발러 슈가를 키워줘 — audio.js
   오르골·피아노풍 3/4 왈츠 BGM과 귀여운 효과음 (Web Audio API)
   · 첫 사용자 터치에서 AudioContext를 깨우고 은은한 발레 왈츠를 자동 재생합니다.
   · 미니게임 노트가 왈츠 박자에 맞도록 nextBeat()/now()를 시간 기준으로 제공합니다. */
window.SugarAudio = (function () {
  'use strict';

  const AC = window.AudioContext || window.webkitAudioContext || null;
  const PERF = () => (window.performance && performance.now ? performance.now() : Date.now()) / 1000;

  const BPM = 100;
  const BEAT = 60 / BPM;          // 0.6s
  const BAR = BEAT * 3;           // 1.8s
  const NBARS = 16;

  let ctx = null;
  let master = null, musicBus = null, sfxBus = null;
  let musicOn = false, unlocked = false, muted = false;
  let timer = null, step = 0, nextTime = 0, musicStart = 0;
  let noiseBuf = null;

  const midi = m => 440 * Math.pow(2, (m - 69) / 12);

  /* ---------------- 기본 그래프 ---------------- */
  function ensure() {
    if (ctx || !AC) return ctx;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.9;
      let out = master;
      if (ctx.createDynamicsCompressor) {
        const comp = ctx.createDynamicsCompressor();
        try {
          comp.threshold.value = -16;
          comp.knee.value = 14;
          comp.ratio.value = 3.2;
          comp.attack.value = 0.004;
          comp.release.value = 0.25;
        } catch (e) { }
        master.connect(comp);
        out = comp;
      }
      out.connect(ctx.destination);

      musicBus = ctx.createGain();
      musicBus.gain.value = 0.0001;
      musicBus.connect(master);

      sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.8;
      sfxBus.connect(master);

      // 음악에만 얕은 잔향(오르골 홀)
      if (ctx.createDelay) {
        const dly = ctx.createDelay(1.2);
        dly.delayTime.value = 0.21;
        const fb = ctx.createGain();
        fb.gain.value = 0.24;
        const wet = ctx.createGain();
        wet.gain.value = 0.3;
        const dry = ctx.createGain();
        dry.gain.value = 0.86;
        musicBus.connect(dry); dry.connect(master);
        musicBus.connect(dly);
        dly.connect(fb); fb.connect(dly);
        dly.connect(wet); wet.connect(master);
      }
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  /* ---------------- 악기 ---------------- */
  function bell(t, note, vol, dur, bus) {
    if (!ctx) return;
    const f = midi(note);
    const out = bus || musicBus;
    if (!out) return;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0003, vol), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.08, dur));
    let node = g;
    if (ctx.createBiquadFilter) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 4600;
      g.connect(lp); node = lp;
    }
    node.connect(out);
    [[1, 1], [2, 0.3], [3.01, 0.1]].forEach(function (p) {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f * p[0];
      og.gain.value = p[1];
      o.connect(og); og.connect(g);
      o.start(t); o.stop(t + dur + 0.08);
    });
  }

  function piano(t, note, vol, dur, bus) {
    if (!ctx) return;
    const f = midi(note);
    const out = bus || musicBus;
    if (!out) return;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0003, vol), t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.1, dur));
    let node = g;
    if (ctx.createBiquadFilter) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2200;
      g.connect(lp); node = lp;
    }
    node.connect(out);
    const o1 = ctx.createOscillator(); o1.type = 'triangle'; o1.frequency.value = f;
    const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2.004;
    const g2 = ctx.createGain(); g2.gain.value = 0.2;
    o1.connect(g); o2.connect(g2); g2.connect(g);
    o1.start(t); o2.start(t);
    o1.stop(t + dur + 0.08); o2.stop(t + dur + 0.08);
  }

  function thud(t) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(190, t);
    o.frequency.exponentialRampToValueAtTime(96, t + 0.16);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g); g.connect(sfxBus);
    o.start(t); o.stop(t + 0.24);
  }

  function noise(t, dur, vol, freq) {
    if (!ctx) return;
    try {
      if (!noiseBuf) {
        const n = Math.floor(ctx.sampleRate * 0.6);
        noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = freq || 1500; bp.Q.value = 0.7;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(bp); bp.connect(g); g.connect(sfxBus);
      src.start(t); src.stop(t + dur + 0.05);
    } catch (e) { }
  }

  /* ---------------- 왈츠 (8마디 A + 8마디 B, 무한 반복) ---------------- */
  const CHORDS = {
    C: { root: 48, tones: [60, 64, 67] },
    Am: { root: 45, tones: [57, 60, 64] },
    F: { root: 41, tones: [53, 57, 60] },
    G: { root: 43, tones: [55, 59, 62] }
  };
  const PROG = ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G',
    'C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G'];
  const MEL_A = [
    [[0, 76], [1, 79], [2, 84]],
    [[0, 81], [1, 79], [2, 76]],
    [[0, 77], [1, 81], [2, 84]],
    [[0, 83], [1, 79], [2, 74]],
    [[0, 76], [1, 79], [2, 84]],
    [[0, 81], [1, 84], [2, 81]],
    [[0, 77], [1, 79], [2, 81]],
    [[0, 79], [1, 74], [2, 71]]
  ];
  const MEL_B = [
    [[0, 84], [1, 83], [2, 81]],
    [[0, 79], [1, 76], [2, 72]],
    [[0, 77], [1, 84], [2, 81]],
    [[0, 83], [1, 79], [2, 74]],
    [[0, 84], [1, 86], [2, 88]],
    [[0, 84], [1, 81], [2, 79]],
    [[0, 77], [1, 81], [2, 84]],
    [[0, 86], [1, 83], [2, 79]]
  ];

  function playBeat(i, t) {
    const bar = Math.floor(i / 3) % NBARS;
    const beat = i % 3;
    const ch = CHORDS[PROG[bar]];
    if (!ch) return;
    const mel = (bar < 8 ? MEL_A : MEL_B)[bar % 8];

    if (beat === 0) {
      piano(t, ch.root, 0.1, 1.5);
      piano(t, ch.root + 12, 0.028, 1.0);
    } else if (beat === 1) {
      bell(t, ch.tones[1], 0.042, 0.85);
      bell(t + BEAT * 0.5, ch.tones[2] + 12, 0.014, 0.5);
    } else {
      bell(t, ch.tones[2], 0.04, 0.95);
      bell(t, ch.tones[0] + 12, 0.017, 0.8);
    }

    const ev = mel[beat];
    if (ev) bell(t, ev[1], 0.066, 1.25);
  }

  function schedule() {
    if (!ctx || !musicOn) return;
    const ahead = ctx.currentTime + 0.7;
    let guard = 0;
    while (nextTime < ahead && guard++ < 64) {
      playBeat(step, nextTime);
      step++;
      nextTime += BEAT;
    }
  }

  /* ---------------- 공개 API ---------------- */
  function startMusic() {
    if (muted || !unlocked) return;
    if (!ensure()) return;
    if (musicOn) return;
    musicOn = true;
    step = 0;
    nextTime = ctx.currentTime + 0.14;
    musicStart = nextTime;
    try {
      musicBus.gain.cancelScheduledValues(ctx.currentTime);
      musicBus.gain.setValueAtTime(0.0001, ctx.currentTime);
      musicBus.gain.exponentialRampToValueAtTime(0.6, ctx.currentTime + 1.6);
    } catch (e) { }
    clearInterval(timer);
    timer = setInterval(schedule, 90);
    schedule();
  }

  function stopMusic() {
    musicOn = false;
    clearInterval(timer);
    timer = null;
    if (!ctx) return;
    try {
      musicBus.gain.cancelScheduledValues(ctx.currentTime);
      musicBus.gain.setValueAtTime(Math.max(0.0001, musicBus.gain.value), ctx.currentTime);
      musicBus.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
    } catch (e) { }
  }

  function unlock() {
    if (!ensure()) return Promise.resolve(false);
    unlocked = true;
    let p = Promise.resolve();
    try {
      if (ctx.state === 'suspended' && ctx.resume) p = ctx.resume().catch(function () { });
    } catch (e) { }
    return p.then(function () {
      if (!muted) startMusic();
      return true;
    });
  }

  function setMuted(m) {
    muted = !!m;
    if (muted) stopMusic();
    return muted;
  }

  function now() {
    if (ctx && ctx.state === 'running') return ctx.currentTime;
    return PERF();
  }

  function isRunning() {
    return !!(ctx && ctx.state === 'running');
  }

  function nextBeat() {
    if (!isRunning() || !musicOn) return now() + 0.3;
    const k = Math.ceil((ctx.currentTime - musicStart) / BEAT + 0.04);
    return musicStart + k * BEAT;
  }

  const SCALE = [72, 74, 76, 79, 81, 84, 86, 88];

  function sfx(name) {
    if (muted) return;
    if (!ensure()) return;
    const t = now() + 0.004;
    switch (name) {
      case 'tap':
        bell(t, 84, 0.04, 0.16, sfxBus);
        break;
      case 'pet':
        bell(t, 79, 0.03, 0.2, sfxBus);
        break;
      case 'note':
        bell(t, SCALE[(window.__rhCombo || 0) % SCALE.length], 0.06, 0.5, sfxBus);
        break;
      case 'perfect':
        bell(t, 88, 0.062, 0.45, sfxBus);
        bell(t + 0.035, 93, 0.045, 0.5, sfxBus);
        break;
      case 'good':
        bell(t, 84, 0.05, 0.32, sfxBus);
        break;
      case 'miss':
        thud(t);
        break;
      case 'count':
        bell(t, 84, 0.035, 0.2, sfxBus);
        break;
      case 'go':
        bell(t, 91, 0.055, 0.4, sfxBus);
        break;
      case 'eat':
        piano(t, 76, 0.055, 0.18, sfxBus);
        piano(t + 0.09, 81, 0.05, 0.22, sfxBus);
        break;
      case 'clear':
        [76, 79, 84, 88].forEach(function (n, i) { bell(t + i * 0.075, n, 0.05, 0.4, sfxBus); });
        break;
      case 'evo':
        [72, 76, 79, 84, 88, 91].forEach(function (n, i) { bell(t + i * 0.1, n, 0.052, 0.6, sfxBus); });
        break;
      case 'crown':
        [72, 76, 79, 84, 88, 91, 96].forEach(function (n, i) { bell(t + i * 0.11, n, 0.052, 0.75, sfxBus); });
        break;
      case 'wash':
        noise(t, 0.4, 0.03, 2200);
        bell(t + 0.05, 84, 0.045, 0.35, sfxBus);
        break;
      case 'clean':
        noise(t, 0.22, 0.024, 1200);
        bell(t + 0.04, 88, 0.035, 0.3, sfxBus);
        break;
      default:
        bell(t, 84, 0.03, 0.2, sfxBus);
    }
  }

  let hiddenPause = false;
  if (AC) {
    document.addEventListener('visibilitychange', function () {
      if (!ctx) return;
      if (document.hidden) {
        if (musicOn) { hiddenPause = true; musicOn = false; }
        clearInterval(timer);
        timer = null;
      } else if (unlocked && !muted) {
        try { if (ctx.state === 'suspended' && ctx.resume) ctx.resume(); } catch (e) { }
        if (hiddenPause) { hiddenPause = false; musicOn = false; startMusic(); }
      }
    });
  }

  return {
    unlock: unlock,
    setMuted: setMuted,
    isMuted: function () { return muted; },
    music: startMusic,
    stop: stopMusic,
    isMusicOn: function () { return musicOn; },
    isRunning: isRunning,
    now: now,
    nextBeat: nextBeat,
    beat: function () { return BEAT; },
    sfx: sfx
  };
})();
