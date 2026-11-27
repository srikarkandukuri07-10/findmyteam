// film.js — "Zero Backend", an FMT (FindMyTeam) reel. Vertical 1080×1920, Dark Tech Keynote style.
import * as E from './engine.js';
const { W, H, PAL, clamp, lerp, seg, ss, eo, ei, eio, back, hash, mulberry, TAU } = E;

E.setAccent('#8B7CFF');
export const DUR = 58.0;

// ───────────────────────── voice timeline ─────────────────────────
export const VO = {
  l01: 0.30, l02: 3.55, l03: 6.45, l04: 8.15, l05: 11.0, l06: 13.9, l07: 18.1, l08: 23.05,
  l09: 27.2, l10: 31.0, l11: 36.6, l12: 39.6, l13: 42.55, l14: 46.1, l15: 50.4, l16: 52.8,
};
// caption chunks: [line, [text, share of the line's duration], ...]; l01/l02 are shown as headlines instead
const CAP = [
  ['l03', ['So you beg in group chats.', 1]],
  ['l04', ['And nobody replies.', 1]],
  ['l05', ['Meet FMT. FindMyTeam.', 1]],
  ['l06', ['Sign in with Google.', 0.42], ['Only B.Tech and B.E. students get in.', 0.58]],
  ['l07', ['Your profile shows your skills, your roles,', 0.55], ['and your real GitHub activity.', 0.45]],
  ['l08', ['Verify your college email,', 0.45], ['and earn a Verified student badge.', 0.55]],
  ['l09', ['Then, Scout.', 0.3], ['One student at a time, from other colleges.', 0.7]],
  ['l10', ['Swipe right to team up.', 0.28], ['Swipe left to skip.', 0.25], ['Every card tells you why you match.', 0.47]],
  ['l11', ["When they accept, you're connected.", 0.66], ['Chat, live.', 0.34]],
  ['l12', ['Search anyone, by skill, name, or college.', 1]],
  ['l13', ['Follow hackathons,', 0.38], ['and find teams that need your role.', 0.62]],
  ['l14', ['And soon, with Pro,', 0.36], ['pitch your project to verified investors.', 0.64]],
  ['l15', ['Finding your team is free.', 1]],
  ['l16', ['Join the waitlist. Link in bio.', 1]],
];
let DURS = {}, LINES = [];
export function setLines(lines, durs) { LINES = lines; DURS = durs || {}; }
const vend = id => VO[id] + (DURS[id] || 2);
export function subs() {
  const out = [];
  for (const [id, ...parts] of CAP) {
    let t = VO[id]; const d = vend(id) - VO[id];
    for (const [text, share] of parts) { const t1 = t + d * share; out.push({ t0: t, t1, text }); t = t1; }
  }
  // hold each cue until the next one starts (max 1.2 s extra), so short cues stay readable
  for (let i = 0; i < out.length; i++) {
    const nx = out[i + 1] ? out[i + 1].t0 : DUR;
    out[i].t1 = Math.min(nx - 0.05, Math.max(out[i].t1 + 0.5, out[i].t0 + 1.8));
  }
  return out;
}
export function srtCues() {
  const hook = [{ t0: VO.l01, t1: VO.l02 - 0.1, text: 'Stop making hackathon teams with your best friends.' },
    { t0: VO.l02, t1: VO.l03 - 0.1, text: 'Four frontend devs. Zero backend.' }];
  return [...hook, ...subs()];
}

// ───────────────────────── scenes ─────────────────────────
const SC = [
  ['hook', 0], ['zero', 4.95], ['storm', 6.35], ['logo', 10.7], ['signin', 13.7], ['profile', 18.0],
  ['scout', 27.0], ['chat', 36.4], ['search', 39.45], ['teams', 42.4], ['pro', 46.0], ['free', 50.2], ['end', 52.6],
];
// how each scene arrives: from which rect it expands (null = hard cut on the beat with a flash)
const FROM = {
  zero: [340, 1250, 400, 190], logo: null, signin: [390, 860, 300, 220], profile: [140, 300, 800, 120],
  scout: [440, 1000, 200, 200], chat: [100, 260, 880, 150], search: [140, 400, 800, 120], teams: [140, 560, 800, 120],
  pro: [140, 900, 800, 260], free: [440, 900, 200, 200], end: [440, 900, 200, 200],
};
const TR = 0.36;

// ───────────────────────── helpers ─────────────────────────
const F = E.font;
function txt(g, s, x, y, px, o = {}) {
  const { wt = 500, fam = 'ui', color = PAL.text, align = 'left', base = 'alphabetic', alpha = 1, track = 0 } = o;
  g.save(); g.globalAlpha *= alpha; g.font = F(px, wt, fam); g.fillStyle = color; g.textAlign = align; g.textBaseline = base;
  if (track) g.letterSpacing = `${track * px}px`;
  g.fillText(s, x, y); const w = g.measureText(s).width; g.restore(); return w;
}
function tw(g, s, px, wt = 500, fam = 'ui', track = 0) { g.save(); g.font = F(px, wt, fam); if (track) g.letterSpacing = `${track * px}px`; const w = g.measureText(s).width; g.restore(); return w; }
/** pill: centre-left anchored at (x, y = centre). kind: 'accent' | 'red' | 'dim' | 'line'. returns width */
function pill(g, s, x, y, px, kind = 'dim', o = {}) {
  const { alpha = 1, scale = 1, align = 'left', mono = true } = o;
  const fam = mono ? 'mono' : 'ui', track = mono ? 0.12 : 0;
  const w = tw(g, s, px, 700, fam, track) + px * 1.5, h = px * 2.1;
  const x0 = align === 'center' ? x - w / 2 : x;
  g.save(); g.globalAlpha *= alpha; g.translate(x0 + w / 2, y); g.scale(scale, scale); g.translate(-w / 2, -h / 2);
  if (kind === 'accent') { g.shadowColor = E.rgba(PAL.accent, 0.7); g.shadowBlur = 22; g.fillStyle = PAL.accent; E.rr(g, 0, 0, w, h, h / 2); g.fill(); g.shadowColor = 'transparent'; }
  else if (kind === 'red') { g.fillStyle = E.rgba(PAL.red, 0.16); E.rr(g, 0, 0, w, h, h / 2); g.fill(); g.strokeStyle = E.rgba(PAL.red, 0.7); g.lineWidth = 1.5; E.rr(g, 0.75, 0.75, w - 1.5, h - 1.5, h / 2); g.stroke(); }
  else if (kind === 'line') { g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.5; E.rr(g, 0.75, 0.75, w - 1.5, h - 1.5, h / 2); g.stroke(); }
  else { g.fillStyle = PAL.surf3; E.rr(g, 0, 0, w, h, h / 2); g.fill(); g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1; E.rr(g, 0.5, 0.5, w - 1, h - 1, h / 2); g.stroke(); }
  const col = kind === 'accent' ? '#0E0B1F' : kind === 'red' ? PAL.red : kind === 'line' ? PAL.dim : PAL.text;
  txt(g, s, px * 0.75 + (mono ? px * 0.06 : 0), h / 2 + 1, px, { wt: 700, fam, color: col, base: 'middle', track });
  g.restore(); return w;
}
function avatar(g, x, y, r, initials, o = {}) {
  const { accent = false, alpha = 1, seed = 1 } = o;
  g.save(); g.globalAlpha *= alpha;
  const p = new Path2D(); p.arc(x, y, r, 0, TAU);
  if (accent) E.litShape(g, p, { accent: true, glowR: 30, bbox: [x - r, y - r, 2 * r, 2 * r] });
  else {
    const hue = [['#2A2F3E', '#3B4256'], ['#2B2A3E', '#403C5A'], ['#24303A', '#34495A'], ['#33293A', '#4A3A52']][seed % 4];
    const gr = g.createLinearGradient(0, y - r, 0, y + r); gr.addColorStop(0, hue[1]); gr.addColorStop(1, hue[0]);
    g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 20; g.shadowOffsetY = 8; g.fillStyle = gr; g.fill(p); g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1.5; g.stroke(p);
  }
  txt(g, initials, x, y + r * 0.02, r * 0.72, { wt: 700, fam: 'disp', align: 'center', base: 'middle', color: accent ? '#0E0B1F' : PAL.text });
  g.restore();
}
function check(g, x, y, s, color = PAL.accent, lw = 4) {
  g.save(); g.strokeStyle = color; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x - s * 0.5, y); g.lineTo(x - s * 0.15, y + s * 0.35); g.lineTo(x + s * 0.5, y - s * 0.4); g.stroke(); g.restore();
}
function ring(g, x, y, t, t0, r0 = 40, r1 = 260, color = PAL.accent) {
  const p = seg(t, t0, t0 + 0.8); if (p <= 0 || p >= 1) return;
  g.save(); g.strokeStyle = E.rgba(color, 0.6 * (1 - p)); g.lineWidth = 3 * (1 - p) + 1; g.beginPath(); g.arc(x, y, lerp(r0, r1, eo(p)), 0, TAU); g.stroke(); g.restore();
}
/** pop-in scale with overshoot: 0 before t0, back-eased to 1 */
const popS = (t, t0, d = 0.28) => t < t0 ? 0 : back(clamp((t - t0) / d), 1.7);
const fade = (t, t0, d = 0.25) => clamp((t - t0) / d);
function stage(g, o = {}) {
  E.bg(g, { cy: H * 0.3, ...o }); E.grid(g, { ox: W / 2, oy: H / 2, module: 54, alpha: o.gridA ?? 1 });
}
/** headline, centred, max 2 lines, words appear at given times */
function headline(g, words, x, y, px, t, o = {}) {
  const { color = PAL.text, lh = 1.12, wt = 700, alpha = 1, colors = {} } = o;
  // words: [[word, t, line], ...]
  const lines = {}; words.forEach(w => (lines[w[2]] ||= []).push(w));
  g.save(); g.globalAlpha *= alpha; g.font = F(px, wt, 'disp'); g.letterSpacing = `${-0.035 * px}px`;
  for (const k of Object.keys(lines)) {
    const L = lines[k], sp = g.measureText(' ').width, ws = L.map(w => g.measureText(w[0]).width);
    const total = ws.reduce((a, b) => a + b, 0) + sp * (L.length - 1); let cx = x - total / 2; const yy = y + (+k) * px * lh;
    L.forEach((w, i) => {
      const a = clamp((t - w[1]) / 0.12), dy = (1 - eo(clamp((t - w[1]) / 0.22))) * px * 0.25;
      if (a > 0) { g.globalAlpha = alpha * a; g.fillStyle = colors[w[0]] || color; g.fillText(w[0], cx, yy + dy); }
      cx += ws[i] + sp;
    });
  }
  g.restore();
}

// ───────────────────────── events (sound) ─────────────────────────
const EV = [];
const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });

// ───────────────────────── scene: hook grid (also the ending) ─────────────────────────
const FRIENDS = [['RA', 'Rahul'], ['SN', 'Sneha'], ['KA', 'Karthik'], ['AR', 'Aarav']];
const TILE = { w: 420, h: 300, gap: 36, x0: (W - 420 * 2 - 36) / 2, y0: 640 };
const tileXY = i => [TILE.x0 + (i % 2) * (TILE.w + TILE.gap), TILE.y0 + Math.floor(i / 2) * (TILE.h + TILE.gap)];
const SLOT = [TILE.x0, TILE.y0 + 2 * (TILE.h + TILE.gap), TILE.w * 2 + TILE.gap, 240];
const SNAP = [0.25, 0.625, 1.0, 1.375];   // tile landings on 16ths at 120 BPM
SNAP.forEach((t, i) => ev(t, 'snap', { pan: i % 2 ? 0.35 : -0.35, i }));
ev(2.25, 'slot'); ev(3.6, 'flash4');
function friendTile(g, i, x, y, t, o = {}) {
  const { flash = 0, alpha = 1 } = o; const [ini, nm] = FRIENDS[i];
  g.save(); g.globalAlpha *= alpha;
  E.panel(g, x, y, TILE.w, TILE.h, { r: 28, fill: PAL.surf2 });
  avatar(g, x + 82, y + 92, 48, ini, { seed: i });
  txt(g, nm, x + 150, y + 82, 40, { wt: 600 }); txt(g, 'Best friend', x + 150, y + 122, 26, { color: PAL.dim });
  const pw = pill(g, 'FRONTEND', x + 34, y + 222, 26, 'dim');
  if (flash > 0) { g.globalAlpha = alpha * flash; pill(g, 'FRONTEND', x + 34, y + 222, 26, 'line'); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,255,255,${0.18 * flash})`; E.rr(g, x + 34, y + 222 - 27, pw, 54, 27); g.fill(); g.restore(); }
  g.restore();
}
function drawGrid(g, t, o = {}) {
  const { ending = false } = o;
  for (let i = 0; i < 4; i++) {
    const [x, y] = tileXY(i), p = ending ? 1 : clamp((t - (SNAP[i] - 0.32)) / 0.32);
    if (p <= 0) continue;
    const from = { x: x + (i % 2 ? 700 : -700), y: y + (i < 2 ? -260 : 260), rot: i % 2 ? 0.3 : -0.3, s: 0.8 };
    const q = E.flyPose(from, { x, y, rot: 0, s: 1 }, p);
    const flash = ending ? 0 : Math.max(0, 1 - Math.abs(t - 3.75) / 0.35) * (t > 3.4 ? 1 : 0);
    g.save(); g.translate(q.x + TILE.w / 2, q.y + TILE.h / 2); g.rotate(q.rot); g.scale(q.s, q.s); g.translate(-TILE.w / 2, -TILE.h / 2);
    friendTile(g, i, 0, 0, t, { flash }); g.restore();
  }
  // the fifth slot
  const [sx, sy, sw, sh] = SLOT;
  if (!ending) {
    const a = fade(t, 2.15, 0.3); if (a <= 0) return;
    const pulse = 0.55 + 0.45 * Math.sin((t - 2.25) * TAU * 2);
    g.save(); g.globalAlpha = a;
    g.setLineDash([16, 12]); g.lineWidth = 3; g.strokeStyle = E.rgba(PAL.red, 0.45 + 0.4 * pulse); E.rr(g, sx, sy, sw, sh, 28); g.stroke(); g.setLineDash([]);
    E.glow(g, sx + sw / 2, sy + sh / 2, 380, PAL.red, 0.08 * pulse);
    txt(g, '?', sx + 110, sy + sh / 2 + 4, 110, { wt: 700, fam: 'disp', color: E.rgba(PAL.red, 0.9), align: 'center', base: 'middle' });
    txt(g, 'BACKEND', sx + 210, sy + 108, 40, { wt: 700, fam: 'mono', color: PAL.red, track: 0.14 });
    txt(g, 'Nobody. Again.', sx + 210, sy + 158, 30, { color: PAL.dim });
    g.restore();
  } else {
    const tf = 53.15, p = clamp((t - (tf - 0.35)) / 0.35);
    if (t < tf - 0.35) {
      g.save(); g.setLineDash([16, 12]); g.lineWidth = 3; g.strokeStyle = E.rgba(PAL.red, 0.6); E.rr(g, sx, sy, sw, sh, 28); g.stroke(); g.restore();
    }
    if (p > 0) {
      const q = E.flyPose({ x: sx, y: sy + 700, rot: 0.12, s: 0.7 }, { x: sx, y: sy, rot: 0, s: 1 }, p);
      g.save(); g.translate(q.x + sw / 2, q.y + sh / 2); g.rotate(q.rot); g.scale(q.s, q.s); g.translate(-sw / 2, -sh / 2);
      const path = new Path2D(); path.roundRect(0, 0, sw, sh, 28);
      E.glow(g, sw / 2, sh / 2, 520, PAL.accent, 0.16 * p);
      E.panel(g, 0, 0, sw, sh, { r: 28, fill: '#1C1A30', stroke: E.rgba(PAL.accent, 0.8) });
      avatar(g, 112, sh / 2, 66, 'PS', { accent: true });
      txt(g, 'Priya S.', 210, 102, 46, { wt: 600 }); txt(g, 'From another college', 210, 146, 28, { color: PAL.dim });
      pill(g, 'BACKEND', 210, 196, 24, 'accent');
      check(g, sw - 80, sh / 2, 52, PAL.accent, 7);
      g.restore();
      ring(g, sx + sw / 2, sy + sh / 2, t, tf, 120, 700);
    }
  }
}
function sHook(g, t) {
  // pull-back: starts close on the grid, eases out to show the slot, then a slow push towards the slot
  const pull = eo(seg(t, 0, 2.4)), push = ei(seg(t, 3.2, 5.0));
  const zoom = lerp(1.18, 1.0, pull) * lerp(1, 1.08, push), cy = lerp(840, 960, pull) + push * 160;
  stage(g);
  const cam = E.camera({ x: W / 2, y: cy, zoom }); cam.apply(g);
  drawGrid(g, t);
  g.setTransform(1, 0, 0, 1, 0, 0);
  // headline (the hook, the words land with the voice)
  const A = [['Stop', 0.45, 0], ['making', 0.6, 0], ['hackathon', 0.78, 0], ['teams', 1.2, 0], ['with', 1.55, 1], ['your', 1.72, 1], ['best', 1.95, 1], ['friends.', 2.25, 1]];
  const B = [['4', 3.55, 0], ['frontend', 3.75, 0], ['devs.', 4.15, 0], ['0', 4.75, 1], ['backend.', 4.95, 1]];
  const out = eo(seg(t, 3.3, 3.5));
  // frame one: a giant STOP that hands over to the headline
  const st = 1 - eo(seg(t, 0.35, 0.6));
  if (st > 0) {
    g.save(); g.globalAlpha = st; g.translate(W / 2, 960); const k = 1 + 0.06 * eo(seg(t, 0, 0.35)) - 0.2 * (1 - st); g.scale(k, k);
    E.glow(g, 0, -60, 520, PAL.red, 0.18);
    txt(g, 'STOP', 0, 60, 300, { wt: 800, fam: 'disp', align: 'center', track: -0.04 });
    g.fillStyle = PAL.red; g.fillRect(-330, 110, 660, 14);
    g.restore();
  }
  if (t < 3.5) headline(g, A, W / 2, 330, 70, t, { alpha: 1 - out, colors: { 'friends.': '#FFFFFF' } });
  if (t >= 3.45) headline(g, B, W / 2, 330, 96, t, { colors: { '0': PAL.red, 'backend.': PAL.red } });
  // underline under "best friends." swipes in
  const ul = eo(seg(t, 2.3, 2.7)) * (1 - out);
  if (ul > 0) { g.fillStyle = E.rgba(PAL.red, 0.9); g.fillRect(W / 2 - 20, 440, 330 * ul, 7); }
}
['Stop', 'friends.'].forEach(() => 0);
ev(0.02, 'hit'); ev(3.55, 'hit2'); ev(4.75, 'buzz');

// ───────────────────────── scene: the giant zero ─────────────────────────
function sZero(g, t) {
  stage(g, { cool: 0.4 });
  const lt = t - 4.95;
  E.glow(g, W / 2, 860, 700, PAL.red, 0.14);
  const s = 1 + 0.04 * (1 - eo(clamp(lt / 1.3)));
  g.save(); g.translate(W / 2, 900); g.scale(s, s);
  E.scramble(g, '0', 0, 220, t, [4.95], { px: 640, color: PAL.red, align: 'center', start: 4.95 });
  g.restore();
  const a = fade(t, 5.3, 0.2);
  txt(g, 'BACKEND DEVS', W / 2, 1290, 54, { wt: 700, fam: 'mono', color: PAL.red, align: 'center', track: 0.2, alpha: a });
  txt(g, 'on your team', W / 2, 1370, 40, { color: PAL.dim, align: 'center', alpha: fade(t, 5.5, 0.2) });
}
ev(5.15, 'zero');

// ───────────────────────── scene: group-chat storm, then freeze ─────────────────────────
const MSGS = ['anyone need a teammate??', 'need 1 backend dev pls', 'looking for a team', 'who knows ML?', 'any designers here?',
  'still need 2 members', 'hello??', 'can anyone do backend', 'dm me if free', 'registration closes tonight', 'anyone???',
  'pls reply', 'need a team for this weekend', 'is anyone free', 'we have 4 frontend devs lol', 'backend anyone?'];
const NM = 46, STORM0 = 6.5, STORM1 = 9.6, FREEZE = 9.6;
const spawn = i => STORM0 + (STORM1 - STORM0) * Math.pow(i / NM, 0.55);   // faster and faster
const STORM = Array.from({ length: NM }, (_, i) => {
  const R = mulberry(i * 31 + 7);
  return { t: spawn(i), text: MSGS[i % MSGS.length], pan: R() * 1.6 - 0.8, det: R() * 60 - 30, x: R(), y: R(), rot: (R() - 0.5) * 0.3, mine: i < 6 ? i % 2 === 0 : R() > 0.3 };
});
STORM.forEach((m, i) => ev(m.t, 'ping', { pan: +m.pan.toFixed(2), det: +m.det.toFixed(1), v: 0.5 + 0.5 * (i / NM) }));
ev(FREEZE, 'freeze');
function bubble(g, x, y, text, px, mine, o = {}) {
  const { alpha = 1, ticks = true } = o;
  const w = tw(g, text, px) + px * 1.4, h = px * 2.1;
  const x0 = mine ? x - w : x;
  g.save(); g.globalAlpha *= alpha;
  g.fillStyle = mine ? '#2A2F40' : PAL.surf3; E.rr(g, x0, y, w, h, h * 0.42); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1; E.rr(g, x0 + 0.5, y + 0.5, w - 1, h - 1, h * 0.42); g.stroke();
  txt(g, text, x0 + px * 0.7, y + h / 2 + 1, px, { base: 'middle', color: PAL.text });
  g.restore();
  if (mine && ticks) check(g, x0 - 22, y + h / 2, 18, PAL.mute, 2.5);
  return h;
}
function sStorm(g, t) {
  const T = Math.min(t, FREEZE), fz = clamp((t - FREEZE) / 0.08);
  const press = seg(T, 7.4, 9.6), rot = -0.05 * ei(press), zoom = 1 + 0.12 * ei(press) + 0.03 * fz;
  stage(g, { cool: 0.5 });
  const cam = E.camera({ x: W / 2, y: H / 2 + 40, zoom, rot }); cam.apply(g);
  // the window
  const wx = 70, wy = 260, ww = W - 140, wh = 1240;
  E.panel(g, wx, wy, ww, wh, { r: 30, fill: PAL.surf });
  g.fillStyle = PAL.line; g.fillRect(wx, wy + 110, ww, 1);
  avatar(g, wx + 70, wy + 55, 34, 'HS', { seed: 1 });
  txt(g, 'Hackathon squad', wx + 125, wy + 52, 34, { wt: 600 }); txt(g, '48 members', wx + 125, wy + 88, 24, { color: PAL.dim });
  const content = [wx, wy + 111, ww, wh - 111];
  const n = STORM.filter(m => m.t <= T).length;
  E.badge(g, wx + ww - 70, wy + 55, n > 30 ? '99+' : String(n * 3 + 2), 2.0);
  txt(g, '0 replies', wx + ww - 130, wy + 63, 26, { color: PAL.red, align: 'right', fam: 'mono', wt: 600 });
  // messages stacked from the bottom, scrolling up
  g.save(); g.beginPath(); g.rect(content[0], content[1], content[2], content[3]); g.clip();
  let y = wy + wh - 40; const vis = STORM.filter(m => m.t <= T).reverse();
  for (const m of vis.slice(0, 14)) {
    const age = T - m.t, slide = 1 - eo(clamp(age / 0.18));
    const h = 76; y -= h + 18;
    bubble(g, m.mine ? wx + ww - 60 : wx + 40, y + slide * 60, m.text, 34, m.mine, { alpha: clamp(age / 0.1) });
  }
  g.restore();
  // insert storm: notification cards fly over the window, faster and faster
  for (let i = 0; i < NM; i++) {
    const m = STORM[i]; if (m.t > T || i < 10) continue;
    const age = T - m.t, p = clamp(age / 0.22);
    const x = 40 + m.x * (W - 640), y = 300 + m.y * 1100;
    g.save(); g.translate(x + 280, y + 60); g.rotate(m.rot * eo(p)); g.scale(lerp(1.25, 1, eo(p)), lerp(1.25, 1, eo(p))); g.globalAlpha = clamp(age / 0.06);
    E.notif(g, -280, -60, 560, 120, { app: (i % 5) + 1, title: 'Hackathon squad', body: m.text, time: 'now', badge: String((i % 9) + 1) });
    g.restore();
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (fz > 0) {
    g.fillStyle = `rgba(6,7,10,${0.45 * fz})`; g.fillRect(0, 0, W, H);
    const a = fade(t, FREEZE + 0.15, 0.2);
    g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(10,11,15,.92)'; E.rr(g, W / 2 - 330, 880, 660, 150, 75); g.fill(); g.strokeStyle = E.rgba(PAL.red, .6); g.lineWidth = 2; E.rr(g, W / 2 - 330, 880, 660, 150, 75); g.stroke(); g.restore();
    txt(g, '0 REPLIES', W / 2, 988, 84, { wt: 700, fam: 'mono', color: PAL.red, align: 'center', track: 0.16, alpha: a });
  }
}

// ───────────────────────── scene: the cursor types FMT ─────────────────────────
const KEYS = [11.2, 11.45, 11.7];
KEYS.forEach((k, i) => ev(k, 'key', { i })); ev(10.85, 'first'); ev(12.15, 'sweep');
function brandText(g, n, x, y, px, on = 1) {
  const s = 'FMT'.slice(0, n);
  g.save(); g.font = F(px, 700, 'disp'); g.letterSpacing = `${-0.03 * px}px`; const w = g.measureText('FMT').width, ws = g.measureText(s).width;
  g.fillStyle = PAL.text; g.textBaseline = 'alphabetic'; g.fillText(s, x - w / 2, y); g.restore();
  E.caret(g, x - w / 2 + ws + px * 0.12, y - px * 0.36, px * 0.86, { on, wr: 1 / 12 });
}
function sLogo(g, t) {
  stage(g, { cool: 0.6, lift: 0.8 });
  // collapse of the storm into a point (CRT-off) in the first 0.25 s
  const c = seg(t, 10.7, 10.95);
  if (c < 1) {
    const [fc, fg] = E.buf('frozen', W, H); sStorm(fg, FREEZE + 1);
    g.save(); g.translate(W / 2, H / 2); g.scale(lerp(1, 1.15, ei(c)), lerp(1, 0.004, ei(c))); g.globalAlpha = 1 - c * 0.3;
    g.drawImage(fc, -W / 2, -H / 2); g.restore();
    if (c > 0.6) { g.fillStyle = E.rgba('#C9CEDB', (c - 0.6) * 1.5); g.fillRect(0, H / 2 - 2, W, 4); }
  }
  const n = KEYS.filter(k => t >= k).length;
  const blink = t < KEYS[0] ? (Math.floor((t - 10.85) * 3) % 2 === 0 ? 1 : 0.15) : (t < 12.4 ? 1 : (Math.floor((t - 12.4) * 2.2) % 2 === 0 ? 1 : 0.2));
  const sq = KEYS.reduce((a, k) => a + Math.max(0, 0.25 * (1 - (t - k) / 0.12)) * (t >= k ? 1 : 0), 0);
  if (t >= 10.85) {
    E.glow(g, W / 2, 880, 520, PAL.accent, 0.10 + 0.06 * n);
    brandText(g, n, W / 2, 960, 300, blink);
  }
  const p = seg(t, 12.15, 13.3);
  if (p > 0) {
    const [cv, cg] = E.buf('logoword', 900, 200);
    txt(cg, 'FindMyTeam', 450, 120, 104, { wt: 600, fam: 'disp', align: 'center', track: -0.03 });
    E.lightReveal(g, cv, W / 2 - 450, 1010, 900, 200, p, { base: 0.0, soft: 200 });
    txt(g, 'BEYOND YOUR FRIEND CIRCLE', W / 2, 1250, 30, { wt: 600, fam: 'mono', color: PAL.dim, align: 'center', track: 0.22, alpha: fade(t, 12.8, 0.3) });
  }
  void sq;
}

// ───────────────────────── scene: sign-in + onboarding ─────────────────────────
ev(14.55, 'click'); ev(15.35, 'type'); ev(15.75, 'type'); ev(16.15, 'type'); ev(16.75, 'stamp');
function arrow(g, x, y, s = 1, press = 0) {
  g.save(); g.translate(x, y); g.scale(s * (1 - 0.12 * press), s * (1 - 0.12 * press));
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 46); g.lineTo(12, 35); g.lineTo(21, 55); g.lineTo(29, 51); g.lineTo(20, 32); g.lineTo(36, 32); g.closePath();
  g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 10; g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = '#111'; g.lineWidth = 2.5; g.stroke(); g.restore();
}
function sSignin(g, t) {
  stage(g);
  const cx = 110, cw = W - 220, cy = 420, ch = 1040;
  E.panel(g, cx, cy, cw, ch, { r: 40, fill: PAL.surf });
  brandMini(g, W / 2, cy + 120, 1);
  txt(g, 'Find your hackathon team', W / 2, cy + 250, 54, { wt: 700, fam: 'disp', align: 'center', track: -0.02 });
  txt(g, 'B.Tech students, beyond your friend circle', W / 2, cy + 310, 30, { color: PAL.dim, align: 'center' });
  const form = eo(seg(t, 14.85, 15.2));
  // the Google button (our own pill; no third-party logo)
  const bY = lerp(cy + 420, cy + 380, form), press = Math.max(0, 1 - Math.abs(t - 14.6) / 0.12);
  g.save(); g.globalAlpha = 1 - form * 0.75;
  g.translate(W / 2, bY + 50); g.scale(1 - 0.04 * press, 1 - 0.04 * press);
  g.fillStyle = '#F2F3F7'; E.rr(g, -330, -50, 660, 100, 50); g.fill();
  txt(g, 'Continue with Google', 0, 2, 38, { wt: 600, color: '#15171E', align: 'center', base: 'middle' });
  g.restore();
  // pointer moves in and clicks
  const mp = eio(seg(t, 13.95, 14.5)), mx = lerp(W - 140, W / 2 + 160, mp), my = lerp(H - 300, cy + 480, mp);
  if (t < 15.0) arrow(g, mx, my, 1.4, press);
  // onboarding rows typed in
  const rows = [['College', 'Your college', 15.35], ['Branch', 'CSE', 15.75], ['Year', '3rd year', 16.15]];
  rows.forEach(([k, v, t0], i) => {
    const a = fade(t, t0 - 0.25, 0.2); if (a <= 0) return;
    const y = cy + 520 + i * 130;
    E.panel(g, cx + 60, y, cw - 120, 104, { r: 22, fill: PAL.surf2, alpha: a, shadow: 0 });
    txt(g, k.toUpperCase(), cx + 100, y + 42, 22, { wt: 600, fam: 'mono', color: PAL.mute, track: 0.14, alpha: a });
    const n = Math.floor(clamp((t - t0) / 0.3) * v.length);
    txt(g, v.slice(0, n), cx + 100, y + 82, 34, { wt: 500, alpha: a });
    if (t > t0 && t < t0 + 0.4) E.caret(g, cx + 104 + tw(g, v.slice(0, n), 34), y + 70, 36, {});
  });
  const s = popS(t, 16.75, 0.3);
  if (s > 0) { pill(g, 'B.TECH · B.E. ONLY', W / 2, cy + ch - 90, 32, 'accent', { scale: s, align: 'center' }); ring(g, W / 2, cy + ch - 90, t, 16.75, 60, 420); }
}
function brandMini(g, x, y, a = 1) {
  g.save(); g.globalAlpha = a;
  E.panel(g, x - 56, y - 56, 112, 112, { r: 32, fill: PAL.surf3, shadow: 0.6 });
  txt(g, 'FMT', x - 6, y + 2, 40, { wt: 700, fam: 'disp', align: 'center', base: 'middle', track: -0.03 });
  E.caret(g, x + 40, y, 40, { wr: 1 / 9, glow: 0.6 });
  g.restore();
}

// ───────────────────────── scene: profile, GitHub, verified badge ─────────────────────────
const SKILLS = ['React', 'Next.js', 'Figma', 'TypeScript', 'UI design'];
const SK_T = SKILLS.map((_, i) => 18.95 + i * 0.125); SK_T.forEach(t => ev(t, 'pop'));
const ROLE_T = [20.05, 20.3]; ROLE_T.forEach(t => ev(t, 'pop2'));
ev(21.25, 'gh'); ev(22.1, 'tick');
const EMAIL = 'you@yourcollege.ac.in', EM0 = 23.25, CODE0 = 24.75, BADGE = 25.95;
ev(EM0, 'typing', { d: 0.9 }); [0, 1, 2, 3, 4, 5].forEach(i => ev(CODE0 + i * 0.125, 'digit', { i })); ev(BADGE, 'stamp');
function sProfile(g, t) {
  stage(g);
  // camera: slow track down the card, then a push-in on the name for the badge
  const trk = eio(seg(t, 18.3, 22.4)), push = eio(seg(t, 25.4, 26.3)), out = eio(seg(t, 26.3, 27.0));
  const cam = E.camera({ x: W / 2, y: lerp(lerp(900, 1040, trk), 640, push * (1 - out)), zoom: lerp(1, 1.16, push * (1 - out)) });
  cam.apply(g);
  const x = 80, w = W - 160, y = 250, h = 1460;
  E.panel(g, x, y, w, h, { r: 40, fill: PAL.surf });
  // cover band
  const cov = g.createLinearGradient(x, y, x + w, y + 220); cov.addColorStop(0, '#2B2650'); cov.addColorStop(1, '#151A2A');
  g.save(); E.rr(g, x, y, w, 210, 40); g.clip(); g.fillStyle = cov; g.fillRect(x, y, w, 210); E.glow(g, x + w * 0.8, y + 40, 300, PAL.accent, 0.25); g.restore();
  avatar(g, x + 130, y + 230, 86, 'AR', { seed: 3 });
  txt(g, 'Aarav R.', x + 60, y + 400, 60, { wt: 700, fam: 'disp', track: -0.02 });
  txt(g, 'B.Tech · CSE · Year 3', x + 60, y + 450, 32, { color: PAL.dim });
  // verified student badge (stamps on)
  const bs = popS(t, BADGE, 0.3);
  if (bs > 0) { const bx = x + 60 + tw(g, 'Aarav R.', 60, 700, 'disp', -0.02) + 26; pill(g, '✓ VERIFIED STUDENT', bx, y + 380, 22, 'accent', { scale: bs }); ring(g, bx + 150, y + 380, t, BADGE, 30, 360); }
  // skills
  txt(g, 'SKILLS', x + 60, y + 540, 24, { wt: 600, fam: 'mono', color: PAL.mute, track: 0.16 });
  let cx = x + 60, cyy = y + 600;
  SKILLS.forEach((s, i) => {
    const pw = tw(g, s, 30, 700, 'ui') + 45;
    if (cx + pw > x + w - 60) { cx = x + 60; cyy += 80; }
    const sc = popS(t, SK_T[i]); if (sc > 0) pill(g, s, cx, cyy, 30, 'dim', { scale: sc, mono: false });
    cx += pw + 16;
  });
  // roles
  txt(g, 'ROLES', x + 60, y + 790, 24, { wt: 600, fam: 'mono', color: PAL.mute, track: 0.16 });
  ['FRONTEND', 'DESIGNER'].forEach((r, i) => { const sc = popS(t, ROLE_T[i]); if (sc > 0) pill(g, r, x + 60 + i * 250, y + 850, 28, 'line', { scale: sc }); });
  // GitHub contribution grid
  txt(g, 'GITHUB', x + 60, y + 960, 24, { wt: 600, fam: 'mono', color: PAL.mute, track: 0.16 });
  const cols = 26, rows = 7, cs = 26, gp = 7, gx = x + 60, gy = y + 990;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const lv = hash(i * 7.1 + j * 13.3), on = seg(t, 21.0 + (i + j) * 0.03, 21.12 + (i + j) * 0.03);
    const lvl = lv > 0.82 ? 1 : lv > 0.6 ? 0.65 : lv > 0.35 ? 0.35 : 0;
    g.fillStyle = PAL.surf3; E.rr(g, gx + i * (cs + gp), gy + j * (cs + gp), cs, cs, 6); g.fill();
    if (lvl > 0 && on > 0) { g.fillStyle = E.rgba(PAL.accent, lvl * on); E.rr(g, gx + i * (cs + gp), gy + j * (cs + gp), cs, cs, 6); g.fill(); }
  }
  const ga = fade(t, 21.9, 0.25);
  if (ga > 0) {
    check(g, x + 80, y + 1270, 26, PAL.accent, 4);
    txt(g, 'Verified with GitHub', x + 110, y + 1280, 32, { wt: 600, color: PAL.text, alpha: ga });
    txt(g, '24 repos · 418 contributions this year', x + 60, y + 1330, 28, { color: PAL.dim, alpha: ga });
  }
  // college email verification sheet (slides up over the card)
  const sh = eo(seg(t, 22.95, 23.3)) * (1 - eo(seg(t, 25.55, 25.85)));
  if (sh > 0) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = `rgba(4,5,8,${0.55 * sh})`; g.fillRect(0, 0, W, H);
    const sy = lerp(H, 560, sh);
    E.panel(g, 70, sy, W - 140, 760, { r: 40, fill: PAL.surf2 });
    txt(g, 'Verify your college email', W / 2, sy + 110, 48, { wt: 700, fam: 'disp', align: 'center', track: -0.02 });
    txt(g, 'Optional. Unlocks the Verified student badge.', W / 2, sy + 165, 28, { color: PAL.dim, align: 'center' });
    E.panel(g, 130, sy + 220, W - 260, 110, { r: 24, fill: PAL.surf, shadow: 0 });
    const n = Math.floor(clamp((t - EM0) / 0.9) * EMAIL.length), s = EMAIL.slice(0, n);
    txt(g, s, 170, sy + 290, 36, { wt: 500, fam: 'mono' });
    if (t < CODE0) E.caret(g, 176 + tw(g, s, 36, 500, 'mono'), sy + 276, 40, {});
    const ca = fade(t, CODE0 - 0.25, 0.2);
    if (ca > 0) {
      txt(g, 'CODE SENT · 6 DIGITS', W / 2, sy + 410, 24, { wt: 600, fam: 'mono', color: PAL.mute, align: 'center', track: 0.16, alpha: ca });
      const code = '482913';
      for (let i = 0; i < 6; i++) {
        const bx = 150 + i * 135;
        E.panel(g, bx, sy + 450, 110, 140, { r: 22, fill: PAL.surf, shadow: 0, alpha: ca, stroke: t > CODE0 + i * 0.125 ? E.rgba(PAL.accent, 0.7) : PAL.line });
        E.scramble(g, code[i], bx + 55, sy + 552, t, [CODE0 + i * 0.125], { px: 80, align: 'center', start: CODE0 - 0.3 });
      }
    }
  }
}

// ───────────────────────── scene: Scout (the swipe deck) ─────────────────────────
const CARDS = [
  { ini: 'PS', name: 'Priya S.', line: 'B.Tech · CSE · Year 3', roles: ['BACKEND'], skills: ['Node.js', 'PostgreSQL', 'Go'], why: 'Builds the backend your team is missing', seed: 1 },
  { ini: 'RK', name: 'Rohan K.', line: 'B.Tech · IT · Year 2', roles: ['FRONTEND'], skills: ['React', 'CSS', 'Figma'], why: 'Interested in City Hack, like you', seed: 2 },
  { ini: 'MJ', name: 'Meera J.', line: 'B.E. · ECE · Year 3', roles: ['ML', 'PITCH'], skills: ['Python', 'PyTorch', 'Pitching'], why: 'ML + pitching: roles your team lacks', seed: 0 },
];
const SW_R = [31.35, 31.95], SW_L = [32.75, 33.35], WHY3 = 34.4;
ev(SW_R[1] - 0.05, 'connect'); ev(SW_R[1], 'swoosh', { pan: 0.7 }); ev(SW_L[1] - 0.05, 'skip'); ev(SW_L[1], 'swoosh', { pan: -0.7 }); ev(28.0, 'deck'); ev(WHY3, 'shimmer'); ev(32.05, 'count');
function scoutCard(g, c, cx, cy, o = {}) {
  const { rot = 0, s = 1, stamp = 0, stampKind = 'connect', whyGlow = 0, alpha = 1 } = o;
  const w = 860, h = 1060;
  g.save(); g.globalAlpha *= alpha; g.translate(cx, cy); g.rotate(rot); g.scale(s, s); g.translate(-w / 2, -h / 2);
  E.panel(g, 0, 0, w, h, { r: 48, fill: PAL.surf });
  const gr = g.createLinearGradient(0, 0, w, 440); gr.addColorStop(0, ['#3A2F6B', '#2A3557', '#3B2A55'][c.seed]); gr.addColorStop(1, '#141826');
  g.save(); E.rr(g, 0, 0, w, 440, 48); g.clip(); g.fillStyle = gr; g.fillRect(0, 0, w, 440); E.glow(g, w * 0.5, 200, 360, PAL.accent, 0.18); g.restore();
  avatar(g, w / 2, 220, 130, c.ini, { seed: c.seed + 1 });
  txt(g, c.name, 60, 530, 62, { wt: 700, fam: 'disp', track: -0.02 });
  txt(g, c.line, 60, 580, 32, { color: PAL.dim });
  txt(g, 'From another college', 60, 625, 28, { color: PAL.mute });
  // why you match
  E.panel(g, 40, 660, w - 80, 120, { r: 26, fill: whyGlow > 0 ? E.mix('#1A1E28', '#2A2550', whyGlow) : '#1A1E28', shadow: 0, stroke: E.rgba(PAL.accent, 0.25 + 0.6 * whyGlow) });
  g.save(); g.translate(86, 720); g.fillStyle = PAL.accent; g.fill(E.sparklePath(0, 0, 18, 0.25)); g.restore();
  txt(g, 'WHY YOU MATCH', 120, 708, 20, { wt: 700, fam: 'mono', color: PAL.accent, track: 0.14 });
  txt(g, c.why, 120, 752, 30, { wt: 500 });
  if (whyGlow > 0 && whyGlow < 1) { const [bv, bg2] = E.buf('whyb', w - 80, 120); bg2.fillStyle = '#fff'; E.rr(bg2, 0, 0, w - 80, 120, 26); bg2.fill(); g.save(); g.globalAlpha = 0.18; E.lightReveal(g, bv, 40, 660, w - 80, 120, whyGlow, { base: 0, keep: 0, glint: 0.9 }); g.restore(); }
  let px = 60; c.roles.forEach(r => { px += pill(g, r, px, 850, 26, 'line') + 14; });
  px = 60; c.skills.forEach(s2 => { px += pill(g, s2, px, 940, 28, 'dim', { mono: false }) + 14; });
  if (stamp > 0) {
    const ok = stampKind === 'connect', col = ok ? PAL.accent : '#9AA0B0';
    g.save(); g.translate(ok ? 200 : w - 200, 130); g.rotate(ok ? -0.22 : 0.22); g.scale(0.6 + 0.4 * eo(stamp), 0.6 + 0.4 * eo(stamp)); g.globalAlpha *= clamp(stamp * 1.5);
    g.strokeStyle = col; g.lineWidth = 8; E.rr(g, -150, -55, 300, 110, 18); g.stroke();
    txt(g, ok ? 'CONNECT' : 'SKIP', 0, 4, 58, { wt: 800, fam: 'disp', color: col, align: 'center', base: 'middle', track: 0.04 });
    g.restore();
  }
  g.restore();
}
function sScout(g, t) {
  stage(g, { cool: 0.4 });
  E.glow(g, W / 2, 1000, 900, '#4B3A9A', 0.22);
  // header
  txt(g, 'SCOUT', 110, 300, 34, { wt: 700, fam: 'mono', color: PAL.text, track: 0.22 });
  const left = t < 32.05 ? 25 : 24;
  g.save(); const lw = tw(g, `${left} requests left today`, 28) + 50;
  E.panel(g, W - 110 - lw, 262, lw, 56, { r: 28, fill: PAL.surf2, shadow: 0 });
  txt(g, `${left} requests left today`, W - 110 - lw / 2, 291, 28, { align: 'center', base: 'middle', color: t > 32.05 && t < 32.6 ? PAL.accent : PAL.dim });
  g.restore();
  const cx = W / 2, cy = 900;
  // deck rises in
  const rise = eo(seg(t, 27.1, 27.7));
  // card 3 (back), 2, 1 (front)
  const dragR = seg(t, SW_R[0], SW_R[1]), flyR = seg(t, SW_R[1], SW_R[1] + 0.35);
  const dragL = seg(t, SW_L[0], SW_L[1]), flyL = seg(t, SW_L[1], SW_L[1] + 0.35);
  const up1 = eo(seg(t, SW_R[1], SW_R[1] + 0.3)), up2 = eo(seg(t, SW_L[1], SW_L[1] + 0.3));
  const why3 = seg(t, WHY3, WHY3 + 1.1);
  // depth levels: 0 front, 1, 2
  const lvl = (k) => k === 2 ? 2 - up1 - up2 : k === 1 ? 1 - up1 : 0;
  const pose = (L) => ({ y: cy + L * 46 + (1 - rise) * 900, s: 1 - L * 0.05, a: 1 - L * 0.25 });
  if (flyL < 1 || true) {
    const p3 = pose(lvl(2)); scoutCard(g, CARDS[2], cx, p3.y, { s: p3.s, alpha: p3.a, whyGlow: why3 > 0 ? Math.min(1, why3 * 1.3) : 0 });
  }
  if (flyL < 1) {
    const p2 = pose(lvl(1)); const dx = -eo(dragL) * 220 - ei(flyL) * 1200, rot = -0.12 * eo(dragL) - 0.3 * ei(flyL);
    scoutCard(g, CARDS[1], cx + dx, p2.y + ei(flyL) * 120, { s: p2.s, alpha: p2.a, rot, stamp: dragL, stampKind: 'skip' });
  }
  if (flyR < 1) {
    const dx = eo(dragR) * 220 + ei(flyR) * 1200, rot = 0.12 * eo(dragR) + 0.3 * ei(flyR);
    const p1 = pose(0); scoutCard(g, CARDS[0], cx + dx, p1.y + ei(flyR) * 120, { s: p1.s, rot, stamp: dragR, stampKind: 'connect' });
    if (flyR > 0) for (let k = 0; k < 10; k++) { const a = TAU * k / 10, r = 80 + 300 * eo(flyR); g.fillStyle = E.rgba(PAL.accent, 1 - flyR); g.beginPath(); g.arc(W - 160 + Math.cos(a) * r, 900 + Math.sin(a) * r, 8 * (1 - flyR), 0, TAU); g.fill(); }
  }
  // edge glows while dragging
  if (dragR > 0 && flyR < 1) { const gr = g.createLinearGradient(W - 300, 0, W, 0); gr.addColorStop(0, E.rgba(PAL.accent, 0)); gr.addColorStop(1, E.rgba(PAL.accent, 0.35 * dragR * (1 - flyR))); g.fillStyle = gr; g.fillRect(W - 300, 0, 300, H); }
  if (dragL > 0 && flyL < 1) { const gr = g.createLinearGradient(0, 0, 300, 0); gr.addColorStop(0, `rgba(160,165,180,${0.25 * dragL * (1 - flyL)})`); gr.addColorStop(1, 'rgba(160,165,180,0)'); g.fillStyle = gr; g.fillRect(0, 0, 300, H); }
  // the two buttons under the deck
  const by = 1555 - 120, ba = fade(t, 27.6, 0.3);
  g.save(); g.globalAlpha = ba;
  const pr = Math.max(0, 1 - Math.abs(t - SW_R[0] - 0.1) / 0.15), pl = Math.max(0, 1 - Math.abs(t - SW_L[0] - 0.1) / 0.15);
  const bt = (x, ok, pr) => { g.save(); g.translate(x, by); g.scale(1 - 0.1 * pr, 1 - 0.1 * pr); const p = new Path2D(); p.arc(0, 0, 62, 0, TAU);
    if (ok) E.litShape(g, p, { accent: true, glowR: 20 + 30 * pr, bbox: [-62, -62, 124, 124] }); else E.litShape(g, p, { bbox: [-62, -62, 124, 124] });
    if (ok) check(g, 0, 4, 46, '#0E0B1F', 7); else { g.strokeStyle = PAL.dim; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-18, -18); g.lineTo(18, 18); g.moveTo(18, -18); g.lineTo(-18, 18); g.stroke(); }
    g.restore(); };
  void bt; void pr; void pl; void by;
  g.restore();
}

// ───────────────────────── scene: accepted → chat ─────────────────────────
const CH = [[37.55, 'Saw your team needs a backend dev', 0], [38.2, 'Yes! City Hack this weekend?', 1], [39.05, "I'm in.", 0]];
ev(36.55, 'notif'); ev(36.95, 'whoosh'); CH.forEach(([t0, , m]) => ev(t0, m ? 'send' : 'recv')); ev(38.55, 'typing2', { d: 0.45 });
function sChat(g, t) {
  stage(g);
  const ex = eio(seg(t, 36.95, 37.3));
  // the notification drops in, then expands into the chat window
  const ny = lerp(170, 260, eo(seg(t, 36.4, 36.6)));
  const x = lerp(100, 70, ex), y = lerp(ny, 260, ex), w = lerp(W - 200, W - 140, ex), h = lerp(150, 1220, ex);
  if (ex < 1) {
    g.save(); g.globalAlpha = 1 - ex;
    E.notif(g, x, y, w, 150, { app: 6, title: 'FMT', body: 'Priya accepted your request', time: 'now', cheap: false });
    g.restore();
  }
  if (ex > 0) {
    g.save(); g.globalAlpha = ex;
    E.panel(g, x, y, w, h, { r: 34, fill: PAL.surf });
    avatar(g, x + 90, y + 90, 46, 'PS', { seed: 2 });
    txt(g, 'Priya S.', x + 160, y + 82, 40, { wt: 600 });
    g.fillStyle = PAL.accent; g.beginPath(); g.arc(x + 172, y + 116, 7, 0, TAU); g.fill();
    txt(g, 'Connected', x + 188, y + 126, 26, { color: PAL.dim });
    g.fillStyle = PAL.line; g.fillRect(x, y + 170, w, 1);
    g.restore();
    let yy = y + 260;
    CH.forEach(([t0, s, mine], i) => {
      const a = fade(t, t0, 0.15); if (a <= 0) return;
      const sl = (1 - eo(clamp((t - t0) / 0.25))) * 50;
      const bx = mine ? x + w - 50 : x + 50;
      const bw = tw(g, s, 38) + 54, bh = 86, b0 = mine ? bx - bw : bx;
      g.save(); g.globalAlpha = a; g.translate(0, sl);
      if (mine) { const p = new Path2D(); p.roundRect(b0, yy, bw, bh, 34); E.litShape(g, p, { accent: true, glowR: 14, bbox: [b0, yy, bw, bh] }); txt(g, s, b0 + 27, yy + bh / 2 + 1, 38, { base: 'middle', color: '#0E0B1F', wt: 600 }); }
      else { g.fillStyle = PAL.surf3; E.rr(g, b0, yy, bw, bh, 34); g.fill(); txt(g, s, b0 + 27, yy + bh / 2 + 1, 38, { base: 'middle' }); }
      g.restore();
      if (mine && t > 38.6) txt(g, 'Seen', bx - 6, yy + bh + 38, 24, { color: PAL.mute, align: 'right', alpha: fade(t, 38.6, 0.15) });
      yy += bh + (mine ? 70 : 34);
    });
    // typing dots
    if (t > 38.55 && t < 39.05) {
      const by = y + 260 + (86 + 34) + (86 + 70);
      g.fillStyle = PAL.surf3; E.rr(g, x + 50, by, 150, 80, 34); g.fill();
      for (let k = 0; k < 3; k++) { const b = Math.sin((t * 8 - k * 0.8)) * 0.5 + 0.5; g.fillStyle = `rgba(232,234,240,${0.35 + 0.6 * b})`; g.beginPath(); g.arc(x + 92 + k * 34, by + 40 - b * 8, 9, 0, TAU); g.fill(); }
      txt(g, 'typing…', x + 220, by + 52, 26, { color: PAL.mute });
    }
  }
}

// ───────────────────────── scene: search ─────────────────────────
const Q = 'backend', Q0 = 39.85;
ev(Q0, 'typing', { d: 0.7 }); [40.75, 40.875, 41.0, 41.25].forEach(t => ev(t, 'row'));
function sSearch(g, t) {
  stage(g);
  const x = 90, w = W - 180;
  const n = Math.floor(clamp((t - Q0) / 0.7) * Q.length);
  E.panel(g, x, 360, w, 120, { r: 60, fill: PAL.surf2, stroke: E.rgba(PAL.accent, 0.5) });
  g.save(); g.strokeStyle = PAL.dim; g.lineWidth = 5; g.beginPath(); g.arc(x + 70, 416, 20, 0, TAU); g.moveTo(x + 85, 431); g.lineTo(x + 100, 446); g.stroke(); g.restore();
  txt(g, n ? Q.slice(0, n) : 'Search people, teams or skills', x + 130, 432, 40, { color: n ? PAL.text : PAL.mute });
  E.caret(g, x + 136 + (n ? tw(g, Q.slice(0, n), 40) : 0), 420, 46, { on: Math.floor(t * 2.5) % 2 ? 1 : 0.3 });
  txt(g, 'CTRL K', x + w - 50, 432, 22, { wt: 700, fam: 'mono', color: PAL.mute, align: 'right', track: 0.12 });
  const res = [['PEOPLE', null, 40.6], ['Priya S.', 'Backend · Node.js · PostgreSQL', 40.75], ['Arjun M.', 'Backend · Go · Docker', 40.875], ['Nikhil T.', 'Backend · Django · Redis', 41.0], ['TEAMS', null, 41.15], ['Team Nova', 'Needs a backend developer', 41.25]];
  let y = 560;
  res.forEach(([a, b, t0], i) => {
    const al = fade(t, t0, 0.15), dy = (1 - eo(clamp((t - t0) / 0.25))) * 40; if (al <= 0) { y += b ? 150 : 80; return; }
    g.save(); g.globalAlpha = al; g.translate(0, dy);
    if (!b) { txt(g, a, x + 20, y + 40, 24, { wt: 700, fam: 'mono', color: PAL.mute, track: 0.16 }); y += 80; }
    else {
      E.panel(g, x, y, w, 130, { r: 30, fill: PAL.surf, shadow: 0.5 });
      if (a.startsWith('Team')) { g.save(); const p = new Path2D(); p.roundRect(x + 30, y + 25, 80, 80, 22); E.litShape(g, p, { bbox: [x + 30, y + 25, 80, 80] }); g.restore(); txt(g, 'TN', x + 70, y + 67, 30, { wt: 700, fam: 'disp', align: 'center', base: 'middle' }); }
      else avatar(g, x + 70, y + 65, 40, a.split(' ').map(s => s[0]).join(''), { seed: i });
      txt(g, a, x + 140, y + 56, 36, { wt: 600 });
      const [bw] = [b];
      txt(g, bw, x + 140, y + 100, 28, { color: PAL.dim });
      y += 150;
    }
    g.restore();
  });
}

// ───────────────────────── scene: hackathons + teams ─────────────────────────
const INT = 43.15, T0 = [44.0, 44.25], NEED = 45.0;
ev(INT, 'click2'); T0.forEach(t => ev(t, 'slide')); ev(NEED, 'shimmer2');
function sTeams(g, t) {
  stage(g);
  const x = 80, w = W - 160;
  txt(g, 'HACKATHONS', x + 10, 330, 26, { wt: 700, fam: 'mono', color: PAL.mute, track: 0.18 });
  E.panel(g, x, 370, w, 330, { r: 36, fill: PAL.surf });
  g.save(); const p = new Path2D(); p.roundRect(x + 40, 410, 130, 130, 30); E.litShape(g, p, { bbox: [x + 40, 410, 130, 130] }); g.restore();
  txt(g, 'CH', x + 105, 478, 50, { wt: 700, fam: 'disp', align: 'center', base: 'middle' });
  txt(g, 'City Hack', x + 200, 470, 50, { wt: 700, fam: 'disp', track: -0.02 });
  txt(g, '36 hours · Hybrid', x + 200, 520, 30, { color: PAL.dim });
  const on = t >= INT, pr = Math.max(0, 1 - Math.abs(t - INT) / 0.12);
  g.save(); g.translate(x + 40, 600); g.scale(1 - 0.05 * pr, 1 - 0.05 * pr);
  if (on) pill(g, '✓ INTERESTED', 0, 20, 28, 'accent'); else pill(g, '+ INTERESTED', 0, 20, 28, 'line');
  g.restore();
  if (on) ring(g, x + 160, 620, t, INT, 30, 300);
  txt(g, 'TEAMS', x + 10, 800, 26, { wt: 700, fam: 'mono', color: PAL.mute, track: 0.18, alpha: fade(t, 43.8, 0.2) });
  const teams = [['Team Nova', 'City Hack · 3 of 5', ['FRONTEND', 'DESIGNER']], ['Byte Riders', 'City Hack · 2 of 4', ['ML', 'BACKEND']]];
  teams.forEach(([nm, sub, needs], i) => {
    const p = eo(seg(t, T0[i], T0[i] + 0.35)); if (p <= 0) return;
    const y = 840 + i * 330, dx = (1 - p) * (i ? -900 : 900);
    g.save(); g.translate(dx, 0);
    E.panel(g, x, y, w, 300, { r: 36, fill: PAL.surf });
    txt(g, nm, x + 40, y + 80, 46, { wt: 700, fam: 'disp', track: -0.02 }); txt(g, sub, x + 40, y + 128, 28, { color: PAL.dim });
    txt(g, 'OPEN', x + w - 40, y + 80, 24, { wt: 700, fam: 'mono', color: PAL.dim, align: 'right', track: 0.16 });
    txt(g, 'NEEDS', x + 40, y + 200, 22, { wt: 700, fam: 'mono', color: PAL.mute, track: 0.16 });
    let px = x + 140;
    needs.forEach(n => { const hit = i === 0 && n === 'FRONTEND' && t >= NEED; px += pill(g, n, px, y + 192, 26, hit ? 'accent' : 'line') + 14; });
    if (i === 0 && t >= NEED) { txt(g, 'Matches your role', x + 140, y + 262, 26, { color: PAL.accent, alpha: fade(t, NEED, 0.2) }); ring(g, x + 230, y + 192, t, NEED, 30, 260); }
    g.restore();
  });
}

// ───────────────────────── scene: Pro → investors ─────────────────────────
const FLY0 = 47.6, FLY1 = 48.35;
ev(46.3, 'pro'); ev(FLY0, 'whoosh'); ev(FLY1, 'land'); [48.7, 48.85, 49.0].forEach(t => ev(t, 'tick'));
function sPro(g, t) {
  stage(g, { cool: 0.6 });
  E.glow(g, W / 2, 700, 700, PAL.accent, 0.12);
  // header card
  const x = 80, w = W - 160;
  g.save(); const hp = new Path2D(); hp.roundRect(x, 260, w, 230, 40);
  E.panel(g, x, 260, w, 230, { r: 40, fill: '#1B1830', stroke: E.rgba(PAL.accent, 0.5) }); g.restore();
  txt(g, 'FMT', x + 50, 380, 72, { wt: 700, fam: 'disp', track: -0.03 });
  const pw = tw(g, 'FMT', 72, 700, 'disp', -0.03);
  pill(g, 'PRO', x + 70 + pw, 355, 30, 'accent');
  pill(g, 'COMING SOON', x + w - 50 - (tw(g, 'COMING SOON', 22, 700, 'mono', 0.12) + 33), 355, 22, 'line');
  txt(g, 'Take your project further', x + 50, 440, 32, { color: PAL.dim });
  // the investors panel
  const iy = 1080;
  E.panel(g, x, iy, w, 420, { r: 40, fill: PAL.surf });
  txt(g, 'VERIFIED INVESTORS', x + 50, iy + 80, 26, { wt: 700, fam: 'mono', color: PAL.mute, track: 0.18 });
  for (let k = 0; k < 3; k++) {
    const ax = x + 110 + k * 150, lit = t > 48.7 + k * 0.15;
    avatar(g, ax, iy + 190, 56, ['IN', 'VC', 'AN'][k], { seed: k + 1, alpha: 0.9 });
    if (lit) { g.fillStyle = PAL.accent; g.beginPath(); g.arc(ax + 42, iy + 232, 16, 0, TAU); g.fill(); check(g, ax + 42, iy + 232, 16, '#0E0B1F', 3.5); }
  }
  txt(g, 'Every pitch is reviewed first.', x + 50, iy + 330, 32, { color: PAL.text, alpha: fade(t, 49.0, 0.25) });
  txt(g, 'Pitching is for students 18+.', x + 50, iy + 375, 26, { color: PAL.mute, alpha: fade(t, 49.0, 0.25) });
  // the pitch card flies from the middle into the panel along a trail
  const p = seg(t, FLY0, FLY1);
  const P = (u) => { const a = [W / 2, 760], b = [W - 260, iy + 190], c = [W / 2 + 420, 820]; return [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]]; };
  if (p > 0) { const pts = []; for (let i = 0; i <= 24; i++) pts.push(P(Math.max(0, eio(p) - 0.35 + 0.35 * i / 24))); E.trail(g, pts, { width: 10, alpha: p < 1 ? 1 : Math.max(0, 1 - (t - FLY1) * 3) }); }
  const u = eio(p), [px, py] = P(u), s = lerp(1, 0.42, u), a0 = fade(t, 46.6, 0.3);
  g.save(); g.globalAlpha = a0; g.translate(px, py); g.scale(s, s); g.rotate(0.06 * Math.sin(u * Math.PI));
  E.panel(g, -300, -170, 600, 340, { r: 30, fill: PAL.surf2 });
  g.fillStyle = PAL.surf3; E.rr(g, -260, -130, 520, 150, 18); g.fill();
  E.glow(g, 0, -55, 200, PAL.accent, 0.3);
  txt(g, 'YOUR PITCH', -260, 70, 24, { wt: 700, fam: 'mono', color: PAL.accent, track: 0.16 });
  txt(g, 'Hackathon project · 6 slides', -260, 120, 28, { color: PAL.dim });
  g.restore();
  if (t > FLY1) ring(g, W - 260, iy + 190, t, FLY1, 40, 420);
}

// ───────────────────────── scene: ₹0 ─────────────────────────
ev(50.55, 'zero2');
function sFree(g, t) {
  stage(g, { cool: 0.5 });
  E.glow(g, W / 2, 880, 700, PAL.accent, 0.12);
  g.save(); g.font = F(420, 600, 'disp'); const rw = g.measureText('₹').width; g.restore();
  txt(g, '₹', W / 2 - 150 - rw / 2 + 20, 1080, 300, { wt: 600, fam: 'disp', color: PAL.dim, align: 'center', alpha: fade(t, 50.3, 0.2) });
  E.scramble(g, '0', W / 2 + 60, 1100, t, [50.3], { px: 560, color: PAL.text, align: 'center', start: 50.25 });
  txt(g, 'TO FIND YOUR TEAM', W / 2, 1300, 40, { wt: 700, fam: 'mono', color: PAL.accent, align: 'center', track: 0.2, alpha: fade(t, 50.8, 0.25) });
}

// ───────────────────────── scene: ending (the slot, filled) ─────────────────────────
ev(53.15, 'chord'); ev(54.1, 'cta');
function sEnd(g, t) {
  stage(g);
  const cam = E.camera({ x: W / 2, y: lerp(980, 1020, eo(seg(t, 52.6, 58))), zoom: lerp(1.04, 1.0, eo(seg(t, 52.6, 55))) }); cam.apply(g);
  // tiles dim a little so the new one leads
  g.save(); g.globalAlpha = lerp(1, 0.7, eo(seg(t, 53.0, 53.6)));
  for (let i = 0; i < 4; i++) { const [x, y] = tileXY(i); friendTile(g, i, x, y, t); }
  g.restore();
  drawGrid(g, t, { ending: true });
  g.setTransform(1, 0, 0, 1, 0, 0);
  headline(g, [['Your', 52.75, 0], ['missing', 52.95, 0], ['teammate', 53.15, 0], ['is', 53.4, 1], ['out', 53.55, 1], ['there.', 53.7, 1]], W / 2, 330, 84, t, { colors: { 'teammate': PAL.accent } });
  // CTA (above the caption toast area)
  const cs = popS(t, 54.1, 0.35);
  if (cs > 0) {
    g.save(); g.translate(W / 2, 1550); g.scale(cs, cs);
    const p = new Path2D(); p.roundRect(-330, -60, 660, 120, 60); E.litShape(g, p, { accent: true, glowR: 40, bbox: [-330, -60, 660, 120], sweep: seg(t, 54.6, 55.6) });
    txt(g, 'JOIN THE WAITLIST', 0, 3, 44, { wt: 800, fam: 'disp', color: '#0E0B1F', align: 'center', base: 'middle', track: 0.03 });
    g.restore();
  }
  const la = fade(t, 54.6, 0.3);
  txt(g, 'Link in bio  ·  findmyteam.tech', W / 2, 1680, 36, { color: PAL.text, align: 'center', alpha: la });
}

// ───────────────────────── render ─────────────────────────
const DRAW = { hook: sHook, zero: sZero, storm: sStorm, logo: sLogo, signin: sSignin, profile: sProfile, scout: sScout, chat: sChat, search: sSearch, teams: sTeams, pro: sPro, free: sFree, end: sEnd };
SC.forEach(([nm, t0], i) => { if (i && FROM[nm]) ev(t0, 'expand', { nm }); });
ev(10.7, 'crt');
function sceneAt(t) { let k = 0; for (let i = 0; i < SC.length; i++) if (t >= SC[i][1]) k = i; return k; }
export function renderFilm(g, t, o = {}) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const k = sceneAt(t), [nm, t0] = SC[k], p = clamp((t - t0) / TR);
  if (k > 0 && FROM[nm] && p < 1) {
    // UI expand: the new scene grows out of a rect of the old one
    DRAW[SC[k - 1][0]](g, t); g.setTransform(1, 0, 0, 1, 0, 0);
    const [c, cg] = E.buf('next', W, H); DRAW[nm](cg, t);
    const q = eio(p), [fx, fy, fw, fh] = FROM[nm];
    const x = lerp(fx, 0, q), y = lerp(fy, 0, q), w = lerp(fw, W, q), h = lerp(fh, H, q), r = lerp(36, 0, q);
    g.fillStyle = `rgba(0,0,0,${0.35 * q})`; g.fillRect(0, 0, W, H);
    g.save(); E.rr(g, x, y, w, h, r); g.clip();
    const s = lerp(0.9, 1, q); g.translate(x + w / 2, y + h / 2); g.scale(s, s); g.translate(-W / 2, -H / 2); g.drawImage(c, 0, 0); g.restore();
    g.save(); g.strokeStyle = `rgba(255,255,255,${0.2 * (1 - q)})`; g.lineWidth = 2; E.rr(g, x, y, w, h, r); g.stroke(); g.restore();
  } else DRAW[nm](g, t);
  g.setTransform(1, 0, 0, 1, 0, 0);
  E.vignette(g, 0.45);
  // caption toasts (not over the giant numbers)
  if (!o.nosub && !(t > 4.95 && t < 6.35) && nm !== 'end') {
    for (const c of SUBS) {
      if (t < c.t0 || t > c.t1) continue;
      const a = Math.min(clamp((t - c.t0) / 0.16), clamp((c.t1 - t) / 0.16));
      E.toast(g, c.text, a, { y: 1575, px: 36, dense: nm === 'storm' ? 1 : 0 });
    }
  }
}
let SUBS = [];
export function initSubs() { SUBS = subs(); return SUBS; }
export function buildEvents() { return EV.slice().sort((a, b) => a.t - b.t); }
export { LINES };
