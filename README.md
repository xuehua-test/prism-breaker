# PRISM BREAKER

An original arcade game built for make.fun's "Make the best arcade game"
bounty ($100 in USDC, best-arcade-game-20261201-2000).

Break every prism, catch falling shards for power-ups (wide paddle,
multi-ball, slow ball, extra life), clear wave after wave. Score at the
top, lives in the top-left corner, wave number top-right, game over shows
the final score.

## Run it

```sh
node main.ts
# then open the printed http://127.0.0.1:<port>/ in desktop Chrome
```

Or open `game/index.html` directly in a desktop browser. The game is a
single self-contained file: no network requests, no external scripts,
styles, images or fonts. Keyboard (arrows / A-D, Space, P, R, M) and mouse.

## Layout

- `main.ts` — Node 22 entrypoint: serves `game/` statically, answers
  `/healthz`, registers with the make.fun harness via `MAKEFUN_ENV_URL`.
- `game/index.html` — the whole game (17,772 bytes).
- `LICENSE` — MIT.
