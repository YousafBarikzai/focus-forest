// Sound, particles and the cinematic overlays. Every overlay is skippable
// and shows its final state at once when reduced motion is on.
import { $, esc } from './util.js';
import * as St from './state.js';
import { STAGES } from './state.js';
import { icon } from './art.js';
import { livePip, chest, pic, fit, ico, thingCanvas } from './pix.js';
import { reduced } from './ui.js';

// ---------- sound (all synthesised, no audio files) ----------
let ac;
export function unlockAudio() { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (_) { /* ignore */ } }
export const context = () => ac;
function tone(f, t0, dur, type = 'sine', gain = 0.12) {
  if (!ac || !St.get().settings.sound) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.05);
}
export const sfx = {
  start: () => { tone(392, 0, 0.35, 'triangle', 0.1); tone(587.3, 0.1, 0.5, 'triangle', 0.09); },
  chime: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.14, 1.1, 'triangle', 0.12)),
  soft: () => { tone(659.25, 0, 0.7, 'sine', 0.1); tone(880, 0.2, 0.9, 'sine', 0.08); },
  pop: () => tone(900, 0, 0.12, 'triangle', 0.09),
  fanfare: () => [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.11, 1.2, 'triangle', 0.1)),
  sparkle: () => [1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.07, 0.4, 'sine', 0.06)),
  tick: () => tone(1200, 0, 0.05, 'square', 0.02),
  tap: () => tone(620, 0, 0.06, 'triangle', 0.05),
  place: () => { tone(220, 0, 0.12, 'triangle', 0.14); tone(440, 0.05, 0.14, 'triangle', 0.08); },
  build: () => { for (let i = 0; i < 6; i++) tone(i % 2 ? 260 : 200, 0.3 + i * 0.42, 0.09, 'square', 0.035); },
  talk: (n = 5) => { for (let i = 0; i < 5; i++) tone(330 + n * 34 + ((i * 97) % 120), i * 0.075, 0.07, 'triangle', 0.05); },
};

// ---------- particles ----------
const LEAF = ['#a7e86f', '#6fbf5a', '#4f9a48', '#d3f08a'];
const GOLD = ['#ffd45c', '#ffe9a0', '#f2b544', '#fff3b8'];
export function confetti(host, { n = 120, origin = [0.5, 0.36], rain = 3000, colors = [...LEAF, ...GOLD], power = 1 } = {}) {
  if (reduced()) return { stop() {} };
  const cv = document.createElement('canvas'); host.prepend(cv); const dpr = Math.min(2, window.devicePixelRatio || 1);
  const r = host.getBoundingClientRect(); const W = r.width, H = r.height; cv.width = W * dpr; cv.height = H * dpr;
  const c = cv.getContext('2d'); let ps = []; let raf, last = performance.now(); const t0 = last; let alive = true;
  const mk = (x, y, burst) => {
    const a = burst ? -Math.PI / 2 + (Math.random() - 0.5) * 2.6 : Math.PI / 2 + (Math.random() - 0.5) * 0.6; const sp = burst ? (260 + Math.random() * 520) * power : 30 + Math.random() * 60;
    const k = Math.random();
    return { x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 9, s: 5 + Math.random() * 8, col: colors[(Math.random() * colors.length) | 0], shape: k < 0.5 ? 'leaf' : k < 0.8 ? 'star' : 'dot', life: 0, max: 2.4 + Math.random() * 1.6 };
  };
  for (let i = 0; i < n; i++) ps.push(mk(W * origin[0], H * origin[1], true));
  const draw = (p) => {
    c.save(); c.translate(p.x, p.y); c.rotate(Math.round(p.rot * 2) * 0.785); c.fillStyle = p.col; c.globalAlpha = Math.max(0, Math.min(1, (p.max - p.life) * 1.6));
    const u = p.shape === 'dot' ? 2.5 : 3; // square pixels, like the rest of the world
    if (p.shape === 'leaf') { c.fillRect(-u, -2 * u, 2 * u, 4 * u); c.fillRect(-2 * u, -u, 4 * u, 2 * u); } else if (p.shape === 'star') { c.fillRect(-u / 2, -2 * u, u, 4 * u); c.fillRect(-2 * u, -u / 2, 4 * u, u); } else c.fillRect(-u, -u, 2 * u, 2 * u);
    c.restore();
  };
  const frame = (now) => {
    if (!alive) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; const el = now - t0;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    if (el < rain && Math.random() < 0.55) ps.push(mk(Math.random() * W, -12, false));
    ps = ps.filter((p) => p.life < p.max && p.y < H + 30);
    for (const p of ps) { p.life += dt; p.vy += 520 * dt; p.vx *= 1 - 1.4 * dt; p.vy *= 1 - 0.5 * dt; p.x += p.vx * dt + Math.sin(p.life * 4 + p.rot) * 0.4; p.y += p.vy * dt; p.rot += p.vr * dt; draw(p); }
    if (el > rain && !ps.length) return stop();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => { alive = false; cancelAnimationFrame(raf); cv.remove(); };
  raf = requestAnimationFrame(frame);
  return { stop };
}

// ---------- overlay plumbing ----------
function mount(cls, html) {
  const el = document.createElement('div'); el.className = `fx ${cls}`; el.innerHTML = html; $('#fx').appendChild(el); document.body.classList.add('fx-open'); return el;
}
function unmount(el) { el.classList.add('out'); setTimeout(() => { el.remove(); if (!$('#fx').children.length) document.body.classList.remove('fx-open'); }, 380); }
// Wires the skip button and returns helpers. `onSkip` must put the overlay into its final state.
function skippable(el, onSkip) {
  const timers = []; let skipped = false;
  const finish = () => { if (skipped) return; skipped = true; timers.forEach(clearTimeout); el.classList.add('skipped'); el.querySelector('.fx-skip')?.remove(); onSkip(); };
  el.querySelector('.fx-skip')?.addEventListener('click', finish);
  el.addEventListener('click', (e) => { if (!e.target.closest('button,a')) finish(); });
  if (reduced()) setTimeout(finish, 0);
  return { at: (ms, fn) => { timers.push(setTimeout(() => { if (!skipped) fn(); }, ms)); }, finish, get skipped() { return skipped; }, timers };
}
const closer = (el, S, stop, resolve) => el.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; S.timers.forEach(clearTimeout); stop?.(); unmount(el); resolve(b.dataset.a); });
const leafSVG = '<svg viewBox="0 0 11 11" shape-rendering="crispEdges"><path d="M2 9V5h1V3h2V2h4v4H8v2H6v1z" fill="#88c163"/><path d="M1 9h2V8h1V7h1V6h1V5h1V4h1v1H7v1H6v1H5v1H4v1H3v1H1z" fill="#3a7d4f"/></svg>';

// ---------- session complete ----------
// r: { minutes, leaves, subject, gear, early, sim, practice, before, after, cur, next, msg, loot, quests, disc, streak, today, goal, longBreakDue, breakMin, nudge }
export function sessionComplete(r) {
  return new Promise((resolve) => {
    const title = r.practice ? 'That is how it works!' : r.early ? 'Nicely done' : ['Beautifully focused!', 'You did it!', 'Session complete!', 'What a focus!'][r.after % 4];
    const next = r.next; const p = (v) => (next ? Math.min(100, Math.round(((v - r.cur.at) / (next.at - r.cur.at)) * 100)) : 100);
    const extra = [...(r.quests || []).map((q) => `<span class="fx-fact">${ico('scroll')} ${esc(q.t)} complete</span>`), r.disc ? `<span class="fx-fact">${fit(thingCanvas(r.disc.kind, r.disc.id), 20, 20)} Found: ${esc(r.disc.name)}</span>` : ''].join('');
    const el = mount('session', `<div class="fx-rays"></div><button class="fx-skip">Skip</button>
      <div class="fx-card">
        <div class="fx-badge">${r.practice ? 'Practice' : r.early ? 'Session saved' : 'Session complete'}</div>
        <canvas class="px fx-pip" id="fxPip"></canvas>
        <h2 class="fx-title">${esc(title)}</h2>
        <div class="fx-sub">${r.practice ? 'Practice is not recorded in your stats' : `${r.minutes} min · ${esc(r.subject)}${r.sim ? ' · showcase' : ''}`}</div>
        ${r.practice ? '<div class="fx-sub">In a real session, every focused minute earns 1 Leaf and 2 Acorns.</div>' : `<div class="fx-leaves" id="fxLeaves">${ico('leaf', 2)}<span>+<b id="fxCount">0</b></span><span class="un">Leaves</span></div>
        <div class="fx-loot"><span>${ico('acorn', 2)} +${r.loot?.acorns || 0}</span><span>${ico('timber', 2)} +${r.loot?.timber || 0}</span></div>
        <div class="fx-prog"><div class="bar"><i id="fxBar" style="--p:${p(r.before)}%"></i></div><small>${esc(r.msg)}</small></div>
        <div class="fx-facts"><span class="fx-fact">${icon('flame', 16)} ${r.streak} day${r.streak === 1 ? '' : 's'} in a row</span><span class="fx-fact">${icon('target', 16)} ${r.today}/${r.goal} min today</span>${extra}</div>`}
        ${r.nudge ? `<div class="fx-sub late">${esc(r.nudge)}</div>` : ''}
        <div class="fx-actions">${r.practice ? '<button class="btn primary" data-a="done">Back to the village</button>' : r.early ? '<button class="btn primary" data-a="done">Continue</button>' : `<button class="btn primary" data-a="break">${icon('cup', 20)} ${r.longBreakDue ? 'Long break' : 'Break'} · ${r.breakMin} min</button><button class="btn ghost" data-a="done">Not now</button>`}</div>
      </div>`);
    livePip($('#fxPip', el), { gear: r.gear, pose: r.early ? 'wave' : 'celebrate', still: reduced() });
    const count = $('#fxCount', el), bar = $('#fxBar', el); let cf;
    const setFinal = () => { if (count) { count.textContent = r.leaves; bar.style.setProperty('--p', p(r.after) + '%'); } el.querySelectorAll('.flyleaf').forEach((x) => x.remove()); };
    const S = skippable(el, () => { setFinal(); cf?.stop(); if (!r.early) cf = confetti(el, { n: 60, rain: 1200 }); });
    if (!S.skipped) {
      S.at(250, () => { cf = confetti(el, { n: r.early ? 40 : 130, rain: 3000 }); if (!r.early) sfx.chime(); else sfx.soft(); });
      if (count) S.at(1000, () => {
        const er = el.getBoundingClientRect(), pr = $('.fx-pip', el).getBoundingClientRect(), tr = $('#fxLeaves img', el).getBoundingClientRect();
        const sx = pr.left + pr.width / 2 - er.left, sy = pr.top + pr.height * 0.3 - er.top, tx = tr.left + tr.width / 2 - er.left, ty = tr.top + tr.height / 2 - er.top;
        const k = Math.max(1, Math.min(16, r.leaves)); let got = 0;
        for (let i = 0; i < k; i++) {
          const lf = document.createElement('span'); lf.className = 'flyleaf'; lf.innerHTML = leafSVG; lf.style.margin = '-11px 0 0 -11px'; el.appendChild(lf);
          const mx = sx + (tx - sx) * 0.3 + (Math.random() - 0.5) * 200, my = sy - 80 - Math.random() * 80;
          const a = lf.animate([{ transform: `translate(${sx}px,${sy}px) scale(.3)`, opacity: 0 }, { transform: `translate(${mx}px,${my}px) scale(1.1) rotate(90deg)`, opacity: 1, offset: 0.45 }, { transform: `translate(${tx}px,${ty}px) scale(.55) rotate(180deg)`, opacity: 0.9 }], { duration: 950, delay: i * 60, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
          a.onfinish = () => { lf.remove(); if (S.skipped) return; got++; count.textContent = got === k ? r.leaves : Math.round((r.leaves * got) / k); const L = $('#fxLeaves', el); L.classList.remove('pulse'); void L.offsetWidth; L.classList.add('pulse'); sfx.pop(); };
        }
      });
      if (bar) S.at(2600, () => bar.style.setProperty('--p', p(r.after) + '%'));
    }
    closer(el, S, () => cf?.stop(), resolve);
  });
}

// ---------- new land: the real village is shown while the mist lifts ----------
export const world = { show: null }; // set by the app: show(host, from) returns { open(to), done() }
export function stageUnlock({ from, to, preview = false }) {
  return new Promise((resolve) => {
    const st = STAGES[to];
    const el = mount('stage', `<div class="fx-rays"></div><button class="fx-skip">Skip</button>
      <div class="fx-card">
        <div class="fx-badge">${preview ? 'Showcase · new land' : 'New land opens'}</div>
        <div class="fx-scene"></div>
        <div class="fx-stage-n">Stage ${to + 1} of ${STAGES.length}</div>
        <h2 class="fx-title">${esc(st.name)}</h2>
        <div class="fx-sub">${esc(st.blurb)}</div>
        <div class="fx-actions"><button class="btn primary" data-a="village">Explore it</button><button class="btn ghost" data-a="done">Continue</button></div>
      </div>`);
    const w = world.show?.($('.fx-scene', el), from, to); let cf, opened = false; const open = (now) => { if (opened) return; opened = true; w?.open(to, now); };
    const S = skippable(el, () => { open(true); cf?.stop(); });
    if (!S.skipped) { S.at(1100, () => { open(); sfx.fanfare(); cf = confetti(el, { n: 120, origin: [0.5, 0.4], rain: 2400 }); }); S.at(1700, () => sfx.sparkle()); }
    closer(el, S, () => { cf?.stop(); w?.done(); }, resolve);
  });
}

// ---------- reward chest ----------
export function rewardReveal(item, { preview = false, quick = false } = {}) {
  return new Promise((resolve) => {
    const gear = item.kind === 'gear' || item.slot; const badge = preview ? 'Showcase · special reward' : item.special ? 'Special reward' : gear ? 'New accessory' : 'New decoration';
    const el = mount(`reward ${quick ? 'quick' : ''}`, `<div class="fx-rays"></div><button class="fx-skip">Skip</button>
      <div class="fx-card">
        <div class="fx-badge gold">${badge}</div>
        <div class="chest"><span class="shut">${pic(chest(false), 4)}</span><span class="open">${pic(chest(true), 4)}</span></div>
        <div class="reveal">${gear ? '<canvas class="px" id="rvC"></canvas>' : fit(thingCanvas('decor', item.id), 150, 140)}</div>
        <h2 class="fx-title">${esc(item.name)}</h2>
        <div class="fx-sub">${esc(item.desc || '')}${item.how ? `<br><b class="gold">${esc(item.how)}</b>` : ''}</div>
        <div class="fx-actions"><button class="btn primary" data-a="${gear ? 'wardrobe' : 'build'}">${gear ? 'Open wardrobe' : 'Place it'}</button><button class="btn ghost" data-a="done">Continue</button></div>
      </div>`);
    if (gear) livePip($('#rvC', el), { gear: { [item.slot]: item.id }, turn: true, still: reduced() }).t0 -= item.slot === 'back' ? 3000 : 0;
    let cf; const S = skippable(el, () => { cf?.stop(); });
    if (!S.skipped) { S.at(1150, () => { sfx.fanfare(); cf = confetti(el, { n: 110, origin: [0.5, 0.4], rain: 2000, colors: [...GOLD, '#fff', '#c9a2ff'] }); }); S.at(1900, () => sfx.sparkle()); }
    closer(el, S, () => cf?.stop(), resolve);
  });
}

// ---------- a discovery: friend, plant, animal, place or treasure ----------
export function discover({ badge, img, live, title, sub, note, act }) {
  return new Promise((resolve) => {
    const el = mount('disc', `<div class="fx-rays"></div><button class="fx-skip">Skip</button><div class="fx-card"><div class="fx-badge">${esc(badge)}</div><div class="medal">${live ? '<canvas class="px" id="dcC"></canvas>' : img}</div><h2 class="fx-title">${esc(title)}</h2><div class="fx-sub">${esc(sub || '')}</div>${note ? `<div class="fx-sub"><b class="gold">${esc(note)}</b></div>` : ''}<div class="fx-actions">${act ? `<button class="btn primary" data-a="${act[0]}">${esc(act[1])}</button><button class="btn ghost" data-a="done">Later</button>` : '<button class="btn primary" data-a="done">Lovely!</button>'}</div></div>`);
    if (live) live($('#dcC', el)); let cf; const S = skippable(el, () => { cf?.stop(); }); if (!S.skipped) S.at(350, () => { sfx.sparkle(); sfx.chime(); cf = confetti(el, { n: 60, origin: [0.5, 0.4], rain: 700, colors: GOLD }); }); closer(el, S, () => cf?.stop(), resolve);
  });
}
// ---------- everything else that is new, in one calm list ----------
export function summary(items) {
  return new Promise((resolve) => {
    const el = mount('disc list', `<div class="fx-card"><div class="fx-badge gold">Also new</div><div class="newgrid">${items.slice(0, 9).map((i) => `<div>${fit(thingCanvas(i.kind, i.id, i.slot), 76, 70)}<b>${esc(i.name)}</b></div>`).join('')}</div>${items.length > 9 ? `<div class="fx-sub">and ${items.length - 9} more in your collection book</div>` : ''}<div class="fx-actions"><button class="btn primary" data-a="done">Wonderful</button></div></div>`); sfx.chime(); const S = skippable(el, () => {}); closer(el, S, null, resolve);
  });
}
