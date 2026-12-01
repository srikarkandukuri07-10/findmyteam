// hook3d.js — the 3D hook (ZackDFilms-like: smooth CGI people, dramatic camera, X-ray/cut-away views)
import * as THREE from 'three';

const W = 1080, H = 1920;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a)), eo = x => 1 - Math.pow(1 - clamp(x), 3), eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false });
R.setSize(W, H, false); R.setPixelRatio(1); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.1;
export const canvas3d = R.domElement;

// ───────── materials ─────────
const M = {
  skin: new THREE.MeshStandardMaterial({ color: 0xc89272, roughness: .55, metalness: 0 }),
  hood: new THREE.MeshStandardMaterial({ color: 0x2d3340, roughness: .85 }),
  jeans: new THREE.MeshStandardMaterial({ color: 0x34507a, roughness: .9 }),
  shoe: new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: .6 }),
  hair: new THREE.MeshStandardMaterial({ color: 0x1a1210, roughness: .8 }),
  eye: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: .2 }),
  xray: new THREE.MeshBasicMaterial({ color: 0x5fc8ff, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false }),
  bone: new THREE.MeshBasicMaterial({ color: 0xe8f6ff }),
};
const HOODS = [0x2d3340, 0x7a2e2e, 0x2f5d50, 0x5a4a7a];

// ───────── a smooth CGI person, posable ─────────
function cap(r, l, mat) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 8, 16), mat); m.castShadow = true; return m; }
export function person(o = {}) {
  const hood = o.hood ? new THREE.MeshStandardMaterial({ color: o.hood, roughness: .85 }) : M.hood;
  const g = new THREE.Group(), P = {}, bones = new THREE.Group(), skins = [];
  const add = (parent, mesh, mat) => { parent.add(mesh); skins.push([mesh, mat]); return mesh; };
  // hips + legs
  const hips = new THREE.Group(); hips.position.y = .95; g.add(hips); P.hips = hips;
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * .1, 0, 0); hips.add(hip);
    const up = add(hip, cap(.075, .32, M.jeans), M.jeans); up.position.y = -.22;
    const knee = new THREE.Group(); knee.position.y = -.45; hip.add(knee);
    const lo = add(knee, cap(.065, .32, M.jeans), M.jeans); lo.position.y = -.22;
    const shoe = add(knee, new THREE.Mesh(new THREE.BoxGeometry(.11, .07, .24), M.shoe), M.shoe); shoe.position.set(0, -.46, .05);
    P[s < 0 ? 'hipL' : 'hipR'] = hip; P[s < 0 ? 'kneeL' : 'kneeR'] = knee;
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .42), M.bone); b1.position.y = -.22; const bh = new THREE.Group(); bh.add(b1); hip.add(bh);
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .42), M.bone); b2.position.y = -.22; knee.add(b2); bones.add(); b1.userData.bone = b2.userData.bone = true;
  }
  // torso
  const chest = new THREE.Group(); hips.add(chest); P.chest = chest;
  const torso = add(chest, cap(.17, .34, hood), hood); torso.position.y = .27; torso.scale.set(1, 1, .72);
  const neck = add(chest, cap(.05, .06, M.skin), M.skin); neck.position.y = .56;
  const head = new THREE.Group(); head.position.y = .7; chest.add(head); P.head = head;
  const skull = add(head, new THREE.Mesh(new THREE.SphereGeometry(.12, 32, 24), M.skin), M.skin); skull.scale.set(.92, 1.05, 1);
  const hair = add(head, new THREE.Mesh(new THREE.SphereGeometry(.125, 32, 16, 0, Math.PI * 2, 0, Math.PI * .5), M.hair), M.hair); hair.position.y = .02; hair.rotation.x = -.25;
  for (const s of [-1, 1]) { const e = add(head, new THREE.Mesh(new THREE.SphereGeometry(.014, 12, 8), M.eye), M.eye); e.position.set(s * .04, .01, .108); }
  const nose = add(head, new THREE.Mesh(new THREE.SphereGeometry(.018, 12, 8), M.skin), M.skin); nose.position.set(0, -.02, .12);
  // arms
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * .2, .45, 0); chest.add(sh);
    const delt = add(sh, new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), hood), hood); delt.position.y = -.02;
    const up = add(sh, cap(.058, .22, hood), hood); up.position.y = -.15;
    const el = new THREE.Group(); el.position.y = -.31; sh.add(el);
    const lo = add(el, cap(.05, .2, hood), hood); lo.position.y = -.13;
    const hand = add(el, new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 12), M.skin), M.skin); hand.position.y = -.29;
    P[s < 0 ? 'shL' : 'shR'] = sh; P[s < 0 ? 'elL' : 'elR'] = el;
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .3), M.bone); b1.position.y = -.15; sh.add(b1);
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .27), M.bone); b2.position.y = -.14; el.add(b2);
  }
  // skeleton inside the torso + head (hidden unless X-ray)
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .55), M.bone); spine.position.y = .28; chest.add(spine);
  for (let i = 0; i < 6; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(.13 - i * .005, .008, 6, 24, Math.PI * 1.6), M.bone); rib.position.set(0, .42 - i * .045, .0); rib.rotation.set(Math.PI / 2, 0, Math.PI * .7); rib.scale.set(1, .7, 1); chest.add(rib); }
  const sk = new THREE.Mesh(new THREE.SphereGeometry(.1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xe8f6ff, wireframe: true })); head.add(sk);
  const pelvis = new THREE.Mesh(new THREE.TorusGeometry(.09, .015, 6, 20), M.bone); pelvis.rotation.x = Math.PI / 2; hips.add(pelvis);
  const heart = new THREE.Mesh(new THREE.SphereGeometry(.055, 16, 12), new THREE.MeshBasicMaterial({ color: 0xff3b30 })); heart.position.set(.05, .33, .06); chest.add(heart); P.heart = heart;
  const skeleton = [spine, sk, pelvis, heart, ...chest.children.filter(c => c.geometry && c.geometry.type === 'TorusGeometry')];
  g.traverse(o2 => { if (o2.material === M.bone) skeleton.push(o2); });
  skeleton.forEach(s2 => s2.visible = false);
  g.userData = { P, skins, skeleton, setXray(on) { skins.forEach(([m, mat]) => m.material = on ? M.xray : mat); skeleton.forEach(s2 => s2.visible = on); } };
  return g;
}
// pose helper: angles in radians
export function pose(p, o = {}) {
  const P = p.userData.P, z = (k, v) => v ?? 0;
  P.shL.rotation.set(z(0, o.shLx), 0, -(z(0, o.shLz) + .12)); P.shR.rotation.set(z(0, o.shRx), 0, z(0, o.shRz) + .12);
  P.elL.rotation.x = -(o.elL ?? .15); P.elR.rotation.x = -(o.elR ?? .15);
  P.hipL.rotation.x = -(o.hipL ?? 0); P.hipR.rotation.x = -(o.hipR ?? 0); P.kneeL.rotation.x = o.kneeL ?? 0; P.kneeR.rotation.x = o.kneeR ?? 0;
  P.chest.rotation.x = o.chest ?? 0; P.head.rotation.x = o.head ?? 0; P.head.rotation.y = o.headY ?? 0;
  P.hips.position.y = .95 - (o.drop ?? 0);
}

// ───────── lightning bolt ─────────
function boltPoints(seed, top, bottom) {
  const r = rng(seed), pts = [], n = 22;
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push(new THREE.Vector3(lerp(top.x, bottom.x, u) + (i && i < n ? (r() - .5) * .9 * (1 - u * .6) : 0), lerp(top.y, bottom.y, u), lerp(top.z, bottom.z, u) + (i && i < n ? (r() - .5) * .5 : 0))); }
  return pts;
}
function boltMesh(seed, top, bottom, rad) {
  const g = new THREE.Group(), main = boltPoints(seed, top, bottom);
  const mk = (pts, r) => { const c = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0); const core = new THREE.Mesh(new THREE.TubeGeometry(c, 120, r, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    const glow = new THREE.Mesh(new THREE.TubeGeometry(c, 120, r * 5, 8), new THREE.MeshBasicMaterial({ color: 0x8fc8ff, transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false })); g.add(core, glow); };
  mk(main, rad);
  const r = rng(seed + 9); for (let b = 0; b < 4; b++) { const k = 3 + Math.floor(r() * 12), s = main[k]; const e = s.clone().add(new THREE.Vector3((r() - .5) * 3, -1.5 - r() * 2, (r() - .5) * 1.5)); mk(boltPoints(seed + b * 31, s, e), rad * .5); }
  return g;
}

// ───────── Lichtenberg figure (the "tree" scar) as a growing canvas texture ─────────
const LC = document.createElement('canvas'); LC.width = LC.height = 1024; const lg = LC.getContext('2d');
const branches = []; (function grow(x, y, a, len, w, d, seed) { if (d > 9 || len < 6) return; const r = rng(seed); const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; branches.push([x, y, x2, y2, w, d]);
  const n = d < 2 ? 3 : 2; for (let i = 0; i < n; i++) grow(x2, y2, a + (r() - .5) * 1.3, len * (.72 + r() * .15), w * .72, d + 1, seed * 7 + i * 13 + 1); })(512, 900, -Math.PI / 2, 120, 11, 0, 3);
const LTEX = new THREE.CanvasTexture(LC); LTEX.colorSpace = THREE.SRGBColorSpace; LTEX.wrapS = THREE.RepeatWrapping; LTEX.offset.x = .5; LTEX.repeat.x = 1.4; let lastP = -1;
function drawLich(p) {
  const q = Math.round(p * 60) / 60; if (q === lastP) return; lastP = q;
  lg.fillStyle = '#c89272'; lg.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2500; i++) { lg.fillStyle = `rgba(${hash(i) > .5 ? 120 : 220},${hash(i) > .5 ? 70 : 160},60,.06)`; lg.fillRect(hash(i * 3.1) * 1024, hash(i * 7.3) * 1024, 3, 3); }
  lg.lineCap = 'round';
  for (const [x, y, x2, y2, w, d] of branches) { const a = clamp(p * 10 - d); if (a <= 0) continue;
    lg.strokeStyle = `rgba(214,70,80,${.35 + .4 * a})`; lg.lineWidth = w * 1.9; lg.beginPath(); lg.moveTo(x, y); lg.lineTo(lerp(x, x2, a), lerp(y, y2, a)); lg.stroke();
    lg.strokeStyle = `rgba(165,30,50,${.85 * a})`; lg.lineWidth = w * .75; lg.beginPath(); lg.moveTo(x, y); lg.lineTo(lerp(x, x2, a), lerp(y, y2, a)); lg.stroke(); }
  LTEX.needsUpdate = true;
}

// ───────── scenes ─────────
const cam = new THREE.PerspectiveCamera(35, W / H, .05, 200);
// 1. storm field
const storm = new THREE.Scene(); storm.background = new THREE.Color(0x1b2230); storm.fog = new THREE.Fog(0x1b2230, 12, 60);
const sHemi = new THREE.HemisphereLight(0x6f86a8, 0x1a1f14, .9); storm.add(sHemi);
const sDir = new THREE.DirectionalLight(0xbfd2ff, 1.1); sDir.position.set(-3, 8, 4); storm.add(sDir);
const flashL = new THREE.PointLight(0xdfeeff, 0, 40); flashL.position.set(0, 7, 1); storm.add(flashL);
const ground = new THREE.Mesh(new THREE.CircleGeometry(80, 48), new THREE.MeshStandardMaterial({ color: 0x2a3326, roughness: 1 })); ground.rotation.x = -Math.PI / 2; storm.add(ground);
for (let i = 0; i < 260; i++) { const b = new THREE.Mesh(new THREE.ConeGeometry(.04, .35 + hash(i) * .3, 4), new THREE.MeshStandardMaterial({ color: 0x33402c })); const a = hash(i * 3.3) * 6.28, r2 = 1.2 + hash(i * 5.1) * 9; b.position.set(Math.cos(a) * r2, .15, Math.sin(a) * r2); storm.add(b); }
const clouds = new THREE.Group(); for (let i = 0; i < 18; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(3 + hash(i) * 3, 16, 12), new THREE.MeshStandardMaterial({ color: 0x2b3342, roughness: 1, transparent: true, opacity: .9 })); c.position.set((hash(i * 2.1) - .5) * 40, 14 + hash(i * 4.3) * 4, -10 - hash(i * 6.7) * 20); c.scale.y = .45; clouds.add(c); } storm.add(clouds);
const rainGeo = new THREE.BufferGeometry(), RN = 2200, rp = new Float32Array(RN * 6);
for (let i = 0; i < RN; i++) { const x = (hash(i) - .5) * 16, z = (hash(i * 1.7) - .5) * 16 - 2, y = hash(i * 2.9) * 14; rp.set([x, y, z, x - .03, y - .45, z], i * 6); }
rainGeo.setAttribute('position', new THREE.BufferAttribute(rp, 3)); const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0x9fb4d0, transparent: true, opacity: .35 })); storm.add(rain);
const hero = person({ hood: 0x2d3340 }); storm.add(hero);
const bolt = boltMesh(7, new THREE.Vector3(.6, 16, -1), new THREE.Vector3(0, 1.78, 0), .035); bolt.visible = false; storm.add(bolt);
// 2. X-ray void
const xr = new THREE.Scene(); xr.background = new THREE.Color(0x03070d);
const xperson = person(); xperson.userData.setXray(true); xr.add(xperson);
const grid = new THREE.GridHelper(10, 40, 0x1c3a52, 0x0d2233); grid.position.y = 0; xr.add(grid);
const sparks = new THREE.Group(); xr.add(sparks);
const PATH = [[0, 1.85, 0], [0, 1.65, .02], [0, 1.45, .05], [.05, 1.28, .06], [0, 1.05, .04], [.1, .95, 0], [.1, .5, .03], [.1, .05, .05]].map(a => new THREE.Vector3(...a));
const PATH2 = [[0, 1.45, .05], [.23, 1.42, 0], [.25, 1.1, .02], [.27, .82, .05]].map(a => new THREE.Vector3(...a));
const curve = new THREE.CatmullRomCurve3(PATH), curve2 = new THREE.CatmullRomCurve3(PATH2);
const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfff6c0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.022, 8, 6), sparkMat); sparks.add(s); }
const xbolt = boltMesh(3, new THREE.Vector3(.2, 6, 0), new THREE.Vector3(0, 1.85, 0), .02); xr.add(xbolt);
// 3. skin close-up (forearm) with the scar growing
const sk = new THREE.Scene(); sk.background = new THREE.Color(0x101318);
sk.add(new THREE.HemisphereLight(0xffe6d0, 0x302020, 1.1)); const skDir = new THREE.DirectionalLight(0xffffff, 1.4); skDir.position.set(2, 3, 4); sk.add(skDir);
const arm = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 8, 64, 1, true), new THREE.MeshStandardMaterial({ map: LTEX, roughness: .6 })); arm.rotation.z = Math.PI / 2 - .25; sk.add(arm);
// 4. hackathon room (night)
const room = new THREE.Scene(); room.background = new THREE.Color(0x0c0f17); room.fog = new THREE.Fog(0x0c0f17, 6, 18);
room.add(new THREE.HemisphereLight(0x7080a0, 0x202020, 1.1)); const lamp = new THREE.PointLight(0xffe2b0, 25, 12); lamp.position.set(0, 2.6, 1.2); room.add(lamp);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x1a1d25 })); floor.rotation.x = -Math.PI / 2; room.add(floor);
const table = new THREE.Mesh(new THREE.BoxGeometry(3.4, .08, 1.1), new THREE.MeshStandardMaterial({ color: 0x6b4e35, roughness: .7 })); table.position.y = .76; room.add(table);
const team = []; [-1.2, -.4, .4, 1.2].forEach((x, i) => {
  const p = person({ hood: HOODS[i] }); p.position.set(x, -.05, -.55); room.add(p); team.push(p);
  const lap = new THREE.Group(); const base = new THREE.Mesh(new THREE.BoxGeometry(.36, .02, .25), new THREE.MeshStandardMaterial({ color: 0x9aa0aa, metalness: .6, roughness: .3 })); lap.add(base);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.36, .24), new THREE.MeshBasicMaterial({ color: 0x4f8bff })); scr.position.set(0, .12, -.12); scr.rotation.x = -.25; lap.add(scr);
  const glow = new THREE.PointLight(0x4f8bff, 3, 1.8); glow.position.set(0, .2, 0); lap.add(glow); lap.position.set(x, .81, -.05); lap.rotation.y = Math.PI; room.add(lap); });

// ───────── render one frame of the hook ─────────
// T: times object { strike, xr0, xr1, scar0, scar1, surv0, room0, room1 } in seconds
export function render3d(t, T) {
  let scene;
  if (t < T.xr0) {                                                    // storm, strike at T.strike
    scene = storm; const pre = t < T.strike;
    const push = eo(seg(t, 0, T.strike)); cam.position.set(lerp(1.5, .9, push), lerp(.5, .9, push), lerp(6.5, 3.6, push)); cam.lookAt(0, lerp(1.5, 1.2, push), 0); cam.fov = 35; cam.updateProjectionMatrix();
    pose(hero, { shLz: .05, shRz: .05, elL: .2, elR: .2, head: pre ? -.35 + .05 * Math.sin(t * 2) : -.7, chest: pre ? 0 : -.08 });
    for (let i = 0; i < RN; i++) { const y0 = hash(i * 2.9) * 14, y = ((y0 - t * 9) % 14 + 14) % 14; rp[i * 6 + 1] = y; rp[i * 6 + 4] = y - .45; } rainGeo.attributes.position.needsUpdate = true;
    const lt = t - T.strike, on = lt >= 0 && lt < .5 && (lt < .08 || (lt > .14 && lt < .26) || lt > .34);
    bolt.visible = on; flashL.intensity = on ? 900 : (Math.sin(t * 2.3) > .97 ? 60 : 0); sHemi.intensity = on ? 3 : .9;
    clouds.rotation.y = t * .01;
  } else if (t < T.scar0) {                                           // X-ray: current through the body
    scene = xr; const lt = t - T.xr0, D = T.xr1 - T.xr0;
    const a = lerp(-.6, .6, eio(lt / D)); cam.position.set(Math.sin(a) * 3.1, 1.15, Math.cos(a) * 3.1); cam.lookAt(0, 1.0, 0); cam.fov = 38; cam.updateProjectionMatrix();
    pose(xperson, { shLz: .12, shRz: .12, elL: .1, elR: .1, head: -.1, chest: Math.sin(lt * 40) * .01 });
    xbolt.visible = lt < .35 && Math.floor(lt * 20) % 2 === 0;
    sparks.children.forEach((s, i) => { const u = ((lt * 1.6 + i / 40) % 1), c = i % 5 === 0 ? curve2 : curve; s.position.copy(c.getPointAt(u)); s.position.x += (hash(i + Math.floor(lt * 24)) - .5) * .03; s.scale.setScalar(.6 + hash(i * 3 + Math.floor(lt * 24)) * 1.2); });
    const H2 = xperson.userData.P.heart; H2.scale.setScalar(1 + .35 * Math.abs(Math.sin(lt * 18)) * (hash(Math.floor(lt * 12)) > .3 ? 1 : 0)); H2.material.color.setHex(hash(Math.floor(lt * 10)) > .5 ? 0xff3b30 : 0xffb0a0);
  } else if (t < T.surv0) {                                           // the tree-shaped scar grows on the skin
    scene = sk; const p = seg(t, T.scar0 + .1, T.scar1 - .3); drawLich(p);
    const u = eio(seg(t, T.scar0, T.scar1)); cam.position.set(lerp(-.5, .5, u), lerp(.15, -.05, u), lerp(4.0, 3.4, u)); cam.lookAt(0, 0, 0); cam.fov = 40; cam.updateProjectionMatrix(); arm.rotation.y = lerp(.25, -.05, u);
  } else if (t < T.room0) {                                           // survivor stands in the clearing storm
    scene = storm; const lt = t - T.surv0, u = eo(seg(t, T.surv0, T.room0));
    cam.position.set(lerp(-2.2, -1.6, u), 1.2, lerp(5, 4.2, u)); cam.lookAt(0, 1.0, 0); cam.fov = 35; cam.updateProjectionMatrix();
    const up = eo(seg(lt, 0, .6)); pose(hero, { drop: lerp(.45, 0, up), hipL: lerp(1.2, 0, up), hipR: lerp(1.2, 0, up), kneeL: lerp(2, 0, up), kneeR: lerp(2, 0, up), chest: lerp(.5, 0, up), head: lerp(.3, -.05, up), shLz: .15, shRz: .15 });
    bolt.visible = false; flashL.intensity = 0; sHemi.intensity = 1.4; storm.background.setHex(0x2a3446);
    for (let i = 0; i < RN; i++) { const y0 = hash(i * 2.9) * 14, y = ((y0 - t * 4) % 14 + 14) % 14; rp[i * 6 + 1] = y; rp[i * 6 + 4] = y - .2; } rainGeo.attributes.position.needsUpdate = true; rain.material.opacity = .15;
  } else {                                                            // the wrong team: four exhausted teammates at 3 AM
    scene = room; const u = eio(seg(t, T.room0, T.room1));
    cam.position.set(lerp(-1.2, 1.0, u), lerp(2.6, 2.35, u), lerp(6.2, 5.4, u)); cam.lookAt(0, .85, -.4); cam.fov = 42; cam.updateProjectionMatrix();
    team.forEach((p, i) => pose(p, { drop: .45, hipL: 1.57, hipR: 1.57, kneeL: 1.57, kneeR: 1.57, chest: .55 + .05 * Math.sin(t * 1.5 + i), head: .6, shLx: -1.2, shRx: -1.2, elL: .9, elR: .9 }));
    lamp.intensity = 25 + (hash(Math.floor(t * 8)) > .9 ? -12 : 0);
  }
  R.render(scene, cam);
  return canvas3d;
}
