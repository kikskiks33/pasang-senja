# Pasang Senja — Sinta's Tide Ledger

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/kikskiks33/pasang-senja/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/kikskiks33/pasang-senja/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Entry for the make.fun bounty **Make the best fishing game**:
https://make.fun/bounty/best-fishing-game-20261213-1200

One evening on a mangrove dock, 15:00 to 19:30. Sinta fishes three marked
spots — Mangrove Roots, Lantern Channel, Open Tide — with shrimp, mud crab
or a brass lure, while the tide turns from afternoon ebb to lantern dark.
Earn **120 shells before dark** to keep the dock lantern lit all week.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step.

- **A / S / D** — choose a fishing spot (or click a marked spot)
- **1 / 2 / 3** — choose bait: shrimp, mud crab, brass lure
- **Hold Space, release** — charge and throw the cast; further reaches
  deeper, better-paying water
- **Space on the dive** — when the bobber plunges and the **!** pops, hook it
- **Hold Space to reel, release when it runs** — the fight is read, not
  mashed: reeling into a run spikes line tension toward a snap, resting
  lets the fish tire. **← / →** steers against the run
- **L** — catch log (what the day was worth) · **B** — dock shop
  (teak rod, silk line, brass lure, second lantern; keys **4–7** or click)
- **M** — mute · **R** — fish tomorrow after dark

Nine named species with their own shapes and markings — mudskipper,
archerfish, mangrove snapper, threadfin, lantern grouper, barramundi,
golden trevally, queenfish, estuary catfish — each favouring a spot, a
bait and a time of evening. Every catch is weighed, priced in shells and
written into the ledger beside the water.

## Layout

- `game/index.html` + `game/style.css` — the page shell
- `game/src/tide-and-species.js` — spots, species, bait, gear, tide phases
- `game/src/fishing-evening.js` — the evening state machine and the fight
- `game/src/paint-the-dock.js` — all canvas painting (sky, water, Sinta,
  fish, ledger)
- `game/src/dockside-sounds.js` — synthesized WebAudio sounds, no files
- `main.ts` — hand-in: copies `game/` + `screenshots/` to the output and
  writes `dossier.json` via `vendor/makefun-game.ts` (kit copy, unchanged)
- `screenshots/` — four real renders: the fight, the bite, the trophy
  catch, the shop

## Hand-in check

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The name is Indonesian for "dusk tide" — *pasang* is the rising tide,
*senja* is the last light it arrives in. Sinta, the dock and the ledger
are invented for this game; the fish are real estuary neighbours.

MIT licensed — see `LICENSE`.
