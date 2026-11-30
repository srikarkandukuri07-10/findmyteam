// film.js — FMT reel (motion graphics, reference design system: cream / ink / signal red, mono headers, word-by-word captions, outlined UI cards with halftone shadows)
const W = 1080, H = 1920;
export const C = { cream: '#ebeae2', cream2: '#f4f3ee', ink: '#121212', ink2: '#1c1c1c', red: '#f04a14', redSoft: '#f7a284', grey: '#b9b8b0', mid: '#7d7c76', white: '#fbfaf6', green: '#1f9d55' };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a)), eo = x => 1 - Math.pow(1 - clamp(x), 3), eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x, s = 1.8) => { x = clamp(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const F = (px, wt = 600, fam = 'Manrope') => `${wt} ${px}px ${fam}`;

// ───────── timeline ─────────
const ORDER = Array.from({ length: 13 }, (_, i) => 'v' + String(i + 1).padStart(2, '0'));
const GAP = { v01: 0.15, v05: 0.18, v06: 0.1, v07: 0.12, v09: 0.12, v12: 0.15 };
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
  v01: ['Never register for a hackathon… without the right *teammates.*'], v02: ["Here's why you keep *losing:*"], v03: ['you always pick your team from your *friend circle.*'],
  v04: ["Friends are great… but if they don't have the *skills,* or the *fire,*"], v05: ['your team *loses.*'], v06: ['You need people who think *differently,* with real skills.'],
  v07: ["That's where *FindMyTeam* comes in."], v08: ['FindMyTeam brings B.Tech students from *different colleges* into one place.'],
  v09: ['Find *teammates,* fill the *empty spots* in your hackathon team, and grow your *network.*'], v10: ['It works just like *Tinder.*'],
  v11: ['Swipe *right* to send a team-up request.'], v12: ["Swipe *left,* and it's simply skipped."], v13: ['FindMyTeam is *live,* and it\'s free. Link in bio.'],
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
const CH = [['v01', '01', 'the problem', 'your squad'], ['v07', '02', 'the fix', 'find my team']];
function chapter(t) { let c = CH[0]; for (const k of CH) if (t >= s0(k[0])) c = k; return c; }
function header(g, t, dark) {
  const c = chapter(t), i = CH.indexOf(c) + 1;
  g.font = F(30, 500, 'Mono'); g.fillStyle = dark ? '#8d8c86' : '#6d6c66'; g.textBaseline = 'middle';
  const s = `// ${c[1]} — ${c[2]} · ${c[3]}`, ch = seg(t, s0(c[0]), s0(c[0]) + 0.35), n = Math.floor(s.length * (i === 1 ? 1 : ch));
  g.fillText(s.slice(0, n), 120, 140);
  const r = 'FMT ', w = g.measureText(r).width; g.fillText(r, W - 120 - w - g.measureText(`${i}/2`).width, 140);
  g.fillStyle = C.red; g.fillText(`${i}/2`, W - 120 - g.measureText(`${i}/2`).width, 140);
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
  const n = t > s0('v09') ? 5 : 4;
  for (let k = 0; k < 5; k++) { g.fillStyle = k < n ? (k === 4 ? C.red : C.ink) : 'rgba(0,0,0,.12)'; rr(g, x + 176 + k * 22, y + 40, 16, 34, 4); g.fill(); }
  g.restore();
}
const BADGES = [['v01', 'STOP', 'check your team'], ['v02', 'RESULT', 'lost · lost · lost'], ['v06', 'NEED', 'new people'], ['v08', 'FMT', 'all colleges'], ['v10', 'HOW', 'like tinder'], ['v11', 'SWIPE →', 'team-up request'], ['v12', 'SWIPE ←', 'skipped']];
function badge(g, t, dark) {
  let b = null; for (const k of BADGES) if (t >= s0(k[0])) b = k; if (!b) return;
  const t0 = s0(b[0]), p = back(seg(t, t0, t0 + 0.3)); const x = 480, y = 1470;
  g.save(); g.translate(x + 220, y + 50); g.scale(p, p); g.rotate(-0.03); g.translate(-(x + 220), -(y + 50));
  panel(g, x, y, 440, 110, { r: 14, dark, line: C.red, lw: 4 });
  g.fillStyle = C.ink; rr(g, x + 22, y + 20, 160, 42, 6); g.fill(); txt(g, b[1], x + 34, y + 42, 24, { wt: 700, fam: 'Mono', col: C.white });
  txt(g, b[2], x + 24, y + 86, 28, { wt: 700 });
  g.restore();
}

