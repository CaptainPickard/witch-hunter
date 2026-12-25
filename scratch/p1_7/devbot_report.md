# P1-7 Devbot build evidence

**BUILD: COMPLETE — ready for Testerbot.** This is build self-evidence, not the independent verdict or the visual acceptance. Worktree `/tmp/wh-worldfeat`, `feat/world-visuals`, entry HEAD `df4ae8f`. Authored baseline `1cc16ab` and code baseline `d5da423` are ancestors. The only committed difference from `1cc16ab` to entry HEAD is the IO/Testerbot valspec.

## Changes

- `prototype/js/region-manager.js`: split eligible placed veg props and scatter trees at build or the existing successful late-load refresh. The original holder stays in place for row lookup and culling. Its sole mesh is replaced by two meshes at the same transform. The trunk keeps the unchanged collider/dissolve row; a second owner registers the canopy in `[row.fy + row.h, row.fy + fullH]` at the same XZ and radius. Both use `dsOwner`, `dsWant`, `dsBoundary`, `dsOpacity`, the same precomputed peer candidates, and the same active list.
- `prototype/js/player.js`: `CP_OVERHEAD` resets with `CP_BLOCKER`. Every original-ray sample checks only the prebuilt canopy bands; captured entries link once at their first sample with no allocations. The first trunk/solid block still terminates pull testing, but not overhead sampling. `dsTick` consumes both inputs without moving or adding to the existing update seam.
- `prototype/js/CONFIG.js`: one pure-addition line containing `overheadHide: true, overheadOpacity: 0.0`.
- Reports: `scratch/p1_7/devbot_report.md` and `/tmp/delegation_result_p17_build.md`. No assets, stamps, spec files, harnesses, or probes edited. No git writes.

## V0–V20 (Devbot self-evidence)

Five unchanged embedded probes were extracted to `/tmp/p17`; `node --check` passed for all five and all three edited modules plus pinned `game.js`. Raw probe output is `/tmp/p17/{config,pins,markers,split,handle,selftest}.out`; the authored §4 shell snippets are logged at `/tmp/p17/V0.out` through `V19.out`.

| Check | Result and decisive evidence |
|---|---|
| V0 floor | PASS — `feat/world-visuals`, `BASELINE-ANCESTOR-OK`, `P16-BASE-ANCESTOR-OK`, `INSTRUMENTS-OK`, `SELFTEST-OK`; config VM parsed; initial status clean. |
| V1 immutable owners | PASS — diff `0` lines for `game.js`/`index.html`; renderer `b4274d32…`, update call `40ce1249…`, index `09530cf8…`; `38` scripts/`38` script sources. |
| V2 seam | PASS — pins: `chain ordered-and-unique = true`; `fdTick` and `dsTick` adjacent; `NO-NEW-CAMERA-WRITE`. |
| V3 carryover | PASS — compared actual source by the frozen statements, rather than current file line numbers: all 10 specified region-manager lines and six player lines match their `nsha`; the existing disable, early-out and driver call lines remain byte-identical. `dissolveActive` count `1`. |
| V4 global handles | PASS — `HANDLE-OK`; new globals `(none)`; baseline touch total `145`; direct class `3`, parked `2`, renderer `6`, combat `2`, banned `0`. The legacy §8 grep found only player L205/206 `.game`, direct guarded expression count `2`, CP assignment `1`, and the enemy and game precedent needles at lines 58/21/37. |
| V5 config | PASS — CONFIG addition has `0` removed lines; VM: `11` dissolve keys including `"overheadHide":true,"overheadOpacity":0`, camera pull `trunkTopFrac:0.45` unchanged, `world.occluderFade.enabled = false`, silhouette unchanged. |
| V6 partition | PASS — `SELFTEST-OK`, `PURITY-OK`, `SPLIT-OK`; D1–D11 all OK (`7 + 5 == 12`, plane `4.5`, minimum upper sample `5`, bitwise reference match). See triangle policy below. |
| V7 shared band law | PASS — frozen `return mh.height * scale * CFG.player.cameraPull.trunkTopFrac;` and build `var fraction = CFG.player.cameraPull.trunkTopFrac;`; `NO-SECOND-FRACTION`; `whOccluderH(` count `3 → 3`; three actual configured rows below. |
| V8 scope | PASS — one hook definition and one call, in `buildRegion`’s prop/scatter registration callback before `dsRegionBuilt`. Parked builders match. `out.circles.push`/`out.exempt.push` = `4/1`. Final `game.js`/`index.html`/`enemy.js` canopy grep returns exit `1` **because it found no matches**. Gate quotes and bramble case below. |
| V9 ownership | PASS — `NO-NEW-BARE-CLONE`; original parked clone line intact. Two `dsOwner` records and two material clones per split row, each clone used by only its own piece in CLEAR and fade; the template material is not mutated. |
| V10 lifecycle | PASS — `delete rm.overheadRegions[regionId];` in `dsRegionDisposed`; unchanged `copies[j].dispose()` loop releases both owner material bindings, `pair.trunk.dispose()`/`pair.canopy.dispose()` release the region-owned geometry pairs once. The original whole-row buffers and textures are borrowed template resources and remain with the loader; temporary `toNonIndexed()` geometry and displaced row-owned source materials are disposed. `dsWant` links canopy owners to `dissolveActive`, so `dsStop` clears them before disposal; the tick also clears a stale-region canopy. |
| V11 capture | PASS — `CP_OVERHEAD` count `6`, resets at 2579 adjacent to `CP_BLOCKER`, `COVERAGE-OK`. `for (CP_K = 1; CP_K <= CP_N; CP_K++)` checks overhead before the pull-only `if (CP_I >= 0) continue;`. One band membership test per not-yet-captured canopy per existing sample, plus an XZ test only in-band using the existing camera padding. Zero loop work for regions with no bands or kill off; no new frame-path arrays, objects or closures. |
| V12 frozen pull | PASS — all 11 source-line digests found verbatim, `out.circles.push` stays `4`; only player removal is `for (CP_K = 1; CP_K <= CP_N && CP_I < 0; CP_K++) {`. First blocker, verification loop and apply path unchanged; canopy only feeds the post-pull visual driver. |
| V13 independent HIDE | PASS — `DS_HIDE` count `5` (was `3`); active overhead owners use `DISSOLVE.overheadOpacity`, never `DS_DITHER`. A hit on both bands sets the trunk to the existing look (dither by default), canopy to HIDE, and ramps independently on the common active walk. |
| V14 peer reuse | PASS — `player.js` peers `0`, build `reach`/`candidates.push`/sort `1/1/1`, runtime `hit.peers` loop `1`. Both populations consume that existing candidate set and projection; overhead only selects candidates with a canopy band, using that band’s Y limits. |
| V15 kill switches | PASS — B5 leaves the build split in place. `overheadHide` gates capture and `dsWant`; an already-hidden canopy is unwanted, steps by `1` toward CLEAR, and restores its original opacity/flags on the next tick. `enabled:false` retains `rm.clearOccluderDissolve(); return;`; `dsStop` walks both populations. |
| V16 stock flags | PASS — token counts unchanged: `onBeforeCompile 4/0/0/0`, `ShaderMaterial 0/0/0/3`, `CanvasTexture 6/0/0/2`, `alphaMap 4/0/0/0`, `alphaTest 6/0/1/0`, `customProgramCacheKey 3/0/0/0`; two new `new THREE.` sites (geometry and attribute constructors), no new logs, scripts, assets or stamp edits. |
| V17 style/syntax | PASS — `NO-ES6-ADDED`, `SYNTAX-OK`; all five probes syntax-check and exit `0` when invoked directly. |
| V18 fence | PASS — three tracked JS modifications; the only repo artifact created is this report. All four PARKED and six FROZEN pins match. Whole `game.js` remains `d3eb6499…`, `index.html` `09530cf8…`. `git diff --check` clean; the committed valspec is the separate IO delta. |
| V19 census | PASS (static) — two `WH_P1_7_OVERHEADCANOPY_V1` markers; structural guards below; raw CONFIG projection `237` veg props, `24` scatter targets and `0` veg wall props/segments, so ≤`261` rows/≤`522` drawable pieces in three regions only. |
| V20 runtime | SKIP — per §0/§4, no game, browser, or harness launch. Visual seam, no-zoom feel, open-world appearance and FPS remain playtest acceptance, not asserted here. |

## Numeric tie and census

The `whOccluderH` body is byte-stable. The caller reads the same fraction (also used to recover the full height via `row.h / fraction`) and computes `splitY = (row.fy + row.h - matrix[13]) / matrix[5]`, using the actual mesh world origin and Y scale, including GLB alignment, ground sink and configured Y offset. Selected rows read from CONFIG and the checked-in GLB POSITION metadata:

| Region and row | World arithmetic, metres (rounded) |
|---|---|
| `hold_outskirts` #8 `yewTree` | `h = (0.944021 − (−0.950403)) × 6.5 × 0.45 = 5.541190`; `splitY = −0.097912`; `0 + 6.177620 + 6.5 × (−0.097912) = fy + 5.541190`. |
| `darkwood_edge` #0 `livingOak` | `h = (0.803287 − (−0.823456)) × 8 × 0.45 = 5.856275`; signed row offset `−1.28` makes mesh Y `5.307648`; `5.307648 + 8 × 0.068578 = fy + 5.856275` (`fy = 0`). |
| `forest_of_the_old_king` #187 `okTreeOak` | `h = (0.904953 − (−0.921567)) × 13 × 0.45 = 10.685142`; mesh Y `fy + 11.980371`; `(fy + 11.980371) + 13 × (−0.099633) = fy + 10.685142`. Terrain `fy` cancels and was not sampled in a launch. |

Static configured-model check (GLB bytes read, never written) found both drawable bands in all 95 `hold_outskirts`, 37 `darkwood_edge` and 105 `forest_of_the_old_king` candidate prop rows. With scatter maxima of 14/10/0 the respective caps are 109/47/105. `rot_den`, `veil_crypt`, `veil_galleries`, `lords_hold`, `fort_garrison`, `armory_deep`, `veil_spire_approach`, `tithe_vaults`, `the_remains`: proven `0` from their zero veg rows. Actual terrain-driven scatter placement/shortfall and load-state exclusions were not measured. Build-time observables for the later playtest are `scatterPlan(regionId).trees.length`, `plan.stats.treeMisses` and `dissolveRegions[regionId].census.canopy`. Missing metadata/zero-radius rows do not supply circles; pending props are reconsidered on the registered late-load callback; failed stand-ins remain whole.

Structural gate: `row.veg === 1 && !row.wmap && obj !== rm.dissolveArch && (isScatter || typeof key === 'number')`; `dsSplitMesh` rejects multi-mesh holders, `mesh.isInstancedMesh`, batched/skinned/morph geometry and unsupported forms. The “requisition ring” means the world-wall `whWallPlan` ring, including arch/fence/posts, per R-REQ-RING. It is excluded by data and structure; so are the instanced wall populations, instanced grass/bush scatter, and non-row enemies, ground, mist and sky dome. `vegClass('bramble') === true`: placed bramble prop rows are candidates, but the instanced bramble bush population has `r = 0`, no collider rows and no overhead registration.

## Judgment calls / playtest watchpoints

- Indexed inputs are normalized with `toNonIndexed()`. The probe hook is the exact per-vertex `<=`/`>` partition. For **rendering**, a triangle crossing the plane is assigned intact to the side with two or more corners. This is an explicit seam policy: a mixed triangle may span the band boundary, but no vertex, UV, normal, index ordering within a face, or triangle is lost or invented. Putting its corners in separate triangle draws would tear the art. Check the silhouette of straddlers while the canopy hides.
- To avoid permanently duplicating large non-indexed buffers for every identical tree cut, region-owned output buffers are reused only for the same source geometry and same lower-triangle count. A rising plane monotonically grows that side’s triangle set, so equal counts for a given source imply identical membership. This is output-buffer reuse by independent meshes, not splitting any shared render instance or sharing material state. No split buffer is shared across regions. Frame cost and open-world FPS are not measured; splitting adds a second draw per eligible row when both pieces are visible.
- B5 keeps split meshes and clears previously hidden canopies on the next tick. Tunables for this lane are `overheadHide`, `overheadOpacity`, and the existing `riseSec`/`fallSec`; none of the frozen pull, silhouette, P1-4b, collider, or classifier values changed.
- Initial pins probe caught `EXTRACT-FAIL dsOwner` on an expanded private signature. Restored the exact `dsOwner` and `dsRegionBuilt` signature anchors; the unchanged probe then passed. V3 uses text-based re-anchoring because the literal old-line `nsha` commands necessarily print different physical lines post-edit.

| Order | Build coverage |
|---|---|
| A1–A5 | A1 V6/V7/V8; A2 V9; A3 V3/V9/V12; A4 V10; A5 V6/V7. |
| B1–B5 | B1 V5; B2 V11/V12; B3 V13; B4 V14; B5 V15. |

Ready for Testerbot’s independent verdict. IO owns rebuild/publish; spec §4 A–E stay with the playtest. Any new live path that resolves the region manager must use `window.WH_GAME && window.WH_GAME.regionManager`; the parked FD pair at `player.js` 205-206 is the sole `.game` exception in the tree.
