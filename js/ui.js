// Modals, toasts and small UI helpers shared across screens.
import { $, esc } from './util.js';
import * as St from './state.js';

export function reduced() {
  const m = St.get().settings.motion;
  return m === 'reduce' || (m === 'auto' && matchMedia('(prefers-reduced-motion: reduce)').matches);
}
export function applyMotion() { document.documentElement.dataset.motion = reduced() ? 'reduce' : 'full'; }

let toastT;
export function toast(msg, ms = 2400) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms);
}

const stack = [];
export function openModal(html, { onClose, label = 'Dialog' } = {}) {
  const root = $('#sheet-root');
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  const el = document.createElement('div'); el.className = 'modal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', label);
  el.innerHTML = html; root.append(bg, el);
  const prev = document.activeElement;
  requestAnimationFrame(() => { bg.classList.add('in'); el.classList.add('in'); });
  let closed = false;
  const api = {
    el,
    close(result) {
      if (closed) return; closed = true;
      bg.classList.remove('in'); el.classList.remove('in');
      setTimeout(() => { bg.remove(); el.remove(); }, 380);
      const i = stack.indexOf(api); if (i >= 0) stack.splice(i, 1);
      try { prev?.focus?.(); } catch (_) { /* ignore */ }
      onClose?.(result);
    },
  };
  bg.addEventListener('click', () => api.close());
  el.addEventListener('click', (e) => { const c = e.target.closest('[data-close]'); if (c) api.close(c.dataset.close); });
  stack.push(api);
  setTimeout(() => el.querySelector('input,button,[tabindex]')?.focus?.({ preventScroll: true }), 420);
  return api;
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && stack.length) stack[stack.length - 1].close(); });

export function confirmModal({ title, body = '', ok = 'OK', cancel = 'Cancel', danger = false }) {
  return new Promise((res) => {
    const m = openModal(`<h2>${esc(title)}</h2><p class="muted">${body}</p><div class="actions"><button class="btn ghost" data-close="no">${esc(cancel)}</button><button class="btn ${danger ? 'ghost danger' : 'green'}" data-close="yes">${esc(ok)}</button></div>`, { onClose: (r) => res(r === 'yes'), label: title });
    return m;
  });
}
export function promptModal({ title, label, value = '', max = 24, ok = 'Save', placeholder = '' }) {
  return new Promise((res) => {
    const m = openModal(`<h2>${esc(title)}</h2><label class="field"><span>${esc(label)}</span><input type="text" id="pmInput" maxlength="${max}" value="${esc(value)}" placeholder="${esc(placeholder)}" autocomplete="off"></label><div class="actions"><button class="btn ghost" data-close="">Cancel</button><button class="btn green" id="pmOk">${esc(ok)}</button></div>`, { onClose: (r) => res(r ?? null), label: title });
    const inp = m.el.querySelector('#pmInput');
    const done = () => { const v = inp.value.trim(); if (v) m.close(v); };
    m.el.querySelector('#pmOk').onclick = done; inp.addEventListener('keydown', (e) => e.key === 'Enter' && done());
  });
}
