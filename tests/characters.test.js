import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avatar } from '../src/characters.js';

test('avatar gradient ids are prefixed so two avatars can share a page', () => {
  // Silver armor (reward 2) and the sword (reward 0) both use the gradient.
  const a = avatar('warrior', [0, 2], { id: 'card' });
  const b = avatar('warrior', [0, 2], { id: 'portrait' });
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
