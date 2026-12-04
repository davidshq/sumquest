import test from 'node:test';
import assert from 'node:assert/strict';
import { realms } from '../src/puzzles.js';
import { scene, realmStories, SCENE_COUNT } from '../src/scenes.js';

test('every realm has a scene and a story', () => {
  assert.equal(SCENE_COUNT, realms.length);
  assert.equal(realmStories.length, realms.length);
  for (const story of realmStories) assert.ok(story.length > 20);
});

test('scenes are well-formed SVG with ids scoped to the given prefix', () => {
  for (let realm = 0; realm < realms.length; realm++) {
    const markup = scene(realm, 'test');
    assert.match(markup, /^<svg viewBox="0 0 400 200"[^>]*>[\s\S]*<\/svg>$/);
    assert.doesNotMatch(markup, /NaN|undefined/);
    // Every id and every url(#…) reference uses the prefix, so two copies of
    // a scene on one page never clash.
    for (const [, id] of markup.matchAll(/id="([^"]+)"/g))
      assert.ok(id.startsWith('test-'), id);
    for (const [, ref] of markup.matchAll(/url\(#([^)]+)\)/g))
      assert.match(markup, new RegExp(`id="${ref}"`));
  }
});

test('labelled scenes are announced; unlabelled ones are decorative', () => {
  assert.match(
    scene(0, 'a', { label: 'Woods' }),
    /role="img" aria-label="Woods"/,
  );
  assert.match(scene(0, 'b'), /aria-hidden="true"/);
  assert.match(
    scene(0, 'c', { banner: true }),
    /preserveAspectRatio="xMidYMid slice"/,
  );
});
