import test from 'node:test';
import assert from 'node:assert/strict';
import {
  makePuzzle,
  regionTotals,
  answerFor,
  layoutNames,
  wrongAnswerMessage,
} from '../src/puzzles.js';
import { tutorialSteps } from '../src/tutorials.js';

// Independently derive each answer from the visible givens and region
// totals, so a puzzle with a hidden value the player can't work out fails.
function derive(puzzle, realm) {
  const totals = regionTotals(puzzle);
  const values = puzzle.values;
  if (realm === 0) return totals[0] - values[0] - values[2];
  if (realm === 1) return totals[0] - values[0];
  if (realm === 2) return totals[0] - values[0] - values[3];
  if (realm === 3) return totals[1] - totals[0] + values[0] + values[3];
  if (realm === 4)
    return totals[1] - values[1] - (totals[0] - values[1] - values[3]) / 2;
  // Realm 6 fan. Walk all the way round instead of taking the tutorial's
  // shortcuts: h from triangle 1, then each triangle reveals its next corner.
  const h = (totals[0] - values[2]) / 2;
  const hidden = { 0: h, 1: h };
  hidden[3] = totals[1] - h - values[2];
  hidden[4] = totals[2] - h - hidden[3];
  hidden[5] = totals[3] - h - hidden[4];
  return puzzle.target.reduce((total, corner) => total + hidden[corner], 0);
}

// Turn the last tutorial equation's left-hand side into plain JS arithmetic.
const toArithmetic = (equation) =>
  equation
    .split('=')[0]
    .trim()
    .replaceAll('−', '-')
    .replaceAll('×', '*')
    .replaceAll('÷', '/');

for (let realm = 0; realm < 6; realm++)
  test(`Realm ${realm + 1}: 300 generated puzzles`, () => {
    for (let i = 0; i < 300; i++) {
      // Rounds 3-5 are the bonus-practice variants.
      const puzzle = makePuzzle(realm, i % 6);
      assert.equal(derive(puzzle, realm), answerFor(puzzle));
      assert.ok(
        puzzle.target.every((corner) => puzzle.unknown.includes(corner)),
      );
      assert.ok(puzzle.target.length >= 2);
      assert.equal(puzzle.labels.length, puzzle.regions.length);
      const steps = tutorialSteps(puzzle, realm);
      assert.ok(steps.length >= 4);
      const arithmetic = toArithmetic(steps.at(-1).equation);
      assert.match(arithmetic, /^[\d\s+*/().-]+$/);
      assert.equal(Function(`return (${arithmetic})`)(), answerFor(puzzle));
    }
  });

test('corners sharing a letter always hold the same value', () => {
  for (const realm of [4, 5])
    for (let i = 0; i < 300; i++) {
      const puzzle = makePuzzle(realm, i % 6);
      const hValues = Object.keys(puzzle.letters).map((c) => puzzle.values[c]);
      assert.equal(new Set(hValues).size, 1);
    }
});

test('realm 6 puzzles are random, including the first challenge', () => {
  const firstChallenges = new Set();
  for (let i = 0; i < 50; i++)
    firstChallenges.add(makePuzzle(5, 0).values.join());
  assert.ok(firstChallenges.size > 1);
});

test('realm 6 rounds each ask for a different set of gold corners', () => {
  const targets = [0, 1, 2].map((round) => makePuzzle(5, round).target.join());
  assert.equal(new Set(targets).size, 3);
});

test('every corner and region has a name for screen readers', () => {
  for (let realm = 0; realm < 6; realm++) {
    const puzzle = makePuzzle(realm);
    const names = layoutNames(realm);
    assert.equal(names.corners.length, puzzle.positions.length);
    assert.equal(names.regions.length, puzzle.regions.length);
    assert.equal(new Set(names.corners).size, names.corners.length);
  }
});

test('tutorials name the classroom words for a bundle and a letter', () => {
  const bundle = tutorialSteps(makePuzzle(2), 2)[0].text;
  assert.match(bundle, /expression/);
  const letters = tutorialSteps(makePuzzle(4), 4)[0].text;
  assert.match(letters, /variable/);
});

test('tutorials call the two shapes regions, as the rest of the game does', () => {
  for (const realm of [2, 3]) {
    const first = tutorialSteps(makePuzzle(realm), realm)[0].text;
    assert.match(first, /Both regions/);
    assert.doesNotMatch(first, /square/);
  }
});

test('tutorials say why halving two equal copies is allowed', () => {
  for (const realm of [4, 5]) {
    const halving = tutorialSteps(makePuzzle(realm), realm).find(
      (step) => step.title === 'Find one copy of h',
    );
    assert.match(halving.text, /half/);
  }
});

// A random source that hands out the given fractions in order.
const sequence = (fractions) => {
  let i = 0;
  return () => fractions[i++ % fractions.length];
};

test('a wrong answer is diagnosed when it is a common mistake', () => {
  // Realm 4 with values 1-6: left total 1+2+5+4 = 12, right 2+3+6+5 = 16,
  // answer 3 + 6 = 9.
  const puzzle = makePuzzle(3, 0, sequence([0, 0.12, 0.23, 0.34, 0.45, 0.56]));
  assert.deepEqual(puzzle.values, [1, 2, 3, 4, 5, 6]);
  assert.equal(wrongAnswerMessage(puzzle, 9), null);
  assert.equal(wrongAnswerMessage(puzzle, '9'), null);
  assert.match(wrongAnswerMessage(puzzle, 12), /whole region/);
  assert.match(wrongAnswerMessage(puzzle, 16), /whole region/);
  assert.equal(wrongAnswerMessage(puzzle, 1000), 'Not quite. Try again!');
});

test('a hidden corner value gets the plain message, so nothing leaks', () => {
  // Otherwise typing 1 to 9 would reveal every gold corner.
  const puzzle = makePuzzle(3, 0, sequence([0, 0.12, 0.23, 0.34, 0.45, 0.56]));
  for (const corner of puzzle.unknown)
    assert.equal(
      wrongAnswerMessage(puzzle, puzzle.values[corner]),
      'Not quite. Try again!',
    );
});

test('the correct answer is never diagnosed as a mistake', () => {
  for (let realm = 0; realm < 6; realm++)
    for (let i = 0; i < 100; i++) {
      const puzzle = makePuzzle(realm, i % 6);
      assert.equal(wrongAnswerMessage(puzzle, answerFor(puzzle)), null);
    }
});
