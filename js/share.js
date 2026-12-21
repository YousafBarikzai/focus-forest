// Challenge links and result cards. Everything travels inside the URL; there is no server,
// so every result is self-reported and cannot be verified.
import { b64e, b64d, clamp } from './util.js';
import { standaloneScene } from './art.js';
import { STAGES } from './state.js';

const clean = (x, n) => String(x ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
const num = (x, a, b, d) => (Number.isFinite(+x) ? clamp(Math.round(+x), a, b) : d);

export function pack(c, r) {
  const o = { v: 1, t: c.title, g: c.goal, d: c.days, n: c.owner };
  if (r) o.r = { m: r.min, s: r.sessions, l: r.leaves, st: r.stage, at: r.at };
  return b64e(o);
}
// Links come from other people, so every field is validated and clamped before use.
export function unpack(code) {
  const o = b64d(code);
  if (!o || o.v !== 1) throw new Error('Unsupported invite');
  return {
    title: clean(o.t, 40) || 'Study challenge', goal: num(o.g, 10, 6000, 120), days: num(o.d, 1, 60, 7), owner: clean(o.n, 20) || 'A friend',
    result: o.r ? { min: num(o.r.m, 0, 100000, 0), sessions: num(o.r.s, 0, 5000, 0), leaves: num(o.r.l, 0, 100000, 0), stage: num(o.r.st, 0, 5, 0), at: num(o.r.at, 0, 4e12, 0) } : null,
  };
}
export const linkFor = (code) => `${location.origin}${location.pathname}#/join/${code}`;

export async function shareLink({ title, text, url }) {
  if (navigator.share) { try { await navigator.share({ title, text, url }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return 'cancel'; } }
  try { await navigator.clipboard.writeText(url); return 'copied'; } catch (_) { return 'failed'; }
}

const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function fit(c, text, maxW, start, min, weight = 800, face = 'Georgia, "Iowan Old Style", serif') {
  let size = start; c.font = `${weight} ${size}px ${face}`;
  while (c.measureText(text).width > maxW && size > min) { size -= 2; c.font = `${weight} ${size}px ${face}`; }
  if (c.measureText(text).width > maxW) { while (text.length > 3 && c.measureText(text + '…').width > maxW) text = text.slice(0, -1); text += '…'; }
  return text;
}

// A 1080x1350 shareable result card rendered on a canvas.
export async function makeCard({ title, owner, min, goal, days, leaves, stage, scene }) {
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#fff7e3'); bg.addColorStop(1, '#f1e4c6'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  const svg = standaloneScene(scene).replace('<svg class="scene"', '<svg width="1000" height="900"');
  const img = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
  c.save(); c.shadowColor = 'rgba(29,70,50,.35)'; c.shadowBlur = 40; c.shadowOffsetY = 14; rr(c, 40, 40, 1000, 900, 44); c.fillStyle = '#fff'; c.fill(); c.restore();
  c.save(); rr(c, 40, 40, 1000, 900, 44); c.clip(); c.drawImage(img, 40, 40, 1000, 900); c.restore();
  c.lineWidth = 6; c.strokeStyle = '#fff'; rr(c, 40, 40, 1000, 900, 44); c.stroke();
  // brand pill
  c.fillStyle = 'rgba(255,250,240,.9)'; rr(c, 72, 72, 292, 64, 32); c.fill(); c.fillStyle = '#1d4632'; c.font = '800 30px Georgia, serif'; c.textBaseline = 'middle'; c.fillText('🍃 Focus Forest', 98, 105);
  c.textBaseline = 'alphabetic';
  c.fillStyle = '#1d4632'; c.textAlign = 'left'; const t = fit(c, title, 960, 62, 38); c.fillText(t, 60, 1018);
  c.fillStyle = '#5b6b5e'; c.font = '700 32px system-ui, sans-serif'; c.fillText(`${owner} · ${days}-day challenge`, 60, 1064);
  c.fillStyle = '#fff0d1'; rr(c, 60, 1088, 470, 46, 23); c.fill(); c.fillStyle = '#8a5a07'; c.font = '800 22px system-ui, sans-serif'; c.fillText('SELF-REPORTED · NOT VERIFIED', 84, 1119);
  const pct = clamp(min / goal, 0, 1);
  c.fillStyle = '#efe2c2'; rr(c, 60, 1160, 960, 36, 18); c.fill();
  if (pct > 0) { const g = c.createLinearGradient(60, 0, 1020, 0); g.addColorStop(0, '#8fcf5c'); g.addColorStop(1, '#f2b544'); c.fillStyle = g; rr(c, 60, 1160, Math.max(36, 960 * pct), 36, 18); c.fill(); }
  c.fillStyle = '#1d4632'; c.font = '800 78px Georgia, serif'; c.fillText(`${min} / ${goal} min`, 60, 1268);
  c.textAlign = 'right'; c.fillStyle = pct >= 1 ? '#2d8a4a' : '#a8691a'; c.fillText(`${Math.round(pct * 100)}%`, 1020, 1268);
  c.textAlign = 'left'; c.fillStyle = '#5b6b5e'; c.font = '700 28px system-ui, sans-serif'; c.fillText(`${STAGES[stage].name} · ${leaves} Leaves grown`, 60, 1318);
  return new Promise((res) => cv.toBlob(res, 'image/png'));
}
export function downloadBlob(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
