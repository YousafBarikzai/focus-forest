// World generation: terrain is painted per pixel from smooth fields, so shorelines and paths stay organic.
import { Px, P, R, cv, u32, mix, mul, hash, noise, bayer, rnd } from './px.js';
import { tree, bush, rock, plant } from './nature.js';

export const T = 16;
const G = { // ground tones: shade, base, light, highlight, tuft, flower colours
  spring: ['#58a056', '#74b65f', '#8ec868', '#b3dd83', '#3f8a50', ['k3', 'w', 'y3', 'p3']], summer: ['#4f9651', '#69ab59', '#82be61', '#a6d275', '#3a7d4f', ['w', 'y3', 'k2', 'u3']],
  autumn: ['#93893f', '#ab9c49', '#c2ae57', '#dac673', '#786f38', ['r3', 'y2', 'r2', 'y3']], winter: ['#b4cdd8', '#d3e5ea', '#e8f4f4', '#ffffff', '#8fb2b4', ['u4', 'w', 'u5', 'u4']],
  bamboo: ['#3f8a5e', '#55a06a', '#6fb574', '#9ad08a', '#2f7352', ['w', 'g5', 'k3', 'y4']], hollow: ['#a8703a', '#c08844', '#d5a153', '#ecc277', '#8b5632', ['r2', 'r3', 'y3', 'r1']], star: ['#2f3a72', '#3b4a86', '#4a5e9a', '#6f8cc0', '#27305f', ['y4', 'p4', 'u4', 'p3']], crystal: ['#3b3558', '#4a4468', '#5b567c', '#7a789c', '#2f2a48', ['u4', 'p3', 'u5', 'p4']],
};
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); const x = ax + dx * t - px, y = ay + dy * t - py; return Math.sqrt(x * x + y * y); }

export const MAPS = {
  home: { w: 46, h: 48, name: 'Woodland Kingdom', trees: ['oak', 'birch', 'pine', 'oak'], north: 'mountain', stream: [[32, 8, 1.1], [32, 13, 1.25], [30.4, 17, 1.3], [31, 21, 1.3], [28.6, 26, 1.35], [23, 30, 1.4], [17, 33.5, 1.6], [10, 37.5, 1.5], [5, 41, 1.4], [-1, 43, 1.4]], ponds: [[14.5, 34.2, 4.6, 3.1], [36.5, 38, 3, 2]], bridge: { x: 28, y: 19, w: 5 }, start: [20, 19], gates: [{ k: 'hollow', x: 14, y: 10.5, to: 'hollow' }, { k: 'fest', x: 21, y: 10.6 }] },
  hollow: { w: 22, h: 22, name: 'Fern Hollow', trees: ['oak', 'birch', 'oak', 'pine'], north: 'cliff', weather: 'motes', stream: [[14, 7, 1.1], [13.6, 10, 1.2]], ponds: [[13, 12, 3.6, 2.5]], start: [5, 9], gates: [{ k: 'hollow', x: 5, y: 7.4, to: 'home' }], spots: [], chest: [16, 16, 'satchel'], props: [['log', 5, 13], ['mushrooms', 8, 16], ['mushrooms', 17, 13], ['stump', 9, 9], ['jar', 7, 12], ['jar', 18, 15], ['t_willow', 3, 16], ['mushrooms', 14, 17]] },
  autumn: { w: 44, main: 30, bridge: { x: 5, y: 16, w: 3 }, glade: [36.5, 15, 5, 5.2], tunnel: 16, vista: [24, 25], gates: [{ k: 'cave', x: 25, y: 7.1, to: 'cave:autumn' }], h: 32, name: 'Autumn Hollow', ground: 'hollow', trees: ['maple', 'maple', 'birch', 'oak'], season: 'autumn', north: 'cliff', weather: 'leaves', stream: [[8, 7, 0.9], [9, 12, 1], [6, 17, 1.1], [7, 22, 1.2], [3, 27, 1.3], [-1, 29, 1.3]], ponds: [[8, 21, 2.6, 2], [39.3, 18.4, 1.9, 1.3]], start: [15, 27], spots: [[21, 11], [5, 12], [25, 22], [12, 15], [17, 20], [37, 13]], npc: [16, 16], props: [['pumpkinlamp', 13, 18], ['pumpkins', 19, 17], ['pumpkins', 20, 17], ['log', 22, 20], ['bench', 14, 13], ['mushrooms', 24, 16], ['campfire', 18, 14], ['mushrooms', 10, 25], ['t_apple', 33, 12], ['t_apple', 39, 13], ['t_apple', 34, 18], ['harvestcart', 36, 11], ['crates', 38, 11], ['pumpkins', 35, 15]] },
  bamboo: { w: 44, main: 30, bridge: { x: 21, y: 17, w: 3 }, glade: [37, 14.5, 5, 5.6], tunnel: 17, vista: [3, 18], gates: [{ k: 'cave', x: 9, y: 7.1, to: 'cave:bamboo' }], falls: [[37.5, 1.1]], h: 32, name: 'Bamboo Grove', ground: 'bamboo', trees: ['bamboo', 'bamboo', 'bamboo', 'pine'], season: 'summer', north: 'cliff', weather: 'mist', stream: [[22, 7, 0.9], [21, 12, 1.1], [23, 16, 1.2], [20, 21, 1.2], [23, 26, 1.2], [22, 33, 1.3]], ponds: [[19, 20, 3.4, 2.4], [37.5, 10.4, 3.6, 2.5]], start: [13, 27], spots: [[19, 24.5], [26, 13], [7, 12], [12, 20], [5, 23], [34, 18]], npc: [13, 14], props: [['bamboospout', 10, 13], ['lantern', 15, 13], ['bridge', 0, 0], ['bench', 9, 18], ['rock', 16, 17], ['lantern', 10, 23], ['stump', 7, 16], ['lantern', 33, 13], ['bench', 36, 15], ['bamboospout', 40, 14], ['rock', 34, 11], ['stump', 39, 17]] },
  snow: { w: 44, main: 30, glade: [36.5, 16, 5, 5], tunnel: 17, vista: [4, 23], gates: [{ k: 'cave', x: 24, y: 7.1, to: 'cave:snow' }], steam: [37.5, 16.2], h: 32, name: 'Snowfall Village', ground: 'winter', trees: ['snowpine', 'snowpine', 'pine', 'birch'], season: 'winter', north: 'cliff', weather: 'snow', stream: [], ponds: [[8, 21, 3.4, 2.4], [37.5, 16.2, 2.8, 2]], start: [15, 27], spots: [[23, 10], [6, 12], [25, 21], [13, 19], [6, 26], [34, 13]], npc: [17, 16], houses: [['cottage', 13, 10, 2], ['cottage', 20, 15, 1], ['teahouse', 6, 13, 2]], props: [['snowpip', 12, 16], ['lantern', 18, 12], ['campfire', 15, 17], ['lantern', 11, 20], ['crates', 24, 18], ['bench', 13, 22], ['lantern', 34, 19], ['bench', 36, 19], ['rock', 40, 14], ['snowpip', 39, 19], ['lantern', 40, 18]] },
  star: { w: 44, main: 30, bridge: { x: 20, y: 13, w: 4 }, glade: [36.5, 14.5, 5, 5.4], tunnel: 15, vista: [25, 27], gates: [{ k: 'cave', x: 13, y: 7.1, to: 'cave:star' }], h: 32, name: 'Starlight Valley', ground: 'star', trees: ['star', 'star', 'pine', 'star'], season: 'summer', north: 'cliff', weather: 'fireflies', dark: 0.75, water: 'night', stream: [[24, 7, 0.9], [23, 13, 1.1], [18, 17, 1.2], [11, 19, 1.3], [5, 24, 1.3], [-1, 25, 1.3]], ponds: [[11, 19, 3.2, 2.2], [35, 11.6, 1.8, 1.2]], start: [16, 27], spots: [[8, 12], [25, 20], [14, 13], [21, 24], [5, 28], [38, 12]], npc: [17, 21], props: [['starlamp', 14, 23], ['starlamp', 20, 20], ['telescope', 22, 17], ['bench', 18, 24], ['starlamp', 10, 14], ['crystals', 26, 15], ['starlamp', 33, 13], ['starlamp', 40, 15], ['crystals', 35, 17], ['crystals', 38, 17], ['starlamp', 36, 14]] },
  crystal: { w: 44, main: 30, glade: [36.5, 14, 5, 5.2], tunnel: 15, vista: [25, 24], gates: [{ k: 'cave', x: 18, y: 7.1, to: 'cave:crystal' }], h: 30, name: 'Crystal Caverns', ground: 'crystal', trees: ['crystal', 'crystal', 'crystal'], season: 'summer', north: 'cliff', weather: 'motes', dark: 0.8, water: 'night', stream: [], ponds: [[20, 17, 4.2, 2.8], [7, 22, 2.4, 1.8], [36.5, 13, 2.2, 1.5]], start: [14, 25], spots: [[8, 11], [24, 12], [20, 21.5], [5, 18], [14, 15], [38, 16]], npc: [13, 19], props: [['crystals', 10, 15], ['crystals', 23, 21], ['lantern', 16, 13], ['rock', 9, 19], ['rock', 17, 24], ['crystals', 18, 11], ['crystals', 33, 12], ['crystals', 39, 11], ['crystals', 34, 17], ['crystals', 40, 14], ['crystals', 36, 18]] },
};
// Woodland plots open with the original six habitat stages.
const PLOTS = [[20.5, 18.5, 1.18], [7.5, 20, 1], [9, 32, 1], [38, 18, 1.05], [36, 33, 1.08], [20, 41, 1.05]];

export class World {
  constructor(id, season = 'summer') {
    this.id = id; this.def = MAPS[id]; this.w = this.def.w; this.h = this.def.h; this.W = this.w * T; this.H = this.h * T; this.season = this.def.season || season;
    this.tone = G[this.def.ground || this.season]; this.path = {}; this.stage = 5; this.top = this.def.north === 'mountain' ? 9.6 : 6.6; // first playable row
    const n = this.w * this.h; this.water = new Uint8Array(n); this.plot = new Uint8Array(n); this.edge = new Uint8Array(n);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const i = y * this.w + x, cx = x + 0.5, cy = y + 0.5; this.water[i] = this.wd(cx * T, cy * T) < 3 ? 1 : 0;
      const wob = (noise(x * 0.5, y * 0.5, 3) - 0.5) * 1.8; const M = this.def.main; if (M) { const [gx, gy, rx, ry] = this.def.glade; const inM = cx < M - 2.2 + wob, inG = Math.hypot((cx - gx) / rx, (cy - gy) / ry) < 1 + wob * 0.08, tun = y === this.def.tunnel && cx > M - 5 && cx < gx; this.edge[i] = cy < this.top + 0.5 || cx < 2.2 + wob || cy > this.h - 2 + wob * 0.6 || !(inM || inG || tun) ? 1 : 0; continue; }
      this.edge[i] = cx < 2.2 + wob || cx > this.w - 2.2 + wob || cy > this.h - 2 + wob * 0.6 || cy < this.top + 0.5 ? 1 : 0;
      if (id === 'home') { let b = 0, bd = 1e9; const east = this.eastOf(cx, cy); PLOTS.forEach(([px, py, k], q) => { if ((q >= 3) !== east) return; const dd = Math.hypot(cx - px + (noise(x * 0.35, y * 0.35, 8) - 0.5) * 3, (cy - py) * 1.05 + (noise(x * 0.35, y * 0.35, 9) - 0.5) * 3) / k; if (dd < bd) { bd = dd; b = q; } }); this.plot[i] = b; }
    }
    this.dim = new Float32Array(n); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { let a = 0; for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) a += this.inside(x + k, y + j) ? this.edge[(y + j) * this.w + x + k] : 1; this.dim[y * this.w + x] = a / 9; }
    this.ground = cv(this.W, this.H); this.gx = this.ground.getContext('2d'); this.natural = this.makeTrees();
  }
  eastOf(cx, cy) { // which side of the stream a point is on
    const s = this.def.stream; for (let i = 0; i + 1 < s.length; i++) { const [ax, ay] = s[i], [bx, by] = s[i + 1]; if (cy >= ay && cy < by) { const x = ax + ((cy - ay) / (by - ay)) * (bx - ax); return cx > x; } } return cy > s[s.length - 1][1] - 1 ? true : cx > s[0][0];
  }
  wd(px, py) { // signed distance to water in pixels, negative inside
    let dd = 1e9; const s = this.def.stream; const wob = (noise(px / 13, py / 13, 21) - 0.5) * 9 + (noise(px / 5, py / 5, 22) - 0.5) * 3;
    for (let i = 0; i + 1 < s.length; i++) { const a = s[i], b = s[i + 1]; dd = Math.min(dd, segDist(px, py, a[0] * T, a[1] * T, b[0] * T, b[1] * T) - ((a[2] + b[2]) / 2) * T); }
    for (const [x, y, rx, ry] of this.def.ponds) { const q = Math.hypot((px / T - x) / rx, (py / T - y) / ry); dd = Math.min(dd, (q - 1) * Math.min(rx, ry) * T); }
    return dd + wob;
  }
  idx(x, y) { return y * this.w + x; }
  inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  open(x, y) { return this.inside(x, y) && !this.edge[this.idx(x, y)] && this.plot[this.idx(x, y)] <= this.stage; }
  isWater(x, y) { return this.inside(x, y) && !!this.water[this.idx(x, y)]; }
  // tiles Pip could stand on, ignoring anything built
  walkable(x, y) { return this.open(x, y) && (!this.water[this.idx(x, y)] || !!this.crossing(x, y)); }
  crossing(x, y) { return this.path[`${x},${y}`] === 'bridge' || (this.def.bridge && this.bridgeOn && this.onBridge(x, y)); }
  onBridge(x, y) { const b = this.def.bridge; return y >= b.y && y < b.y + 1 && x >= b.x && x < b.x + b.w; }

  makeTrees() { // woodland boundary, locked thickets and a few wild trees
    const out = [], r = rnd(this.id.length * 77 + 5), kinds = this.def.trees; const sp = this.id === 'crystal' ? 1.5 : 1.35;
    for (let y = this.top - 1; y < this.h + 2; y += sp * 0.8) for (let x = -0.5 + ((Math.round(y / (sp * 0.8)) % 2) * sp) / 2; x < this.w + 1; x += sp) {
      const jx = x + (r() - 0.5) * 0.7, jy = y + (r() - 0.5) * 0.5; const tx = Math.floor(jx), ty = Math.floor(jy - 0.1); const inb = this.inside(tx, ty); const edge = !inb || this.edge[this.idx(tx, ty)]; const k = r(), v = (r() * 3) | 0, kr = r();
      if (this.wd(jx * T, jy * T) < 9) continue; if (this.def.gates?.some((q) => Math.abs(jx - q.x) < 2.5 && jy > q.y - 0.9 && jy < q.y + 2.4)) continue; const plot = inb ? this.plot[this.idx(tx, ty)] : 0; const north = jy < this.top + 1;
      if (this.def.north === 'mountain' && north && Math.abs(jx - 32) < 2.4) continue;
      const kind = kinds[(kr * kinds.length) | 0];
      if (edge) out.push({ x: jx * T, y: jy * T, k: k < 0.13 ? 'bush' : north && this.id === 'home' ? 'pine' : kind, v, plot: -1 });
      else if (this.id === 'home' && plot > 0 && k < 0.62) out.push({ x: jx * T, y: jy * T, k: k < 0.16 ? 'bush' : kind, v, plot });
      else if (this.id !== 'home' && !(this.def.main && tx > this.def.main - 6) && ![this.def.vista, this.def.chest].some((q) => q && Math.hypot(q[0] + 1 - jx, q[1] + 0.5 - jy) < 2.6) && noise(jx * 0.42, jy * 0.42, 5) > 0.62 && k < 0.75 && ![...this.def.spots, ...(this.def.npc ? [this.def.npc] : []), this.def.start, ...this.def.props.map((p) => [p[1], p[2]]), ...(this.def.houses || []).map((h) => [h[1] + 2, h[2] + 1.5])].some(([sx, sy]) => Math.hypot(sx + 0.5 - jx, sy + 0.5 - jy) < 2.4)) out.push({ x: jx * T, y: jy * T, k: k < 0.15 ? 'bush' : kind, v, plot: -1, solid: [tx, ty] });
    }
    return out;
  }
  sprite(t) { const key = `${t.k}|${t.v}|${this.season}`; this.sp ||= new Map(); let s = this.sp.get(key); if (!s) { const p = t.k === 'bush' ? bush(this.id === 'star' ? 'winter' : this.season, t.v, t.v === 1 ? 'r2' : null) : tree(t.k, this.season, t.v); const mk = (o) => p.shear((y) => Math.round(o * Math.max(0, 1 - y / (p.h * 0.72)) * 1.4)).canvas(); s = t.k === 'bush' || t.k === 'crystal' ? [p.canvas()] : [p.canvas(), mk(1), p.canvas(), mk(-1)]; if (s.length > 1) s[2] = s[0]; this.sp.set(key, s); } return s; }

  // ------------------------------------------------------------ painting
  paint(x0 = 0, y0 = 0, x1 = this.W, y1 = this.H) {
    x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(this.W, x1 | 0); y1 = Math.min(this.H, y1 | 0); const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return;
    const im = this.gx.createImageData(w, h), out = new Uint32Array(im.data.buffer); const [sh, ba, li, hi] = this.tone.map((c) => (Array.isArray(c) ? 0 : u32(c)));
    const winter = this.tone === G.winter; const bankTop = u32(winter ? '#8a94a8' : this.id === 'star' ? '#3a2f5e' : this.id === 'crystal' ? '#2b2644' : 'b3'), bankLow = u32(winter ? '#66718c' : this.id === 'star' ? '#2a2148' : this.id === 'crystal' ? '#211c38' : 'b1');
    const wdc = new Float32Array(w * (h + 7)); for (let y = -7; y < h; y++) for (let x = 0; x < w; x++) wdc[(y + 7) * w + x] = this.wd(x0 + x, y0 + y);
    const X0 = this.id === 'star' ? ['#5a5890', '#44457c', '#7a78b0', '#8f9cd0'] : this.id === 'crystal' ? ['#615a86', '#524b74', '#8480aa', '#9ad0e0'] : winter ? ['#cfe0ea', '#bcd2df', '#f4fbfb', '#8ea6bd'] : this.id === 'autumn' ? ['#dcb06a', '#b98a4a', '#efcf92', '#8b6a4a'] : ['#dcc791', '#b9b26c', '#efe0b2', '#a89a86']; const sand = X0.map((c) => u32(c)); const deep = mul(sh, 0.86), litter = (this.id === 'star' || this.id === 'crystal' ? ['#5a6cb0', '#6a5a9a', '#7f8fd0'] : winter ? ['#9ab8c8', '#ffffff', '#a8c4d0'] : ['#8a6a3a', '#a8803f', '#6f9a4a']).map((c) => u32(c));
    const topPx = this.top * T; const cliff = !!this.def.north;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = x0 + x, Y = y0 + y, o = y * w + x; const d = wdc[(y + 7) * w + x];
      if (d < 0 && Y > topPx - 6) { // water: transparent, with an earth bank under the north lip
        let up = 0; for (let k = 1; k <= 6; k++) if (wdc[(y + 7 - k) * w + x] >= 0) { up = k; break; }
        if (up && up <= 5) out[o] = up <= 2 ? bankTop : up <= 4 ? bankLow : u32('u0'); else if (d < -15 && bayer(X, Y) > 0.35) out[o] = 0x4a8e5533 >>> 0; else if (d < -11 && bayer(X, Y) > 0.72) out[o] = 0x4a8e5533 >>> 0; else if (d > -2.2) out[o] = u32('u4'); else if (d > -3.4 && bayer(X, Y) > 0.5) out[o] = u32('u3');
        continue;
      }
      const wx = X + noise(X / 19, Y / 19, 6) * 26, wy = Y + noise(X / 19, Y / 19, 7) * 26; const big = noise(wx / 40, wy / 30, 1), mid = noise(wx / 11, wy / 9, 2), fine = hash(X, Y, 4); const fx = X / T - 0.5, fy = Y / T - 0.5, ix = Math.max(0, Math.min(this.w - 2, fx | 0)), iy = Math.max(0, Math.min(this.h - 2, fy | 0)), qx = Math.max(0, Math.min(1, fx - ix)), qy = Math.max(0, Math.min(1, fy - iy)), D = this.dim, di = iy * this.w + ix; const wood = (D[di] * (1 - qx) + D[di + 1] * qx) * (1 - qy) + (D[di + this.w] * (1 - qx) + D[di + this.w + 1] * qx) * qy;
      let v = big * 0.62 + mid * 0.38 + (bayer(X, Y) - 0.5) * 0.09 - wood * 0.34; let c = v < 0.3 ? sh : v < 0.57 ? ba : v < 0.78 ? li : hi; if (fine > 0.985) c = sh; else if (fine < 0.012) c = hi;
      if (wood > 0.3 && v < 0.24 + (bayer(X, Y) - 0.5) * 0.12) { c = deep; if (fine > 0.95) c = litter[(fine * 1000 | 0) % 3]; }
      if (d < 9 && d >= 0) { const q = d + (mid - 0.5) * 7 + (bayer(X, Y) - 0.5) * 2; if (q < 1.6) c = sand[2]; else if (q < 4.2) c = fine > 0.93 ? sand[3] : sand[0]; else if (q < 6) c = sand[1]; else if (q < 7.4) c = sh; } out[o] = c;
    }
    // tufts and tiny flowers on a jittered grid
    const cell = 9, put = (X, Y, c) => { const xx = X - x0, yy = Y - y0; if (xx >= 0 && yy >= 0 && xx < w && yy < h && wdc[(yy + 7) * w + xx] > 2) out[yy * w + xx] = u32(c); };
    const tuft = this.tone[4], fl = this.tone[5];
    for (let cy = Math.floor(y0 / cell) - 1; cy <= y1 / cell; cy++) for (let cx = Math.floor(x0 / cell) - 1; cx <= x1 / cell; cx++) {
      const h1 = hash(cx, cy, 31), X = Math.floor(cx * cell + hash(cx, cy, 32) * cell), Y = Math.floor(cy * cell + hash(cx, cy, 33) * cell); if (Y < topPx + 4) continue; const lush = noise(cx * 0.24, cy * 0.24, 34);
      if (h1 < 0.3) { put(X, Y, tuft); put(X + 1, Y - 1, tuft); put(X - 1, Y - 1, tuft); put(X + 2, Y - 2, this.tone[3]); put(X, Y - 2, this.tone[3]); } else if (h1 < 0.37) { put(X, Y, tuft); put(X + 2, Y, tuft); put(X + 1, Y - 1, this.tone[3]); }
      else if (h1 > 0.9 && lush > 0.52) { const c = fl[(hash(cx, cy, 35) * fl.length) | 0]; put(X, Y - 1, c); put(X - 1, Y, c); put(X + 1, Y, c); put(X, Y + 1, c); put(X, Y, c === 'y3' ? 'w' : 'y3'); put(X, Y + 2, tuft); }
      else if (h1 > 0.875) { put(X, Y, 's3'); put(X + 1, Y, 's4'); put(X, Y + 1, 's2'); put(X + 1, Y + 1, 's2'); }
    }
    this.paintPaths(out, x0, y0, w, h, wdc);
    if (cliff && y0 < topPx + 14) this.paintNorth(out, x0, y0, w, h);
    this.gx.putImageData(im, x0, y0);
  }
  paintPaths(out, x0, y0, w, h, wdc) {
    const keys = this.path, SOFT = { meadow: 1, tallgrass: 1, sand: 1, moss: 1 }; const tx0 = Math.floor(x0 / T) - 1, ty0 = Math.floor(y0 / T) - 1;
    for (let ty = ty0; ty <= (y0 + h) / T + 1; ty++) for (let tx = tx0; tx <= (x0 + w) / T + 1; tx++) {
      const kind = keys[`${tx},${ty}`]; if (!kind || kind === 'bridge') continue; const nb = (a, b) => { const k = keys[`${tx + a},${ty + b}`]; return k && k !== 'bridge' && (SOFT[kind] || SOFT[k] ? k === kind : (k === 'stepping') === (kind === 'stepping')); };
      for (let y = -3; y < T + 3; y++) for (let x = -3; x < T + 3; x++) {
        const X = tx * T + x, Y = ty * T + y, xx = X - x0, yy = Y - y0; if (xx < 0 || yy < 0 || xx >= w || yy >= h || wdc[(yy + 7) * w + xx] < 1) continue; const own = keys[`${Math.floor(X / T)},${Math.floor(Y / T)}`]; if (own && own !== 'bridge' && (x < 0 || y < 0 || x >= T || y >= T)) continue;
        if (kind === 'stepping') { const q = Math.hypot((x - 4.6 - hash(tx, ty, 1) * 2) / 4, (y - 5) / 3.2), q2 = Math.hypot((x - 10.5) / 3.8, (y - 11.6) / 3); const m = Math.min(q, q2); if (m < 1) out[yy * w + xx] = u32(m > 0.78 ? 's2' : (q < q2 ? y < 4 : y < 11) ? 's5' : 's4'); else if (m < 1.3 && y > 6) out[yy * w + xx] = mul(out[yy * w + xx], 0.8); continue; }
        // rounded distance to the open sides
        let ex = 0, ey = 0; if (x < 2.5 && !nb(-1, 0)) ex = 2.5 - x; if (x > T - 3.5 && !nb(1, 0)) ex = x - T + 3.5; if (y < 2.5 && !nb(0, -1)) ey = 2.5 - y; if (y > T - 3.5 && !nb(0, 1)) ey = y - T + 3.5;
        const cx = x < 5 && !nb(-1, 0), cx2 = x > T - 6 && !nb(1, 0), cy = y < 5 && !nb(0, -1), cy2 = y > T - 6 && !nb(0, 1); let dd = Math.max(ex, ey); if ((cx || cx2) && (cy || cy2)) dd = Math.hypot(cx ? 5 - x : x - T + 6, cy ? 5 - y : y - T + 6) - 2.6;
        dd += (noise(X / 4, Y / 4, 51) - 0.5) * 3.4 - 1.6; if (dd > 1.2) continue; const edge = dd > -0.1; let c;
        if (SOFT[kind]) { const n = noise(X / 6, Y / 6, 71) + (bayer(X, Y) - 0.5) * 0.4, q = hash(X, Y, 72), tn = this.tone; if (dd > 0.4 && kind !== 'sand') continue; if (kind === 'sand') c = edge ? '#d9ab6c' : n > 0.66 ? '#f6dca8' : n < 0.3 ? '#e2bd80' : '#edcd94'; else if (kind === 'moss') c = q > 0.985 ? '#d6e58a' : n > 0.6 ? tn[1] : n < 0.32 ? tn[3] : tn[2]; else c = q > 0.972 ? (kind === 'tallgrass' ? tn[4] : hash(X, Y, 73) > 0.5 ? '#ffe9a8' : '#f6b6c4') : n > 0.55 ? tn[3] : tn[2]; }
        else if (kind === 'dirt') { const n = noise(X / 7, Y / 7, 52) + (bayer(X, Y) - 0.5) * 0.25; c = edge ? 'b3' : n > 0.72 ? '#e6bd84' : n < 0.3 ? '#c4925c' : 'b4'; if (hash(X >> 1, Y >> 1, 53) > 0.975) c = 'b3'; }
        else if (kind === 'cobble') { let b1 = 9, b2 = 9, id = 0; const gx = Math.floor(X / 5), gy = Math.floor(Y / 5); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = Math.hypot((gx + i + 0.2 + hash(gx + i, gy + j, 54) * 0.6) * 5 - X, (gy + j + 0.2 + hash(gx + i, gy + j, 55) * 0.6) * 5 - Y); if (q < b1) { b2 = b1; b1 = q; id = hash(gx + i, gy + j, 56); } else if (q < b2) b2 = q; } c = b2 - b1 < 1.1 ? 's2' : id > 0.66 ? 's4' : id > 0.25 ? 's3' : '#b9b3ad'; if (edge) c = 's2'; }
        else if (kind === 'plank') { const k = Y % 5; c = k === 4 ? 'b1' : (X + ((Y / 5) | 0) * 7) % 19 === 0 ? 'b2' : k === 0 ? 'b5' : hash(X >> 2, (Y / 5) | 0, 57) > 0.7 ? 'b3' : 'b4'; if (edge) c = 'b2'; }
        else { const row = (Y / 4) | 0, k = (X + (row % 2) * 4) % 8; c = Y % 4 === 3 || k === 7 ? '#a35a4a' : hash((X + (row % 2) * 4) / 8 | 0, row, 58) > 0.6 ? 'r3' : hash((X + (row % 2) * 4) / 8 | 0, row, 59) > 0.6 ? '#d06a4c' : '#dd8159'; if (edge) c = 'r1'; }
        out[yy * w + xx] = u32(c);
      }
    }
  }
  paintNorth(out, x0, y0, w, h) {
    const top = this.top * T, mountain = this.def.north === 'mountain'; const cave = this.id === 'crystal' || this.def.rock, star = this.id === 'star', snow = this.season === 'winter', hollow = this.id === 'autumn';
    const rk = cave ? ['p0', 'p1', '#5a4a80', '#6f63a0', '#8f88bd', 'p4'] : star ? ['p0', '#33407a', '#475a94', '#5f78ac', '#86a2c8', '#b9d2e2'] : hollow ? ['b0', 'b1', 'b2', 'b3', 'b4', 'b5'] : R.stone; const ledge = mountain ? 40 : 34, faceTop = top - ledge;
    for (let y = 0; y < h; y++) { const Y = y0 + y; if (Y > top + 14) break; for (let x = 0; x < w; x++) {
      const X = x0 + x, o = y * w + x; const wob = (noise(X / 17, 3, 41) - 0.5) * 9, base = top - 2 + wob * 0.5; if (Y >= base) { if (Y < base + 5 && out[o]) out[o] = mul(out[o], Y < base + 2 ? 0.62 : 0.8); continue; }
      const lip = faceTop + wob; if (Y >= lip) { // rock face with strata and cracks
        const t = (Y - lip) / (base - lip), col = noise(X / 6, Y / 22, 42), st = noise(X / 40, Y / 4, 43); let v = 3.5 - t * 1.6 + (col - 0.5) * 2.4 + (st - 0.5) * 1.5 + (bayer(X, Y) - 0.5) * 0.5; if (Y < lip + 3) { out[o] = Y < lip + 1.5 ? u32(this.tone[3]) : u32(this.tone[0]); continue; } if (Y < lip + 6) v -= 1.4; out[o] = u32(rk[Math.max(1, Math.min(4, Math.round(v)))]); continue;
      }
      if (!mountain) { if (cave) { const n = noise(X / 9, Y / 9, 44); out[o] = u32(n > 0.62 ? '#3a3260' : n > 0.35 ? '#2f2850' : 'p0'); if (hash(X, Y, 45) > 0.992) out[o] = u32('u4'); } else { const n = noise(X / 20, Y / 20, 46) + (bayer(X, Y) - 0.5) * 0.1; out[o] = u32(this.tone[n > 0.6 ? 2 : n > 0.4 ? 1 : 0]); } continue; }
      // backdrop: sky, clouds, two mountain ranges and a treeline
      const ty = Y; const far = 34 + (noise(X / 46, 1, 61) - 0.5) * 46 + (noise(X / 13, 1, 62) - 0.5) * 12, near = 58 + (noise(X / 38, 5, 63) - 0.5) * 44 + (noise(X / 9, 5, 64) - 0.5) * 10, line = faceTop - 12 + (noise(X / 26, 9, 65) - 0.5) * 10 - (6 - Math.abs((X % 9) - 4.5) * 2) * (0.6 + hash((X / 9) | 0, 1, 66) * 0.8);
      if (ty >= line) out[o] = u32(ty > line + 9 ? (snow ? '#8fb2b4' : 'g2') : snow ? '#4a7f68' : 'g1');
      else if (ty >= near) { const dd = ty - near, sl = noise(X / 7 + ty / 9, ty / 15, 67); out[o] = u32(dd < (60 - near) * 0.75 + sl * 7 - 3 ? (sl > 0.5 ? 'w' : 'u5') : sl > 0.55 ? '#8792b0' : '#6c7a9e'); }
      else if (ty >= far) { const dd = ty - far, sl = noise(X / 8 - ty / 8, ty / 13, 68); out[o] = u32(dd < (40 - far) * 0.7 + sl * 7 - 3 ? '#eef6f6' : sl > 0.55 ? '#a9bbd2' : '#93a8c6'); }
      else { const cl = noise(X / 34, ty / 8, 69); const g = ty / 60 + (bayer(X, Y) - 0.5) * 0.12; out[o] = cl > 0.68 ? u32('w') : cl > 0.62 ? u32('u5') : u32(g < 0.25 ? '#8fcbe3' : g < 0.5 ? '#aadbe9' : '#c8e9ee'); }
    } }
  }
  // soft mist over plots that have not opened yet
  mist() {
    const q = 2, c = cv(this.W / q, this.H / q), x = c.getContext('2d'), im = x.createImageData(c.width, c.height), out = new Uint32Array(im.data.buffer); const col = this.season === 'winter' ? '#dfeaf2' : '#cfe3e2'; const base = u32(col) & 0xffffff;
    for (let y = 0; y < c.height; y++) for (let X = 0; X < c.width; X++) { const px = X * q, py = y * q; if (py < this.top * T - 4) continue; let a = 0, n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const tx = Math.floor(px / T + i * 0.7), ty = Math.floor(py / T + j * 0.7); if (this.inside(tx, ty)) { n++; if (this.plot[this.idx(tx, ty)] > this.stage) a++; } } a = n ? a / n : 0; if (!a) continue; const v = a * (0.5 + noise(px / 26, py / 18, 71) * 0.62) + (bayer(X, y) - 0.5) * 0.16; const al = v > 0.86 ? 178 : v > 0.66 ? 140 : v > 0.45 ? 96 : v > 0.25 ? 50 : 0; if (al) out[y * c.width + X] = ((al << 24) | base) >>> 0; }
    x.putImageData(im, 0, 0); return c;
  }
}
// Animated water: a tile that repeats across the stream, eight frames.
let waterFrames = {};
export function waterTiles(style = 'day') {
  if (waterFrames[style]) return waterFrames[style]; const S = 64, pal = style === 'night' ? ['#2b4a86', '#3a63a0', '#6fa5cf', '#b9e2ee'] : style === 'winter' ? ['#6fa8c8', '#83bbd3', '#b5dde6', '#ffffff'] : ['#4585b7', '#519ac3', '#7fc4da', '#d6f2f1']; const fr = [];
  for (let f = 0; f < 8; f++) { const p = new Px(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = Math.sin((x + Math.sin((y / S) * 6.283 * 2) * 5) / S * 6.283 * 2 + (y / S) * 6.283 * 3 + (f / 8) * 6.283); p.p(x, y, a > 0.55 ? pal[1] : pal[0]); } const r = rnd(9); for (let i = 0; i < 22; i++) { const x = (r() * S) | 0, y = (r() * S + f * 0.0) | 0, ph = (((i * 3 + f) % 8) + 8) % 8, len = [0, 2, 4, 6, 5, 3, 0, 0][ph]; for (let k = 0; k < len; k++) p.p((x + k) % S, (y + (k > len / 2 ? 1 : 0)) % S, i % 3 === 0 && ph === 3 ? pal[3] : pal[2]); } fr.push(p.canvas()); }
  return (waterFrames[style] = fr);
}
