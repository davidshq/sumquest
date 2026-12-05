import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avatar } from '../src/characters.js';

test('avatar gradient ids are prefixed so two avatars can share a page', () => {
  // Silver armor (reward 2) and the sword (reward 0) both use the gradient.
  const a = avatar('prince', [0, 2], { id: 'card' });
  const b = avatar('prince', [0, 2], { id: 'portrait' });
  assert.match(a, /id="card-metal"/);
  assert.equal(a.match(/url\(#card-metal\)/g).length, 2);
  assert.match(b, /id="portrait-metal"/);
  assert.doesNotMatch(a + b, /#metal\b|id="metal"/);
});

test('avatar can be cropped with a viewBox', () => {
  assert.match(avatar('princess', []), /viewBox="0 0 180 220"/);
  assert.match(
    avatar('princess', [], { viewBox: '1 2 3 4' }),
    /viewBox="1 2 3 4"/,
  );
});

test('the dragon appears only once earned, in the chosen pose', () => {
  assert.doesNotMatch(avatar('prince', [0, 1, 2, 3, 4]), /dragon/);
  const shoulder = avatar('prince', [0, 1, 2, 3, 4, 5]);
  assert.match(shoulder, /dragon looking over their shoulder/);
  const ride = avatar('princess', [5], { dragonPose: 'ride' });
  assert.match(ride, /riding the dragon/);
  // The rider is shrunk onto the dragon's back.
  assert.match(ride, /scale\(\.7\)/);
  assert.doesNotMatch(shoulder, /scale\(\.7\)/);
});
