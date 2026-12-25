# P1-6 Devbot build self-evidence

Worktree `/tmp/wh-worldfeat`, `feat/world-visuals`. HEAD `fc5156e`; contract code baseline `6b173af`. No staging, commits, pushes, game launches, browser runs, harness runs, or edits to the contracts/instruments. This is build evidence, not the independent Testerbot verdict.

## Per-file change list

- `prototype/js/CONFIG.js`: added the exact nine-key `player.occluderDissolve` block, dither default; Order B flips only `player.silhouette.enabled` to `false`.
- `prototype/js/player.js`: reset/read module scratch `CP_BLOCKER`, capture the winning circle reference at the existing first-hit break, and call `dsTick(target, dt);` immediately after the unmodified `fdTick(target, want, dt);`. No telemetry, verification, floor, want, or lerp changes.
- `prototype/js/region-manager.js`: collect actual prop/scatter/world-arch render handles, register from the pull table, build bounded peer candidates, and add a stock-material boundary/ramp machine. Region lifecycle mirrors restore the original material pointers and release detached clones before region disposal. The boot-global shared canvas texture is disposed at non-BFCache `pagehide`, not on region changes.
- `scratch/p1_6/devbot_report.md`: build evidence and judgment calls. External write-back: `/tmp/delegation_result_p16_build.md`.

## Evidence by check

Commands are the unmodified §2 probes and §4 shell blocks from the valspec. Probe copies and raw logs: `/tmp/p16/` (`build-probes.log`, `build-valspec-shell.log`).

| Check | Build self-evidence |
|---|---|
| V0 | `feat/world-visuals`, `fc5156e`, `BASELINE-ANCESTOR-OK`, `INSTRUMENTS-OK`; Probe A `SECTION config`; `node --check` exited 0 on `player.js`, `region-manager.js`, `game.js`, `CONFIG.js` and all three extracted probes. |
| V1 | `game.js` diff empty. Renderer (line with newline) `ecd6896fa38272ed85b36511d62bed41f8b0caaf3335c076ecdbee27eafd1b56`; Probe B no-newline renderer pin `b4274d32…`; updateCamera pin `40ce1249bf61c7497cd8b7b9236234081ce650bc44dd785fee762977b78cf574`; whole file `d3eb6499…`. |
| V2 | Probe B `chain ordered = true`, all seven hashes match (quoted below). The seam contains exactly one additional statement: `dsTick(target, dt);`. |
| V3 | Probe C `SEAM driver call … 77edffb9…`, parked early return `1a35543c…`; the new call is a sibling. Guards: `if (!CFG.occluderDissolve.enabled) { rm.clearOccluderDissolve(); return; }` and `if (!CP_BLOCKER && !rm.dissolveActive) return;`. The disabled branch only resets outstanding owners once. |
| V4 | Probe C: ten matching pull digests; the first-hit needle intentionally prints `MISSING` under the allowed capture exception. The only edit in the pull body is `if (CP_D <= CP_LIM * CP_LIM) { CP_I = CP_K - 1; CP_BLOCKER = CP_C; break; }`. `CP_BLOCKER = null;` is before the guard. |
| V5 | Probe B record `8ed332b1…` with all eight original keys; `CP_BLOCKER = CP_C` feeds `rm.tickOccluderDissolve(CP_BLOCKER, …)` via scratch, no record extension. Neither driver performs a second `propColliders()` query or walks `.circles`. |
| V6 | §V6 prints `CLEAN dsTick`; one `WH_P1_6_OCCLUDERDISSOLVE_V1` marker. Region tick uses local scalars, cached candidate lists, and an intrusive active-owner list. Prototype allocations are at build/stream callbacks, with texture construction guarded by `if (whDitherTexture) return;`. No driver logging. |
| V7 | Probe A `player.occluderDissolve = {"enabled":true,"look":"dither","dissolveAlpha":0.35,"riseSec":0.25,"fallSec":0.25,"ditherSize":64,"ditherCell":4,"ditherPhaseStep":0.61,"alphaTestFloor":0.02}`. Near cameraPull at 3095 (new block at 3097). CameraPull parse and both hashes unchanged; parked `world.occluderFade.enabled = false`, its values and source unchanged. |
| V8 | `if (DISSOLVE.look === 'dither' && whDitherTexture) state = DS_DITHER;`, `else if (DISSOLVE.look === 'alpha') state = DS_ALPHA;`, `else if (DISSOLVE.look === 'hide') { state = DS_HIDE; coveredAlpha = 0; }`. Only dither binds the alpha map. |
| V9 | `if (owner.state === state) return;`, then `m.transparent = true; m.depthWrite = false;` only on enter; `m.alphaMap = state === DS_DITHER ? whDitherTexture : null; m.alphaTest = DISSOLVE.alphaTestFloor;`. Ramp: `dsOpacity(owner, owner.opacity > goal ? Math.max(goal, owner.opacity - step) : Math.min(goal, owner.opacity + step));`. Restore: `m.transparent = false; m.depthWrite = true; m.alphaMap = null; m.alphaTest = source.alphaTest;`, then use the untouched original material. `dsRegionDisposed(this, regionId);` follows the BarrowGlow dispose mirror, before scene removal and group traversal. CLEAR is exact legacy. |
| V10 | Constructor diff count `1`; Probe B `CanvasTexture: player=0 rm=6 game=2`. `var whDitherTexture = null;` and `if (whDitherTexture) return;`; NEAREST min/mag, `generateMipmaps = false`; one shared texture created before registration with CONFIG canvas/cell sizes. No per-region release or texture upload; draw-time stock UV offset only. |
| V11 | `var circles = rm.propColliders(regionId).circles; for (var i = 0; i < circles.length; i++)` (declarations between). No `veg` gate. `seedPhase = i * DISSOLVE.ditherPhaseStep`; entries resolve to mesh/material clone owners. Probe A `{"propRows":787,"wallRows":2023,"vegRows":237,"noCollide":4,"circleRowProjection":2598}`. Per-region reconciliation and runtime census limits below. |
| V12 | Four existing `out.circles.push` sites: wall segment, plain prop, scatter, wall-plan. `this.enemies[regionId] = []`, `this.enemies[regionId].push(enemy)`, `map: makeGroundTexture(regionId)`, and `var dome = new THREE.Mesh(…)` remain outside registration. No enemy/NPC/ground/assets diffs or enemy/ground/dome registration calls. |
| V13 | All 14 parked RM digests match; no whfade or `whBuildSingle` hunk. |
| V14 | `onBeforeCompile` counts `0/4/0/0` (player/RM/game/CONFIG), index `0`; `ShaderMaterial` counts `0/0/3/0`; forbidden added lines `0` (grep exit 1 = no matches). |
| V15 | `SYNTAX-OK`; changed-line style count `0` (grep exit 1 = no matches); import/const/let/arrow counts unchanged against the pinned ceilings. V2–V4 marker evidence here and in raw logs. |
| V16 | HEAD-relative tracked changes are the three JS files only; scope report is untracked. Both game/index diffs empty, index SHA `09530cf8…`, 38 script tags, `NO-NEW-ASSETS`. Base-relative docs pair and v8 stamp are IO's pre-existing commits. `git diff --check HEAD -- prototype/js` clean; base-relative check notes pre-existing whitespace in the already-committed valspec line 919. |
| V17 | Probe A `keys.player.silhouette = {"enabled":false,"hex":2501408}`, Probe B combined code digest `38cf632f…`; the three function and two in-code gate pins match. `NO-SILHOUETTE-CODE-DELTA`. Probe C's true-config needle prints `MISSING` as expected. |
| V18 | Probe B all six player parked function digests match, including untouched `fdTick`; Probe C kill-switch `1a35543c…`, `fdPullBlock` call `ce56319c…`. |
| V19 | SKIP by design: no game, browser, or harness. Awaiting Nicko's playtest for visual quality, camera feel, interactions and runtime cost. |

### Quoted Probe B chain and Probe C seam/pull evidence

```text
chain 2531 | "    var target = this.pos.clone();" | sha256 8b83823a17cc080c2acc191c009f370e96e16262c3263b0a8db7567471e74aca
chain 2556 | "    if (CP.enabled && this.state === 'alive' &&" | sha256 dff0d28dc3accf3726a37183731cd1a43671000e194d339907d5624d29863a6f
chain 2664 | "    if (want.y < floorY) want.y = floorY;" | sha256 888e09b7b32b69d43e7fd7c6f0a13c237ddc2da5bc79b25e5c149170ec925369
chain 2668 | "    fdTick(target, want, dt);" | sha256 77edffb933eec43f4c3c8d18df7e69b63ccd9b60b3ad09f46c520986e69c217e
chain 2676 | "    var lerp2 = 1 - Math.exp(-CFG.camFollowLerp * dt);" | sha256 2843f5f6b120dfdae940a02ae053c4c400c9b12c9ca5b0a48467bf8771798c9b
chain 2677 | "    this.camera.position.lerp(want, lerp2);" | sha256 379cc9127670208a844b684ad22939ef270d023a570fcdbf2feaece43859e1ee
chain 2679 | "    this.camera.lookAt(target);" | sha256 dff8d383cfe3e28c766a6a4a8e3e2c12e973c006abb9ab6300a3b58deed2d6ec
chain ordered = true
pull row source | player.js:2560 | sha256 9aafb811be3c8721a9c8654356ea699d1a22f556737074791d19fc352f572777
first-blocked-sample break | player.js:-1 | sha256 MISSING
pull applied branch | player.js:2595 | sha256 05f97165356929d08388dbd30365e9d7e0c5d0599162e78d68df753028b06fdf
verify last-clear retreat | player.js:2627 | sha256 d9fa94874b09333ed3b03eaa885bd3b08d1678f4e68b40f6d51689d0f3857032
P1-5 floor | player.js:2638 | sha256 980698764764b8111cc162dfa6e8be1cb9f7aa016ce42bdd81a676464fa76bb6
want rewrite | player.js:2643 | sha256 14f1dabc5697ae840886edf129ff62c13bbc020520f6947787e9fae4fddb0758
record lazy create | player.js:2648 | sha256 e47196a9f55695464659986e5ad274a2db6905dabef742b8dc96a953ecf0a0a0
record bind | player.js:2652 | sha256 6db0fbbc2473da308c787d8a2e6827d701028dc6b2f9f1ed997f4e5706a348f8
record tail | player.js:2660 | sha256 fc4ca6fd93b7480569a1696e2110f64260f0477b98590625c812576482d71928
P1-4b kill switch | player.js:204 | sha256 1a35543c7c377c4beb173d7bff0f87937ba4b8ea8c485ecf95f2ed7aacb65974
fdPullBlock call | player.js:2590 | sha256 ce56319c97e7a47c156d254a11f3b48238bd61254a181a1ac48fa149aa469220
```

### V11 census reconciliation and judgment calls

| Region | Plain | Wall-segment | Projected prop circles | Veg |
|---|---:|---:|---:|---:|
| hold_outskirts | 133 | 0 | 133 | 95 |
| darkwood_edge | 73 | 0 | 73 | 37 |
| forest_of_the_old_king | 220 | 47 | 267 | 105 |
| rot_den | 25 | 80 | 105 | 0 |
| veil_crypt | 14 | 49 | 63 | 0 |
| veil_galleries | 8 | 49 | 57 | 0 |
| lords_hold | 24 | 1044 | 1068 | 0 |
| fort_garrison | 22 | 384 | 406 | 0 |
| armory_deep | 13 | 80 | 93 | 0 |
| veil_spire_approach | 15 | 90 | 105 | 0 |
| tithe_vaults | 15 | 100 | 115 | 0 |
| the_remains | 13 | 100 | 113 | 0 |
| **Total** | **575** | **2023** | **2598** | **237** |

- These are Probe A projections, not observed live counts. All populated region registries expose actual `regionManager.dissolveRegions[regionId].census`: `circles = registered + shared + noPropOwner + noScatterOwner + noArchOwner`. Exact live values need settled model footprints and a built scene; not fabricated under the no-launch law. A veg gate would drop 2361 rows and strand nine regions; this path does not consult veg.
- `noCollide` and corridor-exempt props are outside the circle source and not counted as unregistered. Ordinary props and wall-segment circles with a rendered owner register. Segments of one physical prop and the several circles of the one non-instanced gate arch alias one private clone set per rendered object, never a sibling prop or template. The row ordinal is retained as `seedPhase`; the render owner uses its first circle's phase so different circles on the same mesh do not jump the pattern.
- World-wall ring/chord/forecourt batches are shared `InstancedMesh` owners and stay ineligible (`shared`). A collider without a corresponding rendered material owner cannot change appearance. The three `no*Owner` counts distinguish that from sharing: pending prop, changed/missing scatter pose, or not-yet-built arch. Stream callbacks reconcile against the live collider source outside the frame; scatter matches by asset and pose, never by an ordinal that can be reused by a changed plan. No existing scatter is repositioned and no new instance path is added.
- Peer candidates are built from registered circle owners near each potential blocker, even if the blocker itself is unregistered. The tick only filters that local set by one peer radius around the original ray near the hit and by the peer's height band. No second pull/collider-table scan.
- `CLEAR` rebinds the original pointer, not an approximation of authored material flags. The shared dither UV phase is applied in the stock material draw callback (r185 refreshes its transform after the callback); no shader customization, texture clone, texel mutation, or texture upload on a frame. Stock alphaMap multiplies green into opacity before the fixed alpha-test threshold, so low-ranked cells are also dimmed while the higher-ranked cells carry the visible stipple. Coverage in the stock path is not a shader-style hard mask with color-preserving survivors. Whether the hand-off to the exact opaque original reads well is for playtest. Canvas context failure falls back to plain alpha.
- No tuning delta: all nine values are tunable in CONFIG; none differ from the frozen shipped set. Brush/asset failures, runtime census, and visual smoothness were not exercised in this build.

## Contract calls

- **Order A:** A1 CONFIG (V7), A2 registration/stealth (V11/V12), A3 driver and state machine (V3/V5/V6/V9), A4/A4b looks/texture (V8/V10), A5 pull pins (V4), A6 disable/clear (V3/V9), A7 lifecycle (V9/V11) implemented; static evidence above, live count and visual limits disclosed.
- **Order B:** silhouette config flip only (V17).
- **IO gate:** ready for Testerbot validation review. No publish/rebuild; those remain IO's. Acceptance A–E await V19 playtest.
