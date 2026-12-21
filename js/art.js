// All artwork is hand-built inline SVG: Pip, the habitat scene, decorations and icons.
import { rng } from './util.js';

export const TODS = ['dawn', 'day', 'dusk', 'night'];
export const TOD_LABEL = { auto: 'Auto', dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' };
export function todNow(d = new Date()) {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h >= 5 && h < 8) return 'dawn';
  if (h >= 8 && h < 17.5) return 'day';
  if (h >= 17.5 && h < 20.5) return 'dusk';
  return 'night';
}

const PAL = {
  dawn: { sky: ['#6b74b5', '#d697b0', '#fbc29e', '#ffe7ba'], far: '#a1a6cf', mid: '#86a1a8', pine: '#4f7f78', tint: ['#ffb4a0', 0.1], sun: [300, 176, '#fff0c6'], glow: '#ffd2a0', stars: 0.2, rays: 0.3, flies: 0.55, cloud: '#ffe4d6', haze: '#ffd9c0' },
  day: { sky: ['#74bfe8', '#a9dcf0', '#def0dc', '#fff3cb'], far: '#a7c8d8', mid: '#86bb9f', pine: '#4a9a70', tint: ['#fff0b0', 0.1], sun: [292, 92, '#fffbe2'], glow: '#fff2a8', stars: 0, rays: 0.4, flies: 0.12, cloud: '#ffffff', haze: '#fff6d8' },
  dusk: { sky: ['#3c4687', '#a05f9a', '#f08e7a', '#ffc98a'], far: '#8b7ba9', mid: '#6b7f95', pine: '#3d5f6c', tint: ['#ff9a62', 0.17], sun: [112, 170, '#ffd9a2'], glow: '#ffb070', stars: 0.35, rays: 0.3, flies: 0.8, cloud: '#ffc2b0', haze: '#ffc89a' },
  night: { sky: ['#0a1535', '#1b2a60', '#32478a', '#5a6fa8'], far: '#34467c', mid: '#27406a', pine: '#183456', tint: ['#0a1a4c', 0.42], sun: [304, 84, '#f4f1dc'], glow: '#b9c9ff', stars: 1, rays: 0, flies: 1, cloud: '#4a5d96', haze: '#5d70a8' },
};

// ---------- shared gradients (one hidden <svg> in the page holds these) ----------
const TAILP = 'M26,-30 C72,-26 100,-52 92,-86 C87,-108 74,-114 66,-122';
export function defsSVG() {
  const lg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const rg = (id, stops) => `<radialGradient id="${id}" cx=".5" cy=".5" r=".5">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
  return `<defs>
  <linearGradient id="gFur" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#f89050"/><stop offset=".55" stop-color="#e0652b"/><stop offset="1" stop-color="#b8431d"/></linearGradient>
  ${lg('gBelly', '#6b3525', '#3a1b12')}
  <radialGradient id="gCream" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#fffbf2"/><stop offset="1" stop-color="#f1d9bb"/></radialGradient>
  ${lg('gCape', '#5547b0', '#22195a')}
  ${lg('gLeafA', '#c0e883', '#4d9c48')} ${lg('gLeafB', '#86d58e', '#2d8659')} ${lg('gLeafC', '#e6ef86', '#86b84c')}
  ${lg('gLeafP', '#52a876', '#1b5a45')} ${lg('gLeafE', '#8cf0d2', '#2f8a9c')} ${lg('gLeafV', '#d2b0ff', '#6a4cb8')}
  ${lg('gLeafPink', '#ffd0e0', '#e07aa0')}
  ${lg('gTrunk', '#9a6640', '#5a3822', 1, 0)} ${lg('gWood', '#d4a46a', '#8a5c36')} ${lg('gStone', '#d3d9d6', '#8a9693')}
  ${lg('gGround', '#b5da6e', '#4f9446')} ${lg('gWater', '#a9ecec', '#3f9db6')} ${lg('gRock', '#c4cdd2', '#76868e')}
  ${lg('gSoil', '#7a5640', '#4d3326')} ${lg('gCliff', '#a8a39a', '#625f5c', 1, 0)} ${lg('gGold', '#ffe08a', '#e09a2a')}
  ${rg('gGlow', [[0, '#fff6c0'], [0.35, '#ffd770', 0.55], [1, '#ffd770', 0]])}
  ${rg('gGlowB', [[0, '#d8fff6'], [0.35, '#7ff0d8', 0.55], [1, '#7ff0d8', 0]])}
  ${rg('gGlowV', [[0, '#f0e0ff'], [0.35, '#b98cff', 0.55], [1, '#b98cff', 0]])}
  ${rg('gGlowW', [[0, '#ffffff', 0.9], [1, '#ffffff', 0]])}
  <radialGradient id="gVig" cx=".5" cy=".55" r=".75"><stop offset=".6" stop-color="#0d2a1a" stop-opacity="0"/><stop offset="1" stop-color="#0d2a1a" stop-opacity=".38"/></radialGradient>
  <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd45c"/><stop offset="1" stop-color="#7fc15f"/></linearGradient>
  <linearGradient id="ringBreak" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9be0e8"/><stop offset="1" stop-color="#6fc08e"/></linearGradient>
  <linearGradient id="gMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>`;
}

// ---------- Pip ----------
const EAR = `<path d="M-55,-114 C-64,-142 -42,-160 -21,-142 C-15,-136 -16,-126 -22,-119Z" fill="url(#gFur)"/>
  <path d="M-47,-121 C-52,-138 -41,-149 -29,-140 C-25,-135 -26,-129 -30,-124Z" fill="#fde9d0"/>
  <path d="M-46,-123 C-42,-132 -37,-138 -31,-139" stroke="#fff" stroke-width="2.2" opacity=".7" fill="none" stroke-linecap="round"/>
  <path d="M-52,-120 C-56,-131 -54,-139 -49,-145" stroke="#ffb27e" stroke-width="2" opacity=".5" fill="none" stroke-linecap="round"/>`;
const SPARK = (x, y, s, d) => `<path class="p-star" style="--d:${d}s" transform="translate(${x} ${y}) scale(${s})" d="M0,-9 L2.4,-2.4 L9,0 L2.4,2.4 L0,9 L-2.4,2.4 L-9,0 L-2.4,-2.4Z" fill="#ffd45c" stroke="#fff3b8" stroke-width="1"/>`;
const GEAR_ART = {
  crown: () => {
    const lf = (x, y, r, c) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0,0 C-6,-4 -6,-12 0,-17 C6,-12 6,-4 0,0Z" fill="${c}"/>`;
    return `<g class="gear gear-crown"><path d="M-34,-131 C-18,-142 18,-142 34,-131" stroke="#5e9b45" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    ${lf(-30, -131, -62, '#79c15a')}${lf(-21, -137, -40, '#5fae4e')}${lf(-11, -141, -18, '#8fd266')}${lf(11, -141, 18, '#8fd266')}${lf(21, -137, 40, '#5fae4e')}${lf(30, -131, 62, '#79c15a')}
    <circle cx="0" cy="-141" r="5.2" fill="#ffd0e0"/><circle cx="0" cy="-141" r="2.2" fill="#f2b544"/><circle cx="-5" cy="-143" r="2.6" fill="#ff9fbd"/><circle cx="5" cy="-143" r="2.6" fill="#ff9fbd"/></g>`;
  },
  hat: () => `<g class="gear gear-hat" transform="rotate(-6 0 -140)"><ellipse cx="0" cy="-136" rx="42" ry="10" fill="#b98a52"/><ellipse cx="0" cy="-138" rx="42" ry="9" fill="#d9b27a"/>
    <path d="M-27,-139 C-28,-168 28,-168 27,-139 C14,-134 -14,-134 -27,-139Z" fill="#dcb67e"/><path d="M-27,-139 C-14,-134 14,-134 27,-139 L26,-147 C12,-142 -12,-142 -26,-147Z" fill="#7a4a2a"/>
    <path d="M-16,-160 C-8,-166 6,-166 12,-162" stroke="#f6dca8" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
    <path d="M22,-146 C34,-158 40,-166 38,-176 C32,-168 26,-160 20,-148Z" fill="#e0533f"/><path d="M22,-146 C32,-156 36,-164 37,-172" stroke="#fff" stroke-width="1" opacity=".5" fill="none"/></g>`,
  glasses: () => `<g class="gear gear-glasses" fill="rgba(255,255,255,.14)" stroke="#5a3a22" stroke-width="3"><circle cx="-22" cy="-102" r="13"/><circle cx="22" cy="-102" r="13"/><path d="M-9,-103 C-3,-107 3,-107 9,-103" fill="none"/><path d="M-35,-103 L-46,-107 M35,-103 L46,-107" fill="none" stroke-linecap="round"/><path d="M-29,-108 C-26,-111 -23,-111 -20,-110" stroke="#fff" stroke-width="2" fill="none" opacity=".8" stroke-linecap="round"/><path d="M15,-108 C18,-111 21,-111 24,-110" stroke="#fff" stroke-width="2" fill="none" opacity=".8" stroke-linecap="round"/></g>`,
  scarf: () => `<g class="gear gear-scarf"><path d="M-37,-66 C-18,-52 18,-52 37,-66 L40,-52 C20,-38 -20,-38 -40,-52Z" fill="#c8483d"/>
    <path d="M-30,-60 L-33,-47 M-18,-55 L-20,-42 M-5,-53 L-6,-40 M8,-53 L9,-40 M21,-55 L22,-42 M32,-60 L34,-47" stroke="#f6e3c4" stroke-width="3" opacity=".85"/>
    <path d="M18,-46 L36,-18 C40,-14 36,-8 30,-10 L22,-12 L8,-38Z" fill="#b83c33"/><path d="M26,-22 L33,-20 M23,-28 L30,-26" stroke="#f6e3c4" stroke-width="3" opacity=".85"/></g>`,
  cape: () => `<path class="gear gear-cape" d="M-32,-80 C-70,-52 -74,-12 -58,2 C-30,8 30,8 58,2 C74,-12 70,-52 32,-80Z" fill="url(#gCape)"/><g class="gear gear-cape" fill="#ffd45c" opacity=".9"><circle cx="-52" cy="-34" r="2.4"/><circle cx="-38" cy="-12" r="1.8"/><circle cx="54" cy="-30" r="2.2"/><circle cx="42" cy="-8" r="1.8"/><circle cx="-58" cy="-10" r="1.4"/><circle cx="60" cy="-14" r="1.4"/><path d="M-46,-50 l2,-5 l2,5 l5,2 l-5,2 l-2,5 l-2,-5 l-5,-2z"/></g>`,
};
const CAPE_CLASP = `<g class="gear gear-cape"><circle cx="0" cy="-62" r="6" fill="url(#gGold)" stroke="#a8691a" stroke-width="1.2"/><circle cx="0" cy="-62" r="2.2" fill="#fff3b8"/></g>`;

export function pipSVG(gear = {}, state = 'idle') {
  const g = gear || {};
  const eyes = (x) => `<ellipse cx="${x}" cy="-103" rx="5.8" ry="7.2" fill="#26140f"/><circle cx="${x - 1.8}" cy="-106" r="2.3" fill="#fff"/><circle cx="${x + 2}" cy="-100" r="1.1" fill="#fff" opacity=".8"/>`;
  return `<g class="pip" data-state="${state}">
  <ellipse class="p-shadow" cx="0" cy="3" rx="56" ry="9" fill="#173323" opacity=".28"/>
  ${g.back === 'cape' ? GEAR_ART.cape() : ''}
  <g class="p-tail">
    <path d="${TAILP}" fill="none" stroke="#d9591f" stroke-width="40" stroke-linecap="round" pathLength="100"/>
    <path d="${TAILP}" fill="none" stroke="#f08a4e" stroke-width="20" stroke-linecap="round" opacity=".55" pathLength="100"/>
    <path d="${TAILP}" fill="none" stroke="#8d3213" stroke-width="40" stroke-dasharray="6 16" stroke-dashoffset="-10" opacity=".42" pathLength="100"/>
    <path d="${TAILP}" fill="none" stroke="#6b2a14" stroke-width="40" stroke-dasharray="0 93 7" pathLength="100"/>
    <circle cx="66" cy="-122" r="20" fill="#6b2a14"/>
  </g>
  <g class="p-body">
    <ellipse cx="0" cy="-44" rx="42" ry="46" fill="url(#gFur)"/>
    <ellipse cx="0" cy="-33" rx="29" ry="33" fill="url(#gBelly)"/>
    <path d="M-14,-52 C-8,-46 8,-46 14,-52" stroke="#8a4a32" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>
    <ellipse cx="-24" cy="-8" rx="19" ry="11" fill="#3c1f16"/><ellipse cx="24" cy="-8" rx="19" ry="11" fill="#3c1f16"/>
    <path d="M-30,-4 L-30,-10 M-24,-3 L-24,-11 M-18,-4 L-18,-10 M18,-4 L18,-10 M24,-3 L24,-11 M30,-4 L30,-10" stroke="#6b3a28" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
    ${g.neck === 'scarf' ? GEAR_ART.scarf() : ''}
    <g class="p-arm l"><ellipse cx="-34" cy="-42" rx="10.5" ry="22" transform="rotate(10 -34 -42)" fill="#3c1f16"/></g>
    <g class="p-arm r"><ellipse cx="34" cy="-42" rx="10.5" ry="22" transform="rotate(-10 34 -42)" fill="#3c1f16"/></g>
    ${g.back === 'cape' ? CAPE_CLASP : ''}
    <g class="p-book"><path d="M-31,-26 L0,-19 L31,-26 L31,-50 L0,-43 L-31,-50Z" fill="#fbf1da" stroke="#d2bc90" stroke-width="1.2"/><path d="M0,-19 L0,-43" stroke="#b9a073" stroke-width="1.5"/>
      <path d="M-25,-45 L-6,-41 M-25,-39 L-6,-35 M-25,-33 L-6,-29 M6,-41 L25,-45 M6,-35 L25,-39 M6,-29 L25,-33" stroke="#c9b48a" stroke-width="1.6" stroke-linecap="round"/>
      <path class="p-page" d="M0,-19 L0,-43 L25,-47 L25,-24Z" fill="#fffaf0" stroke="#d9c7a0" stroke-width="1"/>
      <path d="M-33,-24 L0,-17 L33,-24 L33,-28 L0,-21 L-33,-28Z" fill="#2f6a48"/>
      <ellipse cx="-25" cy="-30" rx="8" ry="6" fill="#3c1f16"/><ellipse cx="25" cy="-30" rx="8" ry="6" fill="#3c1f16"/></g>
    <g class="p-tea"><path d="M-14,-44 h28 v12 c0,10 -7,15 -14,15 s-14,-5 -14,-15z" fill="#fff6e6" stroke="#d6c096" stroke-width="1.4"/><ellipse cx="0" cy="-44" rx="14" ry="3.4" fill="#c58a4e"/>
      <path d="M14,-40 c8,0 8,10 0,10" stroke="#d6c096" stroke-width="2.4" fill="none"/><path d="M-6,-32 q6,5 12,0" stroke="#7fb069" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path class="p-steam s1" d="M-5,-50 c-4,-6 4,-8 0,-14" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/><path class="p-steam s2" d="M4,-50 c-4,-6 4,-8 0,-14" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/>
      <ellipse cx="-18" cy="-36" rx="7" ry="6" fill="#3c1f16"/><ellipse cx="18" cy="-36" rx="7" ry="6" fill="#3c1f16"/></g>
  </g>
  <g class="p-head">
    <g class="p-ear l">${EAR}</g><g class="p-ear r"><g transform="scale(-1 1)">${EAR}</g></g>
    <path d="M-55,-96 C-57,-128 -30,-143 0,-143 C30,-143 57,-128 55,-96 C59,-84 53,-68 37,-62 C22,-57 -22,-57 -37,-62 C-53,-68 -59,-84 -55,-96Z" fill="url(#gFur)"/>
    <path d="M-52,-104 L-61,-95 L-55,-93 L-62,-84 L-54,-82 L-58,-73 L-48,-71 L-40,-63 L-26,-66 L-24,-82 L-34,-98Z" fill="url(#gCream)"/>
    <path d="M52,-104 L61,-95 L55,-93 L62,-84 L54,-82 L58,-73 L48,-71 L40,-63 L26,-66 L24,-82 L34,-98Z" fill="url(#gCream)"/>
    <ellipse cx="0" cy="-79" rx="23" ry="17" fill="url(#gCream)"/>
    <path d="M-17,-96 C-22,-89 -26,-83 -31,-75" stroke="#bd4a1e" stroke-width="6" stroke-linecap="round" fill="none" opacity=".85"/><path d="M17,-96 C22,-89 26,-83 31,-75" stroke="#bd4a1e" stroke-width="6" stroke-linecap="round" fill="none" opacity=".85"/>
    <ellipse cx="-23" cy="-117" rx="9" ry="4.8" transform="rotate(-18 -23 -117)" fill="#fff6e6"/><ellipse cx="23" cy="-117" rx="9" ry="4.8" transform="rotate(18 23 -117)" fill="#fff6e6"/>
    <path d="M0,-138 C-6,-132 -5,-125 0,-120 C5,-125 6,-132 0,-138Z" fill="#fdeab4"/><path d="M0,-136 L0,-123" stroke="#e8c26e" stroke-width="1.2"/>
    <ellipse cx="-33" cy="-86" rx="8" ry="4.6" fill="#ff8f86" opacity=".42"/><ellipse cx="33" cy="-86" rx="8" ry="4.6" fill="#ff8f86" opacity=".42"/>
    <g class="p-eyes"><g class="p-eyes-open">${eyes(-21)}${eyes(21)}</g></g>
    <g class="p-eyes-closed" fill="none" stroke="#26140f" stroke-width="3.2" stroke-linecap="round"><path d="M-29,-102 Q-21,-95 -13,-102"/><path d="M13,-102 Q21,-95 29,-102"/></g>
    <g class="p-eyes-happy" fill="none" stroke="#26140f" stroke-width="3.4" stroke-linecap="round"><path d="M-29,-99 Q-21,-110 -13,-99"/><path d="M13,-99 Q21,-110 29,-99"/></g>
    <path d="M-6.5,-92 C-6.5,-96.5 6.5,-96.5 6.5,-92 C6.5,-88 2,-84.5 0,-84.5 C-2,-84.5 -6.5,-88 -6.5,-92Z" fill="#2a1510"/><ellipse cx="-1.8" cy="-93.4" rx="2" ry="1.1" fill="#fff" opacity=".6"/>
    <path class="p-smile" d="M-10,-81 C-7,-76.5 -2,-76.5 0,-82 C2,-76.5 7,-76.5 10,-81" stroke="#2a1510" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="p-mouth-open"><path d="M-10,-82 C-9,-68 9,-68 10,-82Z" fill="#4a1a14"/><ellipse cx="0" cy="-73.5" rx="5.5" ry="3.4" fill="#f08a8a"/></g>
    ${g.face === 'glasses' ? GEAR_ART.glasses() : ''}
    ${g.head === 'crown' ? GEAR_ART.crown() : ''}${g.head === 'hat' ? GEAR_ART.hat() : ''}
  </g>
  <g class="p-heart"><path d="M0,0 C-10,-9 -16,-1 -9,6 L0,14 L9,6 C16,-1 10,-9 0,0Z" transform="translate(52 -150) scale(.9)" fill="#ff7a8f" stroke="#ffd0d8" stroke-width="1.5"/></g>
  <g class="p-sparks">${SPARK(-66, -140, 1, 0)}${SPARK(70, -150, 1.2, 0.15)}${SPARK(-78, -90, 0.8, 0.3)}${SPARK(80, -96, 0.9, 0.45)}${SPARK(-30, -175, 0.7, 0.2)}${SPARK(32, -182, 0.8, 0.35)}</g>
</g>`;
}

// ---------- icons ----------
const ICONS = {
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

// ---------- decorations (drawn around local origin = ground contact) ----------
const sh = (rx) => `<ellipse cx="0" cy="1.500" rx="${rx}" ry="3.200" fill="#173323" opacity=".24"/>`;
export function lightsArt(w = 190) {
  const p0 = [-w / 2, 0], p1 = [0, 38], p2 = [w / 2, -6]; let bulbs = '';
  const cols = ['#ffd45c', '#ff9fbd', '#9ff0d8', '#ffd45c', '#ffb36b'];
  for (let i = 1; i < 9; i++) {
    const t = i / 9, a = (1 - t) ** 2, b = 2 * (1 - t) * t, c = t * t;
    const x = a * p0[0] + b * p1[0] + c * p2[0], y = a * p0[1] + b * p1[1] + c * p2[1] + 4;
    bulbs += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" fill="url(#gGlow)" opacity=".9"/><circle class="bulb" style="--d:${(i % 4) * 0.5}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.600" fill="${cols[i % cols.length]}" stroke="#fff6cf" stroke-width=".8"/>`;
  }
  return `<path d="M${p0[0]},${p0[1]} Q${p1[0]},${p1[1]} ${p2[0]},${p2[1]}" stroke="#4a3426" stroke-width="1.600" fill="none"/>${bulbs}`;
}
export const DECOR_ART = {
  lantern: () => `${sh(13)}<rect x="-9" y="-6" width="18" height="6" rx="2" fill="url(#gStone)"/><rect x="-4" y="-22" width="8" height="17" fill="url(#gStone)"/><circle cx="0" cy="-28" r="20" fill="url(#gGlow)"/>
    <rect x="-10" y="-35" width="20" height="14" rx="2" fill="url(#gStone)"/><rect x="-6" y="-32" width="12" height="8" rx="1.500" fill="#ffe08a"/><path d="M-16,-35 L0,-48 L16,-35Z" fill="#7d8a86"/><circle cx="0" cy="-49" r="2.600" fill="#9aa6a2"/>
    <path d="M-9,-6 q4,-6 8,-1 q4,-5 9,1z" fill="#6fb25a"/>`,
  bench: () => `${sh(32)}<rect x="-26" y="-16" width="5" height="16" fill="#6b4328"/><rect x="21" y="-16" width="5" height="16" fill="#6b4328"/><rect x="-24" y="-38" width="4" height="22" fill="#7a4d2e"/><rect x="20" y="-38" width="4" height="22" fill="#7a4d2e"/>
    <rect x="-28" y="-20" width="56" height="7" rx="2.500" fill="url(#gWood)"/><rect x="-26" y="-39" width="52" height="5" rx="2.500" fill="url(#gWood)"/><rect x="-26" y="-31" width="52" height="5" rx="2.500" fill="url(#gWood)"/>
    <rect x="6" y="-26" width="15" height="6" rx="1.200" fill="#2f6a48"/><rect x="7" y="-25" width="13" height="2.600" fill="#fbf1da"/><path d="M-27,-20 q5,-6 10,-1 q5,-4 10,1z" fill="#6fb25a"/>`,
  birdbath: () => `${sh(18)}<path d="M-6,0 L6,0 L3.500,-16 L-3.500,-16Z" fill="url(#gStone)"/><path d="M-17,-27 C-14,-16 14,-16 17,-27Z" fill="url(#gStone)"/><ellipse cx="0" cy="-27" rx="17" ry="4.500" fill="#cfd6d3"/><ellipse cx="0" cy="-27" rx="14" ry="3.200" fill="url(#gWater)"/>
    <g class="bob"><ellipse cx="9" cy="-33" rx="6.500" ry="5" fill="#5aa0e0"/><circle cx="14.500" cy="-37" r="3.800" fill="#5aa0e0"/><path d="M17.500,-37 l4,1.200 l-4,1.300z" fill="#f2b544"/><path d="M3,-32 l-7,3 l7,0.500z" fill="#3f78bd"/><circle cx="15.500" cy="-37.600" r="1" fill="#1d1d1d"/><ellipse cx="8" cy="-32" rx="3.500" ry="2" fill="#8cc2f0"/></g>`,
  hammock: () => `${sh(42)}<rect x="-40" y="-46" width="5" height="46" rx="2" fill="#6b4328"/><rect x="35" y="-46" width="5" height="46" rx="2" fill="#6b4328"/>
    <path d="M-37,-40 C-22,-10 22,-10 37,-40 C22,-26 -22,-26 -37,-40Z" fill="#5fb3a8"/><path d="M-30,-30 C-14,-12 14,-12 30,-30" stroke="#f6e3c4" stroke-width="3" fill="none" opacity=".85"/><path d="M-22,-26 C-8,-12 8,-12 22,-26" stroke="#e7826b" stroke-width="2.400" fill="none" opacity=".9"/>
    <path d="M-37,-44 L-26,-34 M37,-44 L26,-34" stroke="#8a6a4a" stroke-width="1.600"/><circle cx="-6" cy="-17" r="5" fill="#fbe3b8"/>`,
  chimes: () => `${sh(8)}<rect x="-1.600" y="-72" width="3.200" height="72" fill="#7a4d2e"/><path d="M0,-70 C12,-72 22,-70 28,-62" stroke="#7a4d2e" stroke-width="3.200" fill="none" stroke-linecap="round"/>
    <g class="sway" style="transform-origin:26px -62px"><circle cx="26" cy="-60" r="3.200" fill="#c99a62"/>${[[-6, 22], [0, 30], [6, 26], [12, 34], [18, 24]].map(([dx, h], i) => `<path d="M${26 + dx - 12 + 6},-58 L${26 + dx - 12 + 6},-${52 - 0}" stroke="#d9c9a0" stroke-width=".8"/><rect x="${26 + dx - 10}" y="-52" width="5" height="${h}" rx="2.200" fill="#e0c97e"/><rect x="${26 + dx - 10}" y="${-52 + h * 0.4}" width="5" height="2.200" fill="#b98f3c"/>`).join('')}</g>`,
  lights: () => lightsArt(150),
  telescope: () => `${sh(18)}<path d="M0,-22 L-15,0 M0,-22 L15,0 M0,-22 L1,2" stroke="#6b4328" stroke-width="3.200" stroke-linecap="round"/><circle cx="0" cy="-22" r="3.600" fill="#c9a64e"/>
    <g transform="rotate(-42 0 -22)"><rect x="-6" y="-60" width="12" height="40" rx="3.500" fill="url(#gGold)" stroke="#a8691a" stroke-width="1.200"/><rect x="-7.500" y="-48" width="15" height="4" fill="#7a4d2e"/><rect x="-7" y="-63" width="14" height="6" rx="2" fill="#8c6038"/><ellipse cx="0" cy="-63" rx="5" ry="1.600" fill="#bfe8ff"/></g>`,
  jar: () => `${sh(11)}<circle cx="0" cy="-12" r="24" fill="url(#gGlow)" opacity=".8"/><path d="M-10,0 L-10,-18 L-7,-22 L7,-22 L10,-18 L10,0Z" fill="rgba(230,250,245,.3)" stroke="#d8ece6" stroke-width="1.400"/><rect x="-8" y="-27" width="16" height="6" rx="2.200" fill="#8c6038"/>
    <circle class="bulb" style="--d:0s" cx="-3" cy="-10" r="2.200" fill="#fff7b0"/><circle class="bulb" style="--d:.7s" cx="4" cy="-15" r="2" fill="#fff7b0"/><circle class="bulb" style="--d:1.300s" cx="2" cy="-5" r="1.800" fill="#fff7b0"/><circle class="bulb" style="--d:.3s" cx="-4" cy="-17" r="1.600" fill="#fff7b0"/>`,
  goldlantern: () => `${sh(8)}<rect x="-1.600" y="-76" width="3.200" height="76" fill="#7a4d2e"/><path d="M0,-74 C10,-77 18,-74 20,-66" stroke="#7a4d2e" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g class="sway" style="transform-origin:20px -66px"><circle cx="20" cy="-44" r="26" fill="url(#gGlow)"/><path d="M12,-62 L28,-62 L26,-58 L14,-58Z" fill="#c78a22"/><path d="M13,-58 L27,-58 L30,-40 L10,-40Z" fill="url(#gGold)" stroke="#a8691a" stroke-width="1.200"/><rect x="15" y="-55" width="10" height="12" rx="3" fill="#fff3b8"/><path d="M10,-40 L30,-40 L27,-35 L13,-35Z" fill="#c78a22"/><path d="M20,-35 v8 M17,-27 h6" stroke="#e0533f" stroke-width="2" stroke-linecap="round"/></g>`,
};
export const decorIcon = (id, size = 64) => `<svg width="${size}" height="${size}" viewBox="${id === 'lights' ? '-40 -10 80 50' : id === 'hammock' ? '-50 -60 100 66' : id === 'chimes' ? '-14 -84 56 90' : id === 'goldlantern' ? '-12 -84 56 90' : '-34 -66 68 74'}" aria-hidden="true">${DECOR_ART[id]()}</svg>`;
export const gearIcon = (id, size = 64) => {
  const slot = { crown: 'head', hat: 'head', glasses: 'face', scarf: 'neck', cape: 'back' }[id];
  return `<svg width="${size}" height="${size}" viewBox="-78 -182 156 196" aria-hidden="true">${pipSVG({ [slot]: id }, 'idle')}</svg>`;
};

// ---------- the habitat scene ----------
const tree = (g = 'gLeafA') => `${sh(26)}<path d="M-7,0 C-5,-18 -8,-34 -4,-58 L5,-58 C8,-34 5,-18 8,0Z" fill="url(#gTrunk)"/>
  <path d="M-1,-30 C-13,-40 -19,-46 -23,-56 M2,-38 C12,-48 18,-52 23,-62" stroke="#6b4328" stroke-width="4" fill="none" stroke-linecap="round"/>
  <ellipse cx="-21" cy="-70" rx="22" ry="19" fill="url(#${g})"/><ellipse cx="22" cy="-74" rx="23" ry="20" fill="url(#${g})"/><ellipse cx="0" cy="-84" rx="31" ry="26" fill="url(#${g})"/><ellipse cx="-6" cy="-98" rx="19" ry="14" fill="url(#${g})"/>
  <ellipse cx="-12" cy="-94" rx="13" ry="6.500" fill="#f4ffb0" opacity=".32"/><ellipse cx="14" cy="-84" rx="9" ry="4.500" fill="#f4ffb0" opacity=".25"/><circle cx="-26" cy="-64" r="2.200" fill="#f4ffb0" opacity=".4"/><circle cx="20" cy="-70" r="2.600" fill="#2d6a47" opacity=".25"/>`;
const birch = () => `${sh(18)}<path d="M-4,0 C-3,-20 -4,-40 -2,-64 L3,-64 C4,-40 3,-20 4,0Z" fill="#f1ead8"/><path d="M-3,-14 h5 M-2,-30 h5 M-3,-46 h5 M0,-56 h3" stroke="#3a3a36" stroke-width="2"/>
  <ellipse cx="-8" cy="-74" rx="16" ry="15" fill="url(#gLeafC)"/><ellipse cx="10" cy="-80" rx="16" ry="15" fill="url(#gLeafC)"/><ellipse cx="0" cy="-92" rx="17" ry="14" fill="url(#gLeafC)"/><ellipse cx="-2" cy="-95" rx="9" ry="5" fill="#fffbc0" opacity=".4"/>`;
const pine = (h = 70) => `${sh(16)}<rect x="-3" y="-10" width="6" height="10" fill="url(#gTrunk)"/><path d="M-20,-8 L0,-${h * 0.52} L20,-8Z" fill="url(#gLeafP)"/><path d="M-16,-${h * 0.34} L0,-${h * 0.76} L16,-${h * 0.34}Z" fill="url(#gLeafP)"/><path d="M-11,-${h * 0.6} L0,-${h} L11,-${h * 0.6}Z" fill="url(#gLeafP)"/>`;
const bush = (berries = true) => `${sh(20)}<ellipse cx="-11" cy="-11" rx="13" ry="11" fill="url(#gLeafB)"/><ellipse cx="11" cy="-11" rx="13" ry="11" fill="url(#gLeafB)"/><ellipse cx="0" cy="-17" rx="15" ry="12" fill="url(#gLeafA)"/>
  ${berries ? '<circle cx="-9" cy="-14" r="2.600" fill="#e0384f"/><circle cx="6" cy="-20" r="2.600" fill="#e0384f"/><circle cx="12" cy="-11" r="2.600" fill="#e0384f"/><circle cx="-2" cy="-9" r="2.600" fill="#e0384f"/><circle cx="-14" cy="-8" r="2.200" fill="#e0384f"/><circle cx="-9.800" cy="-14.800" r=".8" fill="#fff" opacity=".8"/><circle cx="5.200" cy="-20.800" r=".8" fill="#fff" opacity=".8"/>' : ''}`;
const sprout = () => `<path d="M0,0 C1,-6 -1,-12 0,-18" stroke="#4f9a48" stroke-width="2.600" fill="none" stroke-linecap="round"/><path d="M0,-15 C-9,-16 -14,-24 -12,-29 C-5,-28 0,-22 0,-15Z" fill="url(#gLeafA)"/><path d="M0,-18 C9,-19 14,-27 12,-32 C5,-31 0,-25 0,-18Z" fill="url(#gLeafB)"/>`;
const flower = (c = '#ff9fbd', c2 = '#f2b544') => `<path d="M0,0 C1,-6 -1,-10 0,-15" stroke="#4f9a48" stroke-width="2" fill="none"/><path d="M0,-6 C-6,-6 -8,-10 -8,-10 C-4,-11 0,-9 0,-6" fill="#5aa84f"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-20" rx="3.200" ry="4.800" fill="${c}" transform="rotate(${a} 0 -16)"/>`).join('')}<circle cx="0" cy="-16" r="2.400" fill="${c2}"/>`;
const mush = (cap = '#e0453a', dots = true) => `<path d="M-2,0 C-2,-6 -3,-9 -2,-12 L2,-12 C3,-9 2,-6 2,0Z" fill="#fbeedd"/><path d="M-10,-11 C-10,-24 10,-24 10,-11 C4,-9 -4,-9 -10,-11Z" fill="${cap}"/>${dots ? '<circle cx="-4" cy="-17" r="1.800" fill="#fff"/><circle cx="3" cy="-19" r="1.400" fill="#fff"/><circle cx="6" cy="-14" r="1.200" fill="#fff"/>' : ''}`;
const glowMush = (c1 = '#6fe8d0', c2 = '#3fb3a5', glow = 'gGlowB') => `<circle cx="0" cy="-12" r="22" fill="url(#${glow})"/><path d="M-2,0 C-2,-6 -3,-9 -2,-12 L2,-12 C3,-9 2,-6 2,0Z" fill="#e8fff8"/><path d="M-11,-11 C-11,-26 11,-26 11,-11 C4,-9 -4,-9 -11,-11Z" fill="${c1}"/><circle cx="-4" cy="-17" r="1.800" fill="#fff"/><circle cx="4" cy="-19" r="1.400" fill="#fff"/><path d="M-11,-11 C-4,-9 4,-9 11,-11" stroke="${c2}" stroke-width="2" fill="none"/>`;
const rock = (w = 16, h = 10) => `<ellipse cx="0" cy="-${h / 2 - 1}" rx="${w}" ry="${h}" fill="url(#gRock)"/><ellipse cx="-${w * 0.3}" cy="-${h * 0.8}" rx="${w * 0.45}" ry="${h * 0.3}" fill="#fff" opacity=".35"/><path d="M-${w * 0.7},-1 q${w * 0.3},-4 ${w * 0.6},-1" stroke="#6fb25a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const stump = () => `${sh(26)}<path d="M-22,0 C-25,-10 -22,-20 -20,-27 L20,-27 C22,-20 25,-10 22,0 C10,4 -10,4 -22,0Z" fill="url(#gTrunk)"/><ellipse cx="0" cy="-27" rx="20" ry="7" fill="#e6c48e"/><ellipse cx="0" cy="-27" rx="13" ry="4.500" fill="none" stroke="#c49a62" stroke-width="1.300"/><ellipse cx="0" cy="-27" rx="6" ry="2.200" fill="none" stroke="#c49a62" stroke-width="1.300"/>
  <path d="M-21,-20 q6,-7 12,-2 q6,-6 10,0 q4,-5 8,-1 l-2,6 h-26z" fill="#6fb25a"/><path d="M10,-4 q4,-4 8,0" stroke="#4f9a48" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const tuft = () => '<path d="M-6,0 q1,-9 -2,-14 q6,3 8,14 M0,0 q1,-12 2,-18 q3,8 2,18 M5,0 q2,-8 8,-11 q-3,6 -4,11" fill="#5aa84f"/>';
const sign = () => `<rect x="-2" y="-36" width="4" height="36" fill="#6b4328"/><path d="M-17,-42 h34 q3,0 3,3 v14 q0,3 -3,3 h-34 q-3,0 -3,-3 v-14 q0,-3 3,-3z" fill="url(#gWood)" stroke="#7a4d2e" stroke-width="1.200"/><path d="M-6,-28 C-6,-36 4,-37 7,-37 C7,-30 2,-26 -6,-28zM-6,-28 L-9,-25" stroke="#4f9a48" stroke-width="2" fill="#7fc15f" stroke-linecap="round"/>`;
const wateringCan = () => `${sh(12)}<path d="M-9,-14 h16 l-1.500,13 h-13z" fill="#6ba7c9"/><path d="M7,-11 L16,-18 l3,2 l-9,9" fill="#6ba7c9"/><path d="M-9,-12 C-16,-12 -16,-4 -10,-3" stroke="#4d86a8" stroke-width="2.200" fill="none"/><path d="M17,-17 l3,-2 M18,-15 l4,-1" stroke="#bfe8ff" stroke-width="1.400"/>`;
const butterfly = (c) => `<g class="bfly"><ellipse cx="-4" cy="-3" rx="5" ry="3.600" fill="${c}" transform="rotate(-25 -4 -3)"/><ellipse cx="4" cy="-3" rx="5" ry="3.600" fill="${c}" transform="rotate(25 4 -3)"/><ellipse cx="-3" cy="2" rx="3.400" ry="2.400" fill="${c}" opacity=".8"/><ellipse cx="3" cy="2" rx="3.400" ry="2.400" fill="${c}" opacity=".8"/><path d="M0,-5 L0,4" stroke="#3b2a22" stroke-width="1.400"/></g>`;
const fern = () => '<path d="M0,0 C-2,-14 -10,-22 -18,-24 M0,0 C0,-16 -2,-26 -4,-32 M0,0 C2,-14 10,-22 18,-24" stroke="#3f8f4f" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-6,-12 l-6,-3 M-10,-18 l-5,-4 M4,-14 l6,-4 M10,-20 l5,-5 M-3,-24 l-4,-3 M-3,-24 l4,-3" stroke="#5fb264" stroke-width="2.200" stroke-linecap="round"/>';
const rosearch = () => `<rect x="-26" y="-56" width="5" height="56" rx="2" fill="url(#gWood)"/><rect x="21" y="-56" width="5" height="56" rx="2" fill="url(#gWood)"/><path d="M-26,-54 C-22,-82 22,-82 26,-54" stroke="#8a5c36" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M-24,-20 C-30,-34 -22,-44 -26,-54 M24,-20 C30,-34 22,-44 26,-54 M-26,-56 C-14,-80 14,-80 26,-56" stroke="#3f8f4f" stroke-width="3.200" fill="none"/>
  ${[[-26, -58], [-20, -70], [-10, -77], [0, -79], [11, -77], [21, -69], [26, -56], [-27, -42], [27, -40], [-24, -28], [25, -26]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4.200" fill="${i % 3 ? '#ff8fae' : '#fff0f4'}"/><circle cx="${x}" cy="${y}" r="1.600" fill="#e05580" opacity=".7"/><ellipse cx="${x + 5}" cy="${y + 3}" rx="3.800" ry="1.800" fill="#5fb264" transform="rotate(30 ${x + 5} ${y + 3})"/>`).join('')}`;
const bridge = () => `<path d="M-34,2 C-22,-24 22,-24 34,2" stroke="#7a4d2e" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-34,-3 C-22,-28 22,-28 34,-3" stroke="url(#gWood)" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M-30,-13 C-20,-36 20,-36 30,-13" stroke="#6b4328" stroke-width="2.600" fill="none"/>${[-24, -12, 0, 12, 24].map((x) => `<path d="M${x},-${14 + (1 - Math.abs(x) / 30) * 8 + 2} L${x},${-6 - (1 - Math.abs(x) / 30) * 6}" stroke="#6b4328" stroke-width="2.600"/>`).join('')}`;
const giantTree = () => `<path d="M-30,0 C-20,-10 -17,-40 -15,-80 C-13,-112 -20,-132 -34,-154 L34,-154 C20,-132 13,-112 15,-80 C17,-40 20,-10 30,0 C40,3 48,8 56,14 C38,9 22,8 0,8 C-22,8 -38,9 -56,14 C-48,8 -40,3 -30,0Z" fill="url(#gTrunk)"/>
  <path d="M-8,-20 C-6,-60 -8,-100 -14,-140" stroke="#5a3822" stroke-width="3" fill="none" opacity=".5"/><path d="M8,-30 C9,-70 7,-100 12,-135" stroke="#c28a5a" stroke-width="2.600" fill="none" opacity=".35"/>
  <path d="M-34,-150 C-70,-160 -104,-170 -124,-196 M34,-150 C70,-160 104,-170 124,-196" stroke="#6b4328" stroke-width="12" fill="none" stroke-linecap="round"/>
  <ellipse cx="-86" cy="-206" rx="52" ry="34" fill="url(#gLeafE)"/><ellipse cx="86" cy="-208" rx="52" ry="34" fill="url(#gLeafE)"/><ellipse cx="-44" cy="-232" rx="58" ry="40" fill="url(#gLeafE)"/><ellipse cx="46" cy="-234" rx="58" ry="40" fill="url(#gLeafE)"/><ellipse cx="0" cy="-248" rx="64" ry="42" fill="url(#gLeafE)"/>
  <ellipse cx="-30" cy="-262" rx="30" ry="14" fill="#d9fff1" opacity=".35"/><ellipse cx="52" cy="-246" rx="22" ry="10" fill="#d9fff1" opacity=".3"/>
  <path d="M-96,-190 C-100,-170 -96,-156 -100,-140 M-60,-200 C-62,-176 -58,-160 -62,-142 M70,-198 C72,-174 68,-160 72,-146 M104,-190 C106,-172 102,-158 106,-144" stroke="#7ff0d8" stroke-width="2.400" fill="none" opacity=".85" stroke-linecap="round"/>
  ${[[-100, -140], [-62, -142], [72, -146], [106, -144]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="url(#gGlowB)"/><circle cx="${x}" cy="${y}" r="3.200" fill="#e8fff8"/>`).join('')}
  <circle cx="0" cy="-30" r="30" fill="url(#gGlow)"/><path d="M-11,0 L-11,-26 C-11,-42 11,-42 11,-26 L11,0Z" fill="#ffd978" stroke="#6b4328" stroke-width="3"/><path d="M-11,0 L-11,-26 C-11,-42 11,-42 11,-26 L11,0" fill="none" stroke="#fff3c4" stroke-width="1" opacity=".6"/>`;
const treehouse = () => `<rect x="-40" y="0" width="80" height="7" rx="2" fill="url(#gWood)"/><path d="M-40,-8 v8 M40,-8 v8 M-20,-8 v8 M20,-8 v8" stroke="#6b4328" stroke-width="2.200"/><path d="M-40,-8 h80" stroke="#6b4328" stroke-width="2.600"/>
  <rect x="-26" y="-38" width="50" height="38" rx="3" fill="url(#gWood)" stroke="#7a4d2e" stroke-width="1.400"/><path d="M-32,-36 L-1,-62 L30,-36Z" fill="#c8483d"/><path d="M-32,-36 L-1,-62 L30,-36" fill="none" stroke="#8c2f2a" stroke-width="2"/>
  <rect x="-8" y="-30" width="16" height="16" rx="3" fill="#ffe08a"/><circle cx="0" cy="-22" r="16" fill="url(#gGlow)"/><path d="M0,-30 v16 M-8,-22 h16" stroke="#7a4d2e" stroke-width="1.600"/>
  <path d="M-1,-62 L-1,-84" stroke="#6b4328" stroke-width="2"/><path d="M-1,-84 L18,-79 L-1,-73Z" fill="#f2b544"/>`;
const balloon = () => `<g class="balloon"><path d="M0,-52 C-26,-52 -34,-26 -22,-8 C-14,4 -8,8 -6,12 L6,12 C8,8 14,4 22,-8 C34,-26 26,-52 0,-52Z" fill="#e0533f"/>
  <path d="M0,-52 C-12,-46 -16,-24 -8,12 L-6,12 C-14,-24 -10,-44 0,-52 M0,-52 C12,-46 16,-24 8,12 L6,12 C14,-24 10,-44 0,-52Z" fill="#f2b544"/><path d="M-3,-52 C-10,-40 -12,-20 -6,12 L6,12 C12,-20 10,-40 3,-52Z" fill="#fbf1da" opacity=".95"/>
  <path d="M-20,-30 C-24,-20 -20,-8 -12,2" stroke="#fff" stroke-width="3" opacity=".3" fill="none" stroke-linecap="round"/><path d="M-5,12 L-7,26 M5,12 L7,26" stroke="#6b4328" stroke-width="1.400"/><rect x="-9" y="26" width="18" height="11" rx="2" fill="url(#gWood)" stroke="#6b4328" stroke-width="1.200"/></g>`;
const tent = () => `${sh(34)}<path d="M-34,0 L0,-46 L34,0Z" fill="#e8c27a"/><path d="M-34,0 L0,-46 L-12,0Z" fill="#d49b4d"/><path d="M0,-46 L34,0 L12,0Z" fill="#f5d896"/><path d="M-8,0 L0,-26 L8,0Z" fill="#4a2f22"/><path d="M-34,0 L0,-46 L34,0" fill="none" stroke="#a8691a" stroke-width="1.800"/>
  <path d="M0,-46 L0,-62" stroke="#6b4328" stroke-width="2"/><path d="M0,-62 L16,-57 L0,-52Z" fill="#3f9fb8"/><path d="M-28,-4 L-40,4 M28,-4 L40,4" stroke="#8a5c36" stroke-width="1.600"/>`;
const signpost = () => `${sh(10)}<rect x="-2.500" y="-62" width="5" height="62" fill="#6b4328"/>
  <path d="M-4,-58 h28 l7,5 l-7,5 h-28z" fill="url(#gWood)" stroke="#7a4d2e" stroke-width="1"/><path d="M4,-44 h-26 l-7,5 l7,5 h26z" fill="url(#gWood)" stroke="#7a4d2e" stroke-width="1"/><path d="M-4,-30 h24 l6,4.500 l-6,4.500 h-24z" fill="url(#gWood)" stroke="#7a4d2e" stroke-width="1"/>
  <circle cx="12" cy="-53" r="2.200" fill="#e0533f"/><circle cx="-12" cy="-39" r="2.200" fill="#5b8fd1"/><circle cx="10" cy="-25.500" r="2.200" fill="#f2b544"/>`;
const lilypad = (c = '#6fb25a') => `<ellipse cx="0" cy="0" rx="9" ry="3.600" fill="${c}"/><path d="M0,0 L9,-1" stroke="#2d6a47" stroke-width="1"/>`;
const crystal = () => `<circle cx="0" cy="-16" r="28" fill="url(#gGlowV)"/><path d="M-12,0 L-8,-26 L-3,-4Z" fill="#b98cff"/><path d="M-4,0 L2,-40 L9,0Z" fill="#d2b0ff"/><path d="M6,0 L12,-22 L16,0Z" fill="#a47cf0"/><path d="M2,-40 L9,0 L4,-2Z" fill="#fff" opacity=".35"/>`;

const cloud = (c) => `<ellipse cx="0" cy="0" rx="26" ry="9" fill="${c}"/><ellipse cx="-12" cy="-6" rx="13" ry="10" fill="${c}"/><ellipse cx="6" cy="-10" rx="15" ry="12" fill="${c}"/><ellipse cx="18" cy="-4" rx="11" ry="8" fill="${c}"/>`;

export function sceneSVG(o = {}) {
  const { stage = 0, tod = 'day', decor = [], gear = {}, pip = 'idle', live = true, id = 'x' } = o;
  const P = PAL[tod]; const R = rng(11); const dark = tod === 'night';
  const E = (s, x, y, sc, inner, d = 0) => (!live && s > stage ? '' : `<g transform="translate(${x} ${y}) scale(${sc})"><g class="pl${live && s > stage ? ' off' : ''}" data-s="${s}" style="--d:${d}ms">${inner}</g></g>`);
  const D = (did, x, y, sc, inner) => { const on = decor.includes(did); return !live && !on ? '' : `<g transform="translate(${x} ${y}) scale(${sc})"><g class="pl${live && !on ? ' off' : ''}" data-d="${did}" style="--d:120ms">${inner}</g></g>`; };
  const [sx, sy] = P.sun;
  // stars
  let stars = ''; for (let i = 0; i < 46; i++) { const x = R() * 400, y = R() * 150, r = 0.5 + R() * 1.3; stars += `<circle class="tw" style="animation-delay:-${(R() * 4).toFixed(1)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff"/>`; }
  // pine silhouettes
  const treeline = (yb, hmin, hmax, step) => { let d = ''; for (let x = -10; x < 420; x += step) { const h = hmin + R() * (hmax - hmin), w = 7 + R() * 4; d += `M${(x - w).toFixed(0)},${yb} L${x.toFixed(0)},${(yb - h).toFixed(0)} L${(x + w).toFixed(0)},${yb}Z`; } return d; };
  // grass texture
  const blades = (col, n, y0, y1) => { let d = ''; for (let i = 0; i < n; i++) { const x = R() * 400, y = y0 + R() * (y1 - y0), h = 5 + R() * 10 + (y - y0) * 0.04; d += `M${x.toFixed(0)},${y.toFixed(0)} q${(R() * 3 - 1.5).toFixed(1)},${(-h * 0.6).toFixed(1)} ${(R() * 6 - 3).toFixed(1)},${(-h).toFixed(1)} q-3,${(h * 0.5).toFixed(1)} -2.500,${h.toFixed(1)}Z`; } return `<path d="${d}" fill="${col}"/>`; };
  const flies = Array.from({ length: stage >= 3 ? 20 : 12 }, () => { const x = 20 + R() * 360, y = 170 + R() * 150, d = (R() * 8).toFixed(1), du = (6 + R() * 7).toFixed(1); return `<g class="ff" style="animation-duration:${du}s;animation-delay:-${d}s"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="7" fill="url(#gGlow)"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1.600" fill="#fff8c8"/></g>`; }).join('');
  const petals = stage >= 3 ? Array.from({ length: 9 }, () => `<ellipse class="petal" style="animation-duration:${(9 + R() * 6).toFixed(1)}s;animation-delay:-${(R() * 12).toFixed(1)}s" cx="${(R() * 400).toFixed(0)}" cy="-10" rx="3.200" ry="1.800" fill="#ffc2d6"/>`).join('') : '';
  const spores = stage >= 4 ? Array.from({ length: 14 }, () => { const x = R() * 400; return `<circle class="spore" style="animation-duration:${(7 + R() * 6).toFixed(1)}s;animation-delay:-${(R() * 10).toFixed(1)}s" cx="${x.toFixed(0)}" cy="350" r="${(1.400 + R() * 1.800).toFixed(1)}" fill="${R() > 0.5 ? '#9ff6e2' : '#d8b8ff'}"/>`; }).join('') : '';
  const birds = stage >= 5 ? `<g class="birds" opacity=".75" stroke="${dark ? '#cfd8ff' : '#3a4a52'}" stroke-width="1.600" fill="none" stroke-linecap="round"><path d="M0,0 q4,-5 8,0 q4,-5 8,0"/><path d="M-20,12 q3,-4 6,0 q3,-4 6,0" /><path d="M24,10 q3,-4 6,0 q3,-4 6,0"/></g>` : '';
  const rainbow = stage >= 5 ? `<g class="pl${live && stage < 5 ? ' off' : ''}" data-s="5" style="--d:200ms;transform-origin:150px 250px" opacity="${dark ? 0.12 : 0.34}">${['#ff6b6b', '#ffb36b', '#ffe56b', '#7fd88f', '#6bb7ff', '#a78bfa'].map((c, i) => `<path d="M${20 + i * 6},252 A${130 - i * 6},${130 - i * 6} 0 0 1 ${280 - i * 6},252" stroke="${c}" stroke-width="6.500" fill="none"/>`).join('')}</g>` : '';
  const pipPos = 'translate(200 324) scale(.95)';

  return `<svg class="scene" xmlns="http://www.w3.org/2000/svg" data-tod="${tod}" data-stage="${stage}" viewBox="0 0 400 360" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Pip's habitat">
<defs>
 <linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[0]}"/><stop offset=".4" stop-color="${P.sky[1]}"/><stop offset=".72" stop-color="${P.sky[2]}"/><stop offset="1" stop-color="${P.sky[3]}"/></linearGradient>
 <radialGradient id="sun${id}"><stop offset="0" stop-color="${P.sun[2]}"/><stop offset=".3" stop-color="${P.glow}" stop-opacity=".7"/><stop offset="1" stop-color="${P.glow}" stop-opacity="0"/></radialGradient>
 <linearGradient id="far${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.far}"/><stop offset="1" stop-color="${P.haze}"/></linearGradient>
 <linearGradient id="mid${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.mid}"/><stop offset="1" stop-color="${P.haze}" stop-opacity=".9"/></linearGradient>
</defs>
<rect width="400" height="360" fill="url(#sky${id})"/>
<g opacity="${P.stars}">${stars}</g>
<circle cx="${sx}" cy="${sy}" r="${dark ? 70 : 96}" fill="url(#sun${id})"/>
${dark ? `<circle cx="${sx}" cy="${sy}" r="19" fill="${P.sun[2]}"/><circle cx="${sx - 6}" cy="${sy - 4}" r="3.500" fill="#d9d5bd"/><circle cx="${sx + 6}" cy="${sy + 6}" r="2.600" fill="#d9d5bd"/><circle cx="${sx + 7}" cy="${sy - 7}" r="1.800" fill="#d9d5bd"/>` : `<circle cx="${sx}" cy="${sy}" r="${tod === 'day' ? 17 : 21}" fill="${P.sun[2]}"/>`}
<g class="rays" style="transform-origin:${sx}px ${sy}px" opacity="${P.rays}">${[-34, -18, -4, 11, 26, 40].map((a, i) => { const r1 = ((a + 90) * Math.PI) / 180, r2 = ((a + 90 + 5.500) * Math.PI) / 180; return `<path d="M${sx},${sy} L${(sx + Math.cos(r1) * 520).toFixed(0)},${(sy + Math.sin(r1) * 520).toFixed(0)} L${(sx + Math.cos(r2) * 520).toFixed(0)},${(sy + Math.sin(r2) * 520).toFixed(0)}Z" fill="#fff6c8" opacity="${i % 2 ? 0.5 : 0.85}"/>`; }).join('')}</g>
<g class="cl" style="animation-duration:70s"><g transform="translate(54 62) scale(1)" opacity=".92">${cloud(P.cloud)}</g></g>
<g class="cl" style="animation-duration:95s;animation-delay:-30s"><g transform="translate(236 40) scale(.8)" opacity=".85">${cloud(P.cloud)}</g></g>
<g class="cl" style="animation-duration:80s;animation-delay:-50s"><g transform="translate(352 118) scale(.6)" opacity=".8">${cloud(P.cloud)}</g></g>
${birds ? `<g class="flock">${birds}</g>` : ''}
${rainbow}
<path d="M0,232 L0,176 C26,156 44,124 82,144 C108,158 124,122 160,102 C190,86 206,120 236,130 C268,142 288,106 322,114 C352,122 376,152 400,142 L400,232Z" fill="url(#far${id})"/>
<path d="M82,144 l-9,12 l7,-3 l5,6 l4,-7 l7,3z M160,102 l-10,15 l8,-4 l6,8 l5,-8 l8,4z M322,114 l-8,12 l6,-3 l5,5 l4,-6 l6,3z" fill="#fff" opacity="${dark ? 0.25 : 0.7}"/>
<rect y="150" width="400" height="90" fill="url(#gMist)" opacity="${dark ? 0.1 : 0.45}"/>
<path d="M0,238 C60,214 112,222 162,234 C222,248 272,212 332,218 C366,222 386,230 400,228 L400,270 L0,270Z" fill="url(#mid${id})"/>
<path d="${treeline(236, 18, 36, 13)}" fill="${P.pine}" opacity=".85"/>
<path d="${treeline(244, 14, 28, 17)}" fill="${P.pine}"/>
<path d="M0,262 C60,244 130,248 200,257 C270,266 340,242 400,250 L400,360 L0,360Z" fill="url(#gGround)"/>
<path d="M0,262 C60,244 130,248 200,257 C270,266 340,242 400,250" stroke="#e8ff9a" stroke-width="2.400" fill="none" opacity=".5"/>
<ellipse cx="200" cy="334" rx="112" ry="22" fill="#f0e2a8" opacity=".5"/><ellipse cx="200" cy="336" rx="72" ry="13" fill="#e8d596" opacity=".55"/>
${blades('#3f8f45', 70, 270, 360)}${blades('#8fcf5c', 60, 266, 356)}${blades('#c4e87a', 30, 280, 350)}
${E(0, 322, 316, 1, rock(17, 11))}${E(0, 340, 322, 0.8, rock(12, 8))}
${E(0, 62, 318, 0.9, stump())}
${E(0, 108, 332, 1, tuft())}${E(0, 276, 334, 1, tuft())}${E(0, 20, 330, 1.2, tuft())}${E(0, 376, 332, 1.2, tuft())}
${E(0, 150, 340, 0.9, flower('#fff4d8', '#f2b544'))}${E(0, 252, 342, 0.9, flower('#fff4d8', '#f2b544'))}${E(0, 296, 332, 0.8, flower('#ffffff', '#f2b544'))}

${E(2, 300, 250, 0.8, birch(), 120)}
${E(2, 66, 262, 1.05, tree('gLeafA'), 0)}
${E(2, 350, 262, 1.15, tree('gLeafB'), 150)}
${E(2, 112, 252, 0.7, tree('gLeafC'), 260)}
${E(3, 6, 292, 1.75, tree('gLeafB'), 0)}${E(3, 398, 294, 1.85, tree('gLeafA'), 160)}
${E(4, 140, 254, 1.05, giantTree(), 0)}
${E(5, -4, 252, 1, `<path d="M-24,0 L-24,-130 C-6,-142 28,-130 52,-104 L70,0Z" fill="url(#gCliff)"/><path d="M-24,-130 C-6,-142 28,-130 52,-104" stroke="#7fc15f" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M14,-124 C18,-90 10,-50 16,0" stroke="#eafcff" stroke-width="13" fill="none" opacity=".92"/><path class="fall" d="M14,-124 C18,-90 10,-50 16,0" stroke="#fff" stroke-width="5" fill="none" stroke-dasharray="10 12"/><ellipse class="mist" cx="16" cy="2" rx="30" ry="9" fill="#fff" opacity=".6"/>`, 100)}
${E(5, 138, 176, 1, treehouse(), 300)}
${E(5, 196, 160, 1, `<path d="M-52,-6 Q60,32 242,-14" stroke="#7a4d2e" stroke-width="3" fill="none"/><path d="M-52,6 Q60,44 242,0" stroke="#7a4d2e" stroke-width="3" fill="none"/>${Array.from({ length: 16 }, (_, i) => { const t = i / 15, x = -52 + t * 294, y = 6 + (1 - (2 * t - 1) ** 2) * 28 * 0.0 + Math.sin(t * Math.PI) * 31 - 6 * t; return `<rect x="${(x - 5).toFixed(0)}" y="${y.toFixed(0)}" width="11" height="3.600" rx="1" fill="url(#gWood)" transform="rotate(${((t - 0.5) * 8).toFixed(1)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`; }).join('')}`, 500)}
${E(5, 328, 120, 0.9, balloon(), 200)}

${E(1, 56, 316, 1, `<ellipse cx="0" cy="0" rx="44" ry="9" fill="url(#gSoil)"/><ellipse cx="0" cy="-2" rx="40" ry="6" fill="#8a6246" opacity=".7"/>`, 0)}
${[34, 52, 70, 88].map((x, i) => E(1, x, 316, 1 + (i % 2) * 0.12, sprout(), 150 + i * 160)).join('')}
${E(1, 340, 318, 1, `<ellipse cx="0" cy="0" rx="40" ry="8.500" fill="url(#gSoil)"/><ellipse cx="0" cy="-2" rx="36" ry="5.500" fill="#8a6246" opacity=".7"/>`, 0)}
${[322, 338, 354, 368].map((x, i) => E(1, x, 318, 1.1 - (i % 2) * 0.1, sprout(), 250 + i * 150)).join('')}
${E(1, 128, 330, 1, sign(), 100)}${E(1, 98, 334, 0.9, wateringCan(), 300)}
${E(1, 170, 340, 1, flower('#ff9fbd'), 400)}${E(1, 236, 344, 1, flower('#ffd45c', '#e0533f'), 520)}${E(1, 262, 338, 0.9, flower('#c9a2ff'), 640)}${E(1, 24, 340, 1, flower('#ff9fbd'), 560)}${E(1, 390, 342, 1, flower('#9fd0ff'), 700)}
${E(1, 150, 250, 1, `<g style="transform:translate(0,0)">${butterfly('#ffb36b')}</g>`, 800)}
${E(2, 150, 314, 1.1, bush(), 200)}${E(2, 266, 312, 1, bush(), 360)}
${E(2, 122, 336, 1, `<g transform="translate(0 0)">${mush()}</g><g transform="translate(14 3) scale(.7)">${mush('#f0a23a', false)}</g><g transform="translate(-12 3) scale(.6)">${mush()}</g>`, 300)}
${E(2, 372, 334, 1, fern(), 500)}${E(2, 30, 342, 1.1, fern(), 600)}
${E(3, 224, 336, 1, `<ellipse cx="0" cy="0" rx="8" ry="3" fill="url(#gRock)"/>`, 100)}${E(3, 240, 322, 1, `<ellipse cx="0" cy="0" rx="8" ry="3" fill="url(#gRock)"/>`, 200)}${E(3, 256, 310, 0.9, `<ellipse cx="0" cy="0" rx="8" ry="3" fill="url(#gRock)"/>`, 300)}
${E(3, 0, 0, 1, `<path d="M246,236 C268,254 282,268 292,288 C304,312 328,332 368,356" stroke="#5aa8a6" stroke-width="30" fill="none" stroke-linecap="round" opacity=".5"/><path d="M246,236 C268,254 282,268 292,288 C304,312 328,332 368,356" stroke="url(#gWater)" stroke-width="22" fill="none" stroke-linecap="round"/><path class="flow" d="M246,236 C268,254 282,268 292,288 C304,312 328,332 368,356" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="6 16" opacity=".85" stroke-linecap="round"/>`, 0)}
${E(3, 292, 292, 1, bridge(), 300)}
${E(3, 78, 280, 1, rosearch(), 200)}
${E(3, 330, 350, 1, `${lilypad()}<g transform="translate(14 -4)">${lilypad('#7fc15f')}</g>`, 500)}
${E(4, 100, 336, 1.1, glowMush(), 100)}${E(4, 116, 340, 0.8, glowMush('#c9a2ff', '#8a5fd0', 'gGlowV'), 250)}${E(4, 262, 330, 1, glowMush('#c9a2ff', '#8a5fd0', 'gGlowV'), 400)}${E(4, 280, 336, 0.8, glowMush(), 550)}${E(4, 12, 326, 1, crystal(), 300)}${E(4, 386, 330, 0.9, crystal(), 450)}
${E(5, 232, 296, 0.85, tent(), 200)}${E(5, 172, 336, 0.9, signpost(), 450)}

${D('lights', 200, 100, 1.1, lightsArt(190))}
${D('hammock', 40, 296, 0.95, DECOR_ART.hammock())}
${D('chimes', 380, 296, 0.9, DECOR_ART.chimes())}
${D('goldlantern', 18, 330, 0.9, DECOR_ART.goldlantern())}
${D('bench', 104, 304, 0.95, DECOR_ART.bench())}
${D('birdbath', 292, 334, 0.9, DECOR_ART.birdbath())}
${D('telescope', 336, 336, 0.95, DECOR_ART.telescope())}
${D('lantern', 154, 346, 0.95, DECOR_ART.lantern())}
${D('jar', 242, 346, 0.95, DECOR_ART.jar())}

<rect width="400" height="360" fill="${P.tint[0]}" opacity="${P.tint[1]}"/>
<circle class="pip-glow" cx="200" cy="268" r="${stage >= 4 ? 120 : 100}" fill="url(#gGlow)" opacity="${stage >= 4 ? 0.28 : 0.2}"/>
<g transform="${pipPos}"><g class="pip-host" data-gear='${JSON.stringify(gear || {})}'>${pipSVG(gear, pip)}</g></g>
${E(1, 190, 352, 1, `<g>${tuft()}</g>`, 0)}
<g class="ffs" opacity="${P.flies}">${flies}</g>
<g class="petals">${petals}</g><g class="spores">${spores}</g>
<rect width="400" height="360" fill="url(#gVig)"/>
</svg>`;
}

// Update a live scene in place: elements for new stages / decor grow in with CSS transitions.
export function applyScene(svg, { stage, decor, gear, state, preview }) {
  svg.dataset.stage = stage;
  svg.querySelectorAll('.pl[data-s]').forEach((e) => e.classList.toggle('off', +e.dataset.s > stage));
  svg.querySelectorAll('.pl[data-d]').forEach((e) => e.classList.toggle('off', !decor.includes(e.dataset.d)));
  const host = svg.querySelector('.pip-host'); const sig = JSON.stringify(gear || {});
  if (host && host.dataset.gear !== sig) { const cur = host.querySelector('.pip')?.dataset.state || 'idle'; host.innerHTML = pipSVG(gear, state || cur); host.dataset.gear = sig; }
  if (state) setPipState(svg, state);
}
export function setPipState(root, state) { root.querySelectorAll('.pip').forEach((p) => { p.dataset.state = state; }); }

// A standalone, self-contained SVG string (for the share-card canvas) including the shared gradients.
export function standaloneScene(o) {
  const s = sceneSVG({ ...o, live: false, id: 'c' });
  const css = '<style>.p-eyes-closed,.p-eyes-happy,.p-mouth-open,.p-book,.p-tea,.p-heart,.p-sparks{opacity:0}.pip[data-state=celebrate] .p-eyes-happy,.pip[data-state=celebrate] .p-mouth-open,.pip[data-state=celebrate] .p-sparks{opacity:1}</style>';
  return s.replace('<defs>', `${css}${defsSVG()}<defs>`);
}
