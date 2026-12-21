// Sound, particles and the three cinematic overlays. Every overlay is skippable
// and shows its final state at once when reduced motion is on.
import { $, esc, sleep } from './util.js';
import * as St from './state.js';
import { STAGES, itemById } from './state.js';
import { pipSVG, sceneSVG, applyScene, setPipState, icon, decorIcon, gearIcon, todNow } from './art.js';
import { reduced } from './ui.js';

// ---------- sound (all synthesised, no audio files) ----------
let ac;
export function unlockAudio() { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (_) { /* ignore */ } }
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
  tick: () => tone(1200, 0, 0.05, 'square', 0.025),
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
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col; c.globalAlpha = Math.max(0, Math.min(1, (p.max - p.life) * 1.6));
    c.beginPath();
    if (p.shape === 'leaf') { c.moveTo(0, -p.s); c.quadraticCurveTo(p.s * 0.85, 0, 0, p.s); c.quadraticCurveTo(-p.s * 0.85, 0, 0, -p.s); }
    else if (p.shape === 'star') { const s = p.s * 0.9; c.moveTo(0, -s); c.lineTo(s * 0.26, -s * 0.26); c.lineTo(s, 0); c.lineTo(s * 0.26, s * 0.26); c.lineTo(0, s); c.lineTo(-s * 0.26, s * 0.26); c.lineTo(-s, 0); c.lineTo(-s * 0.26, -s * 0.26); }
    else c.arc(0, 0, p.s * 0.4, 0, 7);
    c.fill(); c.restore();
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
function unmount(el) { el.classList.add('out'); setTimeout(() => el.remove(), 380); }
// Wires the skip button and returns helpers. `onSkip` must put the overlay into its final state.
function skippable(el, onSkip) {
  const timers = []; let skipped = false;
  const finish = () => { if (skipped) return; skipped = true; timers.forEach(clearTimeout); el.classList.add('skipped'); el.querySelector('.fx-skip')?.remove(); onSkip(); };
  el.querySelector('.fx-skip')?.addEventListener('click', finish);
  el.addEventListener('click', (e) => { if (!e.target.closest('button,a')) finish(); });
  if (reduced()) setTimeout(finish, 0);
  return { at: (ms, fn) => { timers.push(setTimeout(() => { if (!skipped) fn(); }, ms)); }, finish, get skipped() { return skipped; }, timers };
}
const pipHTML = (gear, state) => `<div class="fx-pip"><svg viewBox="-110 -200 222 214">${pipSVG(gear, state)}</svg></div>`;
const leafSVG = '<svg viewBox="0 0 24 24"><path d="M5 19C5 10.500 10 5 20 4c0 10-5 15-15 15z"/></svg>';

// ---------- session complete ----------
// r: { minutes, leaves, subject, gear, early, sim, before, after, stage:{name,next,nextName,from,to}, streak, today, goal, longBreakDue, breakMin, tip, overToday }
export function sessionComplete(r) {
  return new Promise((resolve) => {
    const title = r.early ? 'Nicely done' : ['Beautifully focused!', 'You did it!', 'Session complete!', 'What a streak of focus!'][r.after % 4];
    const next = r.next; const pct0 = next ? Math.round(((r.before - r.cur.at) / (next.at - r.cur.at)) * 100) : 100; const pct1 = next ? Math.round(((r.after - r.cur.at) / (next.at - r.cur.at)) * 100) : 100;
    const el = mount('session', `<div class="fx-rays"></div><button class="fx-skip">Skip</button>
      <div class="fx-card">
        <div class="fx-badge">${r.early ? 'Session saved' : 'Session complete'}</div>
        ${pipHTML(r.gear, r.early ? 'idle' : 'celebrate')}
        <h2 class="fx-title">${esc(title)}</h2>
        <div class="fx-sub">${r.minutes} min · ${esc(r.subject)}${r.sim ? ' · showcase' : ''}</div>
        <div class="fx-leaves" id="fxLeaves">${icon('leaf', 38)}<span>+<b id="fxCount">0</b></span><span style="font-size:20px">Leaves</span></div>
        <div class="fx-prog"><div class="bar"><i id="fxBar" style="--p:${Math.min(100, pct0)}%"></i></div><small>${esc(r.msg)}</small></div>
        <div class="fx-facts">
          <span class="fx-fact">${icon('flame', 16)} ${r.streak} day${r.streak === 1 ? '' : 's'} in a row</span>
          <span class="fx-fact">${icon('target', 16)} ${r.today}/${r.goal} min today</span>
        </div>
        ${r.nudge ? `<div class="fx-sub" style="margin-top:6px;animation-delay:3s">${esc(r.nudge)}</div>` : ''}
        <div class="fx-actions">${r.early ? '<button class="btn primary" data-a="done">Continue</button>' : `<button class="btn primary" data-a="break">${icon('cup', 20)} ${r.longBreakDue ? 'Long break' : 'Break'} · ${r.breakMin} min</button><button class="btn ghost" data-a="done">Not now</button>`}</div>
      </div>`);
    const count = $('#fxCount', el), bar = $('#fxBar', el); let cf;
    const setFinal = () => { count.textContent = r.leaves; bar.style.setProperty('--p', Math.min(100, pct1) + '%'); el.querySelectorAll('.flyleaf').forEach((x) => x.remove()); };
    const S = skippable(el, () => { setFinal(); cf?.stop(); if (!r.early) cf = confetti(el, { n: 60, rain: 1200 }); });
    if (!S.skipped) {
      S.at(250, () => { cf = confetti(el, { n: r.early ? 40 : 150, rain: 3200 }); if (!r.early) sfx.chime(); else sfx.soft(); });
      S.at(1000, () => {
        const er = el.getBoundingClientRect(), pr = $('.fx-pip', el).getBoundingClientRect(), tr = $('#fxLeaves .ic', el).getBoundingClientRect();
        const sx = pr.left + pr.width / 2 - er.left, sy = pr.top + pr.height * 0.3 - er.top, tx = tr.left + tr.width / 2 - er.left, ty = tr.top + tr.height / 2 - er.top;
        const k = Math.max(1, Math.min(18, r.leaves)); let got = 0;
        for (let i = 0; i < k; i++) {
          const lf = document.createElement('span'); lf.className = 'flyleaf'; lf.innerHTML = leafSVG; lf.style.margin = '-11px 0 0 -11px'; el.appendChild(lf);
          const mx = sx + (tx - sx) * 0.3 + (Math.random() - 0.5) * 200, my = sy - 80 - Math.random() * 80;
          const a = lf.animate([{ transform: `translate(${sx}px,${sy}px) scale(.3) rotate(0)`, opacity: 0 }, { transform: `translate(${mx}px,${my}px) scale(1.1) rotate(160deg)`, opacity: 1, offset: 0.45 }, { transform: `translate(${tx}px,${ty}px) scale(.55) rotate(330deg)`, opacity: 0.9 }], { duration: 950, delay: i * 60, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
          a.onfinish = () => { lf.remove(); if (S.skipped) return; got++; count.textContent = got === k ? r.leaves : Math.round((r.leaves * got) / k); $('#fxLeaves', el).classList.remove('pulse'); void $('#fxLeaves', el).offsetWidth; $('#fxLeaves', el).classList.add('pulse'); sfx.pop(); };
        }
      });
      S.at(2600, () => bar.style.setProperty('--p', Math.min(100, pct1) + '%'));
    }
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; S.timers.forEach(clearTimeout); cf?.stop(); unmount(el); resolve(b.dataset.a); });
  });
}

// ---------- stage unlock ----------
export function stageUnlock({ from, to, props, preview = false }) {
  return new Promise((resolve) => {
    const st = STAGES[to];
    const el = mount('stage', `<div class="fx-rays"></div><button class="fx-skip">Skip</button>
      <div class="fx-card">
        <div class="fx-badge">${preview ? 'Showcase · stage unlock' : 'Habitat stage unlocked'}</div>
        <div class="fx-scene" style="margin-top:6px">${sceneSVG({ ...props, stage: from, pip: 'idle', id: 'u' })}<div class="flash"></div></div>
        <div class="fx-stage-n">Stage ${to + 1} of ${STAGES.length}</div>
        <h2 class="fx-title">${esc(st.name)}</h2>
        <div class="fx-sub">${esc(st.blurb)}</div>
        <div class="fx-actions"><button class="btn primary" data-a="habitat">Explore habitat</button><button class="btn ghost" data-a="done">Continue</button></div>
      </div>`);
    const svg = $('svg.scene', el); const flash = $('.flash', el); let cf;
    const grow = () => { applyScene(svg, { stage: to, decor: props.decor, gear: props.gear, state: 'celebrate' }); };
    const S = skippable(el, () => { grow(); cf?.stop(); });
    if (!S.skipped) {
      S.at(1050, () => { grow(); flash.classList.add('go'); sfx.fanfare(); cf = confetti(el, { n: 150, origin: [0.5, 0.42], rain: 2600 }); });
      S.at(1500, () => sfx.sparkle());
    }
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; S.timers.forEach(clearTimeout); cf?.stop(); unmount(el); resolve(b.dataset.a); });
  });
}

// ---------- special reward ----------
const GIFT = `<svg viewBox="0 0 200 190"><defs><linearGradient id="gbx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fa56a"/><stop offset="1" stop-color="#245a3c"/></linearGradient><radialGradient id="gbm"><stop offset="0" stop-color="#fff6c0"/><stop offset=".5" stop-color="#ffd45c" stop-opacity=".6"/><stop offset="1" stop-color="#ffd45c" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="100" cy="176" rx="66" ry="10" fill="#000" opacity=".3"/>
  <g class="beam"><circle cx="100" cy="82" r="82" fill="url(#gbm)"/><path d="M100,82 L40,-40 L70,-48Z M100,82 L130,-48 L160,-40Z M100,82 L-10,40 L-8,70Z M100,82 L210,40 L208,70Z" fill="#fff6c0" opacity=".55"/></g>
  <rect x="38" y="84" width="124" height="86" rx="10" fill="url(#gbx)"/><rect x="88" y="84" width="24" height="86" fill="url(#gGold)"/><rect x="38" y="84" width="124" height="12" fill="#000" opacity=".15"/>
  <g class="lid"><rect x="30" y="58" width="140" height="30" rx="9" fill="#2f7a4b"/><rect x="88" y="58" width="24" height="30" fill="url(#gGold)"/>
  <path d="M100,58 C74,30 52,40 66,56 C74,64 92,62 100,58Z" fill="url(#gGold)" stroke="#a8691a" stroke-width="1.500"/><path d="M100,58 C126,30 148,40 134,56 C126,64 108,62 100,58Z" fill="url(#gGold)" stroke="#a8691a" stroke-width="1.500"/><circle cx="100" cy="58" r="8" fill="#f2b544" stroke="#a8691a" stroke-width="1.500"/></g></svg>`;
export function rewardReveal(item, { gear, preview = false } = {}) {
  return new Promise((resolve) => {
    const special = !!item.special;
    const badge = preview ? 'Showcase · special reward' : special ? 'Special reward' : item.kind === 'gear' ? 'New accessory' : 'New decoration';
    const art = item.kind === 'gear' ? gearIcon(item.id, 138) : decorIcon(item.id, 112);
    const el = mount('reward', `<div class="fx-rays"></div><button class="fx-skip">Skip</button>
      <div class="fx-card">
        <div class="fx-badge gold">${badge}</div>
        <div class="gift">${GIFT}</div>
        <div class="reveal ${item.kind === 'decor' ? 'deco' : ''}">${art}</div>
        <h2 class="fx-title">${esc(item.name)}</h2>
        <div class="fx-sub">${esc(item.desc || '')}${item.how ? `<br><b style="color:#ffe9a0">${esc(item.how)}</b>` : ''}</div>
        <div class="fx-actions"><button class="btn primary" data-a="habitat">${item.kind === 'gear' ? 'See Pip wearing it' : 'See it in my habitat'}</button><button class="btn ghost" data-a="done">Continue</button></div>
      </div>`);
    let cf; const S = skippable(el, () => { cf?.stop(); });
    if (!S.skipped) {
      S.at(1150, () => { sfx.fanfare(); cf = confetti(el, { n: 130, origin: [0.5, 0.4], rain: 2400, colors: [...GOLD, '#fff', '#c9a2ff'] }); });
      S.at(2000, () => sfx.sparkle());
    }
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; S.timers.forEach(clearTimeout); cf?.stop(); unmount(el); resolve(b.dataset.a); });
  });
}

export function cheer(svgRoot, ms = 2600) { setPipState(svgRoot, 'celebrate'); return sleep(ms); }
