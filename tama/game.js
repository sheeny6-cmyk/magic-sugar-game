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

  /* ---------------- 3단계: 공주 포즈 ---------------- */
  const P_POSES = {
    curtsy: { name: '커티시', sub: '우아한 인사', sprite: 'p_curtsy', anim: 'bow', h: 88 },
    releve: { name: '르블레', sub: '발끝으로', sprite: 'p_releve', anim: 'sway', h: 96 },
    arabesque: { name: '아라베스크', sub: '한 다리로', sprite: 'p_arabesque', anim: 'arabesque', h: 84 },
    attitude: { name: '아티튀드', sub: '기품 있게', sprite: 'p_attitude', anim: 'tendu', h: 86 }
  };
  const P_POSE_KEYS = Object.keys(P_POSES);
  const P_SPRITES = ['p_main', 'p_front', 'p_curtsy', 'p_releve', 'p_arabesque', 'p_attitude', 'p_rest'];
  // 화면에 그릴 때의 높이(액터 기준 %) · 같은 그림 비율로 보이게 맞춘 값
  const SPRITE_H = {
    front: 100, plie: 100, tendu: 100, arabesque: 100, portdebras: 100,
    p_main: 100, p_front: 100, p_curtsy: 90, p_releve: 100, p_arabesque: 84, p_attitude: 88, p_rest: 64
  };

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

  /* ---------------- 3단계: 발레왕국 슈가 공주 ---------------- */
  const CROWN = {
    emoji: '👑', name: '발레왕국 슈가 공주', color: '255,226,150',
    line: '언제나, 더 아름다운 꿈을',
    titles: {
      study: '빛나는 수석 공주',
      food: '행복한 간식 공주',
      love: '사랑둥이 공주',
      rest: '포근한 꿈 공주'
    }
  };
  const titleOf = k => CROWN.titles[k] || CROWN.titles.love;

  /* ---------------- 공주님 대사 ---------------- */
  const PLINES = {
    hello: [
      '드디어 발레왕국의 슈가 공주가 됐어!',
      '함께 키워줘서 고마워 👑',
      '왕관이 조금 무겁지만… 예쁘니까 괜찮아.'
    ],
    idle: [
      '공주도 매일 바를 잡아. 그게 진짜야.',
      '무대 위에서 빛나려면, 연습실에서 조금 초라해야 해.',
      '왕관보다 튀튀가 더 무거운 것 같아…',
      '오늘 거울 속 내가 좀 공주 같지 않아?',
      '이제 발레왕국에도 봄이 왔어. 같이 연습하자.'
    ],
    ok: ['발끝까지 기품 흐르지?', '공주는 이 정도는 기본이야.', '무대 조명이 상상돼.', '우아함은 연습에서 와.']
  };
  const PRI = {
    pet: ['공주도 머리는 쓰다듬고 싶어… 으응, 좋아.', '손이 따스워. 왕관보다 따스해.', '한 번만 더… 아니, 이제 연습하자.'],
    nap: ['공주도 낮잠은 필요해. 왕관부터 벗고.', '토슈즈 리본 매만지다 잠깐… 누울게.'],
    wake: ['하암… 꿈에서 무대를 췄어.', '일어났어. 발끝이 가볍다.'],
    clean: ['궁전도 정리해야 반짝이지.', '바닥이 깨끗하니까 발레화가 웃는다.'],
    wipe: ['수건 한 장이면 공주도 새 사람.', '땀 닦으니 왕관도 반짝.'],
    bath: ['향은… 은매화로 해 줘.', '물 온도 완벽해. 공주가 고마워할게.'],
    feed: ['이 맛은… 발레 끝나고 먹는 맛이야.', '공주도 간식은 먹어. 그게 있으면 계속 출 수 있으니.']
  };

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
    bathAt: 0, fedAt: 0, born: Date.now(),
    crown: false, crownAt: 0, titles: [], askAt: 0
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
    s.titles = Array.isArray(d.titles) ? d.titles.filter(t => t && EVOS[t.evo]) : [];
    s.crown = !!s.crown && !!s.evo;
    // 예전 세이브(2단계 만렙)는 대관식 직전에서 시작한다
    if (s.evo && !s.crown && s.grow >= 100) s.grow = 90;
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
  const assetUrl = (sprite, outfitIdx) => sprite.indexOf('p_') === 0
    ? 'assets/img/princess_' + sprite.slice(2) + '.png'
    : 'assets/img/sugar_' + sprite + '_' + (OUTFITS[outfitIdx] || OUTFITS[0]).key + '.png';

  const actor = $('#actor');
  const stage = $('#stage');
  const fxBox = $('#fx');
  const glowEl = $('#glow');
  const badgesEl = $('#badges');
  const objsEl = $('#objs');
  const auraEl = $('#aura');
  const evoAccEl = $('#evoAcc');
  const crownHaloEl = $('#crownHalo');
  const sheetEl = $('#sheet');

  const shots = {};
  (function buildShots() {
    const boot = $('.shot', actor);
    SPRITES.concat(P_SPRITES).forEach((sp, i) => {
      const el = i === 0 ? boot : document.createElement('img');
      el.className = 'shot' + (sp === 'front' ? ' on' : '');
      el.dataset.sprite = sp;
      el.style.setProperty('--h', (SPRITE_H[sp] || 100));
      el.alt = '슈가 ' + ((POSES[POSE_KEYS.find(k => POSES[k].sprite === sp)] ||
        P_POSES[P_POSE_KEYS.find(k => P_POSES[k].sprite === sp)] || { name: sp }).name);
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
    requestAnimationFrame(() => { placeBadges(); placeAcc(); });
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
  const princess = () => !!S.crown;
  const poseSet = () => princess() ? P_POSES : POSES;
  const poseKeys = () => princess() ? P_POSE_KEYS : POSE_KEYS;
  const firstPose = () => princess() ? 'curtsy' : 'bonjour';
  function setPose(key, opts) {
    const T = poseSet();
    const fallback = firstPose();
    const P = T[key] || T[fallback];
    lastPose = T[key] ? key : fallback;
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

  /* ---------------- 사운드 (오르골 왈츠 BGM + 효과음) ---------------- */
  const AU = window.SugarAudio || null;
  const sfx = n => { if (AU && !S.mute) AU.sfx(n); };
  const sfxPerfect = () => sfx('perfect');
  const sfxMiss = () => sfx('miss');
  const sfxTap = () => sfx('tap');
  const sfxPet = () => sfx('pet');
  const sfxClear = () => sfx('clear');
  const sfxEat = () => sfx('eat');
  const sfxEvo = () => sfx('evo');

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
    const evoEmo = S.crown ? '👑' : S.evo ? EVOS[S.evo].emoji : '🥚';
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
    const gi = $('#growIco'); if (gi) gi.textContent = S.crown ? '👑' : S.evo ? EVOS[S.evo].emoji : '🥚';
    const gs = $('.stat.grow'); if (gs) gs.classList.toggle('full', !!(S.evo || S.crown));

    const who = $('#whoSub');
    who.textContent = S.crown ? '👑 공주' : S.evo ? EVOS[S.evo].emoji + ' ' + EVOS[S.evo].short : '취발러';

    actor.classList.toggle('princess', !!S.crown);
    if (S.crown) {
      auraEl.style.background = `radial-gradient(closest-side, rgba(${CROWN.color},.55), rgba(${CROWN.color},.3) 52%, rgba(${CROWN.color},.07) 72%, rgba(${CROWN.color},0) 84%)`;
      auraEl.classList.add('on');
      evoAccEl.hidden = true;
      if (crownHaloEl) crownHaloEl.hidden = false;
    } else if (S.evo) {
      const c = EVOS[S.evo].color;
      auraEl.style.background = `radial-gradient(closest-side, rgba(${c},.5), rgba(${c},.26) 52%, rgba(${c},.06) 72%, rgba(${c},0) 84%)`;
      auraEl.classList.add('on');
      if (crownHaloEl) crownHaloEl.hidden = true;
      paintAcc();
    } else {
      auraEl.classList.remove('on');
      evoAccEl.hidden = true;
      if (crownHaloEl) crownHaloEl.hidden = true;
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
  const GROW_MULT = 1.8;
  function touch() { lastAct = now(); }
  function addTrait(k, n) {
    S.traits[k] = (S.traits[k] || 0) + n;
    S.lastTrait = k;
  }
  function addGrow(n) {
    if (S.crown) return;
    const before = S.grow;
    S.grow = clamp(S.grow + n * GROW_MULT, 0, 100);
    if (before < 50 && S.grow >= 50) toast(S.evo ? '성장 50% — 대관식이 다가와요' : '성장 50% — 슈가가 자라고 있어요');
    if (before < 80 && S.grow >= 80) toast(S.evo ? '성장 80%! 곧 대관식이에요 👑' : '성장 80%! 곧 진화해요');
    if (S.grow >= 100) checkEvoSoon();
  }
  let evoTimer = null;
  function checkEvoSoon() {
    if (evoTimer || S.crown || S.grow < 100) return;
    evoTimer = setTimeout(() => {
      evoTimer = null;
      if (S.crown) return;
      if (S.evo) crown(); else evolve();
    }, 760);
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
    if (S.evo || S.crown) return;
    let best = 'love', bv = -1;
    EVO_KEYS.forEach(k => {
      const v = S.traits[k] || 0;
      if (v > bv) { bv = v; best = k; }
    });
    if ((S.traits[S.lastTrait] || 0) === bv) best = S.lastTrait;
    const E = EVOS[best];
    S.evo = best;
    S.grow = 0;
    if (!S.dex.includes(best)) S.dex.push(best);
    S.dexAt[best] = S.gen;
    save();

    updateHUD();
    renderPanel();
    setView('front');
    setAnim('spin', 1150, () => setPose('portdebras'));
    setTimeout(() => { if (!sleeping && now() - lastPoseAt > 3300) setPose(firstPose()); }, 3600);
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
    paintAcc();

    openSheet({
      emoji: E.emoji,
      title: E.name,
      sub: `${S.gen}세대 · 1차 진화 완료`,
      body: `<p class="center">${E.desc}</p>` + traitBarsHtml() +
        `<p class="center grow-next">👑 성장 게이지를 한 번 더 채우면 <b>발레왕국 슈가 공주</b>로 거듭나요</p>` +
        `<p class="center" style="font-size:9.5px;color:#a481bb;margin:6px 0 0">📖 도감에 기록됐어요</p>`,
      btns: [
        { label: '계속 키우기', pri: true, fn: closeSheet },
        { label: '새 슈가 키우기', ghost: true, fn: () => { closeSheet(); askNewSugar(); } }
      ]
    });
  }

  /* ---------------- 3단계: 대관식 ---------------- */
  function crown() {
    if (!S.evo || S.crown) return;
    if (sleeping) wakeUp(true);
    const evo = S.evo;
    S.crown = true;
    S.crownAt = S.gen;
    S.grow = 100;
    if (!S.titles.some(t => t.gen === S.gen && t.evo === evo)) S.titles.push({ gen: S.gen, evo: evo });
    save();
    closeAsk();

    // 꼬마 SD → 공주님으로 «짠»
    actor.classList.remove('sleeping');
    setAnim('spin', 1250);
    flashGlow();
    burst(50, 36, 20);
    sfxEvo();
    setTimeout(() => {
      actor.classList.add('princess');
      setPose('curtsy', { anim: 'jump' });
      burst(50, 34, 30);
      hearts(50, 28, 10);
      sparkles(50, 40, 22);
      flashGlow();
      sfx('crown');
      paintAcc();
      updateHUD();
      renderPanel();
    }, 640);
    setBanner('👑 발레왕국 슈가 공주 탄생!');
    $('#banner').classList.add('pop');
    setTimeout(() => $('#banner').classList.remove('pop'), 640);
    setMsg(`${titleOf(evo)} · 도감에 기록됐어요`);

    setTimeout(() => {
      setBannerForTab();
      renderPanel();
      say('드디어… 발레왕국의 슈가 공주가 됐어!', { say: true, hold: 5600 });
      openSheet({
        emoji: '👑',
        title: CROWN.name,
        sub: `${S.gen}세대 · ${titleOf(evo)}`,
        crown: true,
        body: `<p class="center crown-line">${CROWN.line} —</p>` +
          `<p class="center crown-name">발레왕국 슈가 공주 탄생!</p>` +
          `<p class="center">${EVOS[evo].emoji} ${EVOS[evo].name}로 자란 슈가가<br>왕관을 받았어요.</p>` +
          traitBarsHtml() +
          `<p class="center" style="font-size:9.5px;color:#a481bb;margin:6px 0 0">📖 도감에 <b>${titleOf(evo)}</b> 기록 완료</p>`,
        btns: [
          { label: '계속 연습하기', pri: true, fn: closeSheet },
          { label: '새 슈가 키우기', ghost: true, fn: () => { closeSheet(); askNewSugar(); } }
        ]
      });
    }, 1500);
  }

  /* ---------------- 2단계 전용 소품 ---------------- */
  // 스프라이트별 머리 위치(이미지 대비 비율): x=머리 중심, band=머리띠, eye=눈높이, hw=머리 폭
  const ACC_ANCHOR = {
    front: { x: 0.500, band: 0.082, crown: 0.045, eye: 0.225, hw: 0.70 },
    plie: { x: 0.490, band: 0.170, crown: 0.150, eye: 0.330, hw: 0.38 },
    tendu: { x: 0.435, band: 0.100, crown: 0.080, eye: 0.257, hw: 0.37 },
    arabesque: { x: 0.245, band: 0.115, crown: 0.099, eye: 0.241, hw: 0.30 },
    portdebras: { x: 0.490, band: 0.075, crown: 0.054, eye: 0.245, hw: 0.40 }
  };
  // dx·k 는 머리 폭 대비, dy 는 이미지 높이 대비
  const ACC_STYLE = {
    study: { dx: 0.00, base: 'crown', dy: 0.000, k: 0.56 },
    love: { dx: 0.30, base: 'crown', dy: 0.004, k: 0.80 },
    rest: { dx: 0.00, base: 'eye', dy: 0.000, k: 0.92 },
    food: { dx: 0.17, base: 'mid', dy: 0.000, k: 0.50 }
  };
  const ACC_SVG = {
    study: `<svg viewBox="0 0 64 30" aria-hidden="true">
      <defs><linearGradient id="tiaG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff6c8"/><stop offset="1" stop-color="#efb944"/></linearGradient></defs>
      <path d="M4 22 L9 6 L20 15 L32 3 L44 15 L55 6 L60 22 Z" fill="url(#tiaG)" stroke="#a97c22" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="32" cy="3" r="3.6" fill="#fffdf0" stroke="#a97c22" stroke-width="2"/>
      <circle cx="9" cy="6" r="2.8" fill="#ffd6ea" stroke="#a97c22" stroke-width="1.8"/>
      <circle cx="55" cy="6" r="2.8" fill="#ffd6ea" stroke="#a97c22" stroke-width="1.8"/>
      <path d="M3 24 h58" stroke="#a97c22" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
    love: `<svg viewBox="0 0 60 38" aria-hidden="true">
      <path d="M30 18 C19 6 3 4 3 13 C3 24 19 25 30 21 Z" fill="#ffb6d6" stroke="#cf6493" stroke-width="3" stroke-linejoin="round"/>
      <path d="M30 18 C41 6 57 4 57 13 C57 24 41 25 30 21 Z" fill="#ffb6d6" stroke="#cf6493" stroke-width="3" stroke-linejoin="round"/>
      <path d="M30 11 c-3-4-9-1-6 3 l6 6 l6-6 c3-4-3-7-6-3 z" fill="#ff5f9f" stroke="#cf6493" stroke-width="2"/>
    </svg>`,
    rest: `<svg viewBox="0 0 66 28" aria-hidden="true">
      <path d="M3 6 C16 -2 50 -2 63 6 C63 20 48 26 33 26 C18 26 3 20 3 6 Z" fill="#8f7fe0" stroke="#4f4291" stroke-width="3" stroke-linejoin="round"/>
      <path d="M13 11 c3 3.4 7.5 3.4 10.5 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M43 11 c3 3.4 7.5 3.4 10.5 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M30 3 v23" stroke="#6f60c4" stroke-width="3"/>
    </svg>`,
    food: `<svg viewBox="0 0 48 56" aria-hidden="true">
      <path d="M20 14 c0-4 5-4 5-9" stroke="#e6c8b8" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M30 14 c0-4 5-4 5-9" stroke="#e6c8b8" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M11 18 h26 l-4 34 h-18 z" fill="#fff7f2" stroke="#bf5a35" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M11 18 h26 l-1 9 h-24 z" fill="#e8574a" stroke="#bf5a35" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="18" cy="17" rx="5.5" ry="3.4" fill="#fdf1e2" stroke="#bf5a35" stroke-width="1.8"/>
      <ellipse cx="28" cy="16" rx="5.5" ry="3.6" fill="#ffe3c4" stroke="#bf5a35" stroke-width="1.8"/>
      <path d="M15 31 h17" stroke="#e8574a" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M16 39 h15" stroke="#f3b3a6" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`
  };
  function paintAcc() {
    if (!evoAccEl) return;
    if (!S.evo || S.crown) { evoAccEl.hidden = true; return; }
    evoAccEl.innerHTML = ACC_SVG[S.evo] || '';
    placeAcc();
  }
  function placeAcc() {
    if (!evoAccEl) return;
    if (!S.evo || S.crown) { evoAccEl.hidden = true; return; }
    const el = shots[curSprite];
    const A = ACC_ANCHOR[curSprite];
    if (!el || !A || !el.width || !stage) { evoAccEl.hidden = true; return; }
    const s = stage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (!r.width) { evoAccEl.hidden = true; return; }
    const st = ACC_STYLE[S.evo] || ACC_STYLE.love;
    const baseY = st.base === 'eye' ? A.eye
      : st.base === 'mid' ? A.band + 0.46 * (1 - A.band)
        : A.crown;
    const cx = r.left - s.left + (A.x + st.dx * A.hw) * r.width;
    const cy = r.top - s.top + (baseY + st.dy) * r.height;
    evoAccEl.hidden = false;
    evoAccEl.style.left = Math.round(cx) + 'px';
    evoAccEl.style.top = Math.round(cy) + 'px';
    evoAccEl.style.width = Math.max(12, Math.round(A.hw * st.k * r.width)) + 'px';
  }

  /* ---------------- 깜짝 2지선다 이벤트 ---------------- */
  const ASKS = [
    {
      who: '발레쌤', q: '오늘 센터 맨 앞에서 서 볼래?',
      a: [
        { label: '도전한다!', trait: 'study', g: 6, mood: 3, coin: 3, line: '앞에 서도… 다리가 안 떨렸어!' },
        { label: '뒤에서 슬쩍', trait: 'love', g: 3, mood: 1, coin: 1, line: '뒤가 마음 편해. 대신 거울은 똑바로 볼래.' }
      ]
    },
    {
      who: '발레쌤', q: '발끝, 오늘 좀 더 뻗어 볼까?',
      a: [
        { label: '더 뻗어 본다', trait: 'study', g: 6, mood: 1, coin: 2, line: '발끝이… 저기까지 닿을 것 같아.' },
        { label: '오늘은 여기까지', trait: 'rest', g: 3, mood: 3, coin: 1, line: '몸이 오늘은 이만큼만 하래.' }
      ]
    },
    {
      who: '같이 하는 친구', q: '연습 끝나고 떡볶이 먹으러 갈래?',
      a: [
        { label: '간다!', trait: 'food', g: 5, mood: 5, coin: -2, line: '국물… 그거 한 입이면 다리가 다시 들려.' },
        { label: '다음에', trait: 'study', g: 4, mood: 0, coin: 2, line: '오늘은 하나 더 하고 갈래. 약속은 다음에.' }
      ]
    },
    {
      who: '발레쌤', q: '오늘 스트레칭 좀 길게 할까?',
      a: [
        { label: '길게 한다', trait: 'rest', g: 5, mood: 3, coin: 1, line: '몸이 스르르… 이게 진짜 연습이지.' },
        { label: '짧게 하고 동작', trait: 'study', g: 5, mood: 1, coin: 2, line: '몸은 조금 뻣뻣한데 마음은 급해.' }
      ]
    },
    {
      who: '거울 속 슈가', q: '새 튀튀 한번 입어 볼까?',
      a: [
        { label: '입어 본다', trait: 'love', g: 4, mood: 6, coin: 0, line: '거울아, 오늘은 좀 예쁘지?' },
        { label: '연습복이 편해', trait: 'study', g: 4, mood: 1, coin: 1, line: '예쁜 건 무대에서. 지금은 몸이 먼저야.' }
      ]
    },
    {
      who: '발레쌤', q: '이번 주 무대, 한 번 서 볼래?',
      a: [
        { label: '선다', trait: 'study', g: 7, mood: 4, coin: 4, line: '무대 조명… 생각만 해도 떨리고 좋아.' },
        { label: '관객석에서 본다', trait: 'love', g: 3, mood: 3, coin: 1, line: '오늘은 박수 치러 갈래. 다음엔 나도.' }
      ]
    }
  ];
  const askEl = $('#askCard');
  let askOpen = false, askTimer = null;
  function closeAsk() {
    if (!askEl) return;
    askOpen = false;
    clearTimeout(askTimer);
    askEl.hidden = true;
  }
  function showAsk() {
    if (!askEl || askOpen || sleeping) return;
    const pool = ASKS.filter(a => !a.min || S.lv >= a.min);
    const ev = pick(pool);
    askOpen = true;
    S.askAt = now();
    $('#askWho').textContent = ev.who;
    $('#askQ').textContent = ev.q;
    const box = $('#askBtns');
    box.innerHTML = '';
    ev.a.forEach((choice, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = choice.label;
      if (i === 0) b.className = 'go';
      b.addEventListener('click', () => answerAsk(choice));
      box.appendChild(b);
    });
    askEl.hidden = false;
    hideBubble();
    sfxTap();
    clearTimeout(askTimer);
    askTimer = setTimeout(closeAsk, 14000);
  }
  function answerAsk(c) {
    closeAsk();
    touch();
    if (c.trait) addTrait(c.trait, 6);
    if (c.g) addGrow(c.g);
    if (c.mood) S.mood = clamp(S.mood + c.mood, 0, 100);
    if (c.coin) S.coins = Math.max(0, S.coins + c.coin);
    if (c.trait === 'study') setAnim('jump', 900, () => setPose(lastPose));
    else if (c.trait === 'rest') setAnim('rest', 620, () => setPose(lastPose));
    else hearts(50, 32, 4);
    if (c.trait === 'food') sparkles(50, 36, 8);
    say(c.line, { say: true, hold: 3200 });
    setMsg('선택 완료! ' + (c.trait === 'study' ? '연습 성향 +' : c.trait === 'food' ? '간식 성향 +' :
      c.trait === 'love' ? '다정 성향 +' : '휴식 성향 +'));
    toast('성장 +' + Math.round(c.g * GROW_MULT) + '%');
    updateHUD();
    renderPanel();
    save();
  }
  function maybeAsk(chance) {
    if (askOpen || sleeping || !sheetEl.hidden) return;
    if (now() - (S.askAt || 0) < 75000) return;
    if (Math.random() > (chance == null ? 0.18 : chance)) return;
    setTimeout(() => { if (!askOpen && sheetEl.hidden && !sleeping) showAsk(); }, 520);
  }
  /* ---------------- 시트(모달) ---------------- */
  function openSheet(o) {
    const card = $('.sheet-card');
    if (card) card.classList.toggle('crown', !!o.crown);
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
      body: `<p><b>지켜지는 것</b><br>옷장 ${S.owned.length}벌 · 도감 ${S.dex.length}/4${S.titles.length ? ' · 👑 공주 칭호 ' + S.titles.length + '개' : ''} · 별사탕 ${S.coins}</p>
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
      titles: S.titles.slice(), outfit: S.outfit, gen: (S.gen || 1) + 1, mute: S.mute, plays: S.plays
    };
    S = Object.assign({}, JSON.parse(JSON.stringify(DEF)), {
      coins: keep.coins, owned: keep.owned, dex: keep.dex, dexAt: keep.dexAt,
      titles: keep.titles, outfit: keep.outfit, gen: keep.gen, mute: keep.mute, plays: keep.plays,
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
    actor.classList.remove('princess');
    stage.classList.remove('asleep');
    closeAsk();
    if (crownHaloEl) crownHaloEl.hidden = true;
    save();
    paintSnd();
    refreshOutfitViews();
    updateHUD();
    renderPanel();
    setBannerForTab();
    setPose('bonjour');
    setView('front');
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
    if (!messes.length) say(pick(princess() ? PRI.clean : LINES.clean), { say: true, hold: 2400 });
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
    sfx('clean');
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

  /* ---------------- 연습 · 리듬 미니게임 (음표·스텝 맞추기) ---------------- */
  function pickPose() {
    const list = poseKeys().filter(k => k !== lastPose);
    const k = pick(list);
    return k;
  }

  const RH = {
    active: false, notes: [], start: 0, endAt: 0, raf: 0, lastCount: '',
    perfect: 0, good: 0, miss: 0, combo: 0, maxCombo: 0, coins: 0
  };
  const RH_PERFECT = 0.115; // 판정 윈도우 ±0.115s (모바일 터치 지연 감안)
  const RH_GOOD = 0.245;    // ±0.245s
  // 3/4 왈츠(100 BPM) 박자 위의 10개 음표 — 3,5,7,8.5,10,12,14,15.5,17,19박
  const RH_CHART = [
    { b: 3, l: 1 }, { b: 5, l: 0 }, { b: 7, l: 2 }, { b: 8.5, l: 1 },
    { b: 10, l: 0 }, { b: 12, l: 2 }, { b: 14, l: 1 }, { b: 15.5, l: 0 },
    { b: 17, l: 2 }, { b: 19, l: 1 }
  ];
  const RH_POSE_SD = ['plie', 'tendu', 'arabesque'];
  const RH_POSE_PR = ['curtsy', 'releve', 'arabesque'];
  const RH_BEAT_FALLBACK = 0.6;

  let rhEl = null, rhTrackEl = null, rhNotesEl = null, rhJudgeEl = null, rhCountEl = null, rhComboEl = null;
  let rhClockFn = () => (window.performance && performance.now ? performance.now() : Date.now()) / 1000;

  function rhBt() {
    return (AU && AU.isRunning()) ? AU.now() : rhClockFn();
  }

  function buildRhythm() {
    if (rhEl) return;
    rhEl = document.createElement('div');
    rhEl.className = 'rhythm';
    rhEl.id = 'rhythm';
    rhEl.hidden = true;
    rhEl.innerHTML =
      '<div class="rh-head">' +
        '<div class="rh-combo" id="rhCombo"><b>0</b><i>COMBO</i></div>' +
        '<button class="rh-quit" id="rhQuit" type="button" aria-label="연습 그만하기">✕</button>' +
      '</div>' +
      '<div class="rh-track" id="rhTrack">' +
        '<div class="rh-lanes" id="rhLanes">' +
          '<button class="rh-lane l0" data-lane="0" type="button" aria-label="왼쪽 스텝"><span>좌</span></button>' +
          '<button class="rh-lane l1" data-lane="1" type="button" aria-label="가운데 스텝"><span>중</span></button>' +
          '<button class="rh-lane l2" data-lane="2" type="button" aria-label="오른쪽 스텝"><span>우</span></button>' +
        '</div>' +
        '<div class="rh-line" aria-hidden="true"></div>' +
        '<div class="rh-notes" id="rhNotes"></div>' +
      '</div>' +
      '<div class="rh-judge" id="rhJudge" aria-hidden="true"></div>' +
      '<div class="rh-count" id="rhCount" aria-hidden="true"></div>';
    stage.appendChild(rhEl);
    rhTrackEl = $('#rhTrack', rhEl);
    rhNotesEl = $('#rhNotes', rhEl);
    rhJudgeEl = $('#rhJudge', rhEl);
    rhCountEl = $('#rhCount', rhEl);
    rhComboEl = $('#rhCombo', rhEl);
    $$('.rh-lane', rhEl).forEach(function (btn) {
      const lane = +btn.dataset.lane;
      btn.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        tapLane(lane);
      });
    });
    $('#rhQuit', rhEl).addEventListener('pointerdown', function (e) {
      e.preventDefault();
      finishRhythm(true);
    });
  }

  function startRhythm() {
    if (RH.active) return;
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
    if (AU && !AU.isRunning() && AU.unlock) AU.unlock().then(beginRhythm, beginRhythm);
    else beginRhythm();
  }

  function pickClock() {
    if (AU && AU.isRunning()) return function () { return AU.now(); };
    const p0 = (window.performance && performance.now ? performance.now() : Date.now()) / 1000;
    return function () {
      const t = (window.performance && performance.now ? performance.now() : Date.now()) / 1000;
      return t - p0;
    };
  }

  function beginRhythm() {
    if (RH.active) return;
    buildRhythm();
    closeAsk();
    hideBubble();
    RH.active = true;
    RH.perfect = RH.good = RH.miss = RH.combo = RH.maxCombo = RH.coins = 0;
    RH.lastCount = '';
    window.__rhCombo = 0;
    rhClockFn = pickClock();
    const audio = !!(AU && AU.isRunning());
    // 왈츠 박자 위에서 시작 → 음표가 배경음악 박자와 함께 떨어집니다
    RH.start = audio ? AU.nextBeat() + 0.02 : rhClockFn() + 0.4;
    const beat = audio ? AU.beat() : RH_BEAT_FALLBACK;
    RH.notes = RH_CHART.map(function (c) {
      const el = document.createElement('div');
      el.className = 'rh-note l' + c.l;
      el.innerHTML = '<span class="rh-chip">♪</span>';
      el.style.left = (((c.l + 0.5) / 3) * 100) + '%';
      el.style.opacity = '0';
      el.style.transform = 'translate(-50%,-50%) translateY(0px)';
      rhNotesEl.appendChild(el);
      return { lane: c.l, time: RH.start + c.b * beat, el: el, done: false, kind: '' };
    });
    RH.endAt = RH.notes[RH.notes.length - 1].time + 1.3;
    rhComboEl.classList.remove('on', 'bump');
    const cb = $('b', rhComboEl);
    if (cb) cb.textContent = '0';
    rhJudgeEl.className = 'rh-judge';
    rhJudgeEl.textContent = '';
    rhCountEl.className = 'rh-count on';
    rhCountEl.textContent = '3';
    rhEl.hidden = false;
    rhEl.setAttribute('aria-hidden', 'false');
    stage.classList.add('playing');
    setMsg('음표에 맞춰 스텝! 🎵');
    const bb = $('#pracBtn');
    if (bb) { bb.classList.add('busy'); const bl = $('.bl', bb); if (bl) bl.innerHTML = '<span class="be">🎵</span>연습 중…'; }
    sfx('count');
    cancelAnimationFrame(RH.raf);
    RH.raf = requestAnimationFrame(rhFrame);
  }

  function rhFrame() {
    if (!RH.active) return;
    const t = rhClockFn();
    const H = rhTrackEl.clientHeight || 260;
    const yLine = H * 0.78;
    const yTop = Math.max(-26, yLine - H * 0.6);
    const travel = clamp(H * 0.0011, 0.9, 1.5);
    let i, n, dt, y;
    for (i = 0; i < RH.notes.length; i++) {
      n = RH.notes[i];
      if (n.done) continue;
      dt = n.time - t;
      y = yLine - (dt / travel) * (yLine - yTop);
      n.el.style.opacity = clamp((y - (yTop - 26)) / 30, 0, 1).toFixed(2);
      n.el.style.transform = 'translate(-50%,-50%) translateY(' + y.toFixed(1) + 'px)';
      n.el.classList.toggle('near', Math.abs(dt) < 0.16);
      if (dt < -RH_GOOD) missNote(n);
    }

    // 준비 카운트 (왈츠 박자에 맞춰 3·2·1)
    const el = t - RH.start;
    let txt = '';
    if (el < 0.5) txt = '3';
    else if (el < 1.1) txt = '2';
    else if (el < 1.6) txt = '1';
    else if (el < 1.95) txt = 'GO!';
    if (txt !== RH.lastCount) {
      const prev = RH.lastCount;
      RH.lastCount = txt;
      rhCountEl.textContent = txt;
      rhCountEl.className = 'rh-count' + (txt ? ' on' : '') + (txt === 'GO!' ? ' go' : '');
      if (prev && txt && txt !== 'GO!') sfx('count');
      if (txt === 'GO!') sfx('go');
    }

    if (t > RH.endAt) { finishRhythm(false); return; }
    RH.raf = requestAnimationFrame(rhFrame);
  }

  function tapLane(lane) {
    if (!RH.active) return;
    const btn = rhEl ? $('.rh-lane.l' + lane, rhEl) : null;
    if (btn) {
      btn.classList.add('tap');
      setTimeout(function () { btn.classList.remove('tap'); }, 130);
    }
    const t = rhClockFn();
    if (t < RH.start - 0.2) return;
    let best = null, bd = 9;
    for (let i = 0; i < RH.notes.length; i++) {
      const n = RH.notes[i];
      if (n.done || n.lane !== lane) continue;
      const d = Math.abs(t - n.time);
      if (d < bd) { bd = d; best = n; }
    }
    if (!best || bd > RH_GOOD) { sfx('tap'); return; }
    resolveNote(best, bd <= RH_PERFECT ? 'perfect' : 'good');
  }

  function resolveNote(n, kind) {
    n.done = true;
    n.kind = kind;
    if (kind === 'perfect') { RH.perfect++; RH.coins += 3; }
    else { RH.good++; RH.coins += 2; }
    RH.combo++;
    RH.maxCombo = Math.max(RH.maxCombo, RH.combo);
    window.__rhCombo = RH.combo;
    n.el.classList.remove('near');
    n.el.classList.add('hit', kind);
    setTimeout(function () { n.el.style.opacity = '0'; }, 250);
    showJudge(kind);
    updateCombo();
    sfx(kind);
    danceStep(n.lane, kind);
  }

  function missNote(n) {
    n.done = true;
    n.kind = 'miss';
    RH.miss++;
    RH.combo = 0;
    n.el.classList.remove('near');
    n.el.classList.add('miss');
    setTimeout(function () { n.el.style.opacity = '0'; }, 200);
    showJudge('miss');
    updateCombo();
    sfx('miss');
  }

  function showJudge(kind) {
    if (!rhJudgeEl) return;
    rhJudgeEl.textContent = kind === 'perfect' ? 'PERFECT' : kind === 'good' ? 'GOOD' : 'MISS';
    rhJudgeEl.className = 'rh-judge ' + kind;
    void rhJudgeEl.offsetWidth;
    rhJudgeEl.classList.add('show');
  }

  function updateCombo() {
    if (!rhComboEl) return;
    const b = $('b', rhComboEl);
    if (b) b.textContent = RH.combo;
    rhComboEl.classList.toggle('on', RH.combo >= 2);
    if (RH.combo >= 2) {
      rhComboEl.classList.remove('bump');
      void rhComboEl.offsetWidth;
      rhComboEl.classList.add('bump');
    }
  }

  function danceStep(lane, kind) {
    if (sleeping) return;
    const set = princess() ? RH_POSE_PR : RH_POSE_SD;
    let key = set[clamp(lane | 0, 0, 2)] || set[1];
    if (RH.combo > 0 && RH.combo % 5 === 0) key = princess() ? 'attitude' : 'portdebras';
    setPose(key);
    if (kind === 'perfect' && RH.combo % 3 === 0) flashGlow();
  }

  function finishRhythm(quit) {
    if (!RH.active) return;
    RH.active = false;
    cancelAnimationFrame(RH.raf);
    RH.raf = 0;
    if (rhEl) { rhEl.hidden = true; rhEl.setAttribute('aria-hidden', 'true'); }
    stage.classList.remove('playing');
    RH.notes.forEach(function (n) { if (n.el) n.el.remove(); });
    RH.notes = [];
    const bb = $('#pracBtn');
    if (bb) bb.classList.remove('busy');
    if (!sleeping) { setAnim('idle'); setPose(firstPose()); }
    if (quit) {
      setMsg('연습을 그만뒀어요. 다시 할까요?');
      renderPanel();
      return;
    }
    rewardRhythm();
  }

  function rewardRhythm() {
    const total = RH_CHART.length;
    const hits = RH.perfect + RH.good;
    const acc = total ? (RH.perfect + RH.good * 0.6) / total : 0;
    const comboBonus = Math.floor(RH.maxCombo / 5);
    const coins = RH.coins + comboBonus;
    const rank = (acc >= 0.92 && RH.miss === 0) ? 'S' : acc >= 0.75 ? 'A' : acc >= 0.5 ? 'B' : 'C';
    const growPts = 0.6 * RH.perfect + 0.32 * RH.good;

    S.coins += coins;
    S.prac++;
    S.sweat = clamp(S.sweat + 18, 0, 100);
    S.sore = clamp(S.sore + 2.2, 0, 100);
    S.hunger = clamp(S.hunger - 2, 0, 100);
    addExp(2);
    addTrait('study', 5);
    addGrow(growPts);
    if (hits >= total - 1) S.mood = clamp(S.mood + 4, 0, 100);
    else if (hits <= total / 2) S.mood = clamp(S.mood - 1, 0, 100);

    if (rank === 'S') {
      sfxClear(); flashGlow(); burst(50, 40, 18); hearts(50, 32, 5);
      setAnim('spin', 1050, () => setPose(princess() ? 'releve' : 'portdebras'));
      setTimeout(() => { if (!sleeping && !RH.active && now() - lastPoseAt > 3000) setPose(firstPose()); }, 3300);
    } else if (hits > 0) {
      sfxTap(); sparkles(50, 44, 8);
    }
    if (!crampOn() && S.sore > 42 && Math.random() < 0.26) triggerCramp();
    if (hits >= total - 2 && Math.random() < 0.18) spawnMess('shoe');

    const line = rank === 'S' ? pick(princess() ? PLINES.ok : LINES.practice_great)
      : hits >= total * 0.6 ? pick(princess() ? PLINES.ok : LINES.practice_ok)
        : pick(LINES.practice_flub);
    say(RH.miss === 0 ? '한 번도 안 놓쳤어! ' + line : line, { say: true, hold: 3400 });
    setMsg('연습 완료! PERFECT ' + RH.perfect + ' · 별사탕 +' + coins);
    toast('연습 완료! 별사탕 +' + coins);
    updateHUD();
    renderPanel();
    save();

    const evoPending = !S.crown && S.grow >= 100;
    if (!evoPending) {
      const snap = { perfect: RH.perfect, good: RH.good, miss: RH.miss, maxCombo: RH.maxCombo, coins: coins, growPts: growPts };    
      setTimeout(() => openResultSheet(rank, snap, total), 340);
    }
  }

  function openResultSheet(rank, r, total) {
    const emo = { S: '🌟', A: '✨', B: '💗', C: '🎀' }[rank] || '🎀';
    const line = {
      S: '완벽한 발레 스텝! 박수 받을 만해.',
      A: '아주 좋아요. 이 기세로 한 번 더!',
      B: '리듬이 붙었어요. 조금만 더!',
      C: '오늘은 몸이 리듬을 찾는 중이에요.'
    }[rank];
    const grow = Math.round(r.growPts * GROW_MULT);
    const row = (k, v, c) => '<div class="rhrow"><span class="rk ' + (c || '') + '">' + k + '</span><b>' + v + '</b></div>';
    openSheet({
      emoji: emo,
      title: '연습 결과 · ' + rank,
      sub: line,
      body: '<div class="rhres">' +
        row('PERFECT', r.perfect, 'pf') + row('GOOD', r.good, 'gd') +
        row('MISS', r.miss, 'ms') + row('최고 콤보', r.maxCombo) +
        row('별사탕', '+' + r.coins, 'cn') + row('성장 게이지', '+' + grow + '%', 'gw') +
        '</div>' +
        '<p class="center" style="font-size:9.5px;color:#a481bb;margin:2px 0 0">오늘 연습 ' + (S.prac) + '/5 · 음표 ' + total + '개</p>',
      btns: [
        { label: '한 번 더!', pri: true, fn: function () { closeSheet(); setTimeout(startRhythm, 240); } },
        {
          label: '그만두기', ghost: true, fn: function () {
            closeSheet();
            if (S.prac >= 5) finishSet(); else maybeAsk(0.3);
          }
        }
      ]
    });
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
    setAnim('spin', 1100, () => setPose(princess() ? 'releve' : 'portdebras'));
    setTimeout(() => { if (!sleeping && now() - lastPoseAt > 3100) setPose(firstPose()); }, 3400);
    setBanner('오늘 연습 완료!');
    $('#banner').classList.add('pop');
    setTimeout(() => $('#banner').classList.remove('pop'), 500);
    toast('5동작 완료! 별사탕 +8');
    setMsg('오늘 연습 완료! 별사탕 +8');
    save();
    setTimeout(() => { if (!sleeping) setBannerForTab(); }, 2200);
    say(pick(princess()
      ? ['오늘의 무대는 완벽했어. 박수는 나중에 받을게.', '공주의 하루는 이렇게 끝나. 뿌듯해.', '이 기품, 하루 만에 안 생기지. 계속 가자.']
      : ['해냈다! 취발러의 승리!', '오늘 레슨 완료! 다리야 고생했다.', '이 맛에 학원비 내는 거지!']), { say: true, hold: 3600 });
    maybeAsk(0.2);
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
    setAnim('eat', 560, () => setPose(princess() ? 'curtsy' : 'bonjour'));
    hearts(50, 36, 4);
    sparkles(56, 34, 4);
    sfxEat();
    spawnMess(item.group === 'drink' ? 'cup' : 'wrap');
    say(S.full >= 2 ? pick(LINES.full)
      : princess() && Math.random() < 0.5 ? pick(PRI.feed) : pick(item.line), { say: true, hold: 3000 });
    maybeAsk(0.1);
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
    maybeAsk(0.12);
    sparkles(50, 38, 10);
    hearts(50, 34, 2);
    floatText('상쾌!', 50, 24, '');
    sfxPet();
    say(pick(princess() ? PRI.wipe : LINES.wipe), { say: true, hold: 2600 });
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
    sfx('wash');
    setAnim('jump', 950, () => setPose(lastPose));
    say(pick(princess() ? PRI.bath : LINES.bath), { say: true, hold: 3000 });
    maybeAsk(0.12);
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
    if (princess()) { setView('p_rest'); setAnim('rest', 700, () => setAnim('idle')); }
    else setAnim('rest', 700, () => setAnim('idle'));
    S.sore = clamp(S.sore - 12, 0, 100);
    say(auto ? '심심해… 이불 속이 낫겠다.'
      : pick(princess() ? PRI.nap : LINES.nap), { say: true, hold: 3200 });
    if (princess()) setTimeout(() => { if (sleeping) say('토슈즈 리본… 이렇게 매만지면 편해.', { say: true, hold: 3000 }); }, 3600);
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
    setPose(firstPose());
    hearts(50, 34, 2);
    sparkles(50, 40, 6);
    say(pick(princess() ? PRI.wake : LINES.wake), { say: true, hold: 2800 });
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
    if (S.crown) return pick(PRI.pet);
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
    const lesson = S.crown ? '발레왕국 슈가 공주' : '취발러 슈가를 키워줘';
    setBanner({
      feed: '뭐 먹을까?',
      lesson: lesson,
      care: '씻고 치우고',
      closet: '옷장 & 도감'
    }[UI.tab] || lesson);
  }
  function setMsg(text) { const el = $('#msgText'); if (el) el.textContent = text; }

  /* ---------------- 패널 ---------------- */
  const panel = $('#panel');
  const UI = { tab: 'lesson', seg: 'closet' };

  function renderLesson() {
    const T = poseSet();
    const P = sleeping ? { name: '낮잠', sub: '', sprite: princess() ? 'p_rest' : 'front' } : (T[lastPose] || T[firstPose()]);
    let dots = '';
    for (let i = 0; i < 5; i++) dots += `<i class="${i < S.prac ? 'on' : ''}"></i>`;
    const hint = sleeping ? '토슈즈 매만지며 쉬는 중' :
      RH.active ? '음표에 맞춰 스텝 중! 🎵' :
        crampOn() ? '지금은 다리에 쥐가 났어요' :
          S.full >= 2 ? '배불러서 동작이 잘 안 나와요' :
            S.hunger < 14 ? '배고파서 연습이 안 돼요' : '음표에 맞춰 스텝!';
    panel.innerHTML =
      `<div class="pracrow">
        <div class="pnow">
          <img src="${assetUrl(P.sprite, S.outfit)}" alt="${P.name}">
          <span>${P.name}<br><em style="font-style:normal;font-size:8.5px;color:#a0708c">${hint}</em></span>
        </div>
        <div class="pdots">${dots}</div>
      </div>
      <button class="bigbtn" id="pracBtn" type="button"${RH.active ? ' disabled' : ''}>
        <span class="bl"><span class="be">🎵</span>${RH.active ? '연습 중…' : '무대 연습 시작'}</span>
        <em>${RH.active ? '판정선에 맞춰 탭!' : '음표 10개 · 3/4 왈츠 리듬'}</em>
      </button>`;
    $('#pracBtn').addEventListener('click', startRhythm);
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
      <button data-seg="dex" class="${UI.seg === 'dex' ? 'on' : ''}" type="button">📖 도감 ${S.dex.length + (S.titles.length ? 1 : 0)}/5</button>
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
        `<div class="hintline"><img class="hint-ico" src="assets/img/ribbon.png" alt="">${S.crown ? '공주님은 이 드레스가 제일 마음에 든대요 👑' : '연습으로 레벨이 오르면 새 옷이 열려요.'}</div>`;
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
        `<button class="dcard pcard${S.titles.length ? '' : ' lock'}${S.crown ? ' new' : ''}" data-dex="princess" type="button">
          <span class="de">${S.titles.length ? '👑' : '❔'}</span>
          <span class="dn pdn">${S.titles.length ? '발레왕국 슈가 공주' : '최종 엔딩 · ???'}</span>
          <span class="dt">${S.titles.length ? S.titles.slice(-2).map(t => titleOf(t.evo) + ' · ' + t.gen + '세대').join(' / ') + (S.titles.length > 2 ? ' 외 ' + (S.titles.length - 2) : '') : '2단계 성장을 한 번 더 채우면'}</span>
        </button>` +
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
    if (k === 'princess') {
      const has = S.titles.length;
      openSheet({
        emoji: has ? '👑' : '❔',
        title: has ? CROWN.name : '아직 만나지 못한 최종 엔딩',
        sub: has ? `공주 칭호 ${has}개` : '성장 게이지를 두 번 채우면 열려요',
        crown: has > 0,
        body: has
          ? `<p class="center"><img class="dximg" src="assets/img/princess_front.png" alt="발레왕국 슈가 공주"></p>` +
            `<p class="center crown-name">${CROWN.line} — 발레왕국 슈가 공주</p>` +
            `<div class="titles">` + S.titles.map(t =>
              `<p><b>👑 ${titleOf(t.evo)}</b><br>${t.gen}세대 · ${EVOS[t.evo].emoji} ${EVOS[t.evo].short} 슈가에서</p>`).join('') + `</div>`
          : `<p>1차 진화(성격) 뒤 <b>성장 게이지를 한 번 더</b> 채우면 대관식이 열려요.</p><p style="font-size:9.5px;color:#a481bb">성격에 따라 공주 칭호가 달라집니다.</p>`,
        btns: [{ label: '닫기', pri: true, fn: closeSheet }]
      });
      return;
    }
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
    if (S.crown) { toast('공주님은 지금 드레스가 제일 좋대요 👑'); return; }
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
    if (UI.tab === tab || RH.active) return;
    touch();
    UI.tab = tab;
    $$('.tab').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    setBannerForTab();
    if (!sleeping) { lastPose = firstPose(); setView(poseSet()[lastPose].sprite); setAnim('idle'); }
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
    requestAnimationFrame(() => { placeBadges(); placeAcc(); });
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
    if (AU) {
      AU.setMuted(!!S.mute);
      if (!S.mute) AU.unlock().then(() => sfx('tap'));
    }
    toast(S.mute ? '소리를 껐어요' : '♪ 오르골 왈츠를 켰어요');
  });
  paintSnd();

  // 모바일 브라우저 정책: 첫 사용자 터치에서 AudioContext를 깨우고 왈츠를 시작
  // (잠금·앱 전환으로 컨텍스트가 멈추면 다음 터치에서 다시 깨웁니다)
  function armAudio() {
    if (!AU) return;
    AU.setMuted(!!S.mute);
    if (S.mute) return;
    if (!AU.isRunning() || !AU.isMusicOn()) AU.unlock();
  }
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev =>
    document.addEventListener(ev, armAudio, { passive: true }));

  let touchX = null;
  stage.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (touchX == null || RH.active) { touchX = null; return; }
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) < 50) return;
    const order = ['feed', 'lesson', 'care', 'closet'];
    const i = order.indexOf(UI.tab);
    const n = clamp(i + (dx < 0 ? 1 : -1), 0, 3);
    setTab(order[n]);
  }, { passive: true });

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (RH.active) { finishRhythm(true); return; }
      closeSheet(); return;
    }
    if (RH.active) {
      if (e.code === 'Space' || e.code === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); tapLane(1); return; }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); tapLane(0); return; }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); tapLane(2); return; }
      return;
    }
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (UI.tab === 'lesson') startRhythm();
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
    if (document.hidden || sleeping || RH.active) return;
    const r = Math.random();
    if (r < 0.34 && S.hunger < 30) say(pick(LINES.hungry), { say: true, hold: 3200 });
    else if (r < 0.5 && S.sweat >= 60) say(pick(LINES.sweaty), { say: true, hold: 3200 });
    else if (r < 0.62 && crampOn()) say(pick(LINES.cramp), { say: true, hold: 3200 });
    else if (r < 0.74 && messes.length) say(pick(LINES.dirty), { say: true, hold: 3200 });
    else if (r < 0.84 && S.full >= 2) say(pick(LINES.full), { say: true, hold: 3200 });
    else if (r < 0.9 && S.mood < 34) say(pick(LINES.tired), { say: true, hold: 3200 });
    else if (r < 0.94 && S.sore > 72) say(pick(LINES.sore), { say: true, hold: 3200 });
    else if (r < 0.975 && princess()) say(pick(PLINES.idle), { say: true, hold: 3400 });
  }, 14000);

  setInterval(() => {
    if (document.hidden || sleeping || RH.active) return;
    if (now() - lastAct > 150000) startNap(true);
  }, 20000);

  setInterval(() => {
    if (!sleeping) return;
    spawnZ();
  }, 1500);

  setInterval(() => {
    if (document.hidden || sleeping || RH.active) return;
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
    setPose(firstPose());
    setTimeout(() => {
      if (S.crown) {
        say(pick(PLINES.hello), { say: true, hold: 5200 });
        S.plays++;
      } else if (S.plays === 0) {
        say('어서 와! 나는 슈가야. 나를 콕 누르면 쓰다듬는 거야 🫶', { say: true, hold: 5400 });
        S.plays++;
      } else {
        const h = new Date().getHours();
        const greet = h < 11 ? '좋은 아침! 오늘도 바 잡으러 왔어.' : h < 18 ? '왔어? 오늘 연습 몇 개 할까?' : '저녁에도 연습실에 오다니, 대단해.';
        say(greet, { say: true, hold: 4200 });
      }
      save();
      if (S.grow >= 100 && !S.evo && !S.crown) checkEvoSoon();
    }, 900);
    save();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (RH.active) finishRhythm(true);
      return;
    }
    decay();
    updateHUD();
    renderPanel();
    if (S.grow >= 100 && !S.evo && !S.crown) checkEvoSoon();
  });

  boot();
})();
