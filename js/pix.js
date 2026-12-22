// Pixel pictures for the interface: icons, treasures, chests, postcards and a live Pip portrait.
import { Px, P, R, cv, hash, noise, bayer } from './px.js';
import { tree, plant, bush } from './nature.js';
import { pipFrame, villagerFrame, critter, CW, CH } from './chars.js';
import { build } from './buildings.js';
import { dSprite, bSprite } from './engine.js';
import { fence } from './decor.js';

// ---------- icons, 16 x 16 ----------
const I = {
  acorn: (p) => { p.ball(8, 10, 4.6, 5, R.amber, { lo: 1, hi: 4 }); p.r(3, 4, 10, 4, 'b2'); p.r(4, 3, 8, 1, 'b3'); for (let i = 3; i < 13; i += 2) { p.p(i, 5, 'b3'); p.p(i + 1, 7, 'b1'); } p.r(8, 0, 1, 3, 'b2'); p.r(6, 9, 1, 3, 'y4'); },
  timber: (p) => { const L = (x, y) => { p.r(x, y, 11, 4, 'b3'); p.r(x, y, 11, 1, 'b4'); p.r(x, y + 3, 11, 1, 'b2'); p.r(x + 9, y, 3, 4, 'b5'); p.p(x + 10, y + 1, 'b3'); }; L(1, 9); L(3, 5); L(2, 1); },
  leaf: (p) => { p.poly([[2, 13], [3, 6], [8, 2], [14, 1], [13, 8], [9, 13], [3, 14]], 'g4'); p.poly([[2, 14], [13, 2], [13, 8], [9, 13]], 'g3'); p.l(2, 14, 12, 3, 'g5'); p.p(1, 15, 'g2'); },
  hammer: (p) => { for (let i = 0; i < 9; i++) { p.p(3 + i, 13 - i, 'b4'); p.p(4 + i, 13 - i, 'b3'); } p.r(6, 1, 8, 4, 's3'); p.r(6, 1, 8, 1, 's5'); p.r(6, 4, 8, 1, 's2'); p.r(12, 2, 3, 5, 's3'); p.r(12, 6, 3, 1, 's2'); },
  scroll: (p) => { p.r(3, 2, 10, 12, 's5'); p.r(3, 2, 10, 1, 'w'); p.r(2, 1, 12, 2, 'b5'); p.r(2, 13, 12, 2, 'b5'); p.r(2, 14, 12, 1, 'b4'); p.r(5, 5, 6, 1, 'b3'); p.r(5, 7, 6, 1, 'b3'); p.r(5, 9, 4, 1, 'b3'); p.r(10, 9, 2, 2, 'r2'); },
  map: (p) => { p.r(1, 3, 14, 11, 'b5'); p.r(5, 2, 1, 12, 'b4'); p.r(10, 3, 1, 12, 'b4'); p.r(2, 5, 3, 3, 'g4'); p.r(6, 9, 4, 3, 'u3'); p.r(11, 5, 3, 4, 'g3'); p.p(4, 11, 'r2'); p.p(6, 7, 'r2'); p.p(8, 6, 'r2'); p.l(11, 10, 13, 12, 'r2'); p.l(13, 10, 11, 12, 'r2'); },
  hat: (p) => { p.ball(8, 6, 5, 5, R.red, { lo: 1, hi: 4 }); p.r(3, 8, 10, 2, 'y3'); p.r(0, 10, 16, 2, 'r3'); p.r(0, 11, 16, 1, 'r2'); p.p(6, 3, 'r4'); },
  book: (p) => { p.r(1, 2, 14, 12, 'u1'); p.r(1, 2, 14, 1, 'u2'); p.r(2, 3, 6, 10, 's5'); p.r(8, 3, 6, 10, 'w'); p.r(7, 3, 1, 10, 's4'); p.r(3, 5, 3, 1, 's3'); p.r(3, 7, 3, 1, 's3'); p.r(10, 6, 3, 3, 'g4'); p.p(11, 5, 'k2'); p.p(11, 10, 'g3'); },
  sun: (p) => { p.e(8, 8, 3.6, 3.6, 'y3'); p.e(7, 7, 2, 2, 'y4'); for (const [x, y] of [[8, 1], [8, 14], [1, 8], [14, 8], [3, 3], [13, 3], [3, 13], [13, 13]]) p.r(x - 0.5, y - 0.5, 2, 2, 'y2'); },
  moon: (p) => { p.e(8, 8, 6, 6, 'y4'); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (Math.hypot(x - 11, y - 6) < 5.2) p.a ? 0 : (p.d[y * 16 + x] = 0); },
  sound: (p) => { p.r(2, 6, 3, 5, 's4'); p.poly([[5, 6], [9, 2], [9, 14], [5, 11]], 's5'); p.l(11, 6, 11, 10, 'g3'); p.l(13, 4, 13, 12, 'g4'); },
  mute: (p) => { p.r(2, 6, 3, 5, 's3'); p.poly([[5, 6], [9, 2], [9, 14], [5, 11]], 's4'); p.l(11, 6, 14, 10, 'r2'); p.l(14, 6, 11, 10, 'r2'); },
  move: (p) => { p.r(7, 2, 2, 12, 'u2'); p.r(2, 7, 12, 2, 'u2'); p.r(6, 3, 4, 1, 'u3'); p.r(6, 12, 4, 1, 'u1'); p.r(3, 6, 1, 4, 'u3'); p.r(12, 6, 1, 4, 'u3'); },
  bag: (p) => { p.ball(8, 10, 5.4, 5, R.wood, { lo: 1, hi: 4 }); p.r(5, 3, 6, 3, 'b3'); p.r(5, 5, 6, 1, 'r2'); p.p(8, 9, 'y3'); },
  up: (p) => { p.poly([[8, 1], [14, 8], [11, 8], [11, 14], [5, 14], [5, 8], [2, 8]], 'y3'); p.r(5, 12, 6, 2, 'y2'); p.r(7, 4, 2, 8, 'y4'); },
  flip: (p) => { p.r(3, 4, 9, 2, 'u3'); p.poly([[11, 1], [15, 5], [11, 9]], 'u3'); p.r(4, 10, 9, 2, 'y2'); p.poly([[5, 7], [1, 11], [5, 15]], 'y2'); },
  erase: (p) => { p.poly([[3, 9], [9, 3], [14, 7], [8, 13]], 'k2'); p.poly([[3, 9], [5, 7], [10, 11], [8, 13]], 's5'); p.r(3, 14, 10, 1, 'b4'); },
  lock: (p) => { p.b(5, 2, 6, 7, 's2'); p.b(6, 3, 4, 6, 's3'); p.r(3, 7, 10, 7, 'y2'); p.r(3, 7, 10, 1, 'y3'); p.r(3, 13, 10, 1, 'y1'); p.r(7, 9, 2, 3, 'b1'); },
  paw: (p) => { p.e(8, 11, 4, 3.4, 'r3'); p.e(3, 7, 1.6, 2, 'r3'); p.e(6, 4, 1.6, 2, 'r3'); p.e(10.5, 4, 1.6, 2, 'r3'); p.e(13.4, 7, 1.6, 2, 'r3'); },
  gem: (p) => { p.poly([[4, 3], [12, 3], [15, 7], [8, 15], [1, 7]], 'u3'); p.poly([[4, 3], [8, 7], [1, 7]], 'u4'); p.poly([[8, 7], [15, 7], [8, 15]], 'u2'); p.r(6, 4, 3, 1, 'w'); },
  home: (p) => { p.poly([[8, 1], [15, 8], [1, 8]], 'r2'); p.r(3, 8, 10, 6, 's5'); p.r(7, 10, 3, 4, 'b2'); p.r(4, 9, 2, 2, 'u3'); p.r(11, 9, 1, 2, 'u3'); p.l(8, 1, 14, 7, 'r3'); },
};
const TREAS = {
  goldacorn: (p) => { p.ball(8, 10, 4.6, 5, R.gold, { lo: 1, hi: 4 }); p.r(3, 4, 10, 4, 'y1'); p.r(4, 3, 8, 1, 'y2'); p.r(8, 0, 1, 3, 'b2'); p.r(6, 9, 1, 3, 'w'); p.p(13, 2, 'y4'); }, feather: (p) => { p.poly([[3, 14], [5, 6], [12, 1], [14, 3], [11, 10], [6, 12]], 'u3'); p.poly([[3, 14], [13, 2], [11, 10], [6, 12]], 'u2'); p.l(2, 15, 13, 2, 'u5'); p.p(9, 9, 'u1'); },
  compass: (p) => { p.e(8, 8, 7, 7, 'y2'); p.e(8, 8, 5.4, 5.4, 's5'); p.poly([[8, 3], [10, 8], [6, 8]], 'r2'); p.poly([[6, 8], [10, 8], [8, 13]], 'u1'); p.p(8, 8, 'y4'); }, musicbox: (p) => { p.r(2, 7, 12, 7, 'p2'); p.r(2, 7, 12, 1, 'p3'); p.r(2, 12, 12, 2, 'p1'); p.r(3, 3, 10, 3, 'p3'); p.r(7, 9, 2, 3, 'y3'); p.r(14, 9, 2, 1, 'y2'); p.r(8, 0, 1, 3, 'y3'); p.r(9, 0, 2, 1, 'y3'); },
  moonshard: (p) => { p.poly([[4, 14], [6, 3], [10, 1], [12, 9], [8, 15]], 'u4'); p.poly([[8, 15], [10, 1], [12, 9]], 'u3'); p.l(6, 4, 7, 11, 'w'); p.p(13, 3, 'y4'); }, starmap: (p) => { p.r(1, 3, 14, 10, 'u0'); p.r(1, 2, 14, 1, 'y2'); p.r(1, 13, 14, 1, 'y2'); for (const [x, y] of [[4, 5], [7, 8], [10, 6], [12, 10], [5, 11]]) p.p(x, y, 'y4'); p.l(4, 5, 7, 8, 'u2'); p.l(7, 8, 10, 6, 'u2'); },
  amber: (p) => { p.ball(8, 9, 6, 5.4, R.amber, { lo: 1, hi: 4 }); p.e(8, 9, 2, 2.6, 'b1'); p.r(8, 5, 1, 2, 'b1'); p.p(5, 9, 'b1'); p.p(11, 9, 'b1'); p.p(5, 6, 'w'); }, jade: (p) => { p.poly([[2, 13], [3, 5], [9, 1], [14, 2], [12, 10], [6, 14]], R.teal[3]); p.poly([[2, 13], [13, 2], [12, 10], [6, 14]], R.teal[2]); p.l(3, 12, 12, 3, R.teal[5]); },
  geode: (p) => { p.ball(8, 9, 7, 6, R.stone, { lo: 1, hi: 3 }); p.e(8, 9, 4.6, 3.8, 'p2'); p.e(8, 9, 3, 2.4, 'p3'); p.p(7, 8, 'w'); p.p(9, 10, 'p4'); p.p(6, 10, 'p4'); }, oldcrown: (p) => { p.poly([[1, 4], [4, 8], [8, 2], [12, 8], [15, 4], [13, 13], [3, 13]], 'y2'); p.r(3, 11, 10, 2, 'y1'); p.p(8, 9, 'r2'); p.p(5, 10, 'u3'); p.p(11, 10, 'u3'); p.p(8, 4, 'y4'); },
};
const cache = new Map(); const C = (k, f) => { let v = cache.get(k); if (!v) cache.set(k, (v = f())); return v; };
const mk = (f) => { const q = new Px(18, 18); const t = new Px(16, 16); f(t); q.blit(t, 1, 1); return q.outline('b0').canvas(); };
export const iconCanvas = (id) => C('i' + id, () => mk(I[id]));
export const treasure = (id) => C('t' + id, () => mk(TREAS[id]));
function url(c) { return (c._url ||= c.toDataURL()); }
// Any sprite as an <img>, scaled by a whole number so the pixels stay square.
export function pic(c, scale = 2, cls = '') { return `<img class="px ${cls}" src="${url(c)}" width="${c.width * scale}" height="${c.height * scale}" alt="" draggable="false">`; }
export const ico = (id, scale = 1) => pic(iconCanvas(id), scale, 'ico');
export function trim(c) { return C2(c, () => { const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data; let a = c.width, b = c.height, e = 0, f = 0; for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (d[(j * c.width + i) * 4 + 3]) { a = Math.min(a, i); b = Math.min(b, j); e = Math.max(e, i); f = Math.max(f, j); } const o = cv(Math.max(1, e - a + 1), Math.max(1, f - b + 1)); o.getContext('2d').drawImage(c, -a, -b); return o; }); }
const tc = new WeakMap(); const C2 = (c, f) => { let v = tc.get(c); if (!v) tc.set(c, (v = f())); return v; };
// Fit a sprite into a box using the largest whole-number scale.
export function fit(c, w, h, cls = '') { const t = trim(c); const s = Math.max(0.5, Math.floor(Math.min(w / t.width, h / t.height) * 2) / 2); return `<img class="px ${cls}" src="${url(t)}" width="${Math.round(t.width * s)}" height="${Math.round(t.height * s)}" alt="" draggable="false">`; }

const PATHS = ['dirt', 'cobble', 'plank', 'stepping', 'brick', 'bridge'], FENCES = ['wood', 'picket', 'hedge', 'stonewall'];
const pathTile = (k) => C('p' + k, () => { const p = new Px(24, 18); p.r(0, 0, 24, 18, 'g3'); for (let i = 0; i < 40; i++) p.p(hash(i, 1) * 24, hash(i, 2) * 18, 'g4'); const c = { dirt: ['b4', 'b3', 'b5'], cobble: ['s3', 's2', 's4'], plank: ['b4', 'b1', 'b5'], stepping: ['s4', 's2', 's5'], brick: ['r3', 'r1', 'r2'], bridge: ['b4', 'b1', 'b5'] }[k]; if (k === 'stepping') { p.e(6, 6, 4, 3, c[0]); p.e(13, 12, 4, 3, c[0]); p.e(20, 5, 3, 2, c[0]); return p.canvas(); } if (k === 'bridge') p.r(0, 0, 24, 18, 'u2'); for (let y = 4; y < 15; y++) for (let x = 0; x < 24; x++) { let q = c[0]; if (k === 'cobble') q = (x % 5 === 0 || (y + ((x / 5) | 0) * 2) % 4 === 0) ? c[1] : hash(x / 5 | 0, y / 4 | 0) > 0.6 ? c[2] : c[0]; else if (k === 'brick') q = y % 4 === 0 || (x + ((y / 4 | 0) % 2) * 4) % 8 === 0 ? c[1] : c[0]; else if (k === 'plank') q = y % 4 === 0 ? c[1] : c[0]; else if (k === 'bridge') q = x % 5 === 0 ? c[1] : y === 4 ? c[2] : c[0]; else q = hash(x, y, 5) > 0.85 ? c[1] : hash(x, y, 6) > 0.85 ? c[2] : c[0]; p.p(x, y, q); } return p.canvas(); });
const fenceTile = (k) => C('fn' + k, () => { const p = new Px(32, 24); p.blit(fence(k, 2), 0, 0); p.blit(fence(k, 8), 16, 0); return p.canvas(); });
export function itemCanvas(id, lv = 1) { if (PATHS.includes(id)) return pathTile(id); if (FENCES.includes(id)) return fenceTile(id); if (['cottage', 'library', 'greenhouse', 'workshop', 'treehouse', 'observatory', 'teahouse', 'lodge', 'market', 'windmill'].includes(id)) return bSprite(id, lv, true, 'summer').img; return dSprite(id, 0, 1, 'summer'); }
export function thingCanvas(kind, id, slot) { if (kind === 'plant') return plantC(id); if (kind === 'wild') return critter(id, 0); if (kind === 'treasure') return treasure(id); if (kind === 'gear') return pipFrame('idle', slot === 'back' ? 'u' : 'd', 0, { [slot]: id }); if (kind === 'villager') return villagerFrame(id, 'idle', 'd', 0); return itemCanvas(id); }
const plantC = (id) => C('pl' + id, () => plant(id).canvas());

// ---------- reward chest ----------
export const chest = (open) => C('chest' + open, () => { const p = new Px(44, 40); const body = () => { p.r(5, 20, 34, 17, 'b3'); p.r(5, 20, 34, 2, 'b4'); p.r(5, 34, 34, 3, 'b2'); for (const x of [5, 13, 30, 37]) p.r(x, 20, 2, 17, 'y2'); for (let x = 9; x < 38; x += 7) p.r(x, 24, 1, 9, 'b2'); p.r(5, 26, 34, 1, 'b2'); }; if (open) { p.r(6, 5, 32, 11, 'b2'); p.r(8, 7, 28, 8, 'b1'); p.r(6, 4, 32, 2, 'b4'); p.r(5, 5, 2, 12, 'y2'); p.r(37, 5, 2, 12, 'y2'); p.r(7, 15, 30, 6, 'y4'); p.r(9, 17, 26, 4, 'y3'); body(); p.r(7, 19, 30, 2, 'y4'); } else { body(); p.r(4, 10, 36, 11, 'b3'); p.r(6, 8, 32, 3, 'b4'); p.r(4, 18, 36, 3, 'b2'); for (const x of [4, 13, 30, 38]) p.r(x, 9, 2, 12, 'y2'); p.r(19, 17, 6, 8, 'y3'); p.r(19, 23, 6, 2, 'y1'); p.r(21, 19, 2, 3, 'b0'); } return p.outline('b0').canvas(); });

// ---------- postcards for the map ----------
export function postcard(id) {
  return C('pc' + id, () => { const W = 112, H = 58, p = new Px(W, H); const D = { home: ['#8fcbe3', '#c8e9ee', '#4f9651', '#69ab59', '#82be61', ['oak', 'pine', 'birch'], 'summer'], autumn: ['#f0b987', '#fbe3b0', '#a8703a', '#c08844', '#d5a153', ['maple', 'maple', 'birch'], 'autumn'], bamboo: ['#a8dcc0', '#dff5cd', '#3f8a5e', '#55a06a', '#6fb574', ['bamboo', 'bamboo', 'bamboo'], 'summer'], snow: ['#9fc4dc', '#e2f0f4', '#b4cdd8', '#d3e5ea', '#ffffff', ['snowpine', 'snowpine', 'pine'], 'winter'], star: ['#1f2458', '#4c4a90', '#2f3a72', '#3b4a86', '#4a5e9a', ['star', 'star', 'pine'], 'summer'], crystal: ['#231d3e', '#3f3664', '#3b3558', '#4a4468', '#5b567c', ['crystal', 'crystal', 'crystal'], 'summer'] }[id];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const hor = 26 + Math.sin(x / 14 + id.length) * 3; if (y < hor) { const c = y / hor + (bayer(x, y) - 0.5) * 0.3 > 0.5 ? D[1] : D[0]; p.p(x, y, c); } else { const v = noise(x / 9, y / 5, id.length) + (bayer(x, y) - 0.5) * 0.2; p.p(x, y, v < 0.4 ? D[2] : v < 0.68 ? D[3] : D[4]); } }
    if (id === 'home' || id === 'autumn' || id === 'snow') for (let x = 0; x < W; x++) { const m = 16 + (noise(x / 17, 3, 8) - 0.5) * 18; for (let y = m; y < 26 + Math.sin(x / 14 + id.length) * 3; y++) p.p(x, y, y < m + 3 ? 'u5' : id === 'autumn' ? '#c99a86' : '#93a8c6'); }
    if (id === 'star' || id === 'crystal') for (let i = 0; i < 40; i++) p.p(hash(i, 7) * W, hash(i, 8) * 24, i % 3 ? 'u4' : 'y4');
    const ts = [[12, 40, 0], [98, 42, 1], [30, 34, 2], [80, 35, 0], [4, 56, 1], [108, 57, 2]].sort((a, b) => a[1] - b[1]); for (const [x, y, k] of ts) { const t = tree(D[5][k], D[6], k); p.blit(t, x - (t.w >> 1), y - t.h + 3); }
    if (id === 'home') { const b = build('cottage', 2, { lit: true, season: 'summer' }).px; p.blit(b, 40, 52 - b.h); } if (id === 'snow') { const b = build('cottage', 2, { lit: true, season: 'winter' }).px; p.blit(b, 38, 54 - b.h); } if (id === 'autumn') for (const x of [48, 58, 66]) { p.ball(x, 46 + (x % 5), 4, 3, R.red, { lo: 2, hi: 4 }); } if (id === 'bamboo') { p.e(56, 47, 16, 5, 'u2'); p.e(56, 46, 14, 4, 'u3'); } if (id === 'star') { p.e(58, 48, 18, 5, 'u1'); p.r(50, 46, 6, 1, 'u4'); p.r(60, 49, 7, 1, 'y4'); } if (id === 'crystal') { p.e(56, 48, 18, 5, 'u1'); p.r(48, 46, 8, 1, 'u4'); }
    return p.canvas(); });
}

// ---------- live Pip for dialogs and cinematics ----------
const FPS = { idle: 1.6, celebrate: 9, wave: 5, walk: 8, study: 1.2, relax: 1.2, sleep: 0.9, garden: 3, build: 5, fish: 1.4 };
export function livePip(canvas, { gear = {}, pose = 'idle', dir = 'd', turn = false, still = false } = {}) {
  canvas.width = CW; canvas.height = CH; const x = canvas.getContext('2d'); const st = { gear, pose, dir, stop: false, t0: performance.now() }; const DIRS = ['d', 'r', 'u', 'l'];
  const draw = () => { const t = (performance.now() - st.t0) / 1000; let d = st.dir, f = Math.floor(t * FPS[st.pose]) % 4; if (st.pose === 'idle') f = t % 4.6 > 4.4 ? 3 : Math.floor(t * 1.6) % 2; if (turn && !st.hold) d = DIRS[Math.floor(t / 1.5) % 4]; x.clearRect(0, 0, CW, CH); x.drawImage(pipFrame(st.pose, d, still ? 0 : f, st.gear), 0, 0); };
  draw(); if (!still) { const h = setInterval(() => { if (st.stop || !canvas.isConnected) { clearInterval(h); return; } draw(); }, 90); } st.draw = draw; return st;
}
export function liveVillager(canvas, id) { canvas.width = CW; canvas.height = CH; const x = canvas.getContext('2d'); let n = 0; const draw = () => { const f = n < 10 ? Math.floor(n / 2) % 4 : n % 44 > 41 ? 3 : Math.floor(n / 7) % 2; x.clearRect(0, 0, CW, CH); x.drawImage(villagerFrame(id, n < 10 ? 'wave' : 'idle', 'd', f), 0, 0); n++; }; draw(); const h = setInterval(() => { if (!canvas.isConnected) { clearInterval(h); return; } draw(); }, 100); }
