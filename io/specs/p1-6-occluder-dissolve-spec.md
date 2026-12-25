# P1-6 OCCLUDER DITHER-DISSOLVE SPEC OF RECORD (Genshin-style, stock-material)

Date: 2026-12-25. Base: worktree /tmp/wh-worldfeat, branch feat/world-visuals;
code base = the P1-5 shipped state (daf93be) once BARROW-A3 lands (its tip
overrides daf93be as the round's basis; freeze the post-A3 HEAD in the valspec
baseline). Nicko green light (verbatim, this session): "Also, I want a
ginshin-style occlusion. The player silhouette works, but its not what im
going for, I want something that works well with the art style."
Clarify picks (verbatim): look = "Pixel dither dissolve - the trunk breaks up
into a square pixel-stipple pattern and fades (Genshin's signature look,
matches the art law best; a small generated dither pattern, no shaders)";
silhouette = "Keep the dark silhouette ghost as a config switch, OFF by
default - one key flips it back if you want to compare looks".

BUILDER RUNNER: Devbot via delegate_task profile=devbot (children never
commit; IO is the sole git gatekeeper). Specs of record: this file + the
Testerbot valspec io/specs/p1-6-occluder-dissolve-valspec.md; dispatch text
never supersedes them. GATE PREREQ: the valspec is authored ONLY after the
BARROW-A3 lane lands and pushes (one-builder-on-the-branch law; its baseline
freeze must see the clean post-A3 tree).

## 0. LAWS (hard)

- STOCK MATERIAL FLAGS ONLY. Zero onBeforeCompile anywhere in the round's
  files (grep-enforced: zero occurrences added vs the base; the banned P1-4b
  shader-string failure class stays banned; region-manager.js whfade
  infra/whBuildSingle stays byte-STABLE dead code - out of scope, do not
  delete, do not edit, do not wire it). No ShaderMaterial.
- NO game launches, NO harness runs, NO headless-browser smoke runs. The
  only code verification: node --check + pure text/math probes (node scripts
  that do not boot the game). Nicko's playtest is the acceptance bar.
- Zero-alloc per-frame branch (the CP_/driver scratch pattern).
- Art law: pixel everything. The dither pattern is generated ONCE at boot as
  a runtime CanvasTexture (no fetch -> CSP-immune: the texture-permissive
  concern on the loader path does not apply), NEAREST upscale, size +
  pattern from CONFIG. ONE generated texture shared by all faded rows (its
  lifecycle: boot-global, dispose hook documented, never per-row).
- Allowed files: prototype/js/player.js (fade-driver hook only), prototype/js/region-manager.js
  (registration + per-row material state machine + lifecycle mirrors),
  prototype/js/game.js (init + tick mirrors ONLY - exact existing line sites
  pinned by the valspec from the P1-5 wiring, game.js:110 stays byte-stable),
  prototype/js/index.html = prototype/index.html (one script tag adjacent to
  barrow-glow), prototype/js/CONFIG.js (the occluderDissolve block +
  player.silhouette.enabled=false flip), scratch/p1_6/* (probes + report).
  Nothing else. game.js byte-pins: renderer line 110 + the update order
  chain. Parked lanes byte-pins: region-manager.js whfade/whBuildSingle
  code blocks.
- Enemy rows never register (stealth law - x-ray outlines read through
  walls). Registered set = the camera-pull occluder rows only (the C14 veg
  classifier feeds them; exempt rows never reach the loop - the same
  classification law from the P1-4a contract).

## 1. VERIFIED MECHANICS (anchors verified 12-25 at daf93be post-P1-5; the
valspec re-verifies +/-3 after A3 lands)

- Update seam (player.js, P1-5-repaired): pull -> floorY clamp -> fdTick
  (driver slot) -> lerp. The fade driver consumes this slot - no new update
  call site, no engine-loop change.
- The pull scan already computes per-row circle tests and records the
  blocking row's identity into the telemetry record (CP_REC); the dissolve
  driver CONSUMES that blocker identity - no second raycast set, no second
  occlusion traversal, no per-frame traversal.
- Per-row materials are built as clones (per-row clone grammar in
  region-manager.js): each registered row owns its material instance, so
  stock-flag animation on a row's material cannot bleed into siblings.
- P1-5 silhouette: player.silhouette block + setBody-time clone with
  renderOrder tiers world 0 < ghost 1 < body 2. This round flips
  player.silhouette.enabled to FALSE (one-line CONFIG change; the ghost
  code path stays live when the key is true - zero new code there).
- Vendored three r185 stock flags in play: material.transparent (program
  toggle - flip ONCE at state boundaries, never per frame), .opacity,
  .alphaMap, .alphaTest, .depthWrite, texture.magFilter/minFilter NEAREST.
- Existing render tiers: dome -10, stars -9, glow -8/-7, requisition ring 2
  (transparent pass); P1-5 ghost 1 / body 2. A faded trunk enters the
  TRANSPARENT pass (sorted back-to-front): the faded trunk must NOT set an
  opaque renderOrder - it simply leaves the opaque list; the player (opaque)
  draws first, the trunk's stipple survivors composite over the player =
  the Genshin read with depthTest on.

## 2. ORDER A - OCCLUDER DISSOLVE DRIVER (state machine)

- A1. CONFIG block (CONFIG.js, region side near the occluder/pull keys):
  player.occluderDissolve = { enabled: true, look: 'dither',  // 'dither' |
    'alpha' | 'hide' - all three SHIPPED, one-key selectable
    dissolveAlpha: 0.35, riseSec: 0.25, fallSec: 0.25, ditherSize: 64,
    ditherCell: 4, ditherPhaseStep: 0.61, alphaTestFloor: 0.02 }.
  All values PROPOSED, Nicko-tunable; the valspec freezes exactness vs this
  file.
- A2. Registration at region build (region-manager.js): rows that reach the
  pull loop register { mesh, material, seedPhase: index *
  CONFIG.player.occluderDissolve.ditherPhaseStep }; dispose path mirrors it
  (existing region build/dispose mirror sites, same wiring shape as the
  P1-5 barrow-glow mirrors). No registration for enemies, the player, the
  ground, the dome, or any exempt row.
- A3. State machine per registered row: CLEAR (material untouched - opaque
  original, transparent stays FALSE; exact-legacy) vs DISSOLVING (one-time
  flag flip: transparent = true, depthWrite = false, alphaMap = the shared
  dither texture with row phase offset, alphaTest = CONFIG.floor, opacity
  driven). Transition driver (the fdTick slot): target = 1.0 (CLEAR) or
  CONFIG.dissolveAlpha (DISSOLVING per this frame's pull blocker identity +
  its registered peers within one row-radius of the blocking ray - a peer
  set, not a single row, so a thick cluster fades together); opacity moves
  toward target over riseSec/fallSec; the state-boundary flip happens only
  when a state change is real (no per-frame flag writes, no per-frame
  texture updates, zero-alloc). Early-out: player.occluderDissolve.enabled
  false OR no blocker this frame AND all rows already CLEAR => the driver
  does nothing (exact-legacy frame).
- A4. 'alpha' look = the same machine without alphaMap (plain translucent).
  'hide' look = opacity target 0 (trunk fully see-through while blocking).
  'dither' = shipped default; the dither texture's alphaMap encodes the
  square stipple: pixel-cell threshold ramp over opacity, so rising opacity
  fills the trunk in square chunks (Genshin signature).
- A4b. AMENDMENT P1-6-A1 (12-25, Nicko steer): dither SHIPS FIRST; the
  'alpha' translucent method is the pre-built fallback (one CONFIG key) if
  the stipple is not his taste - no code change required to switch looks.
- A5. The pull itself (P1-5 contract) must not change: same verify loop,
  same floor, same want. The fade composes AFTER the pull - the round only
  swaps the LOOK of what happens while covered.
- A6. Kill switch: player.occluderDissolve.enabled false = every registered
  row CLEAR + driver no-op (the emergency lever, same posture as the P1-4b
  kill switch but with zero patched-material residue BY CONSTRUCTION: the
  stock-flag machine never leaves a material mid-state on disable - the
  driver resets rows to CLEAR on its next frame / on region disposal).
- A7. Lifecycle: region disposal sets state CLEAR + restores original
  stock flags (transparent false, depthWrite true, alphaMap null) BEFORE the
  region group dispose - no lingering transparent materials across regions.

## 3. ORDER B - SILHOUETTE SWITCH FLIP (CONFIG only)

- CONFIG player.silhouette.enabled = false. Nothing else changes in the
  silhouette block or setBody code.

## 4. ACCEPTANCE (Nicko-phrased; playtest = the bar)

- A. Walk with a tree trunk between camera and player: the trunk breaks into
  square pixel stipple and fades; you see the REAL player through it. Walk
  clear: the trunk rebuilds in square chunks; open world = zero visual
  delta.
- B. The camera never slams (P1-5 contract intact); the fade + pull feel
  composed (trunk dissolving while the camera keeps its distance).
- C. The dark ghost is OFF by default; no double-mechanism artifacts when
  the ghost key is flipped ON alongside.
- D. Different regions, other occluder rows (walls, boulders): the stipple
  works the same; leaving the region leaves no faded residue.
- E. FPS unchanged in the open (no per-frame recompiles).

## 5. VALSPEC AUTHOR BRIEF (Testerbot, gate order 2 - AFTER the A3 lane lands)

Author io/specs/p1-6-occluder-dissolve-valspec.md: freeze the post-A3 HEAD +
clean status split + byte-pins (game.js:110, the P1-5 update order chain, the
whfade/whBuildSingle dead blocks); the driver seam pin (fdTick line, the pull
block's blocker-identity record); vm-parse of the CONFIG blocks (both
occluderDissolve + silhouette flip + cameraPull untouched); instruments:
node --check on touched files; greps (zero new onBeforeCompile, zero
ShaderMaterial, the stock-flag state machine markers: transparent/depthWrite/
alphaMap/alphaTest wiring + the boundary-flip guard + the enabled early-out +
the dispose restore path; silhouette.enabled === false); the generated-texture
law markers (CanvasTexture + NEAREST + single shared instance + dispose
documented); zero-alloc probe law on the driver branch; the registration-set
negative (enemy/ground/dome never registered). Number checks per the house
id scheme. The verdict child (fresh, later) runs it read-only. Verdict
header machine-decidable (VERDICT: PENDING at authoring).

## 6. Fence

Base = post-A3 tip (frozen by the valspec). Allowed: prototype/js/player.js
(driver-hook lines only), prototype/js/region-manager.js (registration +
state machine + mirrors), prototype/js/game.js (init/tick mirrors only),
prototype/index.html (one script tag), prototype/js/CONFIG.js (the
occluderDissolve block + the silhouette flip), scratch/p1_6/* (probes,
report). Whfade dead code byte-stable. No shader strings, no new textures
beyond the one generated dither pattern, no new GLBs, no enemy registration.
Out-of-contract change = FAIL.
