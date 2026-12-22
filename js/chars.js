// Pip, Pip's wardrobe, the villagers and the wildlife. One shared rig, painted per frame and cached.
import { Px, P, R, hash } from './px.js';
import { CMAP, art } from './nature.js';

const mir = (rows) => rows.map((r) => r + [...r].reverse().join(''));
let PM; const M = { ...CMAP, E: 'b0', e: 'w', n: 'b2', '1': 'r1', '2': 'r2', '3': 'r3', '4': 'r4', '5': 's5', '6': 'b5', '7': 'r0' };
PM = { ...M, n: 'b0' }; // Pip's nose is black; other animals use brown

// ---------------------------------------------------------------- heads (20 x 16)
const PIP_FRONT = mir(['..kk......', '.k55k.....', '.k552k.kkk', '.k522kk333', '.k52333333', '..k2333333', '..k2355333', '.k23555333', '.k235EE233', '.k255EE255', '.k555EE255', '.k55512555', '..k551555n', '...k55555n', '....kk5566', '......kkkk']);
const PIP_SIDE = ['...kk.......kk......', '..k25k.....k55k.....', '..k22kkkkkkk552k....', '..k22333333k522k....', '..k233333333322kk...', '..k2333333333333kk..', '.k2333333355333333k.', '.k23333335553335533k', '.k22333333EE333E533k', '.k22333355EE255E555k', '.k22233555EE2555555k', '..k22255555125555nnk', '..kk22255551555555k.', '....k2225555555566k.', '.....kkkk55566kkk...', '.........kkkkk......'];
const pipBack = mir(['..kk......', '.k11k.....', '.k112k.kkk', '.k122kk333', '.k12333333', '..k2333333', '..k2333333', '.k22333333', '.k22333333', '.k22333333', '.k22233333', '.k12222333', '..k1222222', '...k122222', '....kk1122', '......kkkk']);

const HEADS = { // front views; side and back are derived
  hedgehog: { rows: mir(['....x.x.x.', '..x.nxnxnx', '.xnxnnNnNn', '..nnNnNnNN', '.xnNnMMMNn', 'xnNMMMMMMN', '.nnMMMMMMM', 'xnNMMMMMMM', '.nNMMEEMMM', 'xnNMMEEMMM', '.nNMMEEMMM', '..nMPMMMMM', '...kMMMMMn', '....kMMMMM', '.....kkMMM', '.......kkk']), fur: 'n', skin: 'b5' },
  badger: { rows: mir(['...........'.slice(1), '..kkk.....', '.kssTk.kkk', '.ksskkkWWW', '..ktttWWWW', '..kttttWWW', '.kWtttttWW', '.kWWttttWW', '.kWWtEEtWW', '.kWWtEEtWW', '.kWWWtttWW', '.kWWWWttWW', '..kWWWWWnn', '...kWWWWWn', '....kkSSSS', '......kkkk']), fur: 't' },
  rabbit: { rows: mir(['....kk....', '...kWWk...', '...kWPk...', '...kWPk...', '...kWPWk..', '...kWPWkkk', '...kWWWWWW', '..kWWWWWWW', '..kWWEEWWW', '.kWWWEEWWW', '.kWWWEEWWW', '.kWPPWWWWW', '..kWWWWWWP', '...kWWWWWW', '....kkTTTT', '......kkkk']), fur: 'W' },
  otter: { rows: mir(['..........', '..........', '..kk..kkkk', '.knNkknnnn', '.knnnnnnnn', '..knnnnnnn', '..knnnnnnn', '.knnnnnnnn', '.knnnEEnnn', '.knnnEEnMM', '.knnMEEMMM', '.kMMMMMMMn', '..kMMMMMMn', '...kMMMMMM', '....kkmmmm', '......kkkk']), fur: 'n' },
  owl: { rows: mir(['..kk......', '..kvk.....', '..kVvkkkkk', '..kvVvvvvv', '..kvvvvvvv', '.kvvuuuuvv', '.kvuuuuuuv', '.kvuuyyuuu', '.kvuyEEyuu', '.kvuyEEyua', '.kvuuyyuua', '.kvuuuuuua', '..kvuuuuuu', '...kvvuuuu', '....kkvvvv', '......kkkk']), fur: 'v' },
  fox: { rows: mir(['..k.......', '..kk......', '..kak.....', '..kaakkkkk', '..kxaaaaaa', '..kaaaaaaa', '.kaaaaaaaa', '.kaaaaaaaa', '.kaaaEEaaa', '.kaaaEEaaa', '.kWWaEEaWW', '.kWWWWWWWW', '..kWWWWWWn', '...kkWWWWn', '.....kkWWW', '.......kkk']), fur: 'a' },
  squirrel: { rows: mir(['..k..k....', '..kRkRk...', '..kRRRk...', '..kRRRkkkk', '..kRRRRRRR', '..kRRRRRRR', '.kRRRRRRRR', '.kRRRRRRRR', '.kRRMEERRR', '.kRMMEEMRM', '.kMMMEEMMM', '.kMPPMMMMM', '..kMMMMMMn', '...kMMMMWW', '....kkMMWW', '......kkkk']), fur: 'R' },
  deer: { rows: mir(['.m...m....', '.mm.mm....', '..mmm.....', '...m..kkkk', '..kkkkNNNN', '.kNPkNNNNN', '..kkNNNNNN', '..kNNMNNNN', '..kNNEENNN', '..kNMEENNN', '..kNNEENNN', '..kNNNNNMM', '..kNNNMMMM', '...kNMMMnn', '....kMMMnn', '.....kkkkk']), fur: 'N' },
  hare: { rows: mir(['....kk....', '...kCCk...', '...kCBk...', '...kCBk...', '...kCBCk..', '....kCCkkk', '...kCCCCCC', '..kCCCCCCC', '..kCCEECCC', '.kCCCEECCC', '.kCCCEECCC', '.kCPPCCCCC', '..kCCCCCCb', '...kCCCCCC', '....kkcccc', '......kkkk']), fur: 'C' },
  tanuki: { rows: mir(['..........', '..kkk.....', '.kbnnk....', '.knMnkkkkk'.replace('b', 'n'), '..knnnmmmm', '..kmmmmmmm', '.kmmmmmmmm', '.kmxxxxmmm', '.kxxxEExmm', '.kxxxEExMM', '.kMxxxxMMM', '.kMMMMMMMn', '..kMMMMMMn', '...kMMMMMM', '....kkmmmm', '......kkkk']), fur: 'm' },
  bat: { rows: mir(['.kk.......', '.kvk......', '.kvPk.....', '.kvPPk....', '..kvPkkkkk', '..kvvvvvvv', '.kvvvvvvvv', '.kvvvvvvvv', '.kvvyEEvvv', '.kvvvEEvvv', '.kvvvEEvvv', '.kvPPvvvvv', '..kvvvvvVP', '...kvvvvWV', '....kkvvvv', '......kkkk']), fur: 'v' },
  frog: { rows: mir(['..........', '..........', '..........', '...kkkk...', '..kllLlk..', '..klllllkk', '..kllllllG', '.klllllllG', '.klllEEllG', '.klllEEllG', '.kGllEElGG', '.kGPGGGGGG', '..kGkkkkkk', '..klGGGGGG', '...kkllLLL', '.....kkkkk']), fur: 'l' },
  tortoise: { rows: mir(['..........', '..........', '..........', '......kkkk', '....kkLLLL', '...kLLLLLL', '..kLLLLLLL', '..kLLLLLLL', '..kLLEELLL', '..kLLEELLL', '..kLLEELLL', '..klPLLLLL', '..kllLLLLL', '...klLkkkk', '....kkllll', '......kkkk']), fur: 'L' },
  mole: { rows: mir(['..........', '..........', '..........', '..........', '......kkkk', '....kktttt', '...ktttttt', '..kttttttt', '..kttEEttt', '..kttEEttt', '..kttEEttt', '..ktttttPP', '..kttttPPP', '...kttMPPP', '....kkMMMM', '......kkkk']), fur: 't' },
  moth: { rows: mir(['.Y........', '..Yy......', '...yy.....', '....y.kkkk', '....ykuuuu', '...kuuuuuu', '..kuuWuuuu', '..kuWuuuuu', '.kuuuEEuuu', '.kuuuEEuuu', '.kuuuEEuuu', '.kuPPuuuuu', '..kuuuuuuv', '...kuuuuuu', '....kkVVVV', '......kkkk']), fur: 'u' },
};
function headPx(rows, map = M) { const p = new Px(20, 16); p.s(0, 0, rows, map); return p; }
const eyesAt = (dir) => (dir === 'd' ? [[5, 8], [13, 8]] : [[10, 8], [15, 8]]);
function paintEyes(p, dir, mode, furFn, side) {
  const eyes = side && dir === 's' ? [[10, 8, 2], [15, 8, 1]] : eyesAt('d').map((e) => [...e, 2]);
  for (const [x, y, w] of eyes) {
    if (mode === 'open') { p.p(x, y, 'w'); if (w === 2) p.p(x + 1, y + 2, 'b2'); continue; }
    p.r(x, y, w, 3, furFn(x, y));
    if (mode === 'blink') p.r(x - (w === 2 ? 0 : 0), y + 1, w, 1, 'b0');
    else if (mode === 'down') { p.r(x, y + 1, w, 2, 'b0'); }
    else if (mode === 'happy') { p.p(x - 1, y + 1, 'b0'); p.r(x, y, w, 1, 'b0'); p.p(x + w, y + 1, 'b0'); }
    else if (mode === 'sleep') { p.p(x - 1, y + 1, 'b0'); p.r(x, y + 2, w, 1, 'b0'); p.p(x + w, y + 1, 'b0'); }
  }
}

// ---------------------------------------------------------------- wardrobe
// Art only; names and unlock rules live in catalog.js. Hats: half rows are mirrored, full rows are used as they are.
const HATS = {
  crown: [1, mir(['.....l.L.l', '....lLGLlP', '....GlGlGY'])],
  hat: [-5, mir(['.......kkk', '......kNNN', '.....kNmmm', '.....kNNmN', '.....kgggg', '..kkkNNNNN', '.kNmmNNNNN', '..kkkkkkkk'])],
  wizard: [-10, ['............kk......', '...........kVvk.....', '..........kvvvk.....', '.........kvVvk......', '........kvvvvk......', '.......kvvYvvvk.....', '......kvVvvvvvvk....', '......kvvvvvYvvk....', '.....kyYyyyyyyyyk...', '..kkkvvvvvvvvvvvkkk.', '.kvVVvvvvvvvvvvvvvvk', '..kkkkkkkkkkkkkkkkk.']],
  acorncap: [-4, mir(['........kn', '.......kkn', '....kkkNnN', '...knNnNnN', '..knNnNnNn', '..kkkkkkkk'])],
  straw: [-4, mir(['......kkkk', '.....kYyYy', '.....kyYyY', '.....krrrr', '.kkkkyYyYy', 'kYyYyYyYyY', '.kkkkkkkkk'])],
  beret: [-3, ['...........k........', '.....kkkkkkkkkkk....', '...kkqppppppppppkk..', '..kpqppppppppppppPk.', '..kpppppppppppppppk.', '...kkkkkkkkkkkkkkk..']],
  mushroomcap: [-6, mir(['......kkkk', '....kkrrrr', '...krrWWrr', '..krrrWWrr', '..krWrrrrr', '..krrrrrrW', '...kTTTTTT', '...kkkkkkk'])],
  bobble: [-7, mir(['........kk', '.......kWW', '.......kWT', '.....kkkkk', '....kBBBBB', '...kBBWBBW', '...kBWBBWB', '..kWWWWWWW', '..kTWTWTWT', '...kkkkkkk'])],
  circlet: [0, mir(['.........Y', '........yW', '....yyyyYW', '.........y'])],
  pumpkin: [-6, mir(['........kG', '.....kkkkG', '....kRoRRo', '...kRRoRRo', '...kRRoRRo', '...krRrRRr', '...kkkkkkk'])],
  wreath: [1, mir(['...P.y..B.', '..PYPyWBYB', '...PGyGGBG', '....G..G..'])],
  leafhat: [-4, ['..............G.....', '............GGl.....', '......kkkkGGllk.....', '....kkGlGlllGlGkk...', '...kGllGGlGllGllGk..', '..kGGlGlllGlGlGGlGk.', '...kkkkkkkkkkkkkkk..']],
  blossomhat: [-3, mir(['......p.Pp', '...PpPqPqP', '..PqPyPPyP', '.pPPPGPPPG', '..kkGGkGGk'])],
  miner: [-3, mir(['......kkkk', '....kkyyyy', '...kyyYykk', '...kyyyykW', '..kyyyyykk', '..kkkkkkkk'])],
};
const FACE = {
  glasses(p, s) { rim(p, s, 'y1', null); }, shades(p, s) { rim(p, s, 's0', 's1'); }, goggles(p, s) { rim(p, s, 'b2', 'u3'); },
  starry(p, s) { rim(p, s, 'y2', null); }, monocle(p, s) { const x = s ? 9 : 12; p.b(x, 7, 4, 5, 'y2'); p.l(x + 3, 11, x + 4, 14, 'y3'); },
};
function rim(p, side, c, fill) { const xs = side ? [[9, 4], [14, 3]] : [[4, 4], [12, 4]]; for (const [x, w] of xs) { if (fill) { p.r(x + 1, 8, w - 2, 3, fill); p.p(x + 1, 8, 'u5'); } p.r(x + 1, 7, w - 2, 1, c); p.r(x + 1, 11, w - 2, 1, c); p.r(x, 8, 1, 3, c); p.r(x + w - 1, 8, 1, 3, c); } const a = xs[0][0] + xs[0][1], b = xs[1][0]; p.r(a, 9, b - a, 1, c); }
const NECK = { // colours: main, light, dark, tail
  scarf: ['r2', 'r3', 'r1', 1], maplescarf: ['y2', 'r3', 'y1', 1], frostscarf: ['u3', 'w', 'u2', 1], bowtie: 'bow', bell: 'bell', lei: 'lei', ribbon: ['p3', 'y3', 'p2', 1], friendpin: ['u3', 'k3', 'g3', 1],
};
const OUTFITS = { // main, light, dark, trim, style
  explorer: ['b3', 'b4', 'b2', 'g2', 'belt'], wizardrobe: ['p2', 'p3', 'p1', 'y3', 'robe'], jumper: ['r3', 'r4', 'r2', 'y3', 'stripe'], raincoat: ['y3', 'y4', 'y2', 'b1', 'button'],
  dungarees: ['u2', 'u3', 'u1', 'w', 'bib'], tearobe: ['#5db39c', '#a3dcae', '#368489', 's5', 'robe'], gown: ['s1', 's2', 's0', 'y3', 'robe'], parka: ['u3', 'u4', 'u2', 'w', 'fur'], startunic: ['#33407a', '#4568a0', 'p0', 'y3', 'stars'], mossvest: ['g3', 'g4', 'g2', 'b4', 'button'], apron: ['b4', 'b5', 'b3', 'g3', 'bib'], vistacoat: ['#368489', '#5db39c', 'g1', 'y3', 'belt'],
};
const BACKS = { cape: ['p1', 'p2', 'p0', 'y4'], leafcape: ['g3', 'g4', 'g2', 'g5'], cloak: ['r2', 'r3', 'r1', 'y3'], wings: 'wings', backpack: 'pack', lanternpack: 'lantern', quiver: 'scrolls', satchel: 'satchel', gemcloak: ['u1', 'p3', 'u0', 'u4'] };
export const GEAR_ART = { head: Object.keys(HATS), face: Object.keys(FACE), neck: Object.keys(NECK), body: Object.keys(OUTFITS), back: Object.keys(BACKS) };

// ---------------------------------------------------------------- the rig
const HW = [4, 5, 5, 6, 6, 6, 6, 5, 5, 4]; // torso half widths
function torso(p, cx, y, dir, col, squash = 0) {
  const rows = HW.length - squash; for (let j = 0; j < rows; j++) { const h = dir === 's' ? HW[j] - 1 : HW[j]; for (let x = -h; x < h; x++) { const t = (x + h) / (h * 2); p.p(cx + x, y + j, t < 0.25 ? col[1] : t > 0.8 ? col[2] : col[0]); } }
  if (col.belly && dir !== 'u') { const h = dir === 's' ? [0, 5] : [-3, 3]; for (let j = 1; j < rows; j++) { const n = dir !== 's' && (j < 3 || j > rows - 2) ? 1 : 0; p.r(cx + h[0] + n - (dir === 's' ? 1 : 0), y + j, h[1] - h[0] - n * 2, 1, col.belly); } }
}
function dress(p, cx, y, dir, o, squash) {
  const [m, l, d, t, st] = o; torso(p, cx, y, dir, [m, l, d], squash); const n = HW.length - squash;
  if (st === 'belt') { p.r(cx - 6, y + 6, 12, 1, 'b1'); if (dir !== 'u') { p.p(cx, y + 6, 'y3'); p.l(cx, y, cx, y + 5, d); } p.r(cx - 4, y, 8, 1, t); }
  else if (st === 'robe') { p.r(cx - 6, y + n - 2, 12, 1, t); if (dir !== 'u') { p.l(cx - 3, y, cx, y + 4, t); p.l(cx + 2, y, cx, y + 4, t); p.r(cx - 5, y + 5, 10, 1, d); } }
  else if (st === 'stripe') { for (let j = 2; j < n; j += 3) p.r(cx - HW[j] + (dir === 's' ? 1 : 0), y + j, HW[j] * 2 - (dir === 's' ? 2 : 0), 1, t); }
  else if (st === 'button') { if (dir !== 'u') for (let j = 2; j < n - 1; j += 3) p.p(cx, y + j, t); p.r(cx - 5, y + n - 2, 10, 1, d); }
  else if (st === 'bib') { p.r(cx - 5, y, 10, 3, t); p.p(cx - 3, y, m); p.p(cx + 2, y, m); p.r(cx - 3, y + 1, 1, 2, m); p.r(cx + 2, y + 1, 1, 2, m); if (dir !== 'u') { p.r(cx - 2, y + 4, 4, 2, l); } }
  else if (st === 'fur') { p.r(cx - 5, y, 10, 2, t); p.r(cx - 5, y + n - 2, 10, 1, t); if (dir !== 'u') p.l(cx, y + 2, cx, y + n - 3, d); }
  else if (st === 'stars') { for (let j = 1; j < n - 1; j++) for (let i = -4; i < 4; i++) if (hash(i, j, 4) > 0.86) p.p(cx + i, y + j, 'y4'); p.r(cx - 5, y + n - 2, 10, 1, t); }
}
function tail(p, pts, ring, r0 = 3.2) { // striped plume along a curve
  const n = 14; for (let i = 0; i <= n; i++) { const t = i / n, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; const x = a * pts[0][0] + b * pts[1][0] + c * pts[2][0], y = a * pts[0][1] + b * pts[1][1] + c * pts[2][1]; const r = r0 * (0.6 + 0.55 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.1))); const k = ring[Math.floor(t * 6.5) % 2]; p.e(x, y, r, r, k[1]); p.e(x - 0.6, y - 0.7, r * 0.62, r * 0.62, k[0]); }
  return p;
}
const PIP_FUR = Object.assign(['r2', 'r3', 'r1'], { belly: 'r0' });
const layer = (W, H, fn, line = 'b0') => { const l = new Px(W, H); fn(l); if (line) l.outline(line); return l; };
export const CW = 44, CH = 48, FOOT = 44; // character canvas size and ground line

function paintBack(p, id, dir, cx, y, f) {
  const b = BACKS[id]; if (!b) return; const W = CW, H = CH, sway = f % 4 === 1 ? 1 : f % 4 === 3 ? -1 : 0;
  if (Array.isArray(b)) p.blit(layer(W, H, (l) => {
    if (dir === 'd') { l.poly([[cx - 6, y], [cx + 6, y], [cx + 9 + sway, y + 11], [cx - 9 + sway, y + 11]], b[0]); l.r(cx - 9 + sway, y + 10, 18, 1, b[2]); }
    else if (dir === 'u') { l.poly([[cx - 5, y - 1], [cx + 5, y - 1], [cx + 8 + sway, y + 11], [cx - 8 + sway, y + 11]], (X, Y) => (hash(X, Y, 6) > 0.94 ? b[3] : (X + Y) % 7 === 0 ? b[1] : b[0])); l.r(cx - 7 + sway, y + 10, 15, 1, b[2]); }
    else { l.poly([[cx - 1, y - 1], [cx + 1, y + 3], [cx - 3, y + 11], [cx - 11 + sway, y + 10]], (X, Y) => (hash(X, Y, 6) > 0.93 ? b[3] : b[0])); l.l(cx - 1, y, cx - 10 + sway, y + 9, b[1]); }
  }));
  else if (b === 'wings') p.blit(layer(W, H, (l) => { const s = f % 2 ? 1 : 0; const w = (x, d) => { l.e(x + d * (6 - s), y + 1, 5 - s, 5, 'p3'); l.e(x + d * (5 - s), y + 8, 3.5, 3.5, 'k2'); l.e(x + d * (6 - s), y + 1, 2.5, 2.5, 'y3'); l.p(x + d * (5 - s), y + 8, 'y4'); }; if (dir === 's') w(cx - 3, -1); else { w(cx - 4, -1); w(cx + 4, 1); } }));
  else p.blit(layer(W, H, (l) => {
    const back = dir === 'u'; const x = dir === 's' ? cx - 11 : cx - 5, w = dir === 's' ? 7 : 10;
    if (b === 'satchel') { if (dir === 'd') { l.l(cx - 6, y, cx + 6, y + 8, 'b3'); l.r(cx + 6, y + 5, 5, 5, 'g3'); l.r(cx + 6, y + 5, 5, 2, 'g4'); } else { const X = dir === 's' ? cx - 9 : cx - 6; if (back) l.l(cx + 6, y, cx - 4, y + 6, 'b3'); l.r(X, y + 3, 8, 7, 'g3'); l.r(X, y + 3, 8, 3, 'g4'); l.p(X + 4, y + 6, 'y3'); l.p(X + 2, y + 2, 'g5'); l.p(X + 5, y + 1, 'g5'); l.p(X + 3, y + 1, 'g4'); } }
    else if (b === 'pack') { if (dir === 'd') { l.r(cx - 8, y + 1, 2, 7, 'g2'); l.r(cx + 6, y + 1, 2, 7, 'g2'); } else { l.r(x, y, w, 9, 'g2'); l.r(x, y, w, 3, 'g3'); l.r(x + 2, y + 4, w - 4, 4, 'b3'); l.p(x + (w >> 1), y + 5, 'y3'); l.r(x, y - 2, w, 2, 'r2'); } }
    else if (b === 'lantern') { if (dir === 'd') { l.r(cx - 8, y + 1, 2, 7, 'b2'); l.r(cx + 6, y + 1, 2, 7, 'b2'); l.l(cx + 7, y, cx + 10, y - 8, 'b2'); l.r(cx + 9, y - 7, 4, 5, 'y4'); } else { l.r(x, y, w, 9, 'b2'); l.r(x + 1, y + 1, w - 2, 3, 'b3'); l.l(x + 1, y, x - 1, y - 8, 'b2'); l.r(x - 3, y - 7, 4, 5, 'y4'); l.r(x - 2, y - 6, 2, 3, 'w'); } }
    else if (b === 'scrolls') { const X = back ? cx - 3 : dir === 's' ? cx - 10 : cx - 9; l.r(X, y - 3, 6, 11, 'b2'); l.r(X, y + 1, 6, 1, 'y3'); if (dir !== 'd' || 1) { l.r(X + 1, y - 7, 2, 4, 's5'); l.r(X + 4, y - 6, 1, 3, 's5'); l.p(X + 1, y - 7, 'r2'); } }
  }));
}
function paintNeck(p, id, dir, cx, y, f) {
  const n = NECK[id]; if (!n) return;
  if (n === 'bow') { if (dir !== 'u') p.s(cx - 4, y - 1, ['bb..bb..'.replace(/b/g, 'r').slice(0, 7), 'rRryrRr', 'rr...rr'], M); return; }
  if (n === 'bell') { p.r(cx - 5, y, 10, 1, 'r2'); if (dir !== 'u') { p.r(cx - 1, y + 1, 3, 2, 'y3'); p.p(cx, y + 2, 'b1'); p.p(cx - 1, y + 1, 'y4'); } return; }
  if (n === 'lei') { const c = ['k2', 'y3', 'w', 'u3', 'k3']; for (let i = -5; i < 5; i++) { p.p(cx + i, y + (Math.abs(i) < 3 ? 1 : 0), c[(i + 5) % 5]); p.p(cx + i, y + 1 + (Math.abs(i) < 3 ? 1 : 0), i % 2 ? 'g3' : c[(i + 7) % 5]); } return; }
  p.r(cx - 6, y - 1, 12, 3, n[0]); p.r(cx - 5, y - 1, 9, 1, n[1]); p.r(cx - 6, y + 1, 12, 1, n[2]); for (let i = -5; i < 6; i += 3) p.p(cx + i, y, n[1]);
  const sx = dir === 's' ? cx - 8 - (f % 2) : dir === 'u' ? cx - 1 : cx + 2; if (dir === 's') { p.r(sx, y, 4, 2, n[0]); p.r(sx - 1, y + 1, 2, 2, n[2]); } else { p.r(sx, y + 1, 3, 6, n[0]); p.r(sx, y + 6, 3, 1, n[1]); p.p(sx + 2, y + 3, n[2]); }
}

// Draws any character. who: 'pip' or a villager spec {species, cloth, tail, ...}
function rig(who, pose, dir, f, gear = {}) {
  const pip = who === 'pip', p = new Px(CW, CH), cx = 22; const spec = pip ? null : who; const H = pip ? null : HEADS[spec.species];
  const d = dir; let bob = 0, lift = 0, sq = 0, legs = [0, 0], arms = 'down', eyes = 'open';
  if (pose === 'walk') { const q = [0, 2, 3, 2, 0, -2, -3, -2][f % 8]; bob = f % 4 === 0 ? -1 : 0; legs = [q, -q]; arms = q > 1 ? 'swingA' : q < -1 ? 'swingB' : 'down'; f = (f % 8) >> 1; }
  else if (pose === 'sit') { sq = 3; bob = f % 2 ? 1 : 0; if (f === 3) eyes = 'blink'; }
  else if (pose === 'idle') { bob = f % 2 ? 1 : 0; if (f === 3) eyes = 'blink'; }
  else if (pose === 'celebrate') { lift = [0, -4, -7, -4][f % 4]; arms = 'up'; eyes = 'happy'; }
  else if (pose === 'wave') { arms = f % 2 ? 'waveA' : 'waveB'; eyes = 'happy'; }
  else if (pose === 'study') { sq = 3; arms = 'book'; eyes = f % 4 === 3 ? 'blink' : 'down'; }
  else if (pose === 'relax') { sq = 3; arms = 'mug'; eyes = f % 4 < 2 ? 'happy' : 'open'; bob = f % 2 ? 1 : 0; }
  else if (pose === 'fish') { arms = 'rod'; if (f === 3) eyes = 'blink'; }
  else if (pose === 'garden') { arms = 'can'; bob = f % 2 ? 1 : 0; eyes = 'down'; }
  else if (pose === 'build') { arms = f % 2 ? 'hammerUp' : 'hammerDown'; bob = f % 2 ? 0 : 1; }
  if (pose === 'sleep') return sleeper(p, who, H, f, gear, cx);
  const top = FOOT - 11 + lift + sq, by = top + bob, hx = cx - 10, hy = by - 14; // torso top, head origin
  const limb = pip ? 'b1' : spec.limb || M[H.fur], limbD = 'b0';
  const ring = pip ? [['r3', 'r2'], ['r1', 'r0']] : null;
  const drawTail = () => {
    const w = f % 4 === 1 ? 1 : f % 4 === 3 ? -1 : 0;
    if (pip) p.blit(layer(CW, CH, (l) => tail(l, d === 's' ? [[cx - 4, by + 8], [cx - 15, by + 10 + w], [cx - 16 + w, by - 3]] : d === 'u' ? [[cx + 1, by + 7], [cx + 12, by + 12], [cx + 13 + w, by - 1]] : [[cx + 4, by + 8], [cx + 14, by + 10], [cx + 14 + w, by - 2]], ring, 3.7)));
    else if (spec.tail === 'bush') p.blit(layer(CW, CH, (l) => { const c = spec.tailCol; const s = d === 's' ? -1 : 1; l.e(cx + s * 9, by + 2 + w, 4, 6.5, c[1]); l.e(cx + s * 9 - 1, by + 1 + w, 2.6, 5, c[0]); l.e(cx + s * 11, by - 4 + w, 2.6, 2.6, c[2] || c[0]); }));
    else if (spec.tail === 'shell') p.blit(layer(CW, CH, (l) => { const X = d === 's' ? cx - 4 : cx; l.e(X, by + 3, d === 's' ? 7 : 9.5, 8.5, 'b3'); l.e(X - 1, by + 2, d === 's' ? 5 : 7, 6, 'b4'); if (d === 'u') for (const [a, b] of [[-4, 0], [2, 0], [-1, 5], [-1, -4]]) { l.r(X + a, by + 2 + b, 3, 3, 'b2'); } }));
    else if (spec.tail === 'puff') { if (d !== 'd') p.blit(layer(CW, CH, (l) => l.e(d === 's' ? cx - 6 : cx, by + 7, 2.5, 2.5, 'w'))); }
    else if (spec.tail === 'long') p.blit(layer(CW, CH, (l) => { const s = d === 's' ? -1 : 1; for (let i = 0; i < 9; i++) l.e(cx + s * (4 + i), by + 8 - (i * i) / 18, 2 - i * 0.1, 1.8, spec.tailCol[0]); }));
    else if (spec.tail === 'wings') p.blit(layer(CW, CH, (l) => { const s = f % 2; for (const k of d === 's' ? [-1] : [-1, 1]) { l.e(cx + k * (9 - s), by + 1, 6 - s, 5.5, spec.tailCol[0]); l.e(cx + k * (8 - s), by + 7, 4, 4, spec.tailCol[1]); l.e(cx + k * (10 - s), by, 2, 2, spec.tailCol[2]); } }));
  };
  if (d !== 'u') { drawTail(); if (pip && gear.back) paintBack(p, gear.back, d, cx, by, f); }
  // legs
  p.blit(layer(CW, CH, (l) => {
    const fy = FOOT + lift; if (sq) { l.r(cx - 7, fy - 3, 5, 3, limb); l.r(cx + 2, fy - 3, 5, 3, limb); l.r(cx - 7, fy - 3, 2, 1, 'b2'); l.r(cx + 5, fy - 3, 2, 1, 'b2'); }
    else if (d === 's') { l.r(cx - 3 + legs[0], fy - 4 - (legs[0] > 0 ? 1 : 0), 4, 4, limb); l.r(cx + legs[1], fy - 4 - (legs[1] > 0 ? 1 : 0), 4, 4, limb); l.r(cx + 1 + legs[1], fy - 2 - (legs[1] > 0 ? 1 : 0), 4, 2, limb); }
    else { l.r(cx - 5, fy - 4 + (legs[0] < 0 ? -2 : 0), 4, 4, limb); l.r(cx + 1, fy - 4 + (legs[1] < 0 ? -2 : 0), 4, 4, limb); }
  }, limbD));
  // torso and clothes
  p.blit(layer(CW, CH, (l) => { const o = pip ? OUTFITS[gear.body] : spec.cloth; if (o) dress(l, cx, by, d, o, sq); else torso(l, cx, by, d, pip ? PIP_FUR : [M[H.fur], M[H.fur], limb], sq); }));
  const sleeve = pip ? (OUTFITS[gear.body] ? OUTFITS[gear.body][0] : 'r2') : spec.cloth ? spec.cloth[0] : M[H.fur];
  const arm = (x, y, w, h, tipY) => p.blit(layer(CW, CH, (l) => { l.r(x, y, w, h, sleeve); if (tipY === 'top') l.r(x, y, w, 2, limb); else if (tipY === 'left') l.r(x, y, 2, h, limb); else if (tipY === 'right') l.r(x + w - 2, y, 2, h, limb); else l.r(x, y + h - 2, w, 2, limb); }));
  const armsLow = () => {
    if (d === 's') { const o = arms === 'swingA' ? 2 : arms === 'swingB' ? -2 : 0; if (['down', 'swingA', 'swingB'].includes(arms)) arm(cx - 1 + o, by + 2, 3, 6); }
    else if (['down', 'swingA', 'swingB', 'waveA', 'waveB'].includes(arms)) { const a = arms === 'swingA' ? -1 : 0, b = arms === 'swingB' ? -1 : 0; arm(cx - 8, by + 2 + a, 3, 6); if (!arms.startsWith('wave')) arm(cx + 5, by + 2 + b, 3, 6); }
  };
  if (d === 'u') { armsLow(); drawTail(); if (pip && gear.back) paintBack(p, gear.back, d, cx, by, f); } else armsLow();
  if (pip && gear.neck && d === 'u') paintNeck(p, gear.neck, d, cx, by, f);
  // head
  const rows = pip ? (d === 'd' ? PIP_FRONT : d === 's' ? PIP_SIDE : pipBack) : H.rows; const hd = headPx(rows, pip ? PM : M);
  if (!pip && d === 'u') { const keep = new Set(['b0'].map((c) => c)); for (let y = 4; y < 15; y++) for (let x = 0; x < 20; x++) if (hd.at(x, y) && hd.at(x - 1, y) && hd.at(x + 1, y) && !keep.has(0)) hd.p(x, y, M[H.fur]); }
  else if (d !== 'u') paintEyes(hd, d, eyes, pip ? (x, y) => (y > 8 && d === 'd' ? 's5' : 'r3') : () => M[H.fur === 'v' && spec.species === 'owl' ? 'u' : H.fur === 't' ? 't' : H.fur === 'n' && spec.species === 'hedgehog' ? 'M' : H.fur], pip);
  const headDx = !pip && d === 's' ? 1 : 0;
  p.blit(hd, hx + headDx, hy);
  if (pip) {
    if (gear.neck && d !== 'u') paintNeck(p, gear.neck, d, cx, by + 1, f);
    const hg = new Px(CW, CH); // gear drawn in head space
    if (gear.face && FACE[gear.face] && d !== 'u') { const fl = new Px(20, 16); FACE[gear.face](fl, d === 's'); hg.blit(fl, hx, hy); }
    if (gear.head && HATS[gear.head]) { const [oy, hr] = HATS[gear.head]; hg.s(hx, hy + oy, hr, { ...M, r: 'r2', w: 's5' }); }
    p.blit(hg);
  } else if (spec.hat) { const [oy, hr] = spec.hat; p.s(hx + headDx, hy + oy, hr, { ...M, w: 's5' }); }
  if (!pip && spec.glasses && d !== 'u') { const fl = new Px(20, 16); rim(fl, false, 'b1', null); p.blit(fl, hx + headDx, hy); }
  // arms that sit in front of the head, and props
  if (arms === 'up') { arm(cx - 11, by - 5, 3, 7, 'top'); arm(cx + 8, by - 5, 3, 7, 'top'); }
  if (arms.startsWith('wave')) arm(cx + 8 + (arms === 'waveA' ? 1 : 0), by - 4, 3, 7, 'top');
  if (arms === 'book') { const flip = f % 4 === 2; p.blit(layer(CW, CH, (l) => { l.r(cx - 8, by + 2, 16, 6, 'u1'); l.r(cx - 7, by + 1, 7, 6, 's5'); l.r(cx, by + 1, 7, 6, 's5'); l.r(cx - 1, by + 1, 1, 6, 's3'); for (let j = 0; j < 2; j++) { l.r(cx - 6, by + 3 + j * 2, 4, 1, 's3'); l.r(cx + 1, by + 3 + j * 2, 4, 1, 's3'); } if (flip) l.poly([[cx, by + 1], [cx + 4, by - 2], [cx + 4, by + 4], [cx, by + 7]], 'w'); })); arm(cx - 9, by + 4, 3, 3, 'top'); arm(cx + 6, by + 4, 3, 3, 'top'); }
  if (arms === 'mug') { p.blit(layer(CW, CH, (l) => { l.r(cx - 3, by + 2, 6, 5, 's5'); l.r(cx + 3, by + 3, 1, 3, 's4'); l.r(cx - 2, by + 2, 4, 1, 'y1'); l.r(cx - 3, by + 4, 6, 1, 'g4'); })); arm(cx - 6, by + 3, 3, 3, 'top'); arm(cx + 4, by + 3, 3, 3, 'top'); }
  if (arms === 'rod') { const t = f % 4 === 1 ? 1 : 0; p.l(cx + 3, by + 5, cx + 17, by - 13 + t, 'b2'); p.l(cx + 4, by + 5, cx + 18, by - 13 + t, 'b4'); arm(cx + 1, by + 3, 5, 3, 'right'); }
  if (arms === 'can') { const t = f % 2; p.blit(layer(CW, CH, (l) => { l.r(cx + 7, by + 1 + t, 6, 5, 'u2'); l.r(cx + 7, by + 1 + t, 6, 1, 'u4'); l.l(cx + 13, by + 4 + t, cx + 16, by + 2 + t * 2, 'u3'); l.r(cx + 8, by - 1 + t, 4, 1, 'u1'); })); for (let i = 0; i < 4; i++) p.p(cx + 17 + (i % 2), by + 4 + t * 2 + i * 2 - (f % 2), 'u4'); arm(cx + 2, by + 2, 5, 3, 'right'); }
  if (arms === 'hammerUp') { p.blit(layer(CW, CH, (l) => { l.r(cx + 9, by - 9, 2, 8, 'b3'); l.r(cx + 6, by - 12, 8, 4, 's3'); l.r(cx + 6, by - 12, 8, 1, 's4'); })); arm(cx + 6, by - 2, 4, 4, 'top'); }
  if (arms === 'hammerDown') { p.blit(layer(CW, CH, (l) => { l.r(cx + 5, by + 5, 8, 2, 'b3'); l.r(cx + 12, by + 2, 4, 8, 's3'); l.r(cx + 12, by + 2, 1, 8, 's4'); })); arm(cx + 3, by + 3, 4, 3, 'right'); }
  return p;
}
function sleeper(p, who, H, f, gear, cx) { // curled up on the ground
  const y = FOOT - 9 + (f % 2 ? 1 : 0), pip = who === 'pip'; const col = pip ? (OUTFITS[gear.body] || ['r2', 'r3', 'r1']) : who.cloth || ['b2', 'b3', 'b1'];
  p.blit(layer(CW, CH, (l) => { l.e(cx + 3, y + 4, 11, 6, col[2]); l.e(cx + 2, y + 3, 10, 5, col[0]); l.e(cx, y + 1, 6, 2.4, col[1]); }));
  const hd = headPx(pip ? PIP_FRONT : H.rows, pip ? PM : M); paintEyes(hd, 'd', 'sleep', pip ? (x, yy) => (yy > 8 ? 's5' : 'r3') : () => M[H.fur], pip); p.blit(hd, cx - 17, y - 8);
  if (pip && gear.head && HATS[gear.head]) p.s(cx - 17, y - 8 + HATS[gear.head][0], HATS[gear.head][1], { ...M, r: 'r2' });
  if (pip) p.blit(layer(CW, CH, (l) => tail(l, [[cx + 14, y + 6], [cx + 6, y + 12], [cx - 7, y + 8]], [['r3', 'r2'], ['r1', 'r0']], 3.4)));
  return p;
}

const cache = new Map();
function cached(key, make) { let c = cache.get(key); if (!c) { c = make().canvas(); if (cache.size > 900) cache.clear(); cache.set(key, c); } return c; }
export function pipFrame(pose, dir, f, gear) { const g = gear || {}; const k = `p|${pose}|${dir}|${f}|${g.head || ''}|${g.face || ''}|${g.neck || ''}|${g.back || ''}|${g.body || ''}`; return cached(k, () => { const flip = dir === 'l'; const px = rig('pip', pose, dir === 'l' || dir === 'r' ? 's' : dir, f, g); return flip ? px.flip() : px; }); }
export const VSPEC = {
  quill: { species: 'hedgehog', cloth: ['u1', 'u2', 'u0', 'y3', 'button'], limb: 'b2', glasses: true },
  bramble: { species: 'badger', cloth: ['r2', 'r3', 'r1', 'b2', 'bib'], limb: 's1' },
  clover: { species: 'rabbit', cloth: ['g3', 'g4', 'g2', 's5', 'bib'], limb: 's4', tail: 'puff', hat: [-1, ['', '', '', '', '', '.....yYyYyYyYyY.....', '....kkkkkkkkkkkk....'].slice(0, 0)] },
  juniper: { species: 'otter', cloth: ['#5db39c', '#a3dcae', '#368489', 's5', 'robe'], limb: 'b2', tail: 'long', tailCol: ['b2'] },
  orla: { species: 'owl', cloth: ['p1', 'p2', 'p0', 'y3', 'stars'], limb: 'y2', tail: null },
  tamsin: { species: 'fox', cloth: ['g2', 'g3', 'g1', 'b2', 'belt'], limb: 'b1', tail: 'bush', tailCol: ['y2', 'y1', 'w'] },
  pocket: { species: 'squirrel', cloth: ['y2', 'y3', 'y1', 'r2', 'stripe'], limb: 'r2', tail: 'bush', tailCol: ['r3', 'r2', 'r4'] },
  maple: { species: 'deer', cloth: ['r3', 'r4', 'r2', 'y3', 'robe'], limb: 'b2', tail: 'puff' },
  bao: { species: 'tanuki', cloth: ['g2', 'g4', 'g1', 'b4', 'belt'], limb: 'b1', tail: 'bush', tailCol: ['b4', 'b2', 'b1'] },
  nimbus: { species: 'hare', cloth: ['u2', 'u3', 'u1', 'w', 'fur'], limb: 'u4', tail: 'puff' },
  vesper: { species: 'moth', cloth: ['p2', 'p3', 'p1', 'y4', 'stars'], limb: 'p2', tail: 'wings', tailCol: ['p4', 'u4', 'y3'] },
  glim: { species: 'bat', cloth: ['s1', 's2', 's0', 'u3', 'button'], limb: 'p1', tail: 'wings', tailCol: ['p1', 'p1', 'p2'] },
  rill: { species: 'frog', cloth: ['r2', 'r3', 'r1', 'y3', 'button'], limb: 'g3' },
  fennel: { species: 'tortoise', cloth: ['b3', 'b4', 'b2', 'y3', 'belt'], limb: 'g4', tail: 'shell', hat: HATS.straw },
  dig: { species: 'mole', cloth: ['u1', 'u2', 'u0', 'y3', 'bib'], limb: 's2', hat: HATS.miner },
};
for (const k in VSPEC) if (VSPEC[k].hat && !VSPEC[k].hat[1].length) delete VSPEC[k].hat;
export function villagerFrame(id, pose, dir, f) { return cached(`v|${id}|${pose}|${dir}|${f}`, () => { const px = rig(VSPEC[id], pose, dir === 'l' || dir === 'r' ? 's' : dir, f); return dir === 'l' ? px.flip() : px; }); }
// Flat icon of one wardrobe piece, worn by a faint Pip for context
export function gearIcon(slot, id) { return pipFrame('idle', slot === 'back' ? 'u' : 'd', 0, { [slot]: id }); }

// ---------------------------------------------------------------- wildlife (two frames each, facing right)
const W = {
  butterfly: [['.PP...PP.', 'PqPk.kPqP', 'PPPPkPPPP', '.PPPkPPP.', 'PqP.k.PqP', '.P..k..P.'], ['...PkP...', '..PPkPP..', '..PPkPP..', '...PkP...', '..PPkPP..', '...P.P...']],
  robin: [['...nnn...', '..nknnn..', '.yRRnnnn.', '..RRRnnnn', '..RRMnn..', '...MM....', '...k.k...'], ['.........', '...nnn...', '..nknnn..', '.yRRnnnn.', '..RRRnnnn', '..RRMnn..', '...k.k...']],
  bluetit: [['...BBB...', '..Wkbb...', '.kWWbbbb.', '..yyybbbb', '..yyyyb..', '...yy....', '...k.k...'], ['.........', '...BBB...', '..Wkbb...', '.kWWbbbb.', '..yyybbbb', '..yyyyb..', '...k.k...']],
  duck: [['..GGG.....', '..GkG.....', 'yyGGG.....', '...WW...n.', '..nnNNNnn.', '..nNNNNNn.', '...nnnnn..'], ['..GGG.....', '..GkG.....', 'yyGGG.....', '...WW....n', '..nnNNNnn.', '..nNNNNNn.', '...nnnnn..']],
  frog: [['..ll...ll..', '.lkll.lkll.', '.lllllllll.', '.llkkkkkll.', 'llLLLLLLLll', 'Gl.LLLLL.lG', 'GG.......GG'], ['...........', '..ll...ll..', '.lkll.lkll.', '.lllllllll.', 'llLkkkkkLll', 'GlLLLLLLLlG', 'GG.......GG']],
  bunny: [['..mm.......', '..mm.......', '..mmm......', '.mkmmmmm...', '.mmmmmmmm..', '..Mmmmmmmw.', '..mm..mmm..'], ['...........', '..mm.......', '..mm.......', '.mmmmmmmm..', '.mkmmmmmmm.', '.mmMmmmmmmw', '.m.....mm..']],
  squirrelw: [['......RR.', '.....RRRR', '.RR..RR.R', 'RkRR.RR..', '.RRRRRR..', '.oRRRR...', '.R.RR....'], ['.....RRR.', '.....RR.R', '.RR..RR..', 'RkRR.RR..', '.RRRRRR..', '.oRRRR...', '..RR.R...']],
  hedgelet: [['....x.x.x..', '..xnxnxnxx.', '.xnnxnxnxnx', 'MMnnnxnxnxn', 'kMkMMnnnnn.', '..MM..MM...'], ['....x.x.x..', '..xnxnxnxx.', '.xnnxnxnxnx', 'MMnnnxnxnxn', 'kMkMMnnnnn.', '.MM....MM..']],
  dragonfly: [['.CC.CC....', '..CcC.....', 'kBBbbbbbb.', '..CcC.....', '.CC.CC....'], ['..........', '.CCCC.....', 'kBBbbbbbb.', '.CCCC.....', '..........']],
  koi: [['....RR....', '..RRWWRR.R', '.WRRRWWRRR', 'kWWRRRWR.R', '..WWRRR...'], ['....RR....', '..RRWWRR..', '.WRRRWWRRR', 'kWWRRRWRRR', '..WWRRR.R.']],
  owlet: [['.nn...nn.', '.nnnnnnn.', 'nMyMnMyMn', 'nMkMnMkMn', 'nnMMaMMnn', 'nNMNMNMNn', '.nMNMNMn.', '..nnnnn..', '..a...a..'], ['.nn...nn.', '.nnnnnnn.', 'nMMMnMMMn', 'nMkMnMkMn', 'nnMMaMMnn', 'nNMNMNMNn', '.nMNMNMn.', '..nnnnn..', '..a...a..']],
  foxcub: [['.a.a........', '.aaa.....WW.', 'akaaa...aaW.', 'WWaaaaaaaa..', '..Waaaaaa...', '..aa..aa....', '..x...x.....'], ['.a.a........', '.aaa....WW..', 'akaaa..aaW..', 'WWaaaaaaaa..', '..Waaaaaa...', '...aa.aa....', '...x..x.....']],
  snowbird: [['...WWW...', '..WkWWW..', '.yWWWWTT.', '..WWWWTTT', '..WWWWT..', '...WW....', '...k.k...'], ['.........', '...WWW...', '..WkWWW..', '.yWWWWTT.', '..WWWWTTT', '..WWWWT..', '...k.k...']],
  panda: [['.kk....kk..', '.kWWWWWWk..', '.WkkWWkkW..', '.WkWWWWkW..', '.WWWkkWWW..', 'kkkWWWWkkk.', 'kkkkkkkkkk.', '.kWWWWWWk..', '.kk....kk..'], ['.kk....kk..', '.kWWWWWWk..', '.WkkWWkkW..', '.WWWWWWWW..', '.WWWkkWWW..', 'kkkWWWWkkk.', 'kkkkkkkkkk.', '.kWWWWWWk..', '.kk....kk..']],
  moonmoth: [['.uu...uu.', 'uYuk.kuYu', 'uuuukuuuu', '.uuukuuu.', '.VuukuuV.', '.V..k..V.', '.V.....V.'], ['...uku...', '..uukuu..', '..uukuu..', '...uku...', '..VukuV..', '..V.k.V..', '..V...V..']],
  gemsnail: [['....BBB....', '...BCcBB...', '..BCBcBbB..', '..BcBBcbB..', 'S.bBccBbb..', 'SSSbbbbbSS.', '.SSSSSSSSSS'], ['....BBB....', '...BCcBB...', '..BCBcBbB..', '..BcBBcbB..', '.SbBccBbb..', '.SSbbbbbSS.', '.SSSSSSSSS.']],
  russetmouse: [['..oo.......', '..oRo.RRR..', '.kRRRRRRRR.', 'pRRRRRRRRRR', '..MMRRRR..R', '...m..m..RR'], ['..oo.......', '..oRo.RRR..', '.kRRRRRRRR.', 'pRRRRRRRRR.', '..MMRRRR.RR', '....mm...R.']],
  heron: [['..ttt.....', 'yyCkB.....', '..CB......', '...CB.....', '...CB.....', '...CBBB...', '...CCBBBb.', '....CCBBbb', '.....CC...', '.....x.x..', '.....x.x..', '.....x.x..', '....xx.xx.'], ['..........', '..ttt.....', 'yyCkB.....', '..CB......', '...CB.....', '...CBBB...', '...CCBBBb.', '....CCBBbb', '.....CC...', '.....x.xx.', '.....x....', '.....x....', '....xx....']],
  lumibug: [['..Y...Y..', '...y.y...', '..VVVVV..', '.VYVYVYV.', '.vVVVVVv.', '..vyYyv..', '...YyY...'], ['.Y.....Y.', '..y...y..', '..VVVVV..', '.VYVYVYV.', '.vVVVVVv.', '..vYyYv..', '...yYy...']],
};
const swap = (id, m) => W[id].map((fr) => fr.map((r) => [...r].map((c) => m[c] || c).join('')));
W.snowfox = swap('foxcub', { a: 'W', W: 'C', x: 'T' }); W.gemfinch = swap('bluetit', { B: 'P', b: 'V', W: 'C', y: 'B' });
export const WILDLIFE = Object.keys(W);
export function critter(id, f = 0) { return cached(`w|${id}|${f % 2}`, () => art(W[id][f % 2]).outline('b0')); }
