
// ───────── hook overlays (on top of the 3D) ─────────
import { render3d } from './hook3d.js';
function hookT() { return { strike: s1('v01') - .25, xr0: s0('v02') - .05, xr1: s1('v02') + .2, scar0: s0('v03') - .05, scar1: s1('v03') + .15, surv0: s0('v04') - .05, room0: s0('v05') - .05, room1: s1('v05') + .4 }; }
function hookCaption(g, t) {
  const ids = ['v01', 'v02', 'v03', 'v04', 'v05']; const id = ids.find(i => t >= s0(i) - .05 && t < (ids[ids.indexOf(i) + 1] ? s0(ids[ids.indexOf(i) + 1]) - .05 : s0('v06') - .05)); if (!id) return;
  const text = CAP[id][0], words = text.split(' '); const items = []; let inKey = false;
  words.forEach((w, k) => { const key = inKey || w.startsWith('*'); if (w.startsWith('*')) inKey = true; if (/\*[.,?…:]*$/.test(w)) inKey = false; items.push([w.replace(/\*/g, ''), wt(id, Math.min(k, (WORDS[id] || []).length - 1)), key]); });
  const px = 66, maxW = 900; g.font = F(px, 800); const lines = [[]]; let lw = 0;
  items.forEach(it => { const ww = g.measureText(it[0] + ' ').width; if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push([...it, ww]); lw += ww; });
  let y = 1330 - (lines.length - 1) * px * .55;
  lines.forEach(L => { const tw2 = L.reduce((a, it) => a + it[3], 0); let x = 540 - tw2 / 2;
    L.forEach(([w, ta, key, ww]) => { const p = clamp((t - ta + .03) / .1); if (p > 0) { g.save(); const s = 1 + .25 * (1 - eo(p)); g.translate(x + ww / 2, y); g.scale(s, s); g.font = F(px, 800); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = 'rgba(0,0,0,.85)'; g.strokeText(w, -g.measureText(' ').width / 2, 0); g.fillStyle = key ? '#ffd84d' : '#ffffff'; g.fillText(w, -g.measureText(' ').width / 2, 0); g.restore(); } x += ww; });
    y += px * 1.12; });
}
function hookOverlay(g, t) {
  const T = hookT();
  // vignette
  const gr = g.createRadialGradient(540, 960, 500, 540, 960, 1250); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // strike flash
  const lf = t - T.strike; if (lf >= 0 && lf < .7) { g.fillStyle = `rgba(235,245,255,${(lf < .08 || (lf > .14 && lf < .22) ? .95 : .6) * (1 - lf / .7)})`; g.fillRect(0, 0, W, H); }
  // 300,000,000 V
  if (t > T.xr0 && t < T.scar0) { const lt = t - T.xr0, n = Math.round(300000000 * eo(clamp(lt / 1.6))), s = n.toLocaleString('en-US') + ' V';
    g.save(); g.font = F(92, 800, 'Mono'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ffd84d'; g.shadowBlur = 30; g.fillStyle = '#ffd84d'; g.fillText(s, 540, 330); g.restore();
    txt(g, 'IN A SPLIT SECOND', 540, 420, 30, { wt: 700, fam: 'Mono', col: '#9fd2ff', align: 'center', a: seg(lt, .6, .9) }); }
  if (t > T.scar0 && t < T.surv0) txt(g, 'LICHTENBERG FIGURE', 540, 320, 34, { wt: 700, fam: 'Mono', col: '#ffffff', align: 'center', a: seg(t, wt('v03', 6), wt('v03', 6) + .3) });
  if (t > T.surv0 && t < T.room0) pop(g, t, T.surv0 + .2, 540, 360, () => { g.fillStyle = 'rgba(0,0,0,.55)'; rr(g, 270, 300, 540, 120, 60); g.fill(); txt(g, '9 IN 10 SURVIVE', 540, 362, 50, { wt: 800, fam: 'Mono', col: '#ffffff', align: 'center' }); });
  if (t > T.room0) { const ts = wt('v05', 8) || s1('v05') - .6; if (t > ts) pop(g, t, ts, 540, 760, () => { g.save(); g.translate(540, 760); g.rotate(-.12); g.strokeStyle = C.red; g.lineWidth = 14; rr(g, -330, -85, 660, 170, 18); g.stroke(); txt(g, 'ELIMINATED', 0, 4, 100, { wt: 800, col: C.red, align: 'center' }); g.restore(); }, { from: 2.2, d: .16 }); }
}

// ───────── FindMyTeam (2D motion graphics) ─────────
const SC = []; const scene = (t0, fn) => SC.push({ t0, fn });
const FR = [['RA', 'Rahul', '#f2c14e'], ['SN', 'Sneha', '#9ad1c9'], ['KA', 'Karthik', '#f5a08a'], ['AR', 'Aarav', '#c9c4e8']];
function card(g, cx, cy, P, o = {}) { const { rot = 0, s = 1, stamp = 0, kind = 'c' } = o; const w = 600, h = 780;
  g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(s, s); g.translate(-w / 2, -h / 2); panel(g, 0, 0, w, h, { r: 30 });
  g.fillStyle = P[4]; rr(g, 24, 24, w - 48, 300, 20); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 3; rr(g, 24, 24, w - 48, 300, 20); g.stroke(); avatar(g, w / 2, 174, 96, P[0], C.white);
  txt(g, P[1], 40, 385, 58, { wt: 800 }); txt(g, 'B.Tech · ' + P[5], 40, 440, 26, { wt: 500, fam: 'Mono', col: C.mid });
  pill(g, 40, 515, P[2], { px: 30, fill: C.red, col: C.white, line: null }); let x = 40; P[3].forEach(sk => { x += pill(g, x, 605, sk, { px: 28, mono: false }) + 12; });
  g.fillStyle = C.cream2; rr(g, 24, 680, w - 48, 70, 12); g.fill(); txt(g, 'why you match → your team needs ' + P[2].toLowerCase(), 44, 716, 22, { wt: 700, fam: 'Mono' });
  if (stamp > 0) { g.save(); g.translate(kind === 'c' ? 170 : w - 170, 120); g.rotate(kind === 'c' ? -.25 : .25); const k = lerp(1.8, 1, eo(stamp)); g.scale(k, k); g.globalAlpha = clamp(stamp * 3);
    g.strokeStyle = kind === 'c' ? C.red : C.mid; g.lineWidth = 9; rr(g, -150, -54, 300, 108, 14); g.stroke(); txt(g, kind === 'c' ? 'CONNECT' : 'SKIP', 0, 4, 58, { wt: 800, fam: 'Mono', col: kind === 'c' ? C.red : C.mid, align: 'center' }); g.restore(); }
  g.restore(); }
const PPL = [['PS', 'Priya S.', 'BACKEND', ['Node.js', 'Postgres'], '#c9c4e8', 'Northgate Engg.'], ['DK', 'Dev K.', 'FRONTEND', ['React', 'CSS'], '#f2c14e', 'Riverside Tech'], ['MJ', 'Meera J.', 'DESIGN', ['Figma', 'UI/UX'], '#f5a08a', 'Lakeview Inst.']];
export function buildScenes() {
  SC.length = 0;
  // v06 — the problem isn't you, it's who you team up with
  scene(s0('v06') - .04, (g, t) => {
    pop(g, t, s0('v06'), 540, 640, () => { panel(g, 340, 520, 400, 240, { r: 20, line: C.ink }); avatar(g, 440, 640, 60, 'YOU', C.cream2); txt(g, 'you', 530, 610, 46, { wt: 800 });
      if (t > wt('v06', 2)) { tick(g, 690, 600, 56); txt(g, 'not the problem', 530, 665, 24, { wt: 600, fam: 'Mono', col: C.green }); } });
    FR.forEach((f, i) => { const ta = wt('v06', 6) - .1 + i * .08, x = 60 + i * 250, y = 1050; pop(g, t, ta, x + 105, y, () => {
      const sh = t > wt('v06', 8) ? Math.sin(t * 60 + i) * 6 * (1 - seg(t, wt('v06', 8), wt('v06', 8) + .5)) : 0; g.save(); g.translate(sh, 0);
      panel(g, x, y - 120, 210, 260, { r: 16 }); avatar(g, x + 105, y - 40, 50, f[0], f[2]); txt(g, f[1], x + 105, y + 40, 32, { wt: 800, align: 'center' }); pill(g, x + 20, y + 95, 'FRONTEND', { px: 22 }); g.restore(); }, { d: .2 }); });
    if (t > wt('v06', 8)) pop(g, t, wt('v06', 8), 540, 1270, () => { g.fillStyle = C.red; rr(g, 230, 1225, 620, 90, 12); g.fill(); txt(g, 'SAME SKILLS. SAME GAPS.', 540, 1271, 34, { wt: 800, fam: 'Mono', col: C.white, align: 'center' }); });
  });
  // v07 — colleges snap into one place
  const COLS = ['Northgate Engg.', 'Riverside Tech', 'Lakeview Inst.', 'Hillside Univ.', 'Metro Engg.', 'Eastend Tech'];
  scene(s0('v07') - .04, (g, t) => {
    const snap = eio(seg(t, wt('v07', 9) - .1, wt('v07', 9) + .35)), wx = 110, wy = 520, ww = 860, wh = 800;
    if (snap > 0) { g.save(); g.globalAlpha = snap; panel(g, wx, wy, ww, wh, { title: 'findmyteam.tech', tag: 'all colleges' }); g.restore(); }
    COLS.forEach((c, i) => { const t0 = s0('v07') + i * .12, a = eo(seg(t, t0, t0 + .3)); if (a <= 0) return;
      const sx = i % 2 ? 1500 : -500, sy = 500 + i * 170, tx = wx + 40 + (i % 2) * 400, ty = wy + 130 + Math.floor(i / 2) * 210;
      const fx = lerp(lerp(sx, 540 - 190, a), tx, snap), fy = lerp(lerp(sy, 600 + i * 130, a), ty, snap), r = (1 - snap) * (i % 2 ? .12 : -.12);
      g.save(); g.translate(fx + 180, fy + 80); g.rotate(r); g.translate(-(fx + 180), -(fy + 80)); panel(g, fx, fy, 380, 170, { r: 14 }); txt(g, c, fx + 24, fy + 52, 34, { wt: 800 });
      for (let k = 0; k < 5; k++) { g.fillStyle = [C.red, C.ink, C.grey, C.ink, C.red][k]; g.beginPath(); g.arc(fx + 50 + k * 54, fy + 118, 22, 0, 6.283); g.fill(); } g.restore(); });
  });
  // v08 — swipe right (connect), swipe left (skip)
  scene(s0('v08') - .04, (g, t) => {
    const r0 = wt('v08', 1), l0 = wt('v08', 7), dR = eo(seg(t, r0 - .15, r0 + .2)), fR = Math.pow(seg(t, r0 + .3, r0 + .6), 2), dL = eo(seg(t, l0 - .15, l0 + .2)), fL = Math.pow(seg(t, l0 + .25, l0 + .55), 2);
    card(g, 556, 950, PPL[2], { s: lerp(.94, 1, fL) });
    if (fL < 1) card(g, 540 - dL * 180 - fL * 1200, 920 + fL * 120, PPL[1], { rot: -dL * .12 - fL * .4, stamp: seg(t, l0, l0 + .15), kind: 's', s: lerp(.97, 1, fR) });
    if (fR < 1) { const gr = g.createLinearGradient(W - 300, 0, W, 0); gr.addColorStop(0, 'rgba(240,74,20,0)'); gr.addColorStop(1, `rgba(240,74,20,${.35 * dR * (1 - fR)})`); g.fillStyle = gr; g.fillRect(W - 300, 0, 300, H);
      card(g, 540 + dR * 180 + fR * 1200, 900 + fR * 120, PPL[0], { rot: dR * .12 + fR * .4, stamp: seg(t, r0, r0 + .15), kind: 'c' }); cursor(g, 640 + dR * 220 + fR * 600, 1150, 1.6, dR > .05 && dR < .95 ? 1 : 0); }
    if (t > r0 + .45 && t < l0 + .2) pop(g, t, r0 + .45, 540, 1360, () => { g.fillStyle = C.ink; rr(g, 200, 1310, 680, 100, 50); g.fill(); txt(g, 'team-up request sent ✓', 540, 1362, 34, { wt: 700, fam: 'Mono', col: C.white, align: 'center' }); });
  });
  // v09 — the empty slot fills
  scene(s0('v09') - .04, (g, t) => {
    const x = 90, y = 470, w = 900, h = 860; pop(g, t, s0('v09'), x + w / 2, y + h / 2, () => {
      panel(g, x, y, w, h, { title: 'your_team', tag: t > wt('v09', 5) + .3 ? '5/5 ✓' : '4/5' });
      FR.forEach((f, i) => { const yy = y + 150 + i * 135; avatar(g, x + 90, yy, 46, f[0], f[2]); txt(g, f[1], x + 160, yy - 14, 40, { wt: 800 }); txt(g, 'frontend', x + 160, yy + 26, 24, { wt: 500, fam: 'Mono', col: C.mid }); });
      const yy = y + 150 + 4 * 135, ta = wt('v09', 5) - .05, p = eo(seg(t, ta, ta + .35));
      if (p <= 0) { g.save(); g.setLineDash([12, 10]); g.strokeStyle = C.red; g.lineWidth = 4; rr(g, x + 24, yy - 58, w - 48, 116, 14); g.stroke(); g.restore(); txt(g, '? BACKEND · missing', x + 70, yy, 36, { wt: 800, fam: 'Mono', col: C.red }); }
      else { g.save(); g.translate((1 - p) * 900, 0); g.fillStyle = 'rgba(240,74,20,.1)'; rr(g, x + 24, yy - 58, w - 48, 116, 14); g.fill(); g.strokeStyle = C.red; g.lineWidth = 4; rr(g, x + 24, yy - 58, w - 48, 116, 14); g.stroke();
        avatar(g, x + 90, yy, 46, 'PS', '#c9c4e8'); txt(g, 'Priya S.', x + 160, yy - 14, 40, { wt: 800 }); txt(g, 'other college · BACKEND', x + 160, yy + 26, 24, { wt: 700, fam: 'Mono', col: C.red }); g.restore();
        if (p >= 1) { const q = back(seg(t, ta + .35, ta + .55)); g.save(); g.translate(x + w - 80, yy); g.scale(q, q); tick(g, 0, 0, 56); g.restore(); } }
    });
  });
  // v10 — live + free (full red)
  scene(s0('v10') - .04, (g, t) => {
    pop(g, t, s0('v10'), 540, 820, () => txt(g, 'FindMyTeam', 540, 800, 128, { wt: 800, col: C.white, align: 'center' }), { from: 2, d: .2 });
    [['● LIVE', wt('v10', 2)], ['₹0 · FREE', wt('v10', 6)]].forEach(([s, ta], i) => pop(g, t, ta, 540, 990 + i * 150, () => { g.save(); g.translate(540, 990 + i * 150); g.rotate(i ? .03 : -.03); g.fillStyle = C.ink; rr(g, -260, -55, 520, 110, 14); g.fill(); txt(g, s, 0, 2, 54, { wt: 800, fam: 'Mono', col: C.white, align: 'center' }); g.restore(); }, { d: .18 }));
    pop(g, t, wt('v10', 8), 540, 1330, () => txt(g, 'link in bio · findmyteam.tech', 540, 1330, 40, { wt: 700, fam: 'Mono', col: C.ink, align: 'center' }));
  });
  SC.sort((a, b) => a.t0 - b.t0);
}

// ───────── events (sound) ─────────
export function events() {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o }); const T = hookT();
  ev(0, 'rain', { d: T.xr0 }); ev(T.strike, 'thunder'); ev(T.xr0, 'zap', { d: T.xr1 - T.xr0 }); ev(T.scar0, 'crackle', { d: T.scar1 - T.scar0 }); ev(T.surv0, 'rain_soft', { d: T.room0 - T.surv0 }); ev(T.room0, 'hum', { d: T.room1 - T.room0 });
  [T.xr0, T.scar0, T.surv0, T.room0].forEach(x => ev(x, 'cut')); ev(wt('v05', 8) || s1('v05') - .6, 'stamp');
  SC.forEach(s => ev(s.t0, 'whoosh')); for (const id of ORDER.slice(5)) (WORDS[id] || []).forEach(([, tt], k) => { if (k % 2 === 0) ev(s0(id) + tt, 'tick'); });
  ev(s0('v06') - 1.0, 'riser'); ev(s0('v06'), 'impact'); ev(wt('v08', 1), 'stamp'); ev(wt('v08', 1) + .3, 'swoosh'); ev(wt('v08', 7), 'stamp2'); ev(wt('v08', 7) + .25, 'swoosh');
  ev(wt('v09', 5), 'swoosh'); ev(wt('v09', 5) + .4, 'ding'); ev(s0('v10'), 'impact');
  ORDER.forEach(id => ev(s0(id), 'vo', { id }));
  return E.sort((a, b) => a.t - b.t);
}

// ───────── render ─────────
export function render(g, t) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (t < s0('v06') - .04) {
    const c3 = render3d(t, hookT()); const T = hookT(), lf = t - T.strike, sh = lf > 0 && lf < .5 ? (1 - lf / .5) * 18 : 0;
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.drawImage(c3, Math.sin(t * 90) * sh, Math.cos(t * 77) * sh);
    hookOverlay(g, t); hookCaption(g, t); return;
  }
  let k = 0; for (let i = 0; i < SC.length; i++) if (t >= SC[i].t0) k = i;
  const S = SC[k], lt = t - S.t0, kind = S.t0 >= s0('v10') - .05 ? 'red' : 'cream';
  const punch = 1 + 0.06 * (1 - eo(lt / 0.16)), drift = 1 + 0.015 * Math.sin(t * 0.9), beat = 1 + 0.008 * Math.exp(-((t % (60 / 122)) * 14));
  bg(g, t, kind); header(g, t, kind === 'red');
  g.save(); g.translate(540, 900); g.scale(punch * drift * beat, punch * drift * beat); g.translate(-540, -900); S.fn(g, t); g.restore();
  caption(g, t, kind);
  if (kind !== 'red') { widget(g, t, false); badge(g, t, false); }
}
