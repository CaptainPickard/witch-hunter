# P1-7-A10 Devbot build report

**BUILD: COMPLETE** — static self-evidence only. Testerbot's independent verdict and live acceptance are pending. Worktree `/tmp/wh-worldfeat`, branch `feat/world-visuals`, unchanged HEAD `7135ed4`, diff parent `6059a98`.

## Files and decisions

- `prototype/js/region-manager.js`: `whCanopyExtent(pos, splitY)` scans the split source positions strictly above the cut, compares squared radii, and takes one square root. On a successful split, the prescribed matrix factor and `row.r` clamp produce `parts.canopyR`, registered as `r: pieces.canopyR`. `dsRowLook` resolves veg alpha versus solid dither under the shipped config. `dsWantRow` drives both pieces into the same state from either hit and from peers. Both owners target 0.35 under alpha; `overheadOpacity` remains a config pin, not a separate ramp target. The legacy explicit solid `look: 'hide'` arm remains, but the shipped overhead route cannot select it.
- `prototype/js/player.js`: only the reach continuation changed, to `(band.r || row.r * (CFG.occluderDissolve.overheadBandSpread || 3.0)) + padding`; absent or zero `band.r` takes the A9 fallback. No pull geometry, CP latch/reset or global handles changed.
- `prototype/js/CONFIG.js`: only `treeLook: 'alpha'` added; `dissolveAlpha: 0.35` and `look: 'dither'` unchanged.
- B5 still retains the split: disabling `overheadHide` blocks canopy acquisition even via a trunk hit and clears an already-faded canopy on the next tick. The A6 master switch still clears the existing active-owner list. The existing A4 boundary and opacity functions are unchanged.
- §10 peer-reach candidate **CLOSED**: the overhead sweep uses the hit band's radius for the sweep window and the candidate band's radius for the circle test. It reaches leaf-bloom clusters within the existing candidate set; it does not rebuild or widen the precomputed candidate set itself. Trunk peers still test the frozen trunk radius.

## Geometry disclosures (§11.2 R-A10-R10)

- Measurement assumes the local XZ origin is the row axis. Across 11 GLBs used by the 237 configured veg prop rows checked, no nonidentity mesh-node transforms displaced that axis. This does not establish where every visible trunk sits in its authored mesh.
- The required `sqrt(matrix[0]^2 + matrix[10]^2)` is yaw-dependent: on an upright uniformly scaled mesh it is `sqrt(2) × abs(cos(yaw)) × scale`, so a broad canopy can still fall back to trunk radius near a quarter-turn. This is the prescribed formula, not a rotation-invariant radius conversion; the section 11 probes do not establish live coverage at all yaws. Flagging for IO rather than changing the pinned formula.
- Static projection from the configured row list and checked-in GLB POSITION/index data: `hold_outskirts` 95, `darkwood_edge` 37, `forest_of_the_old_king` 105. No projected geometry refusals (both drawable partitions present for all configured candidates). This is not a live census: generated scatter placements, per-instance loader refusal/failure, and actual art-axis offsets were not observed. Unsplit rows have no overhead trigger; any registered trunk owner still follows its row look on a trunk hit.
- The clamp set the projected radius for **17** configured rows. `hold_outskirts`: #54 yewTree, #67 witchwoodTree, #86 reachTreeC, #93 yewTree, #94 yewTree, #108 yewTree, #118 yewTree. `darkwood_edge`: #16 reachTreeA, #17 yewTree, #21 livingOak, #27 yewTree. `forest_of_the_old_king`: #15 yewTree, #21 witchwoodTree, #24 yewTree, #74 treeStump, #77 treeStump, #81 treeStump. Per-row measurements and assumptions are in `/tmp/p17/p17-a10-static-rows.out` and `.py`.

## Build self-evidence

| Check | Result |
|---|---|
| W0 | PASS — clean entry code, branch/parent match, three parent hashes match, probes syntax-clean; all `SELFTEST-OK`, H `DISCRIMINATION-OK`. |
| W1 | PASS — CONFIG +1/−0, player +1/−1, rm +40/−16, no other code. |
| W2 | PASS — `keys=13 treeLook="alpha" dissolveAlpha=0.35 look="dither" spread=3 overheadHide=true overheadOpacity=0`. |
| W3 | PASS — `PURITY-OK`, `EXTENT-OK`; F1–F10 OK, measured 4.000000095367432 for fixture; H2/H3/H5 OK. |
| W4 | PASS — `canopyR` 2, `r: pieces.canopyR` 1; H4/H6 OK. |
| W5 | PASS — new reach 1, old reach 0, spread 1 in each file; `REACH-OK`, R1–R9 OK. |
| W6 | PASS — router def + three calls, no direct old routes; H8–H12 OK. |
| W7 | PASS — one look resolver and one `DISSOLVE.treeLook`; H7/H10 OK. |
| W8 | PASS — `DS_HIDE` 3, drain 0; H11/H13 OK. |
| W9 | PASS — `band.entry.row.r` 0; measured drain radius and peer ternary once each; H12 OK. |
| W10 | PASS — H16.BOUNDARY/H16.OPACITY/H16.ONBEFORECOMPILE OK; hook added 0, rm total 4. |
| W11 | PASS — parked pair 2, direct handles 2, wrong alias 0 in each file, split hook 1. All four parked byte-span SHA-256 pins match §1.4. |
| W12 | PASS — added style/alloc counts `0 / 0`; H14 OK. |
| W13 | PASS — `NODECHECK-OK`; game.js/index.html clean diffs with both exact frozen digests. |
| W14 | PASS — H16.DISPOSE/H16.PIECES/H16.PARTITION OK; `STRUCT-OK`. |
| W15 | SKIP — no game, browser, or harness. |

Exact dormant sites:

```js
var DS_CLEAR = 0, DS_DITHER = 1, DS_ALPHA = 2, DS_HIDE = 3;
if (!veg && DISSOLVE.look === 'hide') return DS_HIDE;
var span = owner.state === DS_HIDE ? 1 : 1 - DISSOLVE.dissolveAlpha;
```

Verbatim shell and probe outputs: `/tmp/p17/p17-a10-shell.out`, `/tmp/p17/p17-a10-{extent,reach,struct}-{selftest,tree}.out`; inherited byte pins in `/tmp/p17/p17-a10-carry-pins.out`. No staging, commits, pushes, game, browser, or harness.
