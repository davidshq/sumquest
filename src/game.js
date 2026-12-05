import {
  makePuzzle,
  regionTotals,
  wrongAnswerMessage,
  topics,
  realms,
  instructions,
  BOARD_WIDTH,
  layoutNames,
} from './puzzles.js';
import { tutorialSteps } from './tutorials.js';
import { avatar, rewards, icons, BUST_VIEWBOX } from './characters.js';
import { play as playSound, playFinale } from './audio.js';
import {
  load,
  save,
  profiles,
  addProfile,
  currentProfile,
  setCurrentProfile,
} from './storage.js';
import { normalize, switchHero, restartHero, HEROES, ROUNDS } from './state.js';
import { scene, realmStories } from './scenes.js';
import { finaleScene, CUES } from './finale.js';

// Rank title by number of treasures earned.
const RANKS = [
  'NOVICE ADVENTURER',
  'EXPLORER',
  'GUARDIAN',
  'CHAMPION',
  'MASTER HERO',
  'LEGENDARY HERO',
  'DRAGON HERO',
];
const LAST_REALM = realms.length - 1;
// The last realm's treasure is the dragon companion.
const DRAGON = LAST_REALM;

const byId = (id) => document.getElementById(id);
// Phones get an on-screen number pad: the system keyboard would cover the board.
// Matches the phone breakpoint in styles/game.css.
const PHONE_WIDTH = '(max-width: 600px)';
const phoneQuery = matchMedia(`(pointer: coarse) and ${PHONE_WIDTH}`);
const inputMode = () => (phoneQuery.matches ? 'none' : 'numeric');
// The field the number pad types into: the answer or a scratch corner.
let padTarget = 'answerInput';
// Phones show the hero card as a full-screen view opened from the header.
const narrowQuery = matchMedia(PHONE_WIDTH);
let profile = currentProfile();
let heroNoteTimer;
let stopMusic = () => {};
let state;

const play = (sound) => playSound(sound, state.sound);
const digitsOnly = (value, maxLength) =>
  String(value ?? '')
    .replace(/\D/g, '')
    .slice(0, maxLength);
const listWords = (words) =>
  words.length < 2
    ? words.join('')
    : words.slice(0, -1).join(', ') + ' and ' + words.at(-1);

function persist() {
  byId('saveStatus').textContent = save(profile, state)
    ? '✓ Adventure saved on this device'
    : 'Progress retained for this session only.';
}

function showMessage(text, className = '') {
  byId('message').textContent = text;
  byId('message').className = className;
}

function currentSteps() {
  return tutorialSteps(state.puzzle, state.realm);
}

function startPuzzle() {
  state.puzzle = makePuzzle(
    state.realm,
    state.bonus ? state.round + ROUNDS : state.round,
  );
  state.scratch = {};
  state.answer = '';
  state.done = false;
  // The guided tutorial opens by itself on each realm's first challenge,
  // but not when revisiting a realm whose treasure is already won.
  state.tutorialStep =
    state.round === 0 && !state.bonus && !state.earned.includes(state.realm)
      ? 0
      : -1;
  showMessage('');
  render();
}

function switchProfile(name) {
  profile = name;
  setCurrentProfile(name);
  state = normalize(load(name));
  byId('heroNote').textContent = '';
  resume();
}

// Show the loaded adventure, or start its first puzzle if it's brand new.
function resume() {
  if (!state.puzzle) startPuzzle();
  else {
    render();
    showMessage(state.done ? '★ Challenge complete!' : '', 'ok');
  }
}

const firstUnclearedRound = (realm) =>
  [0, 1, 2].find((round) => !state.cleared[realm].includes(round)) ?? 0;

// Winning means every realm's treasure is earned, in any order.
const hasWon = () => state.earned.length === rewards[state.hero].length;

const hasUnsavedWork = () =>
  !state.done &&
  (state.answer !== '' || Object.values(state.scratch).some(Boolean));

function renderHero() {
  const { hero, earned, realm, dragonPose } = state;
  byId('avatar').innerHTML = avatar(hero, earned, { dragonPose });
  byId('heroName').textContent =
    (hero === 'prince' ? 'Prince' : 'Princess') + ' of the Realms';
  byId('rank').textContent = RANKS[earned.length];
  for (const choice of HEROES) {
    byId(choice).className = hero === choice ? 'primary' : '';
    byId(choice).setAttribute('aria-pressed', String(hero === choice));
  }
  byId('items').innerHTML = rewards[hero]
    .map((name, index) => {
      const isEarned = earned.includes(index);
      return `<div class="item ${isEarned ? 'earned' : ''}"><span>${isEarned ? icons[hero][index] : '🔒'}</span>${name}</div>`;
    })
    .join('');

  const cleared = state.cleared[realm].length;
  const left = Math.max(0, ROUNDS - cleared);
  byId('rewardProgress').style.width =
    Math.min(100, (cleared / ROUNDS) * 100) + '%';
  byId('rewardGoal').textContent = earned.includes(realm)
    ? 'Realm treasure collected!'
    : left === 0
      ? `Open the treasure chest to claim the ${rewards[hero][realm]}!`
      : `${left} more ${left === 1 ? 'challenge' : 'challenges'} to unlock ${rewards[hero][realm]}.`;

  // The phone header shows a head-and-shoulders crop of the same drawing.
  byId('heroBust').innerHTML = avatar(hero, earned, {
    id: 'bust',
    viewBox: BUST_VIEWBOX,
    dragonPose,
  });
  // Once the dragon is won, the hero card lets the player move it.
  byId('dragonPose').hidden = !earned.includes(DRAGON);
  byId('watchFinale').hidden = !hasWon();
  for (const button of byId('dragonPose').querySelectorAll('button'))
    button.setAttribute(
      'aria-pressed',
      String(button.dataset.pose === dragonPose),
    );
  byId('heroButtonRank').textContent = RANKS[earned.length];
  byId('heroButtonProgress').style.width = byId('rewardProgress').style.width;
  byId('heroButton').setAttribute(
    'aria-label',
    `Your hero: ${RANKS[earned.length].toLowerCase()}, ` +
      `${earned.length} of ${rewards[hero].length} treasures. ` +
      byId('rewardGoal').textContent,
  );
}

// On phones the hero card opens full screen, so the rest of the game is made
// inert: keyboards and screen readers can't wander behind it.
function setHeroOpen(open) {
  const card = byId('heroCard');
  const modal = open && narrowQuery.matches;
  card.classList.toggle('open', open);
  byId('heroButton').setAttribute('aria-expanded', String(open));
  for (const part of byId('game').children)
    if (part !== card) part.inert = modal;
  if (modal) card.setAttribute('role', 'dialog');
  else card.removeAttribute('role');
  if (narrowQuery.matches) byId(open ? 'heroClose' : 'heroButton').focus();
}

function describeCorner(puzzle, corner) {
  const letter = puzzle.letters[corner];
  const name = layoutNames(state.realm).corners[corner];
  const parts = [`Corner ${corner + 1} (${name})`];
  if (!puzzle.unknown.includes(corner))
    parts.push(`given ${puzzle.values[corner]}`);
  else parts.push(letter ? `unknown ${letter}` : 'unknown');
  if (puzzle.target.includes(corner)) parts.push('gold target');
  return parts.join(', ');
}

// Text version of the board for screen readers; the SVG itself is hidden
// from assistive technology.
function describeBoard(puzzle, totals) {
  const corners = puzzle.positions.map(
    (_, corner) => `<li>${describeCorner(puzzle, corner)}</li>`,
  );
  const names = layoutNames(state.realm);
  const regions = puzzle.regions.map((regionCorners, index) => {
    const corners = listWords(
      regionCorners.map((corner) => names.corners[corner]),
    );
    const region = names.regions[index];
    return `<li>The ${region}: ${corners} add up to ${totals[index]}</li>`;
  });
  return `<div class="sr-only"><p>Puzzle board.</p><ul>${corners.join('')}</ul><ul>${regions.join('')}</ul></div>`;
}

function renderBoard() {
  const puzzle = state.puzzle;
  const totals = regionTotals(puzzle);
  const step = state.done ? null : currentSteps()[state.tutorialStep];
  const focusCorners = step?.focusCorners ?? [];
  const focusRegions = step?.focusRegions ?? [];
  const width = BOARD_WIDTH;
  const height = puzzle.height;

  byId('board').style.aspectRatio = `${width}/${height}`;
  byId('board').style.setProperty('--ratio', String(width / height));
  let html = describeBoard(puzzle, totals);
  html += `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true">`;
  puzzle.regions.forEach((corners, index) => {
    const points = corners
      .map((corner) => puzzle.positions[corner].join(','))
      .join(' ');
    const [labelX, labelY] = puzzle.labels[index];
    const focused = focusRegions.includes(index);
    const fill = state.done ? '#215c48' : focused ? '#294b69' : '#24364f';
    html +=
      `<polygon points="${points}" fill="${fill}" stroke="${focused ? '#8ddcff' : '#8da6bf'}" stroke-width="${focused ? 2.6 : 1.5}"/>` +
      `<text x="${labelX}" y="${labelY - 7}" text-anchor="middle" font-size="10" font-weight="bold" fill="#c8d9ed">SUM</text>` +
      `<text x="${labelX}" y="${labelY + 21}" text-anchor="middle" font-size="28" font-weight="bold" fill="#fff0b9">${totals[index]}</text>`;
  });
  html += '</svg>';

  puzzle.positions.forEach(([x, y], corner) => {
    const style = `left:${(x / width) * 100}%;top:${(y / height) * 100}%`;
    const className =
      'vertex' +
      (focusCorners.includes(corner) ? ' hl' : '') +
      (puzzle.target.includes(corner) ? ' target' : '');
    html += puzzle.unknown.includes(corner)
      ? `<input id="corner${corner}" class="${className}" style="${style}" inputmode="${inputMode()}" maxlength="3" value="${digitsOnly(state.scratch[corner], 3)}" placeholder="${puzzle.letters[corner] || '?'}" aria-label="${describeCorner(puzzle, corner)}, optional scratch work">`
      : `<div class="${className}" style="${style}" aria-hidden="true">${puzzle.values[corner]}</div>`;
  });
  byId('board').innerHTML = html;

  for (const corner of puzzle.unknown) {
    const input = byId('corner' + corner);
    input.onfocus = () => {
      padTarget = input.id;
      input.select();
      play('click');
    };
    input.oninput = () => {
      input.value = digitsOnly(input.value, 3);
      state.scratch[corner] = input.value;
      persist();
    };
    input.onkeydown = (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        input.blur();
      }
    };
  }
}

function renderRealmButtons() {
  byId('stages').replaceChildren();
  topics.forEach((topic, realm) => {
    const button = document.createElement('button');
    const earned = state.earned.includes(realm);
    // Short labels keep all six on one row; the current realm's topic is
    // spelled out where there is room.
    button.innerHTML = `${earned ? '★ ' : ''}${realm + 1}<span class="topic"> · ${topic}</span>`;
    button.setAttribute(
      'aria-label',
      `Realm ${realm + 1}: ${topic}${earned ? ' (treasure earned)' : ''}`,
    );
    button.className = state.realm === realm ? 'active' : '';
    if (state.realm === realm) button.setAttribute('aria-current', 'true');
    button.disabled = state.pending !== null;
    button.onclick = () => {
      if (
        hasUnsavedWork() &&
        !confirm(
          'Leave this puzzle? Your answer and scratch work will be erased.',
        )
      )
        return;
      play('click');
      const arriving = realm !== state.realm;
      state.realm = realm;
      state.round = firstUnclearedRound(realm);
      state.bonus = false;
      if (arriving) state.arrival = realm;
      startPuzzle();
      if (arriving) byId('arrivalContinue').focus();
    };
    byId('stages').append(button);
  });
}

function renderTutorial() {
  const steps = currentSteps();
  const step = steps[state.tutorialStep];
  byId('tutorial').hidden = !step || state.done;
  if (!step) return;
  byId('stepCount').textContent =
    `GUIDED TUTORIAL · ${state.tutorialStep + 1} OF ${steps.length}`;
  byId('stepTitle').textContent = step.title;
  byId('stepText').textContent = step.text;
  byId('equation').textContent = step.equation;
  byId('prev').disabled = state.tutorialStep === 0;
  byId('forward').textContent =
    state.tutorialStep === steps.length - 1 ? 'Try it myself →' : 'Next step →';
}

// The banner only changes with the realm, so redraw it only then.
function renderBanner() {
  const banner = byId('realmBanner');
  if (banner.dataset.realm === String(state.realm)) return;
  banner.dataset.realm = String(state.realm);
  banner.innerHTML = scene(state.realm, 'banner', { banner: true });
}

function renderArrival() {
  const realm = state.arrival;
  // The hero stands in the scene of the realm they are entering.
  byId('arrivalScene').innerHTML =
    scene(realm, 'arrival', { label: `${realms[realm]} illustration` }) +
    `<div class="arrival-hero">${avatar(state.hero, state.earned, {
      id: 'arrival',
      dragonPose: state.dragonPose,
    })}</div>`;
  byId('arrivalStep').textContent =
    `REALM ${realm + 1} OF ${realms.length} · ${topics[realm].toUpperCase()}`;
  byId('arrivalTitle').textContent = realms[realm];
  byId('arrivalText').textContent = realmStories[realm];
  byId('arrivalAbout').hidden = realm !== 0;
}

function render() {
  renderHero();
  byId('sound').textContent = state.sound ? '🔊' : '🔇';
  byId('sound').setAttribute('aria-pressed', String(state.sound));
  byId('level').textContent = `${state.realm + 1} / ${realms.length}`;
  byId('xp').textContent = state.xp + ' XP';
  byId('solved').textContent = state.solved;
  renderRealmButtons();
  byId('heading').textContent = topics[state.realm];
  byId('challenge').textContent =
    realms[state.realm].toUpperCase() +
    ' · ' +
    (state.bonus
      ? 'BONUS PRACTICE'
      : `CHALLENGE ${state.round + 1} OF ${ROUNDS}`);
  byId('instructions').textContent = instructions[state.realm];
  renderTutorial();

  const awaitingTreasure = state.pending !== null;
  // A treasure is always opened before the next realm's scene is shown.
  const arriving = state.arrival !== null && !awaitingTreasure;
  byId('answerInput').value = state.answer;
  byId('answerInput').disabled = state.done;
  byId('answerInput').inputMode = inputMode();
  updateKeypad();
  byId('check').hidden = state.done;
  byId('next').hidden = !state.done || awaitingTreasure;
  byId('reward').hidden = !awaitingTreasure;
  byId('arrival').hidden = !arriving;
  byId('playArea').hidden = awaitingTreasure || arriving;
  if (arriving) renderArrival();
  renderBanner();
  if (awaitingTreasure) {
    byId('rewardTitle').textContent = realms[state.pending] + ' conquered!';
    byId('rewardText').textContent =
      'A new ' +
      rewards[state.hero][state.pending].toLowerCase() +
      ' awaits your hero.';
  }
  // The dragon is claimed by choosing where it goes.
  const choosingDragon = state.pending === DRAGON;
  byId('claim').hidden = choosingDragon;
  byId('dragonChoice').hidden = !choosingDragon;
  renderBoard();
  persist();
}

function checkAnswer() {
  if (state.done || !state.answer) return;
  const mistake = wrongAnswerMessage(state.puzzle, state.answer);
  if (mistake) {
    play('bad');
    showMessage(mistake, 'bad');
    byId('answerInput').select();
    return;
  }
  state.done = true;
  state.xp += 100;
  state.solved++;
  const cleared = state.cleared[state.realm];
  // Bonus practice rounds don't count toward a realm's three challenges.
  if (!state.bonus && !cleared.includes(state.round)) cleared.push(state.round);
  if (cleared.length >= ROUNDS && !state.earned.includes(state.realm)) {
    state.pending = state.realm;
    play('treasure');
  } else play('win');
  render();
  showMessage('★ Correct! +100 XP', 'ok');
}

function claimTreasure() {
  if (state.pending === null) return;
  const realm = state.pending;
  if (!state.earned.includes(realm)) state.earned.push(realm);
  state.pending = null;
  render();
  showMessage('Treasure unlocked: ' + rewards[state.hero][realm] + '!', 'ok');
  // The last treasure starts the victory parade, which has its own music.
  if (hasWon()) {
    showFinale();
    return;
  }
  play('treasure');
  // On phones the hero card is tucked away, so open it to show the new item.
  if (narrowQuery.matches) setHeroOpen(true);
}

// Play the victory parade from the start (again, if it's already showing).
function showFinale() {
  const { hero, earned, dragonPose, xp, solved } = state;
  byId('finaleStage').innerHTML = finaleScene(hero, earned, dragonPose);
  byId('finaleText').textContent =
    `${xp.toLocaleString()} XP and ${solved} puzzles solved. ` +
    'Your dragon is a hero too… mostly.';
  stopMusic();
  stopMusic = playFinale(CUES, state.sound);
  if (!byId('finale').open) byId('finale').showModal();
}

function nextPuzzle() {
  if (!state.done || state.pending !== null) return;
  state.round++;
  let arriving = false;
  if (state.round >= ROUNDS) {
    state.round = 0;
    if (state.realm < LAST_REALM) {
      state.realm++;
      state.arrival = state.realm;
      arriving = true;
    } else state.bonus = true;
  }
  startPuzzle();
  if (arriving) byId('arrivalContinue').focus();
}

function enterRealm() {
  state.arrival = null;
  play('click');
  render();
  byId('heading').focus();
}

function setTutorialStep(step) {
  state.tutorialStep = step;
  render();
  if (!byId('tutorial').hidden) revealAboveBar(byId('tutorial'));
}

// On tablets and phones the answer bar stays at the bottom of the screen.
// Scroll just enough that `element` isn't hidden behind it.
function revealAboveBar(element) {
  const box = element.getBoundingClientRect();
  const overlap =
    box.bottom + 8 - byId('answerBar').getBoundingClientRect().top;
  if (overlap > 0) window.scrollBy(0, Math.min(overlap, box.top - 8));
}

// Like a phone keyboard, the pad shows only while a number field is in use.
function updateKeypad(event) {
  const field = document.activeElement;
  const inUse =
    field?.id === 'answerInput' || Boolean(field?.closest('#board, #keypad'));
  const show = phoneQuery.matches && !state.done && inUse;
  const pad = byId('keypad');
  // Focus only ever opens the pad. Closing waits until a tap has finished:
  // closing as the finger lands would shift the page, and the tapped button
  // would move out from under it.
  if (event?.type === 'focusin' && !show) return;
  const wasHidden = pad.hidden;
  pad.hidden = !show;
  // As a keyboard would, push the page up so the board stays in view.
  if (wasHidden && show) revealAboveBar(byId('board'));
}
function pressKey(key) {
  if (key === 'check') {
    checkAnswer();
    return;
  }
  const field = byId(padTarget) ?? byId('answerInput');
  if (field.disabled) return;
  field.value = key === 'back' ? field.value.slice(0, -1) : field.value + key;
  // Reuse the field's own input handler to clean and save the value.
  field.dispatchEvent(new Event('input'));
}
function setMenuOpen(open) {
  byId('menuBox').hidden = !open;
  byId('menu').setAttribute('aria-expanded', String(open));
}

byId('answerForm').onsubmit = (event) => {
  event.preventDefault();
  checkAnswer();
};
byId('answerInput').onfocus = () => {
  padTarget = 'answerInput';
};
byId('answerInput').oninput = () => {
  state.answer = digitsOnly(byId('answerInput').value, 4);
  byId('answerInput').value = state.answer;
  persist();
};
document.addEventListener('focusin', updateKeypad);
document.addEventListener('click', updateKeypad);
document.addEventListener('keyup', updateKeypad);

for (const key of byId('keypad').querySelectorAll('button')) {
  // Keep focus (and the highlighted field) where it is while tapping keys.
  key.onpointerdown = (event) => event.preventDefault();
  key.onclick = () => pressKey(key.dataset.key);
}
phoneQuery.addEventListener('change', render);
// The full-screen hero view is phone-only; don't leave it open (or the game
// inert) when the screen widens.
narrowQuery.addEventListener('change', () => {
  if (byId('heroCard').classList.contains('open')) setHeroOpen(false);
});
byId('heroButton').onclick = () => setHeroOpen(true);
byId('heroClose').onclick = () => setHeroOpen(false);
document.addEventListener('keydown', (event) => {
  // The parade's dialog closes itself on Escape.
  if (event.key !== 'Escape' || byId('finale').open) return;
  if (!byId('menuBox').hidden) {
    setMenuOpen(false);
    byId('menu').focus();
  } else if (byId('heroCard').classList.contains('open')) setHeroOpen(false);
});
// Tapping anywhere outside the open menu closes it.
document.addEventListener('click', (event) => {
  if (!event.target.closest('#menuBox, #menu')) setMenuOpen(false);
});
byId('claim').onclick = byId('chest').onclick = claimTreasure;
byId('watchFinale').onclick = showFinale;
byId('finaleReplay').onclick = showFinale;
byId('finaleClose').onclick = () => byId('finale').close();
// However the dialog closes (button or Escape), stop the music and the scene.
byId('finale').onclose = () => {
  stopMusic();
  stopMusic = () => {};
  byId('finaleStage').replaceChildren();
};
for (const group of ['dragonChoice', 'dragonPose'])
  for (const button of byId(group).querySelectorAll('button'))
    button.onclick = () => {
      state.dragonPose = button.dataset.pose;
      if (state.pending === DRAGON) claimTreasure();
      else {
        play('click');
        render();
      }
    };
// Each hero has their own adventure; switching picks up where that hero
// left off.
for (const hero of HEROES)
  byId(hero).onclick = () => {
    if (hero === state.hero) return;
    const previous = state.hero;
    state = switchHero(state, hero);
    // Switching swaps the whole adventure, so say the old one isn't lost.
    // The note fades after a while so it doesn't crowd the hero card.
    const note = byId('heroNote');
    note.textContent = `Your ${previous}'s adventure is saved. Switch back any time.`;
    clearTimeout(heroNoteTimer);
    heroNoteTimer = setTimeout(() => (note.textContent = ''), 6000);
    play('click');
    resume();
  };
byId('teach').onclick = () => {
  if (state.done) return;
  play('hint');
  setTutorialStep(0);
};
byId('prev').onclick = () =>
  setTutorialStep(Math.max(0, state.tutorialStep - 1));
byId('forward').onclick = () =>
  setTutorialStep(
    state.tutorialStep + 1 >= currentSteps().length
      ? -1
      : state.tutorialStep + 1,
  );
byId('close').onclick = () => setTutorialStep(-1);
byId('clearScratch').onclick = () => {
  state.scratch = {};
  renderBoard();
  persist();
};
byId('next').onclick = nextPuzzle;
byId('arrivalContinue').onclick = enterRealm;
byId('sound').onclick = () => {
  state.sound = !state.sound;
  play('win');
  render();
};
byId('menu').onclick = () => setMenuOpen(byId('menuBox').hidden);
byId('resume').onclick = () => setMenuOpen(false);
byId('restart').onclick = () => {
  if (
    confirm(`Start a new adventure? This resets the ${state.hero}’s progress.`)
  ) {
    state = restartHero(state);
    byId('heroNote').textContent = '';
    setMenuOpen(false);
    startPuzzle();
    // A new adventure opens on the first realm's arrival scene.
    byId('arrivalContinue').focus();
  }
};

function renderProfileList() {
  const select = byId('profile');
  select.replaceChildren();
  for (const name of profiles()) {
    const option = document.createElement('option');
    option.value = option.textContent = name;
    select.append(option);
  }
  select.value = profile;
}
byId('profile').onchange = () => switchProfile(byId('profile').value);
byId('addProfile').onclick = () => {
  const name = prompt('Player nickname (stored only on this device)')
    ?.trim()
    .slice(0, 40);
  if (name) {
    addProfile(name);
    switchProfile(name);
    renderProfileList();
  }
};

renderProfileList();
switchProfile(profile);
if ('serviceWorker' in navigator)
  navigator.serviceWorker.register('./sw.js').catch(() => {});
