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
        'Both squares count the same middle corners. Think of them as one bundle.',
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
        'Every h represents the same value.',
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
        'Divide the combined value into two equal parts.',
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
  // top corner (3) are both h. Triangles 1 and 2 share the hub and corner 2,
  // so their totals differ by (h − left corner), which gives h.
  const h = totals[1] - totals[0] + values[1];
  const steps = [
    step(
      'Equal letters',
      'The centre circle and the top circle are both h, so they hold the same number.',
      'centre = top = h',
      [0, 3],
      [],
    ),
    step(
      'Compare the first two triangles',
      'Both contain the centre and the upper-left corner. The first adds the given left corner; the second adds the top h instead.',
      `h − ${values[1]} = ${totals[1]} − ${totals[0]}`,
      [0, 1, 2, 3],
      [0, 1],
    ),
    step(
      'Work out h',
      'Add the left corner back onto the difference between the two totals.',
      `${totals[1]} − ${totals[0]} + ${values[1]} = ${h}`,
      [0, 3],
      [0, 1],
    ),
  ];
  const targetKey = puzzle.target.join(',');
  if (targetKey === '2,4') {
    const upperLeft = totals[0] - values[1] - h;
    steps.push(
      step(
        'Find the upper-left corner',
        'The first triangle holds h, the given left corner and the upper-left corner.',
        `${totals[0]} − ${values[1]} − ${h} = ${upperLeft}`,
        [2],
        [0],
      ),
      step(
        'Add the upper-right corner',
        'The third triangle holds two copies of h and the upper-right corner.',
        `${totals[2]} − 2 × ${h} + ${upperLeft} = ?`,
        puzzle.target,
        [2],
      ),
    );
  } else if (targetKey === '0,2,3,4') {
    steps.push(
      step(
        'Use the second triangle',
        'It holds both h circles and the upper-left corner: three of the four gold circles.',
        `h + upper-left + h = ${totals[1]}`,
        [0, 2, 3],
        [1],
      ),
      step(
        'Add the last gold corner',
        'The third triangle is two copies of h plus the upper-right corner, so remove both h values from its total.',
        `${totals[1]} + ${totals[2]} − 2 × ${h} = ?`,
        puzzle.target,
        [1, 2],
      ),
    );
  } else {
    steps.push(
      step(
        'Use the second triangle',
        'It holds both gold corners plus one more h: the centre.',
        `${totals[1]} − ${h} = ?`,
        puzzle.target,
        [1],
      ),
    );
  }
  return steps;
}
