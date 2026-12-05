import { regionTotals, sum } from './puzzles.js';

// One tutorial step. focusCorners and focusRegions are highlighted on the
// board while the step is showing.
const step = (title, text, equation, focusCorners, focusRegions) => ({
  title,
  text,
  equation,
  focusCorners,
  focusRegions,
});

/**
 * The guided explanation for a puzzle. Every list ends with an equation
 * whose left-hand side evaluates to the answer (tests check this).
 */
export function tutorialSteps(puzzle, realm) {
  const values = puzzle.values;
  const totals = regionTotals(puzzle);

  if (realm < 2) {
    const known = puzzle.regions[0].filter(
      (corner) => !puzzle.unknown.includes(corner),
    );
    const knownSum = sum(known.map((corner) => values[corner]));
    const knownTerms = known.map((corner) => values[corner]).join(' + ');
    return [
      step(
        'Understand the region',
        'The number inside the shape is the sum of all its corner numbers.',
        `All corners = ${totals[0]}`,
        puzzle.regions[0],
        [0],
      ),
      step(
        'Make a mystery bundle',
        'Imagine putting all gold question marks into one bag.',
        `${knownTerms} + bundle = ${totals[0]}`,
        puzzle.target,
        [0],
      ),
      step(
        'Add the given numbers',
        'Find how much of the total is already accounted for.',
        `${knownTerms} = ${knownSum}`,
        known,
        [0],
      ),
      step(
        'Find the remaining amount',
        'Subtract the known amount from the total.',
        `${totals[0]} − ${knownSum} = ?`,
        puzzle.target,
        [0],
      ),
    ];
  }

  if (realm < 4) {
    const givenLeft = values[0] + values[3];
    const sharedBundle = totals[0] - givenLeft;
    const steps = [
      step(
        'Spot the shared corners',
        'Both regions count the same middle corners. Think of them as one bundle. Teachers call a bundle like this an expression.',
        '? + ? = shared bundle',
        [1, 4],
        [0, 1],
      ),
      step(
        'Focus on the left region',
        'The left region contains two given numbers and the shared bundle.',
        `${values[0]} + ${values[3]} + bundle = ${totals[0]}`,
        [0, 3, 1, 4],
        [0],
      ),
      step(
        'Add the given corners',
        'Find the amount already accounted for.',
        `${values[0]} + ${values[3]} = ${givenLeft}`,
        [0, 3],
        [0],
      ),
      step(
        'Find the shared bundle',
        'Subtract the known amount from the left total.',
        // In "Shared bundle" (realm === 2) the bundle is the answer, so it stays hidden.
        `${totals[0]} − ${givenLeft} = ${realm === 2 ? '?' : sharedBundle}`,
        [1, 4],
        [0],
      ),
    ];
    if (realm === 3)
      steps.push(
        step(
          'Transfer the bundle',
          'The right region contains that same bundle plus two gold unknowns.',
          `${sharedBundle} + gold bundle = ${totals[1]}`,
          [1, 4, 2, 5],
          [1],
        ),
        step(
          'Find the second bundle',
          'Subtract the shared amount from the right total.',
          `${totals[1]} − ${sharedBundle} = ?`,
          puzzle.target,
          [1],
        ),
      );
    return steps;
  }

  if (realm === 4) {
    const twoH = totals[0] - values[1] - values[3];
    const h = twoH / 2;
    const sharedBundle = h + values[1];
    return [
      step(
        'Equal letters',
        'Every h represents the same value. A letter that stands for a number is called a variable.',
        'h + h = 2 × h',
        [0, 4],
        [0],
      ),
      step(
        'Find both h values together',
        'Remove the known corners from the left region.',
        `${totals[0]} − (${values[1]} + ${values[3]}) = ${twoH}`,
        [0, 4, 1, 3],
        [0],
      ),
      step(
        'Find one copy of h',
        'The two copies of h are equal, so each one is half of the combined value.',
        `${twoH} ÷ 2 = ${h}`,
        [0, 4],
        [0],
      ),
      step(
        'Find the shared bundle',
        'The right region shares one h and the top-middle number.',
        `${h} + ${values[1]} = ${sharedBundle}`,
        [1, 4],
        [0, 1],
      ),
      step(
        'Discover the target sum',
        'Remove the shared amount from the right region.',
        `${totals[1]} − ${sharedBundle} = ?`,
        puzzle.target,
        [1],
      ),
    ];
  }

  // "Complex regions" (realm === 5): four triangles fanned around a hub.
  // Corner 0 is the hub and corners 1-5 run along the arc; the hub and the
  // left corner (1) are both h. The first triangle is h + h + the given
  // corner, which gives h; the hub then appears in every other triangle.
  const twoH = totals[0] - values[2];
  const h = twoH / 2;
  const steps = [
    step(
      'Equal letters',
      'The center circle and the left circle are both h, and the first triangle holds both of them.',
      `h + h + ${values[2]} = ${totals[0]}`,
      [0, 1, 2],
      [0],
    ),
    step(
      'Find both h values together',
      'Remove the given corner from the first triangle.',
      `${totals[0]} − ${values[2]} = ${twoH}`,
      [0, 1],
      [0],
    ),
    step(
      'Find one copy of h',
      'The two copies of h are equal, so each one is half of the combined value.',
      `${twoH} ÷ 2 = ${h}`,
      [0, 1],
      [0],
    ),
    step(
      'The center is in every triangle',
      'The center circle touches all four triangles, so every triangle includes h.',
      `center = ${h}`,
      [0],
      [0, 1, 2, 3],
    ),
  ];
  const targetKey = puzzle.target.join(',');
  if (targetKey === '3,4' || targetKey === '4,5') {
    const region = targetKey === '3,4' ? 2 : 3;
    steps.push(
      step(
        `Use the ${region === 2 ? 'third' : 'fourth'} triangle`,
        'It holds the center and the two gold corners. Remove h from its total.',
        `${totals[region]} − ${h} = ?`,
        puzzle.target,
        [region],
      ),
    );
  } else {
    const top = totals[1] - h - values[2];
    const pair = totals[3] - h;
    steps.push(
      step(
        'Find the top corner',
        'The second triangle holds the center, the given corner and the top gold corner.',
        `${totals[1]} − ${h} − ${values[2]} = ${top}`,
        [0, 2, 3],
        [1],
      ),
      step(
        'Find the right-hand pair',
        'The fourth triangle holds the center and the other two gold corners.',
        `${totals[3]} − ${h} = ${pair}`,
        [0, 4, 5],
        [3],
      ),
      step(
        'Add the gold corners',
        'Put the top corner and the right-hand pair together.',
        `${top} + ${pair} = ?`,
        puzzle.target,
        [1, 3],
      ),
    );
  }
  return steps;
}
