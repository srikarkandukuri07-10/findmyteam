
// ───────── stickman (ink lines, hand-drawn wobble at 12 fps) ─────────
// P: { x, y (feet), s, la:[shoulder, elbow], ra, ll:[hip, knee], rl, lean, tilt, face: 'smile'|'sad'|'shock'|'sleep'|'flat', col, tag }
function wob(t, k) { const f = Math.floor(t * 12); return (hash(f * 1.3 + k * 7.7) - .5) * 2.2; }
function limb(g, x, y, a1, a2, L, t, k) {
  const ex = x + Math.sin(a1) * L + wob(t, k), ey = y + Math.cos(a1) * L + wob(t, k + 1);
  const hx = ex + Math.sin(a1 + a2) * L + wob(t, k + 2), hy = ey + Math.cos(a1 + a2) * L + wob(t, k + 3);
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(ex, ey, ex, ey); g.lineTo(hx, hy); g.stroke(); return [hx, hy];
}
function stick(g, t, P) {
  const { x, y, s = 1, la = [0.35, 0.2], ra = [0.35, 0.2], ll = [0.18, -0.05], rl = [0.18, -0.05], lean = 0, tilt = 0, face = 'smile', col = C.ink, tag = null, k = 0, alpha = 1, rot = 0 } = P;
  g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(rot); g.scale(s, s); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
  const hip = [0, -82], neck = [Math.sin(lean) * 92, -82 - Math.cos(lean) * 92];
  limb(g, hip[0], hip[1], -ll[0], -ll[1], 42, t, k + 1); limb(g, hip[0], hip[1], rl[0], rl[1], 42, t, k + 5);
  g.beginPath(); g.moveTo(hip[0] + wob(t, k + 9), hip[1]); g.lineTo(neck[0] + wob(t, k + 10), neck[1]); g.stroke();
  const sh = [neck[0] * 0.92, neck[1] + 10];
  const hl = limb(g, sh[0], sh[1], -la[0], -la[1], 48, t, k + 11);
  const hr = limb(g, sh[0], sh[1], ra[0], ra[1], 48, t, k + 15);
  const hc = [neck[0] + Math.sin(lean + tilt) * 40, neck[1] - Math.cos(lean + tilt) * 40];
  g.beginPath(); g.arc(hc[0] + wob(t, k + 20) * .5, hc[1], 34, 0, 6.283); g.fillStyle = C.cream2; g.fill(); g.stroke();
  // face
  g.save(); g.translate(hc[0], hc[1]); g.rotate(tilt); g.fillStyle = col; g.lineWidth = 5;
  if (face === 'sleep') { g.beginPath(); g.moveTo(-16, -4); g.lineTo(-6, -4); g.moveTo(6, -4); g.lineTo(16, -4); g.stroke(); }
  else { const r = face === 'shock' ? 6 : 4.5; g.beginPath(); g.arc(-11, -6, r, 0, 6.283); g.arc(11, -6, r, 0, 6.283); g.fill(); }
  g.beginPath();
  if (face === 'smile') g.arc(0, 6, 12, 0.2, Math.PI - 0.2);
  else if (face === 'sad') g.arc(0, 20, 11, Math.PI + 0.3, -0.3);
  else if (face === 'shock') { g.ellipse(0, 14, 7, 10, 0, 0, 6.283); }
  else { g.moveTo(-9, 14); g.lineTo(9, 14); }
  g.stroke(); g.restore();
  if (tag) { g.restore(); g.save(); g.globalAlpha *= alpha; pill(g, x - 55 * Math.max(1, s), y + 22, tag.s, { px: Math.max(24, 22 * s), fill: tag.on ? C.red : C.white, col: tag.on ? C.white : C.ink, line: tag.on ? null : C.ink }); g.restore(); return { hl, hr }; }
  g.restore(); return { hl, hr };
}
// arm angle helpers: angle measured from straight down, positive = towards +x
const A = { down: [0.3, 0.1], up: [2.8, 0.1], fwd: [1.5, 0], hug: [1.7, 0.4], wave: [2.5, -0.6] };

// ───────── scenes ─────────
const SC = []; const scene = (t0, kind, fn) => SC.push({ t0, kind, fn });
const FR = ['RA', 'SN', 'KA', 'AR'];

export function buildScenes() {
  SC.length = 0;
  // v01 — finger to REGISTER, STOP hand slams
  scene(0, 'cream', (g, t) => {
    const lt = t - s0('v01'), stopT = wt('v01', 5) - 0.05, reach = eo(seg(t, s0('v01') + .2, stopT)), jump = seg(t, stopT, stopT + .35);
    pop(g, t, 0, 700, 1060, () => { g.fillStyle = C.ink; rr(g, 520, 990, 380, 150, 20); g.fill(); g.fillStyle = C.red; rr(g, 520, 975, 380, 150, 20); g.fill(); txt(g, 'REGISTER', 710, 1050, 60, { wt: 800, col: C.white, align: 'center' }); }, { d: .2 });
    stick(g, t, { x: 300 - jump * 60, y: 1340, s: 2.1, ra: [lerp(0.3, 1.5, reach), 0], la: [0.35, .2], face: t > stopT ? 'shock' : 'smile', lean: jump * -0.15, k: 1 });
    if (t > stopT) pop(g, t, stopT, 700, 760, () => { g.save(); g.translate(700, 760); g.rotate(-0.12); g.fillStyle = C.red; rr(g, -190, -110, 380, 220, 30); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 6; rr(g, -190, -110, 380, 220, 30); g.stroke();
      txt(g, 'STOP ✋', 0, 4, 96, { wt: 800, col: C.white, align: 'center' }); g.restore(); }, { from: 2.4, d: .18 });
    void lt;
  });
  // v02 — scoreboard LOST · LOST · LOST, hero sad
  scene(s0('v02') - 0.04, 'cream', (g, t) => {
    pop(g, t, s0('v02') - .04, 540, 760, () => { panel(g, 140, 560, 800, 380, { title: 'past_hackathons', tag: '0 wins' });
      ['CodeStorm 26', 'City Hack', 'HackNova'].forEach((n, i) => { const yy = 700 + i * 80, ta = s0('v02') + .1 + i * .18; txt(g, n, 180, yy, 38, { wt: 700 }); if (t > ta) pop(g, t, ta, 820, yy, () => { g.save(); g.translate(820, yy); g.rotate(-0.08); g.strokeStyle = C.red; g.lineWidth = 5; rr(g, -80, -28, 160, 56, 8); g.stroke(); txt(g, 'LOST', 0, 2, 34, { wt: 800, fam: 'Mono', col: C.red, align: 'center' }); g.restore(); }, { from: 1.8, d: .14 }); }); });
    stick(g, t, { x: 540, y: 1385, s: 1.45, face: 'sad', la: [0.2, 0.1], ra: [0.2, 0.1], tilt: 0.25, k: 3 });
  });
  // v03 — friend circle: four stickmen arm in arm, red chalk ring drawn around them
  scene(s0('v03') - 0.04, 'cream', (g, t) => {
    const xs = [330, 470, 610, 750]; xs.forEach((x, i) => stick(g, t, { x, y: 1220 + Math.sin(t * 8 + i) * 6, s: 1.3, la: A.hug, ra: A.hug, face: 'smile', k: 10 + i, tag: { s: 'FRIEND' } }));
    const ta = wt('v03', 7), p = eo(seg(t, ta - .1, ta + .45));
    if (p > 0) { g.save(); g.strokeStyle = C.red; g.lineWidth = 8; g.setLineDash([22, 14]); g.beginPath(); g.ellipse(540, 1030, 380, 260, -0.05, -1.6, -1.6 + 6.283 * p); g.stroke(); g.restore();
      txt(g, 'FRIEND CIRCLE', 540, 720, 46, { wt: 800, fam: 'Mono', col: C.red, align: 'center', a: p }); }
  });
  // v04 — three quick cuts: asleep, on the phone, laptop upside down
  const v4 = [0, 1, 2].map(i => () => s0('v04') + (s1('v04') - s0('v04')) * i / 3 - 0.04);
  scene(v4[0](), 'cream', (g, t) => { stick(g, t, { x: 540, y: 1350, s: 2.4, face: 'sleep', tilt: .5, lean: .15, la: [0.2, .1], ra: [0.2, .1], k: 20 }); const u = (t * .9) % 1; txt(g, 'z z z', 700 + u * 40, 700 - u * 80, 70, { wt: 800, col: C.mid }); pill(g, 340, 1390, "NO SKILLS?", { px: 34, fill: C.white }); });
  scene(v4[1](), 'cream', (g, t) => { const r = stick(g, t, { x: 540, y: 1350, s: 2.4, face: 'flat', tilt: .35, ra: [1.3, 1.6], la: [0.2, .1], k: 24 });
    g.save(); g.translate(540 + r.hr[0] * 2.4 + 20, 1350 + r.hr[1] * 2.4 - 20); g.rotate(-0.25); g.fillStyle = C.ink; rr(g, -40, -70, 80, 140, 14); g.fill(); g.fillStyle = C.red; rr(g, -30, -58, 60, 100, 6); g.fill(); g.restore(); pill(g, 330, 1390, 'NO FOCUS?', { px: 34 }); });
  scene(v4[2](), 'cream', (g, t) => { stick(g, t, { x: 540, y: 1350, s: 2.2, face: 'shock', la: A.up, ra: A.up, k: 28 });
    g.save(); g.translate(540, 820 + Math.sin(t * 10) * 8); g.rotate(Math.PI); g.fillStyle = C.ink; rr(g, -150, -100, 300, 190, 14); g.fill(); g.fillStyle = '#4a4a4a'; rr(g, -130, -85, 260, 160, 6); g.fill(); g.fillStyle = C.ink; rr(g, -180, 90, 360, 26, 8); g.fill(); g.restore(); pill(g, 320, 1390, 'NO FIRE?', { px: 34, fill: C.red, col: C.white, line: null }); });
  // v05 — the group topples like dominoes, red ✕
  scene(s0('v05') - 0.04, 'cream', (g, t) => {
    const xs = [300, 440, 580, 720]; xs.forEach((x, i) => { const f = eo(seg(t, s0('v05') + i * .08, s0('v05') + .25 + i * .08)); stick(g, t, { x: x + f * 40, y: 1240, s: 1.4, rot: f * 1.35, face: 'shock', la: A.up, ra: A.up, k: 40 + i }); });
    const ta = s0('v05') + .45; if (t > ta) pop(g, t, ta, 540, 900, () => cross(g, 540, 900, 380), { from: 2, d: .16 });
  });
  // v06 — pull back: tiny friend circle in the middle, a page of students from other colleges, role tags lighting
  scene(s0('v06') - 0.04, 'cream', (g, t) => {
    const z = lerp(2.6, 1, eo(seg(t, s0('v06'), s0('v06') + .5)));
    g.save(); g.translate(540, 960); g.scale(z, z); g.translate(-540, -960);
    g.save(); g.strokeStyle = C.red; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.ellipse(540, 930, 95, 70, 0, 0, 6.283); g.stroke(); g.restore();
    [480, 520, 560, 600].forEach((x, i) => stick(g, t, { x, y: 960, s: .38, la: A.hug, ra: A.hug, k: 60 + i }));
    const ROLES = ['BACKEND', 'DESIGN', 'ML', 'PITCH', 'CLOUD', 'APP DEV'];
    for (let i = 0; i < 14; i++) { const an = i / 14 * 6.283 + .2, r = 330 + (i % 2) * 120, x = 540 + Math.cos(an) * r * 1.05, y = 960 + Math.sin(an) * r * 1.15; const on = t > wt('v06', 3) + i * .05;
      stick(g, t, { x, y: y + 40, s: .62, face: 'smile', la: i % 3 ? A.down : A.wave, k: 70 + i, tag: i % 2 ? { s: ROLES[i % 6], on } : null }); }
    g.restore();
  });
  // ── motion graphics from here ──
  // v07 — FMT stamp
  scene(s0('v07') - 0.04, 'cream', (g, t) => {
    const p = seg(t, s0('v07'), s0('v07') + .2), k = lerp(2.4, 1, eo(p));
    g.save(); g.translate(540, 920); g.scale(k, k); g.rotate(-0.04); halftone(g, -360, -170, 740, 360, false); g.fillStyle = C.red; rr(g, -380, -190, 740, 360, 30); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 6; rr(g, -380, -190, 740, 360, 30); g.stroke();
    txt(g, 'FindMyTeam', -10, -20, 120, { wt: 800, col: C.white, align: 'center' }); txt(g, 'hackathon teammates · beyond your circle', -10, 80, 28, { wt: 600, fam: 'Mono', col: C.white, align: 'center' }); g.restore();
  });
  // v08 — college cards fly in and snap into one window
  const COLS = ['Northgate Engg.', 'Riverside Tech', 'Lakeview Inst.', 'Hillside Univ.', 'Metro Engg.', 'Eastend Tech'];
  scene(s0('v08') - 0.04, 'cream', (g, t) => {
    const snap = eio(seg(t, wt('v08', 7) - .1, wt('v08', 7) + .4));
    const wx = 110, wy = 520, ww = 860, wh = 800;
    if (snap > 0) { g.save(); g.globalAlpha = snap; panel(g, wx, wy, ww, wh, { title: 'findmyteam.tech', tag: 'all colleges' }); g.restore(); }
    COLS.forEach((c, i) => { const t0 = s0('v08') + i * .12, a = eo(seg(t, t0, t0 + .3)); if (a <= 0) return;
      const sx = i % 2 ? 1500 : -500, sy = 500 + i * 170, tx = wx + 40 + (i % 2) * 400, ty = wy + 130 + Math.floor(i / 2) * 210;
      const fx = lerp(lerp(sx, 540 - 190, a), tx, snap), fy = lerp(lerp(sy, 600 + i * 130, a), ty, snap), r = (1 - snap) * (i % 2 ? .12 : -.12);
      g.save(); g.translate(fx + 180, fy + 80); g.rotate(r); g.translate(-(fx + 180), -(fy + 80));
      panel(g, fx, fy, 380, 170, { r: 14 }); txt(g, c, fx + 24, fy + 52, 34, { wt: 800 });
      for (let k = 0; k < 5; k++) { g.fillStyle = [C.red, C.ink, C.grey, C.ink, C.red][k]; g.beginPath(); g.arc(fx + 50 + k * 54, fy + 118, 22, 0, 6.283); g.fill(); }
      g.restore(); });
  });
  // v09 — FIND TEAMMATES / FILL OPEN SPOTS / NETWORK
  scene(s0('v09') - 0.04, 'cream', (g, t) => {
    const P = [['FIND TEAMMATES', 1], ['FILL OPEN SPOTS', 3], ['GROW YOUR NETWORK', 12]];
    P.forEach(([s, w], i) => { const ta = wt('v09', w) - .15, y = 560 + i * 280; pop(g, t, ta, 540, y, () => {
      g.save(); g.translate(540, y); g.rotate((i - 1) * 0.03); halftone(g, -400, -90, 820, 200, false); g.fillStyle = i === 1 ? C.red : C.white; rr(g, -420, -110, 840, 200, 20); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 4; rr(g, -420, -110, 840, 200, 20); g.stroke();
      txt(g, String(i + 1).padStart(2, '0'), -370, -10, 40, { wt: 800, fam: 'Mono', col: i === 1 ? C.white : C.red });
      txt(g, s, -280, -10, 58, { wt: 800, col: i === 1 ? C.white : C.ink });
      if (i === 1) { for (let k = 0; k < 5; k++) { const on = k < 3 || t > ta + .35 + (k - 3) * .15; g.strokeStyle = C.white; g.lineWidth = 3; if (on) { g.fillStyle = C.white; rr(g, -280 + k * 64, 34, 48, 38, 6); g.fill(); } else { g.setLineDash([6, 5]); rr(g, -280 + k * 64, 34, 48, 38, 6); g.stroke(); g.setLineDash([]); } } }
      if (i === 2) { for (let k = 0; k < 6; k++) { g.fillStyle = C.ink; g.beginPath(); g.arc(-280 + k * 70, 52, 12, 0, 6.283); g.fill(); if (k && t > ta + .2 + k * .06) { g.strokeStyle = C.red; g.lineWidth = 4; g.beginPath(); g.moveTo(-280 + (k - 1) * 70, 52); g.lineTo(-280 + k * 70, 52); g.stroke(); } } }
      g.restore(); }, { d: .22 }); });
  });
  // v10–v12 — the swipe deck
  const PPL = [['PS', 'Priya S.', 'BACKEND', ['Node.js', 'Postgres'], '#c9c4e8'], ['MJ', 'Meera J.', 'DESIGN', ['Figma', 'UI/UX'], '#f5a08a'], ['DK', 'Dev K.', 'ML', ['Python', 'PyTorch'], '#f2c14e']];
  function card(g, cx, cy, P, o = {}) { const { rot = 0, s = 1, stamp = 0, kind = 'c' } = o; const w = 600, h = 820;
    g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(s, s); g.translate(-w / 2, -h / 2); panel(g, 0, 0, w, h, { r: 30 });
    g.fillStyle = P[4]; rr(g, 24, 24, w - 48, 340, 20); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 3; rr(g, 24, 24, w - 48, 340, 20); g.stroke();
    stick(g, 0, { x: w / 2, y: 340, s: 1.05, face: 'smile', la: A.down, k: P[0].charCodeAt(0) });
    txt(g, P[1], 40, 430, 60, { wt: 800 }); txt(g, 'B.Tech · other college', 40, 485, 26, { wt: 500, fam: 'Mono', col: C.mid });
    pill(g, 40, 560, P[2], { px: 30, fill: C.red, col: C.white, line: null }); let x = 40; P[3].forEach(sk => { x += pill(g, x, 650, sk, { px: 28, mono: false }) + 12; });
    g.fillStyle = C.cream2; rr(g, 24, 720, w - 48, 70, 12); g.fill(); txt(g, 'why you match → your team needs ' + P[2].toLowerCase(), 44, 756, 22, { wt: 700, fam: 'Mono' });
    if (stamp > 0) { g.save(); g.translate(kind === 'c' ? 170 : w - 170, 120); g.rotate(kind === 'c' ? -.25 : .25); const k = lerp(1.8, 1, eo(stamp)); g.scale(k, k); g.globalAlpha = clamp(stamp * 3);
      g.strokeStyle = kind === 'c' ? C.red : C.mid; g.lineWidth = 9; rr(g, -150, -54, 300, 108, 14); g.stroke(); txt(g, kind === 'c' ? 'CONNECT' : 'SKIP', 0, 4, 58, { wt: 800, fam: 'Mono', col: kind === 'c' ? C.red : C.mid, align: 'center' }); g.restore(); }
    g.restore(); }
  scene(s0('v10') - 0.04, 'cream', (g, t) => { for (let k = 2; k >= 0; k--) { const t0 = s0('v10') + (2 - k) * .1, a = eo(seg(t, t0, t0 + .25)); if (a > 0) card(g, 540 + k * 16, lerp(-600, 920 + k * 20, a), PPL[k], { rot: (k - 1) * .035, s: 1 - k * .03 }); } });
  scene(s0('v11') - 0.04, 'cream', (g, t) => {
    const t0 = wt('v11', 1), d = eo(seg(t, t0 - .15, t0 + .2)), f = Math.pow(seg(t, t0 + .3, t0 + .6), 2);
    card(g, 556, 960, PPL[2], { s: .97 }); card(g, 548, 940, PPL[1], { s: lerp(.98, 1, f) });
    const gr = g.createLinearGradient(W - 300, 0, W, 0); gr.addColorStop(0, 'rgba(240,74,20,0)'); gr.addColorStop(1, `rgba(240,74,20,${.35 * d * (1 - f)})`); g.fillStyle = gr; g.fillRect(W - 300, 0, 300, H);
    card(g, 540 + d * 180 + f * 1200, 920 + f * 120, PPL[0], { rot: d * .12 + f * .4, stamp: seg(t, t0, t0 + .15), kind: 'c' }); cursor(g, 640 + d * 220 + f * 600, 1150, 1.6, d > .05 && d < .95 ? 1 : 0);
    const tr = t0 + .45; if (t > tr) pop(g, t, tr, 540, 1360, () => { g.fillStyle = C.ink; rr(g, 200, 1310, 680, 100, 50); g.fill(); txt(g, 'team-up request sent ✓', 540, 1362, 34, { wt: 700, fam: 'Mono', col: C.white, align: 'center' }); });
  });
  scene(s0('v12') - 0.04, 'cream', (g, t) => {
    const t0 = wt('v12', 1), d = eo(seg(t, t0 - .15, t0 + .2)), f = Math.pow(seg(t, t0 + .25, t0 + .55), 2);
    card(g, 548, 940, PPL[2], { s: lerp(.98, 1, f) });
    card(g, 540 - d * 180 - f * 1200, 920 + f * 120, PPL[1], { rot: -d * .12 - f * .4, stamp: seg(t, t0, t0 + .15), kind: 's' });
  });
  // v13 — full red: live + free
  scene(s0('v13') - 0.04, 'red', (g, t) => {
    pop(g, t, s0('v13'), 540, 820, () => { txt(g, 'FindMyTeam', 540, 800, 128, { wt: 800, col: C.white, align: 'center' }); }, { from: 2, d: .2 });
    [['● LIVE', wt('v13', 2)], ['₹0 · FREE', wt('v13', 6)]].forEach(([s, ta], i) => pop(g, t, ta, 540, 990 + i * 150, () => { g.save(); g.translate(540, 990 + i * 150); g.rotate(i ? .03 : -.03); g.fillStyle = C.ink; rr(g, -260, -55, 520, 110, 14); g.fill(); txt(g, s, 0, 2, 54, { wt: 800, fam: 'Mono', col: C.white, align: 'center' }); g.restore(); }, { d: .18 }));
    const tl = wt('v13', 8); pop(g, t, tl, 540, 1330, () => txt(g, 'link in bio · findmyteam.tech', 540, 1330, 40, { wt: 700, fam: 'Mono', col: C.ink, align: 'center' }));
  });
  SC.sort((a, b) => a.t0 - b.t0);
}

// ───────── events (sound) ─────────
export function events() {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  SC.forEach((s, i) => i && ev(s.t0, 'whoosh'));
  for (const id of ORDER) (WORDS[id] || []).forEach(([, tt], k) => { if (k % 2 === 0) ev(s0(id) + tt, 'tick'); });
  ev(wt('v01', 5) - .05, 'stamp'); [0, 1, 2].forEach(i => ev(s0('v02') + .1 + i * .18, 'stamp2')); ev(wt('v03', 7), 'riser_small');
  ev(s0('v05'), 'fall'); ev(s0('v05') + .45, 'buzz'); ev(s0('v06'), 'swoosh'); ev(s0('v07') - 1.0, 'riser'); ev(s0('v07'), 'impact');
  ev(wt('v08', 7), 'lock'); [1, 3, 12].forEach(w => ev(wt('v09', w) - .15, 'pop')); ev(s0('v10'), 'swoosh');
  ev(wt('v11', 1), 'stamp'); ev(wt('v11', 1) + .3, 'swoosh'); ev(wt('v11', 1) + .45, 'ding'); ev(wt('v12', 1), 'stamp2'); ev(wt('v12', 1) + .25, 'swoosh'); ev(s0('v13'), 'impact');
  ORDER.forEach(id => ev(s0(id), 'vo', { id }));
  return E.sort((a, b) => a.t - b.t);
}

// ───────── render ─────────
export function render(g, t) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  let k = 0; for (let i = 0; i < SC.length; i++) if (t >= SC[i].t0) k = i;
  const S = SC[k], dark = S.kind === 'dark', lt = t - S.t0;
  const punch = k ? 1 + 0.06 * (1 - eo(lt / 0.16)) : 1, drift = 1 + 0.015 * Math.sin(t * 0.9), beat = 1 + 0.008 * Math.exp(-((t % (60 / 122)) * 14));
  bg(g, t, S.kind); header(g, t, dark || S.kind === 'red');
  g.save(); g.translate(540, 900); g.scale(punch * drift * beat, punch * drift * beat); g.rotate(0.004 * Math.sin(t * 0.7)); g.translate(-540, -900);
  S.fn(g, t); g.restore();
  caption(g, t, S.kind);
  if (S.kind !== 'red') { widget(g, t, dark); badge(g, t, dark); }
}
