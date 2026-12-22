// Interiors and caves. A Room answers the same questions as a World (what is solid, what is open, where the
// water is), so walking, collisions and the camera work indoors without special cases.
import { cv, u32, mul, hash, noise, bayer } from './px.js';
import { ROOMS, SECRETS } from './realm.js';
import { REGIONS } from './catalog.js';

const T = 16;
const clampi = (v, a, b) => Math.max(a, Math.min(b, v));
// ---------------------------------------------------------------- surfaces: colour at a pixel
const WALLS = {
  plaster: (x, y, H) => (y > H - 14 ? board(x, y) : (x % 44 === 0 || x % 44 === 1) ? 'b3' : (noise(x / 9, y / 9, 4) + (bayer(x, y) - 0.5) * 0.12 > 0.62 ? '#fff3da' : '#f3e2bf')),
  leaf: (x, y, H) => { if (y > H - 14) return board(x, y); const a = (x + ((y / 12) | 0) % 2 * 8) % 16, b = y % 12; return (Math.abs(a - 5) + Math.abs(b - 5) < 4) ? (a > 5 ? '#7fae78' : '#93c088') : '#dcebc4'; },
  berry: (x, y, H) => (y > H - 14 ? board(x, y) : (x >> 3) % 2 ? '#f7dcd3' : ((x % 16) === 3 && y % 10 === 4 ? '#d9728f' : '#f0c0bb')),
  panel: (x, y) => { const k = x % 22, j = y % 24; return k === 0 || j === 0 ? 'b1' : k === 1 || j === 1 ? 'b4' : k === 21 || j === 23 ? '#5f3a33' : hash(x >> 2, y, 5) > 0.82 ? '#7b4b3b' : 'b2'; },
  night: (x, y, H) => (y > H - 10 ? (y === H - 10 ? 'y2' : '#2a2a5c') : hash(x, y, 7) > 0.988 ? 'y4' : hash(x, y, 8) > 0.985 ? '#7f9bd0' : noise(x / 22, y / 12, 3) + (bayer(x, y) - 0.5) * 0.16 > 0.58 ? '#38407e' : '#2b3168'),
  log: (x, y) => { const k = y % 8; return k === 0 ? 'b5' : k === 7 ? 'b1' : k > 4 ? 'b2' : hash(x >> 3, y >> 3, 9) > 0.76 && k > 1 ? 'b2' : k < 3 ? 'b4' : 'b3'; },
  glass: (x, y, H) => { if (y > H - 12) return y === H - 12 ? 'b5' : (y % 4 === 3 ? 'r1' : (x + ((y / 4) | 0) % 2 * 4) % 8 === 7 ? 'r1' : 'r2'); const fr = x % 26 < 2 || y % 20 < 2; if (fr) return 'w'; const sky = y / H; return (x + y) % 26 > 6 && (x + y) % 26 < 9 ? '#eafbf6' : sky > 0.6 && noise(x / 7, y / 7, 6) > 0.45 ? '#8ec98a' : sky > 0.42 && noise(x / 10, y / 8, 9) > 0.55 ? '#a9d9ac' : '#c2ecee'; },
  paper: (x, y, H) => (y > H - 12 ? (y === H - 12 ? 'b4' : 'b2') : x % 20 === 0 || y % 18 === 0 ? 'b3' : hash(x >> 2, y >> 2, 4) > 0.93 ? '#ecdcb6' : '#fbf0d6'),
  canvas: (x, y, H) => (y < 14 + (((x % 12) - 6) ** 2 < 20 ? 3 : 0) ? ((x / 12) | 0) % 2 ? 's5' : 'r2' : y > H - 12 ? board(x, y) : noise(x / 14, y / 7, 5) > 0.58 ? '#efdcae' : '#e6cf9a'),
  stonewall: (x, y) => { const r = (y / 8) | 0, k = (x + (r % 2) * 7) % 14; return y % 8 === 7 || k === 13 ? 's2' : hash(((x + (r % 2) * 7) / 14) | 0, r, 6) > 0.55 ? '#c9c0b4' : '#ddd3c4'; },
};
const board = (x, y) => (y % 7 === 0 ? 'b5' : y % 7 === 6 ? 'b2' : 'b4');
const plank = (a, b, c, d) => (x, y) => { const r = (y / 8) | 0, k = (x + r * 23) % 46; return y % 8 === 7 ? d : k === 0 ? d : hash((x + r * 23) >> 3, r, 3) > 0.7 && y % 8 === 3 ? c : hash(((x + r * 23) / 46) | 0, r, 4) > 0.5 ? a : b; };
const FLOORS = {
  boards: plank('#c08a58', '#b98050', '#a56e43', '#8d5a3a'),
  honey: (x, y) => { const a = (x >> 4) + (y >> 4), e = x % 16 === 0 || y % 16 === 0; return e ? '#b9823f' : a % 2 ? '#e8bb6c' : hash(x >> 1, y >> 1, 2) > 0.93 ? '#e8bb6c' : '#dba955'; },
  parquet: (x, y) => { const a = ((x >> 4) + (y >> 4)) % 2, k = a ? x % 16 : y % 16, q = a ? x : y; return k % 5 === 4 ? '#5a3730' : hash(q >> 2, a, k) > 0.6 ? '#8a5a45' : '#7c4e3d'; },
  flag: (x, y) => { const r = (y / 16) | 0, k = (x + (r % 2) * 11) % 22; return y % 16 === 15 || k === 21 ? '#8d9a86' : hash(x, y, 4) > 0.96 ? '#7fae78' : hash(((x + (r % 2) * 11) / 22) | 0, r, 8) > 0.5 ? '#c9cbb4' : '#bcc2aa'; },
  rose: (x, y) => ((x + y) % 12 === 0 || (x - y + 480) % 12 === 0 ? '#c98594' : hash(x, y, 3) > 0.9 ? '#e6adb5' : '#dc9ca8'),
  starfloor: (x, y) => { const d = Math.hypot(x - 88, (y - 108) * 1.1), rg = d % 26 < 1.4; return rg ? '#c9a04a' : hash(x, y, 7) > 0.994 ? 'y4' : ((x >> 3) + (y >> 3)) % 2 ? '#3f4a7c' : '#39426f'; },
  tatami: (x, y) => { const e = x % 44 < 2 || y % 24 < 1; return e ? '#6f8a4e' : (y % 2 ? '#d8cf96' : '#cdc287'); },
  cobbles: (x, y) => { const r = (y / 7) | 0, k = (x + (r % 2) * 5) % 10; return y % 7 === 6 || k === 9 ? '#8c8794' : hash(((x + (r % 2) * 5) / 10) | 0, r, 9) > 0.5 ? '#b6b0b4' : '#a9a3aa'; },
  round: (x, y) => { const d = Math.hypot(x - 88, y - 116); return d % 14 < 1.2 ? '#8d5a3a' : hash((Math.atan2(y - 116, x - 88) * 9) | 0, (d / 14) | 0, 3) > 0.5 ? '#c08a58' : '#b57c4d'; },
};
const LOOKW = ['plaster', 'leaf', 'berry', 'panel', 'night'], LOOKF = ['boards', 'honey', 'parquet', 'flag', 'rose'];

class Base {
  constructor(id, w, h, season) { this.id = id; this.w = w; this.h = h; this.W = w * T; this.H = h * T; this.season = season; this.room = true; this.path = {}; this.stage = 5; this.natural = []; this.top = 3; const n = w * h; this.wall = new Uint8Array(n); this.plot = new Uint8Array(n); this.edge = this.wall; this.ground = cv(this.W, this.H); this.gx = this.ground.getContext('2d'); this.tone = ['b0', 'b0', 'b0', 'b0', 'b0', []]; }
  idx(x, y) { return y * this.w + x; }
  inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  open(x, y) { return this.inside(x, y) && !this.wall[this.idx(x, y)]; }
  isWater(x, y) { return this.inside(x, y) && !!this.water?.[this.idx(x, y)]; }
  walkable(x, y) { return this.open(x, y) && !this.isWater(x, y); }
  onBridge() { return false; } crossing() { return false; } wd() { return 99; } paint() {}
}
// ---------------------------------------------------------------- building interiors
export class Room extends Base {
  constructor(t, lv, season, looks) {
    const r = ROOMS[t], h = r.h[lv - 1]; super('in:' + t, 11, h, season); this.bld = t; this.lv = lv; this.door = [5, h - 1]; this.def = { name: r.name, room: true, start: [5, h - 2], stream: [], ponds: [], north: null, weather: 'none', dark: r.dark };
    for (let y = 0; y < h; y++) for (let x = 0; x < 11; x++) if (y < 3 || (y === h - 1 && x !== 5)) this.wall[this.idx(x, y)] = 1;
    const wall = WALLS[r.own ? LOOKW[looks?.wall || 0] : r.wall], floor = FLOORS[r.own ? LOOKF[looks?.floor || 0] : r.floor]; const im = this.gx.createImageData(this.W, this.H), o = new Uint32Array(im.data.buffer), HW = 46;
    for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) {
      let c; if (y < 5) c = u32(y === 4 ? 'b1' : y === 0 ? 'b1' : 'b3'); else if (y < HW - 4) { c = u32(wall(x, y - 5, HW - 9)); if (y < 9) c = mul(c, 0.8); } else if (y < HW) c = u32(y === HW - 4 ? 'b5' : y === HW - 1 ? 'b1' : 'b3');
      else { c = u32(floor(x, y - HW)); if (y < HW + 3) c = mul(c, 0.68); else if (y < HW + 7 && bayer(x, y) > 0.4) c = mul(c, 0.84); if (x < 5 || x > this.W - 4) c = mul(c, x < 5 ? 0.88 : 0.8); }
      if (x < 2 || x >= this.W - 2) c = u32(x === 1 || x === this.W - 2 ? 'b2' : 'b0'); const fy = this.H - T + 4; // the front wall is a low lip with a doorway
      if (y >= fy && (x < 5 * T || x >= 6 * T)) c = u32(y === fy ? 'b5' : y === fy + 1 ? 'b3' : y > this.H - 3 ? 'b0' : 'b1'); else if (y >= fy - 1 && x >= 5 * T && x < 6 * T) { const m = x - 5 * T; c = y > this.H - 2 ? u32('b1') : u32(m < 1 || m > 14 ? 'b2' : (m + y) % 4 < 2 ? 'g3' : 'g2'); }
      o[y * this.W + x] = c;
    }
    this.gx.putImageData(im, 0, 0);
  }
  // furniture stands on the floor, pictures hang on the wall, and the doorway stays clear
  fits(it, x, y, fw, fh) { for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) { const X = x + i, Y = y + j; if (X < 0 || X >= 11) return false; if (it.wall ? Y < 0 || Y > 2 : Y < 3 || Y > this.h - 2 || (X === 5 && Y === this.h - 2)) return false; } return true; }
}
// ---------------------------------------------------------------- caves
const ROCK = { autumn: ['b0', '#4a2f3a', '#6b4343', '#8d5a4a', '#b57a55', 'y2'], bamboo: ['g0', '#24443f', '#35605a', '#4d8070', '#79a98a', 'g5'], snow: ['#1f2b4a', '#3a5078', '#5c7aa3', '#86a6c6', '#b9d2e2', 'w'], star: ['#171436', '#2a2a5e', '#3f4a86', '#5f70aa', '#8d9ccc', 'y4'], crystal: ['p0', '#33294f', '#4c3f73', '#6a5a98', '#9484c4', 'u4'] };
export class Cave extends Base {
  constructor(region) {
    super('cave:' + region, 15, 17, 'summer'); this.region = region; const S = SECRETS[region], ramp = ROCK[region]; this.door = [7, 16]; this.def = { name: S.cave, room: true, cave: region, start: [7, 14], stream: [], ponds: [[3.6, 10, 2.1, 1.5]], north: null, weather: 'motes', dark: 0.9, water: 'night' };
    const seed = region.length + REGIONS[region].minutes; const inC = (x, y) => { const a = (x - 7.5) / 6.6, b = (y - 9) / 6.4; return a * a + b * b + (noise(x * 0.7, y * 0.7, seed) - 0.5) * 0.55; };
    const inP = (px, py) => { const [cx, cy, rx, ry] = this.def.ponds[0]; return Math.hypot((px / T - cx) / rx, (py / T - cy) / ry) + (noise(px / 9, py / 9, 5) - 0.5) * 0.3; }; this.water = new Uint8Array(this.w * this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const i = this.idx(x, y); this.wall[i] = y < 4 || (inC(x + 0.5, y + 0.5) > 1 && !(x > 5 && x < 9 && y > 12) && !(x > 5 && x < 9 && y < 7)) || (y === this.h - 1 && x !== 7) ? 1 : 0; this.water[i] = inP((x + 0.5) * T, (y + 0.5) * T) < 0.95 ? 1 : 0; }
    const im = this.gx.createImageData(this.W, this.H), o = new Uint32Array(im.data.buffer); const solid = (px, py) => { const x = (px + (noise(px / 6, py / 6, 3) - 0.5) * 9) / T, y = (py + (noise(px / 6, py / 6, 4) - 0.5) * 7) / T; const tx = clampi(x | 0, 0, this.w - 1), ty = clampi(y | 0, 0, this.h - 1); return this.wall[this.idx(tx, ty)]; };
    for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) {
      if (solid(x, y)) { let face = 0; for (let k = 2; k <= 22; k += 2) if (y + k < this.H && !solid(x, y + k)) { face = k; break; } if (face) { const v = 1.2 + (face / 22) * 2.6 + (noise(x / 5, y / 13, 8) - 0.5) * 2 + (bayer(x, y) - 0.5) * 0.6; o[y * this.W + x] = u32(face > 19 ? ramp[4] : ramp[clampi(Math.round(v), 1, 4)]); if (hash(x, y, 12) > 0.996) o[y * this.W + x] = u32(ramp[5]); } else o[y * this.W + x] = u32(ramp[0]); continue; }
      const p = inP(x, y); if (p < 1) { if (p > 0.93) o[y * this.W + x] = u32(ramp[4]); else if (p > 0.86) o[y * this.W + x] = u32(ramp[1]); continue; }
      const v = noise(x / 13, y / 10, 6) * 0.7 + noise(x / 4, y / 4, 7) * 0.3 + (bayer(x, y) - 0.5) * 0.1; let c = v < 0.36 ? ramp[1] : v < 0.62 ? ramp[2] : ramp[3]; if (hash(x, y, 14) > 0.992) c = ramp[5]; o[y * this.W + x] = u32(c); if (solid(x, y - 3)) o[y * this.W + x] = mul(o[y * this.W + x], 0.6);
    }
    this.gx.putImageData(im, 0, 0);
  }
  items(open) { const l = [{ t: 'chest', x: 7, y: 5, open }, { t: 'crystals', x: 3, y: 7 }, { t: 'crystals', x: 11, y: 7 }, { t: 'cavelight', x: 11, y: 12 }, { t: 'cavelight', x: 5, y: 8 }, { t: 'cavelight', x: 6, y: 12 }, { t: 'cavelight', x: 12, y: 9 }, { t: 'rock', x: 10, y: 9 }]; return l.filter((o) => this.open(o.x, o.y) && !this.isWater(o.x, o.y)).map((o, i) => ({ id: 'c' + i, v: i % 3, fixed: true, ...o })); }
}
// Light that falls through a window on to the floor.
export function spill() { const c = cv(44, 40), x = c.getContext('2d'); x.fillStyle = 'rgba(255,232,170,.34)'; for (let j = 0; j < 36; j++) { for (let i = 0; i < 24; i++) { const X = i + (j >> 1); if (i === 11 || i === 12 || j === 17 || j === 18 || (bayer(X, j) < (j - 20) / 26)) continue; x.fillRect(X, j, 1, 1); } } return c; }
