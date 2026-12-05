// Reward i is earned by clearing realm i.
export const rewards = {
  prince: [
    'Iron sword',
    'Oak shield',
    'Silver armor',
    'Royal cape',
    'Golden helmet',
    'Dragon companion',
  ],
  princess: [
    'Crystal wand',
    'Royal dress',
    'Jeweled necklace',
    'Magic cape',
    'Golden tiara',
    'Dragon companion',
  ],
};

export const icons = {
  prince: ['⚔️', '🛡️', '🦺', '🧣', '👑', '🐉'],
  princess: ['🪄', '👗', '💎', '🧣', '👑', '🐉'],
};

/**
 * Where the dragon's head is drawn in each pose, in avatar coordinates. The
 * victory parade aims the dragon's sneeze from here.
 */
export const DRAGON_HEAD = {
  shoulder: { x: 32, y: 66, scale: 1.05 },
  ride: { x: 148, y: 82, scale: 0.9 },
};
const placeHead = ({ x, y, scale }) => `translate(${x} ${y}) scale(${scale})`;

/** Shows just the head and shoulders when passed as `viewBox` to avatar(). */
export const BUST_VIEWBOX = '54 10 72 72';

/**
 * SVG markup for the hero, layered with each earned reward. `id` prefixes the
 * gradient id so two avatars on one page don't share (and clash on) it.
 * `dragonPose` ('shoulder' or 'ride') places the dragon once it's earned.
 */
export function avatar(
  hero,
  earned,
  { id = 'hero', viewBox = '0 0 180 220', dragonPose = 'shoulder' } = {},
) {
  const isPrince = hero === 'prince';
  const has = (reward) => earned.includes(reward);

  const cape = has(3)
    ? `<path d="M60 92Q90 82 120 92L148 190Q90 213 32 190Z" fill="${isPrince ? '#aa3048' : '#8659cb'}" stroke="#eac478" stroke-width="2"/>`
    : '';
  const legs = `
    <path d="M67 149L62 191H82L90 153L98 191H118L113 149" fill="#4b6080"/>
    <path d="M62 185L56 200H84V185M98 185V200H126L118 185" fill="#594337"/>`;
  const longHair = isPrince
    ? ''
    : '<path d="M60 45Q45 60 48 125Q90 140 132 125L123 59Q110 22 90 31Z" fill="#79492f"/>';
  const arms = `
    <path d="M65 98L43 120L36 145L49 151L67 123M115 98L137 120L144 145L131 151L113 123" fill="${isPrince ? '#537d82' : '#aa82c9'}" stroke="#35495c" stroke-width="2"/>
    <circle cx="42" cy="146" r="8" fill="#e9bc95"/>
    <circle cx="138" cy="146" r="8" fill="#e9bc95"/>`;
  // Prince: tunic that turns to metal with the silver armor (reward 2).
  // Princess: gown that changes color with the royal dress (reward 1).
  const body = isPrince
    ? `
    <path d="M65 94H115L126 151L91 165L54 151Z" fill="${has(2) ? `url(#${id}-metal)` : '#588b86'}" stroke="#334c5f" stroke-width="2"/>
    <path d="M58 141H122V151H58Z" fill="#6b4937"/>
    <rect x="83" y="139" width="15" height="14" rx="2" fill="#e6bc5f"/>`
    : `
    <path d="M67 95Q90 104 113 95L106 126L133 192Q90 207 47 192L74 126Z" fill="${has(1) ? '#b875d5' : '#719cc5'}" stroke="#554776" stroke-width="2"/>
    <path d="M74 126H106L111 137H69Z" fill="#e9bc75"/>`;
  const head = `
    <rect x="81" y="79" width="18" height="21" rx="7" fill="#dba780"/>
    <rect x="61" y="33" width="58" height="56" rx="26" fill="#f1c8a1" stroke="#a36f53"/>
    <path d="M61 58Q50 27 82 24Q111 16 124 46L116 59L111 40Q97 49 73 42L67 58Z" fill="#674530"/>
    <ellipse cx="78" cy="62" rx="3" ry="4" fill="#293a46"/>
    <ellipse cx="102" cy="62" rx="3" ry="4" fill="#293a46"/>
    <path d="M82 75Q90 82 98 75" fill="none" stroke="#9b5046" stroke-width="2"/>`;
  const headwear = !has(4)
    ? ''
    : isPrince
      ? '<path d="M58 57L53 40Q56 12 90 11Q124 12 127 40L122 57L110 47V36H70V47Z" fill="#e5bb53" stroke="#977032" stroke-width="2"/>'
      : `
    <path d="M62 37L58 13L76 23L90 6L104 23L122 13L118 37Z" fill="#f0c45c" stroke="#a57736"/>
    <circle cx="90" cy="24" r="5" fill="#ee8ccd"/>`;
  const weapon = !has(0)
    ? ''
    : isPrince
      ? `
    <g transform="rotate(16 140 143)">
      <path d="M136 137V59L143 47L150 59V137Z" fill="url(#${id}-metal)"/>
      <rect x="127" y="132" width="32" height="7" rx="3" fill="#e6b65b"/>
      <rect x="139" y="139" width="8" height="24" rx="3" fill="#76533b"/>
    </g>`
      : `
    <path d="M140 147V72" stroke="#d5ad63" stroke-width="6"/>
    <path d="M140 54L146 66L159 68L149 77L151 90L140 84L129 90L131 77L121 68L134 66Z" fill="#b7f2ff" stroke="#ebcd7c"/>`;
  const shield =
    isPrince && has(1)
      ? `
    <path d="M17 116Q40 103 62 116L59 147Q55 164 40 175Q23 164 20 147Z" fill="#436ca1" stroke="#edc976" stroke-width="4"/>
    <path d="M40 119V160M25 139H55" stroke="#edc976" stroke-width="4"/>`
      : '';
  const necklace =
    !isPrince && has(2)
      ? `
    <path d="M76 96Q90 117 104 96" fill="none" stroke="#ffdc7c" stroke-width="3"/>
    <path d="M90 104L97 113L90 122L83 113Z" fill="#83e5ec"/>`
      : '';
  const lowerBody = isPrince ? '#4b6080' : has(1) ? '#b875d5' : '#719cc5';
  const heroLayers = (dragonHead = '') =>
    `${cape}${legs}${longHair}${dragonHead}${arms}${body}${head}${headwear}${weapon}${shield}${necklace}`;

  let layers = heroLayers();
  let shadow = 60;
  if (has(5) && dragonPose === 'ride') {
    // The hero shrinks and moves back to sit in the saddle; the dragon's body
    // is drawn over the hero's legs so they look tucked in at its sides, and
    // anything hanging below the saddle is clipped off.
    shadow = 78;
    layers = `
    ${dragonWing('translate(-6 4)')}
    <path d="M30 142Q2 152 6 180Q10 198 28 194" fill="none" stroke="${SCALES}" stroke-width="8" stroke-linecap="round"/>
    <path d="M26 186L42 194L24 204Z" fill="${SCALES}" stroke="${EDGE}" stroke-width="2"/>
    <clipPath id="${id}-saddle"><rect x="-20" y="-20" width="220" height="162"/></clipPath>
    <g clip-path="url(#${id}-saddle)"><g transform="translate(68 122) scale(.7) translate(-90 -150)">${layers}</g></g>
    ${dragonLeg(46, 150)}${dragonLeg(130, 148)}
    <path d="M24 140Q28 120 70 120Q120 116 146 126Q162 136 152 150Q140 160 122 156Q94 149 68 157Q36 164 24 140Z" fill="${SCALES}" stroke="${EDGE}" stroke-width="2"/>
    <path d="M150 150Q138 159 122 156Q94 149 68 157L66 152Q94 144 122 150Q138 152 148 144Z" fill="${BELLY}"/>
    <path d="M30 150Q32 132 50 134Q64 140 58 156" fill="none" stroke="${EDGE}" stroke-width="2"/>
    <path d="M40 122L44 110L50 120L56 108L62 119M100 117L106 105L112 116L118 106L124 119" fill="${EDGE}"/>
    <path d="M48 121Q70 128 94 121L90 146Q70 152 52 146Z" fill="#a8323e" stroke="#eac478" stroke-width="2"/>
    <path d="M64 120L70 148" stroke="${lowerBody}" stroke-width="10" stroke-linecap="round"/>
    <path d="M62 146H78L76 154H60Z" fill="#594337"/>
    <path d="M136 138Q160 124 148 100" fill="none" stroke="${SCALES}" stroke-width="18" stroke-linecap="round"/>
    <path d="M142 138Q154 126 146 110" fill="none" stroke="${BELLY}" stroke-width="5" stroke-linecap="round"/>
    ${dragonHead(placeHead(DRAGON_HEAD.ride))}`;
  } else if (has(5)) {
    // Perched behind the hero: wings spread wide, tail curling out at the
    // side, head peering over the hero's left shoulder (in front of long
    // hair, behind the arm).
    layers = `
    ${dragonWing()}${dragonWing('matrix(-1 0 0 1 180 0)')}
    <path d="M112 176Q166 190 166 150Q166 128 150 126" fill="none" stroke="${SCALES}" stroke-width="11" stroke-linecap="round"/>
    <path d="M150 118L140 132L156 134Z" fill="${SCALES}" stroke="${EDGE}" stroke-width="2"/>
    <path d="M78 112Q46 108 36 86" fill="none" stroke="${SCALES}" stroke-width="18" stroke-linecap="round"/>
    ${heroLayers(dragonHead(placeHead(DRAGON_HEAD.shoulder)))}`;
  }

  // Layers are drawn back to front.
  return `<svg viewBox="${viewBox}" role="img" aria-label="${label(hero, earned, dragonPose)}">
    <defs>
      <linearGradient id="${id}-metal"><stop stop-color="#e2eff8"/><stop offset="1" stop-color="#718ba8"/></linearGradient>
    </defs>
    <circle cx="90" cy="100" r="82" fill="#b18cf2" opacity=".1"/>
    <ellipse cx="90" cy="204" rx="${shadow}" ry="8" fill="#101929"/>
    ${layers}
  </svg>`;
}

function label(hero, earned, dragonPose) {
  const text = `${hero} with ${earned.length} rewards`;
  if (!earned.includes(5)) return text;
  return dragonPose === 'ride'
    ? `${text}, riding the dragon`
    : `${text}, the dragon looking over their shoulder`;
}

const SCALES = '#2f8a5b';
const EDGE = '#17523a';
const BELLY = '#d9b45a';

/**
 * A snarling, front-facing dragon head centered on (0, 0), about 64 wide
 * with its horns. `transform` places it.
 */
function dragonHead(transform) {
  return `
    <g transform="${transform}">
      <path d="M-13 -15Q-24 -30 -32 -36Q-17 -33 -6 -20ZM13 -15Q24 -30 32 -36Q17 -33 6 -20Z" fill="#efe0b5" stroke="#8b7a4e"/>
      <path d="M-20 -8L-31 -14L-24 0ZM20 -8L31 -14L24 0Z" fill="${EDGE}"/>
      <path d="M-21 -6Q-22 -24 0 -25Q22 -24 21 -6L17 10Q0 20 -17 10Z" fill="${SCALES}" stroke="${EDGE}" stroke-width="2"/>
      <path d="M-14 13Q0 30 14 13Q0 21 -14 13Z" fill="#7a1d24"/>
      <path d="M-12 13L-10 21L-7 15ZM12 13L10 21L7 15ZM-4 16L-2 20L0 16L2 20L4 16Z" fill="#fffbe8"/>
      <ellipse cx="0" cy="8" rx="13" ry="8" fill="#47a873" stroke="${EDGE}"/>
      <ellipse cx="-5" cy="7" rx="2" ry="1.4" fill="#0f2a1e"/>
      <ellipse cx="5" cy="7" rx="2" ry="1.4" fill="#0f2a1e"/>
      <path d="M-17 -7Q-11 -13 -4 -6Q-11 -3 -17 -7ZM17 -7Q11 -13 4 -6Q11 -3 17 -7Z" fill="#ffd23f" stroke="#7a4a10" stroke-width=".8"/>
      <ellipse cx="-10" cy="-7" rx="1.2" ry="3" fill="#1a1208"/>
      <ellipse cx="10" cy="-7" rx="1.2" ry="3" fill="#1a1208"/>
      <path d="M-20 -14L-3 -9M20 -14L3 -9" stroke="${EDGE}" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="-9" cy="-1" r="2.5" fill="#c9d3d8" opacity=".6"/>
      <circle cx="-13" cy="-6" r="3.5" fill="#c9d3d8" opacity=".4"/>
      <circle cx="9" cy="-1" r="2.5" fill="#c9d3d8" opacity=".6"/>
      <circle cx="13" cy="-6" r="3.5" fill="#c9d3d8" opacity=".4"/>
    </g>`;
}

/** A spread bat wing rooted behind the hero's left shoulder. */
function dragonWing(transform = '') {
  return `
    <g transform="${transform}">
      <path d="M82 110L14 22Q22 46 20 60Q8 56 2 62Q14 72 16 86Q6 86 2 94Q22 98 34 112Z" fill="#3c6f58" stroke="${EDGE}" stroke-width="2"/>
      <path d="M82 110L20 60M82 110L16 86" stroke="${EDGE}" stroke-width="2"/>
    </g>`;
}

/** A lean leg with three claws, from (x, y) inside the body to the ground. */
function dragonLeg(x, y) {
  return `
    <path d="M${x - 9} ${y}H${x + 9}L${x + 5} 196H${x - 5}Z" fill="${SCALES}" stroke="${EDGE}" stroke-width="2"/>
    <path d="M${x - 6} 196l-3 6l6 -2M${x} 196l0 7l4 -6M${x + 5} 196l4 6l0 -6" fill="#efe0b5" stroke="#efe0b5" stroke-width="2"/>`;
}
