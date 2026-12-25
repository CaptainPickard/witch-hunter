# P1-5 Devbot build self-evidence

Implementation complete; frozen validation is blocked by instrument conflicts below. This is not Testerbot's verdict. No game, browser, harness, network, or Git writes. Branch `feat/world-visuals` stayed at `e72ac45`; both prior authoring baselines differ only in specs of record.

## Per-file changes

- `prototype/js/player.js` (modified, +78/-24): A — two bounded full-band scans, retreat only on a hit to the last clear sample; apply the distance floor along the original orbit using `offset / effDist`, including at zero retreat distance. Set `CP_REC.dist` from the same floored scalar. Preserve pass-1 eligibility, telemetry fields, the clear path, and the floor/fade/lerp sequence. B — tear down the previous same-parent silhouette on `setBody`; build a body-only twin with one stock opaque, non-depth-writing, fogless GreaterDepth material; apply tiers and disable clone culling/shadow casting.
- `prototype/js/CONFIG.js` (modified, +2/-1): only add `player.silhouette` with `{ enabled: true, hex: 0x262b20 }` plus the separator comma. `cameraPull` source block byte-equal to baseline.
- `scratch/p1_5/devbot_report.md` (created): this report. No committed files or staged changes. External write-back: `/tmp/delegation_result_p15_build.md`.

## Frozen probe (§2.2, unmodified)

`node --check` exited 0 for both touched scripts and the verbatim probe. `node <verbatim §2.2 probe> /tmp/wh-worldfeat` exited 1: `SUMMARY cases=14/14 failures=3`. All 14 applied distances match §3; three assertions disagree with those expectations.

| Case | Pass-1 I | Applied m | Recorded m | Frozen result |
| --- | ---: | ---: | ---: | --- |
| P1 | -1 | 7.0000 | null | PASS |
| P2 | 3 | 3.5000 | 3.5000 | PASS |
| P3 | 2 | 3.0000 | 3.0000 | FAIL: L4 beyond last clear sample |
| P4 | 1 | 3.0000 | 3.0000 | FAIL: L4 beyond last clear sample |
| P5 | 0 | 3.0000 | 3.0000 | PASS |
| P6 | 0 | 3.0000 | 3.0000 | PASS |
| P7 | 4 | 4.6667 | 4.6667 | PASS |
| P8 | 2 | 3.0000 | 3.0000 | FAIL: L4 beyond last clear sample |
| P9 | 3 | 3.5000 | 3.5000 | PASS |
| P10 | -1 | 7.0000 | null | PASS |
| P11 | -1 | 7.0000 | null | PASS |
| P12 | 5 | 5.8333 | 5.8333 | PASS |
| P13 | 3 | 3.5000 | 3.5000 | PASS |
| P14 | 4 | 3.1111 | 3.1111 | PASS |

P2: first block at k=4, then a clear full verify band preserves `(3/6) × 7 = 3.5 m`. P14: first-pass candidate `(4/6) × 7`; verify hits at j=5 and retreats to `4/6` of that band (`3.111111 m`), then clears on round 2. P3/P4/P8 reach the floor after verified retreat; L1/§3 mandate 3.0 m, while L4 independently caps them below 3.0 m. Exact frozen failure lines:

```text
P3 yew trunk 4.0 m back: I=2 applied=3.0000 rec=3.0000 wantY=3.7238 -> FAIL[L4 beyond last clear sample]
P4 yew trunk 3.0 m back: I=1 applied=3.0000 rec=3.0000 wantY=3.7238 -> FAIL[L4 beyond last clear sample]
P8 wall 3.5 m back: I=2 applied=3.0000 rec=3.0000 wantY=3.7238 -> FAIL[L4 beyond last clear sample]
```

## Check-by-check

- V0 floor: **PASS baseline and syntax / FAIL literal renderer pin** — `e72ac45` unchanged; both `node --check` commands exit 0; malformed pin as in V17.
- V1 inline extraction: **PASS** — `EXTRACT OK orbit_line=2520 fdTick_line=2656 decl_lines=29..51 span_lines=136` and all required section headers.
- V2 full-band verify: **PASS** — P14 `3.1111 PASS`; `for (CP_V = 0; CP_V < 2; CP_V++)`, `CP_TT = CP_K / CP_N`, then `CP_SHRINK = (CP_K - 1) / CP_N` only inside `if (CP_BL)`. The midpoint and unconditional halve are removed.
- V3 floor: **FAIL frozen P3/P4/P8 status** — five floor cases returned matching `applied=3.0000 rec=3.0000`; P5/P6 PASS. Code uses `Math.max(CFG.camMinDistance, …)`, `CP_TT = CP_FIN / effDist`, `want.set(target.x + offset.x * CP_TT, …)`, and `CP_REC.dist = CP_FIN`.
- V4 final clear or floor: **FAIL frozen P3/P4/P8 L4** — L3 passed everywhere; the §3 floor and L4 conflict as shown above.
- V5 clear legacy: **PASS** — P1/P10/P11 applied `7.0000`, `rec=null`, exact orbit within probe tolerance.
- V6 zero allocation: **PASS** — `ZERO-ALLOC new=1 clone=2 slice=0 arraylit=0 span_chars=6581`; one guard, 23 CP declarations, five telemetry references, zero ES6 hits.
- V7 ordering: **PASS** — anchors `2544 → 2652 → 2656 → 2664 → 2666`, one each; no lerp/floor/fade tail edits.
- V8 geometry: **FAIL literal formatting** — expected `want0={"x":0,"y":5.222246,"z":6.490287}`; §2.2 uses unrounded JSON and prints `want0={"x":0,"y":5.222246153911384,"z":6.490286981967512}`. Other fields match exactly; CONFIG preamble constants unchanged.
- V9 CONFIG: **PASS values / FAIL literal JSON spelling** — vm printed `silhouette={"enabled":true,"hex":2501408}` and `cameraPull={"enabled":true,"camRadiusM":0.45,"skinM":0.3,"samples":6,"trunkTopFrac":0.45,"minFloor":0}`; the literal expectation spells `0.30`/`0.0`, which JSON serialization shortens. The cameraPull source block compares byte-equal to baseline; CONFIG diff is only the new block and separator comma.
- V10 stock silhouette: **PASS static** — `meshRoot.clone(false)` with body-branch clones, then a single `new THREE.MeshBasicMaterial({ color: CFG.silhouette.hex, fog: false })`, `depthFunc = THREE.GreaterDepth`, `depthWrite = false`, `transparent = false`, and clone traversal assigns that material, `frustumCulled = false` and tier `1`. `meshRoot.parent.add(clone)`; vendor GreaterDepth count `9`.
- V11 body tiers: **PASS static** — `meshRoot.traverse(setBodyRenderOrder)` applies `CFG.silhouette && CFG.silhouette.enabled ? 2 : 0` to body meshes/groups. Tier census shows existing background and ring tiers unchanged.
- V12 lifecycle/body-only: **PASS static** — read `this.silhouette`, `removeFromParent()`, traverse, `oldMaterial.dispose()` once, clear ref, then store `this.silhouette = clone`. Skip marked attachment branches before cloning; no added mixer/skeleton helper. Vendor line 23950: `this.skeleton = source.skeleton;`.
- V13 opaque/no body tint: **PASS static** — only the clone receives the replacement material; no recolor/emissive edits. Disabled guard builds nothing, order 0; a previously enabled silhouette is still removed/disposed on re-entry.
- V14 render purity: **PASS** — renderer and scene RT unchanged, no added render pipeline, clone tier 1.
- V15 secret-scan: **FAIL frozen tool invocation** — `grep: the -P option only supports a single pattern`; `control=BROKEN(pattern set dead - fix before judging)`. Running each unchanged expression individually matched the positive control and returned no added-code/report findings after triage. No credential files.
- V16 prohibited hook: **PASS** — added/player/CONFIG/region counts `0 / 0 / 0 / 4`.
- V17 renderer freeze: **PASS byte-stability / FAIL literal pin** — empty game diff, full-file hash matches (`d3eb64994e21…`), one renderer needle, and full file byte-equal to `git show e72ac45:prototype/js/game.js`. Renderer line matches baseline hash (`ecd6896fa382…`, 64 chars); §1.1 expects `ecdd6896fa382…` (65 chars).
- V18 texture/light/deps: **PASS added-code and root checks / FAIL literal repo-wide prohibition** — three added-line counts `0 / 0 / 0`, `deps=ABSENT(ok)` at root, stock vendor material exists. The text's stronger ban on any nested manifest conflicts with the tracked, unchanged `sui/ts/package.json` at baseline; no added deps/assets and no harness run.
- V19 scope: **PASS** — actual worktree `M prototype/js/CONFIG.js` (`2 1`), `M prototype/js/player.js` (`78 24`), `?? scratch/p1_5/devbot_report.md`; empty `region-manager.js` diff; no change to the parked fade lane. From `8b072fb` to dispatch baseline, only the two specs differ.
- V20 runtime/visual: **SKIP** — no launch/browser/harness; await Nicko playtest after IO publish gate.

## Judgment calls / handoff

- A1/A2: retain the mandated floor even when it moves `want` beyond the last clear sample; do not change the frozen probe to clear the gate. Preserve the existing pass-1 fade hook and verification collider rules. A3–A5 passed the static/self-evidence checks.
- B1–B6: preserve the proposed tint. In r185 the nearest Group contributes the primary sort key, so apply the tier to body groups as well as meshes. The clone uses live local matrices under the same parent (including stand-in transforms) and shares existing skinned pose data. The existing attachment marker lets cloning skip mounted branches even if the current holder is reused; mounted-item silhouettes are a later order. No runtime verification claimed.
- IO/Testerbot owns correcting the frozen instrument conflicts before declaring PASS or publishing. Devbot did not edit either spec.
