# P1-5 CAMERA VISIBILITY SPEC OF RECORD — pull-repair + ordered opaque silhouette

Date: 2026-12-25. Base: worktree /tmp/wh-worldfeat, branch feat/world-visuals,
tip 8b072fb (verified clean). Nicko GO received 12-25 in chat ("proceed... fix
the bug first"). Order of record follows the 4-lane research synthesis
(research-notes/2026-12-25-wh-occl-recommendation.md; lanes cited therein).

PARKED PREFERENCE (Nicko 12-25): the Genshin-style occluder dissolve is his
aesthetic preference but is PARKED pending explicit green light. This round
must NOT touch occluderFade, whFade* patching, or P1-4c in any way.

BUILDER RUNNER: Devbot via delegate_task profile=devbot (children never
commit/push; IO is the sole git gatekeeper). SPECS OF RECORD: this file and
io/specs/p1-5-camera-visibility-valspec.md; any dispatch-text divergence is
superseded by the spec text.

## 0. LAWS (hard)

- NO game launches. NO harness runs. NO headless-browser smoke runs. The ONLY
  code verification: `node --check` + pure text/math probes (node scripts that
  do NOT boot the game or open a browser). Nicko's playtest is the acceptance
  bar after IO publishes.
- Zero NEW dependencies. NO new textures, NO new PointLights, NO post
  pipeline, NO renderer-construction edits (game.js:110 stays byte-stable).
- NO onBeforeCompile usage introduced ANYWHERE in this round (static-grep
  enforced; the existing region-manager.js whFade uses are out of scope).
- Zero-allocation law for the per-frame pull code (the existing CP_ scratch
  pattern; no `new` inside the per-frame branch beyond what exists today).
- Files allowed: prototype/js/player.js, prototype/js/CONFIG.js, scratch/p1_5/*
  (probes + reports). NOTHING else. git diff vs base 8b072fb outside this set
  = hard FAIL.

## 1. VERIFIED MECHANICS (anchors verified 12-25 at 8b072fb; re-verify +/-3
lines before each edit — lines drift while editing)

- Camera: `Player.prototype.updateCamera` (player.js:2451). Orbit: target =
  pos + camHeight (CFG 2.6), effDist = clamp(camDist, camMinDistance(3.0),
  pitchCap) (player.js:2470-2474), want = target + yaw/pitch offset*effDist
  (2476-2481).
- PULL (live, CONFIG player.cameraPull enabled:true, CONFIG.js ~3095:
  camRadiusM 0.45, skinM 0.30, samples 6, trunkTopFrac 0.45): guard
  player.js:2491; CP block 2492-2500; first sample scan + first blocked sample
  at 2531 (CP_T = CP_I / CP_N, CP_X/Y/Z = pre-block point); VERIFY shrink
  loop player.js:2537-2566 (2 rounds, band = target->midpoint, samples
  CP_SHRINK*(k/N), break when band clear, else UNCONDITIONAL re-halve at the
  round tail — player.js:2563-2566); "FINAL want" comment 2571; CP_FIN distance
  computed + floored by camMinDistance (2569-2575) but ONLY assigned into
  telemetry CP_REC (2579-2591); `want.set(... CP_X ... CP_Z ...)` player.js:2578
  uses the RAW CP point, NEVER CP_FIN — the camMinDistance floor does not bind
  the camera. This is DEFECT 1 (floor inoperative).
- DEFECT 2: the verify re-scan band is only the first HALF of the retreated
  segment (CP_TT = CP_SHRINK*(k/N) with CP_SHRINK = 0.5), and each round ends
  with an unconditional re-halve (2563-2566) that is never re-verified, so the
  final CP point can sit deep inside a still-blocked region (measured: yew
  trunk 5.5 m back -> live want 1.04 m while telemetry says 3.0; 3 m back ->
  0.35 m; evidence: research-notes/2026-12-25-wh-occl-pull-sim.js).
- fdTick (P1-4b driver) 2602; floorY clamp 2598; camera lerp 2610 (do not
  change this order or the LERP shape).
- Body: `Player.prototype.setBody = function (meshRoot)` player.js:401 (this.body
  = meshRoot at 403). The body is a SkinnedMesh-driven root; on variant/hand
  swaps setBody REBUILDS this.body — the silhouette must (re)build here too.
- Renderer: game.js:110 `new THREE.WebGLRenderer({ canvas, antialias: false })`
  — standard depth (no logarithmicDepthBuffer), stencil NOT enabled, sceneRT
  stencilBuffer:false (game.js:2001). Vendored three r185: SkinnedMesh.clone()
  SHARES the skeleton (clone deforms with the live mixer).
- Render-order tiers already in use: dome -10 / stars -9 / glow -8 (-7)
  (game.js:1783-1903); requisition ring = 2 (game.js:557, 592). New tiers must
  not collide with these.

## 2. ORDER A — PULL REPAIR (player.js only)

Contract (behavioral):
- A1. The camera NEVER ends at an unverified point: after the pull, the final
  want must be produced by a verify pass whose LAST scan found the band CLEAR
  (or converged at the per-sample resolution limit). Implementation shape =
  re-scan the CURRENT band (target->CP point) at CP.samples each verify round
  and set the CP point to the LAST CLEAR sample; stop early when the whole
  band is clear; keep the 2-round bounded-shape (t resolution converges like
  the spec comment "re-pull per step; stop early when nothing is violated").
  The unconditional round-tail re-halve (2563-2566 today) must not survive in
  its current form.
- A2. camMinDistance BINDS want: want = target + unit(CP point - target) *
  max(distance, camMinDistance) along the ORIGINAL orbit direction (never
  closer than 3.0 m; y stays on the orbit line and the floorY clamp at 2598
  still runs after). Telemetry keeps recording the same fields (CP_REC.dist
  = the FINAL applied distance).
- A3. Exact-legacy when clear: when CP_I < 0 (no block) the code takes the
  exact old path (want untouched, want = original orbit point) — unchanged.
- A4. Zero-alloc + single guard unchanged (2491 guard shape; no new
  allocation inside the per-frame branch; single early-out when disabled).
- A5. The pull still runs BEFORE fdTick and the lerp — ordering (2598-2612)
  untouched.

Acceptance probes (pure text; Testerbot freezes exact numbers in the valspec
by adapting research-notes/2026-12-25-wh-occl-pull-sim.js):
AMENDMENT P1-5-A1 (12-25, Testerbot at valspec authoring): the research note's
"1.04 m" legacy yew figure was NOT reproducible at the valspec's frozen scene;
the binding instrument for this round = the valspec's derived P-case numbers
(io/specs/p1-5-camera-visibility-valspec.md section 3), not the research
note's measured color. The probes below keep their contract wording; run them
against the valspec's frozen cases.
- Yew replica: yew trunk 5.5 m back on the ray -> want distance ~= the
  spec-law cleared distance at the valspec's derived expectation, not the
  research note's legacy figure.
- 3.0 m back -> comparable corrected distance per the same contract.
- camMinDistance floor case: a boundary closer than 3.0 m -> want >= 3.0 m.
- Clear case: no circles on the ray -> want untouched (A3).

## 3. ORDER B — ORDERED OPAQUE SILHOUETTE (player.js + CONFIG.js)

- B1. CONFIG (CONFIG.js, inside the player block near cameraPull):
  `silhouette: { enabled: true, hex: 0x262b20 }` (darkwood charcoal ghost;
  PROPOSED, Nicko tunes).
- B2. In setBody (after this.body = meshRoot): when CFG.player.silhouette and
  silhouette.enabled and meshRoot exists: dispose+remove any previous clone,
  then create the x-ray twin: clone = meshRoot.clone(); traverse the clone:
  replace EVERY material with ONE new stock THREE.MeshBasicMaterial({ color:
  CFG.player.silhouette.hex, fog: false }) configured with depthFunc =
  THREE.GreaterDepth, depthWrite = false, transparent = false; clone
  frustumCulled = false; clone.renderOrder = 1; add it to the SAME parent as
  meshRoot so it shares transforms/skeleton. SkinnedMesh.clone() shares the
  skeleton in r185 -> it deforms with the live mixer, zero extra posing cost.
  Dispose of it in the same lifecycle path where the old one is removed
  (setBody re-entry) — traverse and dispose the shared silhouette material.
- B3. In setBody: when silhouette.enabled, ALSO set meshRoot.traverse
  renderOrder = 2 for every mesh in the player body so the body draws AFTER
  its silhouette (world 0 < silhouette 1 < body 2; do NOT touch the requisition
  ring's existing renderOrder 2 — that is a mesh in game.js, unaffected).
  When silhouette.enabled is false, set the body renderOrder = 0 (legacy).
- B4. The clone is BODY-ONLY (meshRoot); do NOT clone mounted weapon/hand
  items. If mounted items need silhouettes, that is a LATER order - note it.
- B5. No fog interaction beyond fog:false on the silhouette material; the
  silhouette must not write depth or affect transparency sorting (it is
  opaque, non-depth-writing, draw-ordered).
- B6. When silhouette.enabled false: zero behavioral delta vs today.

## 4. ACCEPTANCE (Nicko-phrased; his playtest is the bar after publish)

- A. Trunk in the way while walking the forest: the camera keeps sane distance
  (~spec-law), no slam-to-the-back-of-the-head, and the player is visible as a
  flat dark ghost where the body is covered.
- B. Nothing blocked in the open: zero visual or camera delta vs today.
- C. Body swaps (hand change/variant): the ghost follows the new body (and only
  the body) with no double-body artifacts, no lingering clones.
- D. Spells-cyan stays cyan; the ghost never tints visible body parts.

## 5. VALSPEC AUTHOR BRIEF (Testerbot, gate order 2)

Author io/specs/p1-5-camera-visibility-valspec.md BEFORE Devbot dispatch:
freeze baseline HEAD (8b072fb) + `git status --short` (expected clean) + a
created-vs-modified split; adapt the pull replica
(research-notes/2026-12-25-wh-occl-pull-sim.js) into a POST-repair probe with
exact expected distances DERIVED from the A1/A2 contract (state the derivation
line); static installed-state checks: node --check on touched files; greps for
GreaterDepth + depthWrite: false + renderOrder markers + setBody hook + CONFIG
silhouette block parse (vm-eval with window/THREE stubs); NEGATIVE greps: zero
new onBeforeCompile occurrences in the diff, zero renderer edits (game.js:110
byte-stable), zero new textures/PointLights, no file outside the allowed set
(diff vs 8b072fb). Verdict = machine-decidable VERDICT: PENDING -> PASS/FAIL
header line. IO-authored exceptions are permitted per the sanctioned-exception
law only if a Testerbot-lane failure prevents authoring; disclosure required.

## 6. Fence

Base 8b072fb. Allowed: prototype/js/player.js (ORDERS A+B), prototype/js/CONFIG.js
(B1 only), scratch/p1_5/* (probes, report). Out-of-contract change outside the
set = FAIL; byte-pins of note: game.js renderer line (110) must remain
byte-stable; CONFIG edits limited to the silhouette block insert.

## 7. AMENDMENT LOG

- P1-5-A1 (above, probed numbers precedence).
- P1-5-A2..A8 (12-25, IO rulings at pin sites; full text = valspec §7): A2 L4
  floor carve (instrument + §4-L4 prose), A3 V8 full-precision floats, A4 V9
  JSON-value equality, A5 V15 per-pattern grep loop, A6 game.js:110 64-char hash
  pin, A7 V18 manifest scope to root+diff, A8 V0 verdict pin onto the current
  tip (IO docs commits authorized between authoring and verdict). Product
  verdict unchanged: Devbot's self-evidence matched all 14 derived distances;
  the nine fails were instrument/predicate defects, ruled and amended. The
  POST-BUILD validation child re-runs the FULL amended instrument.
- P1-5-A9 (verdict-1 rulings): negative counters (V16/V18, V12(d) keywords)
  scoped `-- prototype/js` — the first verdict's FAIL = the valspec's own text
  self-referencing the banned patterns; code surface was 0. P1-5-A10: V15
  control corpus completed (per-pattern samples incl. bearer/DB-URI/40-hex).
- P1-5-A2..A8+P1-5-A9/A10 all rule INSTRUMENT defects only; zero product
  defects observed across both build self-evidence and verdict run 1.
