# The Ninth Bell — a tidekeeper's escape room

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/sw897636-web/the-ninth-bell-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/sw897636-web/the-ninth-bell-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

One locked gauge room, three locks, and a tide that will not wait. You are the
relief tidekeeper, shut in at low water. The room teaches its own way out:
soundings pinned in plain sight open a brass drawer, a violet torch reads what
the wall remembers in the dark, four digits open an iron cabinet, a crank winds
the clock to the ninth bell, and the clock teaches the order of the tide door's
three rings. Then the brass key turns.

Built for the [make.fun](https://make.fun) bounty
"Make the best escape room game"
([best-escape-room-game-20261221-1600](https://make.fun/bounty/best-escape-room-game-20261221-1600)).

## Play

Open `game/index.html` in a desktop browser — static files, no build step, no
network requests. Mouse and keyboard both work: click the room to look closer,
keys `1`–`5` select inventory items, digits feed the keypad, arrow keys turn
dials and rings, `H` asks for a hint once it unlocks (the room must stall
first), `Esc` steps back. Sound is synthesised in the browser; there are no
audio or image assets.

## How it is built

- `game/js/room.js` — the one-room scene as a single-frame SVG: window, tide
  chart, wall clock, brass drawer, iron cabinet, ring-locked tide door, and
  the ultraviolet reveal layer.
- `game/js/locks.js` — the three locks: brass dials, iron keypad, symbol rings.
- `game/js/clues.js` — the keeper's journal, cause lines, and the stall-gated
  hint ladder.
- `game/js/inventory.js` — five slots, one selected item, plain-language blurbs.
- `game/js/input.js` — keyboard play. `game/js/ui.js` — panels, toasts, ending.
- `game/js/audio.js` — every sound synthesised with WebAudio.
- `game/js/main.js` — the state machine chaining chart → drawer → torch →
  wall → cabinet → crank → clock → rings → key → dawn.
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` with the kit's `vendor/makefun-game.ts`.

## Handing it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. An original room, story, art and sounds; no commercial game's
names, characters, art, music or levels are used.
