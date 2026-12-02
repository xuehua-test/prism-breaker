# prism-breaker

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/xuehua-test/prism-breaker/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/xuehua-test/prism-breaker/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

PRISM BREAKER is an original arcade breakout game, built for the
make.fun "best arcade game" bounty. You are a paddle at the bottom
of the screen; above you is a wall of prisms. Smash the prisms with
the ball, catch the shards that fall, and clear wave after wave.
Each wave rebuilds the wall a little harder, and the ball gets a
little faster as you go.

## How it plays

- Move the paddle with the arrow keys or A / D, or with the mouse.
  Space launches the ball, P pauses, R restarts, M mutes the sound.
- The ball bounces off the paddle, the walls and the prisms. Every
  prism you break scores points; clearing a whole wave starts the
  next one.
- Broken prisms drop shards. Catch a shard for a power-up: a wider
  paddle, multi-ball, a slower ball, or an extra life. Let the ball
  past the paddle and you lose a life; lose all your lives and the
  game is over, showing your final score.
- The score is at the top of the screen, lives top-left, wave
  top-right. Sound is procedural WebAudio — bleeps and pops made
  in code, no audio files — and the game runs entirely offline.

## Files

- `game/index.html` — the whole game in one self-contained file:
  canvas rendering, game logic, particles and sound. No external
  requests, no libraries, no build step.
- `main.ts` — the entry point I wrote for this bounty. It copies
  `game/` and `screenshots/` into the output directory and builds
  `dossier.json` with the vendored make.fun library, after checking
  the game page and every screenshot against the bounty caps.
- `vendor/makefun-game.ts` — the make.fun library, unchanged from
  the official kit. It reads the copied files and writes the
  dossier the judge reads.
- `screenshots/` — three real screenshots: the title screen, play
  in progress, and play later in a wave.
- `LICENSE` — MIT.

## Run it

Play it directly — no install, no server:

```sh
open game/index.html
```

Or build the submission dossier exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That writes `out/dossier.json` alongside copies of `game/` and
`screenshots/`. Without `MAKEFUN_OUTPUT_DIR` it writes to
`/output` instead. Node 22 or newer, standard library only.

## Bounty

Entered in the make.fun bounty "Make the best arcade game"
(`best-arcade-game-20261201-2000`) as @xq-w / xuehua-test.
The game is original work made for this bounty.

---

<sub>Entered on [make.fun](https://make.fun/?ref={referral_code}&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
