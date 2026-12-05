export const topics = [
  'Two unknowns',
  'Three unknowns',
  'Shared bundle',
  'Transfer a bundle',
  'Repeated letters',
  'Complex regions',
];

export const realms = [
  'Whispering Woods',
  'Crystal Caverns',
  'Sister Spires',
  'Mystic Bridge',
  'Enchanted Palace',
  'Dragon Mountain',
];

export const instructions = [
  'Find the combined sum of the two gold unknowns.',
  'Find the combined sum of the three gold unknowns.',
  'Find the sum of the two gold corners shared by both regions.',
  'Find the sum of the two outer gold corners by discovering the shared bundle first.',
  'Use the repeated letters to find the combined sum of the two gold corners.',
  'The center circle is in every triangle. Find h first, then use it to find the gold corners.',
];

// Board coordinates are in SVG units; every board is this wide.
export const BOARD_WIDTH = 420;

export const sum = (numbers) =>
  numbers.reduce((total, value) => total + value, 0);

const center = (corners, positions) => [
  sum(corners.map((corner) => positions[corner][0])) / corners.length,
  sum(corners.map((corner) => positions[corner][1])) / corners.length,
];

// Realm 6 ("Complex regions"): four triangles fanned around a hub, like a
// sunrise. Corner 0 is the hub; corners 1-5 run along the arc from left to
// right. The hub and the left corner (1) are both h, so the first triangle
// gives h exactly as in realm 5, and the hub carries it into every other
// triangle, as the shared bundle did in realm 4. Corner 2 is the only given
// number. Rounds use one triangle, then another, then two together.
const FAN_TARGETS = [
  [3, 4],
  [4, 5],
  [3, 4, 5],
];

// Hub at (210, 215), arc radius 175, corners every 45° from left to right.
const FAN_HUB = [210, 215];
const FAN_RADIUS = 175;
const FAN_POSITIONS = [
  FAN_HUB,
  ...[180, 135, 90, 45, 0].map((degrees) => {
    const radians = (degrees * Math.PI) / 180;
    return [
      Math.round(FAN_HUB[0] + FAN_RADIUS * Math.cos(radians)),
      Math.round(FAN_HUB[1] - FAN_RADIUS * Math.sin(radians)),
    ];
  }),
];

// Plain names for each realm's corners and regions, in index order. The
// screen-reader board description uses them, so they match the words the
// tutorials use ("the center circle", "the left region", "the third triangle").
const SQUARE_CORNERS = ['top left', 'top right', 'bottom left', 'bottom right'];
const PAIR_CORNERS = [
  'top left',
  'top middle',
  'top right',
  'bottom left',
  'bottom middle',
  'bottom right',
];
const FAN_CORNERS = [
  'center',
  'left',
  'upper left',
  'top',
  'upper right',
  'right',
];

export function layoutNames(realm) {
  if (realm < 2) return { corners: SQUARE_CORNERS, regions: ['square'] };
  if (realm < 5)
    return {
      corners: PAIR_CORNERS,
      regions: ['left region', 'right region'],
    };
  return {
    corners: FAN_CORNERS,
    regions: ['first', 'second', 'third', 'fourth'].map(
      (order) => `${order} triangle`,
    ),
  };
}

/**
 * Build a puzzle for a realm (0-5). Corners are indexed into `values` and
 * `positions`; each region lists the corners it adds up. `unknown` corners
 * are hidden from the player and `target` corners are the gold ones whose
 * sum is the answer. `round` picks the variant (and realm 6's target set).
 */
export function makePuzzle(realm, round = 0, random = Math.random) {
  const digit = () => 1 + Math.floor(random() * 9);
  let values, regions, positions, unknown, target;
  let letters = {};
  let height = 270;

  if (realm < 2) {
    values = Array.from({ length: 4 }, digit);
    regions = [[0, 1, 3, 2]];
    positions = [
      [90, 48],
      [330, 48],
      [90, 222],
      [330, 222],
    ];
    unknown = realm === 0 ? [1, 3] : [1, 2, 3];
    target = [...unknown];
  } else if (realm < 5) {
    values = Array.from({ length: 6 }, digit);
    regions = [
      [0, 1, 4, 3],
      [1, 2, 5, 4],
    ];
    positions = [
      [46, 48],
      [210, 48],
      [374, 48],
      [46, 222],
      [210, 222],
      [374, 222],
    ];
    unknown = realm === 2 ? [1, 4] : [1, 2, 4, 5];
    target = realm === 2 ? [1, 4] : [2, 5];
    if (realm === 4) {
      values[4] = values[0];
      unknown = [0, 4, 2, 5];
      letters = { 0: 'h', 4: 'h' };
    }
  } else {
    values = Array.from({ length: 6 }, digit);
    values[1] = values[0];
    regions = [
      [0, 1, 2],
      [0, 2, 3],
      [0, 3, 4],
      [0, 4, 5],
    ];
    positions = FAN_POSITIONS.map((point) => [...point]);
    unknown = [0, 1, 3, 4, 5];
    target = [...FAN_TARGETS[round % FAN_TARGETS.length]];
    letters = { 0: 'h', 1: 'h' };
    height = 250;
  }

  // Each region's SUM label sits at its center.
  const labels = regions.map((corners) => center(corners, positions));

  return {
    values,
    regions,
    positions,
    labels,
    unknown,
    target,
    letters,
    height,
  };
}

export const regionTotals = (puzzle) =>
  puzzle.regions.map((corners) =>
    sum(corners.map((corner) => puzzle.values[corner])),
  );

export const answerFor = (puzzle) =>
  sum(puzzle.target.map((corner) => puzzle.values[corner]));

/**
 * Why an answer is wrong, as a message for the player, or null if it is
 * right. The two usual slips are answering with a whole region's total and
 * answering with one gold corner instead of their sum.
 */
export function wrongAnswerMessage(puzzle, answer) {
  const value = Number(answer);
  if (value === answerFor(puzzle)) return null;
  if (regionTotals(puzzle).includes(value))
    return "That's a whole region's total. The question asks only about the gold corners.";
  if (puzzle.target.some((corner) => puzzle.values[corner] === value))
    return "That's one gold corner. Add all the gold corners together.";
  return 'Not quite. Try again!';
}
