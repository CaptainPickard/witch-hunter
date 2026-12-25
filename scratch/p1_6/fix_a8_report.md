# P1-6 A8 — scoped implementation report

Worktree `/tmp/wh-worldfeat`, branch `feat/world-visuals`, HEAD `3de2faf`. On entry, the only tracked modification was A7's unstaged `dsTick` edit at line 250. A8 leaves that line intact.

## A8-only diff

```diff
     if (CP.enabled && this.state === 'alive' &&
-        window.WH_GAME && window.WH_GAME.game &&
-        window.WH_GAME.game.regionManager) {
-      CP_RGM = window.WH_GAME.game.regionManager;
+        window.WH_GAME && window.WH_GAME.regionManager) {
+      CP_RGM = window.WH_GAME.regionManager;
```

The byte comparison against entry matches exactly those two replacements in one hunk in `prototype/js/player.js`. The unchanged guard header is still line 2556. `git diff --check` passed; the index and porcelain status match entry; `player.js` remains the only tracked modification. No git writes, no game/browser/harness execution.

## Static checks

- `node --check prototype/js/player.js`: exit 0.
- Amended valspec §8: ran all six greps verbatim. Output in order:

```text
205:    FD_RGM = (window.WH_GAME && window.WH_GAME.game) ?
206:      window.WH_GAME.game.regionManager : null;
2
2558:      CP_RGM = window.WH_GAME.regionManager;
58:    return window.WH_GAME ? window.WH_GAME.player : null;
37:  window.WH_GAME = game;
21:    regionManager: null,
```

The parked FD pair is byte-identical to entry (`5b6f9bb0023d0145e24535c9e06e1cfe1a7418a8b7c58439a53e6117158b1d27`). The two direct guarded resolutions are `dsTick` and camera pull; exactly one direct `CP_RGM` assignment.

- V2: verbatim probe B matched all seven anchor digests; `chain ordered = true`. The seam still has only `fdTick(target, want, dt);` and `dsTick(target, dt);`. Full marker evidence:

```text
chain 2531 | var target = this.pos.clone(); | 8b83823a17cc080c2acc191c009f370e96e16262c3263b0a8db7567471e74aca
chain 2556 | if (CP.enabled && this.state === 'alive' && | dff0d28dc3accf3726a37183731cd1a43671000e194d339907d5624d29863a6f
chain 2663 | if (want.y < floorY) want.y = floorY; | 888e09b7b32b69d43e7fd7c6f0a13c237ddc2da5bc79b25e5c149170ec925369
chain 2667 | fdTick(target, want, dt); | 77edffb933eec43f4c3c8d18df7e69b63ccd9b60b3ad09f46c520986e69c217e
chain 2675 | var lerp2 = 1 - Math.exp(-CFG.camFollowLerp * dt); | 2843f5f6b120dfdae940a02ae053c4c400c9b12c9ca5b0a48467bf8771798c9b
chain 2676 | this.camera.position.lerp(want, lerp2); | 379cc9127670208a844b684ad22939ef270d023a570fcdbf2feaece43859e1ee
chain 2678 | this.camera.lookAt(target); | dff8d383cfe3e28c766a6a4a8e3e2c12e973c006abb9ab6300a3b58deed2d6ec
```

- V4 (A8 scope): record block byte-identical to entry and `6b173af`, probe SHA-256 `8ed332b1e7a86f2847f5428b1da7bf1df5c45045e9f6b46122e4b49536816328`. Probe C matched the ten unchanged original marker digests. The old break needle is `MISSING` both before and after A8 due to the already-authorized blocker capture: `if (CP_D <= CP_LIM * CP_LIM) { CP_I = CP_K - 1; CP_BLOCKER = CP_C; break; }`. That live line is byte-identical to entry.
- V1: `git diff --exit-code 6b173af -- prototype/js/game.js` exited 0 with empty output. Renderer digest `ecd6896fa38272ed85b36511d62bed41f8b0caaf3335c076ecdbee27eafd1b56` (newline-inclusive); updateCamera call digest `40ce1249bf61c7497cd8b7b9236234081ce650bc44dd785fee762977b78cf574`; whole-file digest `d3eb64994e21e885fb401aa734ef93558ea0416d61e24758ed80ec681e51148c`.

Ready for Testerbot validation. No runtime result claimed.

BUILD: COMPLETE
