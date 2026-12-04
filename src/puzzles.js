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
  'Use the overlapping regions to find the combined sum of all gold circles.',
];

// Board coordinates are in SVG units; every board is this wide.
export const BOARD_WIDTH = 420;

export const sum = (numbers) =>
  numbers.reduce((total, value) => total + value, 0);

const centre = (corners, positions) => [
  sum(corners.map((corner) => positions[corner][0])) / corners.length,
  sum(corners.map((corner) => positions[corner][1])) / corners.length,
];

// Realm 6 ("Complex regions"): four triangles fanned around a hub, like a
// sunrise. Corner 0 is the hub; corners 1-5 run along the arc from left to
// right. The hub and the top corner (3) are both h. Each round asks for a
// different set of gold corners, and every set needs h first.
const FAN_TARGETS = [
  [2, 4],
  [0, 2, 3, 4],
  [2, 3],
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
    values[3] = values[0];
    regions = [
      [0, 1, 2],
      [0, 2, 3],
      [0, 3, 4],
      [0, 4, 5],
    ];
    positions = FAN_POSITIONS.map((point) => [...point]);
    unknown = [0, 2, 3, 4];
    target = [...FAN_TARGETS[round % FAN_TARGETS.length]];
    letters = { 0: 'h', 3: 'h' };
    height = 250;
  }

  // Each region's SUM label sits at its centre.
  const labels = regions.map((corners) => centre(corners, positions));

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
