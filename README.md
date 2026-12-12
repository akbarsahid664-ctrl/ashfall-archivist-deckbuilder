# Ashfall Archivist

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/akbarsahid664-ctrl/ashfall-archivist-deckbuilder/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/akbarsahid664-ctrl/ashfall-archivist-deckbuilder/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder for the [make.fun best roguelike deckbuilder game bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
([competition page](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)).
The great library tower is burning from the top down. You are its last
archivist: climb nine floors of smoke and ink, build a deck from the pages
you save, and face **The Burning Index** before the catalogue is ash.

## Play

Open `game/index.html` in a desktop browser, or serve it:

```sh
node serve.ts   # http://localhost:8080/
```

- **The map is the run.** Nine floors of branching rooms — battles, elites
  (relics), rests (heal or upgrade), shops (buy, remove), strange rooms,
  treasure — and one boss at the top. Route choice is half the game.
- **Enemies telegraph intents.** The bubble above each enemy is exactly
  what it will do next: attack for X, block, buff, hex, summon.
- **Smolder** is your signature: it burns an enemy at the start of its
  turn, then fades by 1. Stack it early, Fan the Flames to spread it,
  kindle Kindling off it, or take Inferno Index and watch it burn twice.
- 28 cards with upgrades, 10 relics, 4 potions, 9 enemy kinds with move
  cycles, an enraging boss, events with real trade-offs, seeded runs.
- **Mouse:** click a card, click its target. **Keyboard:** 1–9 select
  cards, Enter ends the turn, Esc cancels. Synthesized WebAudio sound.

## Layout

- `game/` — the static game (no build step, no network requests, no assets).
  - `game/src/cards.js` — the card pool as data + upgrades
  - `game/src/enemies.js` — enemy move cycles and encounter tables
  - `game/src/relics.js` — relics and potions
  - `game/src/state.js` — run state and the branching tower map
  - `game/src/combat.js` — turns, energy, Block, Smolder, intents
  - `game/src/render.js` — every screen as DOM; `art.js` draws all SVG art
  - `game/src/main.js` — input routing, rooms, shop, events
  - `game/src/shots.js` — posed screenshot scenes (`?shot=cover|map|reward|victory&seed=7`)
- `screenshots/` — real renders of the game in a browser.
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output and writes `dossier.json` via `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.
