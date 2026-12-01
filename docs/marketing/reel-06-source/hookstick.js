
// ───────── stickman hook (Lemo-Opuscar "Stick-figure Explainer" grammar: even-hose bodies, curved limbs, joined hands as one curve, one accent = the current) ─────────
const INK = '#24242c', MUTE = '#b4afa4', ACC = '#f04a14', PAPER = '#ebeae2';
const GROUND = 1440;
// limb: one smooth curve root → joint (control) → tip
function curveThrough(g, a, j, b, k = .8) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, cx = lerp(mx, 2 * j[0] - mx, k), cy = lerp(my, 2 * j[1] - my, k); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(cx, cy, b[0], b[1]); g.stroke(); }
const dirv = a => [Math.sin(a), Math.cos(a)];   // angle from straight down, + = towards +x
// skeleton in world coords. P: {x, y(feet), h, lean, la:[a,bend], ra, ll, rl, rot (about feet), bob}
function joints(P) {
  const { x, y, h = 380, lean = 0, la = [.25, .15], ra = [-.25, -.15], ll = [.12, -.05], rl = [-.12, .05], rot = 0, bob = 0 } = P;
  const T = (px, py) => { const c = Math.cos(rot), s = Math.sin(rot); return [x + px * c - py * s, y + px * s + py * c]; };
  const hip = [0, -.48 * h + bob], neck = [Math.sin(lean) * .35 * h, -.84 * h + bob], sh = [neck[0] * .95, neck[1] + .03 * h];
  const head = [neck[0] + Math.sin(lean) * .1 * h, neck[1] - .1 * h];
  const L = (root, ang, bend, l1, l2) => { const d1 = dirv(ang), j = [root[0] + d1[0] * l1, root[1] + d1[1] * l1], d2 = dirv(ang + bend), tip = [j[0] + d2[0] * l2, j[1] + d2[1] * l2]; return [root, j, tip]; };
  const out = { hip, neck, sh, head, la: L(sh, -la[0], -la[1], .2 * h, .19 * h), ra: L(sh, -ra[0], -ra[1], .2 * h, .19 * h), ll: L(hip, -ll[0], -ll[1], .25 * h, .24 * h), rl: L(hip, -rl[0], -rl[1], .25 * h, .24 * h), spineC: [(hip[0] + neck[0]) / 2 + Math.sin(lean) * .06 * h, (hip[1] + neck[1]) / 2] };
  for (const k of ['hip', 'neck', 'sh', 'head', 'spineC']) out[k] = T(...out[k]); for (const k of ['la', 'ra', 'll', 'rl']) out[k] = out[k].map(p => T(...p));
  return out;
}
function figure(g, P, o = {}) {
  const { col = INK, head = null, alpha = 1, skipL = false, skipR = false, scale = 1 } = o, h = P.h || 380, J = joints(P);
  g.save(); g.globalAlpha *= alpha; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = Math.max(3, 8 * Math.sqrt(h / 380)) * scale;
  curveThrough(g, J.ll[0], J.ll[1], J.ll[2]); curveThrough(g, J.rl[0], J.rl[1], J.rl[2]);
  g.beginPath(); g.moveTo(...J.hip); g.quadraticCurveTo(...J.spineC, ...J.neck); g.stroke();
  if (!skipL) curveThrough(g, J.la[0], J.la[1], J.la[2]); if (!skipR) curveThrough(g, J.ra[0], J.ra[1], J.ra[2]);
  g.beginPath(); g.arc(J.head[0], J.head[1], .085 * h, 0, 6.283); g.fillStyle = head || PAPER; g.fill(); g.stroke();
  g.restore(); return J;
}
// two hands held: one continuous curve from A's right shoulder to B's left shoulder
function clasp(g, A, B, h, col = INK, sag = .17, lw = 8) {
  const a = A.sh, b = B.sh, c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag * h];
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(2 * c[0] - (a[0] + b[0]) / 2, 2 * c[1] - (a[1] + b[1]) / 2, ...b); g.stroke(); g.restore();
}
function ground(g, x0 = -200, x1 = 1280, y = GROUND) { g.save(); g.strokeStyle = MUTE; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.restore(); }
function walkPose(t, sp = 1) { const s = Math.sin(t * 9 * sp); return { ll: [.12 + .35 * s, -.05 - .25 * Math.max(0, s)], rl: [-.12 - .35 * s, .05 + .25 * Math.max(0, -s)], la: [.15 - .3 * s, .2], ra: [-.15 - .3 * s, -.2], bob: -Math.abs(Math.cos(t * 9 * sp)) * 8 }; }
function bigNum(g, s, x, y, px, col = INK, a = 1) { g.save(); g.globalAlpha *= a; g.font = F(px, 800); g.letterSpacing = `${-.03 * px}px`; g.fillStyle = col; g.textBaseline = 'alphabetic'; g.fillText(s, x, y + (1 - eo(a)) * 22); g.restore(); }
function smallCaps(g, s, x, y, col = '#8d887e', a = 1) { g.save(); g.globalAlpha *= a; g.font = F(24, 700, 'Mono'); g.letterSpacing = '3px'; g.fillStyle = col; g.fillText(s, x, y); g.restore(); }
function cloud(g, cx, cy, s, dark = 0) {
  g.save(); g.translate(cx, cy); g.scale(s, s); g.beginPath();
  const bumps = [[-150, 10, 60], [-80, -30, 80], [10, -50, 90], [100, -25, 75], [160, 15, 55]];
  bumps.forEach(([x, y, r]) => g.arc(x, y, r, Math.PI * .95, Math.PI * 2.05)); g.lineTo(200, 60); g.lineTo(-200, 60); g.closePath();
  g.fillStyle = dark ? '#d6d2c8' : PAPER; g.fill(); g.strokeStyle = INK; g.lineWidth = 7 / s; g.stroke(); g.restore();
}
function boltPts(x0, y0, x1, y1, seed) { const pts = [[x0, y0]], n = 9; for (let i = 1; i < n; i++) { const u = i / n; pts.push([lerp(x0, x1, u) + (hash(seed + i) - .5) * 110, lerp(y0, y1, u)]); } pts.push([x1, y1]); return pts; }
function poly(g, pts, col, lw, upto = 1) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let rem = tot * clamp(upto); g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]);
  for (let i = 1; i < pts.length && rem > 0; i++) { const f = Math.min(1, rem / L[i - 1]); g.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); rem -= L[i - 1]; }
  g.stroke(); g.restore(); return tot;
}
function rainDraw(g, t, a = 1, dx = -60) { g.save(); g.strokeStyle = `rgba(36,36,44,${.28 * a})`; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = hash(i * 3.1) * 1300 - 100, sp = 900 + hash(i) * 400, y = ((hash(i * 7.7) * 1400 + t * sp) % 1400) - 200; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx * .25, y + 46); g.stroke(); } g.restore(); }
// Lichtenberg tree: branches grow from a base point
const TREE = []; (function grow(x, y, a, len, d, seed) { if (d > 6 || len < 8) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; TREE.push([x, y, x2, y2, d]); const r = hash(seed); grow(x2, y2, a - .35 - r * .4, len * .74, d + 1, seed * 3.7 + 1); grow(x2, y2, a + .3 + r * .4, len * .7, d + 1, seed * 5.3 + 2); if (d < 2) grow(x2, y2, a + (r - .5) * .3, len * .8, d + 1, seed * 7.1 + 3); })(0, 0, -Math.PI / 2, 120, 0, 1.7);

const HERO_X = 430;
function hookTimes() { return { walk1: s0('v01') + 1.0, strike: wt('v01', 4) || s1('v01') - .35, x0: s0('v02') - .05, scar0: s0('v03') - .05, surv0: s0('v04') - .05, team0: s0('v05') - .05, letgo: wt('v05', 8) || s1('v05') - .7 }; }
function renderHook(g, t) {
  const T = hookTimes();
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H); const f = Math.floor(t * 12); for (let i = 0; i < 700; i++) { g.fillStyle = 'rgba(0,0,0,.045)'; g.fillRect(hash(i * 3.1 + f) * W, hash(i * 7.7 + f * .37) * H, 2, 2); }
  const inv = t >= T.strike && t < T.strike + .12;          // inverted frame on the strike
  g.save();
  if (t < T.x0) {                                           // 1 — walk in, storm, strike
    const lt = t - s0('v01'), xx = lerp(-120, HERO_X, eo(seg(t, s0('v01') - .2, T.walk1)));
    const walking = t < T.walk1, hit = t >= T.strike, k = hit ? clamp((t - T.strike) / .25) : 0;
    rainDraw(g, t, 1); cloud(g, 620, 720, 1.3, 1); ground(g);
    const pose = walking ? walkPose(t) : hit ? { la: [lerp(.3, 2.4, k), -.4], ra: [lerp(-.3, -2.4, k), .4], ll: [.25, -.1], rl: [-.25, .1], bob: Math.sin(t * 70) * 6 * (1 - k * .5) } : { la: [.2, .1], ra: [-.2, -.1], lean: -.05 };
    const J = figure(g, { x: xx, y: GROUND, h: 540, ...pose }, { head: hit ? ACC : null, col: INK });
    if (hit && t < T.strike + .9) { const pts = boltPts(620, 790, J.head[0], J.head[1] - 30, 7); poly(g, pts, ACC, 14); for (let i = 0; i < 8; i++) { const an = i / 8 * 6.283, r1 = 60, r2 = 60 + 50 * eo(k); g.strokeStyle = ACC; g.lineWidth = 6; g.beginPath(); g.moveTo(J.head[0] + Math.cos(an) * r1, J.head[1] + Math.sin(an) * r1); g.lineTo(J.head[0] + Math.cos(an) * r2, J.head[1] + Math.sin(an) * r2); g.stroke(); } }
    void lt;
  } else if (t < T.scar0) {                                  // 2 — current runs through the body into the ground, then along it
    const lt = t - T.x0, z = lerp(1.25, 1, eo(seg(lt, 0, .5)));
    g.translate(540, 1150); g.scale(z, z); g.translate(-540, -1150);
    ground(g);
    const J = figure(g, { x: HERO_X, y: GROUND, h: 540, la: [.6, .3], ra: [-.6, -.3], ll: [.18, -.05], rl: [-.18, .05], bob: Math.sin(t * 60) * 3 }, { head: ACC });
    const body = [[J.head[0], J.head[1] - 34], J.neck, J.spineC, J.hip, J.ll[1], J.ll[2], [J.ll[2][0], GROUND]];
    const p1 = seg(lt, .1, 1.1); poly(g, body, ACC, 12, p1);
    const p2 = seg(lt, .9, 2.4); if (p2 > 0) { poly(g, [[J.ll[2][0], GROUND], [1300, GROUND]], ACC, 10, p2);
      for (let i = 0; i < 9; i++) { const nx = J.ll[2][0] + 70 + i * 90, on = (nx - J.ll[2][0]) / (1300 - J.ll[2][0]) < p2; g.beginPath(); g.arc(nx, GROUND, 13, 0, 6.283); g.fillStyle = on ? ACC : PAPER; g.fill(); g.strokeStyle = on ? ACC : MUTE; g.lineWidth = 4; g.stroke(); } }
    g.setTransform(1, 0, 0, 1, 0, 0);
    const n = Math.round(300000000 * eo(seg(lt, .2, 1.6))); bigNum(g, n.toLocaleString('en-US'), 120, 640, 104, ACC, seg(lt, .15, .45)); bigNum(g, 'VOLTS', 120, 730, 64, INK, seg(lt, .3, .6));
    smallCaps(g, 'IN ABOUT 0.001 SECONDS', 122, 790, '#8d887e', seg(t, wt('v02', 8) || T.x0 + 2.5, (wt('v02', 8) || T.x0 + 2.5) + .3));
  } else if (t < T.surv0) {                                  // 3 — push into the arm, the tree-shaped scar grows
    const lt = t - T.scar0, z = lerp(1, 2.6, eio(seg(lt, 0, .7)));
    const J0 = joints({ x: HERO_X, y: GROUND, h: 540, la: [1.1, .5], ra: [-.3, -.2] }), ax = J0.la[1][0], ay = J0.la[1][1];
    g.translate(540, 1080); g.scale(z, z); g.translate(-ax, -ay);
    ground(g); const J = figure(g, { x: HERO_X, y: GROUND, h: 540, la: [1.1, .5], ra: [-.3, -.2] }, { head: ACC });
    const p = seg(lt, .55, 2.6), base = J.la[1], tipA = J.la[2], an = Math.atan2(tipA[1] - base[1], tipA[0] - base[0]);
    g.save(); g.translate(base[0], base[1]); g.rotate(an + Math.PI / 2); g.scale(.55, .55); g.strokeStyle = ACC; g.lineCap = 'round';
    for (const [x, y, x2, y2, d] of TREE) { const a = clamp(p * 7 - d); if (a <= 0) continue; g.lineWidth = Math.max(2, 9 - d * 1.3); g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, x2, a), lerp(y, y2, a)); g.stroke(); }
    g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
    smallCaps(g, 'LICHTENBERG FIGURE', 122, 640, ACC, seg(t, wt('v03', 7) || T.scar0 + 1.5, (wt('v03', 7) || T.scar0 + 1.5) + .3));
  } else if (t < T.team0) {                                  // 4 — pull back: 10 people, 9 stand
    const lt = t - T.surv0; ground(g);
    for (let i = 0; i < 10; i++) { const x = 95 + i * 99, isHero = i === 3, t0 = T.surv0 + (isHero ? -1 : .05 + Math.abs(i - 3) * .05), a = back(seg(t, t0, t0 + .22)); if (a <= 0) continue;
      const down = i === 8, h = 330 * a;
      if (down) { g.save(); g.globalAlpha = .9; figure(g, { x, y: GROUND, h: 330, ll: [1.4, -1.2], rl: [1.2, -1.1], la: [.6, .3], ra: [-.2, -.1], bob: 100 }, { col: MUTE }); g.restore(); }
      else figure(g, { x, y: GROUND, h, la: [.2, .1], ra: [-.2, -.1], bob: Math.sin(t * 2 + i) * 2 }, { head: isHero ? ACC : null }); }
    bigNum(g, '9 in 10', 120, 720, 150, INK, seg(lt, .15, .45)); bigNum(g, 'survive', 124, 810, 64, '#8d887e', seg(lt, .3, .6));
  } else {                                                  // 5 — the wrong team: four friends let go and fall
    const lt = t - T.team0, xs = [205, 415, 625, 835], h = 470, go = t >= T.letgo;
    ground(g); smallCaps(g, 'HACKATHON · 36 HOURS', 122, 700, '#8d887e', seg(lt, 0, .3));
    const Js = xs.map((x, i) => { const fall = go ? eo(seg(t, T.letgo + .15 + i * .1, T.letgo + .5 + i * .1)) : 0; const col = fall > .3 ? MUTE : INK;
      return figure(g, { x, y: GROUND, h, la: go ? [.2, .1] : [.6, .2], ra: go ? [-.2, -.1] : [-.6, -.2], rot: fall * 1.45, bob: Math.sin(t * 3 + i) * 2 }, { col, skipL: !go && i > 0, skipR: !go && i < 3 }); });
    if (!go) for (let i = 0; i < 3; i++) clasp(g, Js[i], Js[i + 1], h, INK, .17, 6.5);
    for (let i = 0; i < 4; i++) pill(g, xs[i] - 62, GROUND + 50, 'FRIEND', { px: 22, fill: PAPER, col: go ? MUTE : INK, line: go ? MUTE : INK });
    if (t > T.letgo + .5) pop(g, t, T.letgo + .5, 540, 760, () => { g.save(); g.translate(540, 760); g.rotate(-.1); g.strokeStyle = ACC; g.lineWidth = 12; rr(g, -320, -80, 640, 160, 16); g.stroke(); txt(g, 'ELIMINATED', 0, 4, 96, { wt: 800, col: ACC, align: 'center' }); g.restore(); }, { from: 2.2, d: .16 });
  }
  g.restore();
  if (inv) { g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
}
