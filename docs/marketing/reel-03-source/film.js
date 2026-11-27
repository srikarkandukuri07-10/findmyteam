// film.js — FMT reel 3 "Same Squad, Same Loss". Vertical 1080×1920, 24 fps.
// Cartoon skit (original cast, sitcom-toon look) + heavy-cut motion graphics in FMT colours. Voice: Gemini "Puck".
import { clamp, lerp, hash, TAU } from '/core/lib.js';
import * as T from './toon.js';
import { student, judge } from './cast.js';
const { W, H, INK } = T;
export const B = { cream: '#f3efe4', ink: '#17131f', purple: '#7b5cff', soft: '#b9a7f5', lav: '#cfc7e6', dark: '#1d1830', red: '#e5534b', green: '#2fb57a' };
const eo = x => 1 - Math.pow(1 - clamp(x), 3), eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x, s = 1.7) => { x = clamp(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
const seg = (t, a, b) => clamp((t - a) / (b - a));

// ───────────── voice timeline (from vo/dur.json) ─────────────
const ORDER = ['v01', 'v02', 'v03', 'v04', 'v05', 'v06', 'v07', 'v08', 'v09', 'v10', 'v11', 'v12', 'v13', 'v14', 'v15', 'v16', 'v17', 'v18', 'v19', 'v20', 'v21', 'v22', 'v23', 'v24', 'v25', 'v26', 'v27'];
const GAP = { v01: 0.05, v02: 0.2, v05: 0.25, v08: 0.25, v09: 0.3, v11: 1.25, v12: 0.2, v13: 0.35, v16: 0.15, v18: 0.3, v23: 0.25, v24: 0.6, v26: 0.2 };
export const TL = {}; export let DUR = 60;
export function setDurs(d) {
  let t = 0.35;
  for (const id of ORDER) { TL[id] = { t0: t, t1: t + d[id] }; t += d[id] + (GAP[id] ?? 0.14); }
  DUR = +(t + 2.6).toFixed(2);
}
const s0 = id => TL[id].t0, s1 = id => TL[id].t1;

// ───────────── captions (kinetic, top) ─────────────
const CAPS = {
  v01: ['ever wondered why you keep losing', 'losing'], v02: ['with your friends?', 'friends?'], v03: ["it's not your idea", 'idea'],
  v04: ["it's not the problem statement", 'problem'], v05: ["it's your team", 'team'], v06: ['same friends', 'friends'], v07: ['same skills', 'skills'],
  v08: ['same ideas', 'ideas'], v09: ['3 AM. backend? nobody.', 'nobody.'], v10: ['people who think differently', 'differently'],
  v11: ["you'd learn way more", 'learn'], v12: ['meet FMT', 'FMT'], v13: ['like Tinder… for hackathons', 'hackathons'],
  v14: ['one student at a time', 'one'], v15: ['swipe right → connect', 'right'], v16: ['left → skip. they never know', 'skip.'],
  v17: ['skills · role · real GitHub', 'GitHub'], v18: ['and why you match', 'why'], v19: ['teams looking for teammates', 'teammates'],
  v20: ["they accept. you're connected", 'connected'], v21: ['chat · network · meet', 'network'], v22: ['search anyone', 'anyone'],
  v23: ['built for B.Tech students', 'B.Tech'], v24: ["and it's free", 'free'], v25: ['keep your friends', 'friends'],
  v26: ["add the one you're missing", 'missing'], v27: ['join the waitlist', 'waitlist'],
};
function caption(g, t) {
  for (const id of ORDER) {
    const c = TL[id]; if (t < c.t0 - 0.05 || t > c.t1 + 0.25) continue;
    if (id === 'v24') continue;                        // the ₹0 frame speaks for itself
    const [text, key] = CAPS[id], words = text.split(' '), n = words.length;
    const per = (c.t1 - c.t0) * 0.85 / n;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    const px = text.length > 24 ? 78 : 96; g.font = `400 ${px}px "Titan One"`; g.textBaseline = 'middle'; g.lineJoin = 'round';
    // wrap into max 2 lines of ≤ 940 px
    const lines = [[]]; let lw = 0; const sp = g.measureText(' ').width;
    words.forEach(w => { const ww = g.measureText(w).width; if (lw + ww > 940 && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(w); lw += ww + sp; });
    let wi = 0; const y0 = 300;
    lines.forEach((L, li) => {
      const tw = L.reduce((a, w) => a + g.measureText(w).width, 0) + sp * (L.length - 1); let x = W / 2 - tw / 2;
      L.forEach(w => {
        const ta = c.t0 + wi * per, ww = g.measureText(w).width; wi++;
        if (t >= ta) {
          const p = clamp((t - ta) / 0.1), s = 1 + 0.35 * (1 - eo(p)), y = y0 + li * px * 1.08;
          g.save(); g.translate(x + ww / 2, y); g.scale(s, s); g.rotate((hash(wi * 3.1) - 0.5) * 0.04);
          g.textAlign = 'center'; g.lineWidth = px * 0.2; g.strokeStyle = B.ink; g.strokeText(w, 0, 0);
          g.fillStyle = w === key ? B.soft : '#ffffff'; g.fillText(w, 0, 0); g.restore();
          if (w === key) { const u = eo(seg(t, ta + 0.08, ta + 0.3)); g.strokeStyle = B.purple; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + px * 0.55); g.quadraticCurveTo(x + ww / 2, y + px * 0.72, x + ww * u, y + px * 0.52); g.stroke(); }
        }
        x += ww + sp;
      });
    });
    g.restore();
  }
}

// ───────────── the TEAM meter ─────────────
function meter(t) {
  const st = t < s0('v05') ? 0 : 1; if (!st) return;
  const p5 = t >= s0('v26') + 0.6, slots = ['FRIEND', 'FRIEND', 'FRIEND', 'FRIEND', ...(t >= s0('v26') + 0.2 ? ['PRIYA ✓'] : [])];
  const n = slots.length, sw = n === 5 ? 186 : 220, gap = 12, x0 = W / 2 - (sw * n + gap * (n - 1)) / 2, y = 112;
  const sh = (t > s0('v05') && t < s0('v05') + 0.5) || (t > s0('v12') && t < s0('v12') + 0.4) ? Math.sin(t * 70) * 7 : 0;
  const pop = eo(seg(t, s0('v05'), s0('v05') + 0.2));
  T.reset(); T.push(); T.translate(W / 2 + sh, y); T.scale(pop); T.translate(-W / 2, -y);
  T.text('TEAM', x0, y - 58, { font: '400 32px VT323', fill: B.ink, align: 'left', outlineW: 6, outlineCol: '#fff' });
  slots.forEach((s, i) => {
    const hi = i === 4, x = x0 + i * (sw + gap), a = hi ? back(seg(t, s0('v26') + 0.2, s0('v26') + 0.5)) : 1;
    T.push(); T.translate(x + sw / 2, y); T.scale(a); T.translate(-(x + sw / 2), -y);
    T.shape(T.rr(x, y - 32, sw, 64, 18), { fill: hi ? B.purple : '#fffdf6', lw: 6 });
    T.text(s, x + sw / 2, y + 3, { font: `800 ${n === 5 ? 24 : 27}px "Baloo 2"`, fill: hi ? '#fff' : B.ink });
    T.pop();
  });
  T.pop(); void p5;
}

// ───────────── backgrounds ─────────────
function hall(o = {}) {
  const { night = 0, floorY = 1180 } = o;
  T.screenRect(night ? '#2a2540' : B.lav);
  T.bands(night ? ['#2a2540', '#25213a', '#211d34'] : ['#d6cfea', '#cfc7e6', '#c8bfe0'], 0, floorY);
  T.fillOnly(T.rect(-200, floorY, W + 400, 1000), night ? '#1c1830' : '#a99fc8', { boil: 0 });
  T.stroke([[-50, floorY], [W + 50, floorY]], 6);
  for (const x of [120, 960]) T.shape(T.rr(x - 90, 520, 180, 300, 18), { fill: night ? '#3a335c' : '#e9e4f7', lw: 6 });
  T.push(); T.translate(W / 2, 650); T.rotate(-0.02);
  T.shape(T.rr(-250, -64, 500, 128, 22), { fill: night ? '#4b3a9a' : B.purple, lw: 7 });
  T.text('CITY HACK 36H', 0, 6, { font: '400 58px "Titan One"', fill: '#fff' });
  T.pop();
}
function paper(dark = false) {
  T.screenRect(dark ? B.dark : B.cream);
  const g = T.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = dark ? 'rgba(255,255,255,.05)' : 'rgba(23,19,31,.07)';
  for (let y = 40; y < H; y += 54) for (let x = 40 + ((y / 54) % 2) * 27; x < W; x += 54) { g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); }
}
function card(x, y, w, h, o = {}) { T.shape(T.rr(x + 10, y + 14, w, h, o.r ?? 34), { fill: B.ink, stroke: false, boil: .3 }); return T.shape(T.rr(x, y, w, h, o.r ?? 34), { fill: o.fill || '#fffdf6', lw: 7 }); }
function pillT(x, y, s, o = {}) {
  const { fill = '#fffdf6', col = B.ink, px = 30, scale: sc = 1 } = o;
  const g = T.g; g.font = `800 ${px}px "Baloo 2"`; const w = g.measureText(s).width + px * 1.3, h = px * 1.7;
  T.push(); T.translate(x + w / 2, y); T.scale(sc); T.shape(T.rr(-w / 2, -h / 2, w, h, h / 2), { fill, lw: 6 }); T.text(s, 0, 3, { font: `800 ${px}px "Baloo 2"`, fill: col }); T.pop();
  return w;
}
function stampT(x, y, s, col, a, rot = -0.18, px = 70) {
  if (a <= 0) return; const k = lerp(1.8, 1, eo(a));
  T.push(); T.translate(x, y); T.rotate(rot); T.scale(k);
  const g = T.g; g.font = `400 ${px}px "Titan One"`; const w = g.measureText(s).width + 60;
  T.shape(T.rr(-w / 2, -px * 0.75, w, px * 1.5, 18), { line: col, lw: 10, stroke: true, alpha: clamp(a * 3) });
  T.text(s, 0, 6, { font: `400 ${px}px "Titan One"`, fill: col }); T.pop();
}
function check(x, y, s, col = B.green) { T.stroke([[x - s * .5, y], [x - s * .12, y + s * .38], [x + s * .55, y - s * .45]], 14, { line: B.ink }); T.stroke([[x - s * .5, y], [x - s * .12, y + s * .38], [x + s * .55, y - s * .45]], 8, { line: col }); }

const SQ = ['rahul', 'sneha', 'karthik', 'aarav'];
const idle = (t, i = 0) => Math.sin(t * 5 + i * 1.7) * 3;
const blink = (t, i = 0) => (((t + i * 0.7) % 3.1) < 0.1);

// ───────────── shots ─────────────
// each: [start, fn(t, lt)] — sorted by start; lt = time since the shot started
function SHOTS() {
  const S = [];
  const at = (t, fn) => S.push([t, fn]);
  // v01: the Judge slams REJECTED → reaction close-up
  at(0, (t, lt) => {
    hall(); T.push(); T.translate(W / 2, 1350); T.scale(1.25); T.translate(-W / 2, -1350);
    T.shape(T.rr(140, 1180, 800, 70, 14), { fill: '#e9dcc0', lw: 7 });
    T.push(); T.translate(520, 1120); T.rotate(-0.06); T.shape(T.rr(-200, -130, 400, 260, 12), { fill: '#fffdf6', lw: 7 });
    T.text('OUR PROJECT', 0, -80, { font: '800 34px "Baloo 2"', fill: B.ink });
    for (let k = 0; k < 3; k++) T.stroke([[-150, -20 + k * 36], [130 - k * 30, -20 + k * 36]], 6, { line: '#c9c3dc' });
    stampT(10, 40, 'REJECTED', B.red, seg(lt, 0.3, 0.42), -0.16, 64);
    T.pop();
    const down = lt < 0.3 ? -260 * (1 - eo(lt / 0.3)) - 60 : -60 + 40 * Math.exp(-(lt - 0.3) * 18);
    T.push(); T.translate(560, 980 + down);
    T.shape(T.rr(-50, -150, 100, 120, 16), { fill: '#7b2d3a', lw: 7 }); T.shape(T.rr(-90, -40, 180, 60, 12), { fill: B.red, lw: 7 });
    T.pop(); T.pop();
  });
  at(1.25, (t, lt) => {
    hall();
    student({ who: 'rahul', x: 560, y: 2350, s: 2.4, face: 1, t, mouth: { o: 0.75, w: 0.7, sm: -0.8 }, brow: 1, look: [-0.2, -0.4], sweat: t * 1.5, nerv: 0.6, lid: 0 });
  });
  // v02: the squad hug
  at(s0('v02'), (t, lt) => {
    hall(); const xs = [150, 400, 680, 930];
    SQ.forEach((who, i) => student({ who, x: xs[i], y: 1820 + idle(t, i), s: 1.4, face: i < 2 ? 1 : -1, t, armL: { h: [-150, 20], bend: -40 }, armR: { h: [150, 20], bend: 40 }, mouth: { o: 0.55, w: 1.15, sm: 1 }, look: [0, 0.3], headTilt: (i - 1.5) * 0.06 + Math.sin(t * 4) * 0.03, zzz: who === 'aarav', lid: who === 'aarav' ? 0.55 : 0, blink: blink(t, i) }));
  });
  // v03: the idea is fine
  at(s0('v03'), (t, lt) => {
    paper(); student({ who: 'rahul', x: 540, y: 2250, s: 2.1, face: 1, t, mouth: { o: 0.2, sm: 1 }, look: [0, -1], lid: 0, armR: { h: [40, -150], bend: 20 } });
    const bx = 540, by = 860, a = back(seg(lt, 0, 0.25));
    T.push(); T.translate(bx, by); T.scale(a);
    T.shape(T.ell(0, 0, 150, 160, 50), { fill: '#ffe066', lw: 8 }); T.shape(T.rr(-60, 140, 120, 90, 16), { fill: '#c9c3dc', lw: 7 });
    for (let k = 0; k < 8; k++) { const an = k / 8 * TAU; T.stroke([[Math.cos(an) * 190, Math.sin(an) * 200], [Math.cos(an) * 250, Math.sin(an) * 260]], 9); }
    T.pop(); if (lt > 0.45) check(780, 700, 110 * back(seg(lt, 0.45, 0.6)));
  });
  // v04: the problem statement is fine
  at(s0('v04'), (t, lt) => {
    paper(true); const u = eo(seg(lt, 0, 0.4));
    T.push(); T.translate(540, 900); T.rotate(-0.05);
    T.shape(T.rr(-320, -260 * u - 40, 640, 520 * u + 80, 20), { fill: '#f6ecd0', lw: 8 });
    T.shape(T.rr(-350, -260 * u - 80, 700, 60, 30), { fill: '#d9c49a', lw: 8 }); T.shape(T.rr(-350, 260 * u + 20, 700, 60, 30), { fill: '#d9c49a', lw: 8 });
    if (u > 0.6) { T.text('PROBLEM STATEMENT', 0, -150, { font: '400 50px "Titan One"', fill: B.ink }); for (let k = 0; k < 5; k++) T.stroke([[-240, -60 + k * 50], [240 - (k % 2) * 80, -60 + k * 50]], 7, { line: '#b9a98a' }); }
    T.pop(); if (lt > 0.55) check(800, 640, 110 * back(seg(lt, 0.55, 0.7)));
  });
  // v05: it's your team — rush zoom onto the squad, shake
  at(s0('v05'), (t, lt) => {
    hall(); const z = lerp(1.0, 1.6, eo(seg(lt, 0, 0.3))), sh = lt < 0.6 ? Math.sin(lt * 80) * 10 * (1 - lt / 0.6) : 0;
    T.push(); T.translate(W / 2 + sh, 1500); T.scale(z); T.translate(-W / 2, -1500);
    const xs = [150, 400, 680, 930];
    SQ.forEach((who, i) => student({ who, x: xs[i], y: 1820, s: 1.4, face: i < 2 ? 1 : -1, t, mouth: { o: 0.1, sm: 0.6 }, look: [0, 0], lid: who === 'aarav' ? 0.5 : 0, blink: blink(t, i) }));
    T.pop();
  });
  // v06: same friends — 4 panels, "I'll do the frontend!"
  at(s0('v06'), (t, lt) => {
    paper(); const pw = 520, ph = 760;
    SQ.forEach((who, i) => {
      const x = 20 + (i % 2) * 520, y = 400 + Math.floor(i / 2) * 780, a = seg(lt, i * 0.06, i * 0.06 + 0.15);
      if (a <= 0) return;
      T.push(); T.translate(x + pw / 2, y + ph / 2); T.scale(lerp(0.85, 1, eo(a))); T.translate(-(x + pw / 2), -(y + ph / 2));
      card(x + 10, y, pw - 20, ph - 20, { fill: ['#ffe2b8', '#c8f1ec', '#ffd0cc', '#dddcf2'][i], r: 26 });
      const g = T.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x + 14, y + 4, pw - 28, ph - 28); g.clip();
      student({ who, x: x + pw / 2, y: y + ph + 380, s: 1.45, face: i % 2 ? -1 : 1, t, mouth: { o: 0.55, w: 1.1, sm: 0.9 }, lid: 0, look: [0, 0], armR: { h: [60, -170], bend: 20, fist: true } });
      g.restore();
      T.push(); T.translate(x + pw / 2, y + 120); T.rotate((i - 1.5) * 0.04);
      T.shape(T.rr(-215, -55, 430, 110, 40), { fill: '#fff', lw: 6 }); T.shape([[-30, 50], [10, 50], [-40, 95]], { fill: '#fff', lw: 6 });
      T.text("I'll do frontend!", 0, 6, { font: '800 40px "Baloo 2"', fill: B.ink }); T.pop();
      T.pop();
    });
  });
  // v07: same skills — 4 identical laptops
  at(s0('v07'), (t, lt) => {
    paper(true);
    for (let i = 0; i < 4; i++) {
      const x = 270 + (i % 2) * 540, y = 760 + Math.floor(i / 2) * 560, a = back(seg(lt, i * 0.05, i * 0.05 + 0.18));
      T.push(); T.translate(x, y); T.scale(a); T.rotate((i - 1.5) * 0.05);
      T.shape(T.rr(-200, -150, 400, 260, 20), { fill: '#2b2b3a', lw: 7 }); T.shape(T.rr(-176, -128, 352, 216, 10), { fill: '#5b8cff', lw: 5 });
      T.text('</UI>', 0, -20, { font: '400 64px "Titan One"', fill: '#fff' });
      T.shape([[-240, 110], [240, 110], [270, 150], [-270, 150]], { fill: '#8f8fb8', lw: 7 }); T.pop();
    }
  });
  // v08: same ideas — one thought bubble over four heads
  at(s0('v08'), (t, lt) => {
    hall(); const xs = [150, 400, 680, 930];
    SQ.forEach((who, i) => student({ who, x: xs[i], y: 2050, s: 1.5, face: i < 2 ? 1 : -1, t, look: [0, -1], mouth: { o: 0, sm: 0.4 }, lid: 0.2, headTilt: 0.1 * (i - 1.5) }));
    const a = back(seg(lt, 0.05, 0.3));
    T.push(); T.translate(540, 900); T.scale(a);
    for (const [x, y, r] of [[-120, 330, 26], [-60, 260, 38]]) T.shape(T.ell(x, y, r, r * 0.8, 20), { fill: '#fff', lw: 6 });
    T.shape(T.spline([[-330, 0], [-280, -130], [-120, -190], [60, -200], [240, -150], [340, -20], [280, 120], [80, 170], [-140, 160], [-300, 110]]), { fill: '#fff', lw: 7 });
    T.text('another', 0, -50, { font: '800 52px "Baloo 2"', fill: B.ink }); T.text('TO-DO APP', 0, 30, { font: '400 76px "Titan One"', fill: B.purple });
    T.pop();
  });
  // v09: 3 AM, the backend is on fire, nobody can fix it
  at(s0('v09'), (t, lt) => {
    hall({ night: 1 }); const xs = [190, 430, 680, 900];
    // server on fire
    T.push(); T.translate(540, 1100);
    T.shape(T.rr(-150, -260, 300, 420, 20), { fill: '#3a3f55', lw: 8 });
    for (let k = 0; k < 4; k++) { T.shape(T.rr(-120, -230 + k * 95, 240, 70, 10), { fill: '#2b2b3a', lw: 5 }); T.dot(80, -195 + k * 95, 10, (Math.floor(t * 6 + k) % 2) ? B.red : '#ffb020'); }
    for (let f = 0; f < 3; f++) { const fl = Math.floor(t * 12) % 3, h = 160 + 40 * ((fl + f) % 3); T.shape(T.spline([[-120 + f * 120 - 60, -250], [-120 + f * 120 - 40, -250 - h * 0.6], [-120 + f * 120, -250 - h], [-120 + f * 120 + 40, -250 - h * 0.6], [-120 + f * 120 + 60, -250]]), { fill: f === 1 ? '#ffb020' : '#ff6a3d', lw: 6 }); }
    T.text('BACKEND', 0, 190, { font: '400 44px "Titan One"', fill: '#fff', outlineW: 10 });
    T.pop();
    // 3:00 clock
    T.push(); T.translate(880, 830); T.shape(T.ell(0, 0, 90, 90, 40), { fill: '#fffdf6', lw: 8 }); T.stroke([[0, 0], [0, -60]], 8); T.stroke([[0, 0], [50, 0]], 8); T.pop();
    SQ.forEach((who, i) => { if (i === 1 || i === 2) return; student({ who, x: xs[i], y: 1900, s: 1.3, face: i < 2 ? 1 : -1, t, look: [i < 2 ? 1 : -1, -0.3], mouth: { o: 0.35, w: 0.6, sm: -0.6 }, brow: 1, lid: who === 'aarav' ? 1 : 0, zzz: who === 'aarav', sweat: who === 'rahul' ? t : null }); });
    student({ who: 'sneha', x: 300, y: 2000, s: 1.4, face: 1, t, look: [1, -0.4], mouth: { o: 0.6, w: 0.6, sm: -0.8 }, brow: 1, lid: 0, nerv: 0.5 });
    student({ who: 'karthik', x: 790, y: 2000, s: 1.4, face: -1, t, look: [1, -0.4], mouth: { o: 0.2, sm: -0.8 }, brow: 1, lid: 0, armR: { h: [20, -150], bend: 30 } });
  });
  // v10: freeze → pull back to a city of students (dark map)
  at(s0('v10'), (t, lt) => {
    paper(true); const z = lerp(1.6, 1, eo(seg(lt, 0, 0.5)));
    T.push(); T.translate(540, 1000); T.scale(z); T.translate(-540, -1000);
    for (let i = 0; i < 70; i++) { const x = 60 + hash(i * 3.7) * 960, y = 520 + hash(i * 9.1) * 1000, r = 10 + hash(i) * 8, on = (t * 2 + hash(i * 5)) % 1 < 0.7;
      T.dot(x, y, r + 10, 'rgba(123,92,255,.25)'); T.dot(x, y, r, on ? B.soft : B.purple); }
    for (const [x, y, s] of [[260, 760, 'DESIGN'], [800, 900, 'ML'], [380, 1260, 'BACKEND'], [760, 1400, 'PITCH']]) pillT(x - 80, y, s, { fill: B.purple, col: '#fff', px: 30 });
    T.pop();
  });
  // v11: quick cuts — students who think differently
  const OTHERS = [['meera', 'DESIGN', '#ff9ecb'], ['dev', 'ML', '#ffd23f'], ['zara', 'PITCH', '#2fb5a8'], ['priya', 'BACKEND', B.purple]];
  OTHERS.forEach(([nm, role, col], k) => at(s0('v11') + k * (TL.v11 ? (s1('v11') - s0('v11')) / 4 : 0.6), (t, lt) => {
    T.screenRect(col); paper.call(null, false); T.screenRect(col, 0.85);
    const who = nm === 'priya' ? 'priya' : ['sneha', 'karthik', 'rahul'][k];
    const over = { meera: { hood: '#ff9ecb', hoodS: '#e0719f', style: 'pony', acc: null, badge: 'DESIGN' }, dev: { hood: '#ffd23f', hoodS: '#e0b020', style: 'curly', acc: 'specs', badge: 'ML' }, zara: { hood: '#2fb5a8', hoodS: '#228a80', style: 'bun', acc: null, badge: 'PITCH' } }[nm];
    student({ who, over, x: 540, y: 2250, s: 2.1, face: k % 2 ? -1 : 1, t, mouth: { o: 0.3, sm: 1 }, lid: 0, look: [0.3, 0], armR: { h: [80, -100], bend: 30 } });
    pillT(540 - 120, 1000, role, { fill: '#fffdf6', px: 54, scale: back(seg(lt, 0, 0.15)) });
  }));
  // beat: Sneha looks at camera — "…so where do we find them?"
  at(s1('v11') + 0.1, (t, lt) => {
    hall(); student({ who: 'sneha', x: 540, y: 2300, s: 2.3, face: -1, t, look: [0, 0.1], mouth: { o: 0, sm: -0.2 }, brow: 0.6, lid: 0.2 });
    const a = back(seg(lt, 0.1, 0.3));
    T.push(); T.translate(540, 760); T.scale(a); T.shape(T.rr(-380, -90, 760, 180, 60), { fill: '#fff', lw: 7 }); T.shape([[40, 85], [100, 85], [60, 160]], { fill: '#fff', lw: 7 });
    T.text('…so where do we find them?', 0, 6, { font: '800 50px "Baloo 2"', fill: B.ink }); T.pop();
  });
  // v12: Meet FMT — stamp
  at(s0('v12'), (t, lt) => {
    paper(); const a = seg(lt, 0, 0.18), k = lerp(2.2, 1, eo(a));
    T.push(); T.translate(540, 930); T.scale(k); T.rotate(-0.04);
    T.shape(T.rr(-300, -170, 600, 340, 60), { fill: B.purple, lw: 10 });
    T.text('FMT', 0, -10, { font: '400 190px "Titan One"', fill: '#fff', outlineW: 18 });
    T.text('FIND MY TEAM', 0, 115, { font: '800 48px "Baloo 2"', fill: '#fff' }); T.pop();
    for (let i = 0; i < 10; i++) { const an = i / 10 * TAU, r = 380 + 160 * eo(seg(lt, 0.18, 0.5)); if (lt > 0.18 && lt < 0.6) T.dot(540 + Math.cos(an) * r, 930 + Math.sin(an) * r * 0.8, 14 * (1 - seg(lt, 0.18, 0.6)), B.ink); }
  });
  // v13: like Tinder… but for hackathons — card stack, heart → high five; squad: "WHAT."
  at(s0('v13'), (t, lt) => {
    paper(true);
    for (let k = 2; k >= 0; k--) { T.push(); T.translate(540, 1000 + k * 30); T.rotate((k - 1) * 0.06); card(-280, -380, 560, 760, { fill: ['#fffdf6', '#e9e4f7', '#d6cfea'][k] }); T.pop(); }
    const m = eo(seg(lt, 0.7, 1.1));
    T.push(); T.translate(540, 980);
    if (m < 1) { T.push(); T.scale(1 - m); T.shape(T.spline([[0, 120], [-170, -20], [-150, -150], [-60, -170], [0, -90], [60, -170], [150, -150], [170, -20]]), { fill: B.red, lw: 9 }); T.pop(); }
    if (m > 0) { T.push(); T.scale(back(m)); handC(-60, 0, -1.25, 70, '#d49a6a'); handC(60, 0, -1.9, 70, '#a8714a'); for (let i = 0; i < 6; i++) { const an = -Math.PI / 2 + (i - 2.5) * 0.35; T.stroke([[Math.cos(an) * 150, Math.sin(an) * 150 - 40], [Math.cos(an) * 210, Math.sin(an) * 210 - 40]], 9); } T.pop(); }
    T.pop();
  });
  at(s0('v13') + 1.35, (t, lt) => {
    hall(); const xs = [150, 400, 680, 930];
    SQ.forEach((who, i) => student({ who, x: xs[i], y: 1820, s: 1.4, face: i < 2 ? 1 : -1, t, look: [0, -0.2], mouth: { o: 0.9, w: 0.7, sm: -0.3 }, brow: 0.9, lid: 0, sq: 1 + 0.08 * Math.exp(-lt * 10) }));
    T.push(); T.translate(540, 980); T.scale(back(seg(lt, 0, 0.2))); T.text('WHAT.', 0, 0, { font: '400 150px "Titan One"', fill: '#fff', outlineW: 26 }); T.pop();
  });
  // v14: one student at a time — profile cards snap by
  const PEOPLE = [['Priya S.', 'B.Tech · CSE · Year 3', 'BACKEND', 'priya'], ['Meera J.', 'B.Tech · ECE · Year 2', 'DESIGN', 'sneha'], ['Dev K.', 'B.Tech · IT · Year 3', 'ML', 'karthik']];
  function profileCard(x, y, P, o = {}) {
    const { rot = 0, sc = 1, stamp = 0, kind = 'connect', why = 0, zoomTo = null } = o;
    T.push(); T.translate(x, y); T.rotate(rot); T.scale(sc);
    card(-330, -520, 660, 1040, { fill: '#fffdf6' });
    const g = T.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.restore();
    const over = P[3] === 'sneha' ? { hood: '#ff9ecb', hoodS: '#e0719f', style: 'pony', acc: null } : P[3] === 'karthik' ? { hood: '#ffd23f', hoodS: '#e0b020', acc: 'specs' } : {};
    T.shape(T.rr(-300, -490, 600, 470, 26), { fill: P[3] === 'priya' ? '#d6cfea' : P[3] === 'sneha' ? '#ffd9e8' : '#fff1c2', lw: 6, shade: () => {
      student({ who: P[3], over, x: 0, y: 330, s: 1.4, face: 1, t: 0, mouth: { o: 0.15, sm: 1 }, lid: 0, noBadge: true }); } });
    T.text(P[0], -290, 50, { font: '400 64px "Titan One"', fill: B.ink, align: 'left' });
    T.text(P[1], -290, 115, { font: '800 34px "Baloo 2"', fill: '#6b6580', align: 'left' });
    pillT(-290, 190, P[2], { fill: B.purple, col: '#fff', px: 30 });
    const skills = P[2] === 'BACKEND' ? ['Node.js', 'PostgreSQL', 'Go'] : P[2] === 'DESIGN' ? ['Figma', 'UI/UX', 'Motion'] : ['Python', 'PyTorch', 'Data'];
    let sx = -290; skills.forEach(s => { sx += pillT(sx, 280, s, { px: 28 }) + 12; });
    T.shape(T.rr(-300, 340, 600, 140, 26), { fill: why ? '#e9e4ff' : '#f3efe4', lw: 6, line: why ? B.purple : INK });
    T.text('WHY YOU MATCH', -270, 380, { font: '800 26px "Baloo 2"', fill: B.purple, align: 'left' });
    T.text(P[2] === 'BACKEND' ? 'the backend your team is missing' : P[2] === 'DESIGN' ? 'your team has no designer' : 'ML: a role your team lacks', -270, 435, { font: '800 32px "Baloo 2"', fill: B.ink, align: 'left' });
    if (stamp > 0) stampT(kind === 'connect' ? -120 : 120, -380, kind === 'connect' ? 'CONNECT' : 'SKIP', kind === 'connect' ? B.purple : '#8a8599', stamp, kind === 'connect' ? -0.25 : 0.25, 76);
    T.pop(); void zoomTo;
  }
  const v14d = () => (s1('v14') - s0('v14')) / 3;
  [0, 1, 2].forEach(k => at(s0('v14') + k * v14d(), (t, lt) => {
    paper(); const a = eo(seg(lt, 0, 0.16));
    profileCard(lerp(k % 2 ? -600 : 1680, 540, a), 1080, PEOPLE[k], { rot: lerp(k % 2 ? -0.3 : 0.3, (k - 1) * 0.03, a) });
  }));
  // v15: swipe right → CONNECT
  at(s0('v15'), (t, lt) => {
    paper(); const d = eo(seg(lt, 0.1, 0.55)), f = Math.pow(seg(lt, 0.7, 1.1), 2);
    T.g.setTransform(1, 0, 0, 1, 0, 0); const gr = T.g.createLinearGradient(W - 400, 0, W, 0); gr.addColorStop(0, 'rgba(123,92,255,0)'); gr.addColorStop(1, `rgba(123,92,255,${0.5 * d})`); T.g.fillStyle = gr; T.g.fillRect(W - 400, 0, 400, H);
    profileCard(540, 1080, PEOPLE[2], { sc: lerp(0.92, 1, seg(lt, 0.7, 1.0)) });
    profileCard(540 + d * 200 + f * 1200, 1080 + f * 100, PEOPLE[0], { rot: d * 0.14 + f * 0.4, stamp: seg(lt, 0.3, 0.5), kind: 'connect' });
    const hx = 540 + d * 260 + f * 1200; hand(hx + 120, 1250, -0.5, 40, '#d49a6a');
  });
  // v16: swipe left → SKIP, then Rahul "shhh"
  at(s0('v16'), (t, lt) => {
    paper(); const d = eo(seg(lt, 0.05, 0.45)), f = Math.pow(seg(lt, 0.55, 0.9), 2);
    profileCard(540, 1080, PEOPLE[1], { sc: lerp(0.92, 1, seg(lt, 0.55, 0.85)) });
    profileCard(540 - d * 200 - f * 1200, 1080 + f * 100, PEOPLE[2], { rot: -d * 0.14 - f * 0.4, stamp: seg(lt, 0.2, 0.4), kind: 'skip' });
  });
  at(s0('v16') + 1.1, (t, lt) => {
    hall(); student({ who: 'rahul', x: 540, y: 2300, s: 2.4, face: 1, t, look: [-0.6, 0], mouth: { o: 0, sm: 0.2, w: 0.5 }, lid: 0.35, brow: -0.3, armR: { h: [-62, -66], bend: 10, fist: true } });
    T.push(); T.translate(800, 880); T.scale(back(seg(lt, 0, 0.2))); T.text('shhh…', 0, 0, { font: '400 90px "Titan One"', fill: '#fff', outlineW: 18 }); T.pop();
  });
  // v17: skills → role → GitHub (zoom cuts)
  const v17d = () => (s1('v17') - s0('v17')) / 3;
  at(s0('v17'), (t, lt) => { paper(true); let x = 120; ['Node.js', 'PostgreSQL', 'Go', 'Docker'].forEach((s, i) => { const a = back(seg(lt, i * 0.08, i * 0.08 + 0.2)); if (a > 0) pillT(140 + (i % 2) * 420, 820 + Math.floor(i / 2) * 200, s, { px: 64, scale: a }); }); void x; });
  at(s0('v17') + v17d(), (t, lt) => { paper(); pillT(240, 1000, 'BACKEND', { fill: B.purple, col: '#fff', px: 110, scale: back(seg(lt, 0, 0.2)) }); });
  at(s0('v17') + 2 * v17d(), (t, lt) => {
    paper(true); const cs = 30, gp = 8, cols = 26, rows = 7, x0 = (W - cols * (cs + gp)) / 2, y0 = 900;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const lv = hash(i * 7.1 + j * 13.3), on = seg(lt, (i + j) * 0.02, (i + j) * 0.02 + 0.08);
      T.g.setTransform(1, 0, 0, 1, 0, 0); T.g.fillStyle = lv > 0.35 && on > 0 ? `rgba(123,92,255,${(lv > 0.8 ? 1 : lv > 0.6 ? .7 : .4) * on})` : '#2e2845'; T.g.beginPath(); T.g.roundRect(x0 + i * (cs + gp), y0 + j * (cs + gp), cs, cs, 7); T.g.fill(); }
    T.reset(); T.text('VERIFIED WITH GITHUB ✓', W / 2, 1260, { font: '400 54px "Titan One"', fill: B.soft });
  });
  // v18: and why you match
  at(s0('v18'), (t, lt) => { paper(); profileCard(540, 760, PEOPLE[0], { sc: 1.25, why: 1 }); });
  // v19: teams looking for teammates — wall of team cards with blinking needs
  at(s0('v19'), (t, lt) => {
    paper(true); const TEAMS = [['Team Nova', 'DESIGNER'], ['Byte Riders', 'ML'], ['404 Found', 'BACKEND'], ['Night Owls', 'FRONTEND'], ['Pixel Pals', 'PITCH'], ['Null Ptrs', 'BACKEND']];
    TEAMS.forEach(([n, need], i) => { const x = 60 + (i % 2) * 500, y = 480 + Math.floor(i / 2) * 340, a = back(seg(lt, i * 0.07, i * 0.07 + 0.2)); if (a <= 0) return;
      T.push(); T.translate(x + 230, y + 140); T.scale(a); T.translate(-(x + 230), -(y + 140));
      card(x, y, 460, 290, { fill: '#fffdf6', r: 28 }); T.text(n, x + 34, y + 70, { font: '400 50px "Titan One"', fill: B.ink, align: 'left' });
      T.text('NEEDS', x + 34, y + 150, { font: '800 26px "Baloo 2"', fill: '#6b6580', align: 'left' });
      const on = Math.floor(t * 3 + i) % 2 === 0; pillT(x + 34, y + 215, need, { fill: on ? B.purple : '#fffdf6', col: on ? '#fff' : B.ink, px: 34 }); T.pop(); });
  });
  // v20: they accept → connected
  at(s0('v20'), (t, lt) => {
    paper(); T.push(); T.translate(540, 950); T.scale(back(seg(lt, 0, 0.2)));
    card(-420, -170, 840, 340, { fill: '#fffdf6' }); T.text('Priya accepted', -380, -60, { font: '400 60px "Titan One"', fill: B.ink, align: 'left' });
    T.text('your team-up request', -380, 10, { font: '800 40px "Baloo 2"', fill: '#6b6580', align: 'left' });
    pillT(-380, 100, 'CONNECTED', { fill: B.purple, col: '#fff', px: 36, scale: back(seg(lt, 0.4, 0.6)) }); T.pop();
    if (lt > 0.3) check(860, 760, 120 * back(seg(lt, 0.3, 0.5)));
  });
  // v21: chat, network, meet — chat bubbles + Priya waving inside the chat
  at(s0('v21'), (t, lt) => {
    paper(true); card(60, 420, 960, 1180, { fill: '#fffdf6' });
    const g = T.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(70, 430, 940, 300); g.clip(); g.restore();
    T.push(); T.translate(200, 620); T.scale(0.55); student({ who: 'priya', x: 0, y: 330, s: 1, face: 1, t, mouth: { o: 0.4, sm: 1 }, lid: 0, armR: { h: [90, -170 + Math.sin(t * 14) * 30], bend: 30 }, noBadge: true }); T.pop();
    T.text('Priya S.', 330, 540, { font: '400 54px "Titan One"', fill: B.ink, align: 'left' }); T.text('● online', 330, 600, { font: '800 32px "Baloo 2"', fill: B.green, align: 'left' });
    T.stroke([[60, 700], [1020, 700]], 6);
    const MS = [[0.15, 'saw you need a backend dev', 0], [0.6, 'YES. city hack this weekend?', 1], [1.15, 'typing…', 0], [1.6, "I'm in. let's build", 0]];
    let y = 800;
    MS.forEach(([tt, s, mine]) => { if (lt < tt) return; if (s === 'typing…' && lt > 1.6) return; const a = back(seg(lt, tt, tt + 0.15));
      g.font = '800 40px "Baloo 2"'; const w = g.measureText(s).width + 70;
      T.push(); T.translate(mine ? 980 - w / 2 : 100 + w / 2, y + 45); T.scale(a);
      T.shape(T.rr(-w / 2, -48, w, 96, 44), { fill: mine ? B.purple : '#ece8f5', lw: 6 }); T.text(s, 0, 4, { font: '800 40px "Baloo 2"', fill: mine ? '#fff' : B.ink }); T.pop();
      y += 140; });
    if (lt > 0.9) T.text('Seen', 960, 1010, { font: '800 28px "Baloo 2"', fill: '#8a8599', align: 'right' });
  });
  // v22: search anyone
  at(s0('v22'), (t, lt) => {
    paper(); const q = 'ML', n = Math.floor(clamp(lt / 0.3) * q.length + 0.01);
    card(80, 520, 920, 140, { fill: '#fffdf6', r: 70 }); T.reset();
    T.shape(T.ell(150, 585, 26, 26, 20), { lw: 8, stroke: true }); T.stroke([[170, 605], [192, 627]], 9);
    T.text(n ? q.slice(0, n) : 'search people, teams, skills', 220, 594, { font: `${n ? 400 : 800} ${n ? 64 : 40}px ${n ? '"Titan One"' : '"Baloo 2"'}`, fill: n ? B.ink : '#9a94ad', align: 'left' });
    [['Dev K.', 'ML · Python · PyTorch'], ['Ananya R.', 'ML · Data · SQL'], ['Team Nova', 'needs ML']].forEach(([a, b], i) => { const s = back(seg(lt, 0.45 + i * 0.1, 0.65 + i * 0.1)); if (s <= 0) return;
      T.push(); T.translate(540, 820 + i * 220); T.scale(s); card(-440, -90, 880, 180, { fill: '#fffdf6', r: 30 });
      T.shape(T.ell(-340, 0, 56, 56, 30), { fill: ['#ffd23f', '#ff9ecb', B.soft][i], lw: 6 }); T.text(a, -250, -18, { font: '400 50px "Titan One"', fill: B.ink, align: 'left' });
      T.text(b, -250, 40, { font: '800 32px "Baloo 2"', fill: '#6b6580', align: 'left' }); T.pop(); });
  });
  // v23: built for B.Tech students, real GitHub
  at(s0('v23'), (t, lt) => {
    paper(true); stampT(540, 900, 'FOR B.TECH STUDENTS', B.soft, seg(lt, 0, 0.15), -0.08, 74);
    if (lt > 1.2) { const a = back(seg(lt, 1.2, 1.4)); T.push(); T.translate(540, 1200); T.scale(a); pillT(-300, 0, '✓ REAL GITHUB PROFILES', { fill: B.purple, col: '#fff', px: 44 }); T.pop(); }
  });
  // v24: ₹0 full purple flash
  at(s0('v24'), (t, lt) => {
    T.screenRect(B.purple); const a = seg(lt, 0, 0.15), k = lerp(2, 1, eo(a));
    T.push(); T.translate(540, 1000); T.scale(k); T.text('₹0', 0, 0, { font: '400 420px "Titan One"', fill: '#fff', outlineW: 36 }); T.pop();
    T.text('FREE', 540, 1330, { font: '400 90px "Titan One"', fill: B.ink, outlineW: 0 });
  });
  // v25: keep your friends — 3 stay, proud
  at(s0('v25'), (t, lt) => {
    hall(); const xs = [180, 540, 900];
    ['rahul', 'sneha', 'karthik'].forEach((who, i) => student({ who, x: xs[i], y: 1840, s: 1.45, face: i === 2 ? -1 : 1, t, armL: { h: [110, 30], bend: 30, fist: true }, armR: { h: [-110, 30], bend: -30, fist: true }, mouth: { o: 0, sm: 1.1 }, lid: 0.3, brow: -0.3, headTilt: -0.08 }));
  });
  // v26: Priya drops into the last slot; Aarav slides over and high-fives
  at(s0('v26'), (t, lt) => {
    hall(); const xs = [120, 340, 560, 780];
    SQ.forEach((who, i) => student({ who, x: xs[i] - (i === 3 ? 0 : 0), y: 1840, s: 1.25, face: 1, t, mouth: { o: 0.5, sm: 1 }, lid: who === 'aarav' ? 0.3 : 0, look: [1, 0] }));
    const d = seg(lt, 0.1, 0.45), y = lerp(-400, 1840, d * d), land = Math.exp(-Math.max(0, lt - 0.45) * 12);
    student({ who: 'priya', x: 970, y, s: 1.3, face: -1, t, sq: lt > 0.45 ? 1 - 0.2 * land : 1.1, mouth: { o: 0.4, sm: 1 }, lid: 0, armR: { h: [50, -170], bend: 20 } });
    if (lt > 0.45 && lt < 0.9) { T.reset(); T.text('THUD', 900, 1300, { font: '400 80px "Titan One"', fill: '#fff', outlineW: 16 }); }
  });
  // v27: join the waitlist
  at(s0('v27'), (t, lt) => {
    paper(); const a = back(seg(lt, 0, 0.25));
    T.push(); T.translate(540, 980); T.scale(a); T.rotate(-0.03);
    T.shape(T.rr(-420, -110, 840, 220, 110), { fill: B.ink, stroke: false, boil: .3 }); T.shape(T.rr(-430, -124, 840, 220, 110), { fill: B.purple, lw: 9 });
    T.text('JOIN THE WAITLIST', 0, -8, { font: '400 76px "Titan One"', fill: '#fff' }); T.pop();
    if (lt > 0.6) { T.text('link in bio  ·  findmyteam.tech', 540, 1230, { font: '800 50px "Baloo 2"', fill: B.ink }); }
  });
  // tag: the Judge stamps SELECTED, the squad celebrates
  at(s1('v27') + 0.15, (t, lt) => {
    hall(); const xs = [110, 320, 530, 740, 950];
    ['rahul', 'sneha', 'karthik', 'aarav', 'priya'].forEach((who, i) => student({ who, x: xs[i], y: 1850 - Math.abs(Math.sin((lt * 6) + i)) * 40 * (lt > 0.5 ? 1 : 0), s: 1.1, face: i < 3 ? 1 : -1, t, armL: { h: [-70, -190], bend: -20, fist: true }, armR: { h: [70, -190], bend: 20, fist: true }, mouth: { o: 0.8, sm: 1, w: 1.2 }, lid: 0 }));
    T.push(); T.translate(540, 1000); T.rotate(-0.06); T.shape(T.rr(-240, -150, 480, 300, 12), { fill: '#fffdf6', lw: 7 });
    T.text('TEAM FMT', 0, -70, { font: '800 40px "Baloo 2"', fill: B.ink }); stampT(0, 40, 'SELECTED', B.green, seg(lt, 0.25, 0.4), -0.14, 72); T.pop();
  });
  return S.sort((a, b) => a[0] - b[0]);
}
import { hand as handC } from './chars.js';
const hand = (x, y, a, r = 40, col = '#d49a6a') => handC(x, y, a, r, col);

// ───────────── events for the sound mix ─────────────
export function events() {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  const S = SHOTS(); S.forEach(([t], i) => i && ev(t, 'cut'));
  ev(0.3, 'stamp'); ev(s0('v03') + 0.45, 'ding'); ev(s0('v04') + 0.55, 'ding'); ev(s0('v05'), 'boom'); ev(s0('v09'), 'alarm');
  ev(s0('v10'), 'whoosh'); ev(s1('v11') + 0.2, 'pop'); ev(s0('v12'), 'stamp'); ev(s0('v13') + 0.75, 'pop'); ev(s0('v13') + 1.35, 'boing');
  ev(s0('v15') + 0.3, 'stamp'); ev(s0('v15') + 0.7, 'whoosh'); ev(s0('v16') + 0.2, 'thud'); ev(s0('v16') + 0.55, 'whoosh');
  ev(s0('v20') + 0.3, 'ding'); ev(s0('v21') + 0.15, 'pop'); ev(s0('v21') + 0.6, 'pop'); ev(s0('v21') + 1.6, 'pop'); ev(s0('v22'), 'type');
  ev(s0('v23'), 'stamp'); ev(s0('v24'), 'boom'); ev(s0('v26') + 0.45, 'thud'); ev(s0('v26') + 0.5, 'ding'); ev(s1('v27') + 0.4, 'stamp'); ev(s1('v27') + 0.5, 'cheer');
  ORDER.forEach(id => ev(TL[id].t0, 'vo', { id }));
  return E.sort((a, b) => a.t - b.t);
}

// ───────────── render ─────────────
let SH = null, off = null;
export function render(main, t) {
  if (!SH) SH = SHOTS();
  if (!off) { off = document.createElement('canvas'); off.width = W; off.height = H; }
  let k = 0; for (let i = 0; i < SH.length; i++) if (t >= SH[i][0]) k = i;
  const [t0, fn] = SH[k], lt = t - t0;
  T.init(off); T.frame(t); fn(t, lt);
  // cut punch: each new shot scales in from 1.06 over 0.12 s
  const g = main; g.setTransform(1, 0, 0, 1, 0, 0);
  const p = k ? clamp(lt / 0.12) : 1, s = 1 + 0.06 * (1 - eo(p));
  g.save(); g.translate(W / 2, H / 2); g.scale(s, s); g.translate(-W / 2, -H / 2); g.drawImage(off, 0, 0); g.restore();
  T.init(main.canvas); T.S.sid = 900; meter(t);
  caption(g, t);
}
