# Curling Clash

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/1990wangy/curling-clash/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/1990wangy/curling-clash/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

A complete, original curling game for the desktop browser — championship
night at a floodlit ice arena, in one static HTML file. No build step, no
network requests, no external images, fonts or libraries: the crowd,
spotlights, advertising boards, LED scoreboard, textured ice, 3-D stones,
sweeper athletes, particles and sound are all drawn or synthesised in
code. Draw it to the button, or take theirs out: eight stones, one house,
no mercy.

![Curling Clash mid-end, stones in the house](screenshots/1-cover.jpg)

## Run it

Open `game/index.html` in a desktop browser and play — it runs fully
offline. Showcase positions (each a real, playable state): `?demo=1`
end 3 of a tournament match at 5–4 with a loaded house, `?demo=2` the
6–6 championship decider, `?demo=3` a stone mid-sweep, `?demo=4` a
slow-motion replay with an achievement toast; `?help=1` opens help.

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
- ★ **Tournament mode**: climb a 3-skip championship bracket — Pippa Lane
  the club rookie (draws everything), Marcus Voss the league veteran
  (guards his shot stone), Ingrid Halvorsen the world champion (ruthless
  take-outs). Each is a 4-end match with its own AI personality; bracket
  progress is remembered in `localStorage` (file://-safe). Quick matches
  against a three-difficulty AI skip are still there too.
- **Spin strength**: light / standard / heavy rotation (`1`/`2`/`3`) on top
  of curl direction (`Q`/`W`/`E`) — heavy spin bends late and hard around
  guards, and the glowing aim preview bends exactly as the stone will.
- **Slow motion & replay**: hold `Shift` while a stone slides to watch it
  crawl, or press `P` / Replay after any throw for a slow-motion replay
  with its full glowing trail and sweeping figures.
- **Live stats & achievements**: throws, in-the-house rate, take-outs and
  closest-to-button update every throw; take-outs, button shots, three
  counting stones, shutout ends and the arena crown pop achievement
  toasts and light up chips in the stats panel.
- Presentation: a night arena — animated crowd with camera flashes,
  swaying spotlight cones, glowing advertising boards, an LED scoreboard
  with stones-remaining pips, a painted centre-ice crest, pebbled and
  scratched ice with twinkling crystals, saturated house rings with rim
  light, big glossy stones with granite speckle and raised handles,
  3/4-view sweeper athletes with broom mist and ice spray, collision
  sparks, scoring confetti, pop-in banners, and synthesised WebAudio
  sound (throw, stone clicks, chimes) with a mute toggle.

## Controls

| Action | Input |
| --- | --- |
| Aim | Move mouse (dotted preview shows path + stopping point) |
| Throw | Hold mouse / `Space` to charge power, release to throw |
| Rotation | `Q` curl up · `W` straight · `E` curl down (or the buttons) |
| Spin strength | `1` light · `2` standard · `3` heavy (or the buttons) |
| Sweep | While your stone slides: hold mouse / `Space`, or scrub the mouse fast — farther and straighter |
| Slow-mo / replay | Hold `Shift` while a stone slides · `P` replays the last throw |
| Fine aim / preview power | `←` `→` / `↑` `↓` |
| Help / mute / restart / continue | `H` / `M` / `R` / `Enter` (or click after an end) |

Simplified rules (also in the in-game help): stones stopping before the hog
line are removed; stones past the back line or touching a side line are
out; no free-guard-zone protection; centre-to-button measurement.

## Structure

```
game/index.html          the whole game (HTML + CSS + JS, ~92 KB, offline)
main.ts                  entry build: copies game/ + screenshots/ to /output
                         (or $MAKEFUN_OUTPUT_DIR) and writes dossier.json
                         via buildDossier from vendor/makefun-game.ts
vendor/makefun-game.ts   make.fun kit library, copied verbatim from the kit
LICENSE                  MIT
tests/logic.test.mjs     collision / scoring / preview tests, extracted from
                         the pure-logic section of index.html
tests/dom-smoke.mjs      stubs the DOM and plays 30,000 frames headlessly
screenshots/             4 real browser screenshots (1280×1024 JPEG):
                         1-cover.jpg (tournament end 3, 5–4, heavy-spin
                         aim), 2-sweep.jpg (sweepers + ice spray),
                         3-tournament.jpg (6–6 final vs the champion,
                         bracket + stats), 4-replay.jpg (slow-mo replay
                         + achievement toast)
```

## License

MIT — see [LICENSE](LICENSE).

Entered on [make.fun](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) for the “Make the best curling game” bounty.
