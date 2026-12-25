# ASTRABOT MISSION BRIEF - Barrow entrance: rotate 180 + gold proximity glow, Order A (small)

2026-12-25, from IO. Nicko issued this order mid-playtest this session (12-25).
You are Astrabot, running as an agent in the witch-hunter repo worktree
/tmp/wh-worldfeat (branch feat/world-visuals). Report changed files and
verification evidence. You NEVER commit or push: IO is the sole git gatekeeper.

## 0. Nicko's orders (VERBATIM)

1. "The old king barrow entrance, in the forest of the old king area, needs to be rotated 180 degrees. The actual entrance to this area is facing the mountain hillside. And therefore is not facing the correct way."
2. "Also, the entrance needs to have some visual identifier, like a gold ish sparkly glow that eminates from the entrance, when the player reaches a close enough distance."

## LAWS (hard, no exceptions)

- NO automated harness runs. NO headless-browser smoke runs. Spell both out to
  yourself: you may not launch the game or a browser to validate. A pure-text
  CONFIG math probe (node script, no game boot) IS allowed and required (sec 2).
- ONE change order at a time (this Order A only; Order B is fenced below).
- ALL tunables in CONFIG - no magic numbers in game code.
- NO new GLBs, NO new textures, NO new PointLights (C4 light discipline).
  The glow reuses the EXISTING game.flameCards texture object only.
- Art law: pixelated, darkwood palette, one accent per frame: the gold sparkles
  live ONLY at the barrow mouth; touch no other accent.
- js syntax check (`node --check`) is the ONLY code verification you may run.
- Children never commit: IO audits, commits, builds, pushes.
- Work ONLY in /tmp/wh-worldfeat (the feat/world-visuals worktree), and DO NOT
  run any git write command (add/commit/push/checkout of other branches).

## 1. Current mechanics (verified by IO 12-25 - do not re-research)

- LORE: "the Old King's Barrow" = the Region D den door (CONFIG.js ~1388-1389,
  IO ruling B1). Aldric sends the player west: "Into the Old King's Barrow, the
  den in the hillside due west of here." Nicko's "entrance" is the C-SIDE
  outcrop doorway in region forest_of_the_old_king (Region C).
- THE ENTRANCE BLOCK (CONFIG.js lines 1154-1178, the CC-C15 SW relocation):
  outcrop centre (-168.3, -197.7); "Rows = the shipped CC-C8 TRIM block rigidly
  transformed (translate to the new opening + rotate by the new FACE 1.71)".
  Structural rows (lines 1159-1164): 5 whWallA/whWallB rows (scale 5.27 =
  the 10 m facade chords; 2.95/3.37 = the 5.6 m recess / 6.4 m back; wall: 6/3/4
  collider row marks; cullM 120) + cemeteryGate (-174.5, -200.9, rotY 5.62,
  scale 5.20). Mouth dressing (lines 1165-1178): 2 mossBoulder (one at y 7.0
  noCollide), 8 bramble, 4 graveMound (tint 0x6f7a4a). All cullM 120.
- THE DOOR CONTRACT (CONFIG.js regionD.door, lines 1473-1489; wired in
  region-defs.js connections[2] lines 92-112 - read it): planeZ -215.2 is the
  DEN-SIDE mouth plane (den-local z -24.6); the C-side crossing is the E hook
  ONLY: interactAt (-163.4, -202.6), interactM 3.5, prompt 'E - Enter the den';
  land rows: into C = (-163.4, -202.6) face (0.0, -366.0), into D =
  (-185.8, -180.2). walkFrom = den side only. THE HOOK, THE LAND ROWS, THE
  PLANE, THE LANE NEVER MOVE - the rotation must keep them valid.
- The C-side facade gap (the mouth opening) contains the interact hook today
  (the hook comment says "mouth centre"). Rotating the block 180 deg about the
  hook preserves hook-in-gap containment and the hook's distance to the gap
  edges (rigid rotation about a point preserves that point's clearance).
- KEEPOUT (scatter exclusion for the outcrop face): CONFIG.js line 617
  { regionId 'forest_of_the_old_king', x: -136, z: -219, rx: 22, rz: 18 } i.e.
  x [-180, -136], z [-237, -201]. IO pre-computed: rotating the block 180 deg
  about the hook (-163.4, -202.6) swings the envelope to roughly
  x [-166.1, -145.3], z [-197.2, -216.4] - the rows that were at z -188..-197
  land at z' up to -197.2, i.e. up to ~4 m NORTH of the keepOut's z -201 edge.
  Fix = extend that keepOut row north edge only (rz 18 -> ~23, keep x/z
  centre) with a one-line comment; do not weaken any other row.
- NOT part of the rotation (leave untouched): CC-C17 den-corridor dressing
  (CONFIG.js 1258-1261: deadTree -144.7/-180.8 + -176.5/-233.0, skullPile
  -148.7/-206.6 "nearest the mouth", blightcap -149.8/-233.5), the regionD
  cavern rows (1505+), the ruin cluster (1179+), the whole of regionD props.
- REFERENCE TOOLING (in-tree, precedent for A1's probe): scratch/cc-c15/
  gen_den_sw.py GENERATED these very rows (see how it lays out the facade runs
  and the mouth gap; reuse its numbers/derivation); scratch/cc_c8_check.js is
  the vm-eval CONFIG precedent. The current shipped rows in CONFIG.js are the
  source of truth wherever they disagree with the scripts.
- GLOW RECIPE (the proven card grammar, hazards.js): emberTexture()
  (hazards.js lines 80-88) = game.flameCards[0].material.map - the
  particle-ember.png texture loaded ONCE at boot (game.js line ~272); makeCard()
  (lines 90-97) = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color:
  hex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  cards join a THREE.Group named group (e.g. 'wh-hazards', line 99-108) that is
  a REGION-GROUP CHILD, so hide/dispose of the region covers it (Region C is
  kept as hidden pre-warm while D is active - region-defs.js lines 140-143).
  Per-card opacity animation in update: hazards.js line ~242
  (row.warn.material.opacity = 0.35 + (0.85-0.35)*k pattern).

## 2. ORDER A

### A1 - Rotate the entrance 180 deg
- Rotate ALL 15 entrance-block rows (the 6 structural + 9 dressing rows listed
  above, CONFIG.js 1159-1178) as ONE rigid block, 180 deg about the pivot
  (-163.4, -202.6) (the interact hook = the mouth centre):
  x' = 2*(-163.4) - x, z' = 2*(-202.6) - z, rotY' = (rotY + PI) wrapped to
  [0, 2PI). y, scale, sy, sz, wall, cullM, tint, noCollide keys stay.
- Update the CC-C15 comment block above the rows (add one CC-A1 line explaining
  the 180 rotation + pivot, order id BARROW-A1).
- Extend the outcrop keepOut row (line 617) north edge if the probe shows any
  rotated row outside it (expected: yes, by up to ~4 m): keep centre x/z, raise
  rz so the envelope fits, comment it (BARROW-A1).
- Leave the land rows, interactAt, interactM, planeZ, doorX untouched.

### A2 - Gold sparkly proximity glow at the mouth
- New CONFIG block INSIDE CFG.regionD.door: barrowGlow = { radiusM, fadeInM,
  sparkCount, sparkScale, yBase, ySpread, xzSpread, riseSec, twinkleHz,
  twinkleAmp, opacityPeak, goldHex, veilCount, veilScale, veilOpacity }.
  IO-proposed defaults (PROPOSED, Nicko tunes): radiusM 15, fadeInM 6 (full
  inside 6 m, r down to 0 at 15 m), sparkCount 10, sparkScale 0.34, yBase 1.2,
  ySpread 2.2, xzSpread 2.0, riseSec 4.5, twinkleHz 2.2, twinkleAmp 0.6
  (opacity swings down to 40% of peak, not to 0), opacityPeak 0.85,
  goldHex 0xf0c060, veilCount 2, veilScale 1.6, veilOpacity 0.18.
- New module js/barrow-glow.js (IIFE, same shape as hazards.js): builds
  sparkCount small gold cards + veilCount large faint cards at the mouth
  (anchor = regionD.door.interactAt; cards cluster near the gap centre, spread
  by xzSpread/ySpread), ONE texture ref via the emberTexture() pattern (game.
  flameCards map - NO second texture load; traverse law), makeCard recipe,
  additive blending, depthWrite false, per-card SpriteMaterial (N = 12+2 =
  14 materials max - drain-cheap).
- Update signature: update(dt, playerPos, activeRegionId) - each card drifts up
  yBase..yBase+ySpread looping by riseSec, small xz sway; opacity =
  opacityPeak * ramp * twinkle, ramp = smoothstep(fadeInM, radiusM, dist) clamped
  0..1 (0 far, 1 near), twinkle = 1 - twinkleAmp/2 + twinkleAmp/2 *
  sin(2*PI*twinkleHz*t + phase), phase = i * 0.7 + a per-card spawn jitter
  (staggered rise like hazards' offset de-sync). Cards fully hidden (visible
  false) when ramp <= 0 or activeRegionId != forest_of_the_old_king. Veil cards:
  slower, wider, opacityPeak * veilOpacity, no twinkle (the soft bloom).
- Wire: build/kill with the same region lifecycle hazards uses (grep where
  hazards buildVents is called in game.js and mirror it; group joins the
  C-side region-group child chain so disposeRegion frees it). Call update from
  the same tick site that drives hazards' update. Module hookup pattern:
  window.WH_BARROWGLOW, mirroring the hazards module's export style (grep it).
- Do NOT add any prompt copy, toast, or HUD element. The glow is visual only.
- Loading order: index.html must load js/barrow-glow.js after js/hazards.js
  (grep index.html's script list; keep alphabetical/adjacent placement in the
  same block).

## 3. Acceptance criteria

- A. NICKO walks the dead-tree corridor SW toward the barrow: the entrance
  OPENS toward him (gate face visible as a doorway, rock face behind it), not
  showing the gate's back/the hillside; the corridor props are clear of the
  rotated rows.
- B. NICKO presses E at the same spot and enters the den exactly as before;
  walking back out, the mouth again reads open toward the forest exit path.
- C. Approaching the entrance within ~15 m in the forest, gold sparkles rise
  and glimmer at the mouth; they fade beyond ~15 m and are absent inside the den.
- D. IO-only: node --check clean on every touched js; the A1 math probe
  (scratch/barrow_glow/glow_probe.js, pure node + textual row parse, NO game
  boot) prints PRE vs POST for: (1) the 15 rows before/after, (2) the derived
  gap centre before/after and its distance to interactAt (< 1.0 m post), (3)
  hook clearance to the gap edges (>= 1.2 m post), (4) the facade normal
  direction before/after (flipped ~180), (5) keepOut coverage of all rotated
  rows (after the rect extension: all rows inside), (6) min distance from any
  rotated row to the corridor props (-144.7/-180.8, -176.5/-233.0,
  -148.7/-206.6, -149.8/-233.5) >= 3 m, (7) the new barrowGlow CONFIG block
  parses and every field is present.
- E. IO-only: git diff scope audit - only CONFIG.js (rows + keepOut + barrowGlow),
  js/barrow-glow.js (new), index.html (one script line), scratch/ (new report +
  probe). Nothing else.

## Order B - do NOT implement

Den-interior relight, mouth plane / lane geometry changes, new textures or GLBs,
corridor prop reshuffles, sarcophagus/prompt changes, glow at any other door,
PointLight additions, terrain edits. If you find yourself reaching for any of
these, stop and note it in the report instead.

## Report

scratch/barrow_glow_orderA_report.md: what landed, per-file change list, the
exact 15 rotated rows (before/after table), the probe outputs (all 7 checks,
PASS/FAIL each), CONFIG keys added, flow routing (build/kill/update hook sites
with line refs), judgment calls, anything you parked for Order B.
