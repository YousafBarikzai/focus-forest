// Line icons, time of day and the two gradients used by the timer ring.
export const TOD_LABEL = { auto: 'Auto', dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' };
export function todNow(d = new Date()) {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h >= 5 && h < 8) return 'dawn';
  if (h >= 8 && h < 17.5) return 'day';
  if (h >= 17.5 && h < 20.5) return 'dusk';
  return 'night';
}

export const defsSVG = () => '<defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#88c163"/><stop offset="1" stop-color="#e9a23b"/></linearGradient><linearGradient id="ringBreak" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a7dfe5"/><stop offset="1" stop-color="#4585b7"/></linearGradient></defs>';

// ---------- icons ----------
const ICONS = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4.2l2.6 1.8M9.5 3h5"/>',
  tree: '<path d="M12 21v-5M12 16c-4.3 0-6.5-3.3-5.4-6.5.5-1.5 1.7-2.6 3-3 .5-2.2 1.4-3.3 2.4-3.3s1.9 1.1 2.4 3.3c1.3.4 2.5 1.5 3 3 1.100 3.200-1.100 6.500-5.400 6.500z"/>',
  chart: '<path d="M5 20V11M12 20V4M19 20v-6"/>',
  people: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6"/><circle cx="17.5" cy="9.5" r="2.4"/><path d="M17 14.4c2.6.3 4.5 2.200 4.500 5.600"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  leaf: '<path d="M5 19C5 10.500 10 5 20 4c0 10-5 15-15 15zM5 19c3-5 6-8.500 10-11"/>',
  flame: '<path d="M12 3c.8 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.200 2-4 0 2 1 3 2 3 .5-3-1.200-6 1-9z"/>',
  play: '<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3.200"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2.500" fill="currentColor"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500" stroke-width="2.800"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  lock: '<rect x="5.500" y="10.500" width="13" height="9.500" rx="2.500"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>',
  share: '<path d="M12 15V4M8 7.500l4-4 4 4M5 13v5.500a1.500 1.500 0 0 0 1.500 1.500h11a1.500 1.500 0 0 0 1.500-1.500V13"/>',
  download: '<path d="M12 4v11M8 11.500l4 4 4-4M5 19.500h14"/>',
  copy: '<rect x="8.500" y="8.500" width="11" height="11" rx="2.500"/><path d="M15.500 8.500V6A1.500 1.500 0 0 0 14 4.500H6A1.500 1.500 0 0 0 4.500 6v8A1.500 1.500 0 0 0 6 15.500h2.500"/>',
  sparkle: '<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM18.500 16l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z" fill="currentColor" stroke-width="1.200"/>',
  cup: '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.500h1.500a2.500 2.500 0 0 1 0 5H16M8 3.500c-1 1.200 1 2 0 3.500M12 3.500c-1 1.200 1 2 0 3.500"/>',
  trophy: '<path d="M7.500 4h9v5a4.500 4.500 0 0 1-9 0zM7.500 6H4.500c0 3 1.500 4.500 3.500 5M16.500 6h3c0 3-1.500 4.500-3.500 5M12 13.500V17M8.500 20h7M10 17h4"/>',
  clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
  target: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
  trash: '<path d="M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7"/>',
  wand: '<path d="M5 19L15 9M13.500 4.500l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500L10 8l2.500-1zM18.500 13l.7 1.800 1.800.7-1.800.7-.7 1.800-.7-1.800-1.800-.7 1.800-.7z"/>',
  moon: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4 7 7 0 0 0 20 14.500z"/>',
  info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.800v.2"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
};
export const icon = (n, size = 22, cls = '') => `<svg class="ic ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(ICONS[n] || '').replace(/(\d+)\.(\d)00/g, '$1.$2')}</svg>`;

