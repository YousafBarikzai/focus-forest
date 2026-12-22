// App glue: routing, timer lifecycle, celebrations, settings and Showcase Mode.
import { $, $$, esc, fmtMin, startOfDay, sleep } from './util.js';
import * as St from './state.js';
import { STAGES, itemById } from './state.js';
import * as T from './timer.js';
import { defsSVG, icon } from './art.js';
import { applyMotion, toast, openModal, confirmModal, promptModal } from './ui.js';
import * as FX from './fx.js';
import * as Share from './share.js';
import * as Amb from './ambient.js';
import { Focus, Stats, Friends } from './views.js';
import { Village, E, Tut, ctx, syncWorld, wardrobeSheet, nameOf, Build } from './village.js';
import { ico, fit, itemCanvas, livePip, postcard as postcardOf } from './pix.js';
import { REGIONS, BUILDINGS } from './catalog.js';
import { GROW, VISITORS, itemOf } from './realm.js';
const nameOfBuilding = (id) => BUILDINGS[id].name;

const VIEWS = { focus: Focus, village: Village, stats: Stats, friends: Friends };
const TABS = [['focus', 'Focus', 'timer'], ['village', 'Village', 'tree'], ['stats', 'Stats', 'chart'], ['friends', 'Friends', 'people']];
let current = 'focus', busy = false, wake = null;

const arrivedByInvite = location.hash.startsWith('#/join'); // an invite comes first, the welcome waits for the next visit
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
  if (name !== 'village') Village.hide();
  if (name === 'village') Village.show(); else if (name === 'focus') Focus.show(); else { E.stop(); VIEWS[name].render(); }
  if (name === 'focus') Focus.render(); $(`#v-${name}`).scrollTop = 0; Amb.update();
  if (location.hash !== `#/${name}` && !location.hash.startsWith('#/join')) history.replaceState(null, '', `#/${name}`);
}
ctx.go = go;
St.subscribe(() => VIEWS[current].render());
window.addEventListener('resize', () => { E.resize(); if (current === 'focus') E.snap(); });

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
    St.set((x) => { x.timer = null; }); releaseWake(); Focus.setPip(null); document.title = 'Focus Forest: Woodland Kingdom';
    if (t.practice) { await FX.sessionComplete({ practice: true, gear: St.get().equipped, after: 0 }); Tut.practiceDone(); busy = false; return; }
    if (t.phase === 'break') {
      const br = early ? null : St.finishBreak();
      FX.sfx.soft(); notify('Break over', 'Ready for another round?');
      if (early) { busy = false; return; }
      toast(br.quests.length ? `Break over. Quest complete: ${br.quests[0].t}` : br.bonus ? `Break over. The tea house left you ${br.bonus} Acorns.` : 'Break over. Ready for another round?', 3600); Focus.say('Refreshed? Whenever you are ready.', 4200); busy = false; return;
    }
    const min = early ? T.focusedMinutes(t) : t.planned;
    if (min < 1) { toast('Under a minute, so nothing was recorded.'); busy = false; return; }
    const res = St.recordSession({ subject: t.subject, planned: t.planned, min, start: t.startAt, end: early ? Date.now() : t.endAt, done: !early, sim: !!t.sim });
    notify('Session complete', `+${res.rec.leaves} Leaves for Pip's village`);
    if (go && current !== 'focus') go('focus');
    await celebrate(res, early);
  } catch (e) { console.error(e); } finally { busy = false; }
}
async function celebrate(res, early) {
  const s = St.get(); const sub = s.subjects.find((x) => x.id === res.rec.subject);
  const cur = STAGES[res.fromStage], nxt = STAGES[res.fromStage + 1];
  const msg = !nxt ? 'The whole woodland is open. Keep building!' : res.after >= nxt.at ? 'New land is opening!' : `${nxt.at - res.after} more Leaves until ${nxt.name} opens`;
  const today = St.todayMin(s); const longDue = (s.cycle || 0) >= 4;
  const nudge = today >= 180 ? 'That is a lot of focus today. A proper rest helps it stick.' : early ? 'Every minute counts. Come back whenever you like.' : '';
  let want = null; const go2 = (a) => { if (a !== 'done') want = a; };
  // Pip keeps the old outfit until each new piece is revealed
  const gearBefore = { ...s.equipped }; for (const it of res.fresh) if (it.kind === 'gear' && gearBefore[it.slot] === it.id) gearBefore[it.slot] = null;
  const disc = res.disc && { ...res.disc, name: nameOf(res.disc.kind, res.disc.id)[0] };
  const act = await FX.sessionComplete({ minutes: res.rec.min, leaves: res.rec.leaves, subject: sub?.name || 'Study', gear: gearBefore, early, sim: res.rec.sim, before: res.before, after: res.after, cur, next: nxt, msg, loot: res.loot, quests: res.quests, disc, streak: res.streak.cur, today, goal: s.settings.dailyGoal, longBreakDue: longDue, breakMin: longDue ? s.settings.longBreakMin : s.settings.breakMin, nudge });
  for (let i = res.fromStage + 1; i <= res.toStage; i++) go2(await FX.stageUnlock({ from: i - 1, to: i }));
  if (res.region) { const r = REGIONS[res.region]; const a = await FX.discover({ badge: 'New place discovered', img: `<div class="pcard">${fit(postcardOf(res.region), 230, 120)}</div>`, title: r.name, sub: r.blurb, act: ['region', 'Go there now'] }); if (a === 'region') want = 'region'; }
  if (res.keepsake) await FX.discover({ badge: res.keepsake.name, img: res.keepsake.kind === 'gear' ? null : fit(itemCanvas(res.keepsake.id), 150, 130), live: res.keepsake.kind === 'gear' ? (c) => livePip(c, { gear: { [itemById(res.keepsake.id).slot]: res.keepsake.id } }) : null, title: res.keepsake.kind === 'gear' ? itemById(res.keepsake.id).name : itemOf(res.keepsake.id).name, sub: 'A festival keepsake, for studying alongside the celebrations.' });
  // the most special rewards get a full reveal, everything else goes into one short list
  const order = [...res.fresh].sort((a, b) => (b.special ? 1 : 0) - (a.special ? 1 : 0)); const show = order.slice(0, order.length > 2 ? 1 : 2), rest = order.slice(show.length);
  for (const it of show) { const a = await FX.rewardReveal(it); if (a !== 'done' && want !== 'region') want = a; }
  const also = [...rest.map((i) => ({ kind: i.kind, id: i.id, slot: i.slot, name: i.name })), ...(disc && rest.length ? [disc] : []), ...res.quests.flatMap((q) => [...(q.upgraded ? [{ kind: 'building', id: q.upgraded.id, name: `${nameOfBuilding(q.upgraded.id)} ${q.upgraded.lv}` }] : []), ...(q.disc ? [{ ...q.disc, name: nameOf(q.disc.kind, q.disc.id)[0] }] : [])])];
  if (also.length) await FX.summary(also);
  const news = [...res.grew.map((g) => `${GROW[g][0]} is ready in the greenhouse`), ...(res.visitor ? [`${VISITORS[res.visitor].name} the ${VISITORS[res.visitor].kind.toLowerCase()} is visiting your village`] : [])]; if (news.length) setTimeout(() => toast(news.join(' · '), 4200), 500);
  if (act === 'break' && !early) startBreak(longDue);
  if (want) { go('village'); if (want === 'region') { St.quiet((x) => { x.village.fresh = null; }); Village.travel(res.region); } else if (want === 'wardrobe') setTimeout(() => wardrobeSheet((show.find((i) => i.kind === 'gear') || {}).slot), 500); else if (want === 'build') setTimeout(() => Village.act('build'), 400); }
  else if (res.toStage > res.fromStage || res.fresh.length) Focus.setPip('celebrate', 2400);
}
FX.world.show = (host, from, to) => { // the live village plays inside the celebration
  if (E.region !== 'home') E.enter('home'); const sp = [[20, 19], [6, 21], [9, 31], [37, 19], [35, 33], [21, 41]][to]; const calm = E.calm; E.calm = false; E.hidePip = true; E.mount(host, { hero: true }); syncWorld({ stage: from }); const pip = { x: E.pip.x, y: E.pip.y, pose: E.pip.pose, dir: E.pip.dir }; const pan = { x: sp[0] * 16, y: sp[1] * 16, keep: true }; E.panTo = pan; E.cam.x = pan.x - E.vw / 2; E.cam.y = pan.y - E.vh / 2; E.drain(true);
  const arrive = () => { if (!host.isConnected) return; const n = E.nearestFree(sp[0], sp[1] + 1); if (n) { E.pip.x = n[0] * 16 + 8; E.pip.y = n[1] * 16 + 10; } E.hidePip = false; E.act('celebrate'); E.pip.until = null; };
  return { open: (st, now) => { if (now) setTimeout(arrive, 30); else setTimeout(arrive, 1300); if (now) syncWorld({ stage: st }); else { E.unlockPlot(st); E.burst(pan.x, pan.y, 'leaf', 40); } E.panTo = pan; }, done: () => { Object.assign(E.pip, pip, { until: 0, path: [] }); E.hidePip = false; E.panTo = null; E.clearing = null; E.calm = calm; if (current === 'village') { E.mount($('#vilHost')); E.hero = false; E.resize(true); } else if (current === 'focus') Focus.show(); syncWorld(); } };
};

// ---------- actions (wired into the views) ----------
const A = ctx.actions;
A.start = startFocus;
A.pokePip = () => Focus.poke();
A.practice = () => { if (St.get().timer) return toast('A timer is already running'); FX.unlockAudio(); go('focus'); T.start({ phase: 'focus', minutes: 1, subject: St.get().settings.subject, demo: true, practice: true }); FX.sfx.start(); Focus.say('Just five seconds. Breathe in...', 3000); };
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
    const blob = await Share.makeCard({ title: c.title, owner: c.mine ? (s.settings.nick || 'You') : c.owner, min: p.min, goal: c.goal, days: c.days, leaves: L, stage, scene: villagePhoto() });
    const url = URL.createObjectURL(blob); $('#rcBox', m.el).className = ''; $('#rcBox', m.el).innerHTML = `<img src="${url}" alt="Result card for ${esc(c.title)}" style="width:100%;border-radius:20px;box-shadow:var(--shadow-1)">`;
    const file = new File([blob], 'focus-forest-result.png', { type: 'image/png' });
    $('#rcD', m.el).disabled = false; $('#rcD', m.el).onclick = () => Share.downloadBlob(blob, 'focus-forest-result.png');
    $('#rcS', m.el).disabled = false; $('#rcS', m.el).onclick = async () => { if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: c.title, text: `My self-reported result: ${p.min}/${c.goal} min on Focus Forest` }); return; } catch (e) { if (e.name === 'AbortError') return; } } Share.downloadBlob(blob, 'focus-forest-result.png'); toast('Saved as an image'); };
  } catch (e) { console.error(e); $('#rcBox', m.el).textContent = 'Could not draw the card on this device.'; }
};
function villagePhoto() { if (E.region !== 'home') E.enter('home'); syncWorld(); const p = E.pip.pose; E.pose('wave', 'd'); const c = E.photo(250, 225); E.pose(p, 'd'); return c; }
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
// the playable introduction, on its own fresh sample village
A.introStart = () => { swapProfile(); if (!St.isDemo()) St.setMode('demo'); St.introDemo(); swapProfile(); Tut.start(); };
A.introEnd = async () => { if (!St.isDemo() || !St.get().introDemo) return; const ok = await confirmModal({ title: 'That is the start of the story', body: 'Would you like to see the same village after a few weeks of studying?', ok: 'Show me', cancel: 'Keep playing here' }); if (ok) { swapProfile(); St.resetDemo(); go('village'); toast('The developed Showcase village'); } };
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
    <div class="sec-title" style="margin-top:14px"><h2 style="font-size:19px">Woodland Kingdom</h2></div>
    <button class="showcase-btn" data-tour="1"><span class="b">${ico('paw', 2)}</span><span>Play the introduction<small>A short adventure: walk, study, build, explore and dress up</small></span></button><button class="showcase-btn" data-world="1"><span class="b">${ico('sun', 2)}</span><span>Weather, seasons and sounds<small>Time of day, rain, snow and ambient volume</small></span></button>
    <div class="sec-title" style="margin-top:14px"><h2 style="font-size:19px">Showcase Mode</h2></div>
    <button class="showcase-btn" data-sc="${demo ? 'exit' : 'enter'}"><span class="b">${icon('wand', 22)}</span><span>${demo ? 'Exit to my real profile' : 'Enter Showcase Mode'}<small>${demo ? 'Back to your own progress' : 'A separate sample profile for demos. Your real progress is never touched.'}</small></span></button>
    <div class="sec-title" style="margin-top:14px"><h2 style="font-size:19px">Your data</h2></div>
    <p class="sub" style="margin-bottom:10px">Everything stays on this device${St.isVolatile() ? ' <b>(storage is unavailable, so progress may not persist)</b>' : ''}. Export a backup any time.</p>
    <div class="actions" style="margin-top:0"><button class="btn ghost sm" id="exp">${icon('download', 16)} Export</button><button class="btn ghost sm" id="imp">${icon('copy', 16)} Import</button><button class="btn ghost sm danger" id="wipe">${icon('trash', 16)} ${demo ? 'Reset sample' : 'Erase all'}</button></div>
    <input type="file" id="impF" accept="application/json" hidden>
    <p class="sub" style="margin-top:14px;text-align:center">Focus Forest: Woodland Kingdom 3.0</p>`, { label: 'Settings' });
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
    else if (b.dataset.tour) { m.close(); if (St.get().timer) toast('Finish or end the current timer first'); else setTimeout(() => Tut.start(), 300); }
    else if (b.dataset.world) { m.close(); go('village'); setTimeout(() => Village.act('world'), 350); }
    else if (b.dataset.sc) { m.close(); b.dataset.sc === 'enter' ? enterShowcase() : exitShowcase(); }
    else if (b.id === 'exp') { Share.downloadBlob(new Blob([St.exportJSON()], { type: 'application/json' }), `focus-forest-${St.isDemo() ? 'showcase' : 'backup'}.json`); toast('Backup saved'); }
    else if (b.id === 'imp') $('#impF', e).click();
    else if (b.id === 'wipe') { const ok = await confirmModal({ title: demo ? 'Reset the sample profile?' : 'Erase all progress?', body: demo ? 'This only resets the Showcase sample. Your real profile is untouched.' : 'This removes every session, Leaf, building and accessory from this device. Export a backup first if you might want it back.', ok: demo ? 'Reset sample' : 'Erase everything', danger: true }); if (ok) { St.wipe(); m.close(); toast(demo ? 'Sample profile reset' : 'All data erased'); } }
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
function swapProfile() { if (E.region !== 'home') { E.region = 'home'; E.objects = []; } E.placedAt = false; for (const k in E.town) delete E.town[k]; E.npcs = E.town; E.wild = []; E.anims = {}; E.panTo = null; E.rise = null; E.diss = null; E.iris = null; E.hint = null; Tut._g = null; E.pose('idle', 'd'); }
function enterShowcase() { swapProfile(); St.setMode('demo'); go('focus'); toast('Showcase Mode. Your real progress is untouched.', 3200); setTimeout(() => Focus.say('Welcome to the showcase! Try the 5-second focus.', 4200), 600); }
function exitShowcase() { swapProfile(); St.setMode('real'); go('focus'); toast('Back to your real profile'); }
A['demo-run'] = () => { go('focus'); if (St.get().timer) return toast('A timer is already running'); St.set((x) => { x.settings.demoTimer = true; }); setTimeout(startFocus, 50); };
A['demo-panel'] = () => {
  const row = (id, ic, t, d) => `<button class="showcase-btn" data-d="${id}"><span class="b">${ico(ic, 2)}</span><span>${t}<small>${d}</small></span></button>`;
  const m = openModal(`<div class="eyebrow">Showcase Mode</div><h2>Demo controls</h2><p class="muted" style="font-weight:600;margin-bottom:12px">Everything here runs on a sample profile. Your real progress is never touched.</p>
    ${row('run', 'leaf', 'Run the 5-second focus', 'Rewards, new land, a new place and a special cape')}${row('intro', 'paw', 'Play the opening adventure', 'Walk, study, build a library, find a secret, dress up')}${row('village', 'home', 'Walk around the village', 'Meet neighbours, wander, go through any door')}${row('cottage', 'chair', "Decorate Pip's cottage", 'Arrange furniture, walls and floors')}${row('green', 'leaf', 'Pick a greenhouse plant', 'A Rose Puff is ready in the second planter')}${row('build', 'hammer', 'Watch a building upgrade', 'Upgrades the Observatory, with sample materials')}${row('sky', 'star', 'Look at the observatory sky', 'Milestones as constellations')}${row('map', 'map', 'Open the world map', 'Pip is on the way to Snowfall Village')}${row('biome', 'gem', 'Explore the Ember Cave', 'An old chest in Autumn Hollow')}${row('bamboo', 'map', 'Explore Bamboo Grove', 'Hidden finds, a viewpoint and a secret path')}${row('dress', 'hat', 'Open the dressing room', 'Every original accessory')}${row('book', 'book', 'Open the collection book', 'Plants, places, treasures and friends')}${row('night', 'moon', 'Switch day and night', 'Lanterns, windows and fireflies')}${row('season', 'sun', 'Next season', 'A new season, its weather and its festival')}
    ${row('stage', 'gem', 'Play new land opening', 'Preview only, nothing is recorded')}${row('reward', 'acorn', 'Play special reward', 'The Starlight Cape reveal')}${row('invite', 'scroll', 'Open sample challenge invite', 'What a friend receives, self-reported')}${row('reset', 'erase', 'Reset showcase profile', 'Back to the starting point')}${row('exit', 'home', 'Exit to my real profile', '')}`, { label: 'Showcase controls' });
  m.el.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-d]'); if (!b) return; const id = b.dataset.d; m.close(); await sleep(420); const s = St.get();
    if (s.timer && !['run', 'invite', 'reward', 'reset', 'exit', 'night', 'season'].includes(id)) return toast('Let the timer finish first');
    if (id === 'run') A['demo-run']();
    else if (s.introDemo && ['cottage', 'green', 'build', 'sky', 'map', 'biome', 'bamboo'].includes(id) && !(swapProfile(), St.resetDemo())) { go('village'); toast('Switched to the developed village. Open Controls again.'); }
    else if (id === 'village') go('village'); else if (id === 'intro') A.introStart();
    else if (id === 'cottage') { go('village'); await Village.goIn('cottage'); setTimeout(() => Village.act('decorate'), 700); } else if (id === 'green') { go('village'); await Village.goIn('greenhouse'); const o = E.objects.find((q) => q.t === 'r_bed' && q.n === 1); if (o) setTimeout(() => Village.object(o), 600); } else if (id === 'sky') { go('village'); await Village.goIn('observatory'); setTimeout(() => Village.act('sky'), 900); } else if (id === 'map') { go('village'); setTimeout(() => Village.act('map'), 350); }
    else if (id === 'build') { go('village'); await sleep(700); if (E.region !== 'home') await Village.leave('home'); const o = s.village.placed.find((p) => p.t === 'observatory'); if (o.lv >= 3) return toast('Already at level 3. Reset the showcase to see it again.'); St.set((x) => { x.village.acorns += 600; x.village.timber += 60; }); const { buildingSheet } = await import('./village.js'); buildingSheet(o); }
    else if (id === 'biome') { go('village'); await Village.travel('autumn', [E.world('autumn', 'autumn').def.gates[0].x * 16 + 8, E.world('autumn', 'autumn').def.gates[0].y * 16 + 26]); } else if (id === 'bamboo') { go('village'); Village.travel('bamboo'); }
    else if (id === 'dress') { go('village'); setTimeout(() => wardrobeSheet('body'), 350); } else if (id === 'book') { go('village'); setTimeout(() => Village.act('book'), 350); }
    else if (id === 'night') { St.set((x) => { x.settings.tod = x.settings.tod === 'night' ? 'day' : 'night'; }); } else if (id === 'season') { const l = ['spring', 'summer', 'autumn', 'winter']; St.set((x) => { const o = x.village.opts; o.season = l[(l.indexOf(o.season) + 1) % 4]; o.weather = { spring: 'petals', summer: 'clear', autumn: 'leaves', winter: 'snow' }[o.season]; }); toast(`Now it is ${s.village.opts.season}`); }
    else if (id === 'stage') { go('focus'); const st = St.stageFor(St.leavesTotal(s)); const to = Math.min(5, st + 1); await FX.stageUnlock({ from: to - 1, to, preview: true }); }
    else if (id === 'reward') await FX.rewardReveal(itemById('cape'), { preview: true });
    else if (id === 'invite') A.sampleInvite();
    else if (id === 'reset') { if (await confirmModal({ title: 'Reset the showcase?', body: 'Restores the sample profile. Your real progress is not affected.', ok: 'Reset' })) { swapProfile(); St.resetDemo(); go('focus'); toast('Showcase reset'); } }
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
  else { const n = h.replace('#/', '').replace('habitat', 'village'); go(VIEWS[n] ? n : 'focus'); }
}
window.addEventListener('hashchange', handleHash);
handleHash();
{ const t = St.get().timer; if (t && T.isDue(t)) completeTimer(t); else if (t?.phase === 'focus') requestWake(); }
// First visit, or first visit since the village arrived: one friendly card, never in the way of a running timer.
function welcome() {
  const s = St.get(), v = s.village; if (St.isDemo() || s.timer || v.seen) return; const old = v.welcome;
  const m = openModal(`<div class="wel"><canvas class="px" id="welP"></canvas></div><h2 class="center">${old ? 'Your forest has become a village!' : 'Welcome to Woodland Kingdom'}</h2><p class="muted center">${old ? `All <b>${old.leaves} Leaves</b>, your sessions and your rewards are exactly as you left them. As a thank-you for the study you have already done, Pip has gathered building materials for you:` : 'Study with Pip, and turn real focus into a little pixel village that is all yours.'}</p>${old ? `<div class="swap"><div>${ico('acorn', 2)}<b>${old.acorns}</b><small>Acorns</small></div><div>${ico('timber', 2)}<b>${old.timber}</b><small>Timber</small></div></div>` : ''}<div class="actions"><button class="btn primary" data-close="tour">Show me around</button><button class="btn ghost" data-close="skip">${old ? 'Explore on my own' : 'Just start studying'}</button></div>`, { label: 'Welcome', onClose: (r) => { St.set((x) => { x.village.seen = true; x.village.welcome = null; x.settings.intro = true; }); if (r === 'tour') setTimeout(() => Tut.start(), 250); else if (old && r === 'skip') go('village'); } });
  import('./pix.js').then((P) => { const c = $('#welP', m.el); if (c) P.livePip(c, { gear: s.equipped, pose: 'wave' }); });
}
if (!arrivedByInvite) setTimeout(welcome, 500);

// ---------- service worker ----------
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').then((reg) => {
    reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) { toast('Update ready. Reload to get it.', 6000); } }); });
  }).catch(() => {});
}
window.__ff = { St, T, FX, go, Focus, A, E, Village, Build, Tut }; // handy for demos and tests
