# P1-7 OVERHEAD CANOPY VISIBILITY SPEC OF RECORD (tree y-split + overhead hide)

Date: 2026-12-25. Base: worktree /tmp/wh-worldfeat, branch feat/world-visuals;
code base = post-d5da423 (P1-6 live with the A7/A8 handle fixes; Nicko
confirmed in playtest: "So the dithering work when up against objects."). His
defect (verbatim): "But for trees, if leaves or branches of the tree are in
the way, the character gets completely covered." His request (verbatim): "We
need a way so that objects that are above go completely invisible if in the
way, without having a zoomed in effect."

BUILDER RUNNER: Devbot via delegate_task profile=devbot (children never
commit; IO is the sole git gatekeeper). Specs of record: this file +
io/specs/p1-7-overhead-canopy-valspec.md (Testerbot, gate order 2). The P1-6
pair's amendment history (A1-A8) remains binding where P1-7 touches the same
surfaces; SPECIFICALLY the live-handle class: every window-global resolve
added by P1-7 must use `window.WH_GAME && window.WH_GAME.regionManager`
(direct; the valspec's section 8 check class carries over and extends).

## 0. LAWS (hard)

- STOCK MATERIAL FLAGS ONLY. Zero onBeforeCompile added; zero ShaderMaterial;
  the whole-tree y-split is RUNTIME GEOMETRY at build (one-time, bounded),
  NOT a shader, NOT GLB surgery. No new GLB/asset files.
- The mesh split NEVER re-authors art: same vertices partitioned by world
  height; pixel-law untouched (the split is invisible in the art).
- NO game/browser/harness runs. node --check + pure text/math probes only.
  Nicko's playtest is the acceptance bar.
- Zero-alloc per-frame (the CP_/driver scratch pattern; the split itself is
  build-time).
- Zero-allocation + boundary-only material writes (P1-6 A5 contract) carries.
- Allowed files: prototype/js/region-manager.js (split + machine + lifecycle),
  prototype/js/player.js (capture + driver extensions at the existing seam),
  prototype/js/CONFIG.js (keys + nothing else), scratch/p1_7/* (probes,
  report). game.js and prototype/index.html diffs MUST BE EMPTY (the A4
  pattern). The parked FD block (player.js 204-206) and all whfade
  infra/whBuildSingle blocks stay byte-stable. world.occluderFade stays FALSE.
- Stealth law: enemies/ground/dome never enter either population.
- P1-7-A9 (12-25, IO ruling at the live defect report): Nicko's playtest
  confirmed NO canopy hide at all on the live serve (screenshot: full leaf
  cover, no stipple, no zoom). Serve-side ruled out: the play button serves
  the worktree LIVE (fresh). The defect is IO's spec A3: the canopy capture
  tests at the TRUNK cylinder (`reach = row.r + padding` in
  cpCaptureOverhead) while leaf blooms spread far wider - a ray 2-4 m off
  the trunk line misses the test entirely. FIX (player.js + CONFIG.js ONLY):
  the capture reach becomes `row.r * CFG.player.occluderDissolve.overheadBandSpread + padding`
  with the new CONFIG key `player.occluderDissolve.overheadBandSpread`
  (default 3.0, tuning key for visual leaf spread). The TRUNK-band test's
  reach line stays byte-stable (the pull never gains canopy reach). The
  band registration side (region-manager) is untouched. The valspec's A9
  section carries the rescope checks; nothing else in the pair's contract
  surface moves.
- P1-7-A10 (12-25, IO ruling at Nicko's second live report "Still not
  working with the canopy", with his clarify answers): WHOLE-TREE FADE.
  His choices: the alpha look (smooth crossfade, no stipple) for trees, at
  a partial ghost of ~35% visible and holding while covering. A9's 3x
  trunk-radius reach proved too small for real leaf footprints; A10
  replaces the guess with MEASUREMENT: (1) rm at split/registration
  computes each tree's ACTUAL canopy radial extent (max sqrt(dx^2+dz^2)
  over the canopy partition vertices; the split pass already touches the
  arrays - one additional bounded pass, zero alloc) and stores it as the
  overhead band's r; (2) the capture reach = (band.r || row.r * spread)
  + padding; (3) the DRIVER routes any tree-row band hit (trunk OR
  canopy) to BOTH owners (trunk + canopy pieces) as ONE fade in the
  ROW LOOK; the row look resolution: veg rows take the new CONFIG key
  `treeLook` (default 'alpha' = the smooth crossfade at
  dissolveAlpha 0.35 = his chosen ~35% ghost); solid rows keep 'dither';
  the DS_HIDE path goes dormant (wired off by the routing, not deleted);
  (4) the overhead PEER reach uses band.r (the parked peer-radii finding
  closes here). Files: rm + player.js + CONFIG.js; the split itself stays
  (pieces render, shared triggers). The alpha look's machinery is the
  A4 contract (transparent flip + opacity tween).
- The PULL's existing veg-row band (trunk top = 0.45 * height) is FROZEN:
  identical circles, identical pull behavior on the trunk band. The split
  fraction derives from the SAME CONFIG key (cameraPull.trunkTopFrac) - the
  visual split and the collider band MUST read the SAME key so they always
  agree. (A9 refines the CANOPY-capture reach only; the frozen band law
  stands.)

## 1. VERIFIED MECHANICS (anchors verified 12-25 at d5da423)

- Classifier: region-manager.js vegClass (447): /tree|oak|birch|sapling|bush|
  bramble|fern|shrub|stump/i + TRUNK_ASSETS. whOccluderH (480): veg rows =
  nativeHeight * scale * cameraPull.trunkTopFrac; solid rows = full height.
- The collider circle build (whPropColliders 508+, rows at 534-545 + wall
  1647 + wallPlan 1770): circle row = { r, h = whOccluderH, fy (foot y) }.
  The canopy (upper 1 - trunkTopFrac of a veg row) has NO band anywhere -
  that absence is the defect class Nicko hit.
- The tree = ONE GLB row with ONE material clone; whole-row fades are all-
  or-nothing. The y-split at build is the mechanism to separate the two
  logical objects sharing one row.
- P1-6 machine (live-verified): region-manager registration + state machine
  (dsBoundary + dsPhaseDraw/alphaMap stagger + peer set), driver dsTick at
  the player.js seam, capture CP_BLOCKER = CP_C riding the pull scan at 2591.
  The peer-fade logic exists; the overhead population reuses it.
- The live-handle posture: window.WH_GAME.regionManager direct (A7/A8,
  shipped, play-confirmed). §8's grep class gates every new resolve.

## 2. ORDER A - THE TREE Y-SPLIT AT BUILD (region-manager.js)

- A1. At veg-row container assembly (the whPropColliders-registered rows'
  mesh creation path): when the row is vegClass AND its mesh is a single
  BufferGeometry-based object: partition the geometry at
  worldHeight * cameraPull.trunkTopFrac into (trunk piece y <= split, canopy
  piece y > split). Partition = vertex-range extraction from the SAME
  position/uv/normal arrays (non-indexed rebuild of each piece; identical
  vertex data; no simplification, no re-pixelation, no new texture).
  Rows whose geometry is skinned/instanced/shared (whWallPlan shared
  instanced walls, the requisition ring, enemies) are NEVER split - veg
  single-mesh rows only; if a veg row is instanced, it is NOT split and is
  NOT overhead-eligible (disclose in the report).
- A2. Each piece gets its OWN material clone from the row's material (the
  P1-6 per-row clone grammar extended: a split row carries two bindings).
  Pieces take the original mesh's transform (same container child swap-out:
  the original whole mesh is REPLACED by the two pieces at build; scale/
  rotY/position untouched).
- A3. The trunk piece joins the EXISTING dissolve population + its
  collider circle band is EXACTLY today's row band (frozen). The canopy
  piece joins the NEW overhead population: band = [trunkTop, full height]
  world-y interval at the row's x,z with radius = colliderRadius (the same
  r) - the overhead band is a cylinder segment, tested the same way circles
  are.
- A4. Lifecycle: pieces dispose in the region dispose path (mirror of the
  existing registration cleanup: pieces + their two material clones +
  geometry copies). The overhead population registry clears with the region.
- A5. Determinism: the split is a pure function of (mesh geometry, CONFIG
  fraction) - no runtime state. Probe-assertable.

## 3. ORDER B - THE OVERHEAD BAND MACHINE (scan + driver)

- B1. CONFIG additions (player.occluderDissolve block extended):
  `overheadHide: true, overheadOpacity: 0.0`. The look for overhead rows is
  HIDE (opacity target overheadOpacity) - NOT dither - per Nicko's verbatim
  request; overhead rows are exempt from any dither look. The 'hide' look
  (P1-6 A4) already ships; overhead rows simply join it.
- B2. The pull scan (CP loop) gains a SECOND capture WITHOUT changing pull
  behavior: per sample already touching circle rows, ALSO test the overhead
  bands (rows' canopy cylinders) - an overhead hit records CP_OVERHEAD
  (module scratch, zero-alloc, same reset cadence as CP_BLOCKER) and NEVER
  influences the pull-in result (the pull keeps pulling only from trunk/
  solid bands - Nicko's "without having a zoomed in effect" law: canopy is
  exempt from pulling by construction).
- B3. The driver consumes CP_OVERHEAD: overhead-population rows whose canopy
  band intersects the ray this frame get state HIDE via the same boundary
  machinery (opacity target overheadOpacity, riseSec/fallSec as today);
  overhead rows clear back to DS_CLEAR on the same fall. A row with BOTH
  bands intersecting across the segment: the trunk piece stays in the dither
  population (dither target), the canopy piece hides - independent pieces,
  two state machines per split row.
- B4. Peer logic: the overhead population reuses the P1-6 peer set (rows
  within the peer radius of an overhead hit fade together) - a canopy
  cluster over the player clears in one gesture.
- B5. Kill switch: overheadHide false = the machine treats canopy pieces as
  never-triggering (the split still happens at build - the canopy pieces
  simply never fade; OR the split is skipped entirely and rows render whole
  - EITHER is acceptable; choose the SIMPLER wiring and disclose which).
  occluderDissolve.enabled false = everything CLEAR (A6 contract stands).

## 4. ACCEPTANCE (Nicko-phrased; playtest = the bar)

- A. Stand under a tree with the camera behind: leaves/branches covering the
  view vanish completely (no outline, no stipple); the trunk (if in view)
  dithers; walk clear: the canopy rebuilds.
- B. No zoom-punch: the camera never slams close when ONLY canopy is above;
  the orbit distance is determined by trunks/walls exactly as now.
- C. Open world: zero visual delta vs b1d56ff-era behavior (canopies render
  whole when not covering).
- D. The dither against trunks/objects still works exactly as he confirmed.
- E. FPS unchanged in the open (one extra band test in the existing scan
  loop; no per-frame allocations).

## 5. VALSPEC AUTHOR BRIEF (Testerbot, gate order 2)

Author io/specs/p1-7-overhead-canopy-valspec.md: freeze the post-d5da423 HEAD
+ clean status; carry the P1-6 live-handle class forward (the section 8
checks: direct window.WH_GAME.regionManager resolves for any new global
touch; wrong-shape banned in live paths, parked blocks the only exception);
pin the split determinism (a pure-text probe executing the split math on a
synthetic geometry row: partition boundaries, piece counts, the CONFIG
fraction source), the machine markers (CP_OVERHEAD capture riding the CP
scan + reset cadence, the HIDE-boundary path, the peer reuse, the B5 kill
behavior), the exempt population negatives (instanced/shared never split,
enemies/ground/dome never register), lifecycle mirrors (dispose path), and
the byte-pins (game.js + index.html EMPTY diffs; P1-6's shipped lines as
re-baselined by its A7/A8; the parked FD block). Verdict header
machine-decidable (VERDICT: PENDING at authoring).

## 6. Fence

Base = post-d5da423 tip (frozen by the valspec). Allowed: region-manager.js,
player.js, CONFIG.js (occluderDissolve block extensions only), scratch/p1_7/*.
game.js + index.html diffs EMPTY. No new GLBs/assets. The parked lanes
byte-stable. Out-of-contract change = FAIL.
