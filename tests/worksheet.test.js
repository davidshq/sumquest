import test from 'node:test';
import assert from 'node:assert/strict';
import { makePuzzle, answerFor, regionTotals } from '../src/puzzles.js';
import {
  perPage,
  worksheetPuzzles,
  workingFor,
  printBoard,
  printInstructions,
} from '../src/worksheet.js';

// A random source that hands out the given fractions in order.
const sequence = (fractions) => {
  let i = 0;
  return () => fractions[i++ % fractions.length];
};

test('realm 6 fits two puzzles on a page; the others fit four', () => {
  for (let realm = 0; realm < 5; realm++) assert.equal(perPage(realm), 4);
  assert.equal(perPage(5), 2);
});

test('a single-realm sheet has that many puzzles from that realm', () => {
  const sheet = worksheetPuzzles(3, 4);
  assert.equal(sheet.length, 4);
  for (const { realm, puzzle } of sheet) {
    assert.equal(realm, 3);
    assert.equal(puzzle.regions.length, 2);
  }
});

test('a mixed sheet cycles through all six realms in order', () => {
  const sheet = worksheetPuzzles('mixed', 8);
  assert.deepEqual(
    sheet.map(({ realm }) => realm),
    [0, 1, 2, 3, 4, 5, 0, 1],
  );
  // Each puzzle really is from its realm.
  assert.equal(sheet[5].puzzle.regions.length, 4);
});

test('the working ends with the answer written out', () => {
  for (let realm = 0; realm < 6; realm++) {
    const puzzle = makePuzzle(realm, 1);
    const lines = workingFor(puzzle, realm);
    assert.ok(lines.length >= 2);
    assert.ok(lines.at(-1).endsWith(`= ${answerFor(puzzle)}`));
    assert.ok(!lines.at(-1).includes('?'));
    // Lines with no numbers ("? + ? = shared bundle") are left out.
    for (const line of lines) assert.match(line, /\d/);
  }
});

test('the printed board shows givens and totals but hides unknowns', () => {
  // Values 1, 2, 3, 4: corners 2 and 4 are the unknowns in realm 1.
  const puzzle = makePuzzle(0, 0, sequence([0, 0.12, 0.23, 0.34]));
  assert.deepEqual(puzzle.values, [1, 2, 3, 4]);
  const svg = printBoard(puzzle, 0);
  assert.match(svg, /^<svg /);
  assert.match(svg, />10</); // the region total
  assert.match(svg, />1</);
  assert.match(svg, />3</);
  assert.doesNotMatch(svg, />2</);
  assert.doesNotMatch(svg, />4</);
  // One double ring per gold corner, as the game's double border.
  assert.equal(svg.match(/class="target"/g).length, puzzle.target.length);
});

test('the printed board labels repeated letters and names the board', () => {
  const puzzle = makePuzzle(4);
  const svg = printBoard(puzzle, 4);
  assert.equal(svg.match(/>h</g).length, 2);
  assert.match(svg, /role="img"/);
  assert.match(svg, /aria-label="/);
  const totals = regionTotals(puzzle);
  for (const total of totals) assert.match(svg, new RegExp(`>${total}<`));
});

test('paper instructions talk about rings, not gold', () => {
  for (let realm = 0; realm < 6; realm++) {
    const text = printInstructions(realm);
    assert.doesNotMatch(text, /gold/i);
    assert.match(text, /ringed/);
  }
});
