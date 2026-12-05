// The victory parade: a short animated scene shown once all six treasures are
// won, and again whenever the player asks for it from the hero card.
import { avatar, icons, DRAGON_HEAD } from './characters.js';

/**
 * When each moment of the parade happens, in seconds from the start. The
 * scene's animations (below) and its music (audio.js) both follow these, so
 * changing a time here keeps picture and sound together.
 */
export const CUES = {
  walk: 2.5, // the hero marches in until here
  ah: [2.7, 3.4], // the dragon's nose tickles…
  choo: 4.2, // …and it sneezes fire into a cloud
  cloud: 5.2, // the singed cloud drifts over the hero
  rain: 5.8, // and rains on them
  shake: 8, // the hero shakes off the water
  rainbow: 8.4,
  treasures: 9, // the six treasures pop up one by one
  fireworks: [9.3, 10.1, 10.9],
  title: 10.5,
  party: 11.5, // happy hopping from here on
};

// The stage is 400 × 250. The hero is drawn at 2/3 size, standing in the
// middle with the top-left of their 180 × 220 drawing at (HERO_X, HERO_Y).
const HERO_X = 140;
const HERO_Y = 56;
const HERO_SCALE = 2 / 3;
const onStage = (x, y) => [HERO_X + x * HERO_SCALE, HERO_Y + y * HERO_SCALE];
// Where the hero's feet touch the ground, for squashing and hopping.
const FEET = onStage(90, 204);

const round = (number) => Math.round(number * 10) / 10;
const animation = (...parts) => `animation:${parts.join(',')}`;

const SAY_STYLE = 'class="say transient" text-anchor="middle"';

/**
 * SVG markup for the parade. `earned` is the hero's treasures (all six, by
 * the time the parade is shown); `dragonPose` places the dragon as in the
 * hero card.
 */
export function finaleScene(hero, earned, dragonPose = 'shoulder') {
  const pose = dragonPose === 'ride' ? 'ride' : 'shoulder';
  const head = DRAGON_HEAD[pose];
  // The dragon sits on the hero's left when on their shoulder, and its head
  // is on the right when ridden; the cloud waits on the dragon's side.
  const side = pose === 'ride' ? 1 : -1;
  const [mouthX, mouthY] = onStage(head.x, head.y + 15 * head.scale);
  const [headX, headY] = onStage(head.x, head.y - 40 * head.scale);
  const cloudX = 200 + side * 134;
  const cloudY = 40;
  const fireX = cloudX - mouthX;
  const fireY = cloudY + 12 - mouthY;
  const fireLength = round(Math.hypot(fireX, fireY) - 6);
  const fireAngle = round((Math.atan2(fireY, fireX) * 180) / Math.PI);

  const heroSvg = avatar(hero, earned, { id: 'finale', dragonPose: pose })
    // Nest the hero's own drawing in the stage at its spot and size.
    .replace(
      '<svg ',
      `<svg x="${HERO_X}" y="${HERO_Y}" width="${180 * HERO_SCALE}" height="${round(220 * HERO_SCALE)}" `,
    );

  const stars = [
    [30, 22],
    [92, 12],
    [150, 34],
    [214, 10],
    [268, 30],
    [352, 16],
    [380, 52],
    [16, 70],
    [118, 64],
    [300, 74],
  ]
    .map(
      ([x, y], index) =>
        `<circle cx="${x}" cy="${y}" r="${1 + (index % 3) * 0.5}" fill="#fff6d6" class="star" style="animation-delay:${(index % 5) * 0.3}s"/>`,
    )
    .join('');

  const rainbow = [
    '#ff6b6b',
    '#ffb050',
    '#ffe066',
    '#6fdc8c',
    '#5cc8ff',
    '#a98bff',
  ]
    .map((color, index) => {
      const radius = 150 - index * 7;
      return `<path d="M${200 - radius} 196A${radius} ${radius} 0 0 1 ${200 + radius} 196" pathLength="1" stroke-dasharray="1" fill="none" stroke="${color}" stroke-width="7" opacity=".7" style="${animation(`finale-draw 1.2s ease-out ${CUES.rainbow}s both`)}"/>`;
    })
    .join('');

  // Raindrops sit 24 apart down each column, so moving them all down 24 and
  // starting again looks like steady rain.
  const rain = [-30, -16, -2, 12, 26, 38]
    .flatMap((x, column) =>
      [0, 1, 2, 3, 4, 5].map((row) => {
        const y = 22 + row * 24 + (column % 2) * 12;
        return `<path d="M${x} ${y}l-2 9"/>`;
      }),
    )
    .join('');
  const rainRepeats = Math.round((CUES.shake - CUES.rain) / 0.4);

  const cloud = `
    <g transform="translate(${cloudX} ${cloudY})">
      <g style="--dx:${200 - cloudX}px;--dy:-14px;${animation(`finale-drift .6s ease-in-out ${CUES.cloud}s both`)}">
        <g class="transient" style="transform-origin:0 0;${animation(`finale-poof .4s ease-in ${CUES.shake + 0.2}s both`)}">
          <g class="rain" stroke="#9fd3ff" stroke-width="2" stroke-linecap="round" style="${animation(`finale-rain .4s linear ${CUES.rain}s ${rainRepeats}`)}">${rain}</g>
          <g style="${animation(`finale-soot .3s ${CUES.choo + 0.25}s both`)}">
            <rect x="-38" y="2" width="82" height="16" rx="8"/>
            <circle cx="-24" cy="4" r="15"/><circle cx="-4" cy="-6" r="19"/>
            <circle cx="18" cy="0" r="16"/><circle cx="34" cy="8" r="10"/>
          </g>
        </g>
      </g>
    </g>`;

  const fire = `
    <g transform="translate(${round(mouthX)} ${round(mouthY)}) rotate(${fireAngle})">
      <g class="transient" style="transform-origin:0 0;${animation(`finale-blast .7s ease-out ${CUES.choo}s both`)}">
        <path d="M0 -4Q${fireLength * 0.55} -16 ${fireLength} 0Q${fireLength * 0.55} 16 0 4Z" fill="#ff7a2f"/>
        <path d="M0 -2Q${fireLength * 0.5} -8 ${fireLength * 0.85} 0Q${fireLength * 0.5} 8 0 2Z" fill="#ffe066"/>
      </g>
    </g>`;

  // Speech bubbles: the dragon talks from above its head, the hero from
  // the other side.
  const [dragonX, dragonY] = [round(headX + side * 30), round(headY)];
  const [heroX, heroY] = pose === 'ride' ? [118, 84] : [272, 96];
  const say = (x, y, text, start, length, size = 14) =>
    `<text x="${x}" y="${y}" font-size="${size}" ${SAY_STYLE} style="${animation(`finale-say ${length}s ${start}s both`)}">${text}</text>`;
  const speech = [
    say(dragonX, dragonY, 'Ah…', CUES.ah[0], CUES.ah[1] - CUES.ah[0]),
    say(dragonX, dragonY, 'Ah… AH…', CUES.ah[1], CUES.choo - CUES.ah[1]),
    say(dragonX, dragonY - 4, 'CHOO!', CUES.choo, 0.9, 22),
    say(dragonX, dragonY, 'Oops.', CUES.cloud, 1),
    say(heroX, heroY, '…really?', CUES.rain + 0.8, 1.6),
    say(heroX, heroY, 'Ooh, a rainbow!', CUES.rainbow + 0.2, 1.4),
  ].join('');

  // The six treasures pop up in an arch over the hero.
  const treasures = icons[hero]
    .map((icon, index) => {
      const angle = ((160 - index * 28) * Math.PI) / 180;
      const x = round(200 + 115 * Math.cos(angle));
      const y = round(125 - 95 * Math.sin(angle));
      const start = round(CUES.treasures + index * 0.2);
      return `<text x="${x}" y="${y}" class="treasure" style="${animation(`finale-pop .5s ease-out ${start}s both`)}">${icon}</text>`;
    })
    .join('');

  const colors = ['#ff8ad8', '#7fe3ff', '#ffe066'];
  const spots = [
    [70, 45],
    [330, 50],
    [254, 22],
  ];
  const fireworks = CUES.fireworks
    .map((start, index) => {
      const [x, y] = spots[index % spots.length];
      const rays = Array.from({ length: 12 }, (_, ray) => {
        const angle = (ray * Math.PI) / 6;
        const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
        return `M${round(dx * 7)} ${round(dy * 7)}L${round(dx * 22)} ${round(dy * 22)}`;
      }).join('');
      return `<g transform="translate(${x} ${y})"><path class="burst" d="${rays}" stroke="${colors[index % colors.length]}" stroke-width="3" stroke-linecap="round" style="${animation(`finale-burst 2.4s ease-out ${start}s infinite both`)}"/></g>`;
    })
    .join('');

  const walker = `
    <g style="${animation(`finale-walk ${CUES.walk}s linear both`)}">
      <g style="transform-origin:${FEET[0]}px ${FEET[1]}px;${animation(
        `finale-waddle .5s ease-in-out 0s ${Math.round(CUES.walk / 0.5)}`,
        `finale-jolt .5s ${CUES.choo}s`,
        `finale-droop ${CUES.shake - CUES.rain}s ease-in-out ${CUES.rain}s`,
        `finale-wiggle .6s ${CUES.shake}s`,
        `finale-hop .8s ease-in-out ${CUES.party}s infinite`,
      )}">${heroSvg}</g>
    </g>`;

  return `<svg viewBox="0 0 400 250" role="img" aria-label="${description(pose)}">
    <defs>
      <linearGradient id="finale-sky" x2="0" y2="1">
        <stop stop-color="#1b2350"/><stop offset=".6" stop-color="#4a3474"/><stop offset="1" stop-color="#c0607a"/>
      </linearGradient>
    </defs>
    <rect width="400" height="250" fill="url(#finale-sky)"/>
    ${stars}${rainbow}
    <path d="M0 196Q200 176 400 196V250H0Z" fill="#2c5a3e"/>
    <path d="M0 214Q200 200 400 214V250H0Z" fill="#234a33"/>
    ${fireworks}${walker}${cloud}${fire}${speech}
    <g style="${animation(`finale-float 2s ease-in-out ${CUES.party}s infinite`)}">${treasures}</g>
    <text x="200" y="238" class="victory" text-anchor="middle" style="${animation(`finale-title .7s cubic-bezier(.3,1.6,.5,1) ${CUES.title}s both`)}">VICTORY!</text>
    <rect width="400" height="250" fill="#fff" class="transient" style="pointer-events:none;${animation(`finale-flash .35s ${CUES.choo}s both`)}"/>
  </svg>`;
}

function description(pose) {
  const dragon =
    pose === 'ride' ? 'riding the dragon' : 'with the dragon on their shoulder';
  return (
    `Your hero marches in ${dragon}. The dragon sneezes fire into a cloud, ` +
    'which rains on your hero. They shake it off, a rainbow appears, ' +
    'fireworks burst and all six treasures float overhead. Victory!'
  );
}
