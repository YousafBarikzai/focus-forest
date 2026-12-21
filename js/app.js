// App glue: routing, timer lifecycle, celebrations, settings and Showcase Mode.
import { $, $$, esc, fmtMin, startOfDay, sleep } from './util.js';
import * as St from './state.js';
import { STAGES, DECOR, GEAR, itemById } from './state.js';
import * as T from './timer.js';
import { defsSVG, icon, pipSVG, todNow } from './art.js';
import { applyMotion, toast, openModal, confirmModal, promptModal } from './ui.js';
import * as FX from './fx.js';
import * as Share from './share.js';
import { Focus, Habitat, Stats, Friends, ctx, sceneProps, ui } from './views.js';

const VIEWS = { focus: Focus, habitat: Habitat, stats: Stats, friends: Friends };
const TABS = [['focus', 'Focus', 'timer'], ['habitat', 'Habitat', 'tree'], ['stats', 'Stats', 'chart'], ['friends', 'Friends', 'people']];
let current = 'focus', busy = false, wake = null;

// ---------- boot ----------
$('#defs').innerHTML = defsSVG();
$('#tabs').innerHTML = TABS.map(([id, label, ic]) => `<button data-go="${id}" aria-label="${label}">${icon(ic, 24)}<span>${label}</span></button>`).join('');
applyMotion();
$('#tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
Object.entries(VIEWS).forEach(([k, v]) => v.mount($(`#v-${k}`)));

export function go(name) {
  if (!VIEWS[name]) name = 'focus'; current = name;
  $$('.screen').forEach((s) => s.classList.toggle('active', s.id === `v-${name}`));
  $$('#tabs button').forEach((b) => b.setAttribute('aria-current', b.dataset.go === name ? 'page' : 'false'));
  if (name !== 'habitat') ui.preview = null;
  VIEWS[name].render(); $(`#v-${name}`).scrollTop = 0;
  if (location.hash !== `#/${name}` && !location.hash.startsWith('#/join')) history.replaceState(null, '', `#/${name}`);
}
ctx.go = go;
St.subscribe(() => { if (current !== 'habitat' || !ui.__lock) VIEWS[current].render(); });

// ---------- ticking ----------
function tick() {
  const t = St.get().timer;
  if (t && T.isDue(t)) { completeTimer(t); return; }
  if (current === 'focus') Focus.tick();
}
setInterval(tick, 250);
document.addEventListener('visibilitychange', () => { tick(); if (!document.hidden) { requestWake(); if (current === 'focus') Focus.render(); } });
window.addEventListener('pageshow', tick);

async function requestWake() {
  const s = St.get(); if (!s.timer || s.timer.phase !== 'focus' || !s.settings.wake || !('wakeLock' in navigator) || document.hidden) return;
  try { wake = await navigator.wakeLock.request('screen'); } catch (_) { /* ignore */ }
}
const releaseWake = () => { try { wake?.release(); } catch (_) { /* ignore */ } wake = null; };
function notify(title, body) {
  if (!St.get().settings.notify || !('Notification' in window) || Notification.permission !== 'granted' || !document.hidden) return;
  try { navigator.serviceWorker?.ready.then((r) => r.showNotification(title, { body, icon: 'icons/icon-192.png', tag: 'ff' })).catch(() => new Notification(title, { body })); } catch (_) { /* ignore */ }
}

// ---------- timer lifecycle ----------
function minutesForStart() { const s = St.get(); return St.isDemo() && s.settings.demoTimer ? { demo: true, minutes: T.DEMO_SIM } : { demo: false, minutes: s.settings.focusMin }; }
function startFocus() {
  FX.unlockAudio(); const s = St.get(); const { demo, minutes } = minutesForStart();
  T.start({ phase: 'focus', minutes, subject: s.settings.subject, demo }); FX.sfx.start(); requestWake();
  if (St.todayMin() >= 180) Focus.say('Lots of focus today already. Pace yourself and rest well.', 4200); else Focus.say(['I am right here, reading with you.', 'Nice and steady. You can do this.', 'Let us grow something good.'][Math.floor(Math.random() * 3)], 3400);
}
function startBreak(long) {
  FX.unlockAudio(); const s = St.get(); const demo = St.isDemo() && s.settings.demoTimer; const minutes = long ? s.settings.longBreakMin : s.settings.breakMin;
  if (long) St.set((x) => { x.cycle = 0; });
  T.start({ phase: 'break', minutes, subject: s.settings.subject, demo }); Focus.say('Ahh, tea time. You earned it.', 3600);
}
async function completeTimer(t, early = false) {
  if (busy) return; busy = true;
  try {
    St.set((x) => { x.timer = null; }); releaseWake(); Focus.setPip(null); document.title = 'Focus Forest · study with Pip';
    if (t.phase === 'break') {
      FX.sfx.soft(); notify('Break over', 'Ready for another round?');
      if (early) { busy = false; return; }
      toast('Break over. Ready for another round?', 3600); Focus.say('Refreshed? Whenever you are ready.', 4200); busy = false; return;
    }
    const min = early ? T.focusedMinutes(t) : t.planned;
    if (min < 1) { toast('Under a minute, so nothing was recorded.'); busy = false; return; }
    const res = St.recordSession({ subject: t.subject, planned: t.planned, min, start: t.startAt, end: early ? Date.now() : t.endAt, done: !early, sim: !!t.sim });
    notify('Session complete', `+${res.rec.leaves} Leaves for Pip's forest`);
    if (go && current !== 'focus') go('focus');
    await celebrate(res, early);
  } catch (e) { console.error(e); } finally { busy = false; }
}
async function celebrate(res, early) {
  const s = St.get(); const sub = s.subjects.find((x) => x.id === res.rec.subject);
  const cur = STAGES[res.fromStage], nxt = STAGES[res.fromStage + 1];
  const msg = !nxt ? 'Your habitat is fully grown. Keep decorating it!' : res.after >= nxt.at ? 'A new habitat stage is waiting for you!' : `${nxt.at - res.after} more Leaves until ${nxt.name}`;
  const today = St.todayMin(s); const longDue = (s.cycle || 0) >= 4;
  const nudge = today >= 180 ? 'That is a lot of focus today. A proper rest helps it stick.' : early ? 'Every minute counts. Come back whenever you like.' : '';
  let want = null;
  // show things as they were before this session's rewards, so each reveal is a surprise
  const gearBefore = { ...s.equipped }; for (const it of res.fresh) if (it.kind === 'gear' && gearBefore[it.slot] === it.id) gearBefore[it.slot] = null;
  const freshIds = res.fresh.map((i) => i.id); const propsBefore = (stage) => { const p = sceneProps(St.get(), stage == null ? {} : { stage }); return { ...p, gear: gearBefore, decor: p.decor.filter((d) => !freshIds.includes(d)) }; };
  const act = await FX.sessionComplete({ minutes: res.rec.min, leaves: res.rec.leaves, subject: sub?.name || 'Study', gear: gearBefore, early, sim: res.rec.sim, before: res.before, after: res.after, cur, next: nxt, msg, streak: res.streak.cur, today, goal: s.settings.dailyGoal, longBreakDue: longDue, breakMin: longDue ? s.settings.longBreakMin : s.settings.breakMin, nudge });
  for (let i = res.fromStage + 1; i <= res.toStage; i++) { const a = await FX.stageUnlock({ from: i - 1, to: i, props: propsBefore() }); if (a === 'habitat') want = 'habitat'; }
  for (const it of res.fresh) { const a = await FX.rewardReveal(it, { gear: St.get().equipped }); if (a === 'habitat') want = 'habitat'; }
  if (act === 'break' && !early) startBreak(longDue);
  if (want) { ui.preview = null; if (res.fresh.some((i) => i.kind === 'gear')) ui.tab = 'gear'; else if (res.fresh.length) ui.tab = 'decor'; go('habitat'); }
  else if (res.toStage > res.fromStage || res.fresh.length) { Focus.setPip('celebrate', 2400); }
}

// ---------- actions (wired into the views) ----------
const A = ctx.actions;
A.start = startFocus;
A.pause = () => { T.pause(); Focus.say('Take a breath. I will hold your place.', 3000); };
A.resume = () => { T.resume(); Focus.say('Back to it!', 2000); };
A.break = () => startBreak(false);
A.skipbreak = () => { T.clear(); Focus.say('Ready when you are!', 2400); };
A.finish = async () => {
  const t = St.get().timer; if (!t) return; const m = T.focusedMinutes(t);
  const ok = await confirmModal({ title: 'Finish this session early?', body: m >= 1 ? `You have focused for <b>${m} minute${m === 1 ? '' : 's'}</b>. You will keep all <b>${m} Leaves</b>. Nothing is lost.` : 'You have not reached a full minute yet, so this session will not be recorded.', ok: m >= 1 ? 'Finish & keep Leaves' : 'End session', cancel: 'Keep going' });
  if (ok) { const cur = St.get().timer; if (cur) completeTimer(cur, true); }
};
A.addsub = async () => {
  const name = await promptModal({ title: 'New subject', label: 'Subject name', placeholder: 'e.g. Biology', max: 22 }); if (!name) return;
  St.set((x) => { const id = 's' + Math.random().toString(36).slice(2, 7); x.subjects.push({ id, name, color: St.SUBJECT_COLORS[x.subjects.length % St.SUBJECT_COLORS.length] }); x.settings.subject = id; });
};
A.custom = () => {
  const cur = St.get().settings.focusMin; const m = openModal(`<h2>Custom length</h2><p class="muted">Anything from 5 to 180 minutes.</p><div style="text-align:center;font-family:var(--display);font-weight:800;font-size:54px;color:var(--forest);margin:10px 0"><span id="cuV">${cur}</span><small style="font-size:18px"> min</small></div><input type="range" id="cuR" min="5" max="180" step="5" value="${cur}"><div class="actions"><button class="btn ghost" data-close="">Cancel</button><button class="btn green" id="cuOk">Use this</button></div>`, { label: 'Custom length' });
  const r = $('#cuR', m.el); r.oninput = () => { $('#cuV', m.el).textContent = r.value; };
  $('#cuOk', m.el).onclick = () => { St.set((x) => { x.settings.focusMin = +r.value; x.settings.demoTimer = false; }); m.close(); };
};

// ---------- challenges ----------
A.shareChallenge = (c) => {
  if (!c) return; const s = St.get(); const p = St.challengeProgress(c, s); const L = St.leavesTotal(s);
  const code = Share.pack(c, { min: p.min, sessions: p.n, leaves: L, stage: St.stageFor(L), at: Date.now() }); const url = Share.linkFor(code);
  const m = openModal(`<div class="eyebrow">Ready to share</div><h2>${esc(c.title)}</h2><p class="muted" style="font-weight:600;margin-bottom:10px">${c.goal} minutes in ${c.days} days. The link carries the challenge and your progress so far (<b>${p.min} min</b>), as a self-reported result.</p><div class="card cream" style="word-break:break-all;font-size:12.5px;font-weight:700;color:var(--ink-2)">${esc(url)}</div><div class="notice">${icon('info', 20)}<span>Friends see your result as <b>self-reported</b>. Nothing is verified or uploaded.</span></div><div class="actions"><button class="btn green" id="shS">${icon('share', 18)} Share link</button><button class="btn ghost" id="shC">${icon('copy', 18)} Copy</button><button class="btn ghost" id="shR">${icon('download', 18)} Result card</button></div>`, { label: 'Share challenge' });
  $('#shS', m.el).onclick = async () => { const r = await Share.shareLink({ title: 'Focus Forest challenge', text: `${c.owner} challenges you: "${c.title}", ${c.goal} min in ${c.days} days.`, url }); if (r === 'copied') toast('Link copied'); if (r === 'failed') toast('Copy the link above'); };
  $('#shC', m.el).onclick = async () => { try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch (_) { toast('Select and copy the link above'); } };
  $('#shR', m.el).onclick = () => { m.close(); setTimeout(() => A.resultCard(c), 420); };
};
A.resultCard = async (c) => {
  if (!c) return; const s = St.get(); const p = St.challengeProgress(c, s); const L = St.leavesTotal(s); const stage = St.stageFor(L);
  const m = openModal(`<div class="eyebrow">Result card</div><h2>${esc(c.title)}</h2><div id="rcBox" class="card cream empty">Painting your card…</div><div class="notice">${icon('info', 20)}<span>The card says <b>Self-reported · not verified</b>.</span></div><div class="actions"><button class="btn green" id="rcS" disabled>${icon('share', 18)} Share image</button><button class="btn ghost" id="rcD" disabled>${icon('download', 18)} Save PNG</button></div>`, { label: 'Result card' });
  try {
    const blob = await Share.makeCard({ title: c.title, owner: c.mine ? (s.settings.nick || 'You') : c.owner, min: p.min, goal: c.goal, days: c.days, leaves: L, stage, scene: { stage, tod: sceneProps(s).tod, decor: sceneProps(s).decor, gear: s.equipped, pip: 'idle' } });
    const url = URL.createObjectURL(blob); $('#rcBox', m.el).className = ''; $('#rcBox', m.el).innerHTML = `<img src="${url}" alt="Result card for ${esc(c.title)}" style="width:100%;border-radius:20px;box-shadow:var(--shadow-1)">`;
    const file = new File([blob], 'focus-forest-result.png', { type: 'image/png' });
    $('#rcD', m.el).disabled = false; $('#rcD', m.el).onclick = () => Share.downloadBlob(blob, 'focus-forest-result.png');
    $('#rcS', m.el).disabled = false; $('#rcS', m.el).onclick = async () => { if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: c.title, text: `My self-reported result: ${p.min}/${c.goal} min on Focus Forest` }); return; } catch (e) { if (e.name === 'AbortError') return; } } Share.downloadBlob(blob, 'focus-forest-result.png'); toast('Saved as an image'); };
  } catch (e) { console.error(e); $('#rcBox', m.el).textContent = 'Could not draw the card on this device.'; }
};
function joinModal(inv, sample = false) {
  const r = inv.result && inv.result.min > 0 ? inv.result : null;
  const m = openModal(`<div class="eyebrow">${sample ? 'Sample invite' : 'Challenge invite'}</div><h2>${esc(inv.title)}</h2><p style="font-weight:700;margin:4px 0 10px"><b>${esc(inv.owner)}</b> invites you to study <b>${inv.goal} minutes</b> in <b>${inv.days} days</b>.</p>
    ${r ? `<div class="card cream"><span class="pill warn">Self-reported · not verified</span><p style="margin-top:8px;font-weight:700">${esc(inv.owner)} says: <b>${r.min} min</b> over ${r.sessions} sessions, ${esc(STAGES[r.stage].name)}, ${r.leaves} Leaves.</p></div>` : ''}
    <div class="notice blue">${icon('info', 20)}<span>Focus Forest has no servers. Progress counts from today using <b>your own</b> sessions, on the honour system.</span></div>
    <div class="actions"><button class="btn green" data-close="accept">Accept challenge</button>${r ? '<button class="btn ghost" data-close="save">Save their result</button>' : ''}<button class="btn ghost" data-close="">Not now</button></div>`, {
    label: 'Challenge invite',
    onClose: (res) => {
      if (res === 'accept') { St.set((x) => { x.challenges.unshift({ id: Math.random().toString(36).slice(2, 9), title: inv.title, goal: inv.goal, days: inv.days, owner: inv.owner, mine: false, start: startOfDay() }); }); go('friends'); toast('Challenge accepted. Good luck!'); }
      if (res === 'save' && r) { St.set((x) => { x.friends.unshift({ id: Math.random().toString(36).slice(2, 9), owner: inv.owner, title: inv.title, goal: inv.goal, min: r.min, sessions: r.sessions, saved: Date.now() }); }); go('friends'); toast('Saved as a self-reported result'); }
    },
  });
  return m;
}
A.sampleInvite = () => { const inv = Share.unpack(Share.pack({ title: 'Exam Week Focus', goal: 240, days: 5, owner: 'Maya' }, { min: 268, sessions: 9, leaves: 455, stage: 4, at: Date.now() })); joinModal(inv, true); };

// ---------- settings ----------
A.settings = () => {
  const s = St.get(); const demo = St.isDemo();
  const sw = (id, on, label, hint = '') => `<div class="setrow"><div>${label}${hint ? `<small>${hint}</small>` : ''}</div><button class="switch" role="switch" aria-checked="${on}" aria-label="${label}" data-sw="${id}"></button></div>`;
  const m = openModal(`<h2>Settings</h2>${demo ? `<div class="notice blue">${icon('wand', 20)}<span>You are in <b>Showcase Mode</b>. Everything here is a separate sample profile.</span></div>` : ''}
    <div class="setrow"><div>Daily goal<small id="gV">${s.settings.dailyGoal} minutes</small></div></div><input type="range" id="goalR" min="15" max="360" step="5" value="${s.settings.dailyGoal}" aria-label="Daily goal in minutes">
    <div class="setrow"><div>Break length<small id="bV">${s.settings.breakMin} min</small></div></div><input type="range" id="brR" min="3" max="20" step="1" value="${s.settings.breakMin}" aria-label="Break minutes">
    <div class="setrow"><div>Long break (every 4 sessions)<small id="lV">${s.settings.longBreakMin} min</small></div></div><input type="range" id="lbR" min="10" max="40" step="5" value="${s.settings.longBreakMin}" aria-label="Long break minutes">
    ${sw('sound', s.settings.sound, 'Sounds', 'Soft chimes, made on the fly')}${sw('wake', s.settings.wake, 'Keep screen awake', 'While a focus session runs')}${sw('notify', s.settings.notify, 'Notifications', 'Only while the app stays open in the background. There is no server to send them.')}
    <div class="setrow"><div>Motion<small>Reduces animation and skips celebration delays</small></div></div><div class="seg" id="motSeg">${[['auto', 'Auto'], ['reduce', 'Reduce'], ['full', 'Full']].map(([k, l]) => `<button data-mot="${k}" aria-pressed="${s.settings.motion === k}">${l}</button>`).join('')}</div>
    <div class="setrow"><div>Subjects</div></div><div class="chips" style="flex-wrap:wrap" id="subSet">${s.subjects.map((x) => `<span class="chip" style="--c:${x.color}"><span class="dot"></span>${esc(x.name)}${s.subjects.length > 1 ? `<button data-rm="${x.id}" aria-label="Remove ${esc(x.name)}">${icon('x', 14)}</button>` : ''}</span>`).join('')}</div>
    <div class="sec-title" style="margin-top:14px"><h2 style="font-size:19px">Showcase Mode</h2></div>
    <button class="showcase-btn" data-sc="${demo ? 'exit' : 'enter'}"><span class="b">${icon('wand', 22)}</span><span>${demo ? 'Exit to my real profile' : 'Enter Showcase Mode'}<small>${demo ? 'Back to your own progress' : 'A separate sample profile for demos. Your real progress is never touched.'}</small></span></button>
    <div class="sec-title" style="margin-top:14px"><h2 style="font-size:19px">Your data</h2></div>
    <p class="sub" style="margin-bottom:10px">Everything stays on this device${St.isVolatile() ? ' <b>(storage is unavailable, so progress may not persist)</b>' : ''}. Export a backup any time.</p>
    <div class="actions" style="margin-top:0"><button class="btn ghost sm" id="exp">${icon('download', 16)} Export</button><button class="btn ghost sm" id="imp">${icon('copy', 16)} Import</button><button class="btn ghost sm danger" id="wipe">${icon('trash', 16)} ${demo ? 'Reset sample' : 'Erase all'}</button></div>
    <input type="file" id="impF" accept="application/json" hidden>
    <p class="sub" style="margin-top:14px;text-align:center">Focus Forest 1.0 · made with leaves</p>`, { label: 'Settings' });
  const e = m.el; const set = (fn) => St.set(fn);
  $('#goalR', e).oninput = (ev) => { $('#gV', e).textContent = ev.target.value + ' minutes'; }; $('#goalR', e).onchange = (ev) => set((x) => { x.settings.dailyGoal = +ev.target.value; });
  $('#brR', e).oninput = (ev) => { $('#bV', e).textContent = ev.target.value + ' min'; }; $('#brR', e).onchange = (ev) => set((x) => { x.settings.breakMin = +ev.target.value; });
  $('#lbR', e).oninput = (ev) => { $('#lV', e).textContent = ev.target.value + ' min'; }; $('#lbR', e).onchange = (ev) => set((x) => { x.settings.longBreakMin = +ev.target.value; });
  e.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.sw) {
      const k = b.dataset.sw; let on = b.getAttribute('aria-checked') !== 'true';
      if (k === 'notify' && on) { try { on = (await Notification.requestPermission()) === 'granted'; if (!on) toast('Notifications are blocked in your browser settings'); } catch (_) { on = false; toast('Notifications are not supported here'); } }
      b.setAttribute('aria-checked', on); set((x) => { x.settings[k] = on; });
    } else if (b.dataset.mot) { set((x) => { x.settings.motion = b.dataset.mot; }); applyMotion(); $$('#motSeg button', e).forEach((x) => x.setAttribute('aria-pressed', x === b)); }
    else if (b.dataset.rm) { set((x) => { x.subjects = x.subjects.filter((y) => y.id !== b.dataset.rm); if (!x.subjects.some((y) => y.id === x.settings.subject)) x.settings.subject = x.subjects[0].id; }); m.close(); setTimeout(A.settings, 400); }
    else if (b.dataset.sc) { m.close(); b.dataset.sc === 'enter' ? enterShowcase() : exitShowcase(); }
    else if (b.id === 'exp') { Share.downloadBlob(new Blob([St.exportJSON()], { type: 'application/json' }), `focus-forest-${St.isDemo() ? 'showcase' : 'backup'}.json`); toast('Backup saved'); }
    else if (b.id === 'imp') $('#impF', e).click();
    else if (b.id === 'wipe') { const ok = await confirmModal({ title: demo ? 'Reset the sample profile?' : 'Erase all progress?', body: demo ? 'This only resets the Showcase sample. Your real profile is untouched.' : 'This removes every session, Leaf, decoration and accessory from this device. Export a backup first if you might want it back.', ok: demo ? 'Reset sample' : 'Erase everything', danger: true }); if (ok) { St.wipe(); m.close(); toast(demo ? 'Sample profile reset' : 'All data erased'); } }
  });
  $('#impF', e).onchange = async (ev) => {
    const f = ev.target.files[0]; if (!f) return;
    try {
      const o = JSON.parse(await f.text()); const d = o.data || o; if (!Array.isArray(d.sessions)) throw new Error('bad');
      const ok = await confirmModal({ title: 'Import this backup?', body: `It contains <b>${d.sessions.length} sessions</b> and will replace what is on this device${St.isDemo() ? ' (Showcase profile only)' : ''}.`, ok: 'Import' });
      if (ok) { St.replaceAll(d); m.close(); toast('Backup imported'); }
    } catch (_) { toast('That file is not a Focus Forest backup'); }
  };
};

// ---------- Showcase Mode ----------
function enterShowcase() { St.setMode('demo'); go('focus'); toast('Showcase Mode. Your real progress is untouched.', 3200); setTimeout(() => Focus.say('Welcome to the showcase! Try the 5-second focus.', 4200), 600); }
function exitShowcase() { St.setMode('real'); go('focus'); toast('Back to your real profile'); }
A['demo-run'] = () => { go('focus'); if (St.get().timer) return toast('A timer is already running'); St.set((x) => { x.settings.demoTimer = true; }); setTimeout(startFocus, 50); };
A['demo-panel'] = () => {
  const row = (id, ic, t, d) => `<button class="showcase-btn" data-d="${id}"><span class="b">${icon(ic, 22)}</span><span>${t}<small>${d}</small></span></button>`;
  const m = openModal(`<div class="eyebrow">Showcase Mode</div><h2>Demo controls</h2><p class="muted" style="font-weight:600;margin-bottom:12px">Everything here runs on the sample profile. Your real progress is never touched.</p>
    ${row('run', 'play', 'Run the 5-second focus', 'Full flow: session cheer, stage unlock and a special reward')}${row('stage', 'tree', 'Play stage unlock', 'Plants grow into the next habitat stage')}${row('reward', 'sparkle', 'Play special reward', 'Gift reveal for the Starlight Cape')}${row('done', 'leaf', 'Play session celebration', 'Leaves fly to the counter (not recorded)')}${row('cheer', 'flame', 'Make Pip celebrate', 'Hops, cheers and throws confetti')}${row('invite', 'link', 'Open sample challenge invite', 'What a friend receives, self-reported')}${row('reset', 'trash', 'Reset showcase profile', 'Back to the starting point')}${row('exit', 'x', 'Exit to my real profile', '')}`, { label: 'Showcase controls' });
  m.el.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-d]'); if (!b) return; const id = b.dataset.d; m.close(); await sleep(420); const s = St.get();
    if (id === 'run') A['demo-run']();
    else if (id === 'stage') { const st = St.stageFor(St.leavesTotal(s)); const to = Math.min(5, st + 1), from = to - 1; await FX.stageUnlock({ from, to, props: sceneProps(s, { stage: from }), preview: true }); }
    else if (id === 'reward') await FX.rewardReveal(itemById('cape'), { preview: true });
    else if (id === 'done') { go('focus'); const L = St.leavesTotal(s); await FX.sessionComplete({ minutes: 25, leaves: 25, subject: s.subjects[0].name, gear: s.equipped, early: false, sim: true, before: L, after: L + 25, cur: STAGES[St.stageFor(L)], next: STAGES[St.stageFor(L) + 1], msg: 'Preview only. Nothing was recorded.', streak: St.streakInfo(s).cur + 1, today: St.todayMin(s) + 25, goal: s.settings.dailyGoal, longBreakDue: false, breakMin: s.settings.breakMin }); }
    else if (id === 'cheer') { go('focus'); Focus.setPip('celebrate', 3600); Focus.say('We did it! Thank you for studying with me!', 3400); FX.sfx.fanfare(); FX.confetti($('#hero'), { n: 90, origin: [0.5, 0.6], rain: 1500 }); }
    else if (id === 'invite') A.sampleInvite();
    else if (id === 'reset') { if (await confirmModal({ title: 'Reset the showcase?', body: 'Restores the sample profile. Your real progress is not affected.', ok: 'Reset' })) { St.resetDemo(); go('focus'); toast('Showcase reset'); } }
    else if (id === 'exit') exitShowcase();
  });
};

// ---------- routing & start ----------
function handleHash() {
  const h = location.hash;
  if (h.startsWith('#/join/')) {
    const code = h.slice(7); history.replaceState(null, '', '#/friends'); go('friends');
    try { joinModal(Share.unpack(code)); } catch (_) { toast('That invite link looks damaged'); }
  } else if (h === '#/showcase') { if (!St.isDemo()) enterShowcase(); else go('focus'); history.replaceState(null, '', '#/focus'); }
  else { const n = h.replace('#/', ''); go(VIEWS[n] ? n : 'focus'); }
}
window.addEventListener('hashchange', handleHash);
handleHash();
{ const t = St.get().timer; if (t && T.isDue(t)) completeTimer(t); else if (t?.phase === 'focus') requestWake(); }
if (!St.get().settings.intro && !St.isDemo() && !St.get().sessions.length) { St.set((x) => { x.settings.intro = true; }); setTimeout(() => Focus.say('Hi, I am Pip! Pick a subject and press start.', 5200), 900); }

// ---------- service worker ----------
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').then((reg) => {
    reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) { toast('Update ready. Reload to get it.', 6000); } }); });
  }).catch(() => {});
}
window.__ff = { St, T, FX, go, Focus, A }; // handy for demos and tests
