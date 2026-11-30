/* 취발러 슈가를 키워줘 — game.js (원본 슈가 이미지 스프라이트 버전) */
(function () {
  'use strict';

  const ART = window.SugarArt;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ---------------- 의상 ---------------- */
  const OUTFITS = [
    { name: '라일락 튀튀', key: 'lilac', lv: 1 },
    { name: '민트 튀튀', key: 'mint', lv: 2 },
    { name: '로즈 스완', key: 'rose', lv: 3 },
    { name: '별빛 튀튀', key: 'star', lv: 4 },
    { name: '화이트 스완', key: 'white', lv: 5 }
  ];

  const DRINKS = [
    { id: 'aa', kind: 'aa', name: '아아', price: 20, hunger: 16, mood: 9, sore: -4,
      line: ['한 모금에 살아난다…', '얼음 많이는 필수야.', '이거 한 잔이면 다시 사람이 돼.'] },
    { id: 'latte', kind: 'latte', name: '라떼', price: 25, hunger: 20, mood: 11, sore: -3,
      line: ['라떼는 마음까지 데워 줘.', '우유 거품… 좋아.', '따뜻한 거 마시면 다리도 풀려.'] },
    { id: 'vanilla', kind: 'vanilla', name: '바닐라라떼', price: 32, hunger: 24, mood: 15, sore: 0,
      line: ['달다… 오늘은 이거다.', '당 충전 완료!', '발레 끝나고 이거 마시는 맛.'] }
  ];

  const SNACKS = [
    { id: 'tteok', kind: 'tteok', name: '떡볶이', price: 30, hunger: 34, mood: 16, sore: 5,
      line: ['떡볶이… 오늘은 순한맛으로.', '매워도 멈출 수가 없어.', '국물 한 입에 살아난다.'] },
    { id: 'eomuk', kind: 'eomuk', name: '어묵', price: 20, hunger: 24, mood: 11, sore: -2,
      line: ['국물이 몸에 배는 느낌.', '어묵 두 개는 기본이지.', '따끈한 국물 최고.'] },
    { id: 'twigim', kind: 'twigim', name: '튀김', price: 28, hunger: 30, mood: 19, sore: 7,
      line: ['튀김은… 인심이다.', '바삭한 소리에 세상이 평화로워.', '야식이 아니라 간식이야.'] }
  ];

  const LINES = {
    idle: [
      '오늘도 연습실에 왔다. 그게 어디야.',
      '바 잡고 5분… 그게 제일 어려워.',
      '발끝 아픈데 예쁘게 서야지.',
      '레오타드만 봐도 설레. 오늘은 그 얘기야.',
      '이번 주 세 번 나왔다. 칭찬해 줘.',
      '몸은 안 따라주는데 마음은 프리마.',
      '발레복 입으면 배가 나와 보이는 건 기분 탓이야.'
    ],
    hungry: [
      '배에서 뽕뽕 소리가 나.',
      '아아 한 잔만… 진짜 필요한 날이야.',
      '떡볶이 생각을 참고 있어. 칭찬해 줘.'
    ],
    sore: [
      '다리 뒤가 뻐근해. 어제 그랑 주떼 때문이야.',
      '계단 내려갈 때 다리가 후들후들.',
      '오늘은 스트레칭만 해도 잘한 거야.'
    ],
    tired: [
      '오늘은 몸이 안 따라줘. 잠깐 쉬자.',
      '안 하면 더 안 좋아서 오긴 왔어.'
    ],
    perfect: ['이 느낌! 바로 이거야!', '오늘 뭔가 된다?', '몸이 기억하고 있어!'],
    great: ['좋아, 거의 다 왔어.', '이 정도면 합격!'],
    miss: ['앗, 발끝이 미끄러졌어.', '괜찮아, 한 번 더.', '이런 날도 있지 뭐.'],
    clear: ['해냈다! 취발러의 승리!', '오늘 레슨 완료! 다리야 고생했다.', '이 맛에 학원비 내는 거지!'],
    rest: ['5분만 앉자… 진짜 5분만.', '다리 뻗고 숨 한 번.', '쉬는 것도 연습이야.'],
    feed: ['잘 먹었습니다…', '이제 힘 났어!', '고마워, 최고야.']
  };

  /* ---------------- 포즈 (동작별 실제 그림 + 살짝 움직임) ---------------- */
  const POSES = {
    bonjour: { name: '봉쥬르', sub: '인사', sprite: 'front', anim: 'bow', tile: 'none' },
    plie: { name: '플리에', sub: '무릎 굽히기', sprite: 'plie', anim: 'plie', tile: 'none' },
    tendu: { name: '탕뒤', sub: '발 뻗기', sprite: 'tendu', anim: 'tendu', tile: 'none' },
    arabesque: { name: '아라베스크', sub: '한 다리로', sprite: 'arabesque', anim: 'arabesque', tile: 'none' },
    portdebras: { name: '포르 드 브라', sub: '팔 우아하게', sprite: 'portdebras', anim: 'sway', tile: 'none' }
  };
  const POSE_KEYS = Object.keys(POSES);
  const SPRITES = ['front', 'plie', 'tendu', 'arabesque', 'portdebras'];   // front = 봉쥬르(기본 자세)

  /* ---------------- 상태 ---------------- */
  const KEY = 'sugatama.v1';
  const DEF = {
    v: 1, lv: 1, exp: 0, coins: 150,
    mood: 76, hunger: 64, sore: 22,
    outfit: 0, owned: [0], clears: 0,
    last: Date.now(), mute: false, plays: 0
  };
  function loadState() {
    let d = {};
    try { d = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { d = {}; }
    const s = Object.assign({}, DEF, d);
    s.owned = Array.isArray(s.owned) && s.owned.length ? s.owned : [0];
    s.outfit = clamp(s.outfit | 0, 0, 4);
    return s;
  }
  let S = loadState();
  function save() {
    S.last = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
  }
  function decay() {
    const now = Date.now();
    const mins = clamp((now - (S.last || now)) / 60000, 0, 60 * 10);
    if (mins < 0.2) return;
    S.hunger = clamp(S.hunger - mins * 0.85, 0, 100);
    S.sore = clamp(S.sore + mins * 0.45, 0, 100);
    S.mood = clamp(S.mood - mins * 0.18, 0, 100);
  }
  decay();
  const expNeed = lv => [0, 6, 12, 20, 30][clamp(lv, 1, 5)] || 999;

  /* ---------------- 캐릭터 스프라이트 ---------------- */
  const assetUrl = (sprite, outfitIdx) =>
    'assets/img/sugar_' + sprite + '_' + (OUTFITS[outfitIdx] || OUTFITS[0]).key + '.png';

  const actor = $('#actor');
  const shots = {};
  (function buildShots() {
    const boot = $('.shot', actor);
    SPRITES.forEach((sp, i) => {
      const el = i === 0 ? boot : document.createElement('img');
      el.className = 'shot' + (sp === 'front' ? ' on' : '');
      el.dataset.sprite = sp;
      el.alt = '슈가 ' + (POSES[POSE_KEYS.find(k => POSES[k].sprite === sp)] || { name: sp }).name;
      el.draggable = false;
      if (i > 0) actor.appendChild(el);
      shots[sp] = el;
    });
  })();
  const stage = $('#stage');
  const fxBox = $('#fx');
  const glowEl = $('#glow');
  const shadowEl = $('#softShadow');

  let curSprite = 'front';
  let curAnim = 'idle';
  let oneShotTimer = null;

  function ensureSrc(sprite, force) {
    const el = shots[sprite];
    if (!el) return;
    const url = assetUrl(sprite, S.outfit);
    if (force || (el.dataset.loaded !== url)) {
      el.src = url;
      el.dataset.loaded = url;
    }
  }
  function preloadOutfit(i) {
    SPRITES.forEach(sp => {
      const im = new Image();
      im.src = assetUrl(sp, i);
    });
  }

  function setView(sprite) {
    if (!shots[sprite]) return;
    ensureSrc(sprite);
    if (sprite === curSprite && shots[sprite].classList.contains('on')) return;
    shots[sprite].classList.add('on');
    Object.keys(shots).forEach(sp => { if (sp !== sprite) shots[sp].classList.remove('on'); });
    curSprite = sprite;
  }

  function setAnim(anim, once) {
    curAnim = anim;
    actor.className = 'actor anim-' + anim;
    clearTimeout(oneShotTimer);
    if (once) {
      oneShotTimer = setTimeout(() => {
        if (curAnim === anim) { setView('front'); setAnim('idle'); }
      }, once);
    }
  }

  function setPose(key) {
    const P = POSES[key] || POSES.bonjour;
    setView(P.sprite);
    setAnim(P.anim);
  }

  function refreshOutfitViews() {
    SPRITES.forEach(sp => ensureSrc(sp, true));
    preloadOutfit(S.outfit);
  }

  /* ---------------- 이펙트 (DOM 파티클) ---------------- */
  function stagePct(x, y) {
    return { left: x + '%', top: y + '%' };
  }
  function spawnEl(cls, x, y, dx, dy, life) {
    const d = document.createElement('div');
    d.className = cls;
    const p = stagePct(x, y);
    d.style.left = p.left; d.style.top = p.top;
    d.style.setProperty('--dx', (dx || 0).toFixed(1) + 'px');
    d.style.setProperty('--dy', (dy || -50).toFixed(1) + 'px');
    d.style.animationDuration = (life || 900) + 'ms';
    d.style.animationDelay = (Math.random() * 90).toFixed(0) + 'ms';
    fxBox.appendChild(d);
    setTimeout(() => d.remove(), (life || 900) + 260);
  }
  function sparkles(x, y, n, opt) {
    const o = opt || {};
    for (let i = 0; i < n; i++) {
      spawnEl(Math.random() < 0.34 ? 'spark star' : 'spark', x + rnd(-6, 6), y + rnd(-5, 5),
        rnd(-26, 26), rnd(-62, -26), rnd(900, 1400));
    }
  }
  function hearts(x, y, n) {
    for (let i = 0; i < n; i++) {
      spawnEl('heartp', x + rnd(-5, 5), y + rnd(-3, 3), rnd(-20, 20), rnd(-86, -50), rnd(1100, 1600));
    }
  }
  function burst(x, y, n) {
    sparkles(x, y, Math.max(4, n), {});
    hearts(x, y, Math.max(1, Math.round(n / 4)));
  }
  function flashGlow() {
    glowEl.classList.remove('on');
    void glowEl.offsetWidth;
    glowEl.classList.add('on');
  }

  /* ---------------- 효과 텍스트 ---------------- */
  function floatText(txt, xPct, yPct, cls, life) {
    const d = document.createElement('div');
    d.className = 'float-txt' + (cls ? ' ' + cls : '');
    d.textContent = txt;
    d.style.left = xPct + '%';
    d.style.top = yPct + '%';
    fxBox.appendChild(d);
    setTimeout(() => d.remove(), (life || 1200) + 60);
  }
  function heartFly() {
    const sr = stage.getBoundingClientRect();
    const hr = $('#hearts').getBoundingClientRect();
    const d = document.createElement('div');
    d.style.cssText = 'position:absolute;width:10px;height:9px;background:#ff8fc3;clip-path:polygon(20% 0,50% 25%,80% 0,100% 30%,50% 100%,0 30%);z-index:6;';
    d.style.left = (sr.width * 0.5 - 5) + 'px';
    d.style.top = (sr.height * 0.34) + 'px';
    fxBox.appendChild(d);
    const tx = hr.left - sr.left + 5;
    const ty = hr.top - sr.top;
    d.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${tx - sr.width * 0.5 + 5}px,${ty - sr.height * 0.34}px) scale(.7)`, opacity: .25 }
    ], { duration: 640, easing: 'cubic-bezier(.4,0,.6,1)' }).onfinish = () => d.remove();
    $('#hearts').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 320 });
  }

  let toastEl = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      stage.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }

  /* ---------------- 사운드 ---------------- */
  let actx = null;
  function tone(freq, dur, type, vol) {
    if (S.mute) return;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type || 'square';
      o.frequency.value = freq;
      g.gain.value = 0.0001;
      o.connect(g); g.connect(actx.destination);
      const t0 = actx.currentTime;
      g.gain.exponentialRampToValueAtTime(vol || 0.035, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) { }
  }
  function sfxPerfect() { tone(880, 0.09, 'square', 0.03); setTimeout(() => tone(1320, 0.12, 'square', 0.028), 70); }
  function sfxMiss() { tone(180, 0.16, 'triangle', 0.03); }
  function sfxTap() { tone(520, 0.05, 'square', 0.022); }
  function sfxClear() { [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => tone(f, 0.13, 'square', 0.03), i * 90)); }
  function sfxEat() { tone(400, 0.07, 'triangle', 0.03); setTimeout(() => tone(600, 0.08, 'triangle', 0.03), 80); }

  /* ---------------- 말풍선 ---------------- */
  const bubble = $('#bubble');
  const bubbleText = $('#bubbleText');
  const bubbleDots = $('#bubbleDots');
  let sayTimer = null;

  function setDots(n, total) {
    bubbleDots.innerHTML = '';
    for (let i = 0; i < (total || 5); i++) {
      const i2 = document.createElement('i');
      if (i < n) i2.className = 'on';
      bubbleDots.appendChild(i2);
    }
  }
  function showBubble(text, opts) {
    const o = opts || {};
    bubble.hidden = false;
    bubble.classList.toggle('say', !!o.say);
    bubbleText.textContent = text;
    if (o.dots != null) { setDots(o.dots, o.total || 5); bubbleDots.style.display = 'flex'; }
    else { bubbleDots.style.display = 'none'; }
    if (!o.sticky) {
      clearTimeout(sayTimer);
      sayTimer = setTimeout(() => { if (!lesson.on) hideBubble(); }, o.hold || 3200);
    }
  }
  function hideBubble() { bubble.hidden = true; }
  function say(text, o) { showBubble(text, o); }

  function sayRandom(kind) {
    if (lesson.on) return;
    const pool = kind || pick(['idle', 'idle', 'idle']);
    showBubble(pick(LINES[pool] || LINES.idle), { say: true, hold: 3600 });
  }

  /* ---------------- 진행/레벨 ---------------- */
  function updateHUD() {
    $('#lvNum').textContent = S.lv;
    const heartsBox = $('#hearts');
    const filled = Math.round(S.mood / 20);
    if (heartsBox.children.length !== 5) {
      heartsBox.innerHTML = '';
      for (let i = 0; i < 5; i++) {
        const s = document.createElement('span');
        s.className = 'hrt';
        heartsBox.appendChild(s);
      }
    }
    Array.from(heartsBox.children).forEach((el, i) => {
      el.classList.toggle('empty', i >= filled);
    });
    $$('.js-coin').forEach(el => el.textContent = S.coins);
    const hb = $('.js-hunger');
    if (hb) hb.style.width = Math.round(S.hunger) + '%';
    const sb = $('.js-sore');
    if (sb) sb.style.width = Math.round(S.sore) + '%';
  }

  function addExp(n) {
    S.exp += n;
    let leveled = false;
    while (S.lv < 5 && S.exp >= expNeed(S.lv)) {
      S.exp -= expNeed(S.lv);
      S.lv++;
      leveled = true;
      const unlocked = OUTFITS.findIndex(o => o.lv === S.lv);
      if (unlocked >= 0 && !S.owned.includes(unlocked)) S.owned.push(unlocked);
    }
    if (leveled) {
      const o = OUTFITS.find(o2 => o2.lv === S.lv);
      toast(`레벨 업! Lv.${S.lv} · ${o ? o.name + ' 해금' : ''}`);
      hearts(50, 34, 8);
      sparkles(50, 40, 22);
      flashGlow();
      setAnim('jump', 950);
      showBubble('레벨 업! 새 옷 입고 다시 시작!', { say: true, hold: 3800 });
      sfxClear();
      $('#bannerText').textContent = `Lv.${S.lv} 달성!`;
      $('#banner').classList.add('pop');
      setTimeout(() => $('#banner').classList.remove('pop'), 500);
      setTimeout(() => setBannerForTab(), 2200);
    }
  }

  /* ---------------- 레슨 ---------------- */
  const lesson = {
    on: false, done: false, step: 0, total: 5, seq: [],
    beatStart: 0, period: 1560, judged: true, locked: false,
    perfect: 0, great: 0, miss: 0, score: 0
  };

  function pickSeq() {
    const all = POSE_KEYS.slice();
    const out = [];
    while (out.length < 5) {
      let c = pick(all);
      if (out.length && out[out.length - 1] === c) c = pick(all);
      out.push(c);
    }
    return out;
  }

  function startLesson() {
    if (S.hunger < 12) {
      say('배가 고파서 발레가 안 돼… 뭐 좀 먹자.', { say: true, hold: 3400 });
      setMsg('배고파서 레슨이 안 돼요. 카페나 분식집부터!');
      return;
    }
    lesson.on = true;
    lesson.done = false;
    lesson.step = 0;
    lesson.seq = pickSeq();
    lesson.perfect = lesson.great = lesson.miss = 0;
    lesson.period = 1560;
    S.plays++;
    setBanner('발레 레슨 중!');
    setMsg('박자에 맞춰 크게 눌러 봐!');
    beginBeat();
    renderPanel();
  }

  function beginBeat() {
    lesson.judged = false;
    lesson.locked = false;
    lesson.beatStart = performance.now();
    const key = lesson.seq[lesson.step];
    setPose(key);
    showBubble(POSES[key].name, { dots: lesson.step + 1, total: 5 });
    $$('.pose').forEach((el, i) => {
      el.classList.toggle('now', i === lesson.step);
      el.classList.toggle('done', i < lesson.step);
    });
    updateProgress();
    sfxTap();
  }

  function updateProgress() {
    const bar = $('.lbar i');
    if (bar) bar.style.width = (lesson.step / lesson.total * 100) + '%';
    const cnt = $('.lcount');
    if (cnt) cnt.textContent = `${lesson.step} / ${lesson.total}`;
  }

  function tapLesson() {
    if (!lesson.on) { startLesson(); return; }
    if (lesson.locked) return;
    const p = (performance.now() - lesson.beatStart) / lesson.period;
    if (p <= 0.6) {
      const d = Math.abs(p - 0.60);
      if (d <= 0.085) return judge('perfect');
      if (d <= 0.19) return judge('great');
      floatText('조금만 더!', 50, 26, '');
      return;
    }
    const d = Math.abs(p - 0.60);
    if (d <= 0.085) return judge('perfect');
    if (d <= 0.19) return judge('great');
    return judge('miss');
  }

  function judge(kind) {
    if (lesson.judged) return;
    lesson.judged = true;
    lesson.locked = true;
    if (kind === 'perfect') {
      lesson.perfect++;
      floatText('PERFECT', 50, 20, 'big', 1400);
      burst(50, 30, 12);
      flashGlow();
      hearts(50, 34, 3);
      S.mood = clamp(S.mood + 2.4, 0, 100);
      S.sore = clamp(S.sore + 1.2, 0, 100);
      S.hunger = clamp(S.hunger - 1.4, 0, 100);
      sfxPerfect();
      heartFly();
      setMsg(pick(['완벽해! 이 느낌!', '좋아, 박자 딱 맞았어!', '몸이 기억하고 있어!']));
      say(pick(LINES.perfect), { say: true, hold: 1500 });
    } else if (kind === 'great') {
      lesson.great++;
      floatText('GREAT', 50, 21, '');
      sparkles(50, 34, 6);
      S.mood = clamp(S.mood + 1.2, 0, 100);
      S.sore = clamp(S.sore + 1.4, 0, 100);
      S.hunger = clamp(S.hunger - 1.4, 0, 100);
      sfxTap();
      setMsg(pick(['좋아, 거의 다 왔어.', '그 정도면 충분해!']));
    } else {
      lesson.miss++;
      floatText('앗!', 50, 24, '');
      S.sore = clamp(S.sore + 1.8, 0, 100);
      S.mood = clamp(S.mood - 2.2, 0, 100);
      sfxMiss();
      const bar = $('#msgbar');
      bar.classList.add('shake');
      setTimeout(() => bar.classList.remove('shake'), 340);
      setMsg(pick(['괜찮아, 다음 동작은 맞출 수 있어.', '발끝이 미끄러졌어. 다시!', '숨 고르고 다시 해 보자.']));
      say(pick(LINES.miss), { say: true, hold: 1400 });
    }
    updateHUD();

    setTimeout(() => {
      lesson.step++;
      if (lesson.step >= lesson.total) { finishLesson(); return; }
      beginBeat();
      renderPanel();
    }, 380);
  }

  function autoMiss() {
    if (!lesson.judged) judge('miss');
  }

  function finishLesson() {
    lesson.on = false;
    lesson.done = true;
    const perfect = lesson.perfect;
    const coin = 12 + perfect * 3;
    S.coins += coin;
    S.clears++;
    S.mood = clamp(S.mood + 6, 0, 100);
    addExp(3 + perfect);
    save();

    setBanner('레슨 클리어!');
    floatText('CLEAR!', 50, 22, 'big gold', 2000);
    burst(50, 34, 26);
    sparkles(50, 46, 16);
    hearts(50, 30, 7);
    flashGlow();
    sfxClear();
    setAnim('spin', 1150);
    setTimeout(() => { if (!lesson.on) setPose('portdebras'); }, 700);
    setTimeout(() => { if (!lesson.on) { setView('front'); setAnim('idle'); } }, 4200);
    showBubble(pick(LINES.clear), { say: true, hold: 4200 });
    setMsg(`클리어! PERFECT ${perfect} · 별사탕 +${coin}`);
    updateHUD();
    $$('.pose').forEach(el => el.classList.remove('now'));
    updateProgress();
    const bar = $('.lbar i');
    if (bar) bar.style.width = '100%';
    const cnt = $('.lcount');
    if (cnt) cnt.textContent = `${lesson.total} / ${lesson.total}`;
    setTimeout(() => {
      if (UI.tab === 'lesson') renderPanel();
      setBannerForTab();
    }, 400);
    renderPanel();
  }

  /* ---------------- 돌봄 ---------------- */
  let heldEl = null;
  function showHeld(kind) {
    if (!heldEl) {
      heldEl = document.createElement('img');
      heldEl.className = 'helditem';
      heldEl.alt = '';
      stage.appendChild(heldEl);
    }
    heldEl.src = ART.drawItem(kind).toDataURL();
    heldEl.style.display = 'block';
    clearTimeout(heldEl._t);
    heldEl._t = setTimeout(() => { heldEl.style.display = 'none'; }, 2400);
  }

  function feed(item) {
    if (S.coins < item.price) {
      toast('별사탕이 모자라… 레슨해서 모으자!');
      setMsg('별사탕이 부족해요. 레슨으로 모을 수 있어요!');
      return;
    }
    S.coins -= item.price;
    S.hunger = clamp(S.hunger + item.hunger, 0, 100);
    S.mood = clamp(S.mood + item.mood, 0, 100);
    S.sore = clamp(S.sore + item.sore, 0, 100);
    showHeld(item.kind);
    setAnim('eat', 560);
    sfxEat();
    hearts(50, 36, 5);
    sparkles(56, 34, 5);
    showBubble(pick(item.line), { say: true, hold: 3000 });
    setMsg(`${item.name} 냠냠! 배부르고 기분 좋아요`);
    updateHUD();
    renderPanel();
    save();
  }

  function rest() {
    if (S.sore < 8) { showBubble('지금은 그렇게 안 힘들어!', { say: true, hold: 2400 }); return; }
    S.sore = clamp(S.sore - 34, 0, 100);
    S.mood = clamp(S.mood + 5, 0, 100);
    S.hunger = clamp(S.hunger - 3, 0, 100);
    setAnim('rest', 520);
    setTimeout(() => { if (!lesson.on && curAnim === 'idle') setAnim('idle'); }, 540);
    for (let i = 0; i < 5; i++) {
      spawnEl('spark', 56 + rnd(-2, 2), 26 + rnd(-2, 2), rnd(6, 16), rnd(-40, -20), rnd(1000, 1600));
    }
    showBubble(pick(LINES.rest), { say: true, hold: 3000 });
    setMsg('5분만 쉬자… 다리가 한결 가벼워요');
    updateHUD();
    save();
  }

  function wear(i) {
    if (!S.owned.includes(i)) { toast(`Lv.${OUTFITS[i].lv}에 열려요!`); return; }
    S.outfit = i;
    refreshOutfitViews();
    setAnim('jump', 950);
    burst(50, 34, 10);
    hearts(50, 32, 3);
    showBubble(`${OUTFITS[i].name} 입었다! 어때?`, { say: true, hold: 3000 });
    setMsg(`${OUTFITS[i].name}로 갈아입었어요`);
    renderPanel();
    save();
  }

  /* ---------------- 배너 / 메시지 ---------------- */
  function setBanner(text) {
    const el = $('#bannerText');
    if (el.textContent !== text) el.textContent = text;
  }
  function setBannerForTab() {
    if (lesson.on) { setBanner('발레 레슨 중!'); return; }
    if (UI.tab === 'lesson') { setBanner('취발러 슈가를 키워줘'); return; }
    setBanner({ cafe: '카페에서 한 잔', snack: '분식집 냠냠', closet: '옷장 앞에서' }[UI.tab]);
  }
  function setMsg(text) { const el = $('#msgText'); if (el) el.textContent = text; }

  /* ---------------- 패널 ---------------- */
  const panel = $('#panel');

  const miniUrl = {};
  function mini(kind) {
    if (!miniUrl[kind]) miniUrl[kind] = ART.drawMini(kind).toDataURL();
    return miniUrl[kind];
  }
  function statStrip() {
    return `<div class="statstrip">
      <div class="stat hunger"><span class="ico" style="background-image:url(${mini('hunger')})"></span><div class="bar"><i class="js-hunger" style="width:${Math.round(S.hunger)}%"></i></div></div>
      <div class="stat sore"><span class="ico" style="background-image:url(${mini('sore')})"></span><div class="bar"><i class="js-sore" style="width:${Math.round(S.sore)}%"></i></div></div>
      <div class="coin"><span class="cn"></span><span class="js-coin">${S.coins}</span></div>
    </div>`;
  }

  function poseTiles() {
    const seq = lesson.on ? lesson.seq : ['bonjour', 'plie', 'tendu', 'arabesque', 'portdebras'];
    return `<div class="poses">` + seq.map((k, i) => {
      const isNow = lesson.on && i === lesson.step;
      const done = lesson.on && i < lesson.step;
      const P = POSES[k];
      return `<div class="pose${isNow ? ' now' : ''}${done ? ' done' : ''}" data-i="${i}">
        <img class="pimg" src="${assetUrl(P.sprite, S.outfit)}" alt="${P.name}" style="transform:${P.tile}">
        <span class="arrow">›</span>
      </div>`;
    }).join('') + `</div>`;
  }

  function renderLesson() {
    const label = lesson.on ? '동작!' : (S.clears ? '한 번 더 레슨' : '레슨 시작');
    const sub = lesson.on ? '박자에 맞춰 눌러 줘' : '다섯 동작을 차례로';
    panel.innerHTML = statStrip() +
      `<div class="lprog"><div class="lbar"><i style="width:${(lesson.on ? lesson.step : (lesson.done ? 5 : 0)) / 5 * 100}%"></i></div><div class="lcount">${lesson.on ? lesson.step : (lesson.done ? 5 : 0)} / 5</div></div>` +
      poseTiles() +
      `<button class="tapbtn${lesson.on ? ' go' : ''}" id="tapBtn" type="button">
        <span class="track"><em class="zone"></em><i class="marker" id="marker"></i></span>
        <span class="label">${label}</span>
        <span class="sub">${sub}</span>
      </button>`;
    $('#tapBtn').addEventListener('click', tapLesson);
    updateHUD();
  }

  function menuCards(list) {
    return `<div class="menu">` + list.map(it => {
      const can = S.coins >= it.price;
      return `<button class="mcard${can ? '' : ' no'}" data-food="${it.id}" type="button">
        <canvas data-item="${it.kind}" width="20" height="20"></canvas>
        <span class="nm">${it.name}</span>
        <span class="pr"><span class="cn"></span>${it.price}</span>
      </button>`;
    }).join('') + `</div>`;
  }

  function paintItemIcons() {
    $$('.mcard canvas', panel).forEach(c => {
      const src = ART.drawItem(c.dataset.item);
      const x = c.getContext('2d');
      x.clearRect(0, 0, 20, 20);
      x.drawImage(src, 0, 0);
    });
  }

  function renderCafe() {
    panel.innerHTML = statStrip() + menuCards(DRINKS) +
      `<div class="hintline">아침엔 아아, 오후엔 라떼. 발레 끝나고 마시면 더 좋아요.</div>`;
    paintItemIcons();
    $$('.mcard', panel).forEach(btn => {
      btn.addEventListener('click', () => {
        const it = DRINKS.find(d => d.id === btn.dataset.food);
        if (it) feed(it);
      });
    });
    updateHUD();
  }

  function renderSnack() {
    panel.innerHTML = statStrip() + menuCards(SNACKS) +
      `<div class="hintline">떡볶이는 힘이 되지만… 다음 날 다리가 조금 무거워요.</div>`;
    paintItemIcons();
    $$('.mcard', panel).forEach(btn => {
      btn.addEventListener('click', () => {
        const it = SNACKS.find(d => d.id === btn.dataset.food);
        if (it) feed(it);
      });
    });
    updateHUD();
  }

  function renderCloset() {
    panel.innerHTML = statStrip() + `<div class="wear">` + OUTFITS.map((o, i) => {
      const owned = S.owned.includes(i);
      return `<button class="wcard${S.outfit === i ? ' on' : ''}${owned ? '' : ' lock'}" data-wear="${i}" type="button">
        <img src="${assetUrl('front', i)}" alt="${o.name}">
        <span class="nm">${o.name}</span>
        ${owned ? '' : `<span class="lk">Lv.${o.lv}</span>`}
      </button>`;
    }).join('') + `</div>` +
      `<div class="hintline"><img class="hint-ico" src="assets/img/ribbon.png" alt="">레슨을 하면 레벨이 올라요. 새 옷은 레벨이 되면 열려요.</div>`;
    $$('.wcard', panel).forEach(btn => {
      btn.addEventListener('click', () => wear(+btn.dataset.wear));
    });
    updateHUD();
  }

  function renderPanel() {
    panel.classList.toggle('center', UI.tab !== 'lesson');
    if (UI.tab === 'lesson') renderLesson();
    else if (UI.tab === 'cafe') renderCafe();
    else if (UI.tab === 'snack') renderSnack();
    else renderCloset();
  }

  /* ---------------- 화면 상태 ---------------- */
  const UI = { tab: 'lesson' };

  function setTab(tab) {
    if (UI.tab === tab) return;
    if (lesson.on) {
      lesson.on = false;
      lesson.judged = true;
      setMsg('레슨은 여기까지! 다음에 다시 하자');
      toast('레슨을 잠시 접어 뒀어요');
      setPose('bonjour');
    }
    UI.tab = tab;
    $$('.tab').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    setBannerForTab();
    if (tab === 'closet') { setView('front'); setAnim('idle'); }
    else { setView('front'); setAnim('idle'); }
    renderPanel();
    setMsg({
      lesson: '조금만 더 힘내자!',
      cafe: '아아 한 잔, 라떼 한 잔',
      snack: '떡볶이, 어묵, 튀김 중에 뭐 먹을까?',
      closet: '오늘은 어떤 옷 입을까?'
    }[tab]);
    sayRandom(tab === 'cafe' ? 'idle' : null);
  }

  /* ---------------- 방 그리기 ---------------- */
  const cv = $('#scene');
  const ctx = cv.getContext('2d');
  let CW = 200, CH = 260;
  function resize() {
    const box = stage.getBoundingClientRect();
    const cssW = Math.max(120, Math.round(box.width));
    const cssH = Math.max(120, Math.round(box.height));
    CW = Math.max(120, Math.round(cssW / 2));
    CH = Math.max(120, Math.round(cssH / 2));
    cv.width = CW * 2; cv.height = CH * 2;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const room = ART.drawRoom(CW, CH);
    ctx.clearRect(0, 0, CW, CH);
    ctx.drawImage(room, 0, 0, CW, CH);
  }

  /* ---------------- 이벤트 ---------------- */
  $$('.tab').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
  $('#restBtn').addEventListener('click', rest);
  const sndBtn = $('#sndBtn');
  function paintSnd() {
    sndBtn.classList.toggle('off', !!S.mute);
    sndBtn.textContent = S.mute ? '♪̶' : '♪';
  }
  sndBtn.addEventListener('click', () => {
    S.mute = !S.mute;
    paintSnd();
    save();
    if (!S.mute) tone(880, 0.08, 'square', 0.03);
    toast(S.mute ? '소리를 껐어요' : '소리를 켰어요');
  });
  paintSnd();

  // 스와이프로 탭 이동
  let touchX = null;
  stage.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) < 50) return;
    const order = ['lesson', 'cafe', 'snack', 'closet'];
    const i = order.indexOf(UI.tab);
    const n = clamp(i + (dx < 0 ? 1 : -1), 0, 3);
    setTab(order[n]);
  }, { passive: true });

  // 키보드(데스크톱 확인용)
  window.addEventListener('keydown', e => {
    if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (UI.tab === 'lesson') tapLesson(); }
    if (e.key === '1') setTab('lesson');
    if (e.key === '2') setTab('cafe');
    if (e.key === '3') setTab('snack');
    if (e.key === '4') setTab('closet');
  });

  // 비트 진행 체크
  setInterval(() => {
    if (lesson.on && !lesson.judged) {
      const p = (performance.now() - lesson.beatStart) / lesson.period;
      if (p > 1.3) autoMiss();
    }
  }, 60);

  // 방치 감소
  setInterval(() => {
    if (document.hidden) return;
    S.hunger = clamp(S.hunger - 0.55, 0, 100);
    S.sore = clamp(S.sore + 0.32, 0, 100);
    S.mood = clamp(S.mood - 0.12, 0, 100);
    updateHUD();
    save();
    if (S.hunger < 18) sayRandom('hungry');
    else if (S.sore > 78) sayRandom('sore');
    else if (S.mood < 34) sayRandom('tired');
  }, 20000);

  // 마커 애니메이션
  function markerLoop() {
    const m = $('#marker');
    if (m && lesson.on) {
      const p = (performance.now() - lesson.beatStart) / lesson.period;
      m.style.left = clamp(p, 0, 1) * 100 + '%';
    }
    requestAnimationFrame(markerLoop);
  }

  // 가끔 혼자 발끝 들기/기지개
  setInterval(() => {
    if (document.hidden || lesson.on || UI.tab !== 'lesson') return;
    if (Math.random() < 0.45) {
      setView('front');
      setAnim('jump', 950);
      sparkles(50, 60, 4);
    }
  }, 11000);

  /* ---------------- 시작 ---------------- */
  function boot() {
    refreshOutfitViews();
    resize();
    window.addEventListener('resize', () => resize());
    if (window.visualViewport) window.visualViewport.addEventListener('resize', () => resize());
    updateHUD();
    renderPanel();
    setBannerForTab();
    setMsg(lesson.on ? '' : '조금만 더 힘내자!');
    setPose('bonjour');
    requestAnimationFrame(markerLoop);
    setTimeout(() => {
      if (S.plays === 0) {
        showBubble('어서 와! 나는 슈가야. 레슨 눌러 봐!', { say: true, hold: 5000 });
      } else {
        const h = new Date().getHours();
        const greet = h < 11 ? '좋은 아침! 오늘도 바 잡으러 왔어.' : h < 18 ? '왔어? 오늘 레슨 몇 개 할까?' : '저녁에도 연습실에 오다니, 대단해.';
        showBubble(greet, { say: true, hold: 4200 });
      }
    }, 900);
    save();
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      decay();
      updateHUD();
      renderPanel();
    }
  });

  boot();
})();
