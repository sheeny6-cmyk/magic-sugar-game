/* art.js — 픽셀 아트 렌더러 (슈가 · 연습실 · 아이템) */
(function (g) {
  'use strict';

  const PAL = {
    ink: '#5b3a67',
    ink2: '#7a4f7f',
    wall: '#e8dcf6',
    wall2: '#e1d3f2',
    wall3: '#d7c7ee',
    trim: '#c3aede',
    floor: '#f3d7b6',
    floor2: '#ecc9a4',
    floorLine: '#dcb08a',
    sky1: '#a9dbf6',
    sky2: '#cfeefd',
    sky3: '#eefaff',
    cloud: '#ffffff',
    castle: '#bcaee2',
    castleD: '#a596cf',
    castleW: '#cbbfeb',
    winFrame: '#c8b2e6',
    winFrameD: '#a28bc8',
    barre: '#e0ad75',
    barreD: '#bb8552',
    barreL: '#f4cb96',
    stand: '#bdaed8',
    standD: '#9d8ac0',
    poster: '#fbe0ee',
    posterD: '#f2cade',
    posterInk: '#cf8fba',
    bag: '#f7a9cf',
    bagD: '#dd7cb0',
    bagL: '#ffd2e6',
    bottle: '#c6ebf6',
    bottleD: '#93cada',
    skin: '#ffe2cb',
    skin2: '#f8cfb2',
    skin3: '#ebae90',
    hair: '#8b5c40',
    hairD: '#6d412a',
    hairL: '#ac7852',
    eye: '#4b2b3c',
    blush: '#ffa3bf',
    mouth: '#d4637f',
    tights: '#fffaff',
    tightsD: '#e8dcf1',
    shoe: '#f7a0c4',
    shoeD: '#db7099',
    gold: '#ffd76e'
  };

  function mk(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    return c;
  }

  const A = {
    px(c, x, y, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); },
    rect(c, x, y, w, h, col) {
      c.fillStyle = col;
      c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    },
    ell(c, cx, cy, rx, ry, col) {
      if (rx <= 0 || ry <= 0) return;
      c.fillStyle = col;
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        const dy = (y + 0.5 - cy) / ry;
        if (Math.abs(dy) > 1) continue;
        const w = rx * Math.sqrt(1 - dy * dy);
        const x0 = Math.round(cx - w), x1 = Math.round(cx + w);
        if (x1 > x0) c.fillRect(x0, y, x1 - x0, 1);
      }
    },
    line(c, x0, y0, x1, y1, col, th) {
      const t = th || 2;
      const dx = x1 - x0, dy = y1 - y0;
      const n = Math.max(Math.abs(dx), Math.abs(dy));
      const r = (t - 1) / 2;
      for (let i = 0; i <= n; i++) {
        const p = n ? i / n : 0;
        const x = x0 + dx * p, y = y0 + dy * p;
        if (r > 0) A.ell(c, x, y, r, r, col);
        else A.px(c, x, y, col);
      }
    },
    limb(c, x0, y0, x1, y1, w0, w1, col) {
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      A.poly(c, [
        [x0 + nx * w0 / 2, y0 + ny * w0 / 2],
        [x1 + nx * w1 / 2, y1 + ny * w1 / 2],
        [x1 - nx * w1 / 2, y1 - ny * w1 / 2],
        [x0 - nx * w0 / 2, y0 - ny * w0 / 2]
      ], col);
      A.ell(c, x0, y0, w0 / 2, w0 / 2, col);
      A.ell(c, x1, y1, w1 / 2, w1 / 2, col);
    },
    poly(c, pts, col) {
      c.fillStyle = col;
      let minY = Infinity, maxY = -Infinity;
      pts.forEach(p => { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
      for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
        const xs = [];
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i], b = pts[(i + 1) % pts.length];
          if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
            xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
          }
        }
        xs.sort((m, n) => m - n);
        for (let i = 0; i + 1 < xs.length; i += 2) {
          const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
          if (x1 > x0) c.fillRect(x0, y, x1 - x0, 1);
        }
      }
    },
    outline(canvas, col) {
      const ctx = canvas.getContext('2d');
      const w = canvas.width, h = canvas.height;
      const img = ctx.getImageData(0, 0, w, h);
      const d = img.data;
      const src = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) src[i] = d[i * 4 + 3] > 0 ? 1 : 0;
      const hex = col.replace('#', '');
      const R = parseInt(hex.slice(0, 2), 16), G = parseInt(hex.slice(2, 4), 16), B = parseInt(hex.slice(4, 6), 16);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (src[i]) continue;
          const near = (x > 0 && src[i - 1]) || (x < w - 1 && src[i + 1]) ||
            (y > 0 && src[i - w]) || (y < h - 1 && src[i + w]);
          if (near) { const j = i * 4; d[j] = R; d[j + 1] = G; d[j + 2] = B; d[j + 3] = 255; }
        }
      }
      ctx.putImageData(img, 0, 0);
    }
  };

  /* ---------------- 의상 ---------------- */
  const OUTFITS = [
    { name: '라일락 튀튀', leo: '#bda2ec', leoD: '#9d7fd6', leoL: '#ded0f8', tutu: '#fdc6df', tutuD: '#f2a3c9', tutuL: '#ffe8f3', lv: 1 },
    { name: '민트 튀튀', leo: '#a4dcc6', leoD: '#82bfaa', leoL: '#cdf0e2', tutu: '#c4e8d8', tutuD: '#a3d3bd', tutuL: '#eaf9f1', lv: 2 },
    { name: '로즈 스완', leo: '#f2a8bf', leoD: '#d6809f', leoL: '#ffcedd', tutu: '#ffc4d2', tutuD: '#f29eb4', tutuL: '#ffe6ec', lv: 3 },
    { name: '별빛 튀튀', leo: '#98aded', leoD: '#778bd3', leoL: '#c8d2f9', tutu: '#c9d3fd', tutuD: '#a4b3f0', tutuL: '#e9eeff', lv: 4, star: true },
    { name: '화이트 스완', leo: '#f7f2ff', leoD: '#dbcfee', leoL: '#ffffff', tutu: '#fefaff', tutuD: '#e8ddf4', tutuL: '#ffffff', lv: 5, star: true }
  ];

  /* ---------------- 포즈 ----------------
     arms: [어깨x,어깨y, 팔꿈치x,팔꿈치y, 손x,손y]  (L=왼쪽(뒤), R=오른쪽(앞))
     legs: [엉덩이x,엉덩이y, 무릎x,무릎y, 발목x,발목y, 발끝x,발끝y]
  */
  const POSES = {
    bonjour: {
      key: 'bonjour', name: '봉쥬르', motto: '인사',
      arms: [[33, 48, 26, 55, 31, 58], [47, 48, 54, 55, 49, 58]],
      legs: [[36, 72, 36, 90, 36, 104, 34, 107], [44, 72, 44, 90, 44, 104, 46, 107]],
      head: { dx: 0, dy: 1 }, lean: 0
    },
    plie: {
      key: 'plie', name: '플리에', motto: '무릎 굽히기',
      arms: [[33, 49, 26, 58, 34, 61], [47, 49, 54, 58, 46, 61]],
      legs: [[36, 74, 29, 90, 27, 103, 24, 105], [44, 74, 51, 90, 53, 103, 56, 105]],
      head: { dx: 0, dy: 3 }, lean: 0
    },
    tendu: {
      key: 'tendu', name: '탕뒤', motto: '발 뻗기',
      arms: [[33, 47, 22, 46, 13, 45], [47, 47, 58, 46, 67, 45]],
      legs: [[36, 72, 37, 90, 37, 104, 35, 107], [43, 72, 54, 87, 66, 93, 74, 94]],
      head: { dx: 2, dy: 0 }, lean: 1
    },
    arabesque: {
      key: 'arabesque', name: '아라베스크', motto: '한 다리로',
      arms: [[34, 46, 22, 37, 13, 30], [48, 48, 58, 56, 66, 54]],
      legs: [[36, 72, 36, 90, 36, 104, 34, 107], [44, 70, 57, 67, 70, 59, 77, 54]],
      head: { dx: -2, dy: 0 }, lean: -1
    },
    portdebras: {
      key: 'portdebras', name: '포르 드 브라', motto: '팔 우아하게',
      arms: [[33, 48, 24, 40, 16, 35], [47, 48, 56, 40, 64, 35]],
      legs: [[36, 72, 36, 90, 36, 104, 34, 107], [44, 72, 44, 90, 44, 104, 46, 107]],
      head: { dx: 0, dy: 0 }, lean: 0
    }
  };
  const POSE_KEYS = Object.keys(POSES);

  function drawSugar(poseKey, outfitIdx, opts) {
    const o = OUTFITS[outfitIdx] || OUTFITS[0];
    const P = POSES[poseKey] || POSES.bonjour;
    const opt = opts || {};
    const sil = opt.silhouette;
    const blink = !!opt.blink;
    const W = 80, H = 118;
    const c = mk(W, H);
    const x = c.getContext('2d');
    const C = k => sil ? '#6c4d90' : k;

    const lean = P.lean || 0;
    const hy = P.head.dy || 0;
    const dx = (P.head.dx || 0) + lean;
    const legs = P.legs;
    const armL = P.arms[0], armR = P.arms[1];

    /* 뒤쪽 팔 */
    A.limb(x, armL[0], armL[1], armL[2], armL[3], 5.6, 4.6, C(PAL.skin2));
    A.limb(x, armL[2], armL[3], armL[4], armL[5], 4.6, 3.2, C(PAL.skin2));
    A.ell(x, armL[4], armL[5], 2.2, 2.2, C(PAL.skin2));

    /* 뒤쪽 다리 */
    const bl = legs[1];
    A.limb(x, bl[0], bl[1], bl[2], bl[3], 7, 5.4, C(PAL.tights));
    A.limb(x, bl[2], bl[3], bl[4], bl[5], 5.4, 4, C(PAL.tights));
    if (!sil) {
      A.limb(x, bl[0] - 2.2, bl[1] + 1, bl[2] - 2.2, bl[3] + 1, 2, 1.4, PAL.tightsD);
      A.limb(x, bl[2] - 1.6, bl[3] + 1, bl[4] - 1.6, bl[5] + 1, 1.6, 1.2, PAL.tightsD);
    }
    A.limb(x, bl[4], bl[5], bl[6], bl[7], 4.4, 2, C(PAL.shoeD));

    /* 앞 다리 */
    const fl = legs[0];
    A.limb(x, fl[0], fl[1], fl[2], fl[3], 7, 5.4, C(PAL.tights));
    A.limb(x, fl[2], fl[3], fl[4], fl[5], 5.4, 4, C(PAL.tights));
    if (!sil) {
      A.limb(x, fl[0] - 2.2, fl[1] + 1.5, fl[2] - 2.2, fl[3] + 1.5, 2, 1.4, PAL.tightsD);
      A.limb(x, fl[2] - 1.6, fl[3] + 1.4, fl[4] - 1.6, fl[5] + 1.4, 1.6, 1.2, PAL.tightsD);
    }
    A.limb(x, fl[4], fl[5], fl[6], fl[7], 4.6, 2, C(PAL.shoe));
    if (!sil) {
      A.px(x, fl[6] - 2, fl[7] - 4, PAL.shoeD);
      A.px(x, fl[6] + 2, fl[7] - 4, PAL.shoeD);
      A.px(x, fl[6], fl[7] - 5, PAL.shoeD);
      A.px(x, fl[6], fl[7] - 4, PAL.shoeD);
    }

    /* 튀튀 */
    A.ell(x, 40, 72, 21, 7, C(o.tutuD));
    A.ell(x, 40, 69.5, 21, 6.6, C(o.tutu));
    A.ell(x, 40, 67, 15.6, 5, C(o.tutuL));
    // 밑단 스캘럽
    for (let i = -4; i <= 4; i++) {
      A.ell(x, 40 + i * 4.3, 75.2 - Math.abs(i) * 0.4, 2.2, 1.5, C(o.tutu));
    }
    if (!sil) {
      for (let i = -4; i <= 4; i++) A.px(x, 40 + i * 4.4, 75.4 - Math.abs(i) * 0.42, '#fff6fb');
      for (let i = -3; i <= 3; i++) A.line(x, 40 + i * 2.3, 65, 40 + i * 4.9, 74, o.tutuD, 1);
      A.rect(x, 34, 60, 12, 4, o.leoD);
      A.rect(x, 34, 60, 12, 1.5, o.leoL);
      if (o.star) {
        A.px(x, 26, 70, '#fff8d4'); A.px(x, 53, 72, '#fff8d4'); A.px(x, 34, 75, '#fff8d4'); A.px(x, 47, 74, '#fff8d4');
      }
    }

    /* 몸통 */
    if (!sil) {
      A.poly(x, [[33, 47], [47, 47], [47, 55], [45, 62], [35, 62], [33, 55]], o.leo);
      A.poly(x, [[33, 47], [37.5, 47], [36.5, 62], [35, 62], [33, 55]], o.leoD);
      A.line(x, 45.5, 49, 45.5, 57, o.leoL, 1);
      // 브이 목선
      A.poly(x, [[36.5, 47], [43.5, 47], [40, 52.5]], PAL.skin);
      // 어깨끈
      A.line(x, 36.4, 46.5, 36.4, 42.5, o.leoD, 2.2);
      A.line(x, 43.6, 46.5, 43.6, 42.5, o.leoD, 2.2);
    } else {
      A.poly(x, [[33, 47], [47, 47], [45, 62], [35, 62]], C(o.leo));
    }

    /* 앞쪽 팔 */
    A.limb(x, armR[0], armR[1], armR[2], armR[3], 5.6, 4.6, C(PAL.skin));
    A.limb(x, armR[2], armR[3], armR[4], armR[5], 4.6, 3.2, C(PAL.skin));
    A.ell(x, armR[4], armR[5], 2.3, 2.3, C(PAL.skin));
    if (!sil) {
      A.px(x, armR[4] - 2, armR[5] - 1, PAL.shoe);
      A.px(x, armR[4] + 2, armR[5] - 1, PAL.shoe);
    }

    /* 목 */
    A.rect(x, 37 + dx * .4, 41.5 + hy, 6, 6, C(PAL.skin2));

    /* 머리 */
    const hx = 40 + dx, hyy = 30 + hy;

    A.ell(x, hx, hyy - 0.5, 14.8, 13.8, C(PAL.hairD));       // 뒷머리
    A.ell(x, hx, hyy - 4.5, 14.2, 10.8, C(PAL.hair));         // 머리카락(윗부분)
    A.ell(x, hx, hyy + 2.2, 13.2, 12.2, C(PAL.skin));         // 얼굴
    if (!sil) A.ell(x, hx, hyy + 10.5, 9.5, 3.2, PAL.skin2);  // 턱 그림자

    // 앞머리 숭숭
    A.ell(x, hx - 8.6, hyy - 6.8, 4.6, 4.4, C(PAL.hair));
    A.ell(x, hx - 3.2, hyy - 8.2, 3.2, 3.2, C(PAL.hair));
    A.ell(x, hx + 3.2, hyy - 8.2, 3.2, 3.2, C(PAL.hair));
    A.ell(x, hx + 8.6, hyy - 6.8, 4.6, 4.4, C(PAL.hair));
    if (!sil) {
      A.poly(x, [[hx - 12, hyy - 9], [hx - 5, hyy - 13], [hx + 5, hyy - 13], [hx + 1, hyy - 10], [hx - 6, hyy - 7]], PAL.hairL);
      A.ell(x, hx - 13.8, hyy + 4.5, 2.2, 5.6, PAL.hair);
      A.ell(x, hx + 13.8, hyy + 4.5, 2.2, 5.6, PAL.hair);
    }

    // 헤어밴드
    A.poly(x, [[hx - 12.9, hyy - 9.4], [hx - 11.6, hyy - 12.8], [hx + 11.6, hyy - 12.8], [hx + 12.9, hyy - 9.4],
      [hx + 12.1, hyy - 8.4], [hx - 12.1, hyy - 8.4]], sil ? C(PAL.hair) : '#f28cbe');
    if (!sil) {
      A.poly(x, [[hx - 10.6, hyy - 12.2], [hx + 10.6, hyy - 12.2], [hx + 11.2, hyy - 11.3], [hx - 11.2, hyy - 11.3]], '#ffb2d6');
      // 옆 리본
      A.ell(x, hx + 13.2, hyy - 13.4, 2.2, 1.5, '#f084b9');
      A.ell(x, hx + 13.2, hyy - 11.9, 2.2, 1.5, '#f084b9');
      A.px(x, hx + 12.6, hyy - 12.7, '#d6669c');
    }

    // 번
    A.ell(x, hx, hyy - 19, 7.2, 6.4, C(PAL.hair));
    if (!sil) {
      A.ell(x, hx, hyy - 20, 4.4, 3.2, PAL.hairL);
      A.ell(x, hx, hyy - 15, 6.8, 1.5, '#f28cbe');
    }

    // 얼굴
    if (!sil) {
      const ey = hyy + 4.2;
      if (blink) {
        A.rect(x, hx - 7.5, ey, 5, 1.2, PAL.eye);
        A.rect(x, hx + 2.5, ey, 5, 1.2, PAL.eye);
        A.rect(x, hx - 8, ey - 1, 2, 1, '#8f6a80');
        A.rect(x, hx + 6, ey - 1, 2, 1, '#8f6a80');
      } else {
        A.ell(x, hx - 5.6, ey, 3.1, 3.9, PAL.eye);
        A.ell(x, hx + 5.6, ey, 3.1, 3.9, PAL.eye);
        A.rect(x, hx - 8.2, ey - 1.5, 2.2, 2.4, '#ffffff');
        A.rect(x, hx - 8.2, ey + 1, 1.2, 1.2, '#ffffff');
        A.rect(x, hx + 5, ey - 1.5, 2.2, 2.4, '#ffffff');
        A.rect(x, hx + 5, ey + 1, 1.2, 1.2, '#ffffff');
        A.rect(x, hx - 7, ey + 3, 3, 1, '#8a5468');
        A.rect(x, hx + 4, ey + 3, 3, 1, '#8a5468');
      }
      A.rect(x, hx - 7.5, ey - 6, 3.5, 1, PAL.hairD);
      A.rect(x, hx + 4, ey - 6, 3.5, 1, PAL.hairD);
      A.ell(x, hx - 9.8, ey + 3.8, 2.6, 1.7, PAL.blush);
      A.ell(x, hx + 9.8, ey + 3.8, 2.6, 1.7, PAL.blush);
      // 웃는 입
      A.px(x, hx - 2, ey + 6, PAL.mouth);
      A.px(x, hx - 1, ey + 7, PAL.mouth);
      A.px(x, hx, ey + 7, PAL.mouth);
      A.px(x, hx + 1, ey + 7, PAL.mouth);
      A.px(x, hx + 2, ey + 6, PAL.mouth);
    }

    if (!sil) A.outline(c, opt.outline || PAL.ink);
    return c;
  }

  /* ---------------- 연습실 ---------------- */
  function drawRoom(W, H) {
    const c = mk(W, H);
    const x = c.getContext('2d');
    const floorY = Math.round(H * 0.665);

    A.rect(x, 0, 0, W, floorY, PAL.wall);
    A.rect(x, 0, 0, W, Math.round(floorY * 0.18), PAL.wall2);
    A.rect(x, 0, Math.round(floorY * 0.58), W, floorY - Math.round(floorY * 0.58), PAL.wall3);

    // 벽지 도트
    x.fillStyle = 'rgba(150,120,195,.11)';
    for (let yy = 7; yy < floorY - 8; yy += 10) {
      for (let xx = ((yy / 10) % 2 ? 6 : 11); xx < W; xx += 12) x.fillRect(xx, yy, 1, 1);
    }
    // 몰딩
    A.rect(x, 0, floorY - 8, W, 3, PAL.trim);
    A.rect(x, 0, floorY - 5, W, 1, '#b096cf');

    // 창문
    const wW = Math.min(48, Math.round(W * 0.26));
    const wTop = Math.round(H * 0.06);
    const wH = Math.round(floorY * 0.62);
    drawWindow(x, 6, wTop, wW, wH);
    drawWindow(x, W - 6 - wW, wTop, wW, wH);

    // 포스터
    const pw = 28, ph = Math.round(H * 0.19);
    const px0 = Math.round(W * 0.31), py0 = Math.round(H * 0.135);
    A.rect(x, px0, py0, pw, ph, PAL.posterD);
    A.rect(x, px0 + 2, py0 + 2, pw - 4, ph - 4, PAL.poster);
    // 포스터: 하트 그림
    const hcx = px0 + pw / 2, hcy = py0 + ph * 0.45;
    const HR = [
      '.XX..XX.',
      'XXXXXXXX',
      'XXXXXXXX',
      'XXXXXXXX',
      '.XXXXXX.',
      '..XXXX..',
      '...XX...'
    ];
    HR.forEach((row, ry) => {
      row.split('').forEach((ch, rx) => {
        if (ch === 'X') A.rect(x, hcx - 8 + rx * 2, hcy - 7 + ry * 2, 2, 2, '#eda6c6');
      });
    });
    A.rect(x, hcx - 6, hcy - 5, 2, 2, '#ffd9e8');
    A.rect(x, hcx - 4, hcy - 5, 2, 2, '#ffd9e8');
    A.px(x, hcx - 11, hcy - 8, PAL.posterInk);
    A.px(x, hcx - 10, hcy - 8, PAL.posterInk); A.px(x, hcx - 11, hcy - 7, PAL.posterInk);
    A.px(x, hcx + 9, hcy + 4, PAL.posterInk);
    A.px(x, hcx + 8, hcy + 4, PAL.posterInk); A.px(x, hcx + 9, hcy + 5, PAL.posterInk);

    // 바닥
    A.rect(x, 0, floorY, W, H - floorY, PAL.floor);
    A.rect(x, 0, floorY, W, 2, '#dcb693');
    for (let i = 1; i <= 4; i++) {
      const yy = floorY + (H - floorY) * (i / 5);
      A.rect(x, 0, Math.round(yy), W, 1, PAL.floorLine);
    }
    // 원근 마루선
    x.strokeStyle = 'rgba(198,154,116,.5)';
    x.lineWidth = 1;
    for (let i = -3; i <= 3; i++) {
      const bx = W / 2 + i * W * 0.21;
      x.beginPath();
      x.moveTo(W / 2 + (bx - W / 2) * 0.2, floorY);
      x.lineTo(bx, H);
      x.stroke();
    }

    // 바 (barre)
    const by = Math.round(floorY - H * 0.155);
    [Math.round(W * 0.14), Math.round(W * 0.5), Math.round(W * 0.86)].forEach(sx2 => {
      A.rect(x, sx2 - 1, by, 3, floorY - by + 1, PAL.standD);
      A.rect(x, sx2, by, 2, floorY - by, PAL.stand);
      A.rect(x, sx2 - 3, floorY - 4, 7, 4, PAL.standD);
      A.rect(x, sx2 - 2, floorY - 3, 5, 2, PAL.stand);
    });
    A.rect(x, 0, by, W, 3, PAL.barreD);
    A.rect(x, 0, by, W, 2, PAL.barre);
    A.rect(x, 0, by, W, 1, PAL.barreL);

    // 수건
    const tx = Math.round(W * 0.705);
    A.rect(x, tx, by + 2, 16, 15, '#fdf8ff');
    A.rect(x, tx, by + 2, 16, 2, '#efe4f9');
    A.rect(x, tx + 7, by + 4, 1, 13, '#eee2f6');
    A.rect(x, tx, by + 15, 16, 1, '#e2d4ee');
    for (let i = 0; i < 4; i++) A.rect(x, tx + 1 + i * 4, by + 16, 2, 2, '#fdf8ff');

    // 가방
    const bgW = 40, bgH = 28;
    const bgX = W - bgW - 7, bgY = H - bgH - 9;
    A.rect(x, bgX, bgY + 5, bgW, bgH - 5, PAL.bagD);
    A.rect(x, bgX + 1, bgY + 6, bgW - 2, bgH - 7, PAL.bag);
    A.rect(x, bgX + 1, bgY + 6, bgW - 2, 3, PAL.bagL);
    A.ell(x, bgX + bgW / 2, bgY + 4, 8, 3.4, PAL.bagD);
    A.rect(x, bgX + bgW / 2 - 7, bgY + 1, 14, 3, PAL.bagD);
    A.rect(x, bgX + bgW / 2 - 6, bgY + 2, 12, 1, PAL.bagL);
    // 리본
    const bcx = bgX + bgW / 2;
    A.ell(x, bcx - 5, bgY + 15, 4.2, 3, '#f2a6c9');
    A.ell(x, bcx + 5, bgY + 15, 4.2, 3, '#f2a6c9');
    A.ell(x, bcx - 5, bgY + 15, 2.2, 1.5, '#ffd9e9');
    A.ell(x, bcx + 5, bgY + 15, 2.2, 1.5, '#ffd9e9');
    A.rect(x, bcx - 1.5, bgY + 13, 3, 5, '#c2628f');

    // 물병
    const boX = W - 13, boY = H - 38;
    A.rect(x, boX, boY, 7, 16, PAL.bottleD);
    A.rect(x, boX + 1, boY + 2, 5, 13, PAL.bottle);
    A.rect(x, boX + 1, boY - 2, 5, 3, '#8fc4d8');
    A.px(x, boX + 2, boY + 6, '#ffffff');
    A.px(x, boX + 2, boY + 7, '#ffffff');
    A.px(x, boX + 2, boY + 8, '#ffffff');

    return c;
  }

  function drawWindow(x, wx, wy, ww, wh) {
    A.rect(x, wx, wy + 8, ww, wh - 8, PAL.winFrameD);
    A.rect(x, wx + 2, wy + 10, ww - 4, wh - 10, PAL.winFrame);
    const cx = wx + ww / 2;
    A.ell(x, cx, wy + 9, ww / 2, ww * 0.44, PAL.winFrameD);
    A.ell(x, cx, wy + 9, ww / 2 - 2, ww * 0.44 - 2, PAL.winFrame);

    const gx = wx + 4, gy = wy + 12, gw = ww - 8, gh = wh - 15;
    // 하늘
    A.rect(x, gx, gy, gw, gh, PAL.sky2);
    A.ell(x, cx, gy + 2, gw / 2, gw * 0.38, PAL.sky2);
    A.rect(x, gx, gy, gw, Math.round(gh * 0.55), PAL.sky3);
    A.ell(x, cx, gy + 2, gw / 2 - 1, gw * 0.36, PAL.sky3);

    // 구름
    A.ell(x, gx + gw * 0.26, gy + gh * 0.22, 5, 2.6, PAL.cloud);
    A.ell(x, gx + gw * 0.38, gy + gh * 0.19, 3.4, 2, PAL.cloud);
    A.ell(x, gx + gw * 0.76, gy + gh * 0.38, 3.6, 2, PAL.cloud);

    // 성
    const gb = gy + gh;           // 유리 아래
    const baseY = gb - Math.round(gh * 0.20);
    A.rect(x, gx, baseY + 10, gw, gb - baseY - 10, PAL.castleW);
    // 왼쪽 탑
    A.poly(x, [[gx + 2, baseY + 12], [gx + 2, baseY - 6], [gx + 7, baseY - 16], [gx + 12, baseY - 6], [gx + 12, baseY + 12]], PAL.castle);
    A.rect(x, gx + 5, baseY - 4, 2, 4, PAL.castleD);
    // 가운데 성벽 + 큰 탑
    A.rect(x, gx + 12, baseY + 2, gw - 18, gb - baseY - 2, PAL.castleW);
    A.poly(x, [[gx + 18, baseY + 3], [gx + 18, baseY - 14], [gx + 23, baseY - 24], [gx + 28, baseY - 14], [gx + 28, baseY + 3]], PAL.castle);
    A.rect(x, gx + 21, baseY - 8, 2, 5, PAL.castleD);
    // 오른쪽 탑
    A.poly(x, [[gx + gw - 12, baseY + 12], [gx + gw - 12, baseY - 2], [gx + gw - 8, baseY - 11], [gx + gw - 4, baseY - 2], [gx + gw - 4, baseY + 12]], PAL.castle);
    // 창문 불빛
    A.px(x, gx + 6, baseY + 4, '#ffe9b8'); A.px(x, gx + 22, baseY - 2, '#ffe9b8');
    A.px(x, gx + gw - 8, baseY + 5, '#ffe9b8');

    // 창틀
    A.rect(x, cx - 1, gy, 2, gh, PAL.winFrameD);
    A.rect(x, gx, gy + gh * 0.42, gw, 2, PAL.winFrameD);
    A.rect(x, wx - 2, wy + wh - 4, ww + 4, 3, PAL.winFrameD);
    A.rect(x, wx - 3, wy + wh - 1, ww + 6, 1, '#8f79b5');
  }

  /* ---------------- 아이템 ---------------- */
  function drawItem(kind) {
    const c = mk(20, 20);
    const x = c.getContext('2d');
    if (kind === 'aa' || kind === 'latte' || kind === 'vanilla') {
      const liquid = kind === 'aa' ? '#8a5230' : kind === 'latte' ? '#c8956a' : '#e0bb8f';
      const top = kind === 'vanilla' ? '#fff6e8' : liquid;
      A.poly(x, [[5, 6], [15, 6], [13.4, 17], [6.6, 17]], '#ffffff');
      A.poly(x, [[6.2, 8], [13.8, 8], [12.6, 16], [7.4, 16]], liquid);
      A.rect(x, 5, 6, 10, 2, '#f4f1f8');
      A.rect(x, 6.2, 7, 7.6, 1, top);
      A.poly(x, [[5, 5], [15, 5], [15, 7], [5, 7]], '#e9e3ef');
      A.line(x, 12, 5, 15, 1, '#ff9ecb', 1.6);
      A.rect(x, 14, 9, 2, 5, '#e6dfea');
      A.rect(x, 7, 17, 6, 1, '#e6dfea');
    } else if (kind === 'tteok') {
      A.ell(x, 10, 11, 7.6, 5.6, '#ff6a44');
      A.ell(x, 10, 10, 6.6, 4.6, '#e8402a');
      A.ell(x, 7.5, 9.5, 2.2, 1.4, '#fff0d8');
      A.ell(x, 12, 11, 2, 1.3, '#ffe0b8');
      A.ell(x, 9, 12.5, 1.8, 1.2, '#fff0d8');
      A.poly(x, [[1, 11], [19, 11], [17, 17], [3, 17]], '#f7f1f7');
      A.rect(x, 2, 11, 16, 2, '#e8dfe8');
      A.line(x, 10, 8, 13, 2, '#d8cfe0', 1.4);
      A.ell(x, 13.5, 2.5, 2, 1.4, '#ffe6a8');
    } else if (kind === 'eomuk') {
      A.poly(x, [[3, 9], [17, 9], [15, 17], [5, 17]], '#f7f1f7');
      A.rect(x, 4, 9, 12, 4, '#f2d7a4');
      A.rect(x, 4, 9, 12, 1, '#e0c088');
      A.line(x, 9, 3, 9, 10, '#c89a5e', 1.8);
      A.rect(x, 5.5, 11, 3.4, 3, '#fff6e2');
      A.rect(x, 11, 11.5, 3.4, 3, '#fff6e2');
      A.rect(x, 6, 16, 8, 1, '#e5d9ea');
    } else if (kind === 'twigim') {
      A.ell(x, 7, 11, 4.4, 4.8, '#dda45c');
      A.ell(x, 12.5, 13.5, 3.4, 3.4, '#cf9446');
      A.ell(x, 12.5, 7.5, 3.2, 3.2, '#e8b56b');
      A.ell(x, 7, 9, 2, 2, '#f7d79c');
      A.ell(x, 12, 6, 1.4, 1.4, '#f9dfae');
      A.rect(x, 2, 15, 4, 2, '#c98a3e');
    } else if (kind === 'water') {
      A.rect(x, 7, 6, 6, 12, '#cfeeff');
      A.rect(x, 8, 7, 4, 10, '#e8f8ff');
      A.rect(x, 7, 5, 6, 2, '#a9d8ef');
      A.rect(x, 9, 3, 2, 3, '#9fcfe8');
    } else if (kind === 'shoe') {
      // 바닥에 벗어둔 토슈즈 한 켤레
      A.poly(x, [[1, 12], [8, 9], [11, 12], [4, 17]], '#ffc6de');
      A.poly(x, [[8, 13], [15, 10], [18, 13], [11, 18]], '#f7a7c8');
      A.line(x, 2, 13, 8, 10, '#d879aa', 1);
      A.line(x, 9, 14, 15, 11, '#d879aa', 1);
      A.rect(x, 4, 15, 4, 1, '#e08ab6');
      A.rect(x, 12, 16, 4, 1, '#e08ab6');
      A.line(x, 6, 8, 9, 3, '#ffd9ea', 1);
      A.line(x, 6, 8, 3, 4, '#ffd9ea', 1);
      A.px(x, 6, 9, '#fff2f7');
    } else if (kind === 'wrap') {
      // 구겨진 간식 봉지
      A.poly(x, [[4, 5], [16, 4], [17, 16], [5, 17]], '#ffe1a8');
      A.rect(x, 4, 5, 12, 4, '#ffc768');
      A.poly(x, [[5, 12], [16, 11], [15, 16], [6, 17]], '#f7b955');
      A.line(x, 5, 8, 15, 7, '#e09b3d', 1);
      A.rect(x, 7, 9, 4, 3, '#fff4dd');
      A.px(x, 12, 9, '#e07a4a');
    }
    A.outline(c, '#5b3a67');
    return c;
  }

  function drawMini(kind) {
    const c = mk(14, 14);
    const x = c.getContext('2d');
    if (kind === 'hunger') {
      // 밥그릇
      A.poly(x, [[1, 6], [13, 6], [11, 12], [3, 12]], '#ffffff');
      A.rect(x, 2, 4, 10, 3, '#fbf0dc');
      A.rect(x, 3, 4, 8, 1, '#ffffff');
      A.rect(x, 1, 6, 12, 2, '#e2d3ee');
      A.px(x, 6, 2, '#f3e6cf'); A.px(x, 8, 1, '#f3e6cf'); A.px(x, 9, 3, '#f3e6cf');
    } else if (kind === 'sore') {
      // 쥐난 다리
      A.line(x, 4, 2, 8, 6, '#c3a8ea', 3.4);
      A.line(x, 8, 6, 5, 11, '#c3a8ea', 3.4);
      A.rect(x, 9, 3, 2, 2, '#ff9ecb'); A.rect(x, 11, 5, 2, 2, '#ff9ecb');
      A.rect(x, 6, 8, 2, 2, '#ff9ecb');
    }
    A.outline(c, '#6a4a7d');
    return c;
  }

  g.SugarArt = { PAL, A, mk, drawSugar, drawRoom, drawItem, drawMini, OUTFITS, POSES, POSE_KEYS };
})(window);
