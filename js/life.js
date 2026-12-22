// Who is out and about. Villagers follow gentle daily routines, stop to chat and greet Pip; animals wander, hide and fly off.
import { VILLAGERS } from './catalog.js';
import { ROUTINE, MOOD, CHATS, SMALL, VISITORS, ROOMS } from './realm.js';

const T = 16, rnd = (a) => a[(Math.random() * a.length) | 0];
const WORK = { quill: 'study', bramble: 'build', clover: 'garden', juniper: 'relax', pocket: 'wave', tamsin: 'idle', orla: 'study' };
const tileOf = (e) => [Math.floor(e.x / T), Math.floor((e.y - 1) / T)];

// ---------------------------------------------------------------- where should somebody be right now?
function placeFor(E, n, what) {
  const v = E.v, near = (o) => { const [fw, fh] = E.fp(o); return E.nearestFree(o.x + ((Math.random() * fw) | 0), o.y + fh, 4); };
  if (what === 'home') { const o = v.placed.find((p) => p.id === n.bid); return o && { at: near(o), o, home: true }; }
  if (what === 'teahouse' || what === 'market') { const o = v.placed.find((p) => p.t === what); return o && { at: near(o), o, visit: what }; }
  if (what === 'path') { const k = Object.keys(v.path).filter((q) => v.path[q] !== 'bridge'); for (let i = 0; i < 8 && k.length; i++) { const [x, y] = rnd(k).split(',').map(Number); if (E.free(x, y)) return { at: [x, y] }; } return { at: E.nearestFree(n.hx + ((Math.random() * 9) | 0) - 4, n.hy + ((Math.random() * 7) | 0) - 2, 5) }; }
  if (what === 'water') { const l = E.shore(); const q = l.length && rnd(l); return q && { at: [q[0], q[1]], dir: q[2] }; }
  if (what === 'bridge') { const b = E.w.def.bridge; return { at: E.nearestFree(b.x - 1, b.y + 1, 4) }; }
  const l = v.placed.filter((p) => (what === 'garden' ? ['daisies', 'tulips', 'poppies', 'lavenders', 'sunflowers', 'bluebells', 'foxgloves', 'carrots', 'pumpkins'].includes(p.t) : what === 'tree' ? p.t.startsWith('t_') : p.t === what)); const o = l.length && rnd(l); return o && { at: near(o), look: o };
}
function choose(E, n) {
  const r = ROUTINE[n.id]; if (!r) return null; const list = [...(r[E.env.tod] || r.day)]; while (list.length) { const i = (Math.random() * list.length) | 0, k = list.splice(i, 1)[0]; const p = placeFor(E, n, k); if (p?.at) return { k, ...p }; } const p = placeFor(E, n, 'home'); return p?.at ? { k: 'home', ...p } : null;
}
function settle(E, n, g) { // arrived: do the thing they came for
  n.path = []; n.act = g.k; n.next = E.t + 11 + Math.random() * 16; if (g.dir) n.dir = g.dir; else if (g.look) E.face(n, (g.look.x + 0.5) * T, g.look.y * T); else n.dir = Math.random() < 0.7 ? 'd' : rnd(['l', 'r']);
  if (g.home || g.visit) { const night = E.env.tod === 'night'; if (g.visit || night || Math.random() < 0.45) { n.in = g.visit || g.o.t; n.next = E.t + (night ? 40 : 18) + Math.random() * 20; n.pose = 'idle'; return; } n.pose = WORK[n.id] || 'idle'; n.dir = 'd'; return; }
  n.pose = MOOD[g.k] === 'stroll' ? 'idle' : MOOD[g.k] || 'idle'; if (n.pose === 'wave') n.pose = 'idle'; if (['relax', 'study'].includes(n.pose)) n.dir = 'd'; if (['garden', 'build'].includes(n.pose) && !'lr'.includes(n.dir)) n.dir = 'r'; if (g.k === 'path') n.next = E.t + 2 + Math.random() * 5;
}
export function spawn(E) {
  const v = E.v, kind = E.kind; if (!v) return;
  if (kind === 'home') {
    E.npcs = E.town;
    for (const id in VILLAGERS) {
      const d = VILLAGERS[id], o = d.home && v.placed.find((p) => p.t === d.home && !(E.anims[p.id]?.kind === 'build')); if (!o) { delete E.town[id]; continue; }
      const n = E.town[id]; if (n) { if (n.bid !== o.id || n.bx !== o.x || n.by !== o.y) { n.bid = o.id; n.bx = o.x; n.by = o.y; n.hx = o.x + 1; n.hy = o.y + E.fp(o)[1]; } continue; }
      const [fw, fh] = E.fp(o), at = E.nearestFree(o.x + fw - 1, o.y + fh); if (!at) continue; const q = (E.town[id] = { id, bid: o.id, bx: o.x, by: o.y, hx: at[0], hy: at[1], x: at[0] * T + 8, y: at[1] * T + 11, dir: 'd', pose: 'idle', path: [], next: E.t + 3 + Math.random() * 6, t: Math.random() * 3, act: 'home' });
      if (v.met[id]) { const g = choose(E, q); if (g) { q.x = g.at[0] * T + 8; q.y = g.at[1] * T + 11; settle(E, q, g); } } else q.next = E.t + 1e6; // somebody new waits outside to be met
    }
    if (v.visitor && !E.town.visitor) { const p = v.placed.find((o) => o.t === 'campfire') || { x: 21, y: 21 }; const at = E.nearestFree(p.x + 2, p.y + 1); if (at) E.town.visitor = { id: v.visitor.id, visitor: true, x: at[0] * T + 8, y: at[1] * T + 11, hx: at[0], hy: at[1], dir: 'd', pose: 'idle', path: [], next: E.t + 4, t: 0 }; } else if (!v.visitor) delete E.town.visitor;
    return;
  }
  E.npcs = E.npcs === E.town ? {} : E.npcs;
  const put = (id, x, y, more) => { if (E.npcs[id]) return; const at = E.nearestFree(x, y); if (at) E.npcs[id] = { id, x: at[0] * T + 8, y: at[1] * T + 11, hx: at[0], hy: at[1], dir: 'd', pose: 'idle', path: [], next: E.t + 5, t: 0, ...more }; };
  if (kind === 'room') { const b = E.w.bld, r = ROOMS[b]; for (const id in E.town) { const n = E.town[id]; if (n.in !== b) continue; if (id === r.who) put(id, r.at[0], r.at[1], { stay: true, pose: WORK[id] === 'wave' ? 'idle' : WORK[id] || 'idle', next: 1e9, dir: ['build', 'garden'].includes(WORK[id]) ? 'r' : 'd' }); else put(id, 3 + (id.length % 4), 8, { pose: 'relax', next: 1e9 }); } return; }
  if (kind === 'wild') { const id = Object.keys(VILLAGERS).find((k) => VILLAGERS[k].region === E.region), m = E.w.def.npc; if (id && m) put(id, m[0], m[1]); }
}
function chat(E, l) { // two villagers meet
  if (E.t < (E.chatAt || 6)) return; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    const a = l[i], b = l[j]; if (a.visitor || b.visitor || a.path.length || b.path.length || a.act === 'home' || b.act === 'home' || Math.hypot(a.x - b.x, a.y - b.y) > 42 || !E.v.met[a.id] || !E.v.met[b.id]) continue;
    const line = CHATS.find((c) => (c[0] === a.id && c[1] === b.id) || (c[0] === b.id && c[1] === a.id)); const s = line || [a.id, b.id, ...rnd(SMALL)]; const p = s[0] === a.id ? a : b, q = p === a ? b : a; E.face(a, b.x, b.y); E.face(b, a.x, a.y); a.next = Math.max(a.next, E.t + 8); b.next = Math.max(b.next, E.t + 8); if (a.pose !== 'relax') a.pose = 'idle'; if (b.pose !== 'relax') b.pose = 'idle'; E.chatAt = E.t + 22 + Math.random() * 20;
    if (Math.hypot(p.x - E.pip.x, p.y - E.pip.y) < 110) E.cb.overhear?.(p, s[2], q, s[3]); else { p.em = { k: 'dots', to: E.t + 2.6 }; setTimeout(() => { q.em = { k: rnd(['laugh', 'heart', 'note', 'bulb']), to: E.t + 2.6 }; }, 1700); } return;
  }
  E.chatAt = E.t + 1.5;
}
export function step(E, dt) {
  const home = E.kind === 'home', out = []; const e = E.pip;
  for (const k in E.npcs) {
    const n = E.npcs[k]; if (n.in && home) { n.t += dt; if (E.t > n.next) { const night = E.env.tod === 'night' && ROUTINE[n.id]?.night.length === 1; if (night) { n.next = E.t + 30; continue; } n.in = null; n.next = 0; } else continue; }
    E.walk(n, dt * 0.62); if (!n.path.length) out.push(n);
    const d = Math.hypot(n.x - e.x, n.y - e.y); // a small wave when Pip comes by
    if (d < 30 && !n.path.length && !n.busy && E.v.met[n.id] && E.t > (n.hi || 0) && !n.stay) { n.hi = E.t + 70; const was = n.pose; E.face(n, e.x, e.y); if (n.dir === 'u') n.dir = 'd'; n.pose = 'wave'; n.em = { k: rnd(['heart', 'note', 'laugh']), to: E.t + 2 }; n.next = Math.max(n.next, E.t + 3); setTimeout(() => { if (n.pose === 'wave') n.pose = was; }, 1800); continue; }
    if (n.busy || n.path.length || E.t < n.next || n.stay) continue;
    if (home && !n.visitor && ROUTINE[n.id]) { const g = choose(E, n); if (!g) { n.next = E.t + 6; continue; } if (!E.go(n, g.at[0], g.at[1], () => settle(E, n, g))) { n.path = []; n.done = null; n.pose = 'idle'; n.next = E.t + 4; } }
    else { n.next = E.t + 4 + Math.random() * 7; const x = n.hx + ((Math.random() * 7) | 0) - 3, y = n.hy + ((Math.random() * 5) | 0) - 1; if (Math.random() < 0.6 && E.w.inside(x, y) && E.free(x, y)) E.go(n, x, y, () => { n.pose = 'idle'; n.dir = 'd'; }); else { n.pose = 'idle'; n.dir = 'd'; } }
  }
  if (home) chat(E, out);
}

// ---------------------------------------------------------------- animals
const FLY = ['butterfly', 'dragonfly', 'moonmoth', 'lumibug'], SWIM = ['duck', 'koi'], BIRD = ['robin', 'bluetit', 'snowbird', 'gemfinch', 'owlet'];
export function spawnWild(E) {
  const f = E.v.found, kind = E.kind, night = E.env.tod === 'night'; let want;
  if (kind === 'home') { want = [...new Set(['butterfly', 'robin', ...Object.keys(f).filter((k) => ['butterfly', 'robin', 'bunny', 'hedgelet', 'duck', 'frog', 'dragonfly', 'bluetit', 'squirrelw', 'owlet'].includes(k))])]; if (E.env.season === 'winter' || night) want = want.filter((k) => !['butterfly', 'dragonfly'].includes(k)); if (night) want = [...want.filter((k) => !['robin', 'bluetit'].includes(k)), 'moonmoth', 'moonmoth']; else want = want.filter((k) => k !== 'owlet'); }
  else want = { hollow: ['butterfly', 'bunny', 'frog', 'robin'], autumn: ['foxcub', 'robin', 'squirrelw', 'russetmouse@'], bamboo: ['panda', 'koi', 'dragonfly', 'heron@'], snow: ['snowbird', 'bunny', 'snowbird', 'snowfox@'], star: ['moonmoth', 'moonmoth', 'owlet', 'lumibug@', 'lumibug@'], crystal: ['gemsnail', 'gemsnail', 'moonmoth', 'gemfinch@'], 'cave:star': ['moonmoth'], 'cave:crystal': ['gemsnail'] }[E.region] || [];
  if (E.wild.length === want.length && !E.wild.some((a, i) => a.w !== want[i])) return; const def = E.w.def;
  E.wild = want.map((w, i) => { const k = w.replace('@', ''), glade = w !== k; const fly = FLY.includes(k), swim = SWIM.includes(k); let x, y; if (swim) { const p = def.ponds[0]; x = p[0] * T; y = p[1] * T; } else { const c = glade ? def.glade : def.start; const n = E.nearestFree(Math.floor(c[0]) + ((i * 5) % (glade ? 5 : 13)) - (glade ? 2 : 6), Math.floor(c[1]) + ((i * 7) % (glade ? 5 : 9)) - (glade ? 1 : 5)) || c; x = n[0] * T + 8; y = n[1] * T + 8; } return { w, k, x, y, ox: x, oy: y, fly, swim, bird: BIRD.includes(k), dir: 1, t: i * 1.7, next: E.t + i, hop: 0 }; });
}
function hopTo(E, a, x, y, s = 0.42) { const tx = Math.floor(x / T), ty = Math.floor(y / T); if (!E.w.inside(tx, ty) || !E.free(tx, ty)) return false; a.fx = a.x; a.fy = a.y; a.tx = x; a.ty = y; a.hop = a.hd = s; a.dir = x > a.x ? 1 : -1; return true; }
export function stepWild(E, dt) {
  const e = E.pip, moving = e.pose === 'walk';
  for (const a of E.wild) {
    a.t += dt;
    if (a.fly) { const px = a.x; a.x = a.ox + Math.sin(a.t * 0.42) * 46 + Math.sin(a.t * 1.7) * 7; a.y = a.oy + Math.cos(a.t * 0.33) * 30 + Math.sin(a.t * 2.3) * 5; a.dir = a.x > px ? 1 : -1; }
    else if (a.swim) { const p = E.w.def.ponds[0]; const px = a.x; a.x = p[0] * T + Math.cos(a.t * 0.16) * (p[2] - 1.5) * T; a.y = p[1] * T + Math.sin(a.t * 0.16) * (p[3] - 1.2) * T; a.dir = a.x > px ? 1 : -1; }
    else if (a.hop <= 0 && moving && Math.hypot(a.x - e.x, a.y - e.y) < 24) { const q = Math.atan2(a.y - e.y, a.x - e.x); const s = a.bird ? 0.9 : 0.36, r = a.bird ? 60 : 26; for (const o of [0, 0.7, -0.7, 1.4, -1.4]) if (hopTo(E, a, a.x + Math.cos(q + o) * r, a.y + Math.sin(q + o) * r * 0.8, s)) break; a.next = E.t + 1.5; }
    else if (E.t > a.next) { a.next = E.t + 1.4 + Math.random() * 3.2; const x = a.x + (Math.random() - 0.5) * 34, y = a.y + (Math.random() - 0.5) * 22; if (Math.hypot(x - a.ox, y - a.oy) < 90) hopTo(E, a, x, y); else hopTo(E, a, a.x + (a.ox - a.x) * 0.2, a.y + (a.oy - a.y) * 0.2); }
    if (a.hop > 0) { a.hop -= dt; const q = 1 - Math.max(0, a.hop) / a.hd; a.x = a.fx + (a.tx - a.fx) * q; a.y = a.fy + (a.ty - a.fy) * q; a.lift = Math.sin(q * 3.14) * (a.hd > 0.6 ? 26 : 6); } else a.lift = 0;
  }
}
export { VISITORS, tileOf };
