/* 취발러 슈가를 키워줘 — game.js
   원터치 다마고치 · 돌발 케어 · 성격 진화 버전
   (원본 슈가 캐릭터 스프라이트는 그대로 쓰고, 그 위에 표정/상태/이벤트만 얹습니다) */
(function () {
  'use strict';

  const ART = window.SugarArt;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const now = () => Date.now();

  /* ---------------- 의상 ---------------- */
  const OUTFITS = [
    { name: '라일락 튀튀', key: 'lilac', lv: 1 },
    { name: '민트 튀튀', key: 'mint', lv: 2 },
    { name: '로즈 스완', key: 'rose', lv: 3 },
    { name: '별빛 튀튀', key: 'star', lv: 4 },
    { name: '화이트 스완', key: 'white', lv: 5 }
  ];

  /* ---------------- 밥·간식 (카페 + 분식 통합) ---------------- */
  const FOODS = [
    { id: 'aa', kind: 'aa', group: 'drink', name: '아아', price: 20, hunger: 16, mood: 9, sore: -4,
      line: ['한 모금에 살아난다…', '얼음 많은 건 필수야.', '이거 한 잔이면 다시 사람이 돼.'] },
    { id: 'latte', kind: 'latte', group: 'drink', name: '라떼', price: 25, hunger: 20, mood: 11, sore: -3,
      line: ['라떼는 마음까지 데워 줘.', '우유 거품… 좋아.', '따뜻한 거 마시면 다리도 풀려.'] },
    { id: 'vanilla', kind: 'vanilla', group: 'drink', name: '바닐라', price: 32, hunger: 24, mood: 15, sore: 0,
      line: ['달다… 오늘은 이거다.', '당 충전 완료!', '발레 끝나고 이거 마시는 맛.'] },
    { id: 'tteok', kind: 'tteok', group: 'snack', name: '떡볶이', price: 30, hunger: 34, mood: 16, sore: 5,
      line: ['떡볶이… 오늘은 순한맛으로.', '매워도 멈출 수가 없어.', '국물 한 입에 살아난다.'] },
    { id: 'eomuk', kind: 'eomuk', group: 'snack', name: '어묵', price: 20, hunger: 24, mood: 11, sore: -2,
      line: ['국물이 몸에 배는 느낌.', '어묵 두 개는 기본이지.', '따끈한 국물 최고.'] },
    { id: 'twigim', kind: 'twigim', group: 'snack', name: '튀김', price: 28, hunger: 30, mood: 19, sore: 7,
      line: ['튀김은… 인심이다.', '바삭한 소리에 세상이 평화로워.', '야식이 아니라 간식이야.'] }
  ];

  /* ---------------- 대사 ---------------- */
  const LINES = {
    idle: [
      '오늘도 연습실에 왔다. 그게 어디야.',
      '바 잡고 5분… 그게 제일 어려워.',
      '발끝 아픈데 예쁘게 서야지.',
      '레오타드만 봐도 설레. 오늘은 그 얘기야.',
      '몸은 안 따라주는데 마음은 프리마.',
      '거울 속 내가 오늘 좀 괜찮지 않아?'
    ],
    hungry: ['배에서 뽕뽕 소리가 나.', '아아 한 잔만… 진짜 필요한 날이야.', '떡볶이 생각을 참고 있어. 칭찬해 줘.'],
    sore: ['다리 뒤가 뻐근해. 어제 그랑 주떼 때문이야.', '계단 내려갈 때 다리가 후들후들.', '오늘은 스트레칭만 해도 잘한 거야.'],
    tired: ['오늘은 몸이 안 따라줘. 잠깐 쉬자.', '안 하면 더 안 좋아서 오긴 왔어.'],
    sweaty: ['땀 때문에 눈이 따가워… 수건 있어?', '머리카락이 다 붙었어. 이대로는 못 봐 줘.', '땀 닦아 주면 진짜 살 것 같아.'],
    full: ['배불러서 플리에 하면 떡볶이 나올 거 같아…', '지금 아라베스크 하면 위가… 미안, 잠깐만.', '더 못 먹어. 진짜야.'],
    dirty: ['바닥에 뭐가 뒹굴어… 나 신경 쓰여.', '토슈즈를 왜 거기다 벗어 뒀지. 나인데.', '이 방 좀 치워 줄 수 있어…?'],

    practice_ok: ['발끝까지 힘 빼고… 이 정도면 봐줄 만해.', '오늘 몸이 말을 듣네.', '거울 속 내가 좀 예뻤다.', '이 동작, 학원에서도 칭찬받았어.', '숨은 참아. 표정은 웃어.'],
    practice_great: ['오늘은 피루엣까지 된다?', '이 느낌! 이거야!', '무대 위였으면 박수 나왔어.', '몸이 기억하고 있어!'],
    practice_flub: ['앗, 발 미끄러졌다.', '오늘은 다리가 내 말을 안 들어.', '미끄럼 방지… 양말이 문제야.', '이런 날도 있지 뭐.'],
    practice_bad_hungry: ['배에서 뽕뽕 소리 나. 이건 못 해.', '뭐 좀 먹고 다시 하자… 진짜로.'],
    practice_bad_full: ['배불러서 다리가 안 올라가…', '지금 플리에 하면 진짜 떡볶이 나올 것 같아.'],
    practice_bad_cramp: ['아야… 다리에 쥐 났어. 풀어 줘.', '다리가 꼬였어. 잠깐만…'],

    pet: ['으응… 거기, 머리 말고.', '손 따뜻하다.', '더… 아니, 이제 그만.', '간지러워! 하지 마… 한 번만 더.', '나 지금 집중하는 중인데… 좋긴 하네.'],
    petEnough: ['됐어, 이제 그만. 나 집중해야 돼.', '쓰다듬어 주는 건 좋은데… 좀 과해.', '손 치워. 아니, 조금만 있다가.'],
    sleepPet: ['으응… 5분만 더…', '지금이 몇 시야… 자는 중이야.', '자고 있는데… 손은 좋다…'],

    nap: ['조금만 눕자… 진짜 조금만.', '바닥이 이렇게 좋은 거였어.', '눈 감고 5분만… 약속해.'],
    wake: ['하암… 다리가 좀 가볍다?', '벌써 일어나? 이불이 나를 안 놔줘.', '일어났어… 커피… 커피…'],

    wipe: ['아, 살 것 같아. 수건 최고.', '땀 닦으니까 사람이 됐다.', '이게 바로 리셋이지.'],
    noWipe: ['지금은 안 땀났어. 깨끗해.', '수건은 아껴 둬. 나 아직 말라 있어.'],
    clean: ['어, 깨끗해졌다. 고마워.', '이제 발 디딜 곳이 생겼네.', '치워 주니까 연습실 같아.'],
    noClean: ['바닥 깨끗한데? 나 잘했지.', '치울 게 없어. 나 원래 깔끔해.'],
    soothe: ['다리 풀리니까 세상이 달라.', '으으… 이제 좀 낫다.', '이 스트레칭, 학원에서 배운 거야.'],
    bath: ['머리 감으니까 진짜 사람 됐어.', '향 좋지? 이게 슈가야.', '물 온도 완벽했어.'],
    bathNo: ['방금 씻었어. 아직 촉촉해.', '물 아껴야지. 조금 있다가.'],

    feed: ['잘 먹었습니다…', '이제 힘 났어!', '고마워, 최고야.'],
    feedFull: ['배불러… 이제 진짜 못 먹어.', '더 먹으면 레오타드가 안 잠겨.', '위가… 위가 말을 안 들어.'],
    cramp: ['아야… 종아리에 쥐 났어. 다리 좀 풀어 줘.', '다리가 꼬였어. 잠깐만…'],
    rest: ['5분만 앉자… 진짜 5분만.']
  };

  /* ---------------- 포즈 ---------------- */
  const POSES = {
    bonjour: { name: '봉쥬르', sub: '인사', sprite: 'front', anim: 'bow' },
    plie: { name: '플리에', sub: '무릎 굽히기', sprite: 'plie', anim: 'plie' },
    tendu: { name: '탕뒤', sub: '발 뻗기', sprite: 'tendu', anim: 'tendu' },
    arabesque: { name: '아라베스크', sub: '한 다리로', sprite: 'arabesque', anim: 'arabesque' },
    portdebras: { name: '포르 드 브라', sub: '팔 우아하게', sprite: 'portdebras', anim: 'sway' }
  };
  const POSE_KEYS = Object.keys(POSES);
  const SPRITES = ['front', 'plie', 'tendu', 'arabesque', 'portdebras'];

  /* ---------------- 진화 루트 ---------------- */
  const EVOS = {
    study: {
      emoji: '🌟', short: '수석', name: '도도한 수석 슈가', color: '255,214,128',
      desc: '매일 바를 잡은 손끝이 제일 예쁜 슈가. 칭찬은 짧게, 대신 오래.',
      hint: '연습을 제일 많이 시키면 열려요',
      hello: ['오늘도 1등이야. 봐줄래?', '수석 자리는 안 비워 줘.'],
      idle: ['오늘 연습량… 나도 알아. 대단해.', '거울아, 오늘도 예쁘지?', '쉬는 것도 연습이야. 근데 지금은 아니야.'],
      pet: ['응, 그 정도는 허락할게.', '칭찬은… 짧게.']
    },
    food: {
      emoji: '🍡', short: '떡볶이', name: '행복한 떡볶이 슈가', color: '255,168,140',
      desc: '간식 앞에서는 다리가 저절로 들리는 슈가. 행복은 국물에서 온다.',
      hint: '밥·간식을 제일 많이 주면 열려요',
      hello: ['떡볶이… 나 아직 좀 더 들어갈 수 있어.', '오늘 국물이 특히 예뻐.'],
      idle: ['떡볶이 두 그릇은 기본이지.', '간식 창고 좀 늘려 줄 수 있어?', '행복은 국물에서 와.'],
      pet: ['쓰다듬는 손이 떡볶이 냄새… 아니네.', '배는 부르고 마음은 부드럽고. 최고.']
    },
    love: {
      emoji: '💖', short: '애교', name: '사랑둥이 애교 슈가', color: '255,150,200',
      desc: '쓰다듬는 손길을 기억하는 슈가. 한 번 안아 주면 세 시간은 간다.',
      hint: '쓰다듬기·돌봄을 제일 많이 하면 열려요',
      hello: ['나 오늘 엄청 예뻐졌지? 그치?', '손… 한 번만 더.'],
      idle: ['안아 줘. 아니, 쓰다듬어 줘.', '오늘 나 예뻐? 진짜?', '네 손이 제일 좋아.'],
      pet: ['으응… 조금만 더.', '이게 사랑이구나.']
    },
    rest: {
      emoji: '🛌', short: '이불', name: '이불 밖은 위험해 슈가', color: '190,175,240',
      desc: '눕는 게 제일 편한 슈가. 이불 속은 안전하고, 바깥은 너무 밝다.',
      hint: "낮잠·휴식을 제일 많이 주면 열려요",
      hello: ['여기… 이불 있어? 나 눕게.', '일어나기 싫어… 5분만.'],
      idle: ['이불 밖은 위험해.', '오늘은 눕자. 진짜로.', '일어나기 싫어… 5분만.'],
      pet: ['으응… 이불 결이 좋아…', '손이 이불보다 따뜻하다.']
    }
  };
  const EVO_KEYS = ['study', 'food', 'love', 'rest'];

  /* ---------------- 상태 ---------------- */
  const KEY = 'sugatama.v1';
  const DEF = {
    v: 2, lv: 1, exp: 0, coins: 150,
    mood: 76, hunger: 64, sore: 22,
    outfit: 0, owned: [0], clears: 0,
    last: Date.now(), mute: false, plays: 0,
    sweat: 0, full: 0, prac: 0, gen: 1,
    traits: { study: 0, food: 0, love: 0, rest: 0 },
    grow: 0, evo: null, dex: [], dexAt: {}, lastTrait: 'love', naps: 0,
    bathAt: 0, fedAt: 0, born: Date.now()
  };
  function loadState() {
    let d = {};
    try { d = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { d = {}; }
    const s = Object.assign({}, DEF, d);
    s.traits = Object.assign({ study: 0, food: 0, love: 0, rest: 0 }, d.traits || {});
    s.owned = Array.isArray(s.owned) && s.owned.length ? s.owned : [0];
    s.dex = Array.isArray(s.dex) ? s.dex.filter(k => EVOS[k]) : [];
    s.dexAt = (d.dexAt && typeof d.dexAt === 'object') ? d.dexAt : {};
    s.evo = (typeof s.evo === 'string' && EVOS[s.evo]) ? s.evo : null;
    s.outfit = clamp(s.outfit | 0, 0, 4);
    s.grow = clamp(+s.grow || 0, 0, 100);
    s.sweat = clamp(+s.sweat || 0, 0, 100);
    s.full = clamp(+s.full | 0, 0, 3);
    s.gen = Math.max(1, +s.gen | 0 || 1);
    return s;
  }
  let S = loadState();
  function save() {
    S.last = now();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
  }
  function decay() {
    const t = now();
    const mins = clamp((t - (S.last || t)) / 60000, 0, 60 * 10);
    if (mins < 0.2) return;
    S.hunger = clamp(S.hunger - mins * 0.85, 0, 100);
    S.sore = clamp(S.sore + mins * 0.45, 0, 100);
    S.mood = clamp(S.mood - mins * 0.18, 0, 100);
    S.sweat = clamp(S.sweat - mins * 0.5, 0, 100);
    if (mins > 3) S.full = 0;
  }
  decay();
  const expNeed = lv => [0, 6, 12, 20, 30][clamp(lv, 1, 5)] || 999;
  const cond = () => clamp(
    S.mood * 0.45 + S.hunger * 0.3 + (100 - S.sore) * 0.25 - (S.sweat > 60 ? (S.sweat - 60) * 0.4 : 0),
    0, 100);

  /* ---------------- 캐릭터 스프라이트 ---------------- */
  const assetUrl = (sprite, outfitIdx) =>
    'assets/img/sugar_' + sprite + '_' + (OUTFITS[outfitIdx] || OUTFITS[0]).key + '.png';

  const actor = $('#actor');
  const stage = $('#stage');
  const fxBox = $('#fx');
  const glowEl = $('#glow');
  const badgesEl = $('#badges');
  const objsEl = $('#objs');
  const auraEl = $('#aura');
  const evoAccEl = $('#evoAcc');
  const sheetEl = $('#sheet');

  const shots = {};
  (function buildShots() {
    const boot = $('.shot', actor);
    SPRITES.forEach((sp, i) => {
      const el = i === 0 ? boot : document.createElement('img');
      el.className = 'shot' + (sp === 'front' ? ' on' : '');
      el.dataset.sprite = sp;
      el.alt = '슈가 ' + ((POSES[POSE_KEYS.find(k => POSES[k].sprite === sp)] || { name: sp }).name);
      el.draggable = false;
      if (i > 0) actor.appendChild(el);
      shots[sp] = el;
    });
  })();

  let curSprite = 'front';
  let curAnim = 'idle';
  let oneShotTimer = null;
  let lastPose = 'bonjour';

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
    SPRITES.forEach(sp => { const im = new Image(); im.src = assetUrl(sp, i); });
  }
  function setView(sprite) {
    if (!shots[sprite]) return;
    ensureSrc(sprite);
    if (sprite === curSprite && shots[sprite].classList.contains('on')) return;
    shots[sprite].classList.add('on');
    Object.keys(shots).forEach(sp => { if (sp !== sprite) shots[sp].classList.remove('on'); });
    curSprite = sprite;
  }
  function setAnim(anim, once, then) {
    curAnim = anim;
    Array.from(actor.classList).forEach(c => { if (c.indexOf('anim-') === 0) actor.classList.remove(c); });
    actor.classList.add('anim-' + anim);
    clearTimeout(oneShotTimer);
    if (once) {
      oneShotTimer = setTimeout(() => {
        if (curAnim !== anim) return;
        if (then) then(); else setAnim('idle');
      }, once);
    }
  }
  let lastPoseAt = 0;
  function setPose(key, opts) {
    const P = POSES[key] || POSES.bonjour;
    lastPose = POSES[key] ? key : 'bonjour';
    lastPoseAt = now();
    setView(P.sprite);
    if (opts && opts.anim) setAnim(opts.anim, opts.dur, opts.then);
    else setAnim(P.anim);
  }
  function refreshOutfitViews() {
    SPRITES.forEach(sp => ensureSrc(sp, true));
    preloadOutfit(S.outfit);
  }

  /* ---------------- 이펙트 ---------------- */
  function spawnEl(cls, x, y, dx, dy, life) {
    const d = document.createElement('div');
    d.className = cls;
    d.style.left = x + '%';
    d.style.top = y + '%';
    d.style.setProperty('--dx', (dx || 0).toFixed(1) + 'px');
    d.style.setProperty('--dy', (dy || -50).toFixed(1) + 'px');
    d.style.animationDuration = (life || 900) + 'ms';
    d.style.animationDelay = (Math.random() * 90).toFixed(0) + 'ms';
    fxBox.appendChild(d);
    setTimeout(() => d.remove(), (life || 900) + 300);
  }
  function sparkles(x, y, n) {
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
    sparkles(x, y, Math.max(4, n));
    hearts(x, y, Math.max(1, Math.round(n / 4)));
  }
  function flashGlow() {
    glowEl.classList.remove('on');
    void glowEl.offsetWidth;
    glowEl.classList.add('on');
  }
  function floatText(txt, xPct, yPct, cls, life) {
    const d = document.createElement('div');
    d.className = 'float-txt' + (cls ? ' ' + cls : '');
    d.textContent = txt;
    d.style.left = xPct + '%';
    d.style.top = yPct + '%';
    fxBox.appendChild(d);
    setTimeout(() => d.remove(), (life || 1200) + 80);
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
  function spawnZ() {
    const d = document.createElement('div');
    d.className = 'zzp';
    d.textContent = pick(['z', 'Z', 'z']);
    d.style.left = (40 + rnd(-4, 5)) + '%';
    d.style.top = (33 + rnd(-4, 5)) + '%';
    fxBox.appendChild(d);
    setTimeout(() => d.remove(), 2600);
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
    toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 1900);
  }
  function shakeBar() {
    const bar = $('#msgbar');
    bar.classList.add('shake');
    setTimeout(() => bar.classList.remove('shake'), 340);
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
  const sfxPerfect = () => { tone(880, 0.09, 'square', 0.03); setTimeout(() => tone(1320, 0.12, 'square', 0.028), 70); };
  const sfxMiss = () => tone(180, 0.16, 'triangle', 0.03);
  const sfxTap = () => tone(520, 0.05, 'square', 0.022);
  const sfxPet = () => tone(700, 0.06, 'sine', 0.02);
  const sfxClear = () => [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => tone(f, 0.13, 'square', 0.03), i * 90));
  const sfxEat = () => { tone(400, 0.07, 'triangle', 0.03); setTimeout(() => tone(600, 0.08, 'triangle', 0.03), 80); };
  const sfxEvo = () => [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'square', 0.03), i * 120));

  /* ---------------- 말풍선 ---------------- */
  const bubble = $('#bubble');
  const bubbleText = $('#bubbleText');
  const bubbleDots = $('#bubbleDots');
  let sayTimer = null;
  function showBubble(text, opts) {
    const o = opts || {};
    bubble.hidden = false;
    requestAnimationFrame(placeBadges);
    bubble.classList.toggle('say', !!o.say);
    bubbleText.textContent = text;
    bubbleDots.style.display = 'none';
    clearTimeout(sayTimer);
    if (!o.sticky) sayTimer = setTimeout(hideBubble, o.hold || 3200);
  }
  function hideBubble() { bubble.hidden = true; requestAnimationFrame(placeBadges); }
  const say = (t, o) => showBubble(t, o);

  /* ---------------- HUD ---------------- */
  const miniUrl = {};
  function mini(kind) {
    if (!miniUrl[kind]) miniUrl[kind] = ART.drawMini(kind).toDataURL();
    return miniUrl[kind];
  }
  function statStrip() {
    const evoEmo = S.evo ? EVOS[S.evo].emoji : '🥚';
    return `<div class="statstrip">
      <div class="stat hunger"><span class="ico" style="background-image:url(${mini('hunger')})"></span><div class="bar"><i class="js-hunger" style="width:${Math.round(S.hunger)}%"></i></div></div>
      <div class="stat sore"><span class="ico" style="background-image:url(${mini('sore')})"></span><div class="bar"><i class="js-sore" style="width:${Math.round(S.sore)}%"></i></div></div>
      <div class="stat grow${S.evo ? ' full' : ''}"><span class="ico emo" id="growIco">${evoEmo}</span><div class="bar"><i class="js-grow" style="width:${Math.round(S.grow)}%"></i></div></div>
      <div class="coin"><span class="cn"></span><span class="js-coin">${S.coins}</span></div>
    </div>`;
  }
  function ensureSummary() {
    const box = $('#summary');
    if (!box) return;
    if (!box.querySelector('.statstrip')) box.innerHTML = statStrip();
  }
  function updateHUD() {
    ensureSummary();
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
    Array.from(heartsBox.children).forEach((el, i) => el.classList.toggle('empty', i >= filled));

    $$('.js-coin').forEach(el => el.textContent = S.coins);
    const hb = $('.js-hunger'); if (hb) hb.style.width = Math.round(S.hunger) + '%';
    const sb = $('.js-sore'); if (sb) sb.style.width = Math.round(S.sore) + '%';
    const gb = $('.js-grow'); if (gb) gb.style.width = Math.round(S.grow) + '%';
    const gi = $('#growIco'); if (gi) gi.textContent = S.evo ? EVOS[S.evo].emoji : '🥚';
    const gs = $('.stat.grow'); if (gs) gs.classList.toggle('full', !!S.evo);

    const who = $('#whoSub');
    who.textContent = S.evo ? EVOS[S.evo].emoji + ' ' + EVOS[S.evo].short : '취발러';

    if (S.evo) {
      const c = EVOS[S.evo].color;
      auraEl.style.background = `radial-gradient(closest-side, rgba(${c},.5), rgba(${c},.26) 52%, rgba(${c},.06) 72%, rgba(${c},0) 84%)`;
      auraEl.classList.add('on');
      evoAccEl.hidden = false;
      evoAccEl.textContent = EVOS[S.evo].emoji;
    } else {
      auraEl.classList.remove('on');
      evoAccEl.hidden = true;
    }
    actor.classList.toggle('sweaty', S.sweat >= 55);
    updateBadges();
  }

  /* ---------------- 상태 뱃지 ---------------- */
  let badgeSig = '';
  function badgeList() {
    const b = [];
    if (sleeping) b.push(['😴', '자는 중', '']);
    if (crampOn()) b.push(['💫', '쥐 남', 'hot']);
    if (S.full >= 2) b.push(['🤢', '배부름', 'hot']);
    if (S.hunger <= 28) b.push(['🍽️', '배고픔', 'hot']);
    if (S.sweat >= 55) b.push(['💦', '땀 뻘뻘', '']);
    if (messes.length) b.push(['🧹', '어질러짐', '']);
    if (!b.length || b.length < 3) {
      if (cond() >= 82 && S.mood >= 80) b.push(['✨', '최고 컨디션', '']);
      else if (S.mood >= 62) b.push(['💕', '기분 좋음', '']);
      else if (S.mood < 35) b.push(['😢', '시무룩', '']);
    }
    return b.slice(0, 3);
  }
  function placeBadges() {
    if (!badgesEl) return;
    const s = stage.getBoundingClientRect();
    const a = actor.getBoundingClientRect();
    const b = bubble.hidden ? null : bubble.getBoundingClientRect();
    let top = a.top - s.top - 26;
    if (b && (b.bottom - s.top) > top - 2) top = Math.max(top, b.bottom - s.top + 4);
    top = clamp(top, 4, Math.max(4, s.height - 34));
    badgesEl.style.top = Math.round(top) + 'px';
  }
  function updateBadges() {
    const list = badgeList();
    const sig = list.map(x => x[0] + x[1] + x[2]).join('|');
    if (sig === badgeSig) return;
    badgeSig = sig;
    badgesEl.innerHTML = list.map(([e, t, c]) => `<span class="bdg ${c}"><em>${e}</em>${t}</span>`).join('');
    placeBadges();
  }

  /* ---------------- 성향 · 성장 · 진화 ---------------- */
  function touch() { lastAct = now(); }
  function addTrait(k, n) {
    S.traits[k] = (S.traits[k] || 0) + n;
    S.lastTrait = k;
  }
  function addGrow(n) {
    if (S.evo) return;
    const before = S.grow;
    S.grow = clamp(S.grow + n, 0, 100);
    if (before < 50 && S.grow >= 50) toast('성장 50% — 슈가가 자라고 있어요');
    if (before < 80 && S.grow >= 80) toast('성장 80%! 곧 진화해요');
    if (S.grow >= 100) checkEvoSoon();
  }
  let evoTimer = null;
  function checkEvoSoon() {
    if (evoTimer || S.evo || S.grow < 100) return;
    evoTimer = setTimeout(() => { evoTimer = null; evolve(); }, 760);
  }
  function traitBarsHtml() {
    const t = S.traits;
    const tot = EVO_KEYS.reduce((a, k) => a + (t[k] || 0), 0) || 1;
    return '<div class="traitbars">' + EVO_KEYS.map(k => {
      const p = Math.round((t[k] || 0) / tot * 100);
      return `<div class="tbar"><span class="te">${EVOS[k].emoji}</span><span class="tb"><i style="width:${p}%"></i></span><span class="tv">${p}%</span></div>`;
    }).join('') + '</div>';
  }
  function evolve() {
    if (S.evo) return;
    let best = 'love', bv = -1;
    EVO_KEYS.forEach(k => {
      const v = S.traits[k] || 0;
      if (v > bv) { bv = v; best = k; }
    });
    if ((S.traits[S.lastTrait] || 0) === bv) best = S.lastTrait;
    const E = EVOS[best];
    S.evo = best;
    S.grow = 100;
    if (!S.dex.includes(best)) S.dex.push(best);
    S.dexAt[best] = S.gen;
    save();

    updateHUD();
    renderPanel();
    setView('front');
    setAnim('spin', 1150, () => setPose('portdebras'));
    setTimeout(() => { if (!sleeping && now() - lastPoseAt > 3300) setPose('bonjour'); }, 3600);
    burst(50, 34, 26);
    hearts(50, 30, 9);
    sparkles(50, 44, 16);
    flashGlow();
    sfxEvo();
    setBanner(E.emoji + ' ' + E.short + ' 슈가로 진화!');
    $('#banner').classList.add('pop');
    setTimeout(() => $('#banner').classList.remove('pop'), 520);
    say(pick(E.hello), { say: true, hold: 5000 });
    setMsg(`${E.name} · 도감에 기록됐어요`);

    openSheet({
      emoji: E.emoji,
      title: E.name,
      sub: `${S.gen}세대 · 진화 완료`,
      body: `<p class="center">${E.desc}</p>` + traitBarsHtml() +
        `<p class="center" style="font-size:9.5px;color:#a481bb;margin:6px 0 0">📖 도감에 기록됐어요</p>`,
      btns: [
        { label: '계속 키우기', pri: true, fn: closeSheet },
        { label: '새 슈가 키우기', ghost: true, fn: () => { closeSheet(); askNewSugar(); } }
      ]
    });
  }

  /* ---------------- 시트(모달) ---------------- */
  function openSheet(o) {
    $('#sheetEmoji').textContent = o.emoji || '✨';
    $('#sheetTitle').textContent = o.title || '';
    $('#sheetSub').textContent = o.sub || '';
    $('#sheetBody').innerHTML = o.body || '';
    const box = $('#sheetBtns');
    box.innerHTML = '';
    (o.btns || [{ label: '확인', pri: true, fn: closeSheet }]).forEach(b => {
      const el = document.createElement('button');
      el.type = 'button';
      el.textContent = b.label;
      if (b.pri) el.className = 'pri';
      else if (b.ghost) el.className = 'ghost';
      el.addEventListener('click', () => { if (b.fn) b.fn(); else closeSheet(); });
      box.appendChild(el);
    });
    sheetEl.hidden = false;
  }
  function closeSheet() { sheetEl.hidden = true; }
  sheetEl.addEventListener('click', e => { if (e.target === sheetEl) closeSheet(); });

  function askNewSugar() {
    openSheet({
      emoji: '🥚',
      title: '새 슈가 키우기',
      sub: `지금 ${S.gen}세대 슈가와는 여기서 잠깐 안녕`,
      body: `<p><b>지켜지는 것</b><br>옷장 ${S.owned.length}벌 · 도감 ${S.dex.length}/4 · 별사탕 ${S.coins}</p>
             <p><b>새로 시작하는 것</b><br>레벨 · 성장 게이지 · 성향 점수 · 기분/배고픔/근육통</p>
             <p style="font-size:9.5px;color:#a481bb">키운 기록은 도감에 그대로 남아요.</p>`,
      btns: [
        { label: '새 슈가 시작', pri: true, fn: () => { closeSheet(); newSugar(); } },
        { label: '그만두기', ghost: true, fn: closeSheet }
      ]
    });
  }

  function newSugar() {
    const keep = {
      coins: S.coins, owned: S.owned.slice(), dex: S.dex.slice(), dexAt: Object.assign({}, S.dexAt),
      outfit: S.outfit, gen: (S.gen || 1) + 1, mute: S.mute, plays: S.plays
    };
    S = Object.assign({}, JSON.parse(JSON.stringify(DEF)), {
      coins: keep.coins, owned: keep.owned, dex: keep.dex, dexAt: keep.dexAt,
      outfit: keep.outfit, gen: keep.gen, mute: keep.mute, plays: keep.plays,
      last: now(), born: now()
    });
    messes.slice().forEach(m => m.el.remove());
    messes.length = 0;
    sleeping = false;
    crampT = 0;
    lastPose = 'bonjour';
    clearInterval(napTick);
    $('#restBtn').classList.remove('on');
    actor.classList.remove('sleeping');
    stage.classList.remove('asleep');
    save();
    paintSnd();
    refreshOutfitViews();
    updateHUD();
    renderPanel();
    setBannerForTab();
    setPose('bonjour');
    setMsg(`새 슈가 · ${S.gen}세대`);
    toast(`🥚 ${S.gen}세대 슈가가 왔어요!`);
    say('안녕! 나… 또 슈가야. 잘 부탁해.', { say: true, hold: 4200 });
  }

  /* ---------------- 레벨 ---------------- */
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
      hearts(50, 34, 6);
      sparkles(50, 40, 16);
      flashGlow();
      setAnim('jump', 950, () => setPose(lastPose));
      sfxClear();
      $('#bannerText').textContent = `Lv.${S.lv} 달성!`;
      $('#banner').classList.add('pop');
      setTimeout(() => $('#banner').classList.remove('pop'), 500);
      setTimeout(() => setBannerForTab(), 2200);
    }
  }

  /* ---------------- 돌발 오브젝트 ---------------- */
  let messSeq = 0;
  const messes = [];
  const MESS_ICON = { cup: 'aa', wrap: 'wrap', shoe: 'shoe' };
  const MESS_NAME = { cup: '빈 컵', wrap: '간식 봉지', shoe: '벗어둔 토슈즈' };
  function spawnMess(kind) {
    if (messes.length >= 3) return;
    const id = 'm' + (++messSeq);
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'obj';
    el.setAttribute('aria-label', MESS_NAME[kind] + ' 치우기');
    const src = ART.drawItem(MESS_ICON[kind] || 'wrap').toDataURL();
    el.innerHTML = `<img src="${src}" alt="">`;
    const x = 22 + Math.random() * 56;
    const y = 5 + Math.random() * 6;
    el.style.left = x + '%';
    el.style.bottom = y + '%';
    el.addEventListener('click', () => cleanOne(id));
    objsEl.appendChild(el);
    messes.push({ id: id, kind: kind, el: el, x: x, y: y });
    updateBadges();
  }
  function cleanOne(id) {
    const i = messes.findIndex(m => m.id === id);
    if (i < 0) return;
    const m = messes[i];
    if (sleeping) wakeUp(true);
    touch();
    messes.splice(i, 1);
    m.el.classList.add('gone');
    setTimeout(() => m.el.remove(), 280);
    sparkles(m.x, 100 - m.y - 6, 8);
    hearts(m.x, 100 - m.y - 8, 2);
    S.mood = clamp(S.mood + 3, 0, 100);
    addTrait('love', 1.2);
    addGrow(2);
    sfxTap();
    floatText('말끔!', m.x, Math.max(12, 100 - m.y - 14), '');
    if (!messes.length) say(pick(LINES.clean), { say: true, hold: 2400 });
    setMsg(MESS_NAME[m.kind] + ' 치웠어요. 기분 +3');
    updateHUD();
    renderCareHot();
    save();
  }
  function cleanRoom() {
    if (!messes.length) {
      say(pick(LINES.noClean), { say: true, hold: 2200 });
      setMsg('바닥이 이미 깨끗해요');
      return;
    }
    const n = messes.length;
    messes.slice().forEach(m => {
      m.el.classList.add('gone');
      setTimeout(() => m.el.remove(), 280);
      sparkles(m.x, 100 - m.y - 6, 6);
    });
    messes.length = 0;
    S.mood = clamp(S.mood + 2.4 * n, 0, 100);
    addTrait('love', 1.4 * n);
    addGrow(1.6 * n);
    sfxTap();
    say(pick(LINES.clean), { say: true, hold: 2600 });
    setMsg(`바닥 정리 완료! ${n}개 치웠어요`);
    updateHUD();
    renderCareHot();
    renderPanel();
    save();
  }

  /* ---------------- 쥐 남 ---------------- */
  let crampT = 0;
  const crampOn = () => !!crampT && (now() - crampT) < 45000;
  function triggerCramp() {
    crampT = now();
    sfxMiss();
    floatText('💫', 52, 52, '', 1200);
    say(pick(LINES.cramp), { say: true, hold: 3400 });
    setMsg('다리에 쥐가 났어요! 🧼 씻기 → 💆 달래주기');
    updateHUD();
    renderCareHot();
  }

  /* ---------------- 연습 (원터치) ---------------- */
  function pickPose() {
    const list = POSE_KEYS.filter(k => k !== lastPose);
    const k = pick(list);
    return k;
  }
  function practice() {
    touch();
    if (sleeping) { wakeUp(true); return; }
    if (S.hunger < 14) {
      sfxMiss(); shakeBar();
      say(pick(LINES.practice_bad_hungry), { say: true, hold: 3000 });
      setMsg('배가 너무 고파요. 🍚 밥·간식부터!');
      S.mood = clamp(S.mood - 1, 0, 100);
      updateHUD(); save();
      return;
    }
    const badFull = S.full >= 2 && Math.random() < 0.8;
    const badCramp = crampOn();
    const key = pickPose();
    setPose(key);

    let kind = 'ok';
    if (badFull || badCramp) kind = 'flub';
    else {
      const r = Math.random();
      kind = r < 0.14 ? 'great' : r < 0.78 ? 'ok' : 'flub';
    }

    if (kind === 'great') {
      S.coins += 6;
      S.mood = clamp(S.mood + 3.2, 0, 100);
      addExp(1); addTrait('study', 4); addGrow(4);
      floatText('대성공!', 50, 20, 'big gold', 1600);
      burst(50, 34, 18);
      hearts(50, 30, 3);
      flashGlow(); sfxPerfect(); heartFly();
      setAnim('spin', 1000, () => setPose(key));
      say(POSES[key].name + ' · ' + pick(LINES.practice_great), { say: true, hold: 2500 });
      setMsg('대성공! 별사탕 +6');
    } else if (kind === 'ok') {
      S.coins += 3;
      S.mood = clamp(S.mood + 1.8, 0, 100);
      addExp(1); addTrait('study', 3); addGrow(3);
      sparkles(50, 36, 8);
      hearts(50, 34, 2);
      sfxTap();
      say(POSES[key].name + ' · ' + pick(LINES.practice_ok), { say: true, hold: 2400 });
      setMsg('연습 완료! 별사탕 +3');
    } else {
      S.coins += 1;
      S.mood = clamp(S.mood - 1.2, 0, 100);
      addTrait('study', 2); addGrow(2);
      floatText('앗!', 50, 24, '', 1000);
      sfxMiss(); shakeBar();
      const pool = badFull ? LINES.practice_bad_full : badCramp ? LINES.practice_bad_cramp : LINES.practice_flub;
      say(pick(pool), { say: true, hold: 2800 });
      setMsg(badFull ? '배불러서 동작이 안 나와요. 💆 달래주기!'
        : badCramp ? '다리에 쥐가 났어요. 💆 달래주기!'
          : '삐끗! 다음엔 잘할 거예요');
    }

    S.sweat = clamp(S.sweat + (kind === 'great' ? 20 : kind === 'ok' ? 15 : 11), 0, 100);
    S.sore = clamp(S.sore + (kind === 'flub' ? 2.6 : 1.2), 0, 100);
    S.hunger = clamp(S.hunger - 1.6, 0, 100);
    S.prac++;

    if (!crampOn() && S.sore > 42 && Math.random() < 0.26) triggerCramp();
    if (kind !== 'flub' && Math.random() < 0.16) spawnMess('shoe');

    if (S.prac >= 5) finishSet();

    updateHUD();
    renderPanel();
    save();
  }
  function finishSet() {
    S.prac = 0;
    S.clears++;
    S.coins += 8;
    S.mood = clamp(S.mood + 4, 0, 100);
    addExp(3);
    addGrow(2);
    floatText('연습 완료!', 50, 18, 'big', 1800);
    burst(50, 34, 20);
    sparkles(50, 46, 12);
    hearts(50, 30, 5);
    flashGlow(); sfxClear();
    setAnim('spin', 1100, () => setPose('portdebras'));
    setTimeout(() => { if (!sleeping && now() - lastPoseAt > 3100) setPose('bonjour'); }, 3400);
    setBanner('오늘 연습 완료!');
    $('#banner').classList.add('pop');
    setTimeout(() => $('#banner').classList.remove('pop'), 500);
    toast('5동작 완료! 별사탕 +8');
    setMsg('오늘 연습 완료! 별사탕 +8');
    setTimeout(() => { if (!sleeping) setBannerForTab(); }, 2200);
    say(pick(['해냈다! 취발러의 승리!', '오늘 레슨 완료! 다리야 고생했다.', '이 맛에 학원비 내는 거지!']), { say: true, hold: 3600 });
  }

  /* ---------------- 먹이기 ---------------- */
  function showHeld(kind) {
    let heldEl = $('.helditem', stage);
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
    touch();
    if (sleeping) { wakeUp(true); }
    if (S.coins < item.price) {
      toast('별사탕이 모자라… 연습해서 모으자!');
      setMsg('별사탕이 부족해요. 🩰 연습으로 모을 수 있어요!');
      shakeBar();
      return;
    }
    if (S.full >= 3) {
      S.mood = clamp(S.mood - 1, 0, 100);
      say(pick(LINES.feedFull), { say: true, hold: 3000 });
      setMsg('배가 너무 불러요. 💆 달래주기로 소화!');
      sfxMiss();
      updateHUD(); save();
      return;
    }
    const wasHungry = S.hunger < 55;
    S.coins -= item.price;
    S.hunger = clamp(S.hunger + item.hunger, 0, 100);
    S.mood = clamp(S.mood + item.mood, 0, 100);
    S.sore = clamp(S.sore + item.sore, 0, 100);
    if (!wasHungry) S.full = clamp(S.full + 1, 0, 3);
    S.fedAt = now();
    addTrait('food', 3);
    addGrow(3);

    showHeld(item.kind);
    setAnim('eat', 560, () => setPose('bonjour'));
    hearts(50, 36, 4);
    sparkles(56, 34, 4);
    sfxEat();
    spawnMess(item.group === 'drink' ? 'cup' : 'wrap');
    say(S.full >= 2 ? pick(LINES.full) : pick(item.line), { say: true, hold: 3000 });
    setMsg(S.full >= 2 ? '배불러요… 💆 달래주기로 소화시키세요' : `${item.name} 냠냠! 기분 좋아요`);
    updateHUD();
    renderPanel();
    save();
  }

  /* ---------------- 돌봄 ---------------- */
  function wipeSweat() {
    touch();
    if (sleeping) wakeUp(true);
    if (S.sweat < 10) {
      S.mood = clamp(S.mood + 0.8, 0, 100);
      say(pick(LINES.noWipe), { say: true, hold: 2000 });
      setMsg('지금은 땀이 안 나요');
      updateHUD(); save();
      return;
    }
    S.sweat = 0;
    S.mood = clamp(S.mood + 3, 0, 100);
    addTrait('love', 2);
    addGrow(2);
    sparkles(50, 38, 10);
    hearts(50, 34, 2);
    floatText('상쾌!', 50, 24, '');
    sfxPet();
    say(pick(LINES.wipe), { say: true, hold: 2600 });
    setMsg('땀 닦아 줬어요. 상쾌!');
    updateHUD(); renderPanel(); save();
  }
  function soothe() {
    touch();
    if (sleeping) wakeUp(true);
    const hadCramp = crampOn();
    const hadFull = S.full > 0;
    if (!hadCramp && S.sore < 12 && !hadFull) {
      S.mood = clamp(S.mood + 1, 0, 100);
      say('지금은 다리가 멀쩡해. 안 아파.', { say: true, hold: 2200 });
      setMsg('지금은 달래 줄 게 없어요');
      updateHUD(); save();
      return;
    }
    crampT = 0;
    S.full = 0;
    S.sore = clamp(S.sore - (hadCramp ? 24 : 16), 0, 100);
    S.mood = clamp(S.mood + 3, 0, 100);
    addTrait('love', 2);
    addGrow(2);
    sparkles(50, 50, 9);
    floatText(hadCramp ? '쥐 해결!' : '시원~', 50, 46, '');
    sfxTap();
    setAnim('rest', 620, () => setPose(lastPose));
    say(pick(LINES.soothe), { say: true, hold: 2600 });
    setMsg(hadCramp ? '쥐가 풀렸어요!' : '스트레칭 완료. 다리가 가벼워요');
    updateHUD(); renderPanel(); save();
  }
  function bath() {
    touch();
    if (sleeping) wakeUp(true);
    if (now() - (S.bathAt || 0) < 45000) {
      say(pick(LINES.bathNo), { say: true, hold: 2200 });
      setMsg('방금 씻었어요. 아직 촉촉!');
      return;
    }
    S.bathAt = now();
    S.sweat = 0;
    S.sore = clamp(S.sore - 10, 0, 100);
    S.mood = clamp(S.mood + 6, 0, 100);
    addTrait('love', 3);
    addGrow(3);
    for (let i = 0; i < 14; i++) {
      spawnEl('spark', 50 + rnd(-10, 10), 40 + rnd(-8, 8), rnd(-24, 24), rnd(-70, -34), rnd(1000, 1500));
    }
    hearts(50, 34, 3);
    flashGlow();
    sfxClear();
    setAnim('jump', 950, () => setPose(lastPose));
    say(pick(LINES.bath), { say: true, hold: 3000 });
    setMsg('목욕 완료! 아주 상쾌해요');
    updateHUD(); renderPanel(); save();
  }

  /* ---------------- 낮잠 ---------------- */
  let sleeping = false;
  let napTick = null;
  let napStart = 0;
  function startNap(auto) {
    if (sleeping) return;
    sleeping = true;
    napStart = now();
    actor.classList.add('sleeping');
    stage.classList.add('asleep');
    $('#restBtn').classList.add('on');
    setAnim('rest', 700, () => setAnim('idle'));
    S.sore = clamp(S.sore - 12, 0, 100);
    say(auto ? '심심해… 이불 속이 낫겠다.' : pick(LINES.nap), { say: true, hold: 3200 });
    setMsg('Zz… 자는 중이에요. 다시 누르면 깨워요');
    clearInterval(napTick);
    napTick = setInterval(() => {
      if (!sleeping) return;
      S.sore = clamp(S.sore - 3, 0, 100);
      S.mood = clamp(S.mood + 0.5, 0, 100);
      addTrait('rest', 0.9);
      addGrow(0.7);
      updateHUD();
      save();
    }, 6000);
    updateHUD();
    renderPanel();
    save();
  }
  function wakeUp(byUser) {
    if (!sleeping) return;
    sleeping = false;
    clearInterval(napTick);
    napTick = null;
    actor.classList.remove('sleeping');
    stage.classList.remove('asleep');
    $('#restBtn').classList.remove('on');
    const secs = (now() - napStart) / 1000;
    S.naps++;
    S.mood = clamp(S.mood + (secs > 20 ? 4 : 2), 0, 100);
    addTrait('rest', 2);
    addGrow(1.2);
    setPose('bonjour');
    hearts(50, 34, 2);
    sparkles(50, 40, 6);
    say(pick(LINES.wake), { say: true, hold: 2800 });
    setMsg(byUser ? '일어났어요. 다리가 좀 가벼워요' : '낮잠에서 깼어요');
    updateHUD();
    renderPanel();
    save();
  }
  function toggleNap() {
    touch();
    if (sleeping) wakeUp(true);
    else startNap(false);
  }

  /* ---------------- 쓰다듬기 ---------------- */
  let petStreak = 0;
  let petTimer = null;
  function petLine() {
    if (sleeping) return pick(LINES.sleepPet);
    if (crampOn()) return pick(['아야… 다리 쥐 났어. 손보다 다리가 먼저야.', '지금은… 다리부터.']);
    if (S.full >= 2) return pick(['배불러서 쓰다듬어도… 으응, 좋다.', '배는 부른데 손은 좋네.']);
    if (S.sweat >= 60) return pick(['땀 범벅인데… 손에 묻지 않았어?', '지금은 수건이 더 급해.']);
    if (S.hunger < 25) return pick(['배고파… 쓰다듬으면 더 고파.']);
    if (S.mood < 35) return pick(['오늘은 좀 그래… 그래도 손은 좋다.']);
    if (S.evo) return pick(EVOS[S.evo].pet);
    return pick(LINES.pet);
  }
  function pet() {
    touch();
    sfxPet();
    if (sleeping) {
      hearts(46, 26, 2);
      say(pick(LINES.sleepPet), { say: true, hold: 2400 });
      S.mood = clamp(S.mood + 0.4, 0, 100);
      updateHUD(); save();
      return;
    }
    petStreak++;
    clearTimeout(petTimer);
    petTimer = setTimeout(() => { petStreak = 0; }, 2200);

    if (petStreak >= 7) {
      S.mood = clamp(S.mood - 1.4, 0, 100);
      say(pick(LINES.petEnough), { say: true, hold: 2400 });
      setMsg('슈가가 이제 그만 하래요');
      updateHUD(); save();
      return;
    }
    hearts(50 + rnd(-4, 4), 44 + rnd(-4, 4), petStreak >= 3 ? 4 : 2);
    sparkles(50, 40, 2);
    setAnim('jump', 700, () => setPose(lastPose));
    S.mood = clamp(S.mood + 1.6, 0, 100);
    addTrait('love', 1.2);
    addGrow(petStreak <= 3 ? 1.2 : 0.4);
    say(petLine(), { say: true, hold: 2200 });
    if (petStreak >= 4) setMsg('쓰다듬기 좋아해요 💕');
    updateHUD(); updateBadges(); save();
  }

  /* ---------------- 배너 / 메시지 ---------------- */
  function setBanner(text) {
    const el = $('#bannerText');
    if (el.textContent !== text) el.textContent = text;
  }
  function setBannerForTab() {
    setBanner({
      feed: '뭐 먹을까?',
      lesson: '취발러 슈가를 키워줘',
      care: '씻고 치우고',
      closet: '옷장 & 도감'
    }[UI.tab] || '취발러 슈가를 키워줘');
  }
  function setMsg(text) { const el = $('#msgText'); if (el) el.textContent = text; }

  /* ---------------- 패널 ---------------- */
  const panel = $('#panel');
  const UI = { tab: 'lesson', seg: 'closet' };

  function renderLesson() {
    const P = POSES[lastPose] || POSES.bonjour;
    let dots = '';
    for (let i = 0; i < 5; i++) dots += `<i class="${i < S.prac ? 'on' : ''}"></i>`;
    const hint = crampOn() ? '지금은 다리에 쥐가 났어요' :
      S.full >= 2 ? '배불러서 동작이 잘 안 나와요' :
        S.hunger < 14 ? '배고파서 연습이 안 돼요' : '누르면 바로 동작!';
    panel.innerHTML =
      `<div class="pracrow">
        <div class="pnow">
          <img src="${assetUrl(P.sprite, S.outfit)}" alt="${P.name}">
          <span>${P.name}<br><em style="font-style:normal;font-size:8.5px;color:#a0708c">${hint}</em></span>
        </div>
        <div class="pdots">${dots}</div>
      </div>
      <button class="bigbtn" id="pracBtn" type="button">
        <span class="bl"><span class="be">🩰</span>연습하기</span>
        <em>${S.prac}/5 · 누르면 바로 동작</em>
      </button>`;
    $('#pracBtn').addEventListener('click', practice);
    updateHUD();
  }

  function renderFeed() {
    panel.innerHTML = `<div class="menu">` + FOODS.map(it => {
      const can = S.coins >= it.price;
      return `<button class="mcard${can ? '' : ' no'}" data-food="${it.id}" type="button">
        <canvas data-item="${it.kind}" width="20" height="20"></canvas>
        <span class="nm">${it.name}</span>
        <span class="pr"><span class="cn"></span>${it.price}</span>
      </button>`;
    }).join('') + `</div>`;
    $$('.mcard canvas', panel).forEach(c => {
      const src = ART.drawItem(c.dataset.item);
      const x = c.getContext('2d');
      x.clearRect(0, 0, 20, 20);
      x.drawImage(src, 0, 0);
    });
    $$('.mcard', panel).forEach(btn => {
      btn.addEventListener('click', () => {
        const it = FOODS.find(d => d.id === btn.dataset.food);
        if (it) feed(it);
      });
    });
    updateHUD();
  }

  function renderCare() {
    const care = [
      { id: 'wipe', e: '💧', n: '땀 닦기', s: S.sweat >= 10 ? '수건으로' : '깨끗해요', hot: S.sweat >= 55 },
      { id: 'clean', e: '🧹', n: '바닥 치우기', s: messes.length ? messes.length + '개 남음' : '깨끗해요', hot: messes.length > 0 },
      { id: 'soothe', e: '💆', n: '달래주기', s: crampOn() ? '쥐 났어요!' : '스트레칭', hot: crampOn() || S.full >= 2 },
      { id: 'bath', e: '🧼', n: '목욕', s: now() - (S.bathAt || 0) < 45000 ? '방금 씻음' : '상쾌하게', hot: false }
    ];
    panel.innerHTML = `<div class="menu care">` + care.map(c =>
      `<button class="ccard${c.hot ? ' hot' : ''}" data-care="${c.id}" type="button">
        <span class="ce">${c.e}</span><span class="cn2">${c.n}</span><span class="cs">${c.s}</span>
      </button>`).join('') + `</div>`;
    $$('.ccard', panel).forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.care;
        if (id === 'wipe') wipeSweat();
        else if (id === 'clean') cleanRoom();
        else if (id === 'soothe') soothe();
        else if (id === 'bath') bath();
        renderCareHot();
      });
    });
    updateHUD();
  }
  function renderCareHot() {
    if (UI.tab !== 'care') return;
    const care = [
      { id: 'wipe', e: '💧', n: '땀 닦기', s: S.sweat >= 10 ? '수건으로' : '깨끗해요', hot: S.sweat >= 55 },
      { id: 'clean', e: '🧹', n: '바닥 치우기', s: messes.length ? messes.length + '개 남음' : '깨끗해요', hot: messes.length > 0 },
      { id: 'soothe', e: '💆', n: '달래주기', s: crampOn() ? '쥐 났어요!' : '스트레칭', hot: crampOn() || S.full >= 2 },
      { id: 'bath', e: '🧼', n: '목욕', s: now() - (S.bathAt || 0) < 45000 ? '방금 씻음' : '상쾌하게', hot: false }
    ];
    $$('.ccard', panel).forEach(btn => {
      const c = care.find(x => x.id === btn.dataset.care);
      if (!c) return;
      btn.classList.toggle('hot', c.hot);
      const s = $('.cs', btn);
      if (s) s.textContent = c.s;
    });
  }

  function renderCloset() {
    const seg = `<div class="seg">
      <button data-seg="closet" class="${UI.seg === 'closet' ? 'on' : ''}" type="button">🎀 옷장 ${S.owned.length}/5</button>
      <button data-seg="dex" class="${UI.seg === 'dex' ? 'on' : ''}" type="button">📖 도감 ${S.dex.length}/4</button>
    </div>`;
    let body = '';
    if (UI.seg === 'closet') {
      body = `<div class="wear">` + OUTFITS.map((o, i) => {
        const owned = S.owned.includes(i);
        return `<button class="wcard${S.outfit === i ? ' on' : ''}${owned ? '' : ' lock'}" data-wear="${i}" type="button">
          <img src="${assetUrl('front', i)}" alt="${o.name}">
          <span class="nm">${o.name}</span>
          ${owned ? '' : `<span class="lk">Lv.${o.lv}</span>`}
        </button>`;
      }).join('') + `</div>` +
        `<div class="hintline"><img class="hint-ico" src="assets/img/ribbon.png" alt="">연습으로 레벨이 오르면 새 옷이 열려요.</div>`;
    } else {
      body = `<div class="dex">` + EVO_KEYS.map(k => {
        const E = EVOS[k];
        const got = S.dex.includes(k);
        return `<button class="dcard${got ? '' : ' lock'}${S.evo === k ? ' new' : ''}" data-dex="${k}" type="button">
          <span class="de">${got ? E.emoji : '❔'}</span>
          <span class="dn">${got ? E.short + ' 슈가' : '???'}</span>
          ${got ? '<span class="dg">✓</span>' : ''}
        </button>`;
      }).join('') + `</div>` +
        `<button class="newbtn" id="newSugarBtn" type="button">🥚 새 슈가 키우기 (${S.gen}세대 → ${S.gen + 1}세대)</button>`;
    }
    panel.innerHTML = seg + body;
    $$('.seg button', panel).forEach(b => b.addEventListener('click', () => {
      UI.seg = b.dataset.seg;
      renderCloset();
    }));
    if (UI.seg === 'closet') {
      $$('.wcard', panel).forEach(btn => btn.addEventListener('click', () => wear(+btn.dataset.wear)));
    } else {
      $$('.dcard', panel).forEach(btn => btn.addEventListener('click', () => showDexCard(btn.dataset.dex)));
      const nb = $('#newSugarBtn', panel);
      if (nb) nb.addEventListener('click', askNewSugar);
    }
    updateHUD();
  }

  function showDexCard(k) {
    const E = EVOS[k];
    const got = S.dex.includes(k);
    if (got) {
      openSheet({
        emoji: E.emoji,
        title: E.name,
        sub: `${S.dexAt[k] || 1}세대에 만난 슈가`,
        body: `<p>${E.desc}</p>`,
        btns: [{ label: '닫기', pri: true, fn: closeSheet }]
      });
    } else {
      openSheet({
        emoji: '❔',
        title: '아직 만나지 못한 슈가',
        sub: E.hint,
        body: `<p>키우는 방식에 따라 슈가의 성격이 달라져요.<br>성장 게이지를 100%까지 채우면 진화합니다.</p>`,
        btns: [{ label: '닫기', ghost: true, fn: closeSheet }]
      });
    }
  }

  function wear(i) {
    if (!S.owned.includes(i)) { toast(`Lv.${OUTFITS[i].lv}에 열려요!`); return; }
    S.outfit = i;
    refreshOutfitViews();
    setAnim('jump', 950, () => setPose(lastPose));
    burst(50, 34, 10);
    hearts(50, 32, 3);
    say(`${OUTFITS[i].name} 입었다! 어때?`, { say: true, hold: 3000 });
    setMsg(`${OUTFITS[i].name}로 갈아입었어요`);
    renderPanel();
    save();
  }

  function renderPanel() {
    panel.classList.toggle('center', UI.tab !== 'lesson');
    if (UI.tab === 'lesson') renderLesson();
    else if (UI.tab === 'feed') renderFeed();
    else if (UI.tab === 'care') renderCare();
    else renderCloset();
  }

  /* ---------------- 화면 ---------------- */
  function setTab(tab) {
    if (UI.tab === tab) return;
    touch();
    UI.tab = tab;
    $$('.tab').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    setBannerForTab();
    if (!sleeping) { setView('front'); setAnim('idle'); lastPose = 'bonjour'; }
    renderPanel();
    setMsg({
      feed: '배고프면 여기! 아아부터 떡볶이까지',
      lesson: '조금만 더 힘내자!',
      care: '땀 닦고, 바닥 치우고, 달래 주고',
      closet: '옷장과 도감을 봐요'
    }[tab]);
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
    requestAnimationFrame(placeBadges);
  }

  /* ---------------- 이벤트 ---------------- */
  $$('.tab').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
  $('#restBtn').addEventListener('click', toggleNap);
  $('#petZone').addEventListener('click', pet);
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

  let touchX = null;
  stage.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) < 50) return;
    const order = ['feed', 'lesson', 'care', 'closet'];
    const i = order.indexOf(UI.tab);
    const n = clamp(i + (dx < 0 ? 1 : -1), 0, 3);
    setTab(order[n]);
  }, { passive: true });

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeSheet(); return; }
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (UI.tab === 'lesson') practice();
    }
    if (e.key === '1') setTab('feed');
    if (e.key === '2') setTab('lesson');
    if (e.key === '3') setTab('care');
    if (e.key === '4') setTab('closet');
  });

  /* ---------------- 진행 루프 ---------------- */
  let lastAct = now();
  setInterval(() => {
    if (document.hidden) return;
    S.hunger = clamp(S.hunger - 0.55, 0, 100);
    S.sore = clamp(S.sore + 0.32, 0, 100);
    S.mood = clamp(S.mood - 0.12, 0, 100);
    S.sweat = clamp(S.sweat - 0.8, 0, 100);
    if (S.fedAt && now() - S.fedAt > 90000 && S.full > 0) { S.fedAt = now(); S.full--; }
    if (messes.length) S.mood = clamp(S.mood - 0.28 * messes.length, 0, 100);
    if (S.sweat >= 70) S.mood = clamp(S.mood - 0.2, 0, 100);
    if (S.full >= 2) S.mood = clamp(S.mood - 0.2, 0, 100);
    updateHUD();
    if (UI.tab === 'care') renderCareHot();
    save();
  }, 15000);

  setInterval(() => {
    if (document.hidden || sleeping) return;
    const r = Math.random();
    if (r < 0.34 && S.hunger < 30) say(pick(LINES.hungry), { say: true, hold: 3200 });
    else if (r < 0.5 && S.sweat >= 60) say(pick(LINES.sweaty), { say: true, hold: 3200 });
    else if (r < 0.62 && crampOn()) say(pick(LINES.cramp), { say: true, hold: 3200 });
    else if (r < 0.74 && messes.length) say(pick(LINES.dirty), { say: true, hold: 3200 });
    else if (r < 0.84 && S.full >= 2) say(pick(LINES.full), { say: true, hold: 3200 });
    else if (r < 0.9 && S.mood < 34) say(pick(LINES.tired), { say: true, hold: 3200 });
    else if (r < 0.94 && S.sore > 72) say(pick(LINES.sore), { say: true, hold: 3200 });
  }, 14000);

  setInterval(() => {
    if (document.hidden || sleeping) return;
    if (now() - lastAct > 150000) startNap(true);
  }, 20000);

  setInterval(() => {
    if (!sleeping) return;
    spawnZ();
  }, 1500);

  setInterval(() => {
    if (document.hidden || sleeping) return;
    if (S.evo && Math.random() < 0.8) sparkles(50 + rnd(-20, 20), 46 + rnd(-16, 16), 1);
    if (Math.random() < 0.35) {
      setAnim('jump', 900, () => setPose(lastPose));
      sparkles(50, 60, 3);
    }
  }, 13000);

  /* ---------------- 시작 ---------------- */
  function boot() {
    refreshOutfitViews();
    resize();
    window.addEventListener('resize', () => resize());
    if (window.visualViewport) window.visualViewport.addEventListener('resize', () => resize());
    updateHUD();
    renderPanel();
    setBannerForTab();
    setMsg('조금만 더 힘내자!');
    setPose('bonjour');
    setTimeout(() => {
      if (S.plays === 0) {
        say('어서 와! 나는 슈가야. 나를 콕 누르면 쓰다듬는 거야 🫶', { say: true, hold: 5400 });
        S.plays++;
      } else {
        const h = new Date().getHours();
        const greet = h < 11 ? '좋은 아침! 오늘도 바 잡으러 왔어.' : h < 18 ? '왔어? 오늘 연습 몇 개 할까?' : '저녁에도 연습실에 오다니, 대단해.';
        say(greet, { say: true, hold: 4200 });
      }
      save();
      if (S.grow >= 100 && !S.evo) checkEvoSoon();
    }, 900);
    save();
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      decay();
      updateHUD();
      renderPanel();
      if (S.grow >= 100 && !S.evo) checkEvoSoon();
    }
  });

  boot();
})();
