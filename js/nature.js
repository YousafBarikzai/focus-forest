// Trees, plants, rocks and other natural sprites.
import { Px, R, leafy, rnd, hash } from './px.js';

const RAMPS = { spring: R.green, summer: R.green, autumn: R.autumn, winter: ['g0', 'g1', '#4a7f68', '#7fae93', '#c4ddd0', 'w'] };
export const foliage = (season, alt) => (season === 'autumn' && alt ? R.amber : RAMPS[season] || R.green);

function trunk(p, x, y, w, h, ramp = R.wood) {
  for (let j = 0; j < h; j++) { const fl = j > h - 4 ? j - (h - 4) : 0; for (let i = -fl; i < w + fl; i++) { const t = (i + fl) / (w + fl * 2 - 1); p.p(x + i, y + j, ramp[t < 0.2 ? 3 : t < 0.55 ? 2 : 1]); } if (hash(j, x, 3) > 0.6) p.p(x + 1 + ((j * 3) % Math.max(1, w - 1)), y + j, ramp[1]); }
}
const T = {
  oak(season, v) { const p = new Px(40, 48), f = foliage(season, v & 1); trunk(p, 17, 32, 6, 14); p.l(17, 34, 13, 30, 'b2'); p.l(22, 34, 26, 30, 'b1'); leafy(p, 13, 23, 11, 9, f, 11 + v); leafy(p, 27, 23, 11, 9, f, 21 + v); leafy(p, 20, 15, 14, 12, f, 31 + v); return p; },
  birch(season, v) { const p = new Px(30, 48), f = season === 'autumn' ? R.amber : foliage(season); for (let y = 26; y < 46; y++) { p.r(13, y, 4, 1, 's5'); p.p(16, y, 's3'); if (y % 5 === 2) p.r(13 + (y % 2), y, 2, 1, 's1'); } p.r(12, 45, 6, 1, 's3'); leafy(p, 15, 24, 10, 8, f, 5 + v, { size: 2.6 }); leafy(p, 15, 14, 9, 11, f, 8 + v, { size: 2.6 }); return p; },
  pine(season, v) {
    const p = new Px(32, 52), f = season === 'winter' ? RAMPS.winter : ['g0', 'g1', 'g2', 'g3', 'g4']; trunk(p, 14, 42, 4, 8);
    for (let k = 3; k >= 0; k--) { const by = 18 + k * 9, w = 6 + k * 2.6, h = 14; for (let y = 0; y < h; y++) { const t = y / h, hw = 1 + w * t; for (let x = -hw; x <= hw; x++) { const sx = 16 + x, edge = y > h - 3 && hash(Math.round(sx), k, v) > 0.5; if (edge && y === h - 1) continue; const li = 0.62 - (x / (hw + 1)) * 0.35 - t * 0.45 + (hash(Math.round(sx), by + y, 9) - 0.5) * 0.35; p.p(sx, by - h + y + 4, f[Math.max(0, Math.min(f.length - 1, Math.round(li * (f.length - 1))))]); } } }
    return p;
  },
  cherry(season, v) { const p = new Px(42, 46), f = season === 'winter' ? RAMPS.winter : season === 'autumn' ? R.autumn : R.pink; trunk(p, 18, 28, 5, 16); p.l(18, 31, 11, 25, 'b2'); p.l(22, 31, 30, 24, 'b1'); leafy(p, 12, 20, 11, 8, f, 41 + v, { size: 2.8 }); leafy(p, 30, 19, 11, 8, f, 45 + v, { size: 2.8 }); leafy(p, 21, 13, 13, 10, f, 51 + v, { size: 2.8 }); return p; },
  willow(season, v) { const p = new Px(46, 50), f = foliage(season); trunk(p, 20, 28, 6, 20); leafy(p, 23, 17, 18, 13, f, 61 + v); const r = rnd(7 + v); for (let i = 0; i < 26; i++) { const x = 5 + i * 1.45, len = 10 + r() * 14, y0 = 20 + Math.abs(x - 23) * 0.12; for (let y = 0; y < len; y++) { const li = y / len; if (x > 17 && x < 28 && y > 10) break; p.p(x + Math.sin(y * 0.4 + i) * 0.6, y0 + y, f[li < 0.3 ? 4 : li < 0.7 ? 3 : 2]); } } return p; },
  maple(season, v) { const p = new Px(40, 46), f = season === 'winter' ? RAMPS.winter : v & 1 ? R.amber : R.autumn; trunk(p, 17, 30, 5, 14); leafy(p, 13, 22, 11, 9, f, 71 + v); leafy(p, 27, 21, 11, 9, f, 72 + v); leafy(p, 20, 13, 13, 11, f, 73 + v); return p; },
  apple(season, v) { const p = T.oak(season === 'autumn' ? 'summer' : season, v); const r = rnd(90 + v); if (season !== 'winter') for (let i = 0; i < 9; i++) { const x = 7 + r() * 26, y = 9 + r() * 19; if (p.at(x | 0, y | 0)) { p.r(x, y, 2, 2, 'r2'); p.p(x, y, 'r4'); } } return p; },
  bamboo(season, v) { const p = new Px(26, 56), r = rnd(3 + v); for (let k = 0; k < 5; k++) { const x = 4 + k * 4 + ((r() * 2) | 0), top = 4 + r() * 16; for (let y = 53 - (k % 2) * 3; y > top; y--) { const sx = x + Math.round(((53 - y) / 53) ** 2 * (k - 2) * 1.6); p.p(sx, y, 'g4'); p.p(sx + 1, y, 'g3'); p.p(sx + 2, y, 'g2'); if ((y + k * 3) % 9 === 0) { p.r(sx, y, 3, 1, 'g1'); p.r(sx, y - 1, 3, 1, 'g5'); } } for (let q = 0; q < 6; q++) { const y = top + q * 5 + r() * 3, d = r() > 0.5 ? 1 : -1, sx = x + Math.round(((53 - y) / 53) ** 2 * (k - 2) * 1.6) + 1; for (let i = 0; i < 6; i++) { p.p(sx + d * (i + 1), y + i * 0.6, i < 3 ? 'g4' : 'g3'); if (i > 1 && i < 5) p.p(sx + d * (i + 1), y + i * 0.6 + 1, 'g2'); } } } return p; },
  star(season, v) { const p = new Px(40, 48); trunk(p, 17, 32, 6, 14, ['p0', 'p0', 'p1', 'p2', 'p3', 'p4']); leafy(p, 13, 23, 11, 9, R.night, 81 + v); leafy(p, 27, 23, 11, 9, R.night, 82 + v); leafy(p, 20, 15, 14, 12, R.night, 83 + v); const r = rnd(5 + v); for (let i = 0; i < 8; i++) { const x = 8 + r() * 24, y = 7 + r() * 22; p.p(x, y, 'y4'); p.p(x + 1, y, 'y3'); } return p; },
  crystal(season, v) { const p = new Px(32, 40), sh = [[16, 38, 5, 32, 0], [9, 38, 4, 20, -4], [23, 38, 4, 22, 4], [5, 38, 3, 11, -4], [27, 38, 3, 12, 4]].reverse(); const c = v % 3 === 1 ? R.violet : v % 3 === 2 ? R.teal : R.crystal; for (const [x, y, w, h, lean] of sh) { const tx = x + lean, ty = y - h; p.poly([[x - w, y], [tx - w, ty + w * 1.3], [tx, ty], [x, y]], (X, Y) => (hash(X >> 1, Y >> 2, v) > 0.85 ? c[4] : c[Math.min(c.length - 1, 3)])); p.poly([[x, y], [tx, ty], [tx + w, ty + w * 1.3], [x + w, y]], () => c[2]); p.l(tx, ty + 1, x, y, c[Math.min(c.length - 1, 4)]); p.l(tx - w, ty + w * 1.3, tx, ty, c[c.length - 1]); } return p; },
  snowpine(season, v) { return T.pine('winter', v).snow(3, v); },
};
export const TREE_KINDS = Object.keys(T);
export function tree(kind, season = 'summer', v = 0) { const p = T[kind](season, v); p.softOutline(0.5); if (season === 'winter' && !['crystal', 'snowpine', 'star'].includes(kind)) p.snow(2, v); return p; }

// ---- small plants and rocks (string art keeps them crisp) ----
const C = { k: 'b0', g: 'g2', G: 'g3', l: 'g4', L: 'g5', d: 'g1', r: 'r2', R: 'r3', o: 'r4', y: 'y3', Y: 'y4', a: 'y2', w: 's5', W: 'w', p: 'k2', P: 'k3', q: 'k4', v: 'p2', V: 'p3', u: 'p4', b: 'u2', B: 'u3', c: 'u4', C: 'u5', s: 's2', S: 's3', T: 's4', t: 's1', n: 'b2', N: 'b3', m: 'b4', M: 'b5', x: 'b1' };
export const art = (rows, map = C, pad = 1) => { const p = new Px(Math.max(...rows.map((r) => r.length)) + pad * 2, rows.length + pad * 2); p.s(pad, pad, rows, map); return p; };
export { C as CMAP };
export const PLANTS = {
  bluebell: ['....G...', '...bG...', '..bBGb..', '..BbGBb.', '....GbB.', '.l..G...', '.Gl.G.l.', '..GGGGG.', '...dGd..'],
  poppy: ['..RRr...', '.RRRrr..', '.RrkrR..', '..rrr.Rr', '...G.RrR', '.l.G..r.', '.Gl.GG..', '..GGG.l.', '...dGG..'],
  daisy: ['..W.W...', '.WWyWW..', '..WyW...', '.WW.WW.W', '...GW.Wy', '.l.G...W', '.GlG.G..', '..GGG...', '...dG...'],
  tulip: ['.P.P....', '.PpP..y.', '.ppp.yay', '..G..aaa', '..G...G.', 'l.Gl..G.', 'GlGG.lG.', '.GGGGGG.', '...dGd..'],
  sunflower: ['..yay...', '.yaxay..', 'yaxxxay.', '.yaxay..', '..yay...', '...G.l..', '.l.GGG..', '.GGG....', '...G....', '..dGd...'],
  lavender: ['.V...V..', '.v.V.v.V', '.V.v.V.v', '.v.V.v.V', '.G.v.G.v', '.G.G.G.G', '..GG.GG.', '..lGGG..', '...dGd..'],
  foxglove: ['...P....', '..PpP...', '..pPp...', '.PpPpP..', '.pPpPp..', '..PpP...', '...G....', '.lGGGl..', '..GGG...', '...d....'],
  fern: ['l..L..l.', '.lLGLl..', 'l.GLG.l.', '.lGGGl..', 'G.lGl.G.', '.GGGGG..', '..dGd...'],
  mushroom: ['..rrr...', '.rWrrr..', 'rrrrWrr.', 'rWrrrrr.', '.TwwwT..', '..TwS...', '..TwS...', '..SwS...'],
  clover: ['.LL.LL..', '.LllLl..', '..lGl...', '.LlGlL..', '.LL.LL..', '...G....', '..dG....'],
  waterlily: ['...P....', '.PqPqP..', '..PyP...', '.GGPGGl.', 'GGGGGGGl', '.dGGGGd.'],
  snowdrop: ['..G.....', '.GWG.G..', '.WWW.GG.', '.W.WGWWW', '..G.GW.W', '..G.G...', '..GGG...', '...d....'],
  glowcap: ['..BBB...', '.BCBBB..', 'BBBCBBb.', 'BCBBBBb.', '..uwu...', '..uwu...', '...u....'],
  starbloom: ['...Y....', '...y....', '.YyWyY..', '...y....', '..vYv...', '...v....', '.V.v.V..', '..vvv...', '...v....'],
  emberfern: ['o..y..o.', '.oRyRo..', 'o.RoR.o.', '.oRRRo..', 'R.oRo.R.', '.rRRRr..', '..xrx...'],
  frostlily: ['...C....', '.CcCcC..', '..CWC...', '.cCWCc..', '..bcb...', '...b....', '.B.b.B..', '..bbb...'],
  cavebell: ['.vVv....', '.VuV.vVv', '.VuV.VuV', '..B..VuV', '..b...B.', '..bb.b..', '...bbb..', '...tb...'],
};
export function plant(id) { return art(PLANTS[id]).outline('b0'); }
export function bush(season, v = 0, berries = null) { const p = new Px(22, 18); leafy(p, 11, 10, 9, 7, foliage(season, v & 1), 100 + v, { size: 2.6 }); if (berries && season !== 'winter') { const r = rnd(v + 3); for (let i = 0; i < 8; i++) { const x = 4 + r() * 14, y = 5 + r() * 9; p.p(x, y, berries); p.p(x + 1, y, berries); } } p.softOutline(0.5); if (season === 'winter') p.snow(2, v); return p; }
export function rock(v = 0, ramp = R.stone, season) { const s = v % 3; const p = new Px(22, 18); if (s === 0) { p.ball(11, 10, 8, 6, ramp, { lo: 1, hi: 4 }); p.l(9, 7, 12, 11, ramp[1]); } else if (s === 1) { p.ball(8, 11, 6, 4.5, ramp, { lo: 1, hi: 4 }); p.ball(15, 12, 4.5, 3.5, ramp, { lo: 1, hi: 4 }); } else { p.ball(10, 9, 7.5, 7, ramp, { lo: 1, hi: 4 }); p.r(5, 13, 5, 1, 'g3'); p.r(12, 12, 4, 1, 'g4'); } p.outline('s0'); if (season === 'winter') p.snow(2, v); return p; }
