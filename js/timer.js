// Timestamp-based timer: the end time is stored, so it stays accurate when the app is
// minimised, the phone locks, or the page is reloaded.
import * as St from './state.js';

export const DEMO_MS = 5000;   // the Showcase timer really lasts five seconds...
export const DEMO_SIM = 30;    // ...and counts as a 30-minute session

export function start({ phase, minutes, subject, demo = false, practice = false }) {
  const now = Date.now(); const ms = demo ? DEMO_MS : minutes * 60000;
  St.set((s) => { s.timer = { phase, subject, startAt: now, endAt: now + ms, plannedMs: ms, planned: demo && phase === 'focus' ? DEMO_SIM : minutes, sim: demo ? 1 : 0, ...(practice ? { practice: 1 } : {}), pausedAt: null, pausedMs: 0 }; });
}
export const current = () => St.get().timer;
export function remaining(t = current()) { if (!t) return 0; return Math.max(0, t.endAt - (t.pausedAt ?? Date.now())); }
export function fraction(t = current()) { if (!t) return 0; return Math.min(1, Math.max(0, 1 - remaining(t) / t.plannedMs)); }
export function elapsedMs(t) { const ref = t.pausedAt ?? Math.min(Date.now(), t.endAt); return Math.max(0, ref - t.startAt - t.pausedMs); }
export function focusedMinutes(t) { const f = Math.min(1, elapsedMs(t) / t.plannedMs); return t.sim ? Math.floor(t.planned * f) : Math.floor(elapsedMs(t) / 60000); }
export function pause() { St.set((s) => { const t = s.timer; if (t && !t.pausedAt && t.phase === 'focus') t.pausedAt = Date.now(); }); }
export function resume() { St.set((s) => { const t = s.timer; if (t?.pausedAt) { const d = Date.now() - t.pausedAt; t.endAt += d; t.pausedMs += d; t.pausedAt = null; } }); }
export function clear() { St.set((s) => { s.timer = null; }); }
export const isDue = (t = current()) => !!t && !t.pausedAt && Date.now() >= t.endAt;
