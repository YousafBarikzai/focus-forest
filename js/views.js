// The four main screens. Each exposes mount() / render() / tick().
import { $, $$, esc, fmtClock, fmtMin, fmtHours, fmtTimeOfDay, fmtDayLabel, dayKey, addDays, startOfDay, clamp } from './util.js';
import * as St from './state.js';
import { STAGES, DECOR, GEAR, itemById } from './state.js';
import * as T from './timer.js';
import { sceneSVG, applyScene, setPipState, icon, decorIcon, gearIcon, todNow, TOD_LABEL } from './art.js';
import { openModal, toast, confirmModal } from './ui.js';
import * as Share from './share.js';

export const ctx = { go: () => {}, actions: {} }; // wired by app.js

export function sceneProps(s = St.get(), over = {}) {
  const L = St.leavesTotal(s);
  const decor = s.unlocked.filter((id) => DECOR.some((d) => d.id === id) && !s.hiddenDecor.includes(id));
  const tod = s.settings.tod === 'auto' ? todNow() : s.settings.tod;
  return { stage: St.stageFor(L), decor, gear: s.equipped, tod, ...over };
}
const TIPS = [
  'Short, focused blocks with real breaks help you remember more than one long slog.',
  'During a break, look at something far away for 20 seconds to rest your eyes.',
  'Stand up, stretch and sip some water between sessions.',
  'Missed a day? Your habitat is safe. Come back whenever you are ready.',
  'Write down what you will study before you press start.',
  'Phone on silent and face-down. Pip will keep you company.',
];
const GREETS = ['Ready when you are!', 'I saved you a spot. Shall we study?', 'Let us grow something today.', 'Tea is brewing. Let us begin when you like.'];
const FOCUS_SAYS = ['I am right here, reading with you.', 'Nice and steady. You are doing great.', 'One page at a time.', 'Shh... the forest is listening.'];
const BREAK_SAYS = ['Ahh, tea time. You earned it.', 'Stretch your shoulders and breathe out slowly.', 'Look out of a window for a moment.', 'Water, please. Then back to it.'];

// =====================================================================  FOCUS
export const Focus = {
  say(text, ms = 3600) {
    const b = $('#bubble'); if (!b) return; b.textContent = text; b.classList.add('show'); clearTimeout(this._bt); this._bt = setTimeout(() => b.classList.remove('show'), ms);
  },
  pipState() {
    const t = St.get().timer;
    if (this.override) return this.override;
    if (!t) return 'idle';
    if (t.phase === 'break') return 'break';
    return t.pausedAt ? 'idle' : 'focus';
  },
  setPip(state, ms) { this.override = state; setPipState(this.root, state); if (ms) { clearTimeout(this._ot); this._ot = setTimeout(() => { this.override = null; setPipState(this.root, this.pipState()); }, ms); } else this.override = null; },
  mount(root) { this.root = root; this.build(); },
  build() {
    const s = St.get(); const p = sceneProps(s); this.key = `${p.tod}|${St.isDemo()}`;
    this.root.innerHTML = `${St.isDemo() ? `<div class="demo-banner"><span class="tag">${icon('wand', 16)} Showcase Mode</span><span class="acts"><button class="hot" data-a="demo-run">${icon('play', 12)} 5s focus</button><button data-a="demo-panel">Controls</button></span></div>` : ''}
      <div class="hero" id="hero">${sceneSVG({ ...p, pip: this.pipState(), id: 'f' })}
        <div class="pip-hit" id="pipHit" role="button" tabindex="0" aria-label="Say hello to Pip"></div>
        <div class="hero-top"><div class="brand">${icon('leaf', 22)} Focus Forest</div><div class="hero-chips"><button class="glass" id="leafChip" aria-label="Leaves">${icon('leaf', 18)}<span id="leafNum"></span></button><button class="glass round" id="btnSet" aria-label="Settings">${icon('sliders', 18)}</button></div></div>
        <div class="bubble" id="bubble" role="status"></div></div>
      <section class="sheet" id="sheet"></section>`;
    this.svg = $('svg.scene', this.root);
    this.renderSheet(); this.chips();
    $('#btnSet').onclick = () => ctx.actions.settings();
    $('#leafChip').onclick = () => ctx.go('habitat');
    const hit = $('#pipHit'); hit.onclick = () => this.poke(); hit.onkeydown = (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), this.poke());
    this.root.onclick = (e) => { const a = e.target.closest('[data-a]'); if (a && a.dataset.a.startsWith('demo')) ctx.actions[a.dataset.a]?.(); };
    clearTimeout(this._g); this._g = setTimeout(() => !St.get().timer && this.say(this.greeting()), 900);
  },
  greeting() {
    const s = St.get(); const t = St.todayMin(s); const g = s.settings.dailyGoal;
    if (!s.sessions.length) return 'Hi, I am Pip! Pick a subject and press start.';
    if (t >= g) return 'Daily goal reached! Rest is part of learning, too.';
    if (t > 0) return `${g - t} minutes to today's goal. Shall we?`;
    return GREETS[new Date().getDate() % GREETS.length];
  },
  poke() {
    const t = St.get().timer; const pip = $('.pip', this.root); if (!pip) return;
    if (t?.phase === 'focus' && !t.pausedAt) { this.say('Shh... I am reading too.', 2200); pip.classList.add('react-love'); setTimeout(() => pip.classList.remove('react-love'), 1900); return; }
    const picks = [['react-wave', 'Hello, friend!'], ['react-hop', 'Wheee!'], ['react-love', 'You are doing wonderfully.']]; const [c, line] = picks[(Math.random() * picks.length) | 0];
    pip.classList.remove('react-wave', 'react-hop', 'react-love'); void pip.getBoundingClientRect(); pip.classList.add(c); setTimeout(() => pip.classList.remove(c), 2000); this.say(line, 2400);
  },
  chips() { const L = St.leavesTotal(); const n = $('#leafNum'); if (n) n.textContent = L; },
  render() {
    const s = St.get(); const p = sceneProps(s); const key = `${p.tod}|${St.isDemo()}`;
    if (!this.svg || !this.svg.isConnected || key !== this.key) { this.build(); return; }
    applyScene(this.svg, { ...p, state: this.pipState() }); this.renderSheet(); this.chips();
  },
  renderSheet() {
    const s = St.get(), t = s.timer, sh = $('#sheet'); if (!sh) return;
    const running = !!t, demo = St.isDemo(); const mins = s.settings.focusMin;
    const subj = s.subjects.find((x) => x.id === s.settings.subject) || s.subjects[0];
    const today = St.todayMin(s), goal = s.settings.dailyGoal, L = St.leavesTotal(s), stage = St.stageFor(L), next = STAGES[stage + 1];
    const useDemo = demo && s.settings.demoTimer;
    const ring = `<div class="ring-wrap"><svg viewBox="0 0 240 240" aria-hidden="true"><circle class="ring-track" cx="120" cy="120" r="104" fill="none" stroke-width="14"/><circle id="ringProg" class="ring-prog" cx="120" cy="120" r="104" fill="none" stroke="${t?.phase === 'break' ? 'url(#ringBreak)' : 'url(#ringGrad)'}" stroke-width="14" stroke-linecap="round" transform="rotate(-90 120 120)" stroke-dasharray="653.45" stroke-dashoffset="653.45"/>
      <g id="knob" style="transition:transform .3s linear"><circle r="11" fill="#fff" stroke="#efe2c2" stroke-width="2"/><path d="M-5,5 C-5,-2 -1,-6 6,-7 C6,0 2,5 -5,5Z M-5,5 L2,-2" fill="#7fc15f" stroke="#2d6a47" stroke-width="1.2" stroke-linejoin="round"/></g></svg>
      <div class="ring-center"><div class="phase" id="phaseTxt"></div><div class="time" id="timeTxt" aria-live="off">00:00</div><div class="sub" id="subTxt"></div></div></div>`;
    const subjects = `<div class="label">Studying</div><div class="chips" id="subjects" role="group" aria-label="Subject">${s.subjects.map((x) => `<button class="chip" style="--c:${x.color}" data-sub="${x.id}" aria-pressed="${x.id === subj.id}"><span class="dot"></span>${esc(x.name)}</button>`).join('')}<button class="chip add" data-a="addsub" aria-label="Add subject">${icon('plus', 16)} New</button></div>`;
    const durs = [15, 25, 45, 60]; const custom = !durs.includes(mins);
    const duration = `<div class="label">Session length</div><div class="chips" id="durs" role="group" aria-label="Session length">${demo ? `<button class="chip" data-demo="1" aria-pressed="${useDemo}">${icon('sparkle', 15)} Demo · 5 sec</button>` : ''}${durs.map((m) => `<button class="chip" data-min="${m}" aria-pressed="${!useDemo && m === mins}">${m} min</button>`).join('')}<button class="chip" data-a="custom" aria-pressed="${!useDemo && custom}">${custom && !useDemo ? mins + ' min' : 'Custom'}</button></div>`;
    let controls;
    if (!running) controls = `<div class="controls"><button class="btn primary" data-a="start">${icon('play', 22)} Start focus</button><button class="btn ghost" data-a="break" aria-label="Take a break instead" style="flex:none;padding:15px 16px">${icon('cup', 22)}</button></div>`;
    else if (t.phase === 'break') controls = `<div class="controls"><button class="btn ghost block" data-a="skipbreak">Skip break</button></div>`;
    else controls = `<div class="controls">${t.pausedAt ? `<button class="btn green" data-a="resume">${icon('play', 20)} Resume</button>` : `<button class="btn green" data-a="pause">${icon('pause', 20)} Pause</button>`}<button class="btn ghost" data-a="finish">Finish early</button></div>`;
    const tip = running && t.phase === 'break' ? BREAK_SAYS[Math.floor(Date.now() / 20000) % BREAK_SAYS.length] : running ? 'Stay on this screen or lock your phone. The timer keeps real time.' : TIPS[(new Date().getDate() + s.sessions.length) % TIPS.length];
    sh.innerHTML = `${ring}${running ? '' : subjects + duration}<div class="dock">${controls}</div>
      <div class="goal"><div class="goal-top"><span>Today's goal</span><span>${today} / ${goal} min${today >= goal ? ' ✓' : ''}</span></div><div class="bar"><i style="--p:${Math.min(100, (today / goal) * 100)}%"></i></div>${next ? `<div class="sub" style="margin-top:8px">${next.at - L} Leaves until <b>${esc(next.name)}</b></div>` : '<div class="sub" style="margin-top:8px">Fully grown habitat 🌳 Keep decorating!</div>'}</div>
      <div class="tip">${icon('info', 20)}<span>${esc(tip)}</span></div>`;
    document.body.classList.toggle('running', running);
    this.bindSheet(sh); this.tick(true);
  },
  bindSheet(sh) {
    sh.onclick = async (e) => {
      const b = e.target.closest('button'); if (!b) return; const s = St.get();
      if (b.dataset.sub) { St.set((x) => { x.settings.subject = b.dataset.sub; }); return; }
      if (b.dataset.min) { St.set((x) => { x.settings.focusMin = +b.dataset.min; x.settings.demoTimer = false; }); return; }
      if (b.dataset.demo) { St.set((x) => { x.settings.demoTimer = true; }); return; }
      const a = b.dataset.a; if (!a) return; ctx.actions[a]?.(b);
    };
  },
  tick(force) {
    const t = St.get().timer; const ring = $('#ringProg'); if (!ring) return;
    const s = St.get(); const mins = s.settings.focusMin; const demoSel = St.isDemo() && s.settings.demoTimer;
    const frac = t ? T.fraction(t) : 0; const C = 653.45;
    ring.style.strokeDashoffset = C * (1 - frac);
    const ang = frac * 2 * Math.PI - Math.PI / 2; $('#knob').style.transform = `translate(${120 + 104 * Math.cos(ang)}px,${120 + 104 * Math.sin(ang)}px)`;
    $('#timeTxt').textContent = t ? fmtClock(T.remaining(t)) : demoSel ? '00:05' : fmtClock(mins * 60000);
    const subj = s.subjects.find((x) => x.id === (t?.subject || s.settings.subject));
    $('#phaseTxt').textContent = !t ? 'Focus time' : t.phase === 'break' ? 'Break time' : t.pausedAt ? 'Paused' : (subj?.name || 'Focus');
    $('#subTxt').textContent = !t ? (demoSel ? 'Earns 30 Leaves (demo)' : `Earns ${mins} Leaves`) : t.pausedAt ? 'Tap resume when ready' : `Ends at ${fmtTimeOfDay(t.endAt)}`;
    if (t && !force) document.title = `${fmtClock(T.remaining(t))} · Focus Forest`; else if (!t) document.title = 'Focus Forest · study with Pip';
  },
};

// =====================================================================  HABITAT
export const ui = { preview: null, tab: 'decor' };
export const Habitat = {
  mount(root) { this.root = root; },
  render() {
    const s = St.get(), L = St.leavesTotal(s), st = St.stageFor(L), cur = STAGES[st], next = STAGES[st + 1];
    const shown = ui.preview ?? st; const p = sceneProps(s, { stage: shown });
    const pct = next ? Math.round(((L - cur.at) / (next.at - cur.at)) * 100) : 100;
    const todSel = s.settings.tod;
    const tile = (it, kind) => {
      const un = s.unlocked.includes(it.id); const on = kind === 'decor' ? un && !s.hiddenDecor.includes(it.id) : s.equipped[it.slot] === it.id;
      const need = it.leaves != null ? (L >= it.leaves ? 'Unlocked' : `${it.leaves - L} Leaves to go`) : it.how;
      return `<button class="item ${un ? (on ? 'on' : '') : 'locked'}" data-item="${it.id}" aria-label="${esc(it.name)} ${un ? (on ? 'shown' : 'hidden') : 'locked'}"><span class="art">${kind === 'decor' ? decorIcon(it.id, 64) : gearIcon(it.id, 70)}</span>${un ? (on ? `<span class="mark">${icon('check', 14)}</span>` : '') : `<span class="lock">${icon('lock', 13)}</span>`}<b>${esc(it.name)}</b><small>${un ? (kind === 'decor' ? (on ? 'Placed' : 'Hidden') : on ? 'Wearing' : 'Tap to wear') : esc(need)}</small></button>`;
    };
    this.root.innerHTML = `<div class="hab-hero">${sceneSVG({ ...p, pip: 'idle', id: 'h' })}
        ${ui.preview != null ? `<button class="glass prev-badge" data-a="unpreview">${icon('eye', 16)} Previewing stage ${shown + 1} · tap to return</button>` : ''}
        <div class="tod-row" role="group" aria-label="Time of day">${['auto', 'dawn', 'day', 'dusk', 'night'].map((k) => `<button data-tod="${k}" aria-pressed="${todSel === k}" aria-label="${TOD_LABEL[k]}" title="${TOD_LABEL[k]}">${k === 'auto' ? 'A' : icon(k === 'night' ? 'moon' : k === 'day' ? 'sparkle' : 'leaf', 16)}</button>`).join('')}</div></div>
      <div class="pad" style="padding-top:18px">
        <div class="eyebrow">Stage ${st + 1} of ${STAGES.length}</div><h1 class="h1" style="margin:2px 0 4px">${esc(cur.name)}</h1><p class="muted" style="font-weight:600">${esc(cur.blurb)}</p>
        <div class="card" style="margin-top:14px"><div class="goal-top"><span>${L} Leaves</span><span>${next ? `${next.at - L} to ${esc(next.name)}` : 'Fully grown!'}</span></div><div class="bar"><i style="--p:${pct}%"></i></div><p class="sub" style="margin-top:8px">1 Leaf for every completed focus minute. Nothing here is ever taken away.</p></div>
        <div class="sec-title"><h2>Growth stages</h2><span class="sub">Tap to preview</span></div>
        <div class="roadmap">${STAGES.map((x) => `<button class="stage-card ${x.id <= st ? 'done' : ''} ${x.id === st ? 'cur' : ''} ${ui.preview === x.id ? 'sel' : ''}" data-prev="${x.id}"><span class="n">${x.id <= st ? icon('check', 16) : x.id + 1}</span><b>${esc(x.name)}</b><span>${x.at} Leaves</span></button>`).join('')}</div>
        <div class="seg" role="group" style="margin:16px 0 12px"><button data-tab="decor" aria-pressed="${ui.tab === 'decor'}">Decorations</button><button data-tab="gear" aria-pressed="${ui.tab === 'gear'}">Pip's wardrobe</button></div>
        ${ui.tab === 'decor' ? `<div class="grid">${DECOR.map((d) => tile(d, 'decor')).join('')}</div>` : `<div class="grid">${GEAR.map((g) => tile(g, 'gear')).join('')}</div><p class="sub" style="margin-top:10px">One item per slot: head, face, neck and back.</p>`}
      </div>`;
    this.bind();
  },
  bind() {
    this.root.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.tod) { St.set((x) => { x.settings.tod = d.tod; }); return; }
      if (d.prev != null) { ui.preview = +d.prev === St.stageFor(St.leavesTotal()) ? null : +d.prev; this.render(); return; }
      if (d.a === 'unpreview') { ui.preview = null; this.render(); return; }
      if (d.tab) { ui.tab = d.tab; this.render(); return; }
      if (d.item) {
        const it = itemById(d.item); const s = St.get();
        if (!s.unlocked.includes(it.id)) { toast(it.leaves != null ? `Unlocks at ${it.leaves} Leaves` : `${it.how} to unlock`); return; }
        St.set((x) => { if (it.kind === 'decor') { const i = x.hiddenDecor.indexOf(it.id); i >= 0 ? x.hiddenDecor.splice(i, 1) : x.hiddenDecor.push(it.id); } else x.equipped[it.slot] = x.equipped[it.slot] === it.id ? null : it.id; });
      }
    };
  },
};

// =====================================================================  STATS
export const Stats = {
  range: 'week',
  mount(root) { this.root = root; },
  render() {
    const s = St.get(), m = St.dailyMap(s), rec = St.records(s), st = St.streakInfo(s), goal = s.settings.dailyGoal, today = dayKey();
    const nDays = this.range === 'week' ? 7 : 30; const days = Array.from({ length: nDays }, (_, i) => addDays(today, i - nDays + 1));
    const vals = days.map((k) => m[k]?.min || 0); const max = Math.max(goal, ...vals, 30);
    const W = 340, H = 150, bw = this.range === 'week' ? 28 : 7, gap = (W - bw * nDays) / (nDays - 1 || 1);
    const bars = days.map((k, i) => { const h = Math.max(vals[i] ? 6 : 0, (vals[i] / max) * (H - 22)), x = i * (bw + gap); const dl = new Date(k + 'T00:00:00').toLocaleDateString([], { weekday: 'narrow' });
      return `<rect class="bar-rect" style="--d:${i * 0.04}s" x="${x.toFixed(1)}" y="${(H - 22 - h).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="${Math.min(9, bw / 2)}" fill="${k === today ? '#f2b544' : vals[i] >= goal ? '#4f9a48' : '#a9d78a'}"/>${this.range === 'week' ? `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="12" font-weight="800" fill="#5b6b5e">${dl}</text>${vals[i] ? `<text x="${(x + bw / 2).toFixed(1)}" y="${(H - 22 - h - 5).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#1d4632">${vals[i]}</text>` : ''}` : ''}`; }).join('');
    const gy = H - 22 - (goal / max) * (H - 22);
    const weekMin = days.slice(-7).reduce((t, k) => t + (m[k]?.min || 0), 0);
    // heat map: last 5 weeks, Monday first
    const first = addDays(today, -34); const dow = (new Date(first + 'T00:00:00').getDay() + 6) % 7; const start = addDays(first, -dow); const cells = [];
    for (let i = 0; i < 42; i++) { const k = addDays(start, i); if (k > today) break; const v = m[k]?.min || 0; const lv = v === 0 ? 0 : v < goal * 0.5 ? 1 : v < goal ? 2 : v < goal * 2 ? 3 : 4; cells.push(`<i data-l="${lv}" class="${k === today ? 'today' : ''}" title="${k}: ${v} min"></i>`); }
    const bySub = {}; for (const x of s.sessions) bySub[x.subject] = (bySub[x.subject] || 0) + x.min; const tot = rec.total || 1;
    const subRows = Object.entries(bySub).sort((a, b) => b[1] - a[1]).map(([id, v]) => { const sub = s.subjects.find((x) => x.id === id); return `<div class="sbar"><span>${esc(sub?.name || 'Other')}</span><span class="t"><i style="--c:${sub?.color || '#999'};--p:${Math.round((v / tot) * 100)}%"></i></span><b>${fmtMin(v)}</b></div>`; }).join('');
    const recent = [...s.sessions].sort((a, b) => b.start - a.start).slice(0, 8).map((x) => { const sub = s.subjects.find((y) => y.id === x.subject); return `<div class="sess" style="--c:${sub?.color || '#999'}"><span class="dot"></span><div><b>${esc(sub?.name || 'Study')}</b><small>${fmtDayLabel(x.start)} · ${fmtTimeOfDay(x.start)}${x.done ? '' : ' · ended early'}</small></div><div class="m">${x.min} min<small>+${x.leaves} Leaves</small></div></div>`; }).join('');
    this.root.innerHTML = `<div class="pad"><div class="eyebrow">Your progress</div><h1 class="h1" style="margin:2px 0 14px">Study stats</h1>
      <div class="tiles"><div class="tile">${icon('clock', 20)}<div class="eyebrow">Today</div><div class="v">${m[today]?.min || 0}<small> min</small></div><div class="s">Goal ${goal} min</div></div>
        <div class="tile">${icon('flame', 20)}<div class="eyebrow">Streak</div><div class="v">${st.cur}<small> day${st.cur === 1 ? '' : 's'}</small></div><div class="s">Best ${st.best} · rest days are fine</div></div>
        <div class="tile">${icon('timer', 20)}<div class="eyebrow">Total focus</div><div class="v">${fmtHours(rec.total)}<small> h</small></div><div class="s">${rec.count} sessions</div></div>
        <div class="tile">${icon('leaf', 20)}<div class="eyebrow">Leaves</div><div class="v">${St.leavesTotal(s)}</div><div class="s">${rec.completed} completed</div></div></div>
      <div class="card"><div class="row between" style="margin-bottom:12px"><div><h3 style="font-size:19px">Focus minutes</h3><div class="sub">${weekMin} min in the last 7 days</div></div><div class="seg" style="width:130px"><button data-r="week" aria-pressed="${this.range === 'week'}">Week</button><button data-r="month" aria-pressed="${this.range === 'month'}">Month</button></div></div>
        <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily focus minutes"><line x1="0" x2="${W}" y1="${gy}" y2="${gy}" stroke="#f2b544" stroke-width="2" stroke-dasharray="5 6"/><text x="${W}" y="${gy - 5}" text-anchor="end" font-size="11" font-weight="800" fill="#a8691a">goal ${goal}</text>${bars}</svg></div>
      <div class="card"><div class="row between"><h3 style="font-size:19px">Consistency</h3><span class="sub">last 5 weeks</span></div><div class="heat-lbl" style="margin-top:10px">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => `<span>${d}</span>`).join('')}</div><div class="heat">${cells.join('')}</div></div>
      <div class="card"><h3 style="font-size:19px;margin-bottom:6px">Personal records</h3>
        <div class="rec"><span class="badge">${icon('trophy', 22)}</span><div><b>Longest session</b><span>Single focus block</span></div><div class="val">${rec.longest} min</div></div>
        <div class="rec"><span class="badge">${icon('sparkle', 22)}</span><div><b>Best day</b><span>${rec.bestDay.k ? fmtDayLabel(new Date(rec.bestDay.k + 'T12:00:00').getTime()) : 'No sessions yet'}</span></div><div class="val">${rec.bestDay.min} min</div></div>
        <div class="rec"><span class="badge">${icon('flame', 22)}</span><div><b>Longest streak</b><span>Study days in a row</span></div><div class="val">${st.best} d</div></div>
        <div class="rec"><span class="badge">${icon('target', 22)}</span><div><b>Most sessions in a day</b><span>${rec.mostSessions.k ? fmtDayLabel(new Date(rec.mostSessions.k + 'T12:00:00').getTime()) : '—'}</span></div><div class="val">${rec.mostSessions.n}</div></div></div>
      <div class="card"><h3 style="font-size:19px;margin-bottom:8px">By subject</h3>${subRows || '<div class="empty">Finish a session to see your subjects here.</div>'}</div>
      <div class="card"><h3 style="font-size:19px;margin-bottom:2px">Recent sessions</h3>${recent || '<div class="empty">Nothing yet. Pip is looking forward to your first session.</div>'}</div></div>`;
    this.root.onclick = (e) => { const b = e.target.closest('[data-r]'); if (b) { this.range = b.dataset.r; this.render(); } };
  },
};

// =====================================================================  CHALLENGES
export const Friends = {
  mount(root) { this.root = root; },
  render() {
    const s = St.get(); const mine = s.challenges; const me = s.settings.nick || (St.isDemo() ? 'You' : '');
    const card = (c) => {
      const p = St.challengeProgress(c, s); return `<div class="ch"><div class="row between"><span class="pill violet">Self-reported</span><span class="sub">${p.over ? 'Finished' : `${p.left} day${p.left === 1 ? '' : 's'} left`}</span></div><h3>${esc(c.title)}</h3><div class="sub">${c.mine ? 'Created by you' : `From ${esc(c.owner)}`} · ${c.goal} min in ${c.days} days</div>
        <div class="bar"><i style="--p:${Math.round(p.pct * 100)}%"></i></div><div class="stat"><span>${p.min} / ${c.goal} min</span><span>${Math.round(p.pct * 100)}%${p.pct >= 1 ? ' ✓' : ''}</span></div>
        <div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="btn green sm" data-share="${c.id}">${icon('share', 16)} Invite</button><button class="btn ghost sm" data-card="${c.id}">${icon('download', 16)} Result card</button><button class="btn ghost sm danger" data-del="${c.id}" aria-label="Remove challenge">${icon('trash', 16)}</button></div></div>`;
    };
    const fr = (f) => { const pct = Math.min(100, Math.round((f.min / f.goal) * 100)); return `<div class="ch"><div class="row between"><span class="pill warn">Self-reported by ${esc(f.owner)}</span><span class="sub">${fmtDayLabel(f.saved)}</span></div><h3>${esc(f.title)}</h3><div class="bar"><i style="--p:${pct}%"></i></div><div class="stat"><span>${f.min} / ${f.goal} min</span><span>${f.sessions} sessions</span></div><div class="row" style="margin-top:10px"><button class="btn ghost sm danger" data-delf="${f.id}">${icon('trash', 16)} Remove</button></div></div>`; };
    this.root.innerHTML = `<div class="pad"><div class="eyebrow">Study together</div><h1 class="h1" style="margin:2px 0 6px">Challenges</h1>
      <p class="muted" style="font-weight:600">Invite friends with a link. No accounts, no servers.</p>
      <div class="notice">${icon('info', 20)}<span><b>Honour system.</b> Challenge links and result cards are self-reported. They are not verified and there is no live leaderboard.</span></div>
      <div class="card"><h3 style="font-size:20px;margin-bottom:12px">Start a challenge</h3>
        <label class="field"><span>Name</span><input type="text" id="chTitle" maxlength="40" placeholder="Exam week focus" value="${St.isDemo() ? 'AI Club Weekend Sprint' : ''}"></label>
        <label class="field"><span>Your nickname</span><input type="text" id="chNick" maxlength="20" placeholder="Your name" value="${esc(me)}"></label>
        <label class="field"><span>Goal · <b id="chGoalV">${s.settings.chGoal || 300}</b> minutes</span><input type="range" id="chGoal" min="30" max="1200" step="30" value="${s.settings.chGoal || 300}"></label>
        <div class="label" style="margin-top:0">Duration</div><div class="chips" id="chDays">${[3, 7, 14, 30].map((d) => `<button class="chip" data-d="${d}" aria-pressed="${(s.settings.chDays || 7) === d}">${d} days</button>`).join('')}</div>
        <button class="btn primary block" id="chCreate" style="margin-top:10px">${icon('sparkle', 20)} Create &amp; share</button></div>
      ${St.isDemo() ? `<button class="showcase-btn" data-a="sample-invite"><span class="b">${icon('link', 22)}</span><span>Open a sample invite<small>See what a friend receives, with their self-reported result</small></span></button>` : ''}
      <div class="sec-title"><h2>Your challenges</h2></div>${mine.length ? mine.map(card).join('') : '<div class="card cream empty">No challenges yet. Create one above, or open a friend\'s invite link.</div>'}
      ${s.friends.length ? `<div class="sec-title"><h2>Friends' results</h2></div>${s.friends.map(fr).join('')}` : ''}</div>`;
    this.bind();
  },
  bind() {
    const r = this.root; const days = () => +($('#chDays [aria-pressed=true]')?.dataset.d || 7);
    $('#chGoal').oninput = (e) => { $('#chGoalV').textContent = e.target.value; };
    $('#chDays').onclick = (e) => { const b = e.target.closest('[data-d]'); if (!b) return; $$('#chDays .chip').forEach((x) => x.setAttribute('aria-pressed', x === b)); };
    $('#chCreate').onclick = () => {
      const title = $('#chTitle').value.trim() || 'Study challenge', owner = $('#chNick').value.trim() || 'A friend', goal = +$('#chGoal').value, d = days();
      const c = { id: Math.random().toString(36).slice(2, 9), title, goal, days: d, owner, mine: true, start: startOfDay() };
      St.set((x) => { x.challenges.unshift(c); x.settings.nick = owner; x.settings.chGoal = goal; x.settings.chDays = d; });
      ctx.actions.shareChallenge(c);
    };
    r.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset; const s = St.get();
      if (d.share) ctx.actions.shareChallenge(s.challenges.find((c) => c.id === d.share));
      else if (d.card) ctx.actions.resultCard(s.challenges.find((c) => c.id === d.card));
      else if (d.del) confirmModal({ title: 'Remove this challenge?', body: 'Your study sessions are not affected.', ok: 'Remove', danger: true }).then((ok) => ok && St.set((x) => { x.challenges = x.challenges.filter((c) => c.id !== d.del); }));
      else if (d.delf) St.set((x) => { x.friends = x.friends.filter((f) => f.id !== d.delf); });
      else if (d.a === 'sample-invite') ctx.actions.sampleInvite();
    };
  },
};
