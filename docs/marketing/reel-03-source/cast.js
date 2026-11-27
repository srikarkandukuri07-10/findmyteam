// cast.js — FMT's original cartoon cast (students + the Judge), drawn with toon.js
// Local coordinates: origin at the feet, y down, ~430 units tall. face = 1 faces right (3/4), -1 mirrors.
import { clamp, lerp, hash, TAU } from '/core/lib.js';
import { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, quad, dot, text } from './toon.js';
import { eye, mouth, hand, PAL as CP } from './chars.js';

export const CAST = {
  rahul: { skin: '#c98a5c', skinS: '#a66d45', hood: '#f2a93b', hoodS: '#d18a22', pants: '#3d4a6b', shoe: '#f4f1ea', hair: '#2a1d1a', style: 'swoop', acc: null, badge: 'FRONTEND' },
  sneha: { skin: '#e0a979', skinS: '#bd8657', hood: '#2fb5a8', hoodS: '#228a80', pants: '#2f3550', shoe: '#ff7a8a', hair: '#1f1416', style: 'bun', acc: 'phones', badge: 'FRONTEND' },
  karthik: { skin: '#a8714a', skinS: '#855535', hood: '#e5534b', hoodS: '#b83a33', pants: '#4a4a58', shoe: '#ffd23f', hair: '#191214', style: 'curly', acc: 'glasses', badge: 'FRONTEND' },
  aarav: { skin: '#d49a6a', skinS: '#b07a4d', hood: '#8f8fb8', hoodS: '#6e6e96', pants: '#2b2b3a', shoe: '#f4f1ea', hair: '#2b1f22', style: 'messy', acc: null, badge: 'FRONTEND', sleepy: true },
  priya: { skin: '#c98a5c', skinS: '#a66d45', hood: '#7b5cff', hoodS: '#5a3fd6', pants: '#23232f', shoe: '#f4f1ea', hair: '#151012', style: 'pony', acc: 'specs', badge: 'BACKEND' },
};

const sweat = (x, y, s = 1) => shape(spline([[x, y - 16 * s], [x + 9 * s, y + 4 * s], [x, y + 12 * s], [x - 9 * s, y + 4 * s]]), { fill: '#bfe9ff', lw: 5 });

/** A student. P: { who, x, y, s, face, armL, armR ({h:[dx,dy], bend, fist}), look, lid, blink, mouth{o,w,sm}, brow (-1 angry … 1 worried), headTilt, lean, sq, t, sweat, nerv, prop } */
export function student(P) {
  const C = { ...CAST[P.who], ...(P.over || {}) }, f = P.face ?? 1, ner = P.nerv ?? 0;
  const jit = ner ? (hash(Math.floor((P.t || 0) * 12) * 3.3) - .5) * 7 * ner : 0;
  push(); translate(P.x + jit, P.y + (P.bob || 0)); scale((P.s ?? 1) * f, (P.s ?? 1) * (P.sq ?? 1));
  // legs + shoes
  for (const sx of [-1, 1]) {
    const hip = [sx * 26, -120], ank = [sx * 30, -22];
    shape(noodle(hip, ank, 0, 40, 34), { fill: C.pants, lw: 7 });
    shape(spline([[ank[0] - 26, ank[1] + 22], [ank[0] - 22, ank[1] - 6], [ank[0] + 12, ank[1] - 8], [ank[0] + 44, ank[1] + 8], [ank[0] + 42, ank[1] + 22]]), { fill: C.shoe, lw: 7, shade: () => fillOnly(rect(ank[0] - 40, ank[1] + 14, 100, 20), '#d9d4c8', { boil: .3 }) });
  }
  push(); rotate(P.lean ?? 0);
  const shB = [-62, -258], shF = [60, -258];
  const armB = P.armL || { h: [-16, 112], bend: -14 }, armF = P.armR || { h: [16, 112], bend: 14 };
  const drawArm = (sh, arm) => {
    const hp = [sh[0] + arm.h[0], sh[1] + arm.h[1]];
    shape(noodle(sh, hp, arm.bend ?? 0, 40, 30), { fill: C.hood, lw: 7, shade: () => fillOnly(rect(hp[0] - 60, hp[1] - 30, 120, 40), C.hoodS, { boil: .3 }) });
    hand(hp[0], hp[1], Math.atan2(hp[1] - sh[1], hp[0] - sh[0]), 17, C.skin, { fist: arm.fist });
    if (arm.prop) arm.prop(hp[0], hp[1]);
  };
  drawArm(shB, armB);
  // hoodie body
  const body = spline([[0, -296], [62, -278], [86, -200], [80, -116], [0, -104], [-80, -116], [-86, -200], [-62, -278]]);
  shape(body, {
    fill: C.hood, lw: 7, shade: () => {
      fillOnly(spline([[24, -300], [90, -270], [104, -190], [96, -100], [46, -100], [64, -190]]), C.hoodS, { boil: .4 });
      fillOnly(rect(-120, -134, 240, 30), C.hoodS, { boil: .3 });             // waistband
    }
  });
  stroke(quad([-46, -168], [0, -150], [46, -168], 10), 5);                     // pocket
  stroke([[-46, -168], [-52, -134]], 5); stroke([[46, -168], [52, -134]], 5);
  shape(spline([[-58, -292], [0, -270], [58, -292], [40, -312], [-40, -312]]), { fill: C.hoodS, lw: 6 });   // hood collar
  stroke([[-16, -280], [-20, -236]], 4); stroke([[16, -280], [20, -236]], 4);   // drawstrings
  // lanyard + badge
  if (C.badge && !P.noBadge) {
    stroke([[-30, -286], [0, -212], [30, -286]], 3, { line: '#ffffff' });
    push(); translate(0, -196); rotate(Math.sin((P.t || 0) * 3) * 0.05);
    shape(rr(-56, -22, 112, 50, 8), { fill: '#ffffff', lw: 5 });
    text(C.badge, 0, 4, { font: '800 20px "Baloo 2"', fill: C.badge === 'BACKEND' ? '#5a3fd6' : '#1b1422' });
    pop();
  }
  // head
  push(); translate(0, -380); rotate(P.headTilt ?? 0);
  head(P, C, ner);
  pop();
  drawArm(shF, armF);
  pop();
  if (P.sweat != null) { const u = P.sweat % 1; sweat(-86, -470 + u * 40, 1); sweat(90, -450 + ((u + .5) % 1) * 40, .8); }
  pop();
}

function hairBack(C) {
  if (C.style === 'pony') shape(spline([[40, -40], [96, -10], [118, 60], [96, 120], [70, 60], [60, 0]]), { fill: C.hair, lw: 7 });
  if (C.style === 'bun') shape(ell(-10, -104, 38, 32, 24), { fill: C.hair, lw: 7 });
}
function hairFront(C) {
  const H = C.hair;
  if (C.style === 'swoop') shape(spline([[-84, -6], [-90, -60], [-50, -98], [20, -108], [92, -78], [104, -30], [60, -46], [10, -40], [-40, -30], [-70, -10]]), { fill: H, lw: 7 });
  if (C.style === 'curly') {
    const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (0.95 + i / 16 * 1.1), r = 92 + (i % 2 ? 16 : 0); pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.95 - 10]); }
    shape(spline([...pts, [70, -30], [0, -44], [-70, -30]]), { fill: H, lw: 7 });
  }
  if (C.style === 'messy') shape(spline([[-86, 0], [-96, -50], [-70, -70], [-60, -104], [-20, -86], [0, -118], [30, -92], [70, -108], [76, -70], [100, -50], [90, -10], [50, -36], [0, -30], [-50, -36]]), { fill: H, lw: 7 });
  if (C.style === 'bun' || C.style === 'pony') shape(spline([[-88, 10], [-94, -50], [-50, -94], [20, -100], [86, -64], [96, -10], [70, -30], [30, -52], [-10, -46], [-50, -26]]), { fill: H, lw: 7 });
}
function head(P, C, ner) {
  hairBack(C);
  for (const sx of [-1, 1]) shape(ell(sx * 84, 8, 16, 22, 16), { fill: C.skin, lw: 6 });
  shape(ell(0, 0, 88, 90, 60), { fill: C.skin, lw: 7, shade: () => fillOnly(ell(52, 34, 56, 66, 30), C.skinS, { boil: .3 }) });
  hairFront(C);
  if (C.acc === 'phones') {
    stroke(arc(0, -10, 104, 104, Math.PI * 1.05, Math.PI * 1.95, 24), 14, { line: INK }); stroke(arc(0, -10, 104, 104, Math.PI * 1.05, Math.PI * 1.95, 24), 8, { line: '#ff7a8a' });
    for (const sx of [-1, 1]) shape(rr(sx * 100 - 18, -16, 36, 56, 14), { fill: '#ff7a8a', lw: 6 });
  }
  const br = P.brow ?? 0, look = P.look || [0, 0];
  const shake = ner ? (hash(Math.floor((P.t || 0) * 24) * 1.7) - .5) * 3 * ner : 0;
  const lid = P.blink ? 1 : (P.lid ?? (C.sleepy ? 0.45 : 0.08));
  for (const ex of [-34, 34]) eye(ex, 6, 30, 32, { lid, look, pupil: 4.6, skin: C.skin, jitter: shake, lw: 6 });
  // brows: br>0 worried (inner up), br<0 angry (inner down)
  stroke([[-62, -36 + br * 4], [-18, -40 - br * 10]], 8, { line: C.hair }); stroke([[62, -36 + br * 4], [18, -40 - br * 10]], 8, { line: C.hair });
  if (C.acc === 'glasses' || C.acc === 'specs') {
    const col = C.acc === 'glasses' ? INK : '#5a3fd6';
    for (const ex of [-34, 34]) shape(rr(ex - 34, -24, 68, 58, 16), { line: col, lw: 7, stroke: true });
    stroke([[-2, 4], [2, 4]], 7, { line: col });
  }
  stroke(quad([4, 30], [16, 46], [2, 50], 6), 5);                                    // nose
  const m = P.mouth || {};
  mouth(4, 66, 46, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? .4, skew: m.skew || 0, lw: 6 });
  if (P.zzz) { const u = ((P.t || 0) * 0.8) % 1; text('z', 110 + u * 30, -80 - u * 60, { font: '800 34px "Baloo 2"', fill: '#ffffff', outlineW: 7 }); }
}

/** The Judge: tired professor, tiny reading glasses, clipboard. */
export function judge(P) {
  const f = P.face ?? 1;
  push(); translate(P.x, P.y); scale((P.s ?? 1) * f, (P.s ?? 1) * (P.sq ?? 1));
  for (const sx of [-1, 1]) { shape(noodle([sx * 30, -130], [sx * 34, -22], 0, 44, 40), { fill: '#5b4b3a', lw: 7 }); shape(spline([[sx * 34 - 28, 0], [sx * 34 - 24, -24], [sx * 34 + 30, -24], [sx * 34 + 44, 0]]), { fill: '#2a1d1a', lw: 7 }); }
  push(); rotate(P.lean ?? 0);
  const shB = [-74, -280], shF = [74, -280], col = '#c8b28a', colS = '#a88f62';
  const arm = (sh, a) => { const hp = [sh[0] + a.h[0], sh[1] + a.h[1]]; shape(noodle(sh, hp, a.bend ?? 0, 44, 34), { fill: col, lw: 7 }); hand(hp[0], hp[1], Math.atan2(hp[1] - sh[1], hp[0] - sh[0]), 19, '#e9c3a0', { fist: a.fist }); if (a.prop) a.prop(hp[0], hp[1]); };
  arm(shB, P.armL || { h: [-20, 120], bend: -10 });
  shape(spline([[0, -318], [80, -296], [104, -200], [96, -116], [0, -106], [-96, -116], [-104, -200], [-80, -296]]), { fill: col, lw: 7, shade: () => fillOnly(spline([[30, -320], [110, -290], [120, -180], [110, -100], [60, -100], [80, -200]]), colS, { boil: .4 }) });
  shape([[-20, -310], [20, -310], [12, -220], [0, -200], [-12, -220]], { fill: '#7b2d3a', lw: 6 });   // tie
  push(); translate(0, -410);
  shape(ell(0, 0, 92, 98, 60), { fill: '#e9c3a0', lw: 7, shade: () => fillOnly(ell(54, 36, 56, 66, 30), '#c99d78', { boil: .3 }) });
  shape(spline([[-92, 10], [-100, -30], [-80, -40], [-70, -10]]), { fill: '#d9d4c8', lw: 6 }); shape(spline([[92, 10], [100, -30], [80, -40], [70, -10]]), { fill: '#d9d4c8', lw: 6 });   // grey side hair
  const lid = P.lid ?? 0.55;
  for (const ex of [-32, 32]) eye(ex, 4, 26, 26, { lid, look: P.look || [0, 0], pupil: 4, skin: '#e9c3a0', lw: 6, lower: 0.15 });
  stroke([[-60, -34], [-12, -26 - (P.brow ?? 0) * 10]], 9); stroke([[60, -34], [12, -26 - (P.brow ?? 0) * 10]], 9);
  for (const ex of [-30, 30]) shape(rr(ex - 18, 18, 36, 20, 6), { line: INK, lw: 5, stroke: true, fill: 'rgba(214,243,255,.5)' });   // tiny reading glasses
  stroke(quad([2, 36], [16, 54], [0, 58], 6), 5);
  const m = P.mouth || {}; mouth(2, 74, 44, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? -.5, lw: 6 });
  pop();
  arm(shF, P.armR || { h: [20, 120], bend: 10 });
  pop(); pop();
}
