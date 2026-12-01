# SUNPETAL ROWS — Grow the Season

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/vivivexa/sunpetal-rows/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/vivivexa/sunpetal-rows/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A four-season gardening game for the make.fun bounty
[best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200).
It runs in a desktop browser from static files, offline, with keyboard and
mouse — no build step, no library, no network request. Every shape and
sound is generated from code at runtime.

## The game

You are the gardener of Sunpetal Rows: eighteen raised beds, five crops
(tomato, carrot, sunflower, berry, pumpkin) and one year of 28 days —
Spring, Summer, Autumn, Winter, seven days each — that ends at the
Harvest Festival.

- **Plant** seeds in empty beds (keys 1–5 choose the crop). Crops pass
  through five visible stages: seed, sprout, leafy, budding, ripe.
- **Water** with the can in your hand; soil darkens as it wets, and the
  moisture bar under each bed tells you who is thirsty. Refill at the well.
  Rain waters everything; a heatwave drinks the beds dry.
- **Tend**: aphids settle on growing crops and stall them — click the
  flagged bed to shoo them off.
- **Harvest** ripe crops into your basket, then **sell** at the market
  stall. Prices drift daily and each crop has a favourite season
  (pumpkins rule autumn). Village orders pay a bonus for the right crop.
- **Upgrade** in the shop: a bigger watering can, garden boots, a
  scarecrow, a sprinkler that waters the driest bed, and greenhouse
  glass so winter grows at full pace.
- The season calendar, seed inventory, harvest basket and watering-can
  meter stay on screen the whole year. The festival grades your season
  from D to S.

Controls: WASD / arrows move · click a bed to walk there and tend it ·
E tend the nearest bed · Q cycle seeds · F sell the basket · B shop ·
P pause · Enter start / restart.

## Run it

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Or hand it in the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library in `vendor/makefun-game.ts`.

## Screenshots

The four screenshots in `screenshots/` are real renders of the game's own
code, staged deterministically at a fixed seed (`?shot=garden|harvest|
shop|festival&seed=7`): a summer garden mid-watering with every growth
stage on show, an autumn harvest with a full basket, the market shop,
and the Harvest Festival score.

## Layout

- `game/index.html` — the page; `game/src/` holds one module per system:
  `config` (tuning, bed grid, buttons), `crops` (five crops, five
  stages), `seasons` (calendar, weather), `world` (the simulation),
  `gardener` (movement, the can, the well), `pests` (aphids),
  `market` (prices, orders, upgrades), `render` (the painted garden),
  `hud` (calendar, inventories, shop and festival overlays), `input`,
  `audio` (synthesized garden sounds), `shots` (screenshot staging),
  `main` (boot and loop), `random` (seeded generator).
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged.
- `main.ts`, `serve.ts`, `shots.json`, `screenshots/`.

## License

MIT — see `LICENSE`.
