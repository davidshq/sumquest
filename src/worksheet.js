// Printable puzzle sheets: the same puzzles and worked steps as the game,
// drawn in black ink for paper.
import {
  makePuzzle,
  regionTotals,
  answerFor,
  instructions,
  realms,
  BOARD_WIDTH,
} from './puzzles.js';
import { tutorialSteps } from './tutorials.js';

const FAN_REALM = 5;

/** Puzzles per printed page: realm 6's fan is dense, so it prints larger. */
export const perPage = (realm) => (realm === FAN_REALM ? 2 : 4);

/**
 * The puzzles for one sheet. `choice` is a realm index or 'mixed', which
 * walks through all six realms in order so a review sheet covers them all.
 */
export function worksheetPuzzles(choice, count, random = Math.random) {
  return Array.from({ length: count }, (_, i) => {
    const realm = choice === 'mixed' ? i % realms.length : choice;
    return { realm, puzzle: makePuzzle(realm, i, random) };
  });
}

/**
 * The tutorial's equations that carry numbers, with the final "?" replaced
 * by the answer. Lines that only name an idea ("? + ? = shared bundle")
 * are left out.
 */
export function workingFor(puzzle, realm) {
  const lines = tutorialSteps(puzzle, realm)
    .map((step) => step.equation)
    .filter((line) => /\d/.test(line));
  lines[lines.length - 1] = lines
    .at(-1)
    .replace(/\?$/, String(answerFor(puzzle)));
  return lines;
}

/** The realm's instruction, with "gold" swapped for the printed rings. */
export const printInstructions = (realm) =>
  instructions[realm].replaceAll('gold', 'ringed');

/**
 * The board as a standalone SVG string: regions with their totals, given
 * numbers in plain circles, unknowns as empty circles (or their letter), and
 * a double ring around each target corner.
 */
export function printBoard(puzzle, realm) {
  const totals = regionTotals(puzzle);
  const width = BOARD_WIDTH;
  const height = puzzle.height;
  const label = `${realms[realm]} puzzle: ${puzzle.regions.length} region${
    puzzle.regions.length === 1 ? '' : 's'
  }, ${puzzle.target.length} ringed corners`;
  let svg = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">`;
  puzzle.regions.forEach((corners, index) => {
    const points = corners
      .map((corner) => puzzle.positions[corner].join(','))
      .join(' ');
    const [x, y] = puzzle.labels[index];
    svg +=
      `<polygon points="${points}" fill="#f3f3f3" stroke="#111" stroke-width="2"/>` +
      `<text x="${x}" y="${y - 7}" text-anchor="middle" font-size="11" font-weight="bold" fill="#444">SUM</text>` +
      `<text x="${x}" y="${y + 23}" text-anchor="middle" font-size="30" font-weight="bold" fill="#111">${totals[index]}</text>`;
  });
  puzzle.positions.forEach(([x, y], corner) => {
    const isTarget = puzzle.target.includes(corner);
    svg += `<circle cx="${x}" cy="${y}" r="24" fill="#fff" stroke="#111" stroke-width="2"/>`;
    if (isTarget)
      svg += `<circle class="target" cx="${x}" cy="${y}" r="19" fill="none" stroke="#111" stroke-width="1.5"/>`;
    const text = puzzle.unknown.includes(corner)
      ? (puzzle.letters[corner] ?? '')
      : puzzle.values[corner];
    if (text !== '')
      svg += `<text x="${x}" y="${y + 8}" text-anchor="middle" font-size="22" font-weight="bold" fill="#111">${text}</text>`;
  });
  return svg + '</svg>';
}
