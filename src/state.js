import { realms, makePuzzle } from './puzzles.js';

const REALMS = realms.length;
export const ROUNDS = 3;

export const HEROES = ['prince', 'princess'];

// Where the dragon companion (the last realm's treasure) goes: peering over
// the hero's shoulder, or carrying the hero on its back.
export const DRAGON_POSES = ['shoulder', 'ride'];

// One hero's adventure. Each hero has their own, so the treasures have to be
// won twice: once as the prince and once as the princess.
export const freshProgress = () => ({
  realm: 0,
  round: 0,
  // Bonus practice: endless extra puzzles after finishing the last realm.
  bonus: false,
  xp: 0,
  solved: 0,
  puzzle: null,
  // Optional scratch values the player typed into unknown corners.
  scratch: {},
  answer: '',
  // Index into tutorialSteps(), or -1 when the tutorial is closed.
  tutorialStep: 0,
  done: false,
  earned: [],
  // Challenge rounds (0-2) completed in each realm. A realm's treasure
  // unlocks once all three distinct rounds are cleared.
  cleared: Array.from({ length: REALMS }, () => []),
  // Realm whose treasure is waiting to be opened, or null.
  pending: null,
  // Realm whose arrival scene is showing, or null. New adventures open on
  // the first realm's scene.
  arrival: 0,
  // Chosen when the dragon is won; can be changed later on the hero card.
  dragonPose: 'shoulder',
});

export const freshState = () => ({
  sound: true,
  hero: 'prince',
  ...freshProgress(),
  // Saved adventures of the heroes not being played, by hero.
  parked: {},
});

/** Park the current hero's adventure and pick up `hero`'s (or a new one). */
export function switchHero(state, hero) {
  if (hero === state.hero) return state;
  const { hero: current, sound, parked, ...progress } = state;
  const { [hero]: next = freshProgress(), ...others } = parked;
  return { ...next, hero, sound, parked: { ...others, [current]: progress } };
}

/** Start the current hero's adventure again; other heroes keep theirs. */
export const restartHero = ({ hero, sound, parked }) => ({
  ...freshState(),
  hero,
  sound,
  parked,
});

const isInt = (value, min, max) =>
  Number.isInteger(value) && value >= min && value <= max;
const isIntList = (value, min, max) =>
  Array.isArray(value) && value.every((item) => isInt(item, min, max));
const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const digitsOnly = (value, maxLength) =>
  String(value).replace(/\D/g, '').slice(0, maxLength);
const sameJson = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// A saved puzzle is kept only if its board matches the layout makePuzzle()
// builds for that realm. Only the numbers may differ, the target must be
// one the realm uses, and corners sharing a letter must hold equal values.
function isPuzzle(puzzle, realm) {
  if (!isPlainObject(puzzle)) return false;
  const layout = makePuzzle(realm);
  const targets = Array.from(
    { length: ROUNDS },
    (_, round) => makePuzzle(realm, round).target,
  );
  const { values } = puzzle;
  const lettersMatch = (letter) =>
    new Set(
      Object.entries(layout.letters)
        .filter(([, other]) => other === letter)
        .map(([corner]) => values[corner]),
    ).size === 1;
  return (
    isIntList(values, 1, 99) &&
    values.length === layout.values.length &&
    ['regions', 'positions', 'labels', 'unknown', 'letters', 'height'].every(
      (key) => sameJson(puzzle[key], layout[key]),
    ) &&
    targets.some((target) => sameJson(puzzle.target, target)) &&
    Object.values(layout.letters).every(lettersMatch)
  );
}

/**
 * Build a valid game state from whatever was stored. Only known fields with
 * the expected types are copied; anything else falls back to freshState().
 *
 * Older saves are upgraded: v1 used `level`, `free` and `wins` (a win count
 * per realm, not which rounds were won). A puzzle saved in the old format
 * is dropped, and the game generates a new one. Saves from before each hero
 * had their own adventure give it to the hero being played, and the
 * "warrior" is now the prince.
 */
export function normalize(saved) {
  const state = freshState();
  if (!isPlainObject(saved)) return state;
  Object.assign(state, normalizeProgress(saved));
  const hero = saved.hero === 'warrior' ? 'prince' : saved.hero;
  if (HEROES.includes(hero)) state.hero = hero;
  if (typeof saved.sound === 'boolean') state.sound = saved.sound;
  if (isPlainObject(saved.parked)) {
    for (const other of HEROES) {
      if (other !== state.hero && isPlainObject(saved.parked[other]))
        state.parked[other] = normalizeProgress(saved.parked[other]);
    }
  }
  return state;
}

function normalizeProgress(saved) {
  const state = freshProgress();

  const realm = saved.realm ?? saved.level;
  const bonus = saved.bonus ?? saved.free;
  if (isInt(realm, 0, REALMS - 1)) state.realm = realm;
  if (isInt(saved.round, 0, ROUNDS - 1)) state.round = saved.round;
  if (bonus === true && state.realm === REALMS - 1) state.bonus = true;
  if (isInt(saved.xp, 0, Number.MAX_SAFE_INTEGER)) state.xp = saved.xp;
  if (isInt(saved.solved, 0, Number.MAX_SAFE_INTEGER))
    state.solved = saved.solved;
  if (isIntList(saved.earned, 0, REALMS - 1))
    state.earned = [...new Set(saved.earned)];
  if (isInt(saved.pending, 0, REALMS - 1)) state.pending = saved.pending;
  // Unlike a new adventure, a loaded save only shows a scene if one was open.
  state.arrival = isInt(saved.arrival, 0, REALMS - 1) ? saved.arrival : null;
  if (DRAGON_POSES.includes(saved.dragonPose))
    state.dragonPose = saved.dragonPose;

  if (
    Array.isArray(saved.cleared) &&
    saved.cleared.length === REALMS &&
    saved.cleared.every((rounds) => isIntList(rounds, 0, ROUNDS - 1))
  ) {
    state.cleared = saved.cleared.map((rounds) => [...new Set(rounds)]);
  } else if (
    isIntList(saved.wins, 0, Number.MAX_SAFE_INTEGER) &&
    saved.wins.length === REALMS
  ) {
    // Credit up to as many rounds as there were wins. Realms whose treasure
    // was already earned count as complete.
    state.cleared = saved.wins.map((wins, realmIndex) =>
      state.earned.includes(realmIndex)
        ? [0, 1, 2]
        : [0, 1, 2].slice(0, Math.min(wins, ROUNDS)),
    );
  }

  // The in-progress puzzle is kept only if it is well-formed for this realm;
  // otherwise puzzle stays null and the game generates a new one.
  if (isPuzzle(saved.puzzle, state.realm)) {
    state.puzzle = saved.puzzle;
    if (typeof saved.done === 'boolean') state.done = saved.done;
    if (isInt(saved.tutorialStep, -1, 20))
      state.tutorialStep = saved.tutorialStep;
    if (typeof saved.answer === 'string')
      state.answer = digitsOnly(saved.answer, 4);
    if (isPlainObject(saved.scratch)) {
      for (const corner of state.puzzle.unknown) {
        if (saved.scratch[corner] != null)
          state.scratch[corner] = digitsOnly(saved.scratch[corner], 3);
      }
    }
  }
  return state;
}
