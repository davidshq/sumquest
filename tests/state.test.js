import test from 'node:test';
import assert from 'node:assert/strict';
import { makePuzzle } from '../src/puzzles.js';
import {
  freshState,
  normalize,
  switchHero,
  restartHero,
} from '../src/state.js';
import {
  load,
  save,
  profiles,
  addProfile,
  currentProfile,
  setCurrentProfile,
} from '../src/storage.js';

// Minimal in-memory localStorage for Node.
function stubStorage() {
  const data = new Map();
  globalThis.localStorage = {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
  return data;
}

test('a player named "profiles" does not overwrite the profile list', () => {
  stubStorage();
  addProfile('profiles');
  assert.deepEqual(profiles(), ['Player 1', 'profiles']);
  assert.equal(load('profiles'), null);
  save('profiles', { ...freshState(), xp: 300 });
  assert.deepEqual(profiles(), ['Player 1', 'profiles']);
  assert.equal(load('profiles').xp, 300);
});

test('v1 saves are read from the legacy key and moved on save', () => {
  const data = stubStorage();
  data.set('sumquest-v1:Ada', JSON.stringify({ xp: 200 }));
  assert.equal(load('Ada').xp, 200);
  save('Ada', { xp: 300 });
  assert.equal(data.has('sumquest-v1:Ada'), false);
  assert.equal(load('Ada').xp, 300);
});

test('the last-played profile is remembered if it still exists', () => {
  stubStorage();
  assert.equal(currentProfile(), 'Player 1');
  addProfile('Ada');
  setCurrentProfile('Ada');
  assert.equal(currentProfile(), 'Ada');
  setCurrentProfile('Nobody');
  assert.equal(currentProfile(), 'Player 1');
});

test('a corrupted profile list falls back to the default', () => {
  const data = stubStorage();
  data.set('sumquest-v1:profiles', JSON.stringify({ level: 2 }));
  assert.deepEqual(profiles(), ['Player 1']);
});

test('normalize returns a fresh state for non-object input', () => {
  for (const saved of [null, undefined, 42, 'x', [], ['Player 1']])
    assert.deepEqual(normalize(saved), freshState());
});

test('normalize fills fields missing from older saves', () => {
  const state = normalize({ realm: 3, xp: 500 });
  assert.equal(state.realm, 3);
  assert.equal(state.xp, 500);
  assert.deepEqual(state.earned, []);
  assert.equal(state.cleared.length, 6);
  assert.equal(state.puzzle, null);
});

test('normalize rejects out-of-range and wrongly typed fields', () => {
  const state = normalize({
    realm: 9,
    round: -1,
    hero: '<img onerror=alert(1)>',
    earned: [0, 'x'],
    pending: 7,
    sound: 'no',
  });
  assert.equal(state.realm, 0);
  assert.equal(state.round, 0);
  assert.equal(state.hero, 'prince');
  assert.deepEqual(state.earned, []);
  assert.equal(state.pending, null);
  assert.equal(state.sound, true);
});

test('normalize keeps a valid puzzle and drops a tampered one', () => {
  const puzzle = makePuzzle(2);
  assert.deepEqual(normalize({ realm: 2, puzzle }).puzzle, puzzle);
  const tampered = {
    ...puzzle,
    values: puzzle.values.map((value, i) => (i ? value : '<b>1</b>')),
  };
  assert.equal(normalize({ realm: 2, puzzle: tampered }).puzzle, null);
  // A puzzle from a different realm doesn't fit this realm's board.
  assert.equal(normalize({ realm: 5, puzzle }).puzzle, null);
});

test('normalize rejects puzzles whose board does not match the realm', () => {
  // Same corner count, different layout: realm 4's board saved as realm 6.
  assert.equal(normalize({ realm: 5, puzzle: makePuzzle(3) }).puzzle, null);
  // Same layout, but the repeated letter no longer matches.
  const fan = makePuzzle(5);
  const broken = { ...fan, values: [...fan.values] };
  broken.values[1] = (broken.values[0] % 9) + 1;
  assert.equal(normalize({ realm: 5, puzzle: broken }).puzzle, null);
  // A target set the realm never asks for.
  assert.equal(
    normalize({ realm: 5, puzzle: { ...fan, target: [1, 5] } }).puzzle,
    null,
  );
  assert.deepEqual(normalize({ realm: 5, puzzle: fan }).puzzle, fan);
});

test('normalize sanitizes scratch work and the answer', () => {
  const puzzle = makePuzzle(0);
  const state = normalize({
    realm: 0,
    puzzle,
    answer: '1<2>3456',
    scratch: { 1: '9x9', 0: '5', 3: '<b>' },
  });
  assert.equal(state.answer, '1234');
  assert.deepEqual(state.scratch, { 1: '99', 3: '' });
});

test('v1 saves keep their progress under the new field names', () => {
  const state = normalize({
    level: 5,
    free: true,
    round: 1,
    xp: 900,
    wins: [5, 2, 0, 0, 0, 0],
    earned: [0],
    // v1 puzzle shape: dropped and regenerated.
    p: { n: [1, 2, 3, 4], r: [[0, 1, 3, 2]] },
    entries: { 1: '4' },
  });
  assert.equal(state.realm, 5);
  assert.equal(state.bonus, true);
  assert.equal(state.round, 1);
  assert.equal(state.xp, 900);
  assert.deepEqual(state.cleared[0], [0, 1, 2]);
  assert.deepEqual(state.cleared[1], [0, 1]);
  assert.deepEqual(state.cleared[2], []);
  assert.equal(state.puzzle, null);
  assert.deepEqual(state.scratch, {});
  for (const oldField of ['level', 'free', 'wins', 'p', 'entries'])
    assert.equal(oldField in state, false);
});

test('cleared rounds are deduplicated', () => {
  const cleared = [[0, 0, 0], [], [], [], [], []];
  assert.deepEqual(normalize({ cleared }).cleared[0], [0]);
});

test('new adventures open on the first realm scene; loaded saves do not', () => {
  assert.equal(freshState().arrival, 0);
  assert.equal(normalize({ realm: 2 }).arrival, null);
  assert.equal(normalize({ realm: 2, arrival: 2 }).arrival, 2);
  assert.equal(normalize({ arrival: 9 }).arrival, null);
});

test('each hero has their own adventure', () => {
  const prince = { ...freshState(), realm: 3, earned: [0, 1, 2], xp: 900 };
  const princess = switchHero(prince, 'princess');
  assert.equal(princess.hero, 'princess');
  assert.equal(princess.realm, 0);
  assert.deepEqual(princess.earned, []);
  assert.equal(princess.xp, 0);
  assert.equal(princess.parked.prince.realm, 3);

  const back = switchHero({ ...princess, realm: 1 }, 'prince');
  assert.equal(back.realm, 3);
  assert.deepEqual(back.earned, [0, 1, 2]);
  assert.equal(back.parked.princess.realm, 1);
  assert.equal(back.parked.prince, undefined);
  assert.equal(switchHero(back, 'prince'), back);
});

test('a parked adventure survives saving and loading', () => {
  const state = switchHero(
    { ...freshState(), realm: 2, earned: [0, 1] },
    'princess',
  );
  const loaded = normalize(JSON.parse(JSON.stringify(state)));
  assert.equal(loaded.parked.prince.realm, 2);
  assert.deepEqual(loaded.parked.prince.earned, [0, 1]);
  assert.equal(loaded.parked.prince.hero, undefined);
});

test('older saves give their progress to the warrior, now the prince', () => {
  const state = normalize({ hero: 'warrior', realm: 4, earned: [0, 1, 2, 3] });
  assert.equal(state.hero, 'prince');
  assert.equal(state.realm, 4);
  assert.deepEqual(state.parked, {});
  assert.deepEqual(switchHero(state, 'princess').earned, []);
});

test('a parked adventure for the current hero or an unknown one is dropped', () => {
  const state = normalize({
    hero: 'princess',
    parked: { princess: { realm: 2 }, dragon: { realm: 1 }, prince: 'x' },
  });
  assert.deepEqual(state.parked, {});
});

test('starting over resets only the current hero', () => {
  const state = switchHero(
    { ...freshState(), realm: 2, earned: [0, 1] },
    'princess',
  );
  const restarted = restartHero({ ...state, realm: 4, sound: false });
  assert.equal(restarted.hero, 'princess');
  assert.equal(restarted.realm, 0);
  assert.equal(restarted.sound, false);
  assert.equal(restarted.parked.prince.realm, 2);
});

test('the dragon pose is kept per hero and bad values are dropped', () => {
  assert.equal(freshState().dragonPose, 'shoulder');
  assert.equal(normalize({ dragonPose: 'ride' }).dragonPose, 'ride');
  assert.equal(normalize({ dragonPose: 'moon' }).dragonPose, 'shoulder');
  const riding = { ...freshState(), dragonPose: 'ride' };
  const princess = switchHero(riding, 'princess');
  assert.equal(princess.dragonPose, 'shoulder');
  assert.equal(switchHero(princess, 'prince').dragonPose, 'ride');
});
