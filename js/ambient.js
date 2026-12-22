// Woodland ambience, synthesised live: no audio files, so it works offline and costs nothing to download.
import * as St from './state.js';
import { context } from './fx.js';
import { E, Village, tod, weatherNow } from './village.js';

let N = null, timer = null, level = {};
function noiseBuf(ac, brown) { const n = ac.sampleRate * 3, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l = brown ? (l + 0.02 * w) / 1.02 : w; d[i] = brown ? l * 3.2 : w * 0.5; } for (let i = 0; i < 2000; i++) { const k = i / 2000; d[i] = d[i] * k + d[n - 2000 + i] * (1 - k); } return b; }
export function wake() { // must follow a tap: browsers do not allow sound before one
  const ac = context(); if (!ac || N) return update(); const master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination); N = { ac, master, g: {} };
  const bed = (k, brown, type, f, q, lfo) => { const s = ac.createBufferSource(); s.buffer = noiseBuf(ac, brown); s.loop = true; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(master); if (lfo) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = lfo[0]; a.gain.value = lfo[1]; o.connect(a).connect(fl.frequency); o.start(); } s.start(); N.g[k] = g; };
  bed('water', false, 'bandpass', 900, 0.7, [0.35, 260]); bed('wind', true, 'lowpass', 420, 0.8, [0.07, 200]); bed('rain', false, 'highpass', 2400, 0.4); update();
}
function chirp(gain) { const { ac, master } = N; const base = 2100 + Math.random() * 1700, n = 2 + ((Math.random() * 4) | 0); let t = ac.currentTime + 0.05; const pan = ac.createStereoPanner ? ac.createStereoPanner() : null; if (pan) { pan.pan.value = Math.random() * 1.6 - 0.8; pan.connect(master); } for (let i = 0; i < n; i++) { const o = ac.createOscillator(), g = ac.createGain(), up = Math.random() > 0.4; o.type = 'sine'; o.frequency.setValueAtTime(base * (up ? 0.9 : 1.12), t); o.frequency.exponentialRampToValueAtTime(base * (up ? 1.18 : 0.92), t + 0.09); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain * 0.05, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); o.connect(g).connect(pan || master); o.start(t); o.stop(t + 0.14); t += 0.12 + Math.random() * 0.08; } }
function cricket(gain) { const { ac, master } = N; let t = ac.currentTime + 0.05; const f = 4100 + Math.random() * 500; for (let i = 0; i < 4; i++) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain * 0.018, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); o.connect(g).connect(master); o.start(t); o.stop(t + 0.06); t += 0.065; } }
export function update() {
  if (!N) return; const s = St.get(), o = s.village.opts, t = s.timer, focus = t && t.phase === 'focus' && !t.pausedAt; const on = s.settings.sound && o.ambience && !document.hidden && (focus ? o.focusAmbience : Village.active); const T = N.ac.currentTime; N.master.gain.cancelScheduledValues(T); N.master.gain.setTargetAtTime(on ? (focus ? 0.6 : 1) : 0, T, 0.5);
  const w = weatherNow(), home = E.region === 'home', night = tod() === 'night' || E.region === 'star', cave = E.region === 'crystal'; const v = o.vol; const set = (k, x) => N.g[k].gain.setTargetAtTime(x, T, 0.6);
  let near = 0.35; if (E.w && home) { const d = E.w.wd(E.pip.x, E.pip.y); near = Math.max(0.12, Math.min(1, 1 - d / 190)); } set('water', v.water * 0.075 * near * (E.region === 'snow' ? 0 : 1)); set('wind', v.wind * (E.region === 'snow' ? 0.5 : cave ? 0.12 : 0.26)); set('rain', home && w === 'rain' ? v.rain * 0.075 : 0);
  level = { birds: cave || night || (home && w === 'rain') ? 0 : v.birds * (E.region === 'snow' ? 0.4 : 1), night: night && !cave && s.village.opts.season !== 'winter' ? v.night : 0, on };
  if (on && !timer) timer = setInterval(() => { if (!level.on) { clearInterval(timer); timer = null; return; } if (level.birds && Math.random() < 0.34) chirp(level.birds); if (level.night && Math.random() < 0.7) cricket(level.night); }, 900);
}
document.addEventListener('visibilitychange', update);
