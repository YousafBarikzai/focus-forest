// Pixel-art toolkit. Every sprite in Woodland Kingdom is painted in code with these
// primitives and one shared palette, so there are no image files to download.
export const P = {
  // foliage and grass
  g0: '#1d3a38', g1: '#285a48', g2: '#3a7d4f', g3: '#5aa157', g4: '#88c163', g5: '#c3de7e',
  // wood and earth
  b0: '#38222f', b1: '#5b3a3c', b2: '#865445', b3: '#b47b53', b4: '#d8a66d', b5: '#f0d09a',
  // terracotta and rust
  r0: '#5f2136', r1: '#8f333e', r2: '#c24d3f', r3: '#e57d4b', r4: '#f8b26b',
  // gold
  y1: '#b86f2e', y2: '#e9a23b', y3: '#f9d05e', y4: '#fff1ae',
  // water and slate
  u0: '#25305a', u1: '#33558e', u2: '#4585b7', u3: '#68b5d3', u4: '#a7dfe5', u5: '#e2f6f2',
  // violet
  p0: '#2f2350', p1: '#4c376b', p2: '#7b5497', p3: '#b382be', p4: '#e6bada',
  // stone and cream
  s0: '#2a2a3f', s1: '#4a4c66', s2: '#74788f', s3: '#a3a7b3', s4: '#d0d1cf', s5: '#f7f1e3',
  k1: '#a83a68', k2: '#dc668c', k3: '#f6a0b3', k4: '#ffd3d3', w: '#ffffff',
};
// Colour ramps, dark to light.
export const R = {
  green: ['g0', 'g1', 'g2', 'g3', 'g4', 'g5'], wood: ['b0', 'b1', 'b2', 'b3', 'b4', 'b5'], red: ['r0', 'r1', 'r2', 'r3', 'r4'],
  gold: ['b1', 'y1', 'y2', 'y3', 'y4'], blue: ['u0', 'u1', 'u2', 'u3', 'u4', 'u5'], violet: ['p0', 'p1', 'p2', 'p3', 'p4'],
  stone: ['s0', 's1', 's2', 's3', 's4', 's5'], pink: ['p1', 'k1', 'k2', 'k3', 'k4'], autumn: ['r0', 'r1', 'r2', 'r3', 'r4', 'y3'],
  amber: ['b0', 'b2', 'y1', 'y2', 'y3', 'y4'], snow: ['s1', 's2', 's3', 'u4', 'u5', 'w'], teal: ['u0', '#275a6b', '#368489', '#5db39c', '#a3dcae', '#dff5cd'],
  crystal: ['p0', 'p1', '#5f6fc0', '#73b7e6', '#b4ecf2', 'w'], night: ['p0', '#33407a', '#4568a0', '#6d9dc4', '#a8d4dc', '#e2f6f2'],
};
const cache = new Map();
export function u32(c) {
  if (typeof c === 'number') return c;
  let v = cache.get(c); if (v !== undefined) return v;
  const h = P[c] || c; const n = parseInt(h.slice(1), 16);
  v = ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; cache.set(c, v); return v;
}
export const hex = (c) => P[c] || c;
export const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };

// Deterministic noise.
export const hash = (x, y, s = 0) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function noise(x, y, s = 0) {
  const x0 = Math.floor(x), y0 = Math.floor(y); let fx = x - x0, fy = y - y0; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash(x0, y0, s), b = hash(x0 + 1, y0, s), c = hash(x0, y0 + 1, s), d = hash(x0 + 1, y0 + 1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
export function rnd(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

export class Px {
  constructor(w, h) { this.w = w | 0; this.h = h | 0; this.d = new Uint32Array(this.w * this.h); }
  p(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c ? u32(c) : 0; return this; }
  at(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); return this; }
  // hollow rectangle
  b(x, y, w, h, c) { this.r(x, y, w, 1, c); this.r(x, y + h - 1, w, 1, c); this.r(x, y, 1, h, c); this.r(x + w - 1, y, 1, h, c); return this; }
  e(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const a = (x + 0.5 - cx) / rx, b = (y + 0.5 - cy) / ry; if (a * a + b * b <= 1) this.p(x, y, c); } return this; }
  l(x0, y0, x1, y1, c) { x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (;;) { this.p(x0, y0, c); if (x0 === x1 && y0 === y1) break; const q = 2 * e; if (q >= dy) { e += dy; x0 += sx; } if (q <= dx) { e += dx; y0 += sy; } } return this; }
  // scan-converted polygon; colour may be a function (x, y) => colour
  poly(pts, c) {
    let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0); y <= y1; y++) {
      const xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], yy = y + 0.5; if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + ((yy - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); }
      xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.p(x, y, typeof c === 'function' ? c(x, y) : c);
    }
    return this;
  }
  // shaded ball, light from the upper left
  ball(cx, cy, rx, ry, ramp, { lo = 0, hi = ramp.length - 1, dither = 0.5, lx = -0.5, ly = -0.75 } = {}) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const a = (x + 0.5 - cx) / rx, b = (y + 0.5 - cy) / ry, q = a * a + b * b; if (q > 1) continue;
      const li = 0.5 + 0.55 * (a * lx + b * ly) + 0.18 * (1 - q); const v = lo + li * (hi - lo) + (bayer(x, y) - 0.5) * dither;
      this.p(x, y, ramp[Math.max(lo, Math.min(hi, Math.round(v)))]);
    }
    return this;
  }
  // string art: rows of characters mapped to colours, '.' or ' ' is transparent
  s(x, y, rows, map) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const ch = row[i]; if (ch !== '.' && ch !== ' ' && map[ch]) this.p(x + i, y + j, map[ch]); } }); return this; }
  blit(o, dx = 0, dy = 0, flip = false) { for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const v = o.d[y * o.w + (flip ? o.w - 1 - x : x)]; if (v) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < this.w && Y < this.h) this.d[Y * this.w + X] = v; } } return this; }
  clone() { const n = new Px(this.w, this.h); n.d.set(this.d); return n; }
  flip() { const n = new Px(this.w, this.h); return n.blit(this, 0, 0, true); }
  // dark selective outline around everything opaque
  outline(c = 'b0', { diag = false } = {}) {
    const v = u32(c), src = this.d.slice(), W = this.w, H = this.h; const op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && src[y * W + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!src[y * W + x] && (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1) || (diag && (op(x - 1, y - 1) || op(x + 1, y - 1) || op(x - 1, y + 1) || op(x + 1, y + 1))))) this.d[y * W + x] = v;
    return this;
  }
  // outline tinted by the neighbouring pixel, for soft foliage
  softOutline(k = 0.55) {
    const src = this.d.slice(), W = this.w, H = this.h;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (src[y * W + x]) continue; const n = (x > 0 && src[y * W + x - 1]) || (x < W - 1 && src[y * W + x + 1]) || (y > 0 && src[(y - 1) * W + x]) || (y < H - 1 && src[(y + 1) * W + x]); if (n) this.d[y * W + x] = mul(n, k); }
    return this;
  }
  // rows slide sideways: used for sway frames
  shear(fn) { const n = new Px(this.w, this.h); for (let y = 0; y < this.h; y++) { const o = Math.round(fn(y)); for (let x = 0; x < this.w; x++) { const sx = x - o; if (sx >= 0 && sx < this.w) n.d[y * this.w + x] = this.d[y * this.w + sx]; } } return n; }
  tint(fn) { for (let i = 0; i < this.d.length; i++) if (this.d[i]) this.d[i] = fn(this.d[i], i % this.w, (i / this.w) | 0); return this; }
  // settles snow on every upward-facing edge
  snow(depth = 2, seed = 1) {
    const src = this.d.slice(), W = this.w; const a = u32('w'), b = u32('u5'), c = u32('u4');
    for (let x = 0; x < W; x++) for (let y = 0; y < this.h; y++) { if (!src[y * W + x] || (y > 0 && src[(y - 1) * W + x])) continue; const n = depth + (hash(x >> 1, y >> 2, seed) > 0.55 ? 1 : 0); for (let k = 0; k < n; k++) if (y + k < this.h && src[(y + k) * W + x]) this.d[(y + k) * W + x] = k === n - 1 ? c : k === n - 2 ? b : a; y += 5; }
    return this;
  }
  canvas() { const c = cv(this.w, this.h), x = c.getContext('2d'); const im = x.createImageData(this.w, this.h); new Uint32Array(im.data.buffer).set(this.d); x.putImageData(im, 0, 0); return c; }
}
export function mul(v, k) { return ((v & 0xff000000) | (Math.min(255, ((v >> 16) & 255) * k) << 16) | (Math.min(255, ((v >> 8) & 255) * k) << 8) | Math.min(255, (v & 255) * k)) >>> 0; }
export function mix(a, b, t) { a = u32(a); b = u32(b); const f = (s) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t); return ((255 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0; }

// Clumpy foliage: many small lit leaf clusters inside an ellipse.
export function leafy(px, cx, cy, rx, ry, ramp, seed = 1, { size = 3.2, density = 1, lo = 0 } = {}) {
  const r = rnd(seed), cl = []; const n = Math.round(((rx * ry) / (size * size)) * 2.6 * density);
  for (let i = 0; i < n; i++) { const a = r() * 6.283, q = Math.sqrt(r()); cl.push([cx + Math.cos(a) * rx * q * 0.86, cy + Math.sin(a) * ry * q * 0.86, size * (0.75 + r() * 0.5)]); }
  px.e(cx, cy, rx * 0.9, ry * 0.9, ramp[lo + 1]);
  cl.sort((a, b) => b[1] - a[1]); // lower clumps first, brighter upper clumps overlap them
  const top = ramp.length - 1;
  for (const [x, y, s] of cl) {
    const a = (x - cx) / rx, b = (y - cy) / ry; const li = 0.5 - a * 0.28 - b * 0.55; const i = Math.max(lo + 1, Math.min(top - 1, Math.round(lo + 0.6 + li * (top - lo - 0.2))));
    px.e(x, y + 0.8, s, s * 0.85, ramp[i - 1]); px.e(x - 0.2, y - 0.2, s * 0.85, s * 0.7, ramp[i]);
    if (li > 0.42) px.e(x - s * 0.3, y - s * 0.35, s * 0.42, s * 0.32, ramp[Math.min(top, i + 1)]);
  }
  return px;
}
