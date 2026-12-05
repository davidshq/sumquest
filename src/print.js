// Fills print.html with puzzle sheets and an answer key.
import { realms, topics, answerFor } from './puzzles.js';
import {
  perPage,
  worksheetPuzzles,
  workingFor,
  printBoard,
  printInstructions,
} from './worksheet.js';

const byId = (id) => document.getElementById(id);
const SITE = 'davidshq.github.io/sumquest';

const realmSelect = byId('realm');
realms.forEach((name, realm) => {
  const option = document.createElement('option');
  option.value = String(realm);
  option.textContent = `Realm ${realm + 1}: ${name} · ${topics[realm]}`;
  realmSelect.append(option);
});

// Realm 1 is the usual starting point; the address can preselect another.
const params = new URLSearchParams(location.search);
realmSelect.value = params.get('realm') ?? '0';
if (realmSelect.selectedIndex < 0) realmSelect.value = '0';

// A mixed sheet walks the realms in order, so a short one stops early.
const heading = (choice, count) =>
  choice === 'mixed'
    ? `Mixed review · Realms 1 to ${Math.min(count, realms.length)}`
    : `Realm ${choice + 1}: ${realms[choice]} · ${topics[choice]}`;

const instructionFor = (choice) =>
  choice === 'mixed'
    ? 'The number inside each shape is the sum of its corners. Find the combined sum of the double-ringed corners. Each puzzle names its realm.'
    : `The number inside each shape is the sum of its corners. ${printInstructions(choice)} You do not need to find each corner on its own.`;

function sheetHeader(choice, count, kind, page, pages) {
  return `<header><div><small>SUMQUEST PUZZLE SHEET${kind}</small><h2>${heading(choice, count)}</h2></div><div class="line">${
    kind ? '' : 'Name ______________________ &nbsp; Date __________ &nbsp; '
  }Sheet ${page} of ${pages}</div></header>`;
}

const sheetFooter = (note) =>
  `<footer><span>${note}</span><span>${SITE} · free to copy for home and classroom use</span></footer>`;

function render() {
  const value = realmSelect.value;
  const choice = value === 'mixed' ? 'mixed' : Number(value);
  const pageCount = Number(byId('pages').value);
  const each = choice === 'mixed' ? 4 : perPage(choice);
  const puzzles = worksheetPuzzles(choice, each * pageCount);
  const totalPages = pageCount + 1;
  let html = '';

  for (let page = 0; page < pageCount; page++) {
    const slice = puzzles.slice(page * each, (page + 1) * each);
    html += `<article class="sheet">${sheetHeader(choice, puzzles.length, '', page + 1, totalPages)}<p class="instructions">${instructionFor(choice)} Write your work in the empty circles if it helps.</p><div class="boards boards-${each}">`;
    slice.forEach(({ realm, puzzle }, i) => {
      const number = page * each + i + 1;
      const realmNote =
        choice === 'mixed'
          ? ` <span class="muted">${realms[realm]}</span>`
          : '';
      html += `<div class="puzzle"><strong>${number}.${realmNote}</strong>${printBoard(puzzle, realm)}<span class="line">Sum of the ringed corners: ____________</span></div>`;
    });
    html += `</div>${sheetFooter(`Answer key on the last page`)}</article>`;
  }

  html += `<article class="sheet key">${sheetHeader(choice, puzzles.length, ' · ANSWER KEY', totalPages, totalPages)}<p class="instructions">Each answer is the combined sum of the ringed corners. The working shows the same steps the game's Teach me button uses, so you can talk a child through a miss.</p><div class="answers">`;
  puzzles.forEach(({ realm, puzzle }, i) => {
    const lines = workingFor(puzzle, realm)
      .map((line) => `<span>${line}</span>`)
      .join('');
    html += `<div class="answer"><strong>${i + 1}. Answer: ${answerFor(puzzle)}</strong>${lines}</div>`;
  });
  html += `</div><div class="slips"><strong>Common slips to listen for</strong><ul><li>Answering with the number inside the shape. That is the whole region, not the ringed corners.</li><li>Trying to find each ringed corner separately. The puzzle only asks for their sum, and usually they cannot be found one by one.</li><li>Adding a given corner to the total instead of subtracting it.</li></ul></div>${sheetFooter('Sheets can be printed for any realm, or mixed across realms for review.')}</article>`;

  byId('sheets').innerHTML = html;
  document.title = `${heading(choice, puzzles.length)} — SumQuest puzzle sheet`;
}

byId('options').onsubmit = (event) => {
  event.preventDefault();
  render();
};
realmSelect.onchange = render;
byId('pages').onchange = render;
byId('print').onclick = () => window.print();
render();
