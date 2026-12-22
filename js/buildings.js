// The ten village buildings, each painted at three upgrade levels.
// make(id, level, { lit, season }) -> { img, ax, ay, lights, smoke, sails, flag }
// (ax, ay) is the pixel that sits on the bottom-left corner of the footprint.
import { Px, R, hash, leafy, rnd, mix } from './px.js';
import { plant } from './nature.js';

export const FOOT = { cottage: [4, 3], library: [5, 3], greenhouse: [4, 3], workshop: [4, 3], treehouse: [3, 3], observatory: [3, 3], teahouse: [4, 3], lodge: [5, 3], market: [4, 2], windmill: [3, 3] };
const HT = { cottage: 74, library: 94, greenhouse: 72, workshop: 74, treehouse: 104, observatory: 98, teahouse: 76, lodge: 92, market: 62, windmill: 92 };
const MX = 10; // side margin inside each sprite

// ---------- building blocks ----------
const plaster = (p, x, y, w, h, c = ['s5', 's4', 'b5']) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.p(x + i, y + j, i > w - 4 ? c[1] : hash(x + i >> 1, y + j >> 1, 2) > 0.9 ? c[2] : j < 2 ? c[1] : c[0]); };
const beams = (p, x, y, w, h, every = 14, c = 'b2') => { p.r(x, y, 2, h, c); p.r(x + w - 2, y, 2, h, 'b1'); p.r(x, y + h - 2, w, 2, c); for (let i = every; i < w - 6; i += every) p.r(x + i, y, 2, h, c); };
const logs = (p, x, y, w, h, r = R.wood) => { for (let j = 0; j < h; j++) { const k = j % 4; for (let i = 0; i < w; i++) p.p(x + i, y + j, k === 0 ? r[4] : k === 3 ? r[1] : hash(x + i >> 2, (y + j) >> 2, 5) > 0.75 ? r[2] : r[3]); } for (let j = 1; j < h; j += 4) { p.r(x - 1, y + j, 3, 2, r[4]); p.p(x, y + j, r[2]); p.r(x + w - 2, y + j, 3, 2, r[3]); p.p(x + w - 1, y + j, r[1]); } };
const stone = (p, x, y, w, h, r = R.stone, lo = 2) => { for (let j = 0; j < h; j++) { const row = (j / 4) | 0; for (let i = 0; i < w; i++) { const bx = (i + (row % 2) * 4) >> 3; const v = hash(bx + x, row + y, 7); const edge = (i + (row % 2) * 4) % 8 === 7 || j % 4 === 3; p.p(x + i, y + j, edge ? r[lo] : i > w - 5 ? r[lo + 1] : v > 0.7 ? r[lo + 2] : v < 0.2 ? r[lo + 1] : mix(r[lo + 1], r[lo + 2], 0.55)); } } };
const brick = (p, x, y, w, h, r) => { for (let j = 0; j < h; j++) { const row = (j / 3) | 0; for (let i = 0; i < w; i++) { const edge = (i + (row % 2) * 3) % 6 === 5 || j % 3 === 2; p.p(x + i, y + j, edge ? r[1] : hash((i + (row % 2) * 3) / 6 | 0, row, 3) > 0.6 ? r[3] : r[2]); } } };
// a roof seen from the front slope; inset(t) lets the outline curve
function roof(p, x, y, w, h, ramp, { slope = 0.7, sh = 4, sw = 5, curve = 0, ridge = true } = {}) {
  for (let j = 0; j < h; j++) {
    const t = j / (h - 1), ins = Math.round((1 - t) * h * slope + curve * Math.sin(Math.PI * t) * h * 0.18); const row = (j / sh) | 0, k = j % sh;
    for (let i = ins; i < w - ins; i++) { const c = (i + (row % 2) * (sw >> 1)) % sw; let v = 2.4 + (0.5 - (i / w)) * 1.1 + (hash((i + (row % 2) * (sw >> 1)) / sw | 0, row, 11) - 0.5) * 0.9; if (k === 0) v += 0.9; if (k === sh - 1) v -= 1.2; if (c === 0) v -= 0.6; p.p(x + i, y + j, ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(v)))]); }
  }
  const i0 = Math.round(h * slope); if (ridge) { p.r(x + i0, y - 1, w - i0 * 2, 2, ramp[ramp.length - 1]); p.r(x + i0, y + 1, w - i0 * 2, 1, ramp[1]); }
  p.r(x, y + h - 1, w, 1, ramp[0]);
}
// a gable end: triangular face with thick roof edges
function gable(p, cx, y, hw, h, ramp, face) { for (let j = 0; j < h; j++) { const q = Math.round((j / (h - 1)) * hw); for (let i = -q; i <= q; i++) { const e = q - Math.abs(i); p.p(cx + i, y + j, e < 2 ? ramp[i < 0 ? 4 : 3] ?? ramp[3] : e < 4 ? ramp[i < 0 ? 3 : 2] : face(cx + i, y + j)); } } }
const shade = (p, x, y, w, h = 2) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = p.at(x + i, y + j); if (v) p.p(x + i, y + j, mix(v, 'b0', 0.42 - j * 0.12)); } };
export function build(id, lv = 1, { lit = false, season = 'summer' } = {}) {
  const [fw] = FOOT[id]; const W = fw * 16 + MX * 2, H = HT[id], p = new Px(W, H); const G = H - 3; const m = { lights: [], ax: MX, ay: G, w: W, h: H };
  const win = (x, y, w, h, { arch = false, frame = 'b2', box = false, round = false } = {}) => {
    const g = lit ? ['y4', 'y3', 'y2'] : ['u4', 'u3', 'u2'];
    if (round) { p.e(x + w / 2, y + w / 2, w / 2 + 1, w / 2 + 1, frame); p.e(x + w / 2, y + w / 2, w / 2, w / 2, g[1]); p.r(x + (w >> 1), y, 1, w, frame); p.r(x, y + (w >> 1), w, 1, frame); p.p(x + 1, y + 1, g[0]); }
    else { p.r(x - 1, y - 1, w + 2, h + 2, frame); if (arch) { p.r(x, y - 2, w, 1, frame); p.p(x - 1, y - 1, 0); } for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.p(x + i, y + j, i + j < w * 0.7 ? g[0] : i + j < w * 1.3 ? g[1] : g[2]); if (w > 4) p.r(x + (w >> 1), y, 1, h, frame); if (h > 5) p.r(x, y + (h >> 1), w, 1, frame); p.r(x - 1, y + h + 1, w + 2, 1, 'b4'); }
    if (box) { p.r(x - 2, y + h + 1, w + 4, 3, 'b2'); p.r(x - 2, y + h + 1, w + 4, 1, 'b3'); for (let i = -1; i < w + 2; i += 2) { p.p(x + i, y + h, ['k2', 'y3', 'r3', 'w'][(i + 5) % 4]); p.p(x + i + 1, y + h, 'g3'); } }
    m.lights.push([x + w / 2, y + h / 2, 15, 'warm']);
  };
  const door = (x, y, w, h, c = R.wood, arch = true) => { p.r(x - 1, y, w + 2, h, 'b1'); if (arch) p.r(x, y - 1, w, 1, 'b1'); p.r(x, y + 1, w, h - 1, c[3]); if (arch) { p.p(x, y + 1, 'b1'); p.p(x + w - 1, y + 1, 'b1'); } for (let i = 2; i < w; i += 3) p.r(x + i, y + 1, 1, h - 1, c[2]); p.r(x + w - 1, y + 2, 1, h - 2, c[2]); p.p(x + w - 3, y + (h >> 1) + 1, 'y3'); p.r(x - 2, y + h, w + 4, 2, 's3'); p.r(x - 2, y + h, w + 4, 1, 's4'); m.door = x + w / 2; };
  const lamp = (x, y) => { p.r(x, y, 1, 2, 'b0'); p.r(x - 1, y + 2, 3, 3, lit ? 'y4' : 'y2'); p.r(x - 1, y + 5, 3, 1, 'b0'); m.lights.push([x, y + 3, 18, 'warm']); };
  const chimney = (x, y, h, r = R.stone) => { brick(p, x, y, 6, h, [r[0], r[1], r[2], r[3]]); p.r(x - 1, y, 8, 2, r[3]); p.r(x - 1, y + 2, 8, 1, r[1]); m.smoke = [x + 3, y - 1]; };
  const vines = (x, y, w, h, seed) => { const r = rnd(seed); for (let i = 0; i < w * h * 0.34; i++) { const X = x + r() * w, Y = y + r() * r() * h; if (p.at(X | 0, Y | 0)) { p.r(X, Y, 2, 1, r() > 0.5 ? 'g3' : 'g2'); if (r() > 0.85) p.p(X, Y, 'k3'); } } };
  const flowers = (x, w, seed) => { const r = rnd(seed); for (let i = 0; i < w; i += 3) { const X = x + i, c = ['k2', 'y3', 'w', 'V'][(r() * 3) | 0]; p.r(X, G - 3, 2, 3, 'g2'); p.p(X, G - 4, c); p.p(X + 1, G - 4, c); p.p(X, G - 5, r() > 0.5 ? c : 'g4'); } };
  const flag = (x, y, c, c2) => { p.r(x, y, 1, 12, 'b1'); m.flag = [x + 1, y, c, c2]; };
  const L = MX, Rr = W - MX, cx = W >> 1;

  if (id === 'cottage') {
    const w = lv === 1 ? 44 : lv === 2 ? 52 : 58, x = cx - (w >> 1), wh = lv === 3 ? 26 : 20, y = G - wh; const rr = lv === 1 ? R.amber : R.red;
    if (lv > 1) chimney(x + w - 14, y - 30, 20);
    plaster(p, x, y, w, wh); beams(p, x, y, w, wh, lv === 1 ? 20 : 17); stone(p, x, G - 4, w, 4);
    roof(p, x - 5, y - 21, w + 10, 24, rr, { slope: 0.42, curve: lv === 1 ? 0 : -0.6 }); shade(p, x, y + 3, w, 3);
    door(cx - 5, G - 15, 10, 14, lv === 3 ? R.teal : R.wood); win(x + 5, G - 14, 7, 7, { box: lv > 1 }); win(x + w - 12, G - 14, 7, 7, { box: lv > 1 });
    if (lv === 3) { gable(p, cx, y - 20, 13, 15, R.red, () => 's5'); p.r(cx - 10, y - 5, 21, 5, 's5'); win(cx - 3, y - 11, 7, 8, { frame: 'b2' }); p.r(cx - 12, G - 17, 24, 2, 'r2'); p.r(cx - 13, G - 15, 26, 1, 'r1'); p.r(cx - 12, G - 14, 2, 14, 'b3'); p.r(cx + 10, G - 14, 2, 14, 'b3'); vines(x, y + 2, 12, wh - 6, 4); lamp(cx + 15, G - 16); flowers(x + 1, 14, 3); flowers(x + w - 15, 14, 5); }
    if (lv === 2) { flowers(x + 2, 12, 3); lamp(cx + 9, G - 16); vines(x + w - 9, y, 9, 14, 8); }
  } else if (id === 'library') {
    const w = [50, 62, 72][lv - 1], x = cx - (w >> 1), wh = [26, 30, 32][lv - 1], y = G - wh;
    brick(p, x, y, w, wh, R.red); stone(p, x, G - 5, w, 5); for (const q of [0, w - 4]) stone(p, x + q, y, 4, wh, R.stone, 3);
    if (lv === 3) { const tx = cx - 11; stone(p, tx, y - 34, 22, 38); roof(p, tx - 4, y - 50, 30, 18, R.blue, { slope: 0.72 }); p.r(cx - 1, y - 53, 2, 4, 'y2'); p.e(cx, y - 55, 2.5, 2.5, 'y3'); p.e(cx, y - 20, 7, 7, 'y2'); p.e(cx, y - 20, 5.6, 5.6, lit ? 'y4' : 's5'); p.l(cx, y - 20, cx, y - 24, 'b0'); p.l(cx, y - 20, cx + 2, y - 19, 'b0'); m.lights.push([cx, y - 20, 16, 'warm']); }
    roof(p, x - 4, y - 19, w + 8, 22, R.blue, { slope: 0.5 });
    if (lv === 3) { const tx = cx - 11; stone(p, tx, y - 19, 22, 14); p.e(cx, y - 20, 7, 7, 'y2'); p.e(cx, y - 20, 5.6, 5.6, lit ? 'y4' : 's5'); p.l(cx, y - 20, cx, y - 24, 'b0'); p.l(cx, y - 20, cx + 3, y - 19, 'b0'); p.r(cx, y - 25, 1, 1, 'y1'); p.r(cx, y - 15, 1, 1, 'y1'); p.r(cx - 5, y - 20, 1, 1, 'y1'); p.r(cx + 5, y - 20, 1, 1, 'y1'); }
    shade(p, x, y + 3, w, 3); gable(p, cx, y - (lv === 3 ? 6 : 12), 13, 14, R.stone, () => 's4'); p.r(cx - 12, y + (lv === 3 ? 8 : 2), 25, G - y - (lv === 3 ? 8 : 2), 's4'); for (const q of [-12, -8, 7, 11]) { p.r(cx + q, y + 9, 2, G - y - 9, 's5'); p.r(cx + q + 1, y + 9, 1, G - y - 9, 's3'); }
    door(cx - 5, G - 16, 10, 15, R.wood); { const by = y + (lv === 3 ? 3 : -3); p.r(cx - 5, by, 10, 6, 'u1'); p.r(cx - 4, by, 4, 5, 's5'); p.r(cx, by, 4, 5, 's5'); p.p(cx - 1, by + 1, 's3'); p.p(cx, by + 3, 's3'); }
    const n = lv === 1 ? [[x + 6]] : lv === 2 ? [[x + 6], [x + 14 - 1]] : [[x + 6], [x + 15]]; for (const [q] of n) { win(q, y + 9, 5, 11, { arch: true, frame: 's5' }); win(x + w - (q - x) - 5, y + 9, 5, 11, { arch: true, frame: 's5' }); }
    if (lv > 1) { vines(x, y, 10, 18, 9); lamp(cx - 15, G - 18); lamp(cx + 15, G - 18); }
    if (lv === 3) { for (const s of [-1, 1]) { const X = cx + s * 30; leafy(p, X, G - 5, 5, 5, R.green, 5 + s, { size: 2 }); } }
  } else if (id === 'greenhouse') {
    const glass = lit ? ['#ffe9a8', '#f3d98b', '#d8bf77'] : ['#d6f3ee', '#a9dfdc', '#7cc3cd']; const w = [46, 56, 62][lv - 1], x = cx - (w >> 1), wh = 22, y = G - wh; const fr = lv === 3 ? 's5' : 'g2', fd = lv === 3 ? 's3' : 'g1';
    const pane = (X, Y) => glass[(X + Y * 2) % 17 < 4 ? 0 : hash(X >> 3, Y >> 3, 2) > 0.6 ? 2 : 1];
    for (let j = 0; j < wh; j++) for (let i = 0; i < w; i++) p.p(x + i, y + j, pane(x + i, y + j));
    const rw = (t) => Math.sqrt(1 - (1 - t) * (1 - t)); const rh = lv === 1 ? 15 : 18; for (let j = 0; j < rh; j++) { const hw = Math.round((w / 2 + 2) * (lv === 1 ? 0.35 + 0.65 * (j / rh) : rw((j + 1) / rh) * 0.55 + 0.45 * (j / rh))); for (let i = -hw; i < hw; i++) p.p(cx + i, y - rh + j, i === -hw || i === hw - 1 || j === 0 ? fr : pane(cx + i, y - rh + j)); }
    if (lv === 3) { for (let j = 0; j < 16; j++) { const hw = Math.round(13 * rw((j + 1) / 16)); for (let i = -hw; i < hw; i++) p.p(cx + i, y - rh - 13 + j, i === -hw || i === hw - 1 || i === 0 ? fr : pane(cx + i, j)); } p.r(cx - 14, y - rh + 2, 28, 2, fr); p.r(cx, y - rh - 19, 1, 6, 'y2'); p.r(cx - 1, y - rh - 20, 3, 2, 'y3'); }
    // plants inside
    const r = rnd(lv + 2); for (let i = 0; i < w - 8; i += 7) { const X = x + 4 + i; if (Math.abs(X + 3 - cx) < 7) continue; leafy(p, X + 3, G - 9 - r() * 3, 4, 5 + r() * 3, R.green, i + lv, { size: 1.8 }); p.p(X + 2, G - 12, ['k2', 'y3', 'r2', 'p3'][i % 4]); p.p(X + 5, G - 9, ['y3', 'k3', 'w', 'r3'][i % 4]); }
    for (let i = 0; i <= w; i += lv === 1 ? 11 : 9) p.r(x + Math.min(i, w - 1), y - 1, 1, wh, fr); p.r(x - 2, y - 1, w + 4, 2, fr); p.r(x - 2, y + 1, w + 4, 1, fd); p.r(x, y, 1, wh, fr); p.r(x + w - 1, y, 1, wh, fd); for (const q of lv === 1 ? [-10, 10] : [-18, -9, 9, 18]) p.l(cx + q * 0.5, y - rh + 1, cx + q, y - 1, fr);
    brick(p, x - 1, G - 6, w + 2, 6, R.wood); p.r(x - 1, G - 7, w + 2, 1, 'b4'); p.r(cx - 6, G - 18, 12, 18, fr); p.r(cx - 5, G - 17, 10, 16, pane(cx, 3)); p.r(cx - 5, G - 9, 10, 1, fr); p.r(cx, G - 17, 1, 16, fr); p.p(cx + 2, G - 8, 'y3'); p.r(cx - 7, G - 1, 14, 2, 's3'); m.door = cx; m.lights.push([cx - w / 3, G - 14, 20, 'warm'], [cx + w / 3, G - 14, 20, 'warm']);
    if (lv > 1) { flowers(x + 1, 14, 6); flowers(x + w - 15, 14, 7); p.blit(plant('sunflower'), x + w + 1 - 8, G - 12); }
  } else if (id === 'workshop') {
    const w = [48, 54, 60][lv - 1], x = cx - (w >> 1), wh = 22, y = G - wh; if (lv > 1) chimney(x + 5, y - 32, 24, R.red);
    logs(p, x, y, w, wh); roof(p, x - 5, y - 18, w + 10, 21, lv === 3 ? R.teal : R.amber, { slope: 0.35, sh: 5, sw: 7 }); shade(p, x, y + 3, w, 3);
    const dw = 20, dx = x + 6; p.r(dx - 1, G - 18, dw + 2, 18, 'b1'); p.r(dx, G - 17, dw, 17, lit ? 'y1' : 'b0'); p.r(dx + 2, G - 8, 9, 2, 'b3'); p.r(dx + 3, G - 6, 1, 6, 'b2'); p.r(dx + 9, G - 6, 1, 6, 'b2'); p.r(dx + 4, G - 10, 4, 2, 's3'); p.r(dx + 13, G - 15, 1, 7, 's3'); p.r(dx + 16, G - 15, 1, 6, 'b4'); p.r(dx + 12, G - 9, 3, 2, 'b3'); if (lit) m.lights.push([dx + 10, G - 9, 24, 'warm']); m.door = dx + dw / 2;
    win(x + w - 14, G - 15, 8, 7); { const gx = x + w - 10, gy = y - 7; for (let a = 0; a < 8; a++) p.r(gx - 1 + Math.cos(a * 0.785) * 6, gy - 1 + Math.sin(a * 0.785) * 6, 2, 2, 'y2'); p.e(gx, gy, 5, 5, 'y2'); p.e(gx - 0.6, gy - 0.6, 3.6, 3.6, 'y3'); p.e(gx, gy, 1.8, 1.8, 'b1'); }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3 - j; i++) { const X = x + w - 14 + i * 5 + j * 2.5, Y = G - 4 - j * 4; p.e(X + 2, Y + 2, 2.5, 2.5, 'b3'); p.e(X + 2, Y + 2, 1.4, 1.4, 'b5'); p.p(X + 2, Y + 2, 'b3'); }
    if (lv === 3) { p.r(x + w - 3, y - 34, 2, 28, 'b3'); p.r(x + w - 22, y - 34, 26, 2, 'b3'); p.l(x + w - 3, y - 24, x + w - 14, y - 33, 'b2'); p.r(x + w - 20, y - 32, 1, 9, 's3'); p.r(x + w - 22, y - 23, 5, 5, 'b4'); p.b(x + w - 22, y - 23, 5, 5, 'b1'); lamp(dx + dw + 4, G - 17); }
  } else if (id === 'treehouse') {
    const tc = season === 'winter' ? ['g0', 'g1', '#4a7f68', '#7fae93', '#c4ddd0', 'w'] : season === 'autumn' ? R.amber : R.green; const r = R.wood;
    for (let y = G - 58; y < G; y++) { const t = (y - (G - 58)) / 58, hw = 7 + (t > 0.8 ? (t - 0.8) * 34 : 0); for (let i = -hw; i < hw; i++) { const k = (i + hw) / (hw * 2); p.p(cx + i, y, hash((cx + i) >> 1, y >> 3, 4) > 0.8 ? r[1] : k < 0.25 ? r[3] : k < 0.65 ? r[2] : r[1]); } }
    p.e(cx, G - 9, 4, 6, 'b0'); p.e(cx, G - 8, 3, 5, lit ? 'y2' : 'b1'); m.door = cx + 8;
    leafy(p, cx - 15, G - 64, 15, 13, tc, 3); leafy(p, cx + 15, G - 64, 15, 13, tc, 4); leafy(p, cx, G - 82, 20, 16, tc, 5); if (lv === 3) leafy(p, cx + 4, G - 88, 14, 11, tc, 8);
    const hut = (x, y, w, h, rf) => { plaster(p, x, y, w, h, ['b4', 'b3', 'b5']); for (let i = 0; i < w; i += 4) p.r(x + i, y, 1, h, 'b3'); roof(p, x - 4, y - 11, w + 8, 13, rf, { slope: 0.75 }); shade(p, x, y + 2, w, 2); p.r(x - 5, y + h, w + 10, 3, 'b3'); p.r(x - 5, y + h, w + 10, 1, 'b4'); p.r(x - 5, y + h + 3, w + 10, 1, 'b1'); };
    hut(cx - 12, G - 58, 22, 16, R.red); win(cx - 9, G - 53, 6, 6); p.r(cx + 1, G - 55, 7, 13, 'b1'); p.r(cx + 2, G - 54, 5, 12, 'b2'); p.l(cx - 17, G - 41, cx - 8, G - 30, 'b2'); p.l(cx + 14, G - 41, cx + 7, G - 30, 'b1');
    for (let y = G - 40; y < G; y++) { p.p(cx + 9, y, 'b4'); p.p(cx + 15, y, 'b3'); if (y % 4 === 0) p.r(cx + 9, y, 7, 1, 'b4'); }
    if (lv > 1) { hut(cx - 30, G - 38, 15, 12, R.teal); win(cx - 26, G - 34, 6, 5); p.r(cx - 27, G - 23, 2, 23, 'b2'); p.r(cx - 18, G - 23, 2, 23, 'b2'); p.l(cx - 14, G - 26, cx - 8, G - 30, 'b4'); lamp(cx + 16, G - 48); }
    if (lv === 3) { p.r(cx - 6, G - 88, 14, 7, 'b3'); p.r(cx - 7, G - 89, 16, 2, 'b4'); p.r(cx - 6, G - 83, 14, 2, 'b2'); p.r(cx + 1, G - 101, 1, 13, 'b2'); m.flag = [cx + 2, G - 101, 'r2', 'y3']; const c = ['y3', 'k2', 'u3', 'g4']; for (let i = 0; i < 22; i++) { const X = cx - 22 + i * 2, Y = G - 26 + Math.round(Math.sin((i / 21) * Math.PI) * 5); if (i % 3 === 0 && X < cx - 9) p.r(X, Y, 2, 2, lit ? 'y4' : c[i % 4]); } m.lights.push([cx - 18, G - 22, 16, 'warm']); }
  } else if (id === 'observatory') {
    const w = [32, 34, 36][lv - 1], x = cx - (w >> 1), wh = [30, 42, 48][lv - 1], y = G - wh; for (let j = 0; j < wh; j++) { const e = j > wh - 6 ? 2 : 0; for (let i = -e; i < w + e; i++) { const k = i / w, row = j >> 2, edge = (i + (row % 2) * 4 + 8) % 8 === 7 || j % 4 === 3; const v = 4.3 - k * 1.7 - (k < 0.08 ? 0.8 : 0) - (edge ? 0.9 : 0) + (hash(i >> 3, row, 6) - 0.5) * 0.5; p.p(x + i, y + j, R.stone[Math.max(1, Math.min(5, Math.round(v)))]); } }
    const dc = lv === 1 ? R.teal : lv === 2 ? R.violet : ['p0', '#33407a', '#4568a0', '#6d9dc4', '#a8d4dc', '#e2f6f2']; p.ball(cx, y, w / 2 + 2, w / 2 + 1, dc, { lo: 0, hi: 5 > dc.length - 1 ? dc.length - 1 : 5 }); for (let j = 1; j < w; j++) for (let i = -w; i < w; i++) if (y + j < G && Math.abs(i) <= w / 2 + 2 && j > 1 && j < w / 2 + 2) { const k = (i + w / 2) / w, row = j >> 2; if (Math.abs(i) < w / 2) p.p(cx + i, y + j, R.stone[Math.max(1, Math.min(5, Math.round(4.3 - k * 1.7 - ((i + (row % 2) * 4 + 40) % 8 === 7 || j % 4 === 3 ? 0.9 : 0))))]); else p.p(cx + i, y + j, 0); }
    p.r(cx - (w >> 1) - 3, y - 1, w + 6, 3, 'y2'); p.r(cx - (w >> 1) - 3, y - 1, w + 6, 1, 'y3'); p.r(cx - (w >> 1) - 3, y + 2, w + 6, 1, 'y1');
    p.poly([[cx - 1, y - 2], [cx + 6, y - 2], [cx + 7, y - w / 2 + 3], [cx + 2, y - w / 2]], 'b0'); { const tx = cx + 3, ty = y - 7; for (let i = 0; i < 15; i++) { p.r(tx + i * 0.8, ty - i * 0.8, 4, 4, i > 11 ? 'y3' : i % 5 === 0 ? 'y1' : 's2'); p.p(tx + i * 0.8, ty - i * 0.8, 's4'); } p.r(tx + 13, ty - 14, 3, 3, 'u4'); }
    door(cx - 5, G - 15, 10, 14, R.violet); win(cx - 11, G - 24, 5, 6, { arch: true, frame: 's5' }); win(cx + 7, G - 24, 5, 6, { arch: true, frame: 's5' });
    if (lv > 1) { win(cx - 3, y + 7, 7, 7, { round: true, frame: 'y2' }); lamp(cx - 10, G - 15); lamp(cx + 10, G - 15); const r = rnd(4); for (let i = 0; i < 9; i++) { const a = r() * 6.28, q = r() * 12; const X = cx - 4 + Math.cos(a) * q, Y = y - 9 + Math.sin(a) * q * 0.5; if (p.at(X | 0, Y | 0)) p.p(X, Y, 'y4'); } }
    if (lv === 3) { for (let a = 0; a < 64; a++) { const t = a / 64 * 6.283, X = cx + Math.cos(t) * 25, Y = y - 9 + Math.sin(t) * 6 + Math.cos(t) * -5; if (!(Y < y - 8 && Math.abs(X - cx) < 15)) { p.r(X, Y, 2, 1, 'y3'); p.p(X, Y + 1, 'y1'); } } p.e(cx - 24, y - 4, 2.6, 2.6, 'k2'); p.p(cx - 25, y - 5, 'k4'); p.e(cx + 22, y - 15, 2, 2, 'u3'); p.s(cx - 4, y - w / 2 - 9, ['...yy...', '...YY...', 'yyYYYYyy', '.yYYYYy.', '..yYYy..', '.yYyyYy.', '.yy..yy.', '...yy...'], { y: 'y2', Y: 'y4' }); }
  } else if (id === 'teahouse') { // a teapot you can sit inside
    const rx = [19, 21, 23][lv - 1], ry = [15, 17, 18][lv - 1], cy = G - ry + 1; const c = lv === 3 ? ['u0', 'u1', 'u2', 'u3', 'u5', 'w'] : ['#275a6b', '#368489', '#5db39c', '#a3dcae', 's5', 'w'];
    for (let i = 0; i < 12; i++) p.e(cx - rx - 1 - i * 0.75, cy - 1 - i * 1.15 + (i > 8 ? 1 : 0), 3.6 - i * 0.12, 3, i < 3 ? c[2] : i < 8 ? c[3] : c[4]); m.smoke = [cx - rx - 10, cy - 17];
    for (let a = 0; a < 40; a++) { const t = -1.5 + (a / 39) * 3; const X = cx + rx - 2 + Math.cos(t) * 9, Y = cy - 1 + Math.sin(t) * 9; p.e(X, Y, 2.2, 2.2, c[2]); p.p(X - 1, Y - 1, c[3]); }
    p.ball(cx, cy, rx, ry, c, { lo: 1, hi: 5 }); for (let i = -rx + 3; i < rx - 3; i += 5) { p.p(cx + i, cy - 3, 'k2'); p.p(cx + i + 1, cy - 4, 'k3'); p.p(cx + i + 1, cy - 2, 'k3'); p.p(cx + i + 2, cy - 3, 'k2'); p.p(cx + i + 1, cy - 3, 'y3'); p.p(cx + i + 3, cy - 2, 'g3'); }
    p.r(cx - 11, cy - ry - 1, 22, 3, c[2]); p.r(cx - 11, cy - ry - 1, 22, 1, c[4]); roof(p, cx - 15, cy - ry - 11, 30, 11, R.red, { slope: 0.85, ridge: false }); p.e(cx, cy - ry - 13, 3, 3, 'y2'); p.p(cx - 1, cy - ry - 14, 'y4');
    p.r(cx - rx + 3, G - 2, rx * 2 - 6, 2, 'b2'); door(cx - 5, G - 15, 10, 14, R.wood); win(cx - 15, cy - 1, 6, 6, { round: true, frame: 'b2' }); win(cx + 9, cy - 1, 6, 6, { round: true, frame: 'b2' });
    if (lv > 1) { const tx = Rr - 8; p.r(tx, G - 20, 1, 20, 'b2'); roof(p, tx - 9, G - 25, 19, 7, ['r1', 'r2', 's5', 'r3', 's5'], { slope: 0.8, sw: 4, sh: 8, ridge: false }); p.r(tx - 6, G - 8, 13, 2, 'b4'); p.r(tx - 6, G - 6, 13, 1, 'b2'); p.r(tx - 4, G - 10, 2, 2, 's5'); p.r(tx + 3, G - 10, 2, 2, 's5'); lamp(cx + 8, G - 17); }
    if (lv === 3) { flowers(L - 4, 14, 3); for (const X of [cx - 9, cx + 9]) { p.r(X, cy - ry + 1, 1, 2, 'b0'); p.e(X, cy - ry + 5, 2.6, 2.6, 'r2'); p.r(X - 1, cy - ry + 4, 1, 2, lit ? 'y4' : 'r4'); m.lights.push([X, cy - ry + 5, 12, 'warm']); } }
  } else if (id === 'lodge') { // an A-frame expedition hall
    const hw = [27, 30, 32][lv - 1], h = [48, 54, 58][lv - 1], ox = lv === 1 ? 0 : -6; const X = cx + ox; for (let j = 0; j < h; j++) { const q = Math.round(((j + 2) / h) * hw), y = G - h + j; for (let i = -q; i <= q; i++) { const e = q - Math.abs(i); let c; if (e < 6) { const k = (j + (i < 0 ? 0 : 2)) % 4; c = k === 0 ? 'g4' : k === 3 ? 'g1' : i < 0 ? 'g3' : 'g2'; } else c = j % 4 === 0 ? 'b4' : j % 4 === 3 ? 'b2' : 'b3'; p.p(X + i, y, c); } }
    p.r(X - hw - 1, G - 3, 5, 3, 'b2'); p.r(X + hw - 3, G - 3, 5, 3, 'b2'); p.r(X - 14, G - 22, 29, 2, 'b1'); p.r(X - 14, G - 23, 29, 1, 'b4'); win(X - 4, G - 36, 9, 9, { frame: 'b5' }); door(X - 6, G - 17, 12, 16, R.green); win(X - 16, G - 14, 6, 6); win(X + 11, G - 14, 6, 6);
    p.e(X, G - h + 13, 4, 4, 'y2'); p.e(X, G - h + 13, 3, 3, 's5'); p.l(X, G - h + 11, X, G - h + 15, 'r2'); p.p(X, G - h + 15, 'u1');
    if (lv > 1) { const tx = Rr - 13; logs(p, tx - 7, G - 38, 16, 38); roof(p, tx - 11, G - 52, 24, 16, R.red, { slope: 0.65 }); win(tx - 2, G - 32, 6, 7); win(tx - 2, G - 15, 6, 6); lamp(X + 9, G - 20); flag(tx + 1, G - 64, 'g3', 'y3'); }
    if (lv === 3) { const bx = L + 1, by = G - 66; p.e(bx + 1, by, 10, 11, 'r2'); for (let i = -9; i < 10; i++) for (let j = -11; j < 11; j++) if ((i * i) / 100 + (j * j) / 121 < 1) p.p(bx + 1 + i, by + j, [ 'r3', 's5', 'y3', 's5', 'r2'][Math.min(4, Math.floor((i + 9) / 4))]); p.l(bx - 5, by + 10, bx - 2, by + 17, 'b2'); p.l(bx + 7, by + 10, bx + 4, by + 17, 'b2'); p.r(bx - 2, by + 17, 7, 5, 'b3'); p.r(bx - 2, by + 17, 7, 1, 'b5'); for (let y = by + 22; y < G - 3; y += 2) p.p(bx + 1, y, 'b4'); p.r(L - 4, G - 5, 16, 3, 'r2'); p.r(L - 5, G - 6, 18, 1, 'r3'); }
  } else if (id === 'market') {
    const stall = (x, w, ca, cb, goods) => { p.r(x, G - 30, 2, 30, 'b2'); p.r(x + w - 2, G - 30, 2, 30, 'b1'); p.r(x + 2, G - 24, w - 4, 14, 'b1'); p.r(x + 2, G - 24, w - 4, 2, 'b0'); p.r(x - 1, G - 13, w + 2, 3, 'b4'); p.r(x, G - 10, w, 10, 'b3'); for (let i = 3; i < w; i += 5) p.r(x + i, G - 10, 1, 10, 'b2'); p.r(x, G - 1, w, 1, 'b1'); for (let i = 0; i + 5 < w; i += 6) { const c = goods[(i / 6) % goods.length | 0]; p.r(x + 1 + i, G - 14, 5, 2, 'b3'); p.r(x + 1 + i, G - 17, 5, 3, c[0]); p.p(x + 2 + i, G - 17, c[1]); p.p(x + 4 + i, G - 16, c[1]); } for (let j = 0; j < 13; j++) { const e = Math.round(j * 0.35); for (let i = -e; i < w + e; i++) { const k = Math.floor((i + 40) / 5) % 2; const sc = j > 10 && (i + 40) % 5 === (j > 11 ? 0 : 4); if (!sc || j < 11) p.p(x + i, G - 42 + j, j === 0 ? 's5' : j > 9 ? (k ? ca[1] : cb[1]) : k ? ca[0] : cb[0]); } } };
    const goods = [['r2', 'r4'], ['g3', 'g5'], ['y2', 'y4'], ['p2', 'p4'], ['r3', 'y3']];
    if (lv === 1) stall(cx - 18, 36, ['r2', 'r1'], ['s5', 's4'], goods); else { stall(cx - 35, 32, ['r2', 'r1'], ['s5', 's4'], goods); stall(cx + 3, 32, ['u2', 'u1'], ['s5', 's4'], goods.slice().reverse()); } m.door = cx; p.r(cx - 3, G - 8, 0, 0, 'b0');
    if (lv === 3) { p.r(cx - 1, G - 56, 2, 56, 'b2'); p.e(cx, G - 57, 2.5, 2.5, 'y3'); const c = ['y3', 'k2', 'u3', 'g4', 'r3']; for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const X = cx + s * (2 + i * 3.6), Y = G - 53 + i * 0.9 + Math.sin(i / 9 * 3.14) * 4; p.p(X, Y, 'b2'); p.r(X - 1, Y + 1, 3, 2, c[i % 5]); p.p(X, Y + 3, c[i % 5]); } } m.lights.push([cx - 14, G - 20, 20, 'warm'], [cx + 14, G - 20, 20, 'warm']);
  } else if (id === 'windmill') {
    const bw = [15, 16, 17][lv - 1], tw = 10, wh = [44, 50, 54][lv - 1], y = G - wh; for (let j = 0; j < wh; j++) { const hw = tw + (bw - tw) * (j / wh); for (let i = -hw; i < hw; i++) { const k = (i + hw) / (hw * 2); const c = lv === 1 ? R.wood : ['s1', 's2', 's3', 's4', 's5', 's5']; const v = (lv === 1 ? 3.7 : 4.6) - k * 1.6 - (lv === 1 && j % 4 === 3 ? 1 : 0) + (hash((cx + i) >> 1, j >> 1, 3) - 0.5) * 0.4; p.p(cx + i, y + j, c[Math.max(1, Math.min(5, Math.round(v)))]); } }
    stone(p, cx - bw, G - 7, bw * 2, 7); p.ball(cx, y, tw + 3, 12, lv === 3 ? R.violet : R.red, { lo: 0, hi: 4 }); for (let j = 1; j < 14; j++) for (let i = -16; i < 16; i++) { if (j > 2) { const hw = tw + (bw - tw) * (j / wh); if (Math.abs(i + 0.5) > hw) p.p(cx + i, y + j, 0); else { const k = (i + hw) / (hw * 2); p.p(cx + i, y + j, lv === 1 ? R.wood[Math.round(3.7 - k * 1.6)] : ['s1', 's2', 's3', 's4', 's5', 's5'][Math.round(4.6 - k * 1.6)]); } } } p.r(cx - tw - 3, y + 1, tw * 2 + 6, 2, 'b2');
    door(cx - 4, G - 14, 8, 13, R.wood); win(cx - 3, y + 20, 6, 6); if (lv > 1) { p.r(cx - bw - 2, G - 22, bw * 2 + 4, 2, 'b3'); for (let i = -bw - 2; i < bw + 2; i += 4) p.r(cx + i, G - 25, 1, 4, 'b4'); p.r(cx - bw - 2, G - 26, bw * 2 + 4, 1, 'b4'); lamp(cx + 9, G - 17); } if (lv === 3) { flowers(cx - 22, 9, 3); flowers(cx + 14, 9, 4); }
    m.sails = [cx, y + 3, 24 + lv * 2, lv];
  }
  p.outline('b0'); if (season === 'winter') p.snow(3, lv); m.img = p.canvas(); m.px = p; return m;
}
// Rotating windmill sails: eight steps cover a quarter turn.
export function sails(r, lv, step) {
  const S = r * 2 + 4, p = new Px(S, S), c = S / 2; const cl = lv === 1 ? ['s5', 's4'] : lv === 2 ? ['r3', 's5'] : ['p3', 'y4'];
  for (let k = 0; k < 4; k++) { const a = (k + step / 8) * 1.5708, ca = Math.cos(a), sa = Math.sin(a); for (let t = 5; t < r; t += 0.5) for (let q = 0; q < 6; q += 0.5) { const x = c + ca * t - sa * q, y = c + sa * t + ca * q; p.p(x, y, q < 1 ? 'b2' : (Math.floor(t / 4) + (q > 3 ? 1 : 0)) % 2 ? cl[0] : cl[1]); } }
  p.outline('b1'); p.e(c, c, 2.6, 2.6, 'y2'); p.p(c - 1, c - 1, 'y4'); return p.canvas();
}
