// All art is inline SVG drawn by code: card icons, enemy silhouettes and
// the archivist. No image files, no network — the dossier stays honest.

const ICONS = {
  sword: '<path d="M6 18 L16 4 l2-1 -1 3 L8 19 Z M5 15 l4 4 M3 21 l3-3" />',
  shield: '<path d="M12 3 l7 2 v6 c0 5-3 8-7 10 C8 19 5 16 5 11 V5 Z" />',
  flame: '<path d="M12 3 c1 4-4 6-4 10 a4.5 4.5 0 0 0 9 0 c0-2-1-3-2-5 0 2-1 2-1 2 C14 7 13 5 12 3Z" />',
  book: '<path d="M5 4 h11 a3 3 0 0 1 3 3 v13 H8 a3 3 0 0 1-3-3 Z M5 17 a3 3 0 0 1 3-3 h11" />',
  quill: '<path d="M20 4 C12 5 6 11 5 19 l-1 1 M20 4 c0 8-5 13-12 14 M5 19 C8 13 13 8 19 5" />',
  ribbon: '<path d="M8 3 h8 v18 l-4-4-4 4 Z" />',
  seal: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>',
  bell: '<path d="M6 16 a6 6 0 0 1 12 0 l2 4 H4 Z M10 21 a2 2 0 0 0 4 0" />',
  smoke: '<path d="M7 20 c-3-2-3-6 0-8 M12 21 c-3-3-3-7 0-10 M17 20 c-3-2-3-6 0-8" />',
  storm: '<path d="M4 8 c4-3 12-3 16 0 M5 13 c4-3 10-3 14 0 M7 18 c3-2 7-2 10 0" />',
  spark: '<path d="M12 3 v5 M12 16 v5 M3 12 h5 M16 12 h5 M6 6 l3 3 M15 15 l3 3 M18 6 l-3 3 M9 15 l-3 3" />',
  twig: '<path d="M12 21 V9 M12 13 C9 13 7 11 7 8 M12 10 c3 0 5-2 5-5" />',
  lash: '<path d="M4 20 C10 14 8 8 14 5 c3-1 6 0 6 3 c0 4-6 4-8 1" />',
  fan: '<path d="M12 20 L4 8 a10 10 0 0 1 16 0 Z M12 20 L8 6 M12 20 V5 M12 20 l4-14" />',
  ink: '<path d="M7 21 h10 M9 21 v-6 h6 v6 M10 15 V9 h4 v6 M12 9 V5" />',
  heart: '<path d="M12 20 C6 15 4 12 4 9 a4 4 0 0 1 8-1 a4 4 0 0 1 8 1 c0 3-2 6-8 11Z" />',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M12 7 v10 M9 9.5 c0-1 6-1 6 1.5 c0 3-6 1.5-6 4 c0 2.5 6 2.5 6 1" />',
  eye: '<path d="M3 12 c3-5 15-5 18 0 c-3 5-15 5-18 0Z"/><circle cx="12" cy="12" r="3"/>',
  page: '<path d="M7 3 h7 l5 5 v13 H7 Z M14 3 v5 h5 M10 13 h6 M10 17 h6" />',
  lens: '<circle cx="11" cy="11" r="6"/><path d="M16 16 l5 5" />',
  candle: '<path d="M9 21 v-9 h6 v9 M12 12 c-2-2 0-4 0-6 c2 2 2 4 0 6Z" />',
  pouch: '<path d="M9 8 h6 l2 11 a2 2 0 0 1-2 2 H9 a2 2 0 0 1-2-2 Z M9 8 c0-3 6-3 6 0" />',
  crane: '<path d="M3 15 L12 6 l3 8 6-3-6 6 H8 Z M12 6 v11" />',
  cup: '<path d="M5 9 h11 v6 a5 5 0 0 1-5 5 h-1 a5 5 0 0 1-5-5 Z M16 10 h2 a3 3 0 0 1 0 6 h-2" />',
  key: '<circle cx="8" cy="14" r="5"/><path d="M12 10 L20 3 M17 6 l3 3 M14 9 l2 2" />',
  flask: '<path d="M10 3 h4 M11 3 v6 l-5 9 a2 2 0 0 0 2 3 h8 a2 2 0 0 0 2-3 l-5-9 V3 M8 15 h8" />',
  skull: '<path d="M12 3 a8 8 0 0 1 8 8 c0 3-2 4-2 7 H6 c0-3-2-4-2-7 a8 8 0 0 1 8-8Z"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/>',
  fire: '<path d="M5 21 h14 M7 21 l3-5 M17 21 l-3-5 M12 15 c-3-3 1-5 0-9 c3 3 5 5 3 9" />',
  chest: '<path d="M4 10 h16 v10 H4 Z M4 10 a8 5 0 0 1 16 0 M10 14 h4 v4 h-4 Z" />',
  crown: '<path d="M4 18 L3 8 l6 4 3-7 3 7 6-4-1 10 Z M4 21 h16" />',
  up: '<path d="M12 20 V5 M6 11 l6-6 6 6" />',
  plus: '<path d="M12 5 v14 M5 12 h14" />',
};
export function icon(name, cls = 'ic') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.spark}</svg>`;
}

// Enemy silhouettes: bold shapes with glowing eyes, tinted per enemy.
export function enemyArt(art, hue) {
  const eye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff7d6"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#1a0f0a"/>`;
  const bodies = {
    mite: `<ellipse cx="100" cy="128" rx="62" ry="44" fill="${hue}"/><circle cx="100" cy="84" r="34" fill="${hue}"/>
      <path d="M72 62 L52 30 M128 62 L148 30" stroke="${hue}" stroke-width="9" stroke-linecap="round"/>
      <path d="M48 140 l-26 18 M152 140 l26 18 M58 160 l-18 20 M142 160 l18 20" stroke="${hue}" stroke-width="10" stroke-linecap="round"/>
      ${eye(86, 82)}${eye(114, 82)}<path d="M84 104 q16 10 32 0" stroke="#1a0f0a" stroke-width="5" fill="none"/>`,
    imp: `<path d="M100 40 q44 26 38 84 q-4 44-38 52 q-34-8-38-52 q-6-58 38-84Z" fill="${hue}"/>
      <path d="M66 52 L44 14 l34 18 M134 52 l22-38-34 18" fill="${hue}"/>
      <path d="M138 150 q34 6 30-30" stroke="${hue}" stroke-width="10" fill="none" stroke-linecap="round"/>
      ${eye(82, 96, 6)}${eye(118, 96, 6)}<path d="M78 128 q22 14 44 0 l-8 12-8-9-7 10-7-10-8 9Z" fill="#fff7d6"/>`,
    golem: `<rect x="52" y="66" width="96" height="104" rx="16" fill="${hue}"/>
      <rect x="70" y="26" width="60" height="48" rx="12" fill="${hue}"/>
      <rect x="18" y="80" width="34" height="84" rx="14" fill="${hue}"/><rect x="148" y="80" width="34" height="84" rx="14" fill="${hue}"/>
      <path d="M60 110 h80 M60 140 h80" stroke="rgba(0,0,0,.25)" stroke-width="6"/>
      ${eye(86, 50, 5)}${eye(114, 50, 5)}<rect x="84" y="62" width="32" height="6" rx="3" fill="#1a0f0a"/>`,
    wraith: `<path d="M100 22 q52 14 48 76 l-6 74-18-20-12 22-12-22-12 22-12-22-18 20-6-74 q-4-62 48-76Z" fill="${hue}" opacity=".92"/>
      <ellipse cx="100" cy="82" rx="30" ry="36" fill="rgba(20,10,40,.55)"/>
      ${eye(86, 76, 6)}${eye(114, 76, 6)}<ellipse cx="100" cy="108" rx="9" ry="14" fill="#140a28"/>`,
    knight: `<path d="M100 18 q40 10 38 52 l-4 106 H66 L62 70 q-2-42 38-52Z" fill="${hue}"/>
      <path d="M100 18 q6-14 24-16 q-4 12-14 18" fill="#ef4444"/>
      <rect x="76" y="58" width="48" height="10" rx="5" fill="#1a0f0a"/>
      <path d="M138 84 l34 66-30 10-16-52Z" fill="rgba(0,0,0,.28)"/>
      <path d="M62 92 L30 150" stroke="${hue}" stroke-width="13" stroke-linecap="round"/>
      <circle cx="100" cy="112" r="13" fill="#fff7d6"/><path d="M100 100 q8 10 0 22 q-8-12 0-22" fill="#f97316"/>`,
    serpent: `<path d="M34 176 q10-70 66-76 q52-6 56-52" stroke="${hue}" stroke-width="34" fill="none" stroke-linecap="round"/>
      <ellipse cx="158" cy="44" rx="30" ry="22" fill="${hue}" transform="rotate(-18 158 44)"/>
      <path d="M182 40 l22-6 M182 50 l20 4" stroke="#ef4444" stroke-width="5" stroke-linecap="round"/>
      ${eye(150, 36, 5)}<path d="M40 150 q30 14 62 2" stroke="rgba(0,0,0,.3)" stroke-width="7" fill="none"/>`,
    cataloguer: `<path d="M100 30 q46 8 44 66 l-4 80 H60 L56 96 q-2-58 44-66Z" fill="${hue}"/>
      <rect x="58" y="14" width="84" height="18" rx="6" fill="rgba(0,0,0,.35)"/>
      <circle cx="80" cy="78" r="17" fill="none" stroke="#fff7d6" stroke-width="5"/><circle cx="122" cy="78" r="17" fill="none" stroke="#fff7d6" stroke-width="5"/>
      ${eye(80, 78, 4)}${eye(122, 78, 4)}
      <rect x="70" y="118" width="62" height="44" rx="5" fill="#fff7d6"/><path d="M78 130 h46 M78 142 h46 M78 154 h30" stroke="#9a3412" stroke-width="5"/>`,
    brute: `<ellipse cx="100" cy="116" rx="66" ry="70" fill="${hue}"/>
      <circle cx="100" cy="44" r="30" fill="${hue}"/>
      <path d="M40 96 L8 140 M160 96 l32 44" stroke="${hue}" stroke-width="22" stroke-linecap="round"/>
      <path d="M58 96 q42 22 84 0 M56 128 q44 22 88 0" stroke="rgba(0,0,0,.3)" stroke-width="8" fill="none"/>
      ${eye(86, 42, 5)}${eye(114, 42, 5)}<path d="M76 64 q24-10 48 0 l-6 12-10-7-8 9-8-9-10 7Z" fill="#fff7d6"/>`,
    index: `<path d="M46 20 h92 l18 22 v140 H46 Z" fill="${hue}"/>
      <path d="M46 20 v162 M138 20 v22 h18" stroke="rgba(0,0,0,.35)" stroke-width="7" fill="none"/>
      <path d="M66 66 h64 M66 92 h64 M66 118 h44" stroke="#fff7d6" stroke-width="8" stroke-linecap="round"/>
      ${eye(84, 44, 6)}${eye(116, 44, 6)}
      <path d="M156 96 q30 10 22 44 M46 110 q-28 16-16 46" stroke="${hue}" stroke-width="16" fill="none" stroke-linecap="round"/>
      <path d="M100 8 q10 14 0 26 q-12-12 0-26" fill="#fbbf24"/>`,
  };
  return `<svg class="enemy-svg" viewBox="0 0 200 200" aria-hidden="true">${bodies[art] || bodies.imp}</svg>`;
}

export function playerArt() {
  return `<svg class="player-svg" viewBox="0 0 200 220" aria-hidden="true">
    <path d="M100 26 q40 8 40 58 l6 118 H54 L60 84 q0-50 40-58Z" fill="#31556e"/>
    <path d="M100 26 q40 8 40 58 l2 34 H58 l2-34 q0-50 40-58Z" fill="#3f6d8c"/>
    <circle cx="100" cy="76" r="27" fill="#f2c99a"/>
    <path d="M70 66 q30-30 60 0 l-4-22 q-26-14-52 0Z" fill="#7c4a21"/>
    <circle cx="90" cy="76" r="3.4" fill="#241408"/><circle cx="110" cy="76" r="3.4" fill="#241408"/>
    <path d="M90 92 q10 6 20 0" stroke="#8a5a33" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M62 118 L30 168 M140 112 l34-34" stroke="#31556e" stroke-width="19" stroke-linecap="round"/>
    <rect x="158" y="44" width="9" height="42" rx="4" fill="#a16207"/>
    <path d="M162 18 q13 15 0 30 q-14-15 0-30Z" fill="#fbbf24"/>
    <circle cx="162" cy="36" r="17" fill="#f59e0b" opacity=".28"/>
    <rect x="72" y="128" width="56" height="42" rx="5" fill="#8a3324"/>
    <path d="M100 128 v42 M80 140 h14 M106 140 h14 M80 152 h14 M106 152 h14" stroke="#fde68a" stroke-width="4"/>
    <path d="M54 202 h92" stroke="#1e3a4c" stroke-width="10" stroke-linecap="round"/>
  </svg>`;
}
