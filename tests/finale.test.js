import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finaleScene, CUES } from '../src/finale.js';
import { icons } from '../src/characters.js';

const ALL = [0, 1, 2, 3, 4, 5];

test('the parade is well-formed SVG with every treasure', () => {
  for (const hero of ['prince', 'princess']) {
    const markup = finaleScene(hero, ALL);
    assert.match(markup, /^<svg viewBox="0 0 400 250"[\s\S]*<\/svg>$/);
    assert.doesNotMatch(markup, /NaN|undefined/);
    for (const icon of icons[hero]) assert.ok(markup.includes(icon), icon);
  }
});

test("the hero's drawing is nested with its own ids", () => {
  const markup = finaleScene('prince', ALL);
  assert.match(markup, /<svg x="140" y="56" width="120" height="146.7" /);
  assert.match(markup, /id="finale-metal"/);
});

test("the cloud waits on the dragon's side", () => {
  // The perched dragon peers over the hero's left shoulder; a ridden
  // dragon's head is on the right.
  assert.match(finaleScene('prince', ALL, 'shoulder'), /translate\(66 40\)/);
  assert.match(finaleScene('prince', ALL, 'ride'), /translate\(334 40\)/);
  assert.match(finaleScene('prince', ALL, 'ride'), /riding the dragon/);
});

test('the cues run in order', () => {
  const times = [
    CUES.ah,
    CUES.choo,
    CUES.cloud,
    CUES.rain,
    CUES.shake,
    CUES.rainbow,
    CUES.treasures,
    CUES.party,
  ].flat();
  assert.deepEqual(
    times,
    [...times].sort((a, b) => a - b),
  );
  assert.ok(CUES.walk < CUES.ah[0]);
});
