// Reward i is earned by clearing realm i.
export const rewards = {
  warrior: [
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
  warrior: ['⚔️', '🛡️', '🦺', '🧣', '👑', '🐉'],
  princess: ['🪄', '👗', '💎', '🧣', '👑', '🐉'],
};

/** Shows just the head and shoulders when passed as `viewBox` to avatar(). */
export const BUST_VIEWBOX = '54 10 72 72';

/**
 * SVG markup for the hero, layered with each earned reward. `id` prefixes the
 * gradient id so two avatars on one page don't share (and clash on) it.
 */
export function avatar(
  hero,
  earned,
  { id = 'hero', viewBox = '0 0 180 220' } = {},
) {
  const isWarrior = hero === 'warrior';
  const has = (reward) => earned.includes(reward);

  const cape = has(3)
    ? `<path d="M60 92Q90 82 120 92L148 190Q90 213 32 190Z" fill="${isWarrior ? '#aa3048' : '#8659cb'}" stroke="#eac478" stroke-width="2"/>`
    : '';
  const legs = `
    <path d="M67 149L62 191H82L90 153L98 191H118L113 149" fill="#4b6080"/>
    <path d="M62 185L56 200H84V185M98 185V200H126L118 185" fill="#594337"/>`;
  const longHair = isWarrior
    ? ''
    : '<path d="M60 45Q45 60 48 125Q90 140 132 125L123 59Q110 22 90 31Z" fill="#79492f"/>';
  const arms = `
    <path d="M65 98L43 120L36 145L49 151L67 123M115 98L137 120L144 145L131 151L113 123" fill="${isWarrior ? '#537d82' : '#aa82c9'}" stroke="#35495c" stroke-width="2"/>
    <circle cx="42" cy="146" r="8" fill="#e9bc95"/>
    <circle cx="138" cy="146" r="8" fill="#e9bc95"/>`;
  // Warrior: tunic that turns to metal with the silver armor (reward 2).
  // Princess: gown that changes colour with the royal dress (reward 1).
  const body = isWarrior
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
    : isWarrior
      ? '<path d="M58 57L53 40Q56 12 90 11Q124 12 127 40L122 57L110 47V36H70V47Z" fill="#e5bb53" stroke="#977032" stroke-width="2"/>'
      : `
    <path d="M62 37L58 13L76 23L90 6L104 23L122 13L118 37Z" fill="#f0c45c" stroke="#a57736"/>
    <circle cx="90" cy="24" r="5" fill="#ee8ccd"/>`;
  const weapon = !has(0)
    ? ''
    : isWarrior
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
    isWarrior && has(1)
      ? `
    <path d="M17 116Q40 103 62 116L59 147Q55 164 40 175Q23 164 20 147Z" fill="#436ca1" stroke="#edc976" stroke-width="4"/>
    <path d="M40 119V160M25 139H55" stroke="#edc976" stroke-width="4"/>`
      : '';
  const necklace =
    !isWarrior && has(2)
      ? `
    <path d="M76 96Q90 117 104 96" fill="none" stroke="#ffdc7c" stroke-width="3"/>
    <path d="M90 104L97 113L90 122L83 113Z" fill="#83e5ec"/>`
      : '';
  const dragon = has(5)
    ? `
    <g transform="translate(125 163)">
      <path d="M3 10L-7 -12L15 -2L26 -18L31 10Z" fill="#7bc399" stroke="#356e60"/>
      <ellipse cx="17" cy="18" rx="17" ry="14" fill="#65b984"/>
      <circle cx="21" cy="2" r="13" fill="#8bd5a2"/>
      <path d="M10 -7L9 -16L18 -10M26 -10L32 -17L32 -6" fill="#eac36d"/>
      <circle cx="26" cy="0" r="3" fill="#293b35"/>
      <path d="M6 23Q-18 26 -9 13" fill="none" stroke="#65b984" stroke-width="6"/>
    </g>`
    : '';

  // Layers are drawn back to front.
  return `<svg viewBox="${viewBox}" role="img" aria-label="${hero} with ${earned.length} rewards">
    <defs>
      <linearGradient id="${id}-metal"><stop stop-color="#e2eff8"/><stop offset="1" stop-color="#718ba8"/></linearGradient>
    </defs>
    <circle cx="90" cy="100" r="82" fill="#b18cf2" opacity=".1"/>
    <ellipse cx="90" cy="204" rx="60" ry="8" fill="#101929"/>
    ${cape}${legs}${longHair}${arms}${body}${head}${headwear}${weapon}${shield}${necklace}${dragon}
  </svg>`;
}
