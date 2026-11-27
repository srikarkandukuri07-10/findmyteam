// film.js — FMT reel (motion graphics, reference design system: cream / ink / signal red, mono headers, word-by-word captions, outlined UI cards with halftone shadows)
const W = 1080, H = 1920;
export const C = { cream: '#ebeae2', cream2: '#f4f3ee', ink: '#121212', ink2: '#1c1c1c', red: '#f04a14', redSoft: '#f7a284', grey: '#b9b8b0', mid: '#7d7c76', white: '#fbfaf6', green: '#1f9d55' };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a)), eo = x => 1 - Math.pow(1 - clamp(x), 3), eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x, s = 1.8) => { x = clamp(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const F = (px, wt = 600, fam = 'Manrope') => `${wt} ${px}px ${fam}`;

// ───────── timeline ─────────
const ORDER = Array.from({ length: 27 }, (_, i) => 'v' + String(i + 1).padStart(2, '0'));
const GAP = { v02: 0.12, v05: 0.1, v08: 0.12, v09: 0.12, v11: 0.3, v13: 0.15, v18: 0.1, v23: 0.1, v24: 0.22, v26: 0.08 };
export const TL = {}; export let DUR = 50; let WORDS = {};
export function setVoice(durs, words) {
  WORDS = words; let t = 0.2;
  for (const id of ORDER) { TL[id] = { t0: t, t1: t + durs[id] }; t += durs[id] + (GAP[id] ?? 0.07); }
  DUR = +(t + 1.9).toFixed(2);
}
const s0 = id => TL[id].t0, s1 = id => TL[id].t1;
const wt = (id, k) => s0(id) + (WORDS[id]?.[k]?.[1] ?? 0);             // time the k-th word of a line is spoken

// ───────── captions: word by word, top-left; key word in red serif italic ─────────
const CAP = {
  v01: ['Ever wondered why you keep *losing* hackathons…', 0], v02: ['with your *friends?*', 1], v03: ["It's not your *idea.*", 0], v04: ["It's not the *problem statement.*", 1],
  v05: ["It's your *team.*", 0], v06: ['Same *friends.*', 0], v07: ['Same *skills.*', 1], v08: ['Same *ideas.*', 1],
  v09: ['And at 3 AM, nobody can fix the *backend.*', 0], v10: ["You're missing people who think *differently…*", 0], v11: ["and honestly, you'd *learn* way more from them.", 1],
  v12: ['Meet *FMT.* Find My Team.', 0], v13: ["It's like Tinder… but for *hackathons.*", 1], v14: ['You get *one* student at a time, from other colleges.', 0],
  v15: ['Swipe *right* to connect.', 0], v16: ['Swipe left to *skip.* They never find out.', 1], v17: ['Every card shows their skills, their role, their real *GitHub…*', 0],
  v18: ['and *why* you two match.', 1], v19: ["Teams post *open spots,* so you see who's looking for a teammate right now.", 0], v20: ["They accept, and you're *connected.*", 0],
  v21: ['Then *chat,* network, and actually get to know them.', 1], v22: ['Search *anyone* by skill, name, or college.', 0], v23: ['Built for *B.Tech* students. Profiles linked to real GitHub.', 1],
  v24: ["And it's *free.*", 0], v25: ['Keep your *friends.*', 0], v26: ["Just add the one you're *missing.*", 1], v27: ['Join the *waitlist.* Link in bio.', 0],
};
// captions: chunks of ≤ 5 words (break after punctuation), each shown from its first word until the next chunk starts
let CHUNKS = null;
function buildChunks() {
  const all = [];
  for (const id of ORDER) { const ws = CAP[id][0].split(' '); let inKey = false;
    ws.forEach((w, k) => { let key = inKey || w.startsWith('*'); if (w.startsWith('*')) inKey = true; if (/\*[.,?…]*$/.test(w)) inKey = false;
      all.push({ w: w.replace(/\*/g, ''), t: wt(id, Math.min(k, (WORDS[id] || []).length - 1)), key, id, end: k === ws.length - 1 }); }); }
  const out = []; let cur = [];
  all.forEach((x, i) => { cur.push(x); const punct = /[.,?…]$/.test(x.w); if (cur.length >= 5 || (punct && cur.length >= 2) || x.end && cur.length >= 2 || i === all.length - 1) { out.push(cur); cur = []; } });
  if (cur.length) out.push(cur);
  out.forEach((c, i) => { c.t0 = c[0].t - 0.06; c.t1 = out[i + 1] ? out[i + 1][0].t - 0.06 : DUR; });
  return out;
}
function caption(g, t, kind) {
  const dark = kind === 'dark', red = kind === 'red';
  CHUNKS ||= buildChunks(); const ch = CHUNKS.find(c => t >= c.t0 && t < c.t1); if (!ch) return;
  const x0 = 120, maxW = W - 240; let px = 86;
  const lay = p => { let x = x0, n = 1; const pos = []; for (const it of ch) { g.font = it.key ? `italic ${F(p * 1.12, 400, 'Serif')}` : F(p, 600); const ww = g.measureText(it.w).width; if (x + ww > x0 + maxW && x > x0) { x = x0; n++; } pos.push([x, n - 1]); x += ww + p * 0.26; } return [n, pos]; };
  let [n, pos] = lay(px); while (n > 2 && px > 56) { px -= 4; [n, pos] = lay(px); }
  g.textBaseline = 'alphabetic';
  ch.forEach((it, i) => { const p = clamp((t - it.t + 0.03) / 0.12); const [x, line] = pos[i], y = 300 + line * px * 1.06;
    g.save(); g.font = it.key ? `italic ${F(px * 1.12, 400, 'Serif')}` : F(px, 600); g.letterSpacing = it.key ? '0px' : `${-0.03 * px}px`;
    g.globalAlpha = lerp(0.22, 1, eo(p)); g.fillStyle = p <= 0 ? (dark ? '#5a5953' : red ? 'rgba(255,255,255,.45)' : '#b8b7b0') : it.key ? (red ? C.white : C.red) : dark ? C.cream2 : C.ink;
    if (p <= 0) g.globalAlpha = 1;
    g.fillText(it.w, x, y + (1 - eo(p)) * (p > 0 ? 14 : 0)); g.restore(); });
}

// ───────── chapter header + persistent widgets ─────────
const CH = [['v01', '01', 'the problem', 'your squad'], ['v12', '02', 'meet FMT', 'find my team'], ['v14', '03', 'how it works', '6 steps'], ['v24', '04', 'join', 'waitlist open']];
function chapter(t) { let c = CH[0]; for (const k of CH) if (t >= s0(k[0])) c = k; return c; }
function header(g, t, dark) {
  const c = chapter(t), i = CH.indexOf(c) + 1;
  g.font = F(30, 500, 'Mono'); g.fillStyle = dark ? '#8d8c86' : '#6d6c66'; g.textBaseline = 'middle';
  const s = `// ${c[1]} — ${c[2]} · ${c[3]}`, ch = seg(t, s0(c[0]), s0(c[0]) + 0.35), n = Math.floor(s.length * (i === 1 ? 1 : ch));
  g.fillText(s.slice(0, n), 120, 140);
  const r = 'FMT ', w = g.measureText(r).width; g.fillText(r, W - 120 - w - g.measureText(`${i}/4`).width, 140);
  g.fillStyle = C.red; g.fillText(`${i}/4`, W - 120 - g.measureText(`${i}/4`).width, 140);
}
function halftone(g, x, y, w, h, dark) {   // dotted offset shadow, like a print
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = dark ? 'rgba(255,255,255,.18)' : 'rgba(18,18,18,.55)';
  for (let yy = y; yy < y + h; yy += 7) for (let xx = x + ((yy / 7) % 2) * 3.5; xx < x + w; xx += 7) { g.beginPath(); g.arc(xx, yy, 1.7, 0, 6.283); g.fill(); }
  g.restore();
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function panel(g, x, y, w, h, o = {}) {
  const { r = 18, fill = C.white, line = C.ink, lw = 3, shadow = true, dark = false, title = null, tag = null, tagRed = true } = o;
  if (shadow) halftone(g, x + 16, y + 18, w, h, dark);
  g.fillStyle = fill; rr(g, x, y, w, h, r); g.fill(); g.strokeStyle = line; g.lineWidth = lw; rr(g, x, y, w, h, r); g.stroke();
  if (title) {
    g.fillStyle = line; g.fillRect(x, y + 74, w, lw);
    g.fillStyle = C.red; g.beginPath(); g.arc(x + 36, y + 38, 9, 0, 6.283); g.fill();
    g.font = F(30, 600, 'Mono'); g.fillStyle = C.ink; g.textBaseline = 'middle'; g.fillText(title, x + 60, y + 39);
    if (tag) { g.font = F(28, 600, 'Mono'); g.fillStyle = tagRed ? C.red : C.mid; g.textAlign = 'right'; g.fillText(tag, x + w - 28, y + 39); g.textAlign = 'left'; }
  }
}
function pill(g, x, y, s, o = {}) {
  const { px = 30, fill = C.white, col = C.ink, line = C.ink, mono = true } = o;
  g.font = F(px, 700, mono ? 'Mono' : 'Manrope'); const w = g.measureText(s).width + px * 1.1, h = px * 1.7;
  g.fillStyle = fill; rr(g, x, y - h / 2, w, h, mono ? 8 : h / 2); g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = 2.5; rr(g, x, y - h / 2, w, h, mono ? 8 : h / 2); g.stroke(); }
  g.fillStyle = col; g.textBaseline = 'middle'; g.fillText(s, x + px * 0.55, y + 2); return w;
}
function txt(g, s, x, y, px, o = {}) { const { wt = 600, fam = 'Manrope', col = C.ink, align = 'left', a = 1 } = o; g.save(); g.globalAlpha *= a; g.font = F(px, wt, fam); g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); g.restore(); }
function pop(g, t, t0, cx, cy, fn, o = {}) {   // pop an element in at t0 (scale + slight rotation), keep it alive with drift
  const { d = 0.28, rot = 0.04, from = 0.6 } = o; const p = clamp((t - t0) / d); if (p <= 0) return false;
  g.save(); g.translate(cx, cy); g.rotate(rot * (1 - eo(p)) * (hash(t0) > .5 ? 1 : -1)); const s = lerp(from, 1, back(p)); g.scale(s, s); g.globalAlpha *= clamp(p * 3); g.translate(-cx, -cy); fn(); g.restore(); return true;
}
function avatar(g, x, y, r, ini, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 3; g.stroke(); txt(g, ini, x, y + 2, r * 0.8, { wt: 800, align: 'center', col: col === C.ink || col === C.red ? C.white : C.ink }); }
function tick(g, x, y, s, col = C.green) { g.save(); g.strokeStyle = col; g.lineWidth = s * 0.16; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - s * .45, y); g.lineTo(x - s * .1, y + s * .35); g.lineTo(x + s * .5, y - s * .4); g.stroke(); g.restore(); }
function cross(g, x, y, s, col = C.red) { g.save(); g.strokeStyle = col; g.lineWidth = s * 0.16; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s * .4, y - s * .4); g.lineTo(x + s * .4, y + s * .4); g.moveTo(x + s * .4, y - s * .4); g.lineTo(x - s * .4, y + s * .4); g.stroke(); g.restore(); }
function cursor(g, x, y, s = 1, press = 0) { g.save(); g.translate(x, y); g.scale(s * (1 - .12 * press), s * (1 - .12 * press)); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 44); g.lineTo(11, 33); g.lineTo(20, 52); g.lineTo(28, 48); g.lineTo(19, 30); g.lineTo(34, 30); g.closePath(); g.fillStyle = C.ink; g.fill(); g.strokeStyle = C.white; g.lineWidth = 3; g.stroke(); g.restore(); }

// background with grain (cream) or dither dots (dark); slow parallax drift
function bg(g, t, kind) {
  g.fillStyle = kind === 'dark' ? C.ink : kind === 'red' ? C.red : C.cream; g.fillRect(0, 0, W, H);
  if (kind === 'dark') { g.fillStyle = 'rgba(255,255,255,.045)'; const o = (t * 8) % 24; for (let y = -24 + o; y < H; y += 24) for (let x = 12; x < W; x += 24) { g.beginPath(); g.arc(x, y, 2, 0, 6.283); g.fill(); } }
  else { const f = Math.floor(t * 12); for (let i = 0; i < 900; i++) { g.fillStyle = kind === 'red' ? 'rgba(0,0,0,.06)' : 'rgba(0,0,0,.05)'; g.fillRect(hash(i * 3.1 + f) * W, hash(i * 7.7 + f * .37) * H, 2, 2); } }
}

// persistent FMT widget (bottom-left) and step badge (bottom-right)
function widget(g, t, dark) {
  const x = 120, y = 1430, a = eo(seg(t, 0.3, 0.7)); if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * 60);
  g.fillStyle = C.red; rr(g, x, y - 34, 190, 44, 8); g.fill(); txt(g, 'findmyteam.tech', x + 14, y - 13, 20, { wt: 600, fam: 'Mono', col: C.white });
  panel(g, x, y, 300, 150, { r: 14, dark });
  txt(g, 'FMT', x + 28, y + 56, 54, { wt: 800 });
  txt(g, 'FIND MY TEAM · B.TECH', x + 28, y + 106, 20, { wt: 600, fam: 'Mono', col: C.mid });
  const n = 4 + (t > s0('v26') + 0.25 ? 1 : 0);
  for (let k = 0; k < 5; k++) { g.fillStyle = k < n ? (k === 4 ? C.red : C.ink) : 'rgba(0,0,0,.12)'; rr(g, x + 176 + k * 22, y + 40, 16, 34, 4); g.fill(); }
  g.restore();
}
const BADGES = [['v03', 'CHECK 01', 'the idea?'], ['v05', 'CHECK 03', 'the team.'], ['v09', '03:00 AM', 'backend down'], ['v12', 'FMT', 'find my team'], ['v14', 'STEP 01', 'scout'], ['v15', 'STEP 02', 'swipe right'], ['v17', 'STEP 03', 'their profile'], ['v19', 'STEP 04', 'open teams'], ['v20', 'STEP 05', 'connect'], ['v22', 'STEP 06', 'search'], ['v24', 'PRICE', '₹0 · free'], ['v25', 'TEAM', '4 + 1'], ['v27', 'WAITLIST', 'link in bio']];
function badge(g, t, dark) {
  let b = null; for (const k of BADGES) if (t >= s0(k[0])) b = k; if (!b) return;
  const t0 = s0(b[0]), p = back(seg(t, t0, t0 + 0.3)); const x = 480, y = 1470;
  g.save(); g.translate(x + 220, y + 50); g.scale(p, p); g.rotate(-0.03); g.translate(-(x + 220), -(y + 50));
  panel(g, x, y, 440, 110, { r: 14, dark, line: C.red, lw: 4 });
  g.fillStyle = C.ink; rr(g, x + 22, y + 20, 160, 42, 6); g.fill(); txt(g, b[1], x + 34, y + 42, 24, { wt: 700, fam: 'Mono', col: C.white });
  txt(g, b[2], x + 24, y + 86, 28, { wt: 700 });
  g.restore();
}

// ───────── scenes (one per line group) ─────────
const FRIENDS = [['RA', 'Rahul', '#f2c14e'], ['SN', 'Sneha', '#9ad1c9'], ['KA', 'Karthik', '#f5a08a'], ['AR', 'Aarav', '#c9c4e8']];
const SC = [];
const scene = (id, kind, fn) => SC.push({ id, kind, fn });

// 01 hook — results board: your team slides to the bottom, NOT SELECTED
scene('v01', 'cream', (g, t) => {
  const x = 100, y = 480, w = 880, h = 760, lt = t - s0('v01');
  pop(g, t, s0('v01'), x + w / 2, y + h / 2, () => {
    panel(g, x, y, w, h, { title: 'RESULTS · city_hack_36h', tag: 'final' });
    const rows = [['01', 'Null Pointers', '96'], ['02', 'Byte Riders', '91'], ['03', 'Pixel Pals', '88'], ['04', '404 Found', '84'], ['05', 'Night Owls', '80']];
    const drop = eo(seg(t, wt('v01', 5), wt('v01', 5) + 0.5));
    rows.forEach((r, i) => { const a = seg(t, s0('v01') + 0.1 + i * 0.12, s0('v01') + 0.3 + i * 0.12); if (a <= 0) return; const yy = y + 130 + i * 92;
      g.save(); g.globalAlpha = a; g.translate((1 - eo(a)) * 40, 0); txt(g, r[0], x + 40, yy, 32, { wt: 600, fam: 'Mono', col: C.mid }); txt(g, r[1], x + 120, yy, 40, { wt: 700 }); txt(g, r[2], x + w - 50, yy, 36, { wt: 700, fam: 'Mono', align: 'right' }); g.restore();
      g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x + 30, yy + 44, w - 60, 2); });
    // your team row: starts at #2, sinks to the bottom
    const yy = lerp(y + 222, y + 130 + 5 * 92 + 30, drop), a = seg(t, s0('v01') + 0.25, s0('v01') + 0.45);
    if (a > 0) { g.save(); g.globalAlpha = a; g.fillStyle = drop > .9 ? 'rgba(240,74,20,.12)' : C.cream2; rr(g, x + 20, yy - 40, w - 40, 80, 10); g.fill(); g.strokeStyle = C.red; g.lineWidth = 3; rr(g, x + 20, yy - 40, w - 40, 80, 10); g.stroke();
      txt(g, '??', x + 40, yy, 32, { wt: 600, fam: 'Mono', col: C.red }); txt(g, 'Team Friends', x + 120, yy, 40, { wt: 800 }); txt(g, drop > .9 ? 'NOT SELECTED' : '—', x + w - 50, yy, 30, { wt: 700, fam: 'Mono', col: C.red, align: 'right' }); g.restore(); }
    void lt;
  });
});
// 02 with your friends — four friend cards stack in
scene('v02', 'cream', (g, t) => {
  FRIENDS.forEach((f, i) => {
    const t0 = s0('v02') + i * 0.11, cx = 300 + (i % 2) * 480, cy = 640 + Math.floor(i / 2) * 400;
    pop(g, t, t0, cx, cy, () => { const r = (i - 1.5) * 0.04; g.save(); g.translate(cx, cy); g.rotate(r); g.translate(-cx, -cy);
      panel(g, cx - 210, cy - 160, 420, 320, { r: 18 }); avatar(g, cx - 120, cy - 60, 62, f[0], f[2]); txt(g, f[1], cx - 30, cy - 80, 46, { wt: 800 }); txt(g, 'best friend', cx - 30, cy - 30, 28, { wt: 500, col: C.mid });
      pill(g, cx - 175, cy + 90, 'FRONTEND', { px: 28 }); g.restore(); }, { rot: 0.2 });
  });
  const tt = wt('v02', 2); if (t > tt) pop(g, t, tt, 540, 1250, () => { g.save(); g.translate(540, 1250); g.rotate(-0.05); g.fillStyle = C.red; rr(g, -250, -46, 500, 92, 12); g.fill(); txt(g, 'YOUR TEAM', 0, 2, 44, { wt: 800, fam: 'Mono', col: C.white, align: 'center' }); g.restore(); });
});
// 03–05 checklist: idea ✓, problem ✓, team ✗ (shake)
scene('v03', 'cream', (g, t) => {
  const x = 100, y = 520, w = 880, h = 720;
  pop(g, t, s0('v03'), x + w / 2, y + h / 2, () => {
    const sh = t > s0('v05') && t < s0('v05') + 0.45 ? Math.sin(t * 90) * 12 * (1 - seg(t, s0('v05'), s0('v05') + 0.45)) : 0;
    g.save(); g.translate(sh, 0);
    panel(g, x, y, w, h, { title: 'why_we_lost.md', tag: 'debug' });
    const items = [['the idea', wt('v03', 3), true], ['the problem statement', wt('v04', 3), true], ['the team', wt('v05', 2), false]];
    items.forEach(([s, ta, ok], i) => { const yy = y + 190 + i * 170, a = seg(t, ta - 0.25, ta - 0.05);
      g.strokeStyle = C.ink; g.lineWidth = 3; rr(g, x + 50, yy - 44, 88, 88, 12); g.stroke();
      txt(g, s, x + 170, yy, 48, { wt: 700, a: lerp(0.3, 1, a) });
      if (t > ta) { const p = back(seg(t, ta, ta + 0.2)); g.save(); g.translate(x + 94, yy); g.scale(p, p); ok ? tick(g, 0, 0, 70) : cross(g, 0, 0, 70); g.restore();
        if (!ok) { g.save(); g.strokeStyle = C.red; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 160, yy + 6); g.lineTo(x + 160 + 330 * eo(seg(t, ta, ta + .25)), yy + 2); g.stroke(); g.restore(); } } });
    g.restore();
  });
});
// 06–08 same friends / skills / ideas — four identical columns fill row by row
scene('v06', 'cream', (g, t) => {
  const x = 90, y = 470, w = 900, h = 860;
  panel(g, x, y, w, h, { title: 'team_profile', tag: '4 members' });
  FRIENDS.forEach((f, i) => { const cx = x + 125 + i * 215; avatar(g, cx, y + 170, 56, f[0], f[2]); });
  const rows = [['v06', 'FRIEND', 'friends'], ['v07', 'REACT', 'skills'], ['v08', 'TO-DO APP', 'ideas']];
  rows.forEach(([id, val, lab], r) => { const yy = y + 330 + r * 180; txt(g, lab.toUpperCase(), x + 40, yy - 70, 24, { wt: 700, fam: 'Mono', col: C.mid });
    for (let i = 0; i < 4; i++) { const ta = s0(id) + i * 0.07; const cx = x + 125 + i * 215; pop(g, t, ta, cx, yy, () => { g.fillStyle = r === 2 ? '#fff3b0' : C.cream2; rr(g, cx - 98, yy - 42, 196, 84, 10); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 2.5; rr(g, cx - 98, yy - 42, 196, 84, 10); g.stroke(); txt(g, val, cx, yy + 2, val.length > 6 ? 24 : 28, { wt: 800, fam: 'Mono', align: 'center' }); }, { d: 0.2 }); }
    if (t > s1(id) - 0.05) { const p = eo(seg(t, s1(id) - .05, s1(id) + .2)); g.save(); g.strokeStyle = C.red; g.lineWidth = 5; rr(g, x + 20, yy - 52, (w - 40) * p, 104, 14); g.stroke(); g.restore(); txt(g, '= SAME', x + w - 30, yy - 70, 24, { wt: 700, fam: 'Mono', col: C.red, align: 'right', a: p }); } });
});
// 09 3 AM — dark: error log stream, "backend owner: nobody"
scene('v09', 'dark', (g, t) => {
  const x = 80, y = 470, w = 920, h = 880;
  pop(g, t, s0('v09'), x + w / 2, y + h / 2, () => {
    panel(g, x, y, w, h, { title: 'server.log', tag: '03:00 AM', dark: true, fill: '#191919', line: '#3a3a3a' });
    g.font = F(30, 600, 'Mono'); g.fillStyle = C.cream2; g.textBaseline = 'middle'; g.fillText('03:00:00', x + 30, y + 39); // overdraw title colour on dark
    const L = ['POST /api/submit  500', 'db: connection refused', 'POST /api/login   500', 'TypeError: undefined', 'GET  /api/teams   502', 'deploy failed (exit 1)', 'POST /api/submit  500', 'db: connection refused', 'timeout after 30000ms'];
    const n = Math.floor(clamp((t - s0('v09')) / (s1('v09') - s0('v09') - 0.6)) * L.length);
    for (let i = 0; i < Math.min(n + 1, L.length); i++) { const yy = y + 130 + i * 62; txt(g, '✕', x + 40, yy, 28, { wt: 700, fam: 'Mono', col: C.red }); txt(g, L[i], x + 80, yy, 30, { wt: 500, fam: 'Mono', col: '#d8d6cf' }); }
    const tt = wt('v09', 5); if (t > tt) pop(g, t, tt, x + w / 2, y + h - 110, () => { g.fillStyle = C.red; rr(g, x + 40, y + h - 160, w - 80, 100, 12); g.fill(); txt(g, 'backend owner:  nobody', x + w / 2, y + h - 108, 44, { wt: 800, fam: 'Mono', col: C.white, align: 'center' }); });
  });
});
// 10–11 dark: a field of students lights up; roles connect to you
scene('v10', 'dark', (g, t) => {
  const cx = 540, cy = 900, lt = t - s0('v10');
  for (let i = 0; i < 90; i++) { const x = 90 + hash(i * 3.7) * 900, y = 480 + hash(i * 9.1) * 860, a = seg(t, s0('v10') + hash(i) * 1.2, s0('v10') + hash(i) * 1.2 + .2);
    g.fillStyle = `rgba(235,234,226,${0.18 + 0.5 * a})`; g.beginPath(); g.arc(x, y, 7 + 4 * a, 0, 6.283); g.fill(); }
  const roles = [['DESIGN', 260, 640], ['ML', 820, 600], ['PITCH', 250, 1200], ['BACKEND', 800, 1220]];
  avatar(g, cx, cy, 70, 'YOU', C.cream2);
  roles.forEach(([r, x, y], i) => { const ta = s0('v11') + i * 0.25; if (t < ta) { pop(g, t, s0('v10') + 0.3 + i * 0.15, x, y, () => pill(g, x - 80, y, r, { px: 30, fill: '#1c1c1c', col: C.cream2, line: '#555' })); return; }
    const p = eo(seg(t, ta, ta + 0.3)); g.save(); g.strokeStyle = C.red; g.lineWidth = 5; g.setLineDash([14, 10]); g.lineDashOffset = -t * 60; g.beginPath(); g.moveTo(cx, cy); g.lineTo(lerp(cx, x, p), lerp(cy, y, p)); g.stroke(); g.restore();
    pill(g, x - 80, y, r, { px: 30, fill: C.red, col: C.white, line: null }); });
  void lt;
});
// 12 Meet FMT — the app window opens
scene('v12', 'cream', (g, t) => {
  const p = eio(seg(t, s0('v12'), s0('v12') + 0.35)), w = lerp(300, 880, p), h = lerp(200, 820, p), x = 540 - w / 2, y = 900 - h / 2 + 20;
  panel(g, x, y, w, h, { title: p > .8 ? 'findmyteam.tech' : null, tag: p > .8 ? 'beta' : null });
  if (p > .7) { const a = seg(t, s0('v12') + .3, s0('v12') + .5);
    txt(g, 'FMT', 540, 840, 230, { wt: 800, align: 'center', a }); g.fillStyle = C.red; g.fillRect(330, 960, 420 * eo(a), 14);
    txt(g, 'Find My Team', 540, 1060, 64, { wt: 600, align: 'center', a: seg(t, wt('v12', 2), wt('v12', 2) + .2) });
    txt(g, 'hackathon teammates · beyond your friend circle', 540, 1150, 28, { wt: 500, fam: 'Mono', col: C.mid, align: 'center', a: seg(t, wt('v12', 3), wt('v12', 3) + .3) }); }
});
// 13 like Tinder… but for hackathons — stacked cards + heart → trophy
scene('v13', 'cream', (g, t) => {
  for (let k = 3; k >= 0; k--) { const cx = 540 + k * 18, cy = 900 + k * 22; pop(g, t, s0('v13') + (3 - k) * 0.08, cx, cy, () => { g.save(); g.translate(cx, cy); g.rotate((k - 1.5) * 0.05); panel(g, -300, -400, 600, 800, { r: 30, fill: k ? C.cream2 : C.white }); g.restore(); }); }
  const sw = seg(t, wt('v13', 4), wt('v13', 4) + 0.25);
  g.save(); g.translate(540, 860);
  if (sw < 1) { g.save(); g.scale(1 - sw, 1 - sw); g.fillStyle = C.red; g.beginPath(); g.moveTo(0, 90); g.bezierCurveTo(-200, -40, -110, -190, 0, -90); g.bezierCurveTo(110, -190, 200, -40, 0, 90); g.fill(); g.restore(); }
  if (sw > 0) { g.save(); const s = back(sw); g.scale(s, s); g.fillStyle = C.ink; rr(g, -150, -150, 300, 240, 20); g.fill(); g.fillStyle = C.red; rr(g, -60, 90, 120, 50, 6); g.fill(); rr(g, -120, 140, 240, 30, 6); g.fill(); txt(g, '</>', 0, -30, 110, { wt: 800, fam: 'Mono', col: C.white, align: 'center' }); g.restore(); }
  g.restore();
  if (sw > 0) txt(g, 'MATCH · BUILD · WIN', 540, 1160, 38, { wt: 700, fam: 'Mono', col: C.red, align: 'center', a: sw });
});
// 14–16 the phone deck: cards in, swipe right (CONNECT), swipe left (SKIP)
const PEOPLE = [['PS', 'Priya S.', 'B.Tech · CSE · Yr 3', 'BACKEND', ['Node.js', 'Postgres', 'Go'], 'the backend you lack', '#c9c4e8'], ['MJ', 'Meera J.', 'B.Tech · ECE · Yr 2', 'DESIGN', ['Figma', 'UI/UX', 'Motion'], 'you have no designer', '#f5a08a'], ['DK', 'Dev K.', 'B.Tech · IT · Yr 3', 'ML', ['Python', 'PyTorch', 'Data'], 'ML: missing in your team', '#f2c14e']];
function profile(g, cx, cy, P, o = {}) {
  const { rot = 0, s = 1, stamp = 0, kind = 'c', why = 0, gh = 0 } = o; const w = 620, h = 900;
  g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(s, s); g.translate(-w / 2, -h / 2);
  panel(g, 0, 0, w, h, { r: 30 });
  g.fillStyle = P[6]; rr(g, 24, 24, w - 48, 300, 20); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 3; rr(g, 24, 24, w - 48, 300, 20); g.stroke();
  avatar(g, w / 2, 174, 100, P[0], C.white);
  txt(g, P[1], 40, 380, 58, { wt: 800 }); txt(g, P[2] + ' · other college', 40, 430, 26, { wt: 500, fam: 'Mono', col: C.mid });
  pill(g, 40, 500, P[3], { px: 30, fill: C.red, col: C.white, line: null });
  let x = 40; P[4].forEach(s => { x += pill(g, x, 580, s, { px: 28, mono: false }) + 12; });
  // GitHub grid
  for (let i = 0; i < 22; i++) for (let j = 0; j < 5; j++) { const lv = hash(i * 7.1 + j * 13.3 + P[0].charCodeAt(0)), on = gh ? seg(gh, (i + j) * .015, (i + j) * .015 + .1) : 1;
    g.fillStyle = lv > .35 ? `rgba(240,74,20,${(lv > .8 ? 1 : lv > .6 ? .65 : .3) * on})` : 'rgba(0,0,0,.08)'; rr(g, 40 + i * 25, 640 + j * 25, 20, 20, 4); g.fill(); }
  txt(g, 'github ✓ verified', 40, 790, 24, { wt: 600, fam: 'Mono', col: C.mid });
  g.fillStyle = why ? 'rgba(240,74,20,.12)' : C.cream2; rr(g, 24, 820, w - 48, 60, 12); g.fill(); g.strokeStyle = why ? C.red : C.ink; g.lineWidth = why ? 4 : 2; rr(g, 24, 820, w - 48, 60, 12); g.stroke();
  txt(g, 'why you match → ' + P[5], 44, 851, 24, { wt: 700, fam: 'Mono', col: why ? C.red : C.ink });
  if (stamp > 0) { g.save(); g.translate(kind === 'c' ? 180 : w - 180, 120); g.rotate(kind === 'c' ? -0.25 : 0.25); const k = lerp(1.8, 1, eo(stamp)); g.scale(k, k); g.globalAlpha = clamp(stamp * 3);
    g.strokeStyle = kind === 'c' ? C.red : C.mid; g.lineWidth = 9; rr(g, -150, -54, 300, 108, 14); g.stroke(); txt(g, kind === 'c' ? 'CONNECT' : 'SKIP', 0, 4, 60, { wt: 800, fam: 'Mono', col: kind === 'c' ? C.red : C.mid, align: 'center' }); g.restore(); }
  g.restore();
}
scene('v14', 'cream', (g, t) => {
  const n = 3; for (let k = n - 1; k >= 0; k--) { const t0 = s0('v14') + (n - 1 - k) * 0.22, a = eo(seg(t, t0, t0 + 0.3)); if (a <= 0) continue;
    profile(g, lerp(k % 2 ? -400 : 1480, 540 + k * 14, a), 900 + k * 18, PEOPLE[k], { rot: lerp(k % 2 ? -.4 : .4, (k - 1) * 0.035, a), s: 1 - k * 0.03 }); }
});
scene('v15', 'cream', (g, t) => {
  const t0 = wt('v15', 1), d = eo(seg(t, t0 - .15, t0 + .2)), f = Math.pow(seg(t, t0 + .3, t0 + .6), 2);
  profile(g, 540, 918, PEOPLE[2], { s: 0.97 }); profile(g, 554, 914, PEOPLE[1], { s: lerp(.97, 1, f) });
  const gr = g.createLinearGradient(W - 300, 0, W, 0); gr.addColorStop(0, 'rgba(240,74,20,0)'); gr.addColorStop(1, `rgba(240,74,20,${.35 * d * (1 - f)})`); g.fillStyle = gr; g.fillRect(W - 300, 0, 300, H);
  profile(g, 540 + d * 180 + f * 1200, 900 + f * 120, PEOPLE[0], { rot: d * .12 + f * .4, stamp: seg(t, t0, t0 + .15), kind: 'c' });
  cursor(g, 640 + d * 220 + f * 600, 1150, 1.6, d > .05 && d < .95 ? 1 : 0);
});
scene('v16', 'cream', (g, t) => {
  const t0 = wt('v16', 2), d = eo(seg(t, t0 - .15, t0 + .2)), f = Math.pow(seg(t, t0 + .25, t0 + .55), 2);
  profile(g, 540, 918, PEOPLE[2], { s: lerp(.97, 1, f) });
  profile(g, 540 - d * 180 - f * 1200, 900 + f * 120, PEOPLE[1], { rot: -d * .12 - f * .4, stamp: seg(t, t0, t0 + .15), kind: 's' });
  const tn = wt('v16', 4); if (t > tn) pop(g, t, tn, 540, 1320, () => { g.fillStyle = C.ink; rr(g, 160, 1270, 760, 100, 50); g.fill(); txt(g, 'they never find out', 540, 1322, 36, { wt: 700, fam: 'Mono', col: C.white, align: 'center' }); });
});
// 17–18 profile detail: skills → role → GitHub → why you match (camera pans down the card)
scene('v17', 'cream', (g, t) => {
  profile(g, 540, 880, PEOPLE[0], { gh: t > wt('v17', 9) ? t - wt('v17', 9) : 0, why: t > wt('v18', 1) ? 1 : 0 });
  const ring = (ta, x, y, w, h) => { if (t < ta) return; const a = eo(seg(t, ta, ta + .2)); g.save(); g.strokeStyle = C.red; g.lineWidth = 5; g.globalAlpha = a; rr(g, x - 12, y - 12, w + 24, h + 24, 14); g.stroke(); g.restore(); };
  ring(wt('v17', 4), 270, 1010 - 30, 430, 60); ring(wt('v17', 6), 270, 930 - 28, 180, 56); ring(wt('v17', 9), 270, 1070, 560, 150);
  if (t > wt('v18', 1)) ring(wt('v18', 1), 254, 1250, 572, 60);
});
// 19 dark: open teams wall — NEEDS pills flash
scene('v19', 'dark', (g, t) => {
  const TEAMS = [['Team Nova', 'DESIGNER', '3/5'], ['Byte Riders', 'ML', '2/4'], ['404 Found', 'BACKEND', '3/4'], ['Night Owls', 'FRONTEND', '2/5'], ['Pixel Pals', 'PITCH', '4/5'], ['Null Ptrs', 'BACKEND', '1/4']];
  TEAMS.forEach(([n, need, c], i) => { const x = 90 + (i % 2) * 460, y = 470 + Math.floor(i / 2) * 300, t0 = s0('v19') + i * 0.1;
    pop(g, t, t0, x + 210, y + 125, () => { panel(g, x, y, 420, 250, { r: 16, dark: true }); txt(g, n, x + 28, y + 60, 42, { wt: 800 }); txt(g, c + ' members', x + 28, y + 108, 24, { wt: 500, fam: 'Mono', col: C.mid });
      const on = Math.floor((t - t0) * 4 + i) % 2 === 0; txt(g, 'NEEDS', x + 28, y + 180, 22, { wt: 700, fam: 'Mono', col: C.mid }); pill(g, x + 120, y + 180, need, { px: 26, fill: on ? C.red : C.white, col: on ? C.white : C.ink, line: on ? null : C.ink }); }, { rot: .15 }); });
  const tt = wt('v19', 10); if (t > tt) pop(g, t, tt, 540, 1390 - 40, () => { g.fillStyle = C.red; rr(g, 200, 1310, 680, 80, 10); g.fill(); txt(g, '● LIVE · looking right now', 540, 1351, 32, { wt: 700, fam: 'Mono', col: C.white, align: 'center' }); });
});
// 20–21 accepted → chat
scene('v20', 'cream', (g, t) => {
  const ta = s0('v20') + 0.1;
  pop(g, t, ta, 540, 560, () => { panel(g, 110, 470, 860, 170, { r: 20 }); avatar(g, 200, 555, 50, 'PS', '#c9c4e8'); txt(g, 'Priya accepted your request', 280, 530, 36, { wt: 800 }); txt(g, 'you are now connected', 280, 580, 26, { wt: 500, fam: 'Mono', col: C.mid });
    if (t > wt('v20', 4)) { const p = back(seg(t, wt('v20', 4), wt('v20', 4) + .2)); g.save(); g.translate(900, 555); g.scale(p, p); tick(g, 0, 0, 60); g.restore(); } });
  if (t >= s0('v21') - 0.1) {
    const x = 110, y = 690, w = 860, h = 660; pop(g, t, s0('v21') - 0.1, x + w / 2, y + h / 2, () => {
      panel(g, x, y, w, h, { title: 'chat · Priya S.', tag: '● online', tagRed: false });
      const MS = [[s0('v21'), 'saw you need a backend dev', 0], [wt('v21', 2), 'yes! city hack this weekend?', 1], [wt('v21', 5), 'typing…', 0], [wt('v21', 7) + .1, "i'm in. let's build", 0]];
      let yy = y + 140; MS.forEach(([ta2, s, mine], k) => { if (t < ta2) return; if (s === 'typing…' && t > MS[3][0]) return;
        pop(g, t, ta2, mine ? x + w - 250 : x + 250, yy, () => { g.font = F(32, 600, 'Manrope'); const bw = g.measureText(s).width + 56; const bx = mine ? x + w - 40 - bw : x + 40;
          g.fillStyle = mine ? C.red : C.cream2; rr(g, bx, yy - 40, bw, 80, 26); g.fill(); if (!mine) { g.strokeStyle = C.ink; g.lineWidth = 2; rr(g, bx, yy - 40, bw, 80, 26); g.stroke(); }
          txt(g, s, bx + 28, yy + 2, 32, { wt: 600, col: mine ? C.white : C.ink }); }, { d: .2 });
        yy += 120; void k; });
      if (t > wt('v21', 4)) txt(g, 'seen', x + w - 44, y + 320, 22, { wt: 600, fam: 'Mono', col: C.mid, align: 'right' });
    });
  }
});
// 22 search
scene('v22', 'cream', (g, t) => {
  const q = 'backend', n = Math.floor(clamp((t - s0('v22') - .1) / .5) * q.length);
  pop(g, t, s0('v22'), 540, 540, () => { panel(g, 90, 480, 900, 120, { r: 60 }); g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.arc(165, 535, 22, 0, 6.283); g.moveTo(181, 551); g.lineTo(200, 570); g.stroke();
    txt(g, n ? q.slice(0, n) : 'search people, teams, skills', 230, 540, 40, { wt: 600, fam: 'Mono', col: n ? C.ink : C.mid }); if (Math.floor(t * 3) % 2) { g.fillStyle = C.red; g.fillRect(234 + (n ? g.measureText(q.slice(0, n)).width : 0) + 6, 515, 4, 50); }
    txt(g, '⌘K', 950, 540, 26, { wt: 700, fam: 'Mono', col: C.mid, align: 'right' }); });
  const R = [['PS', 'Priya S.', 'backend · node · postgres', '#c9c4e8'], ['AM', 'Arjun M.', 'backend · go · docker', '#9ad1c9'], ['NT', 'Nikhil T.', 'backend · django', '#f2c14e'], ['TN', 'Team Nova', 'team · needs backend', C.ink]];
  R.forEach(([i0, a, b, col], i) => { const ta = wt('v22', 3 + i) || s0('v22') + .6 + i * .15;
    pop(g, t, ta, 540, 720 + i * 170, () => { panel(g, 90, 650 + i * 170, 900, 140, { r: 18 }); avatar(g, 170, 720 + i * 170, 44, i0, col); txt(g, a, 240, 700 + i * 170, 40, { wt: 800 }); txt(g, b, 240, 745 + i * 170, 26, { wt: 500, fam: 'Mono', col: C.mid }); }, { d: .22 }); });
});
// 23 built for B.Tech students · real GitHub
scene('v23', 'cream', (g, t) => {
  pop(g, t, s0('v23'), 540, 760, () => { g.save(); g.translate(540, 760); g.rotate(-0.06); g.strokeStyle = C.red; g.lineWidth = 12; rr(g, -400, -110, 800, 220, 20); g.stroke(); txt(g, 'FOR B.TECH', 0, -28, 96, { wt: 800, col: C.red, align: 'center' }); txt(g, 'STUDENTS', 0, 64, 70, { wt: 800, col: C.red, align: 'center' }); g.restore(); }, { from: 2, d: .2 });
  const ta = wt('v23', 4); pop(g, t, ta, 540, 1110, () => { panel(g, 140, 1030, 800, 160, { r: 20 }); for (let i = 0; i < 18; i++) for (let j = 0; j < 4; j++) { const lv = hash(i * 3 + j * 11); g.fillStyle = lv > .4 ? `rgba(240,74,20,${lv})` : 'rgba(0,0,0,.08)'; rr(g, 170 + i * 24, 1055 + j * 26, 19, 19, 4); g.fill(); }
    txt(g, 'real GitHub', 640, 1090, 40, { wt: 800 }); txt(g, '✓ linked', 640, 1140, 28, { wt: 600, fam: 'Mono', col: C.green }); });
});
// 24 ₹0 — full red
scene('v24', 'red', (g, t) => {
  pop(g, t, s0('v24'), 540, 900, () => { txt(g, '₹0', 540, 900, 420, { wt: 800, col: C.white, align: 'center' }); }, { from: 2.2, d: .22 });
  txt(g, 'FREE · FOR EVERY B.TECH STUDENT', 540, 1180, 34, { wt: 700, fam: 'Mono', col: C.ink, align: 'center', a: seg(t, s0('v24') + .25, s0('v24') + .45) });
});
// 25–26 your team again: four friends ✓, + Priya (backend) slides in as the 5th
scene('v25', 'cream', (g, t) => {
  const x = 90, y = 470, w = 900, h = 900;
  pop(g, t, s0('v25'), x + w / 2, y + h / 2, () => {
    panel(g, x, y, w, h, { title: 'team_profile', tag: t > s0('v26') + .3 ? '5 members' : '4 members' });
    FRIENDS.forEach((f, i) => { const yy = y + 150 + i * 135; avatar(g, x + 90, yy, 46, f[0], f[2]); txt(g, f[1], x + 160, yy - 14, 40, { wt: 800 }); txt(g, 'friend · frontend', x + 160, yy + 26, 24, { wt: 500, fam: 'Mono', col: C.mid });
      if (t > s0('v25') + .2 + i * .08) { const p = back(seg(t, s0('v25') + .2 + i * .08, s0('v25') + .4 + i * .08)); g.save(); g.translate(x + w - 80, yy); g.scale(p, p); tick(g, 0, 0, 50); g.restore(); } });
    const ta = s0('v26') + .2, p = eo(seg(t, ta, ta + .35)); const yy = y + 150 + 4 * 135;
    if (p > 0) { g.save(); g.translate((1 - p) * 900, 0); g.fillStyle = 'rgba(240,74,20,.1)'; rr(g, x + 24, yy - 58, w - 48, 116, 14); g.fill(); g.strokeStyle = C.red; g.lineWidth = 4; rr(g, x + 24, yy - 58, w - 48, 116, 14); g.stroke();
      avatar(g, x + 90, yy, 46, 'PS', '#c9c4e8'); txt(g, 'Priya S.', x + 160, yy - 14, 40, { wt: 800 }); txt(g, 'other college · BACKEND', x + 160, yy + 26, 24, { wt: 700, fam: 'Mono', col: C.red }); g.restore();
      if (p >= 1) txt(g, '+1', x + w - 80, yy, 54, { wt: 800, col: C.red, align: 'center' }); }
  });
});
// 27 join the waitlist — red
scene('v27', 'red', (g, t) => {
  pop(g, t, s0('v27'), 540, 860, () => { g.save(); g.translate(540, 860); g.rotate(-0.04); halftone(g, -400, -100, 820, 220, false); g.fillStyle = C.ink; rr(g, -420, -120, 840, 220, 24); g.fill(); txt(g, 'JOIN THE WAITLIST', 0, -10, 76, { wt: 800, col: C.white, align: 'center' }); g.restore();
    const p = seg(t, s0('v27') + .3, s0('v27') + .8); if (p > 0) cursor(g, lerp(900, 640, eo(p)), lerp(1100, 880, eo(p)), 1.8, p > .95 ? 1 : 0); });
  const ta = wt('v27', 3); pop(g, t, ta, 540, 1130, () => { txt(g, 'link in bio  ·  findmyteam.tech', 540, 1130, 44, { wt: 700, fam: 'Mono', col: C.ink, align: 'center' }); });
});

// ───────── events (sound) ─────────
export function events() {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  SC.forEach((s, i) => i && ev(s0(s.id) - 0.04, 'whoosh'));
  for (const id of ORDER) (WORDS[id] || []).forEach(([, tt], k) => { if (k % 2 === 0) ev(s0(id) + tt, 'tick'); });
  ev(wt('v01', 5), 'drop'); ['v03', 'v04'].forEach(id => ev(wt(id, 3), 'ding')); ev(wt('v05', 2), 'buzz');
  ['v06', 'v07', 'v08'].forEach(id => ev(s1(id) - .05, 'lock')); ev(s0('v09'), 'alarm'); ev(wt('v09', 5), 'buzz');
  ev(s0('v12'), 'riser_end'); ev(s0('v12') - 1.2, 'riser'); ev(wt('v13', 4), 'pop');
  ev(wt('v15', 1), 'stamp'); ev(wt('v15', 1) + .3, 'swoosh'); ev(wt('v16', 2), 'stamp2'); ev(wt('v16', 2) + .25, 'swoosh');
  ev(wt('v20', 4), 'ding'); ev(s0('v21'), 'msg'); ev(wt('v21', 2), 'msg'); ev(wt('v21', 7) + .1, 'msg'); ev(s0('v22') + .1, 'type');
  ev(s0('v23'), 'stamp'); ev(s0('v24'), 'impact'); ev(s0('v26') + .2, 'swoosh'); ev(s0('v26') + .55, 'ding'); ev(s0('v27'), 'impact'); ev(s0('v27') + .78, 'click');
  ORDER.forEach(id => ev(s0(id), 'vo', { id }));
  return E.sort((a, b) => a.t - b.t);
}

// ───────── render ─────────
export function render(g, t) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  let k = 0; for (let i = 0; i < SC.length; i++) if (t >= s0(SC[i].id) - 0.04) k = i;
  const S = SC[k], dark = S.kind === 'dark';
  // slow camera drift + cut punch
  const lt = t - (s0(S.id) - 0.04), punch = k ? 1 + 0.05 * (1 - eo(lt / 0.16)) : 1, drift = 1 + 0.012 * Math.sin(t * 0.9);
  bg(g, t, S.kind);
  header(g, t, dark || S.kind === 'red');
  g.save(); g.translate(540, 900); g.scale(punch * drift, punch * drift); g.rotate(0.004 * Math.sin(t * 0.7)); g.translate(-540, -900);
  S.fn(g, t);
  g.restore();
  caption(g, t, S.kind);
  if (S.kind !== 'red') { widget(g, t, dark); badge(g, t, dark); }
}
