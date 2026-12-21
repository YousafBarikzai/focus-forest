// State, persistence, rewards and derived statistics.
// Real progress and the Showcase profile live under different storage keys and never mix.
import { dayKey, addDays, daysBetween, uid, clamp, startOfDay, rng } from './util.js';

export const STAGES = [
  { id: 0, at: 0, name: 'Woodland clearing', blurb: 'A quiet clearing in the trees. Pip is waiting for your first session.' },
  { id: 1, at: 25, name: 'Sprouting garden', blurb: 'Tiny green shoots push through the soil. Your focus is working.' },
  { id: 2, at: 60, name: 'Growing woodland', blurb: 'Young trees, berry bushes and mushrooms have moved in.' },
  { id: 3, at: 120, name: 'Forest sanctuary', blurb: 'A winding stream, a footbridge and a rose arch. A calm place to study.' },
  { id: 4, at: 240, name: 'Enchanted forest', blurb: 'An ancient tree wakes up and the whole forest starts to glow.' },
  { id: 5, at: 480, name: "Explorer's paradise", blurb: 'Waterfalls, rope bridges and a balloon on the breeze. Adventure awaits.' },
];
export const stageFor = (leaves) => STAGES.reduce((s, x) => (leaves >= x.at ? x.id : s), 0);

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
    equipped: { head: null, face: null, neck: null, back: null },
    challenges: [], friends: [],
    settings: { subject: 'general', focusMin: 25, breakMin: 5, longBreakMin: 15, dailyGoal: 60, sound: true, notify: false, wake: true, motion: 'auto', tod: 'auto', demoTimer: true, intro: false },
  };
}

function migrate(d) {
  const base = defaults();
  const out = { ...base, ...d, settings: { ...base.settings, ...(d.settings || {}) }, equipped: { ...base.equipped, ...(d.equipped || {}) } };
  out.v = 1;
  return out;
}

function load() {
  try {
    const raw = localStorage.getItem(KEYS[mode]);
    if (raw) return migrate(JSON.parse(raw));
  } catch (e) {
    try { localStorage.setItem(KEYS[mode] + ':corrupt', localStorage.getItem(KEYS[mode]) || ''); } catch (_) { /* ignore */ }
  }
  return mode === 'demo' ? seedDemo() : defaults();
}

function save() {
  try { localStorage.setItem(KEYS[mode], JSON.stringify(S)); volatile = false; } catch (_) { volatile = true; }
}

S = load();
if (mode === 'demo' && !S.sessions.length) { S = seedDemo(); save(); }

export const get = () => S;
export const isDemo = () => mode === 'demo';
export const isVolatile = () => volatile;
export const subscribe = (fn) => { subs.add(fn); return () => subs.delete(fn); };
const emit = () => subs.forEach((f) => { try { f(S); } catch (e) { console.error(e); } });
export function set(fn) { fn(S); save(); emit(); }
export function setMode(m) {
  mode = m;
  try { sessionStorage.setItem('ff:mode', m); } catch (_) { /* ignore */ }
  S = load();
  if (m === 'demo' && !S.sessions.length) { S = seedDemo(); save(); }
  emit();
}
export function resetDemo() { S = seedDemo(); save(); emit(); }

// ---------- derived data ----------
export const leavesTotal = (s = S) => s.sessions.reduce((t, x) => t + (x.leaves || 0), 0);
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
  return false;
}
export const isUnlocked = (id, s = S) => s.unlocked.includes(id);

function syncUnlocks(s = S) {
  const fresh = [];
  for (const it of ITEMS) {
    if (!s.unlocked.includes(it.id) && earned(it, s)) {
      s.unlocked.push(it.id); fresh.push(it);
      if (it.kind === 'gear' && !s.equipped[it.slot]) s.equipped[it.slot] = it.id;
    }
  }
  return fresh;
}

// Records a finished (or ended-early) focus session and returns what changed, for the celebrations.
export function recordSession({ subject, planned, min, start, end, done, sim }) {
  const before = leavesTotal();
  const rec = { id: uid(), start, end, subject, planned, min, leaves: min, done: !!done, ...(sim ? { sim: 1 } : {}) };
  const beforeStreak = streakInfo().cur;
  S.sessions.push(rec);
  if (done) S.cycle = (S.cycle || 0) + 1;
  const fresh = syncUnlocks();
  save(); emit();
  const after = leavesTotal();
  return { rec, before, after, fromStage: stageFor(before), toStage: stageFor(after), fresh, streak: streakInfo(), beforeStreak };
}

export function challengeProgress(c, s = S) {
  const end = c.start + c.days * 864e5; let min = 0, n = 0;
  for (const x of s.sessions) if (x.start >= c.start && x.start < end) { min += x.min; n++; }
  return { min, n, end, left: Math.max(0, Math.ceil((end - Date.now()) / 864e5)), pct: clamp(min / c.goal, 0, 1), over: Date.now() >= end };
}

// ---------- Showcase profile ----------
export const DEMO_START_LEAVES = 455;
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
  // everything earned at 455 Leaves is already unlocked, equipped and placed
  for (const it of ITEMS) if (earned(it, s)) s.unlocked.push(it.id);
  s.equipped = { head: 'hat', face: 'glasses', neck: 'scarf', back: null };
  s.challenges = [{ id: uid(), title: 'AI Club Study Sprint', goal: 300, days: 7, owner: 'You', mine: true, start: day0 - 5 * 864e5 }];
  return s;
}

export function replaceAll(obj) { S = migrate(obj); save(); emit(); }
export function wipe() { S = mode === 'demo' ? seedDemo() : defaults(); save(); emit(); }
export function exportJSON() { return JSON.stringify({ app: 'focus-forest', exported: new Date().toISOString(), mode, data: S }, null, 2); }
