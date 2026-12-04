// Illustrated scenes for each realm, drawn as inline SVG (no image files).
// Each scene is 400×200. The same drawing is used full size on the arrival
// card and cropped to a strip for the banner above the puzzle.

export const realmStories = [
  'Fireflies light a winding path between the whispering pines. Every glow hides a number.',
  'Deep underground, glowing crystals hum with secret sums.',
  'Two crystal spires share a single bridge. What they share is the key.',
  'Carry a bundle of numbers across the misty bridge to the far cliff.',
  'In the enchanted palace, matching letters always guard matching treasure.',
  'Paths fan out across Dragon Mountain. Only a true hero can untangle them.',
];

// Small deterministic random generator, so stars and sparkles land in the
// same places every time a scene is drawn.
function seeded(seed) {
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
}

function stars(seed, count, maxY, color = '#fff8e0') {
  const random = seeded(seed);
  let markup = '';
  for (let i = 0; i < count; i++) {
    const x = Math.round(random() * 400);
    const y = Math.round(random() * maxY);
    const r = (0.6 + random() * 0.9).toFixed(1);
    const opacity = (0.4 + random() * 0.5).toFixed(2);
    markup += `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${opacity}"/>`;
  }
  return markup;
}

function sky(id, stops) {
  const stopMarkup = stops
    .map(
      (color, i) =>
        `<stop offset="${i / (stops.length - 1)}" stop-color="${color}"/>`,
    )
    .join('');
  return `<defs><linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1">${stopMarkup}</linearGradient></defs>
    <rect width="400" height="200" fill="url(#${id}-sky)"/>`;
}

const glow = (x, y, r, color, opacity = 0.25) =>
  `<circle cx="${x}" cy="${y}" r="${r * 2.6}" fill="${color}" opacity="${opacity}"/>` +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;

// A pine of three stacked tiers with a short trunk.
function pine(x, base, height, width, color) {
  let markup = `<rect x="${x - width * 0.1}" y="${base - height * 0.16}" width="${width * 0.2}" height="${height * 0.16}" fill="#2e2019"/>`;
  for (let tier = 0; tier < 3; tier++) {
    const top = base - height + tier * height * 0.25;
    const bottom = top + height * 0.42;
    const half = width * (0.55 + 0.2 * tier);
    markup += `<path d="M${x} ${top}L${x - half} ${bottom}H${x + half}Z" fill="${color}"/>`;
  }
  return markup;
}

// A crystal shard leaning by `tilt` degrees, with a lighter facet.
function crystal(x, base, height, width, color, tilt = 0) {
  const shoulder = base - height * 0.72;
  return `<g transform="rotate(${tilt} ${x} ${base})">
    <path d="M${x - width} ${base}L${x - width * 0.8} ${shoulder}L${x} ${base - height}L${x + width * 0.8} ${shoulder}L${x + width} ${base}Z" fill="${color}"/>
    <path d="M${x} ${base - height}L${x + width * 0.8} ${shoulder}L${x + width} ${base}H${x}Z" fill="#fff" opacity=".28"/>
  </g>`;
}

// A slender crystal spire with a glowing tip and lit windows.
function spire(x, base, top, id) {
  return `<path d="M${x - 15} ${base}L${x - 9} ${base - 70}L${x - 5} ${top + 22}L${x} ${top}L${x + 5} ${top + 22}L${x + 9} ${base - 70}L${x + 15} ${base}Z" fill="url(#${id}-spire)" stroke="#d8ecff" stroke-width=".8"/>
    <rect x="${x - 2.5}" y="${top + 40}" width="5" height="8" rx="2.5" fill="#ffe7a3"/>
    <rect x="${x - 3}" y="${top + 66}" width="6" height="9" rx="3" fill="#ffe7a3"/>
    ${glow(x, top, 3.5, '#fff1c2', 0.3)}`;
}

function onionTower(x, y, width, height) {
  const half = width / 2;
  return `<rect x="${x - half}" y="${y}" width="${width}" height="${height}" fill="#d9ccb0"/>
    <path d="M${x - half - 3} ${y}C${x - half - 6} ${y - 16} ${x} ${y - 20} ${x} ${y - 36}C${x} ${y - 20} ${x + half + 6} ${y - 16} ${x + half + 3} ${y}Z" fill="#8f7bd6"/>
    <path d="M${x} ${y - 36}V${y - 50}" stroke="#f2c46b" stroke-width="1.5"/>
    <path d="M${x} ${y - 50}L${x + 12} ${y - 46}L${x} ${y - 42}Z" fill="#e0607e"/>
    <rect x="${x - 4}" y="${y + 18}" width="8" height="12" rx="4" fill="#ffd98a"/>
    <rect x="${x - 4}" y="${y + 44}" width="8" height="12" rx="4" fill="#ffd98a"/>`;
}

const SCENES = [
  // Whispering Woods: moonlit pines, a winding path and fireflies.
  (id) => {
    const fireflies = seeded(11);
    let lights = '';
    for (let i = 0; i < 12; i++)
      lights += glow(
        Math.round(40 + fireflies() * 320),
        Math.round(70 + fireflies() * 110),
        1.6,
        '#ffe68a',
        0.22,
      );
    return `${sky(id, ['#0b1d2c', '#173c44', '#24564b'])}
      ${stars(1, 30, 90)}
      ${glow(318, 44, 16, '#f6ecc8', 0.12)}
      <path d="M0 140Q60 112 120 128T240 118T400 124V200H0Z" fill="#1b3f3a"/>
      ${[30, 75, 120, 165, 240, 285, 330, 375].map((x, i) => pine(x, 152, 52 + (i % 3) * 10, 18, '#25544c')).join('')}
      <path d="M0 162Q100 150 200 158T400 156V200H0Z" fill="#163430"/>
      <path d="M150 200C178 178 236 172 210 156C198 148 220 140 214 132H222C232 142 212 148 226 156C254 174 214 182 252 200Z" fill="#b9a26a" opacity=".45"/>
      ${pine(28, 206, 140, 30, '#0f2925')}
      ${pine(86, 206, 108, 24, '#12302b')}
      ${pine(318, 206, 112, 25, '#12302b')}
      ${pine(372, 206, 146, 31, '#0f2925')}
      ${lights}`;
  },

  // Crystal Caverns: a cave hung with stalactites and glowing crystals.
  (id) => {
    const sparkles = seeded(23);
    let glints = '';
    for (let i = 0; i < 14; i++) {
      const x = Math.round(30 + sparkles() * 340);
      const y = Math.round(50 + sparkles() * 100);
      glints += `<path d="M${x} ${y - 4}L${x + 1} ${y - 1}L${x + 4} ${y}L${x + 1} ${y + 1}L${x} ${y + 4}L${x - 1} ${y + 1}L${x - 4} ${y}L${x - 1} ${y - 1}Z" fill="#e9fbff" opacity=".7"/>`;
    }
    return `${sky(id, ['#120d22', '#22183f', '#2e2152'])}
      <ellipse cx="200" cy="118" rx="170" ry="78" fill="#4a3488" opacity=".35"/>
      <ellipse cx="200" cy="150" rx="90" ry="30" fill="#5ad1e6" opacity=".12"/>
      <path d="M0 0H400V30L382 56L366 28L342 72L320 30L292 46L270 24L242 62L220 28L192 50L170 26L142 68L120 30L96 48L72 26L46 60L26 30L0 44Z" fill="#0c0918"/>
      <path d="M0 168Q100 152 200 166T400 160V200H0Z" fill="#0c0918"/>
      <ellipse cx="200" cy="182" rx="72" ry="8" fill="#5ad1e6" opacity=".35"/>
      ${crystal(62, 172, 62, 13, '#59d6f2', -14)}
      ${crystal(88, 170, 86, 15, '#a77bf3', -4)}
      ${crystal(112, 172, 50, 11, '#f28bd6', 10)}
      ${crystal(200, 166, 34, 9, '#59d6f2', 0)}
      ${crystal(292, 170, 56, 12, '#f28bd6', -10)}
      ${crystal(318, 168, 92, 16, '#59d6f2', 2)}
      ${crystal(346, 172, 64, 13, '#a77bf3', 14)}
      ${glints}`;
  },

  // Sister Spires: two crystal spires at dusk, joined by an arched bridge.
  (id) => `${sky(id, ['#1d1640', '#4a2f63', '#a3566a', '#e2906a'])}
      <defs><linearGradient id="${id}-spire" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#c6e6ff"/><stop offset="1" stop-color="#6170d0"/></linearGradient></defs>
      ${stars(3, 24, 70)}
      ${glow(200, 160, 30, '#ffd08a', 0.18)}
      <path d="M0 200V150Q55 122 112 138Q150 148 176 200Z" fill="#2a1f3f"/>
      <path d="M400 200V150Q345 122 288 138Q250 148 224 200Z" fill="#2a1f3f"/>
      <path d="M0 200V172Q100 160 200 176T400 172V200Z" fill="#1c1530"/>
      ${spire(112, 142, 28, id)}
      ${spire(288, 142, 28, id)}
      <path d="M121 98Q200 66 279 98" fill="none" stroke="#f2d9a6" stroke-width="4"/>
      <path d="M121 106Q200 80 279 106" fill="none" stroke="#c9a96b" stroke-width="2"/>
      ${[140, 160, 180, 200, 220, 240, 260].map((x) => `<path d="M${x} ${90 - Math.round(16 * (1 - ((x - 200) / 79) ** 2))}v12" stroke="#c9a96b" stroke-width="1.5"/>`).join('')}`,

  // Mystic Bridge: a stone bridge over a misty chasm.
  (id) => {
    const runes = seeded(37);
    let lights = '';
    for (let i = 0; i < 7; i++)
      lights += glow(
        Math.round(140 + runes() * 120),
        Math.round(40 + runes() * 50),
        2,
        '#9ff2e0',
        0.2,
      );
    return `${sky(id, ['#0d1a33', '#1d3557', '#2b4c6f'])}
      ${stars(5, 34, 100)}
      <path d="M300 34A18 18 0 1 0 316 62A14 14 0 1 1 300 34Z" fill="#f3ead0"/>
      <defs><linearGradient id="${id}-chasm" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#16233a"/><stop offset="1" stop-color="#05080f"/></linearGradient></defs>
      <path d="M110 200V116H290V200Z" fill="url(#${id}-chasm)"/>
      <path d="M0 200V108L42 102L90 116L124 110L132 140L124 200Z" fill="#33465f"/>
      <path d="M0 108L42 102L90 116L124 110" fill="none" stroke="#5d7391" stroke-width="2"/>
      <path d="M400 200V112L358 106L310 118L276 112L268 140L276 200Z" fill="#33465f"/>
      <path d="M400 112L358 106L310 118L276 112" fill="none" stroke="#5d7391" stroke-width="2"/>
      <path d="M130 124Q200 176 270 124" fill="none" stroke="#6d7090" stroke-width="9"/>
      <rect x="120" y="110" width="160" height="10" fill="#7d80a0"/>
      <path d="M120 104H280" stroke="#a5a8c4" stroke-width="2"/>
      ${Array.from({ length: 11 }, (_, i) => `<rect x="${124 + i * 15}" y="104" width="2.5" height="7" fill="#a5a8c4"/>`).join('')}
      <ellipse cx="200" cy="160" rx="150" ry="14" fill="#dfe9ff" opacity=".12"/>
      <ellipse cx="120" cy="178" rx="140" ry="12" fill="#dfe9ff" opacity=".1"/>
      <ellipse cx="300" cy="186" rx="150" ry="12" fill="#dfe9ff" opacity=".1"/>
      ${lights}`;
  },

  // Enchanted Palace: domes and towers under an aurora.
  (id) => `${sky(id, ['#141236', '#2b2560', '#3d3172'])}
      <defs><linearGradient id="${id}-aurora" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#5df2c0" stop-opacity="0"/><stop offset=".5" stop-color="#5df2c0" stop-opacity=".45"/><stop offset="1" stop-color="#8fa8ff" stop-opacity="0"/></linearGradient></defs>
      ${stars(7, 30, 90)}
      <path d="M0 60Q80 20 160 50T320 40T400 52V74Q320 58 240 72T80 70T0 84Z" fill="url(#${id}-aurora)"/>
      <path d="M0 172Q200 158 400 172V200H0Z" fill="#1b2738"/>
      ${onionTower(128, 92, 28, 82)}
      ${onionTower(272, 92, 28, 82)}
      <rect x="150" y="104" width="100" height="70" fill="#e9dcc0"/>
      <path d="M156 104Q200 36 244 104Z" fill="#f2c46b"/>
      <path d="M200 52V38" stroke="#f2c46b" stroke-width="2"/>
      <circle cx="200" cy="36" r="3" fill="#fff1c2"/>
      <path d="M186 174V150Q200 132 214 150V174Z" fill="#5a3d2a"/>
      ${[162, 228].map((x) => `<rect x="${x}" y="122" width="10" height="16" rx="5" fill="#ffd98a"/>`).join('')}
      <rect x="0" y="176" width="400" height="8" rx="4" fill="#2f5a48"/>
      ${[20, 60, 100, 300, 340, 380].map((x) => `<circle cx="${x}" cy="178" r="10" fill="#2f5a48"/>`).join('')}`,

  // Dragon Mountain: a smoking peak at sunset with a dragon overhead.
  (id) => {
    const sparks = seeded(53);
    let embers = '';
    for (let i = 0; i < 16; i++)
      embers += `<circle cx="${Math.round(150 + sparks() * 130)}" cy="${Math.round(20 + sparks() * 60)}" r="${(0.8 + sparks()).toFixed(1)}" fill="#ffb15c" opacity=".8"/>`;
    return `${sky(id, ['#241020', '#5a2230', '#b04a30', '#e07a3a'])}
      <path d="M0 160L50 120L96 150L150 104L190 140L230 112L280 146L330 108L400 150V200H0Z" fill="#3b1a24" opacity=".8"/>
      <circle cx="208" cy="40" r="14" fill="#6b5560" opacity=".35"/>
      <circle cx="222" cy="26" r="18" fill="#6b5560" opacity=".28"/>
      <circle cx="244" cy="14" r="22" fill="#6b5560" opacity=".2"/>
      <path d="M50 200L188 58L206 70L222 54L366 200Z" fill="#241019"/>
      <path d="M188 58L206 70L222 54L240 76L226 84L208 76L194 86L174 74Z" fill="#ff8a3d" opacity=".8"/>
      <path d="M207 78L200 104L212 126L198 150L210 176" fill="none" stroke="#ff8a3d" stroke-width="2.5" opacity=".6"/>
      <g transform="translate(296 58) scale(1.3)" fill="#170910">
        <path d="M0 0Q12 -4 24 0Q30 2 34 -2L39 0Q32 7 24 5Q12 6 0 4Z"/>
        <path d="M10 1L2 -20L13 -9L18 -24L22 -3Z"/>
        <path d="M1 2Q-14 7 -24 -1Q-15 11 1 5Z"/>
      </g>
      ${embers}`;
  },
];

/**
 * SVG markup for a realm's scene. `id` must be unique on the page, because
 * gradient references inside a hidden copy of the same scene would break.
 * With `label` the scene is announced as an image; without it, it is
 * decorative. `banner` crops it to fill a wide strip instead of scaling.
 */
export function scene(realm, id, { label = '', banner = false } = {}) {
  const a11y = label
    ? `role="img" aria-label="${label}"`
    : 'aria-hidden="true"';
  const fit = banner ? ' preserveAspectRatio="xMidYMid slice"' : '';
  return `<svg viewBox="0 0 400 200"${fit} ${a11y}>${SCENES[realm](id)}</svg>`;
}

export const SCENE_COUNT = SCENES.length;
