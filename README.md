# Curling Clash

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/1990wangy/curling-clash/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/1990wangy/curling-clash/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

A complete, original curling game for the desktop browser — one static HTML
file, no build step, no network requests, no external images, fonts or
libraries. Everything (ice, stones, house, sweepers, sound) is drawn or
synthesised in code. Draw it to the button, or take theirs out: eight
stones, one house, no mercy.

![Curling Clash mid-end, stones in the house](screenshots/1-cover.jpg)

## Run it

Open `game/index.html` in a desktop browser and play — it runs fully
offline. Handy variants: `game/index.html?demo=1` loads a mid-end house
position, `game/index.html?help=1` opens the help panel.

To run the entry build (Node ≥ 22), which copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Run the tests with `node tests/logic.test.mjs && node tests/dom-smoke.mjs`.

## The game

- You throw red, the AI throws gold. 2 / 4 / 6 / 8 ends (default 4),
  eight stones per side per end, alternating throws, hammer passes to the
  side that did not score, blank ends keep the hammer, ties go to an
  extra end.
- Scoring is real curling scoring: closest stone to the button wins the
  end and counts every stone closer than the opponent's best; only stones
  touching the house count.
- Physics: friction, rotation-driven curl that grows as the stone slows,
  equal-mass elastic stone collisions with spin transfer, hog-line and
  out-of-play (back/side line) removal.
- AI skip with three difficulties. It draws to the button, guards when it
  sits shot, and calls take-outs on your shot stone, with aim/power error
  scaled by difficulty and curl compensation on every call.
- Presentation: top-down pebbled ice with scratches, house rings, stone
  shadows and rotating handle markers, animated sweepers, ice-spray
  particles, dotted trajectory preview with a stopping marker, live
  scoreboard with per-end scores and stones remaining, and synthesised
  WebAudio sound (throw, stone clicks, scoring chime) with a mute toggle.

## Controls

| Action | Input |
| --- | --- |
| Aim | Move mouse (dotted preview shows path + stopping point) |
| Throw | Hold mouse / `Space` to charge power, release to throw |
| Rotation | `Q` curl up · `W` straight · `E` curl down (or the buttons) |
| Sweep | While your stone slides: hold mouse / `Space`, or scrub the mouse fast — farther and straighter |
| Fine aim / preview power | `←` `→` / `↑` `↓` |
| Help / mute / restart / continue | `H` / `M` / `R` / `Enter` (or click after an end) |

Simplified rules (also in the in-game help): stones stopping before the hog
line are removed; stones past the back line or touching a side line are
out; no free-guard-zone protection; centre-to-button measurement.

## Structure

```
game/index.html          the whole game (HTML + CSS + JS, ~43 KB, offline)
main.ts                  entry build: copies game/ + screenshots/ to /output
                         (or $MAKEFUN_OUTPUT_DIR) and writes dossier.json
                         via buildDossier from vendor/makefun-game.ts
vendor/makefun-game.ts   make.fun kit library, copied verbatim from the kit
LICENSE                  MIT
tests/logic.test.mjs     collision / scoring / preview tests, extracted from
                         the pure-logic section of index.html
tests/dom-smoke.mjs      stubs the DOM and plays 30,000 frames headlessly
screenshots/             4 real browser screenshots (1280×1024 JPEG):
                         1-cover.jpg (mid-end house), 2-aim.jpg (charging,
                         trajectory preview), 3-sweep.jpg (sweeping a
                         sliding stone), 4-help.jpg (help panel)
```

## License

MIT — see [LICENSE](LICENSE).

Entered on [make.fun](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) for the “Make the best curling game” bounty.
