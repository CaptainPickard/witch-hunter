# P1-6-A7 scoped fix report

Worktree `/tmp/wh-worldfeat`, branch `feat/world-visuals`, clean baseline `a87b7cd`.

## Root cause and source change

Implementation spec §7, A7: “WH_GAME IS the game object (game.js:37) and holds `regionManager` DIRECTLY (declared game.js:21, set 3032; there is NO `.game` self-property) - so `rm` was undefined EVERY frame, dsTick bailed at its second line, and the machine never ticked.” The published global is `window.WH_GAME = game;`, and initialization sets `game.regionManager = new window.WH_RegionManager(game.scene);`.

At `prototype/js/player.js:250` (comment at 249), the one-line tracked diff is:

```diff
-    var rm = window.WH_GAME && window.WH_GAME.game && window.WH_GAME.game.regionManager;
+    var rm = window.WH_GAME && window.WH_GAME.regionManager;
```

`git diff --numstat HEAD` returned `1  1  prototype/js/player.js`; `git diff --check HEAD` was clean. No other tracked file, CONFIG key, or comment changed. No Git writes.

## Static evidence

- `node --check prototype/js/player.js`: exit 0.
- **Valspec §8: FAIL as written.** All five greps were run verbatim. The direct path count is 1 and the three precedent/shape greps each returned their expected line. The first grep is file-wide and returned five pre-existing matches outside `dsTick`; zero remain inside `dsTick`. Full output in command order:

```text
205:    FD_RGM = (window.WH_GAME && window.WH_GAME.game) ?
206:      window.WH_GAME.game.regionManager : null;
2557:        window.WH_GAME && window.WH_GAME.game &&
2558:        window.WH_GAME.game.regionManager) {
2559:      CP_RGM = window.WH_GAME.game.regionManager;
1
58:    return window.WH_GAME ? window.WH_GAME.player : null;
37:  window.WH_GAME = game;
21:    regionManager: null,
```

The `FD_RGM` matches belong to the parked fade lane. The `CP_RGM` matches belong to the live camera-pull guard/read. The unchanged nested lookup can still prevent the pull path from supplying `CP_BLOCKER` to `dsTick`; do not infer a live dither fix from the corrected driver lookup alone. Both sites are outside A7's one-line scope and were left untouched for IO review.

### V2 — no collateral in update order

Both command blocks ran verbatim. All seven digests match §1.2:

```text
chain 2531 | "    var target = this.pos.clone();" | sha256 8b83823a17cc080c2acc191c009f370e96e16262c3263b0a8db7567471e74aca
chain 2556 | "    if (CP.enabled && this.state === 'alive' &&" | sha256 dff0d28dc3accf3726a37183731cd1a43671000e194d339907d5624d29863a6f
chain 2664 | "    if (want.y < floorY) want.y = floorY;" | sha256 888e09b7b32b69d43e7fd7c6f0a13c237ddc2da5bc79b25e5c149170ec925369
chain 2668 | "    fdTick(target, want, dt);" | sha256 77edffb933eec43f4c3c8d18df7e69b63ccd9b60b3ad09f46c520986e69c217e
chain 2676 | "    var lerp2 = 1 - Math.exp(-CFG.camFollowLerp * dt);" | sha256 2843f5f6b120dfdae940a02ae053c4c400c9b12c9ca5b0a48467bf8771798c9b
chain 2677 | "    this.camera.position.lerp(want, lerp2);" | sha256 379cc9127670208a844b684ad22939ef270d023a570fcdbf2feaece43859e1ee
chain 2679 | "    this.camera.lookAt(target);" | sha256 dff8d383cfe3e28c766a6a4a8e3e2c12e973c006abb9ab6300a3b58deed2d6ec
chain ordered = true
```

`awk` printed the seam at 2664–2676: only `fdTick(target, want, dt);` at 2668 and `dsTick(target, dt);` at 2669 are statements between clamp and lerp.

### V3 — no collateral in driver wiring

Commands ran verbatim. The seam digest is `77edffb933eec43f4c3c8d18df7e69b63ccd9b60b3ad09f46c520986e69c217e` at 2668. P1-4b's `if (!FD.enabled) { fdDrop(); return; }` at 204 retains digest `1a35543c7c377c4beb173d7bff0f87937ba4b8ea8c485ecf95f2ed7aacb65974`; `dsTick` is a sibling call, not downstream of that return. The sole `occluderDissolve` grep match at 252 is `if (!CFG.occluderDissolve.enabled) { rm.clearOccluderDissolve(); return; }`; the no-work guard at 253 is `if (!CP_BLOCKER && !rm.dissolveActive) return;`. Single entry definition/call remain at 248/2669. A7 line-address delta: **zero** vs `a87b7cd`. This is wiring evidence only; §8's separate handle-shape gate failed.

### V6 — no collateral in driver allocation

Commands ran verbatim; `CLEAN dsTick`, the single `WH_P1_6_OCCLUDERDISSOLVE_V1` marker at `player.js:249`, and the existing region-manager comment at `region-manager.js:2003` were printed. No allocation or logging was added; no allocation exception was needed for `dsTick`.

No game, browser, or harness was run. Live acceptance and the independent Testerbot verdict are not claimed.

VERDICT: PENDING
BUILD: COMPLETE
