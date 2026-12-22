// State, persistence, rewards and derived statistics.
// Real progress and the Showcase profile live under different storage keys and never mix.
import { dayKey, addDays, daysBetween, uid, clamp, startOfDay, rng } from './util.js';
import { NEW_GEAR, BUILDINGS, DECOR_ITEMS, FINDS, REGIONS, VILLAGERS, PLANT_INFO, WILD_INFO, TREASURE_INFO, adoptVillage, ensureQuests, sessionLoot, nextDiscovery, questProgress, reqText, allMet, counts, levelOf } from './catalog.js';
import { HOME_ITEMS, VISITORS, FESTS, FEST_MIN, FRIEND, FURN, GROW, heartsOf } from './realm.js';

export const STAGES = [
  { id: 0, at: 0, name: 'Woodland clearing', blurb: 'A quiet clearing in the trees. A good place to start a village.' },
  { id: 1, at: 25, name: 'Sprouting garden', blurb: 'The mist lifts from the west meadow. There is room to grow here.' },
  { id: 2, at: 60, name: 'Growing woodland', blurb: 'The pondside opens up, with calm water and plenty of fish.' },
  { id: 3, at: 120, name: 'Forest sanctuary', blurb: 'The east bank clears, just across the first bridge.' },
  { id: 4, at: 240, name: 'Enchanted forest', blurb: 'The south-east grove and its hidden pool come into the light.' },
  { id: 5, at: 480, name: "Explorer's paradise", blurb: 'The south glade opens. The whole woodland is yours to shape.' },
];
export function stageFor(leaves) { return STAGES.reduce((s, x) => (leaves >= x.at ? x.id : s), 0); }

export const DECOR = [
  { id: 'lantern', name: 'Moss Lantern', leaves: 10, desc: 'A warm little light for evening study.' },
  { id: 'bench', name: 'Reading Bench', leaves: 40, desc: 'A mossy bench with a well-loved book.' },
  { id: 'birdbath', name: 'Songbird Bath', leaves: 90, desc: 'A small blue visitor drops by to splash.' },
  { id: 'hammock', name: 'Rest Hammock', leaves: 180, desc: 'For well-earned breaks.' },
  { id: 'chimes', name: 'Bamboo Chimes', leaves: 200, desc: 'They ring softly in the breeze.' },
  { id: 'lights', name: 'Fairy Lights', leaves: 360, desc: 'A string of golden sparks between the trees.' },
  { id: 'telescope', name: 'Star Telescope', leaves: 420, desc: 'For dreaming about what comes next.' },
  { id: 'jar', name: 'Firefly Jar', special: { streak: 3 }, how: 'Study on 3 days in a row', desc: 'Tiny lights that keep you company.' },
  { id: 'goldlantern', name: 'Golden Lantern', special: { sessions: 10 }, how: 'Complete 10 focus sessions', desc: 'A hand-made lantern, polished with effort.' },
];
export const GEAR = [
  { id: 'crown', slot: 'head', name: 'Leaf Crown', leaves: 30, desc: 'Fresh leaves and a tiny blossom.' },
  { id: 'glasses', slot: 'face', name: 'Scholar Glasses', leaves: 75, desc: 'Round, thoughtful and very studious.' },
  { id: 'scarf', slot: 'neck', name: 'Cosy Scarf', leaves: 150, desc: 'Knitted in forest red.' },
  { id: 'hat', slot: 'head', name: 'Explorer Hat', leaves: 300, desc: 'Ready for any expedition.' },
  { id: 'cape', slot: 'back', name: 'Starlight Cape', special: { streak: 7 }, how: 'Study on 7 days in a row', desc: 'A midnight cape stitched with stars.' },
  ...NEW_GEAR.map((g) => ({ ...g, how: g.req.map(reqText).join(' and ') })),
];
export const ITEMS = [...GEAR.map((g) => ({ ...g, kind: 'gear' })), ...DECOR.map((d) => ({ ...d, kind: 'decor' }))];
export const itemById = (id) => ITEMS.find((i) => i.id === id);
export const SUBJECT_COLORS = ['#5aa469', '#e0913f', '#5b8fd1', '#b074c9', '#d9625c', '#3fb3a5', '#c9a227', '#8a8f3c'];

const KEYS = { real: 'ff:v1', demo: 'ff:demo:v1' };
let mode = 'real';
try { if (sessionStorage.getItem('ff:mode') === 'demo') mode = 'demo'; } catch (_) { /* ignore */ }
let S;
let volatile = false; // true when localStorage is unavailable
const subs = new Set();

function defaults() {
  return {
    v: 1, created: Date.now(), name: 'Explorer',
    subjects: [
      { id: 'general', name: 'General', color: SUBJECT_COLORS[0] },
      { id: 'maths', name: 'Maths', color: SUBJECT_COLORS[2] },
      { id: 'reading', name: 'Reading', color: SUBJECT_COLORS[1] },
      { id: 'writing', name: 'Writing', color: SUBJECT_COLORS[3] },
      { id: 'science', name: 'Science', color: SUBJECT_COLORS[5] },
    ],
    sessions: [], timer: null, cycle: 0, unlocked: [], hiddenDecor: [],
    equipped: { head: null, face: null, neck: null, body: null, back: null },
    challenges: [], friends: [],
    settings: { subject: 'general', focusMin: 25, breakMin: 5, longBreakMin: 15, dailyGoal: 60, sound: true, notify: false, wake: true, motion: 'auto', tod: 'auto', demoTimer: true, intro: false },
  };
}

function migrate(d) {
  const base = defaults();
  const out = { ...base, ...d, settings: { ...base.settings, ...(d.settings || {}) }, equipped: { ...base.equipped, ...(d.equipped || {}) } };
  out.v = 1;
  const fresh = !d.village; adoptVillage(out); furnish(out.village); ensureQuests(out);
  if (fresh) { const eq = { ...out.equipped }; syncUnlocks(out); out.equipped = eq; } // quietly recognise what was already earned
  return out;
}

// Everyone gets the same starter furniture; whatever is moved or bought afterwards is theirs.
function furnish(v) { if (!v.home?.items) v.home = { nid: 20, items: HOME_ITEMS.map((x) => ({ ...x })) }; if (!Array.isArray(v.pots)) v.pots = []; for (const k of ['grown', 'fr', 'vistas', 'visited', 'fest', 'looks', 'trail']) v[k] ||= {}; if (v.looks.wall == null) v.looks = { wall: 0, floor: 0, ...v.looks }; return v; }
export function seasonNow(d = new Date(), s = S) { const o = s.village.opts.season; if (o !== 'auto') return o; const m = d.getMonth(); return m < 2 || m === 11 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn'; }

function load() {
  try {
    const raw = localStorage.getItem(KEYS[mode]);
    if (raw) {
      const d = JSON.parse(raw);
      if (!d.village && mode === 'real' && !localStorage.getItem('ff:v1:pre-kingdom')) { try { localStorage.setItem('ff:v1:pre-kingdom', raw); } catch (_) { /* a full disk must not block the upgrade */ } } // one-time copy from before the village update
      return migrate(d);
    }
  } catch (e) {
    try { localStorage.setItem(KEYS[mode] + ':corrupt', localStorage.getItem(KEYS[mode]) || ''); } catch (_) { /* ignore */ }
  }
  return mode === 'demo' ? seedDemo() : migrate({ village: undefined });
}

function save() {
  try { localStorage.setItem(KEYS[mode], JSON.stringify(S)); volatile = false; } catch (_) { volatile = true; }
}

export const DEMO_START_LEAVES = 455; // declared before the first load, which may need to create the Showcase profile
S = load();
if (mode === 'demo') { if (!S.sessions.length && !S.introDemo) S = seedDemo(); save(); }

export const get = () => S;
export const isDemo = () => mode === 'demo';
export const isVolatile = () => volatile;
export const subscribe = (fn) => { subs.add(fn); return () => subs.delete(fn); };
const emit = () => subs.forEach((f) => { try { f(S); } catch (e) { console.error(e); } });
export function set(fn) { fn(S); save(); emit(); }
export function quiet(fn) { fn(S); save(); } // saves without redrawing
export function setMode(m) {
  mode = m;
  try { sessionStorage.setItem('ff:mode', m); } catch (_) { /* ignore */ }
  S = load();
  if (m === 'demo') { if (!S.sessions.length && !S.introDemo) S = seedDemo(); save(); }
  emit();
}
export function resetDemo() { S = seedDemo(); save(); emit(); }
// The playable introduction inside Showcase: a brand new village, saved only under the Showcase key.
export function introDemo() { if (mode !== 'demo') return; const s = migrate({}); s.name = 'Showcase'; s.introDemo = true; s.settings.tod = 'day'; s.settings.wake = false; s.village.opts.season = 'summer'; s.village.opts.weather = 'clear'; s.village.seen = true; S = s; save(); emit(); }

// ---------- derived data ----------
export function leavesTotal(s = S) { return s.sessions.reduce((t, x) => t + (x.leaves || 0), 0); }
export function dailyMap(s = S) {
  const m = {};
  for (const x of s.sessions) { const k = dayKey(x.start); const d = (m[k] ||= { min: 0, n: 0, done: 0 }); d.min += x.min; d.n++; if (x.done) d.done++; }
  return m;
}
export const todayMin = (s = S) => dailyMap(s)[dayKey()]?.min || 0;

// A streak counts study days in a row. One rest day between study days is forgiven.
export function streakInfo(s = S) {
  const m = dailyMap(s); const has = (k) => (m[k]?.min || 0) >= 1; const today = dayKey();
  let cur = 0, miss = 0, k = today;
  for (let i = 0; i < 800; i++) {
    if (has(k)) { cur++; miss = 0; } else if (k !== today) { miss++; if (miss > 1) break; }
    k = addDays(k, -1);
  }
  const days = Object.keys(m).filter(has).sort();
  let best = 0, run = 0, prev = null;
  for (const d of days) { run = prev && daysBetween(prev, d) <= 2 ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  return { cur, best: Math.max(best, cur), activeToday: has(today) };
}

export function records(s = S) {
  const m = dailyMap(s); const days = Object.entries(m);
  const bestDay = days.reduce((b, [k, v]) => (v.min > b.min ? { k, min: v.min } : b), { k: null, min: 0 });
  const mostSessions = days.reduce((b, [k, v]) => (v.n > b.n ? { k, n: v.n } : b), { k: null, n: 0 });
  const longest = s.sessions.reduce((b, x) => (x.min > b ? x.min : b), 0);
  return { bestDay, mostSessions, longest, total: s.sessions.reduce((t, x) => t + x.min, 0), count: s.sessions.length, completed: s.sessions.filter((x) => x.done).length, streak: streakInfo(s) };
}

export function earned(item, s = S) {
  if (item.leaves != null && leavesTotal(s) >= item.leaves) return true;
  if (item.special?.streak && streakInfo(s).best >= item.special.streak) return true;
  if (item.special?.sessions && s.sessions.length >= item.special.sessions) return true;
  if (item.req && s.village) return allMet(item.req, s, counts(s));
  return false;
}
export const isUnlocked = (id, s = S) => s.unlocked.includes(id);

function syncUnlocks(s = S) {
  const fresh = [];
  for (const it of ITEMS) {
    if (!s.unlocked.includes(it.id) && earned(it, s)) {
      s.unlocked.push(it.id); fresh.push(it);
      if (it.kind === 'gear' && !s.equipped[it.slot]) s.equipped[it.slot] = it.id;
      if (it.kind === 'decor' && s.village) { const v = s.village; if (!v.placed.some((p) => p.t === it.id) && !v.bag[it.id]) v.bag[it.id] = 1; } // the first copy is always a gift
    }
  }
  return fresh;
}
// Runs after anything that could unlock clothes or decorations; returns what is new.
export function checkUnlocks() { const f = syncUnlocks(); if (f.length) { save(); emit(); } return f; }

// Records a finished (or ended-early) focus session and returns what changed, for the celebrations.
export function recordSession({ subject, planned, min, start, end, done, sim }) {
  const before = leavesTotal(), goal = S.settings.dailyGoal, todayBefore = todayMin();
  const rec = { id: uid(), start, end, subject, planned, min, leaves: min, done: !!done, ...(sim ? { sim: 1 } : {}) };
  const beforeStreak = streakInfo().cur; const v = S.village;
  S.sessions.push(rec);
  if (done) S.cycle = (S.cycle || 0) + 1;
  // spendable materials: always added on top, Leaves are never touched
  const loot = sessionLoot(S, rec, { firstToday: todayBefore === 0, goalHit: todayBefore < goal && todayBefore + min >= goal }); v.acorns += loot.acorns; v.timber += loot.timber;
  // expeditions advance with focus minutes and have no deadline
  let region = null; if (v.expedition) { v.expedition.min += min; if (v.expedition.min >= REGIONS[v.expedition.id].minutes) { region = v.expedition.id; v.regions[region] = Date.now(); v.expedition = null; v.fresh = region; } }
  // greenhouse plants drink focus minutes, and wait patiently in between
  const grew = []; for (const p of v.pots) if (p && p.min < p.need) { p.min += min; if (p.min >= p.need) grew.push(p.id); }
  let visitor = null; if (min >= 5) { v.visits = Math.min(3, (v.visits || 0) + 1); if (!v.visitor && v.visits >= 3) { v.visits = 0; visitor = inviteVisitor(v); } }
  const keepsake = festival(v, min, end);
  const quests = settleQuests(end);
  const disc = min >= 10 ? nextDiscovery(S, S.sessions.length * 7) : null; if (disc) v.found[disc.id] = Date.now();
  const fresh = syncUnlocks(); const after = leavesTotal(); const fromStage = stageFor(before), toStage = stageFor(after);
  save(); emit();
  return { rec, before, after, fromStage, toStage, fresh, streak: streakInfo(), beforeStreak, loot, quests, disc, region, grew, visitor, keepsake };
}
function inviteVisitor(v) { const l = Object.keys(VISITORS), n = Object.values(v.visited).reduce((a, x) => a + (typeof x === 'number' && x < 1e6 ? x : 0), 0); const id = l[n % l.length], g = VISITORS[id].gifts, own = (t) => (v.bag[t] || 0) > 0 || v.home.items.some((x) => x.t === t); v.visitor = { id, gift: g.find((t) => !own(t)) || g[(v.visited[id] || 0) % g.length], at: Date.now() }; return id; }
function festival(v, min, now) { const k = seasonNow(new Date(now)), f = FESTS[k]; v.fest[k] = (v.fest[k] || 0) + min; if (v.fest[k] < FEST_MIN || v.fest[k + '_got']) return null; v.fest[k + '_got'] = now; const [kind, id] = f.gift; v.found[id] = now; if (kind !== 'gear') v.bag[id] = (v.bag[id] || 0) + 1; return { kind, id, name: f.name }; }

// ---------- village rules that change saved data ----------
// Pays out finished quests. Quests never expire and are never failed.
export function settleQuests(now = Date.now()) {
  const v = S.village, out = [];
  for (const q of [...v.quests]) {
    if (questProgress(q, S) < q.n) continue;
    const r = { id: q.id, t: q.t, acorns: q.r[0], timber: q.r[1] }; v.acorns += q.r[0]; v.timber += q.r[1];
    if (q.weekly) { q.start = now + 1; q.done = (q.done || 0) + 1; const d = nextDiscovery(S, q.done * 5 + 2); if (d) { v.found[d.id] = now; r.disc = d; } v.doneQuests.push('weekly' + q.done); }
    else { v.quests = v.quests.filter((x) => x !== q); v.doneQuests.push(q.id); }
    if (q.build) { const o = v.placed.find((p) => p.t === q.build); if (o && o.lv < 3) { o.lv++; r.upgraded = { id: o.t, lv: o.lv }; } else { v.acorns += 60; v.timber += 5; r.acorns += 60; r.timber += 5; } }
    if (q.who) warm(v, q.who, 2);
    if (q.id === 'bridge') v.fresh = 'bridge';
    out.push(r);
  }
  return out;
}
export function finishBreak() { // rest counts, too
  const v = S.village; v.breaks++; const bonus = [0, 6, 10, 14][levelOf(S, 'teahouse')]; v.acorns += bonus; for (const q of v.quests) if (q.k === 'breaks') q.p = (q.p || 0) + 1; const quests = settleQuests(); const fresh = syncUnlocks(); save(); emit(); return { bonus, quests, fresh };
}
export function claimFind(f) { // something found while exploring
  const v = S.village; if (v.found[f.id]) return []; v.found[f.id] = Date.now(); if (f.kind === 'decor') v.bag[f.id] = (v.bag[f.id] || 0) + 1; const fresh = syncUnlocks(); save(); emit(); return fresh;
}
// ---------- friendship, greenhouse, workshop ----------
function warm(v, id, n) { const f = (v.fr[id] ||= { p: 0, at: -1 }); f.p += n; if (FRIEND[id]?.gift && !f.gift && heartsOf(v, id) >= 3) { f.gift = 1; v.bag[FRIEND[id].gift] = (v.bag[FRIEND[id].gift] || 0) + 1; return FRIEND[id].gift; } return null; }
// A chat brings you closer once after each focus session. There is no daily timer.
export function chatWith(id) { const v = S.village, f = v.fr[id]; const n = S.sessions.length; if (f && f.at >= n) return { up: false, gift: null }; const h = heartsOf(v, id), gift = warm(v, id, 1); v.fr[id].at = n; const up = heartsOf(v, id) > h; syncUnlocks(); save(); return { up, gift }; }
export function givePlant(id, pot) { const v = S.village, k = 'f_pot_' + pot; if (!(v.bag[k] > 0)) return null; v.bag[k]--; const h = heartsOf(v, id), like = FRIEND[id].like === pot, gift = warm(v, id, like ? 5 : 3); const fresh = syncUnlocks(); save(); emit(); return { like, up: heartsOf(v, id) > h, gift, fresh }; }
export function welcomeVisitor() { const v = S.village, q = v.visitor; if (!q) return null; v.visited[q.id] = (v.visited[q.id] || 0) + 1; v.bag[q.gift] = (v.bag[q.gift] || 0) + 1; v.visitor = null; save(); emit(); return q.gift; }
export function sow(i, id) { set((s) => { while (s.village.pots.length <= i) s.village.pots.push(null); s.village.pots[i] = { id, min: 0, need: GROW[id][2] }; }); }
export function harvest(i) { const v = S.village, p = v.pots[i]; if (!p || p.min < p.need) return null; const first = !v.grown[p.id]; v.grown[p.id] ||= Date.now(); v.bag['f_pot_' + p.id] = (v.bag['f_pot_' + p.id] || 0) + 1; v.pots[i] = null; const fresh = syncUnlocks(); save(); emit(); return { id: p.id, first, fresh }; }
export function craft(id) { const v = S.village, c = DECOR_ITEMS[id].cost; if (!canAfford(c)) return false; set(() => { v.acorns -= c[0]; v.timber -= c[1]; v.bag[id] = (v.bag[id] || 0) + 1; v.found[id] ||= Date.now(); }); return true; }
export const canAfford = (c, s = S) => s.village.acorns >= c[0] && s.village.timber >= c[1];

export function challengeProgress(c, s = S) {
  const end = c.start + c.days * 864e5; let min = 0, n = 0;
  for (const x of s.sessions) if (x.start >= c.start && x.start < end) { min += x.min; n++; }
  return { min, n, end, left: Math.max(0, Math.ceil((end - Date.now()) / 864e5)), pct: clamp(min / c.goal, 0, 1), over: Date.now() >= end };
}

// ---------- Showcase profile ----------
export function seedDemo() {
  const s = defaults();
  s.name = 'Showcase';
  s.subjects = [
    { id: 'ml', name: 'Machine Learning', color: '#5aa469' },
    { id: 'py', name: 'Python Lab', color: '#5b8fd1' },
    { id: 'ethics', name: 'AI Ethics', color: '#b074c9' },
    { id: 'maths', name: 'Maths', color: '#e0913f' },
  ];
  s.settings.subject = 'ml'; s.settings.dailyGoal = 45; s.settings.tod = 'day'; s.settings.wake = false;
  const R = rng(20260101); const picks = [25, 25, 30, 45, 25, 50, 20];
  const rest = new Set([7, 8, 12, 13, 16, 17]); // two-day gaps keep the best streak at 6, so today's session earns the 7-day cape
  const subs = s.subjects.map((x) => x.id); const list = [];
  for (let ago = 21; ago >= 1; ago--) {
    if (rest.has(ago)) continue;
    const n = R() < 0.4 ? 2 : 1;
    for (let j = 0; j < n; j++) list.push({ ago, min: picks[Math.floor(R() * picks.length)], subject: subs[Math.floor(R() * subs.length)], j });
  }
  let diff = DEMO_START_LEAVES - list.reduce((t, x) => t + x.min, 0), i = 0, guard = 0;
  while (diff !== 0 && guard++ < 5000) {
    const x = list[i++ % list.length]; const step = clamp(diff, -5, 5); const nm = clamp(x.min + step, 10, 60);
    diff -= nm - x.min; x.min = nm;
  }
  const day0 = startOfDay();
  for (const x of list) {
    const d = new Date(day0); d.setDate(d.getDate() - x.ago); const start = d.getTime() + (16 + x.j * 2) * 3600e3 + Math.floor(R() * 40) * 60e3;
    s.sessions.push({ id: uid(), start, end: start + x.min * 60e3, subject: x.subject, planned: x.min, min: x.min, leaves: x.min, done: true });
  }
  s.sessions.sort((a, b) => a.start - b.start);
  s.cycle = 0;
  seedVillage(s);
  // everything earned at 455 Leaves is already unlocked, equipped and placed
  for (const it of ITEMS) if (earned(it, s)) s.unlocked.push(it.id);
  s.equipped = { head: 'hat', face: 'glasses', neck: 'scarf', body: 'explorer', back: null }; s.village.bag = { snowpip: 0, goldlantern: 1, jar: 1, f_quilt: 1, f_frogband: 1, f_pot_honeybell: 1 };
  s.challenges = [{ id: uid(), title: 'AI Club Study Sprint', goal: 300, days: 7, owner: 'You', mine: true, start: day0 - 5 * 864e5 }];
  return s;
}

function seedVillage(s) { // a developed village, saved only under the Showcase key
  adoptVillage(s); const v = s.village; const now = Date.now(); let n = 1; const P = (t, x, y, lv, vr) => v.placed.push({ id: n++, t, x, y, ...(lv ? { lv } : {}), ...(vr != null ? { v: vr } : {}) }); v.placed = [];
  P('cottage', 17, 13, 3); P('library', 23, 12, 3); P('workshop', 11, 12, 3); P('greenhouse', 10, 20, 2); P('teahouse', 17, 24, 2); P('windmill', 6, 14, 2); P('treehouse', 22, 23, 2); P('market', 5, 21, 2); P('lodge', 35, 15, 2); P('observatory', 36, 21, 1);
  P('fountain', 20, 19); P('lantern', 18, 17); P('lantern', 23, 17); P('lantern', 15, 20); P('lantern', 25, 21); P('lantern', 34, 20); P('bench', 23, 20); P('studydesk', 26, 17); P('bookcart', 28, 15); P('signpost', 26, 21); P('birdbath', 16, 17); P('campfire', 13, 28); P('log', 11, 28); P('hammock', 8, 28); P('chimes', 14, 16); P('telescope', 40, 23); P('lights', 18, 28); P('well', 8, 24);
  P('tulips', 9, 24); P('sunflowers', 10, 24); P('lavenders', 11, 24); P('carrots', 12, 24); P('pumpkins', 13, 24); P('daisies', 16, 16); P('poppies', 21, 16); P('daisies', 22, 16); P('beehive', 14, 24); P('wheelbarrow', 14, 22); P('scarecrow', 11, 26); P('minipond', 5, 28); P('pumpkinlamp', 22, 18); P('bamboospout', 37, 26); P('banner', 9, 16); P('mailbox', 21, 17);
  P('t_cherry', 27, 14, 0, 1); P('t_oak', 14, 13, 0, 1); P('t_birch', 22, 11, 0, 0); P('t_maple', 7, 18, 0, 0); P('t_bamboo', 40, 19, 0, 0); P('t_willow', 25, 25, 0, 1); P('t_apple', 15, 27, 0, 0); P('bush', 21, 14, 0, 0); P('berrybush', 16, 21, 0, 0); P('t_oak', 5, 25, 0, 2); P('t_pine', 39, 14, 0, 1); P('rock', 26, 24, 0, 1); P('mushrooms', 40, 27);
  v.path = {}; const line = (k, x0, y0, x1, y1) => { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) v.path[`${x},${y}`] = k; }; line('cobble', 14, 18, 27, 18); line('cobble', 19, 16, 19, 17); line('cobble', 24, 15, 25, 17); line('cobble', 19, 19, 19, 23); line('cobble', 22, 18, 22, 22); line('cobble', 20, 21, 22, 22); line('dirt', 7, 19, 14, 19); line('dirt', 12, 15, 13, 18); line('dirt', 7, 17, 7, 19); line('dirt', 7, 20, 8, 23); line('brick', 33, 19, 39, 19); line('brick', 37, 18, 37, 18); line('stepping', 14, 20, 14, 21); delete v.path['14,20']; line('stepping', 16, 27, 18, 27); line('cobble', 27, 19, 27, 19);
  v.fence = {}; for (let x = 8; x <= 15; x++) if (x !== 11) v.fence[`${x},${25}`] = 'picket'; for (const o of v.placed) { const f = DECOR_ITEMS[o.t]?.fp || [1, 1]; if (BUILDINGS[o.t]) continue; for (let i = 0; i < f[0]; i++) for (let j = 0; j < f[1]; j++) { delete v.path[`${o.x + i},${o.y + j}`]; delete v.fence[`${o.x + i},${o.y + j}`]; } }
  v.nid = 200; v.acorns = 640; v.timber = 58; v.gift = true; v.tut = 99; v.practiced = true; v.welcome = null; v.breaks = 9; v.regions = { autumn: now - 12 * 864e5, bamboo: now - 5 * 864e5 }; v.expedition = { id: 'snow', min: 95, start: now - 3 * 864e5 }; v.doneQuests = ['bridge', 'quill0', 'bramble0', 'weekly1', 'weekly2']; v.pip = { x: 21, y: 20 }; v.opts.season = 'summer'; v.opts.weather = 'clear';
  for (const id of ['quill', 'bramble', 'clover', 'juniper', 'pocket', 'tamsin', 'maple']) v.met[id] = now - 9 * 864e5; for (const f of FINDS.autumn.slice(0, 5)) v.found[f.id] = now - 11 * 864e5; for (const id of ['panda', 'bamboospout', ...Object.keys(PLANT_INFO).slice(0, 9), ...Object.keys(WILD_INFO).slice(0, 7), 'squirrelw', 'goldacorn', 'feather', 'compass']) v.found[id] = now - 6 * 864e5;
  furnish(v); let k = 1; const F = (t, x, y, vr, r) => ({ id: k++, t, x, y, ...(vr != null ? { v: vr } : {}), ...(r ? { r } : {}) });
  v.home = { nid: 60, items: [F('f_bed', 1, 3, 1), F('f_tallshelf', 3, 3), F('f_hearth', 4, 3), F('f_desk', 7, 3), F('f_globe', 9, 3), F('f_window', 7, 0), F('f_window', 1, 0), F('f_wide', 4, 1, 1), F('f_rug', 4, 6, 0), F('f_sofa', 4, 8, 2), F('f_tea', 6, 6), F('f_lamp', 0, 5, 0), F('f_wardrobe', 0, 8), F('f_mirror', 2, 8), F('f_ivy', 10, 3), F('f_piano', 8, 7), F('f_clock', 10, 9), F('f_tank', 0, 11), F('f_easel', 8, 11, 0), F('f_fern', 10, 13), F('f_leafmat', 4, 13, 0), F('f_teddy', 3, 5), F('f_pot_sunpea', 7, 9), F('f_bunting', 9 - 1, 0 + 2, 0)].filter((o) => o.t !== 'f_bunting') };
  v.looks = { wall: 1, floor: 0, got: { wall1: 1, floor1: 1 } }; v.pots = [{ id: 'moonlily', min: 55, need: 75 }, { id: 'rosepuff', min: 50, need: 50 }, { id: 'stripeleaf', min: 14, need: 60 }, null, null]; v.grown = { sunpea: now - 5 * 864e5, honeybell: now - 2 * 864e5 }; v.bag.f_pot_honeybell = 1; v.visits = 0; v.visited = { rill: 1, hollow: now, autumn: now }; v.visitor = { id: 'fennel', gift: 'f_shelllamp', at: now }; v.vistas = { autumn: now - 4 * 864e5 }; v.fest = { summer: 40 };
  v.fr = { quill: { p: 10, at: 0, gift: 1 }, clover: { p: 9, at: 0, gift: 1 }, bramble: { p: 5, at: 0 }, juniper: { p: 4, at: 0 }, pocket: { p: 3, at: 0 }, tamsin: { p: 2, at: 0 }, maple: { p: 2, at: 0 } };
  ensureQuests(s, now); const w = v.quests.find((q) => q.id === 'weekly'); w.start = now - 2 * 864e5; v.quests.push({ id: 'proj', t: 'Capstone Project', d: 'Study Machine Learning to upgrade the Greenhouse.', k: 'minutes', n: 120, subj: 'ml', build: 'greenhouse', start: startOfDay() - 9 * 864e5, r: [20, 0], project: true, custom: true }); if (questProgress(v.quests[v.quests.length - 1], s) >= 90) v.quests[v.quests.length - 1].n = questProgress({ ...v.quests[v.quests.length - 1], n: 1e6 }, s) + 30;
}

export function replaceAll(obj) { S = migrate(obj); save(); emit(); }
export function wipe() { S = mode === 'demo' ? seedDemo() : migrate({}); save(); emit(); }
export function exportJSON() { return JSON.stringify({ app: 'focus-forest', exported: new Date().toISOString(), mode, data: S }, null, 2); }
