# SumQuest — Heroes of the Six Realms

A free, untimed math adventure that teaches region sums and algebraic reasoning. Choose a prince or princess, solve puzzles, and unlock equipment by completing three challenges in each of six realms. Each hero has their own adventure, so every treasure is won twice: once as the prince and once as the princess. Gold circles identify the values whose combined sum is the answer. All editable circles are optional scratch work; only the separate answer box is graded. Using the step-by-step tutorial never reduces rewards.

## Run locally

No dependencies or build step. From this folder, run:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. Alternatively `npm start` runs the same command. Use a local HTTP server rather than opening index.html directly, because the project uses JavaScript modules.

## Publish to GitHub Pages

1. Create a repository named `sumquest` and upload the contents of this folder to the root of its `main` branch.
2. In Settings → Pages, select Deploy from a branch, `main`, and `/ (root)`.
3. Save. The game will be served at `https://YOUR-USERNAME.github.io/sumquest/`.

For itch.io, zip the **contents** of the project (index.html at the archive root), upload as an HTML game and enable browser play. For Cloudflare Pages or Netlify, publish this directory as a static site, with no build command.

## Install and offline play

On a supported browser, use Install app or Add to Home Screen. The service worker caches the game on its first successful visit over HTTPS or localhost. Offline mode is available after caching finishes. Browser storage holds each local player profile, progress, scratch work and equipment. Clearing site data removes saves. No accounts, analytics, external assets or network APIs are required.

## Development

- `src/puzzles.js`: puzzle generation, totals and answers
- `src/tutorials.js`: step-by-step explanations
- `src/characters.js`: layered SVG heroes and rewards
- `src/scenes.js`: illustrated SVG scene and story for each realm
- `src/finale.js`: the victory parade shown after winning all six treasures, and the timings its music follows
- `src/audio.js`: synthesized sound effects and the victory parade music
- `src/storage.js`: local player profiles and saves
- `src/state.js`: game state defaults, save validation and upgrades from older saves
- `src/game.js`: UI and game logic
- `src/worksheet.js` and `src/print.js`: printable puzzle sheets with an answer key (`print.html`)
- `about.html`: what a region sum is and who the game is for, for parents and teachers
- `styles/game.css`: responsive design; `styles/pages.css`: the About and print pages
- `sw.js`: offline support. It fetches from the network first and falls back to its cache, so published changes reach players on their next visit. Add any new file the game loads to its `ASSETS` list.
- `tests/`: math, tutorial, save and storage tests

Run `npm test` with Node.js 20+; no npm install needed. Tests independently derive targets from region totals and given numbers and check the final tutorial calculation for 1,800 generated puzzles.

Run `npm run format` to format the code with Prettier (fetched by `npx`, not installed), or `npm run format:check` to check it.

The project includes original vector artwork and synthesized audio. Review the included proposed MIT license before publishing under your own name.
