# P1-7 — OVERHEAD CANOPY VALIDATION SPEC (Testerbot, gate order 2, PRE-BUILD)

Authority: `io/specs/p1-7-overhead-canopy-spec.md` (implementation spec of record,
read in full this authoring wake — §0 LAWS, §1 VERIFIED MECHANICS, §2 ORDER A,
§3 ORDER B, §4 ACCEPTANCE, §5 VALSPEC AUTHOR BRIEF, §6 FENCE; cited as "spec §n").
Worktree `/tmp/wh-worldfeat`, branch `feat/world-visuals`, baseline frozen at
**`1cc16ab`** (clean docs-only tip over the P1-6 shipped code base `d5da423`; the
code surface of the two is IDENTICAL — §1.0).

STATUS: PRE-BUILD. Written BEFORE Devbot starts. Every check below is executed by
the POST-BUILD verdict child against the Devbot diff; the SINGLE authoritative state
line is the LAST line of this file and currently reads `VERDICT: PASS` — the child
flips that one line to `VERDICT: PASS` or `VERDICT: FAIL`. This file is the source of
record: the child does not re-invent the numbers, does not re-derive the population,
and does not improvise an instrument.

```
STATE LINE (search the end of this file): VERDICT: PENDING
  — the anchored pattern `^VERDICT: ` matches TWICE in this file: once here at the
    end (THE STATE LINE, flip only this one) and once inside §5's report template
    (a specimen of the child's own output — never edit it).
CHECKS: V0..V19 BLOCKING, V20 pre-consented SKIP
ROUND MARKERS (required, R-M1..R-M6): WH_P1_7_OVERHEADCANOPY_V1 / WH_P1_7_SPLIT_HOOK /
  function whCanopyPartition(pos, nor, uv, splitY) / var CP_OVERHEAD /
  WH_CONFIG.player.occluderDissolve.overheadHide + .overheadOpacity /
  split reads CFG.player.cameraPull.trunkTopFrac / split called from the per-row
  build paths ONLY
```

Round scope (spec §2/§3): **ORDER A** = the build-time tree y-split
(`region-manager.js`) + the canopy population + its lifecycle; **ORDER B** = the
overhead-band machine riding the EXISTING `CP_` pull scan + the EXISTING `dsTick`
driver seam. The defect being closed (Nicko, verbatim): *"But for trees, if leaves
or branches of the tree are in the way, the character gets completely covered."*
His law for the fix (verbatim): *"We need a way so that objects that are above go
completely invisible if in the way, without having a zoomed in effect."*

Binding carryover: the **P1-6 live-handle class** (A7/A8, shipped, play-confirmed).
Every `window`-global resolve this round adds must be the direct
`window.WH_GAME && window.WH_GAME.regionManager` shape. The parked FD pair
(`player.js` 205-206) is the SOLE `WH_GAME.game` exception in the tree. §8 below
carries the class forward and extends the grep set to ANY new global touch.

---

## 0. RULES FOR THE VALIDATOR

- **Git is READ-ONLY.** `git status/log/diff/show/rev-parse/numstat/merge-base/
  name-status` only. NEVER `git add / commit / push / stash / checkout / restore /
  clean / rm`. IO is the sole git gatekeeper; Devbot and Testerbot never commit.
- **NO game launches. NO browser. NO harness. NO npm install. NO network** (spec
  §0). The only instruments: `node --check`, `grep`, `sed`, `sha256sum`,
  `git diff`, `vm` and the five pure text/math probes in §2 (embedded verbatim).
  Nicko's playtest is the acceptance bar after IO publishes.
- **Anchors are TEXT, never line numbers.** Every line number quoted below is an
  authoring-time landmark on `1cc16ab`; Devbot's edit moves them. Every pass
  condition keys on a grep needle, an extracted span digest, or a derived count.
- **Write surface for the child:** the probe copies under `/tmp/p17/` (outside the
  repo, so they cannot pollute the fence) and, if IO wants a run log,
  `scratch/p1_7/` (inside the spec §6 allowlist). Nothing else. Never edit
  `prototype/js/`. Never write inside `io/specs/` except this file's verdict line
  and amendment log.
- A FAIL **quotes** the offending line(s) from the file or the diff. A SKIP states
  the reason and is pre-consented ONLY for `V20` (spec §0/§4).
- House convention law (spec §0): IIFE + `window` globals, `var` style; no
  `import` / `const` / `let` / arrow functions / `class` added to `prototype/js`;
  zero per-frame allocation in the scan/driver branch.
- **The split is BUILD-TIME, the machine is PER-FRAME.** A split that runs in the
  frame path (any `whCanopyPartition` call inside `updateCamera` / `dsTick` /
  `tickOccluderDissolve` / `fdTick`) is a FAIL on V8 regardless of how it looks.

---

## 1. BASELINE FROZEN AT AUTHORING (measured this wake)

### 1.0 The freeze record

| fact | value |
|---|---|
| branch | `feat/world-visuals` |
| diff base (frozen) | **`1cc16ab2420de72b940bccc450905855dacda3b4`** — `docs(report): P1-6 A8 fix evidence (fix_a8_report banked)`, 2026-12-25 05:29:48 +0000 |
| code base | `d5da423` — `build: v8 stamp - P1-6 A7+A8 live-handle fixes (pull + dither first live build)`; `git merge-base --is-ancestor d5da423 HEAD` → **exit 0** |
| `1cc16ab` vs `d5da423` | docs only: `git diff --name-only d5da423..1cc16ab` = `io/specs/p1-7-overhead-canopy-spec.md` + `scratch/p1_6/fix_a8_report.md` (209 insertions, 0 deletions, no `prototype/js/*`) — so the frozen CODE surface is the P1-6 shipped base |
| `git status --porcelain` at authoring | **EMPTY** before this file was written; afterwards the only untracked path is `io/specs/p1-7-overhead-canopy-valspec.md` (this file) |
| `node --version` | `v26.12.1` |
| `prototype/js/region-manager.js` | 3256 lines, 150771 bytes, sha256 `5f4d5ac6d0a39314da9775b0968c9e1af2e5e2db631dd674011b3442f0505564` |
| `prototype/js/player.js` | 2737 lines, 124643 bytes, sha256 `be21dd0f7fe5e5e0a0bffebd912edc7b05de100dde92befa139e3188cb28b38f` |
| `prototype/js/CONFIG.js` | 5508 lines, 372548 bytes, sha256 `edb5f2caaa9e379ba5a537e3110f39f8283b265858367e2c54d80f186afef913` |
| `prototype/js/game.js` | 3760 lines, 172049 bytes, sha256 `d3eb64994e21e885fb401aa734ef93558ea0416d61e24758ed80ec681e51148c` (**identical to the P1-6 pin — untouched through A7/A8**) |
| `prototype/index.html` | 88 lines, 3938 bytes, sha256 `09530cf87cc41092bd0c4887ea7d8c8f822cf41b35281f3875437053aeceec2b`, `<script` **38**, `<script src` **38** |
| `scratch/p1_7/` | **does not exist** (created by Devbot or the validator if used; inside the allowlist) |
| round markers present at authoring | `whCanopyPartition` 0, `CP_OVERHEAD` 0, `overheadHide` 0, `overheadOpacity` 0, `WH_P1_7_OVERHEADCANOPY_V1` 0 — **the round has not started** (this is V0's "not already built" floor) |

### 1.1 Empty-diff byte pins (`game.js` + `index.html` are NOT this round's files)

Two digest forms are quoted throughout this file; use the helper and never mix them:

```bash
cd /tmp/wh-worldfeat
nsha() { printf '%s' "$(sed -n "$2p" "$1")" | sha256sum | cut -d' ' -f1; }   # NODE form (no trailing newline)
```

```
prototype/js/game.js:110
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false });
    nsha form   = b4274d32e375c5c92a25e898b4979648865c3ccf583f36b6ea19f23cd75e555c
    sed|sha256sum form = ecd6896fa38272ed85b36511d62bed41f8b0caaf3335c076ecdbee27eafd1b56

prototype/js/game.js — the frame-order owner (updateCamera call site)
    game.player.updateCamera(dt);
    nsha form   = 40ce1249bf61c7497cd8b7b9236234081ce650bc44dd785fee762977b78cf574
    sed form    = a6b634f0e85d0ecfd6b1171a091a91b233aef6e975d678ac051b3ee7aa15160b

prototype/index.html — whole file
    sha256 = 09530cf87cc41092bd0c4887ea7d8c8f822cf41b35281f3875437053aeceec2b
    <script count = 38   <script src count = 38
```

**Every digest quoted in §1.2-§1.7, §4 and §8 is the `nsha` (node) form** — the
sha256 of the exact line text with no trailing newline. `sed -n 'Np' | sha256sum`
adds the newline and yields a DIFFERENT value; if the child uses it, every
comparison fails for the wrong reason.

Both files must diff **EMPTY** against `1cc16ab` (spec §0: "game.js and
prototype/index.html diffs MUST BE EMPTY (the A4 pattern)"). Nothing in ORDER A or
ORDER B needs a `game.js` site: the split is `region-manager.js` build work, the
capture rides the existing `CP_` scan inside `player.js`, the driver rides the
existing `dsTick` call at the seam. `index.html` already loads all five modules
(the fence creates no new js file), so an added `<script src>` could only be a
duplicate — ruling **R-INDEXHTML** (§6).

### 1.2 The update-order chain, re-baselined at `1cc16ab` (8 marker lines)

Extracted by `p17-pins-probe.js` (`SECTION line`); **digests are the pin, lines are
landmarks.** Order at authoring is strictly increasing: pull → apply → floorY clamp
→ `fdTick` → `dsTick` → lerp → lookAt.

```
player.js:2531  "    var target = this.pos.clone();"                          sha256 8b83823a17cc080c2acc191c009f370e96e16262c3263b0a8db7567471e74aca
player.js:2556  "    if (CP.enabled && this.state === 'alive' &&"              sha256 dff0d28dc3accf3726a37183731cd1a43671000e194d339907d5624d29863a6f
player.js:2637  "        CP_FIN = Math.max(CFG.camMinDistance, Math.sqrt("     sha256 980698764764b8111cc162dfa6e8be1cb9f7aa016ce42bdd81a676464fa76bb6
player.js:2663  "    if (want.y < floorY) want.y = floorY;"                    sha256 888e09b7b32b69d43e7fd7c6f0a13c237ddc2da5bc79b25e5c149170ec925369
player.js:2667  "    fdTick(target, want, dt);"                                sha256 77edffb933eec43f4c3c8d18df7e69b63ccd9b60b3ad09f46c520986e69c217e
player.js:2668  "    dsTick(target, dt);"                                     sha256 6abfdb1b386bd893ea7693be656e138b1176b00fe3ade1731ae3446d752d189a
player.js:2675  "    var lerp2 = 1 - Math.exp(-CFG.camFollowLerp * dt);"        sha256 2843f5f6b120dfdae940a02ae053c4c400c9b12c9ca5b0a48467bf8771798c9b
player.js:2676  "    this.camera.position.lerp(want, lerp2);"                  sha256 379cc9127670208a844b684ad22939ef270d023a570fcdbf2feaece43859e1ee
player.js:2678  "    this.camera.lookAt(target);"                             sha256 dff8d383cfe3e28c766a6a4a8e3e2c12e973c006abb9ab6300a3b58deed2d6ec
```

### 1.3 P1-6 shipped lines, re-baselined by its A7/A8 (these MUST NOT regress)

```
player.js:250   "    var rm = window.WH_GAME && window.WH_GAME.regionManager;"  sha256 e7ba12864ee632e0227e945de99ad0a8b29a94d10467829725f4b0a83fc3521e
player.js:252   "    if (!CFG.occluderDissolve.enabled) { rm.clearOccluderDissolve(); return; }"
                                                                               sha256 d751101cee83a57663ee709b90aad06f8eb3e554688dc31bfff389b168009980
player.js:253   "    if (!CP_BLOCKER && !rm.dissolveActive) return;"           sha256 6a1eb03384f2cb339350fb21fe9a0fe92989e17080834d8884c61c5f74bc0221
player.js:254   "    rm.tickOccluderDissolve(CP_BLOCKER, target, CP_DX, CP_DY, CP_DZ, (CP_I + 1) / CP_N, dt);"
                                                                               sha256 5e254eb4ecbf30982ef13505b56cb78ea3d31796aec48fdfe90c0be5b2278ae1
player.js:2557  "        window.WH_GAME && window.WH_GAME.regionManager) {"    sha256 69d7f2a935473e2e15e670fa53694ab13edeb27eaa2092ce85b7b96c5c7b3b7d
player.js:2558  "      CP_RGM = window.WH_GAME.regionManager;"                 sha256 086f8c59ddbf73e52bc3594308a1d53d5cc0f3e3967f5575855d7b3321248b38
region-manager.js:2004 "  var DISSOLVE = CFG.player.occluderDissolve;"        sha256 617214f3c88c4441ebe68437e930f6a1306252512659c03b37d19fa88048a568
region-manager.js:2005 "  var DS_CLEAR = 0, DS_DITHER = 1, DS_ALPHA = 2, DS_HIDE = 3;"
                                                                               sha256 227bc02403897afaadae25de7587bc1d2f6d9035e8248260adf3df55affdb81b
region-manager.js:2273 "  RegionManager.prototype.clearOccluderDissolve = function () {"
                                                                               sha256 6fb11b8c9e88a6511af8b042fac2866824282dddb48f2531c712b910ab9a1e1e
region-manager.js:2277 "  RegionManager.prototype.tickOccluderDissolve = function (blocker, target, dx, dy, dz, hitT, dt) {"
                                                                               sha256 a6e79ae694baf55dbfafb5560a3abdacdb845f2d4e061de71f26652126fd9368
region-manager.js:2285 "    else if (DISSOLVE.look === 'hide') { state = DS_HIDE; coveredAlpha = 0; }"
                                                                               sha256 0c6583c44134ee9734edf817c84ed36e79bbd877b1f7c87837dd8ee663b781ca
region-manager.js:2290 "    if (hit && hit.row.name === blocker.name && hit.row.x === blocker.x && hit.row.z === blocker.z) {"
                                                                               sha256 1eae5fc60d98fcc1e286454da12518c16d622009d710ca5bbab1422b9ebdc2ab
region-manager.js:2291 "      dsWant(this, hit.owner, regionId, state);"      sha256 035c7ca37d71a8a2bb1ac6f864039aefd36ff114e243fb2262a7626c4e1a3039
region-manager.js:2315 "      var goal = owner.wanted ? coveredAlpha : clearAlpha;"  sha256 d4c4d7fda057da51975ec7e5ffdd81317685fb9a4f123964e0564d6596bdb105
region-manager.js:2318 "      var span = owner.state === DS_HIDE ? 1 : 1 - DISSOLVE.dissolveAlpha;"  sha256 262fef3cf4ae82e6ec3a9ff8e47926631b19f4320e4753733756255988b877fd
region-manager.js:2322 "      if (!owner.wanted && owner.opacity === clearAlpha) {"  sha256 389ab6dc785411560fa4c35eca812218c3f3632bebbadd7fbc77f164be92634f
region-manager.js:2060 "    return { obj: obj, material: bindings, seedPhase: seedPhase,"  sha256 f1fbfd9a54c07d058e5321fbb6068142554cf3967c9555e7f31514ff5da24a7d
region-manager.js:2096 "      b.mesh.material = state === DS_CLEAR ? b.original : b.material;"  sha256 b9575fdd1fc17e8071b1f07d512a9dc7d18d3a066c18b0f410cd41a00dc9105f
region-manager.js:2148 "      var entry = { row: row, owner: registered ? owner : null, seedPhase: seedPhase, peers: [] };"
                                                                               sha256 95622aa9e843551e7d49965f43066e001a326e4096cc52cff8637626e5bffd06
region-manager.js:2113 "    var circles = rm.propColliders(regionId).circles;" sha256 23e7b9eaee5e3abc9df979d933d050a7d48d9a501fb6a072dda76aa0fce44fc4
region-manager.js:2173 "        var reach = extent + peer.r;"                 sha256 e367abc6c1ae56883bf54650a9a6854ae0ceb17d4d48b964f74186d2bccc28f7
region-manager.js:2174 "        if (peer !== blocker && dx * dx + dz * dz <= reach * reach) candidates.push(ownedRows[n]);"
                                                                               sha256 d0dec1d3a02f56839a13ec9003426ff2be025089084548656c7318c8281f6b44
region-manager.js:2296 "      for (var i = 0; i < hit.peers.length; i++) {"   sha256 e1c18cc05a7f7451e2195311fac13d9a138ed07c4032016526ebc49f817f17fc
```

The three live-state lines that MUST be byte-identical (A5/A6 contract carried):
`region-manager.js:2004` (the `DISSOLVE` alias), `:2005` (the four state ids) and
`:2322` (the clear-on-arrival boundary). The `hide` look that ships today
(`:2285`) is what the canopy population JOINS — it is not re-invented.

### 1.4 The parked lanes (spec §0: byte-STABLE dead code)

```
player.js  "// WH_P1_4B_OCCLUDERFADE_V1." .. end of "function fdPullBlock(c)"   188 lines
           sha256 e47f6f297964cdb2f7446e72bf063370af16921a3389b7e5e4045a107fbbf1a5
           (contains the parked FD pair at 205-206 — the SOLE WH_GAME.game shape)
region-manager.js  "function whFadeHashFrag(sh)" .. end of "function whFadeApply(...)"
           159 lines  sha256 0510849239992a855caac4ecd14d146d4afca434d02b4962c93835755bce9af2
region-manager.js  "function whBuildInstanced(name, list, opts)"   51 lines
           sha256 43d36206db778cf740337a792788be9f735888f26fd3ddacec3e833eec774352
region-manager.js  "function whBuildSingle(name)"   12 lines
           sha256 1ddb8ab4930b431224ed96e371742ac4cc711b692f718da38724af272af9ce65
```

`world.occluderFade.enabled` ships **false** (probe A prints it). The FD lane is
therefore dead code this round must not revive, re-gate, or "helpfully" fix.

### 1.5 The frozen law spans (ORDER A must READ these, never re-derive them)

```
region-manager.js  TRUNK_RATIO + TRUNK_ASSETS table         5 lines  sha256 0ab2d9ce9c380d0d0cf9fe7d6444b11e67868f0a7c95c4caf1e81b88d0367296
region-manager.js  function whFadeSeed(index, name)        13 lines  sha256 bb8d394bbec1df0cbe5e661b1d5affe8f2bc681aa481eec8c2715d4e313c7e7a
region-manager.js  function vegClass(name)                  3 lines  sha256 3f444d43396c703d11ee69581fea977669bd52138acb81f0858e621a14a77af1
region-manager.js  function colliderRadius(name,width,scale) 7 lines  sha256 bb8543c792cf5d82cc8114f09717930b1e6c754c14de90e5f29853d83541e187
region-manager.js  function whOccluderH(name, mh, scale)    6 lines  sha256 c166a8da894d4510b92f4944ee8285e47cb21cfac1e3792b9f6794c2efa49031
region-manager.js  function whPropFootY(regionId, x, z)    8 lines  sha256 aedde529527284ccf4d3d513e633b7af31a11c88abb2e5bb39e26c9953ceb74b
```

These are the five lines the round's whole numeric contract hangs on: the
classifier (`spec §1: vegClass 447`), the band law (`whOccluderH 480`) and the
radius law (`colliderRadius`, `TRUNK_RATIO 0.25`). **Any change to any of these six
digests is a V5/V7/V8 FAIL** — ORDER A partitions geometry, it does not re-classify
or re-band anything.

### 1.6 The live-handle inventory (§8 class baseline, probe E)

`p17-handle-probe.js` at `1cc16ab` prints `HANDLE-OK`:

```
window touches total = 145
WH_GAME: parked-pair = 2   direct-regionManager = 3   renderer-shape = 6
         combat-consumer = 2   comment = 2   BANNED = 0
INVENTORY region-manager.js = {"WH_CONFIG":3,"WH_REGION_DEFS":1,"WH_RegionManager":2,
  "WH_GROUND":9,"WH_GAME":9,"WH_ASSETS":18,"addEventListener":1,"removeEventListener":1,
  "WH_Enemy":7,"WH_ATMO":4,"WH_SHCONTACTS":2,"WH_HAZARDS":4,"WH_BARROWGLOW":4,
  "WH_DEBUG":1,"WH_RegionManagerLogic":1,"WH_ScatterPlan":1,"WH_WallPlan":1,"WH_RegionGeom":1}
INVENTORY player.js = {"WH_CONFIG":38,"WH_GAME":12,"WH_RegionManager":4,"WH_ASSETS":3,
  "WH_CharacterAnim":1,"WH_LEVEL":15,"WH_MOVESET":1,"WH_Player":1}
```

The five baseline `WH_GAME` families, exhaustively:

| family | count | lines | status |
|---|---|---|---|
| parked FD pair (`.game` double-nesting) | 2 | `player.js` 205, 206 | **the sole exception**, byte-stable, permanently dead |
| direct `regionManager` live resolve | 3 | `player.js` 250, 2557, 2558 | the shipped A7/A8 shape — the shape this round must copy |
| `renderer` shape | 6 | `region-manager.js` 951-952, 1088-1089, 1243-1244 | pre-existing, out of this round's class |
| combat consumer (`applyBleedToEnemy`) | 2 | `player.js` 1914, 1915 | pre-existing, byte-stable, out of class |
| comments mentioning the global | 2 | `player.js` 28, 60 | prose |

Any OTHER shape (`.game`, `.player`, `.scene`, a cached handle, a `WH_GAME` read
inside a hot path that a null-guard does not precede) is the A7/A8 defect class
returning = **V4 FAIL**.

### 1.7 CONFIG pins

```
CONFIG.js:3095  "    cameraPull: { enabled: true, camRadiusM: 0.45, skinM: 0.30, samples: 6,"
                sha256 18d770d4affd6538fcbf6430e54567649a307b6ffce807bc69769baa07d1cbc6
CONFIG.js:3096  "      trunkTopFrac: 0.45, minFloor: 0.0 },"
                sha256 65883036f9c5d1d83fb79ac3244e6a133f5a2ec179931bbafb588d2bc8c64235
CONFIG.js:3097  "    occluderDissolve: {"
                sha256 aa3f2b9c8bb097a66d9bd9b598bb301caf52857dca1f1a0e0e4d41724b1b8223
CONFIG.js:3098  "      enabled: true, look: 'dither', // 'dither' | 'alpha' | 'hide'"
                sha256 49e3ed76c7b5f0c820337162cb3bf8fe063c71596fe8fb1d0adc51a8d22b20bd
CONFIG.js:3100  "      ditherSize: 64, ditherCell: 4, ditherPhaseStep: 0.61, alphaTestFloor: 0.02"
                sha256 b38d8e732bd0c9a409121e75d883a04df669aecb617942ce73060fa0920d0eb
```

Parsed block at authoring — **9 keys, in this order and with these values**
(probe A, `SECTION config`):

```
player.cameraPull = {"enabled":true,"camRadiusM":0.45,"skinM":0.3,"samples":6,
                     "trunkTopFrac":0.45,"minFloor":0}
player.occluderDissolve = {"enabled":true,"look":"dither","dissolveAlpha":0.35,
  "riseSec":0.25,"fallSec":0.25,"ditherSize":64,"ditherCell":4,
  "ditherPhaseStep":0.61,"alphaTestFloor":0.02}
world.occluderFade.enabled = false        (must stay false)
player.silhouette = {"enabled":false,"hex":2501408}
```

**The round's ONLY sanctioned CONFIG edit** (spec §3 B1): exactly two new keys
inside that block — `overheadHide: true`, `overheadOpacity: 0.0`. Nothing else.
`trunkTopFrac` is **FROZEN at 0.45** because the collider band, the pull and now
the y-split must all read the SAME key (spec §0 last bullet).

### 1.8 Authoring-time census (derived by probe A from `WH_CONFIG` + `WH_REGION_DEFS`
+ the classifier extracted verbatim from `region-manager.js`; re-measure post-build,
these are the expected values)

| region | props | noCollide | wallProps | wallSegRows | plainRows | circle-row projection | **veg (split-eligible)** | scatter trees |
|---|---|---|---|---|---|---|---|---|
| `hold_outskirts` | 133 | 0 | 0 | 0 | 133 | 133 | **95** | 14 |
| `darkwood_edge` | 76 | 3 | 0 | 0 | 73 | 73 | **37** | 10 |
| `forest_of_the_old_king` | 234 | 1 | 13 | 47 | 220 | 267 | **105** | 0 |
| `rot_den` | 35 | 0 | 10 | 80 | 25 | 105 | **0** | 0 |
| `veil_crypt` | 21 | 0 | 7 | 49 | 14 | 63 | **0** | 0 |
| `veil_galleries` | 15 | 0 | 7 | 49 | 8 | 57 | **0** | 0 |
| `lords_hold` | 111 | 0 | 87 | 1044 | 24 | 1068 | **0** | 0 |
| `fort_garrison` | 70 | 0 | 48 | 384 | 22 | 406 | **0** | 0 |
| `armory_deep` | 23 | 0 | 10 | 80 | 13 | 93 | **0** | 0 |
| `veil_spire_approach` | 25 | 0 | 10 | 90 | 15 | 105 | **0** | 0 |
| `tithe_vaults` | 25 | 0 | 10 | 100 | 15 | 115 | **0** | 0 |
| `the_remains` | 23 | 0 | 10 | 100 | 13 | 113 | **0** | 0 |
| **totals (12)** | **791** | **4** | **212** | **2023** | **575** | **2598** | **237** | **24** |

Derivation of every column is in probe A's code (§2.3): `props` = `cfg.props`
length; `noCollide` = rows skipped at `region-manager.js:518`; `wallProps`/`wallSegRows`
= `p.wall` rows (`index = i + '.' + k`); `circle-row projection` = `plainRows +
wallSegRows` and matches the P1-6 shipped projection **2598** exactly (a cross-round
invariant: neither round may change how many collider rows the world has);
**veg** = `vegClass(p.asset)` over the non-wall prop rows.

Two facts this table already decides, and they are **derived, not assumed**:

1. **`vegWallPropRows = 0` and `vegWallSegRows = 0`** → no wall prop in the world is
   vegetation-classified. And the wall plan's own asset families are non-veg too
   (`whWallA`, `whWallB`, `b3Gate`, `ironFenceSection`/`ironFenceCorner`,
   `lanternPost` → `vegClass` false), so no wall-segment row (`i.k`) and no world-wall
   row (`out.circles.push(w)`, wall-plan instances) can ever be a canopy row — by data
   AND by structure (they are shared `InstancedMesh`es, §3.2).
2. **9 of 12 regions have zero veg rows** (`rot_den`, `veil_crypt`, `veil_galleries`,
   `lords_hold`, `fort_garrison`, `armory_deep`, `veil_spire_approach`, `tithe_vaults`,
   `the_remains`). Their canopy populations must be empty at runtime. A canopy entry
   registered in any of them is a V19 FAIL (it can only come from a
   non-veg-gated registration).

Split population, derived: `237` veg prop rows **+ at most `24`** scatter trees
(`scatter.treesExtra.targetCount = {hold_outskirts: 14, darkwood_edge: 10}`, all 8
`treesExtra.assets` in the veg class: youngBirch, youngDeadTree, yewTree,
witchwoodTree, reachTreeA, reachTreeB, reachTreeC, deadTree) = **≤ 261 split rows**,
i.e. **≤ 522 pieces** at build, in 3 regions only. Scatter counts are *targets*; the
sampler may miss (`plan.stats.treeMisses`), so the report states the measured
`plan.trees` lengths and reconciles against these maxima.

### 1.9 house-style ceilings (must NOT increase; probe C, `SECTION style`)

```
                                    rm   player  CONFIG  game
"onBeforeCompile"                    4      0       0     0     (all 4 inside the parked whFade lane)
"ShaderMaterial"                     0      0       0     3     (game.js sky dome/stars)
"CanvasTexture"                      6      0       0     2
"alphaMap"                           4      0       0     0
"alphaTest"                          6      0       1     0
"NearestFilter"                      7      0       0     4
"customProgramCacheKey"              3      0       0     0     (parked lane only)
"console.log"                        4      0       0     1
"console.warn"                       1      0       1     0
"new THREE."                        50     39       0    59     (may rise: the split builds geometry)
"import "                            0      0       0     0
"const "                             0      0       0     6     (strings)
"let "                               0      0       2     0     (strings/comments)
"=>"                                 3      0       7     0     (strings)
"class "                             4      3       6     9     (strings)
index.html "<script" = 38, "<script src" = 38
```

---

## 2. THE INSTRUMENTS (pure text/math; embedded verbatim, re-runnable)

### 2.1 Install

```bash
mkdir -p /tmp/p17
# paste each §2.3-§2.7 body between the heredoc marker of the same name
cat > /tmp/p17/p17-config-probe.js   <<'PROBE_A_EOF'
… §2.3 …
PROBE_A_EOF
cat > /tmp/p17/p17-pins-probe.js     <<'PROBE_B_EOF'
… §2.4 …
PROBE_B_EOF
cat > /tmp/p17/p17-markers-probe.js  <<'PROBE_C_EOF'
… §2.5 …
PROBE_C_EOF
cat > /tmp/p17/p17-split-probe.js    <<'PROBE_D_EOF'
… §2.6 …
PROBE_D_EOF
cat > /tmp/p17/p17-handle-probe.js   <<'PROBE_E_EOF'
… §2.7 …
PROBE_E_EOF
node --check /tmp/p17/p17-config-probe.js
node --check /tmp/p17/p17-pins-probe.js
node --check /tmp/p17/p17-markers-probe.js
node --check /tmp/p17/p17-split-probe.js
node --check /tmp/p17/p17-handle-probe.js
node /tmp/p17/p17-split-probe.js --selftest      # must print SELFTEST-OK
```

All five must pass `node --check` and the split probe must print `SELFTEST-OK`
BEFORE any verdict run. The probes write NOTHING to disk.

### 2.2 What the probes prove, and what they do not

- **A** proves the CONFIG surface by *parsing* it (names, nesting, values, key
  count), derives the canopy census from the pull loop's own row source, and prints
  the split/band arithmetic identity. It never boots the game.
- **B** proves byte-stability: it extracts a named span by anchor and brace-matching
  (string/comment aware) and hashes it — a moved line is invisible, a changed byte
  is not. Same for single marker lines (found by TEXT).
- **C** counts house-style / stock-flag tokens and inventories every
  `window.<GLOBAL>` touch.
- **D** EXECUTES the split math: `--selftest` runs the reference law (instrument
  liveness, run at authoring: `SELFTEST-OK`); the tree mode extracts the REQUIRED
  hook `whCanopyPartition` from `region-manager.js` and compares its output
  **bitwise** against the reference law on a synthetic 12-vertex row.
- **E** classifies every `window.WH_GAME` touch (§8 class) and diffs the global
  inventory against §1.6.
- They do **not** prove visual behaviour, frame cost, the seam's art quality, or
  that the canopy reads well. That is Nicko's playtest (`V20` = SKIP).

### 2.3 Probe A — CONFIG parse + canopy census + the split/band identity

```js
// p17-config-probe.js — Testerbot P1-7 instrument A (pure text/math).
// Loads CONFIG.js + region-defs.js in a vm sandbox (no THREE, no DOM, no game),
// extracts the LIVE vegetation classifier + whOccluderH verbatim from
// region-manager.js, and derives the P1-7 canopy census from the pull loop's
// row source (whPropColliders) — the same array the CP scan reads.
// usage: node p17-config-probe.js [repoRoot]     default /tmp/wh-worldfeat
var fs = require('fs'), path = require('path'), vm = require('vm');
var ROOT = process.argv[2] || '/tmp/wh-worldfeat';
function read(p) { return fs.readFileSync(path.join(ROOT, p), 'utf8'); }

var ctx = { window: {}, console: { log: function () {} }, Math: Math, JSON: JSON,
  Object: Object, String: String, Array: Array, RegExp: RegExp };
vm.createContext(ctx);
vm.runInContext(read('prototype/js/CONFIG.js'), ctx, { filename: 'CONFIG.js' });
vm.runInContext(read('prototype/js/region-defs.js'), ctx, { filename: 'region-defs.js' });
var CFG = ctx.window.WH_CONFIG, DEFS = ctx.window.WH_REGION_DEFS;

/* ---- the live classifier + occluder-height law, extracted verbatim ---- */
var RM = read('prototype/js/region-manager.js');
function span(re, name) {
  var m = re.exec(RM);
  if (!m) throw new Error('EXTRACT-FAIL ' + name);
  return m[0];
}
var trunkSrc = span(/var TRUNK_RATIO = [\s\S]*?var TRUNK_ASSETS = \{[\s\S]*?\};/, 'TRUNK_ASSETS');
var vegSrc = span(/function vegClass\(name\) \{[\s\S]*?\n  \}/, 'vegClass');
var colSrc = span(/function colliderRadius\(name, width, scale\) \{[\s\S]*?\n  \}/, 'colliderRadius');
var occlSrc = span(/function whOccluderH\(name, mh, scale\) \{[\s\S]*?\n  \}/, 'whOccluderH');
var vegCtx = { window: {}, String: String, RegExp: RegExp, CFG: CFG };
vm.createContext(vegCtx);
vm.runInContext(trunkSrc + '\n' + vegSrc + '\n' + colSrc + '\n' + occlSrc +
  '\nthis.vegClass = vegClass; this.colliderRadius = colliderRadius;' +
  ' this.whOccluderH = whOccluderH;', vegCtx);
var vegClass = vegCtx.vegClass;
var colliderRadius = vegCtx.colliderRadius;
var whOccluderH = vegCtx.whOccluderH;

/* ---- census over the pull loop's row source (whPropColliders) ---- */
var FRAC = CFG.player.cameraPull.trunkTopFrac;
var out = { regions: {}, totals: { propRows: 0, wallSegRows: 0, vegRows: 0,
  vegPlainRows: 0, vegWallPropRows: 0, vegWallSegRows: 0, noCollide: 0,
  splitEligible: 0, scatterTreeTargets: 0 } };
var ids = Object.keys(DEFS.regions);
ids.forEach(function (rid) {
  var reg = DEFS.regions[rid];
  var props = (reg.cfg && reg.cfg.props) || [];
  var r = { props: props.length, noCollide: 0, wallProps: 0, wallSegRows: 0,
    plainRows: 0, propRows: 0, vegRows: 0, vegPlainRows: 0, vegWallPropRows: 0,
    vegWallSegRows: 0, nonVegRows: 0, splitEligible: 0,
    scatterTreeTargets: (CFG.scatter && CFG.scatter.treesExtra &&
      CFG.scatter.treesExtra.targetCount[rid]) || 0, vegAssets: {} };
  props.forEach(function (p) {
    if (p.noCollide) { r.noCollide++; return; }
    var isVeg = vegClass(p.asset) ? 1 : 0;
    if (p.wall) {
      r.wallProps++; r.wallSegRows += p.wall;
      if (isVeg) { r.vegWallPropRows++; r.vegWallSegRows += p.wall; }
    } else {
      r.plainRows++;
      if (isVeg) {
        r.vegPlainRows++;
        r.splitEligible++;
        r.vegAssets[p.asset] = (r.vegAssets[p.asset] || 0) + 1;
      }
    }
    r.propRows++;
    if (isVeg) r.vegRows++; else r.nonVegRows++;
  });
  out.totals.propRows += r.propRows; out.totals.wallSegRows += r.wallSegRows;
  out.totals.vegRows += r.vegRows; out.totals.noCollide += r.noCollide;
  out.totals.vegPlainRows += r.vegPlainRows;
  out.totals.vegWallPropRows += r.vegWallPropRows;
  out.totals.vegWallSegRows += r.vegWallSegRows;
  out.totals.splitEligible += r.splitEligible;
  out.totals.scatterTreeTargets += r.scatterTreeTargets;
  out.regions[rid] = r;
});

/* ---- the split / band arithmetic identity (the round's core law) ---- */
// For every CONFIG veg prop row: worldSplitY - fy == row.h == nativeHeight*scale*FRAC
// and the canopy band top == nativeHeight*scale. Synthetic meta: height 10, scale 1.7.
var SYN = { height: 10, width: 4 };
var identity = { frac: FRAC, cases: [] };
[['livingOak', 1.7], ['witchwoodTree', 0.8], ['deadShrub', 2.5], ['mossBoulder', 1.0]].forEach(function (cs) {
  var name = cs[0], scale = cs[1];
  var h = whOccluderH(name, SYN, scale);          // the frozen collider band top
  var full = SYN.height * scale;                  // full world height
  var localSplit = h / scale;                     // scale-invariant local split
  identity.cases.push({ name: name, scale: scale, veg: vegClass(name) ? 1 : 0,
    rowH: +h.toFixed(6), fullH: +full.toFixed(6),
    bandLo: +(h).toFixed(6), bandHi: +full.toFixed(6),
    localSplitY: +localSplit.toFixed(6),
    localSplitEqualsHeightTimesFrac: Math.abs(localSplit - SYN.height * FRAC) < 1e-12,
    r: +colliderRadius(name, SYN.width, scale).toFixed(6) });
});

/* ---- CONFIG surface under contract ---- */
function js(v) { return JSON.stringify(v); }
console.log('SECTION config');
console.log('player.cameraPull = ' + js(CFG.player.cameraPull));
console.log('player.occluderDissolve = ' + js(CFG.player.occluderDissolve));
console.log('occluderDissolve keys = ' + js(Object.keys(CFG.player.occluderDissolve)));
console.log('world.occluderFade.enabled = ' + js(CFG.world.occluderFade && CFG.world.occluderFade.enabled));
console.log('silhouette = ' + js(CFG.player.silhouette));
console.log('SECTION census');
console.log('regions = ' + js(Object.keys(out.regions)));
console.log('census = ' + js(out.regions));
console.log('totals = ' + js(out.totals));
console.log('SECTION identity');
console.log('trunkTopFrac = ' + FRAC);
console.log('identity = ' + js(identity));
console.log('SECTION classifier');
console.log('TRUNK_ASSETS entries = ' + js(Object.keys(vegCtx.TRUNK_ASSETS || {}).length));
['livingOak', 'witchwoodTree', 'bramble', 'graveMound', 'whWallA', 'mossBoulder',
 'cemeteryGate', 'deadShrub', 'bushA', 'yewTree'].forEach(function (n) {
  console.log('vegClass(' + n + ') = ' + vegClass(n));
});
```

Run: `node /tmp/p17/p17-config-probe.js /tmp/wh-worldfeat`

### 2.4 Probe B — anchor-delimited byte pins + marker-line digests

```js
// p17-pins-probe.js — Testerbot P1-7 instrument B (pure text).
// Anchor-delimited byte pins for the P1-7 round: extracts named spans from the
// repo files and prints sha256 per span. No THREE, no DOM, no game boot.
// usage: node p17-pins-probe.js [repoRoot]     default /tmp/wh-worldfeat
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var ROOT = process.argv[2] || '/tmp/wh-worldfeat';
function read(p) { return fs.readFileSync(path.join(ROOT, p), 'utf8'); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
function lineOf(src, idx) { return src.slice(0, idx).split('\n').length; }

// brace-balanced extraction from a start anchor (string/comment aware).
function spanFrom(src, anchorText, label) {
  var start = src.indexOf(anchorText);
  if (start < 0) throw new Error('EXTRACT-FAIL ' + label);
  var i = src.indexOf('{', start);
  if (i < 0) throw new Error('EXTRACT-FAIL-BRACE ' + label);
  var depth = 0, mode = null;
  for (; i < src.length; i++) {
    var ch = src[i], nx = src[i + 1];
    if (mode === 'line') { if (ch === '\n') mode = null; continue; }
    if (mode === 'block') { if (ch === '*' && nx === '/') { mode = null; i++; } continue; }
    if (mode === 'sq') { if (ch === '\\') { i++; continue; } if (ch === "'") mode = null; continue; }
    if (mode === 'dq') { if (ch === '\\') { i++; continue; } if (ch === '"') mode = null; continue; }
    if (ch === '/' && nx === '/') { mode = 'line'; i++; continue; }
    if (ch === '/' && nx === '*') { mode = 'block'; i++; continue; }
    if (ch === "'") { mode = 'sq'; continue; }
    if (ch === '"') { mode = 'dq'; continue; }
    if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (depth === 0) return src.slice(start, i + 1); }
  }
  throw new Error('EXTRACT-UNBALANCED ' + label);
}
// regex-delimited span (for non-brace blocks such as the TRUNK table)
function reSpan(src, re, label) {
  var m = re.exec(src);
  if (!m) throw new Error('EXTRACT-FAIL ' + label);
  return m[0];
}
// range from an anchor line through the END of a later function span
function rangeSpan(src, startAnchor, endAnchor, label) {
  var s = src.indexOf(startAnchor);
  if (s < 0) throw new Error('EXTRACT-FAIL-START ' + label);
  var tail = src.slice(s);
  var e = spanFrom(tail, endAnchor, label + ':end');
  return src.slice(s, s + (tail.length - (tail.length - (tail.indexOf(e) + e.length))));
}

var RM = read('prototype/js/region-manager.js');
var PL = read('prototype/js/player.js');
var CF = read('prototype/js/CONFIG.js');
var GJ = read('prototype/js/game.js');
var IH = read('prototype/index.html');

var rows = [];
function pin(file, label, span) {
  rows.push([file, label, span.split('\n').length, sha(span),
    sha(span.split('\n').map(function (s) { return s.replace(/\s+$/, ''); }).join('\n'))]);
}

console.log('SECTION filefacts');
['prototype/js/region-manager.js', 'prototype/js/player.js', 'prototype/js/CONFIG.js',
 'prototype/js/game.js', 'prototype/index.html'].forEach(function (f) {
  var src = f === 'prototype/js/region-manager.js' ? RM : f === 'prototype/js/player.js' ? PL
    : f === 'prototype/js/CONFIG.js' ? CF : f === 'prototype/js/game.js' ? GJ : IH;
  console.log(f + ' lines=' + (src.split('\n').length - 1) + ' bytes=' + Buffer.byteLength(src) +
    ' sha256=' + sha(src));
});
console.log('index.html <script count = ' + (IH.match(/<script/g) || []).length);
console.log('index.html <script src count = ' + (IH.match(/<script[^>]*src=/g) || []).length);

/* ---------------- region-manager.js [FROZEN] spans ---------------- */
pin('region-manager.js', 'FROZEN TRUNK table',
  reSpan(RM, /var TRUNK_RATIO = [\s\S]*?var TRUNK_ASSETS = \{[\s\S]*?\};/, 'TRUNK'));
pin('region-manager.js', 'FROZEN whFadeSeed', spanFrom(RM, 'function whFadeSeed(index, name)', 'whFadeSeed'));
pin('region-manager.js', 'FROZEN vegClass', spanFrom(RM, 'function vegClass(name)', 'vegClass'));
pin('region-manager.js', 'FROZEN colliderRadius', spanFrom(RM, 'function colliderRadius(name, width, scale)', 'colliderRadius'));
pin('region-manager.js', 'FROZEN whOccluderH', spanFrom(RM, 'function whOccluderH(name, mh, scale)', 'whOccluderH'));
pin('region-manager.js', 'FROZEN whPropFootY', spanFrom(RM, 'function whPropFootY(regionId, x, z)', 'whPropFootY'));
// the parked P1-4b lane (FIXSPEC F2 / A8: dead while world.occluderFade.enabled=false)
pin('region-manager.js', 'PARKED whFade lane',
  rangeSpan(RM, 'function whFadeHashFrag(sh)', 'function whFadeApply(region, rowIndex, dv, seedIn)', 'whFadeLane'));
pin('region-manager.js', 'PARKED whBuildInstanced',
  spanFrom(RM, 'function whBuildInstanced(name, list, opts)', 'whBuildInstanced'));
pin('region-manager.js', 'PARKED whBuildSingle',
  spanFrom(RM, 'function whBuildSingle(name)', 'whBuildSingle'));

/* ---------------- region-manager.js [LIVE] P1-6 markers ---------------- */
pin('region-manager.js', 'LIVE DISSOLVE head',
  reSpan(RM, /var DISSOLVE = CFG\.player\.occluderDissolve;[\s\S]*?var whDitherTexture = null;/, 'DSHEAD'));
pin('region-manager.js', 'LIVE dsOwner', spanFrom(RM, 'function dsOwner(obj, seedPhase)', 'dsOwner'));
pin('region-manager.js', 'LIVE dsBoundary', spanFrom(RM, 'function dsBoundary(owner, state)', 'dsBoundary'));
pin('region-manager.js', 'LIVE dsOpacity', spanFrom(RM, 'function dsOpacity(owner, value)', 'dsOpacity'));
pin('region-manager.js', 'LIVE dsRegister', spanFrom(RM, 'function dsRegister(rm, regionId, region)', 'dsRegister'));
pin('region-manager.js', 'LIVE dsStop', spanFrom(RM, 'function dsStop(rm, regionId)', 'dsStop'));
pin('region-manager.js', 'LIVE dsRegionDisposed', spanFrom(RM, 'function dsRegionDisposed(rm, regionId)', 'dsRegionDisposed'));
pin('region-manager.js', 'LIVE dsWant', spanFrom(RM, 'function dsWant(rm, owner, regionId, state)', 'dsWant'));
pin('region-manager.js', 'LIVE dsRegionBuilt', spanFrom(RM, 'function dsRegionBuilt(rm, regionId, props, scatter)', 'dsRegionBuilt'));
pin('region-manager.js', 'LIVE tickOccluderDissolve',
  spanFrom(RM, 'RegionManager.prototype.tickOccluderDissolve = function', 'tickOccluderDissolve'));
pin('region-manager.js', 'LIVE clearOccluderDissolve',
  spanFrom(RM, 'RegionManager.prototype.clearOccluderDissolve = function', 'clearOccluderDissolve'));
pin('region-manager.js', 'LIVE whPropColliders', spanFrom(RM, 'function whPropColliders(regionId, meta, plan, wall)', 'whPropColliders'));

/* ---------------- player.js [FROZEN] parked lane ---------------- */
pin('player.js', 'PARKED FD lane',
  rangeSpan(PL, '// WH_P1_4B_OCCLUDERFADE_V1.', 'function fdPullBlock(c)', 'FDLane'));
pin('player.js', 'LIVE dsTick', spanFrom(PL, 'function dsTick(target, dt)', 'dsTick'));

/* ---------------- single marker LINES (text anchors, digests) ---------------- */
function linePin(file, src, needle, label, expectCount) {
  var lines = src.split('\n'), hits = [];
  for (var i = 0; i < lines.length; i++) if (lines[i].indexOf(needle) >= 0) hits.push(i + 1);
  console.log('SECTION line ' + file + ' ' + label);
  console.log('  needle = ' + JSON.stringify(needle));
  console.log('  hits = ' + JSON.stringify(hits) + (expectCount ? '  expected=' + expectCount : ''));
  for (var h = 0; h < hits.length; h++) {
    console.log('  L' + hits[h] + ' = ' + JSON.stringify(lines[hits[h] - 1]) + '  sha256=' + sha(lines[hits[h] - 1]));
  }
  return hits;
}
linePin('player.js', PL, 'FD_RGM = (window.WH_GAME && window.WH_GAME.game) ?', 'parked FD pair (a)', 1);
linePin('player.js', PL, 'window.WH_GAME.game.regionManager : null;', 'parked FD pair (b)', 1);
linePin('player.js', PL, 'var rm = window.WH_GAME && window.WH_GAME.regionManager;', 'dsTick handle', 1);
linePin('player.js', PL, 'window.WH_GAME && window.WH_GAME.regionManager) {', 'pull guard', 1);
linePin('player.js', PL, 'CP_RGM = window.WH_GAME.regionManager;', 'CP_RGM assign', 1);
linePin('player.js', PL, 'CP_BLOCKER = null;', 'CP_BLOCKER reset', 1);
linePin('player.js', PL, 'if (CP_enabled', 'never', 0);
linePin('player.js', PL, 'if (fdPullBlock(CP_C)) {', 'pull row gate', 1);
linePin('player.js', PL, 'if (CP_D <= CP_LIM * CP_LIM) { CP_I = CP_K - 1; CP_BLOCKER = CP_C; break; }', 'first-blocked capture', 1);
linePin('player.js', PL, 'CP_CIRCLES = CP_RGM.propColliders(CP_RGM.logic.activeId).circles;', 'row source', 1);
linePin('player.js', PL, 'fdTick(target, want, dt);', 'driver slot fdTick', 1);
linePin('player.js', PL, 'dsTick(target, dt);', 'driver slot dsTick', 1);
linePin('player.js', PL, 'if (want.y < floorY) want.y = floorY;', 'floorY clamp', 1);
linePin('player.js', PL, 'var lerp2 = 1 - Math.exp(-CFG.camFollowLerp * dt);', 'lerp', 1);
linePin('player.js', PL, 'this.camera.position.lerp(want, lerp2);', 'position lerp', 1);
linePin('player.js', PL, 'var target = this.pos.clone();', 'target clone', 1);
linePin('game.js', GJ, 'var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false });', 'renderer pin', 1);
linePin('game.js', GJ, 'game.player.updateCamera(dt);', 'updateCamera call', 1);
linePin('CONFIG.js', CF, 'trunkTopFrac: 0.45, minFloor: 0.0 },', 'cameraPull row', 1);
linePin('CONFIG.js', CF, 'occluderDissolve: {', 'occluderDissolve open', 1);

/* ---------------- the update-order chain (text anchors, digests) ---------------- */
var CHAIN = [
  ['target clone', '    var target = this.pos.clone();'],
  ['pull guard', "    if (CP.enabled && this.state === 'alive' &&"],
  ['pull applied CP_FIN', '        CP_FIN = Math.max(CFG.camMinDistance, Math.sqrt('],
  ['floorY clamp', '    if (want.y < floorY) want.y = floorY;'],
  ['driver slot fdTick', '    fdTick(target, want, dt);'],
  ['driver slot dsTick', '    dsTick(target, dt);'],
  ['follow lerp', '    var lerp2 = 1 - Math.exp(-CFG.camFollowLerp * dt);'],
  ['position lerp', '    this.camera.position.lerp(want, lerp2);'],
  ['lookAt', '    this.camera.lookAt(target);']
];
console.log('SECTION chain');
var plLines = PL.split('\n'), chainOk = true, prevLine = 0;
CHAIN.forEach(function (c) {
  var hits = [];
  for (var i = 0; i < plLines.length; i++) if (plLines[i] === c[1]) hits.push(i + 1);
  if (hits.length !== 1) chainOk = false;
  if (hits.length === 1 && hits[0] < prevLine) chainOk = false;
  if (hits.length === 1) prevLine = hits[0];
  console.log('  ' + c[0] + ' | L' + JSON.stringify(hits) + ' | sha256=' + sha(c[1]));
});
console.log('  chain ordered-and-unique = ' + chainOk);

console.log('SECTION spans');
rows.forEach(function (r) {
  console.log(r[0] + ' | ' + r[1] + ' | lines=' + r[2] + ' | sha256=' + r[3] + ' | sha256-rtrim=' + r[4]);
});```

Run: `node /tmp/p17/p17-pins-probe.js /tmp/wh-worldfeat`

### 2.5 Probe C — house-style census + global inventory

```js
// p17-markers-probe.js — Testerbot P1-7 instrument C (pure text).
// (1) house-style / stock-flag census on the four JS files + index.html;
// (2) EVERY window-global touch in the two files P1-7 may edit (the P1-6
//     section-8 live-handle class, extended to any new global resolve);
// (3) the per-frame allocation grammar census (new / [ / { inside the driver
//     spans is reported, never counted as a failure by the probe itself).
// usage: node p17-markers-probe.js [repoRoot]     default /tmp/wh-worldfeat
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var ROOT = process.argv[2] || '/tmp/wh-worldfeat';
function read(p) { return fs.readFileSync(path.join(ROOT, p), 'utf8'); }
var FILES = ['prototype/js/region-manager.js', 'prototype/js/player.js',
  'prototype/js/CONFIG.js', 'prototype/js/game.js'];
var SRC = {};
FILES.forEach(function (f) { SRC[f] = read(f); });

console.log('SECTION style');
var TOKENS = ['onBeforeCompile', 'ShaderMaterial', 'CanvasTexture', 'alphaMap',
  'alphaTest', 'NearestFilter', 'customProgramCacheKey', 'import ', 'const ',
  'let ', '=>', 'class ', 'console.log', 'console.warn', 'new THREE.'];
function countAll(needle) {
  return FILES.map(function (f) {
    return (SRC[f].split(needle).length - 1);
  });
}
TOKENS.forEach(function (t) {
  console.log('  ' + JSON.stringify(t) + ' = ' + JSON.stringify(countAll(t)));
});
console.log('  order = ' + JSON.stringify(FILES));
var IH = read('prototype/index.html');
console.log('  index.html <script = ' + (IH.match(/<script/g) || []).length +
  '  <script src = ' + (IH.match(/<script[^>]*src=/g) || []).length);

/* ---- (2) the live-handle class: every window.<GLOBAL> touch ---- */
console.log('SECTION globals');
var EDITABLE = ['prototype/js/region-manager.js', 'prototype/js/player.js'];
var G = /\bwindow\.([A-Za-z_$][\w$]*)/g;
EDITABLE.forEach(function (f) {
  var lines = SRC[f].split('\n'), hits = [];
  for (var i = 0; i < lines.length; i++) {
    var m, re = new RegExp(G.source, 'g');
    while ((m = re.exec(lines[i])) !== null) {
      hits.push({ line: i + 1, name: m[1], text: lines[i] });
    }
  }
  console.log('  FILE ' + f + ' window touches = ' + hits.length);
  hits.forEach(function (h) {
    console.log('    L' + h.line + '  window.' + h.name + '  |  ' + JSON.stringify(h.text));
  });
});

/* ---- (3) the round's marker + scratch census ---- */
console.log('SECTION markers');
['WH_P1_7_OVERHEADCANOPY_V1', 'WH_P1_7_SPLIT_HOOK', 'CP_OVERHEAD', 'overheadHide',
 'overheadOpacity', 'whCanopyPartition', 'DS_HIDE', 'clearOccluderDissolve',
 'dissolveActive', 'peers', 'propColliders', 'trunkTopFrac'].forEach(function (t) {
  var per = EDITABLE.map(function (f) { return (SRC[f].split(t).length - 1); });
  var cfg = (SRC['prototype/js/CONFIG.js'].split(t).length - 1);
  console.log('  ' + t + ' = player/rm ' + JSON.stringify(per) + '  CONFIG ' + cfg);
});
/* scratch declarations in the two editable files (var X = ... at 2-space indent) */
EDITABLE.forEach(function (f) {
  var lines = SRC[f].split('\n'), out = [];
  for (var i = 0; i < lines.length; i++) {
    if (/^  var (CP_|FD_|OH_|DS_)[A-Z0-9_]* /.test(lines[i])) {
      out.push('L' + (i + 1) + ' ' + lines[i].trim());
    }
  }
  console.log('  SCRATCH ' + f + ' = ' + out.length);
  out.forEach(function (s) { console.log('    ' + s); });
});
console.log('SECTION digests');
['prototype/js/region-manager.js', 'prototype/js/player.js', 'prototype/js/CONFIG.js',
 'prototype/js/game.js'].forEach(function (f) {
  console.log('  ' + f + ' sha256=' + crypto.createHash('sha256')
    .update(SRC[f], 'utf8').digest('hex'));
});
```

Run: `node /tmp/p17/p17-markers-probe.js /tmp/wh-worldfeat`

### 2.6 Probe D — the split math, executed on a synthetic geometry row

```js
// p17-split-probe.js — Testerbot P1-7 instrument D (pure text/math).
// Executes THE SPLIT MATH on a synthetic geometry row. Two modes:
//   node p17-split-probe.js --selftest
//        runs the valspec's reference implementation of the partition law
//        (WH_P1_7_SPLIT_HOOK); must print SELFTEST-OK (instrument liveness).
//   node p17-split-probe.js [repoRoot]
//        extracts `function whCanopyPartition(pos, nor, uv, splitY)` from
//        <repoRoot>/prototype/js/region-manager.js (the REQUIRED probe hook,
//        valspec §4 R-HOOK), executes it in a vm with Float32Array + Math only,
//        and compares its output BITWISE against the reference law.
// No THREE, no DOM, no game boot, no writes.
var fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
var sha = function (s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); };

/* ---- the synthetic geometry row: a 12-vertex "tree", height 10 m ---- */
var SYN = {
  label: 'synthetic veg row, 12 vertices, height 10',
  pos: new Float32Array([   // x, y, z  per vertex
    0.00, 0.00, 0.00,  0.30, 0.40, 0.00, 0.60, 1.20, 0.00,  0.90, 2.00, 0.00,
    0.30, 3.10, 0.00,  0.10, 4.40, 0.00,  0.00, 4.50, 0.00,  0.20, 5.00, 0.00,
    0.50, 6.20, 0.00,  0.80, 7.90, 0.00,  1.10, 9.20, 0.00,  1.20, 10.00, 0.00]),
  nor: new Float32Array(36),
  uv: new Float32Array(24)
};
for (var i = 0; i < 12; i++) {
  SYN.nor[i * 3] = 0; SYN.nor[i * 3 + 1] = 1; SYN.nor[i * 3 + 2] = 0;
  SYN.uv[i * 2] = (i % 4) * 0.25; SYN.uv[i * 2 + 1] = Math.floor(i / 4) * 0.33;
}

/* ---- the reference implementation of the law (executable spec) ---- */
var REF_SRC = [
  'function whCanopyPartition(pos, nor, uv, splitY) {',
  '  var n = (pos.length / 3) | 0, i;',
  '  var ti = [], ci = [];',
  '  for (i = 0; i < n; i++) { if (pos[i * 3 + 1] <= splitY) ti.push(i); else ci.push(i); }',
  '  function piece(idx) {',
  '    var p = new Float32Array(idx.length * 3), q = new Float32Array(idx.length * 3);',
  '    var r = new Float32Array(idx.length * 2);',
  '    for (var k = 0; k < idx.length; k++) {',
  '      var s = idx[k];',
  '      p[k * 3] = pos[s * 3]; p[k * 3 + 1] = pos[s * 3 + 1]; p[k * 3 + 2] = pos[s * 3 + 2];',
  '      q[k * 3] = nor[s * 3]; q[k * 3 + 1] = nor[s * 3 + 1]; q[k * 3 + 2] = nor[s * 3 + 2];',
  '      r[k * 2] = uv[s * 2]; r[k * 2 + 1] = uv[s * 2 + 1];',
  '    }',
  '    return { pos: p, nor: q, uv: r, count: idx.length };',
  '  }',
  '  return { trunk: piece(ti), canopy: piece(ci), splitY: splitY, total: n };',
  '}'
].join('\n');

function loadHook(srcText, label) {
  var ctx = { Float32Array: Float32Array, Math: Math, Object: Object, Array: Array,
    console: { log: function () {} } };
  vm.createContext(ctx);
  vm.runInContext(srcText + '\nthis.whCanopyPartition = whCanopyPartition;', ctx,
    { filename: label });
  return ctx.whCanopyPartition;
}

/* ---- the assertions ---- */
function eq(a, b) {
  if (a.length !== b.length) return false;
  for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
function digestPiece(p) {
  return sha(String(p.count) + '|' + Array.prototype.join.call(p.pos, ',') + '|' +
    Array.prototype.join.call(p.nor, ',') + '|' + Array.prototype.join.call(p.uv, ','));
}
var failures = [];
function check(id, cond, detail) {
  console.log('  ' + id + ' = ' + (cond ? 'OK' : 'FAIL') + (detail ? '  (' + detail + ')' : ''));
  if (!cond) failures.push(id + ' ' + (detail || ''));
}

function runSuite(hook, tag) {
  var FRAC = 0.45, H = 10, splitLocalY = H * FRAC;      // = 4.5 at CONFIG trunkTopFrac
  console.log('SECTION run ' + tag);
  console.log('  frac = ' + FRAC + '  height = ' + H + '  splitLocalY = ' + splitLocalY);
  var ref = loadHook(REF_SRC, 'reference');
  var before = sha(Array.prototype.join.call(SYN.pos, ',') + '|' +
    Array.prototype.join.call(SYN.nor, ',') + '|' + Array.prototype.join.call(SYN.uv, ','));
  var got = hook(SYN.pos, SYN.nor, SYN.uv, splitLocalY);

  check('D1 trunk+canopy count == source count',
    got.trunk.count + got.canopy.count === 12,
    got.trunk.count + ' + ' + got.canopy.count + ' == 12');
  // independent predicate count
  var below = 0;
  for (var i = 0; i < 12; i++) if (SYN.pos[i * 3 + 1] <= splitLocalY) below++;
  check('D2 trunk count == the y <= splitY predicate count', got.trunk.count === below,
    below + ' vertices at/below the plane');
  // boundary
  var maxT = -Infinity, minC = Infinity;
  for (var a = 0; a < got.trunk.count; a++) maxT = Math.max(maxT, got.trunk.pos[a * 3 + 1]);
  for (var b = 0; b < got.canopy.count; b++) minC = Math.min(minC, got.canopy.pos[b * 3 + 1]);
  check('D3 max trunk y <= splitY < min canopy y',
    (got.trunk.count === 0 || maxT <= splitLocalY) &&
    (got.canopy.count === 0 || minC > splitLocalY),
    'trunk max y ' + maxT + ' / canopy min y ' + minC + ' / split ' + splitLocalY);
  // bitwise equality against the law (order + attribute alignment + values)
  check('D4 trunk piece bitwise == reference law',
    digestPiece(got.trunk) === digestPiece(ref(SYN.pos, SYN.nor, SYN.uv, splitLocalY).trunk));
  check('D5 canopy piece bitwise == reference law',
    digestPiece(got.canopy) === digestPiece(ref(SYN.pos, SYN.nor, SYN.uv, splitLocalY).canopy));
  // determinism: repeat call
  var again = hook(SYN.pos, SYN.nor, SYN.uv, splitLocalY);
  check('D6 determinism (two calls, same input, same digest)',
    digestPiece(again.trunk) === digestPiece(got.trunk) &&
    digestPiece(again.canopy) === digestPiece(got.canopy));
  // source arrays untouched (the split never mutates the row's geometry)
  var after = sha(Array.prototype.join.call(SYN.pos, ',') + '|' +
    Array.prototype.join.call(SYN.nor, ',') + '|' + Array.prototype.join.call(SYN.uv, ','));
  check('D7 source attribute arrays unmutated (digest before == after)', before === after,
    before.slice(0, 12) + '..');
  // monotonicity: raising the plane never shrinks the trunk piece
  var prev = -1, mono = true;
  [0, 2.5, 4.4, 4.5, 5.0, 7.9, 10.0, 12.0].forEach(function (s) {
    var r = hook(SYN.pos, SYN.nor, SYN.uv, s);
    if (r.trunk.count < prev) mono = false;
    prev = r.trunk.count;
  });
  check('D8 monotone in splitY (trunk never shrinks as the plane rises)', mono);
  // all-above / all-below edge cases
  var hi = hook(SYN.pos, SYN.nor, SYN.uv, -1);
  var lo = hook(SYN.pos, SYN.nor, SYN.uv, 99);
  check('D9 edge: plane below every vertex -> empty trunk', hi.trunk.count === 0 && hi.canopy.count === 12);
  check('D10 edge: plane above every vertex -> empty canopy', lo.canopy.count === 0 && lo.trunk.count === 12);
  // duplicate-y input keeps both copies (no dedupe)
  var dup = new Float32Array([0, 1, 0, 0, 1, 0, 0, 5, 0]);
  var dn = new Float32Array(9), du = new Float32Array(6);
  var dr = hook(dup, dn, du, 1);
  check('D11 duplicate y values are not deduped', dr.trunk.count === 2 && dr.canopy.count === 1);
  return failures.length === 0;
}

var mode = process.argv[2] || '/tmp/wh-worldfeat';
if (mode === '--selftest') {
  var okRef = runSuite(loadHook(REF_SRC, 'reference'), 'reference (instrument liveness)');
  console.log('SELFTEST-' + (okRef ? 'OK' : 'FAIL'));
  process.exit(okRef ? 0 : 1);
}

/* ---- post-build mode: extract the REQUIRED hook from the tree ---- */
var ROOT = mode;
var RM = fs.readFileSync(path.join(ROOT, 'prototype/js/region-manager.js'), 'utf8');
var anchor = process.argv[3] || 'function whCanopyPartition(pos, nor, uv, splitY)';
var start = RM.indexOf(anchor);
console.log('SECTION extract');
console.log('  file = prototype/js/region-manager.js');
console.log('  anchor = ' + JSON.stringify(anchor));
console.log('  anchor hits = ' + (RM.split(anchor).length - 1));
if (start < 0) {
  console.log('EXTRACT-FAIL: the REQUIRED probe hook is absent (valspec §4 R-HOOK)');
  process.exit(2);
}
// brace-match the hook body (string/comment aware)
var j = RM.indexOf('{', start), depth = 0, mode2 = null, end = -1;
for (; j < RM.length; j++) {
  var ch = RM[j], nx = RM[j + 1];
  if (mode2 === 'line') { if (ch === '\n') mode2 = null; continue; }
  if (mode2 === 'block') { if (ch === '*' && nx === '/') { mode2 = null; j++; } continue; }
  if (mode2 === 'sq') { if (ch === '\\') { j++; continue; } if (ch === "'") mode2 = null; continue; }
  if (mode2 === 'dq') { if (ch === '\\') { j++; continue; } if (ch === '"') mode2 = null; continue; }
  if (ch === '/' && nx === '/') { mode2 = 'line'; j++; continue; }
  if (ch === '/' && nx === '*') { mode2 = 'block'; j++; continue; }
  if (ch === "'") { mode2 = 'sq'; continue; }
  if (ch === '"') { mode2 = 'dq'; continue; }
  if (ch === '{') depth++;
  else if (ch === '}') { depth--; if (depth === 0) { end = j + 1; break; } }
}
if (end < 0) { console.log('EXTRACT-UNBALANCED'); process.exit(2); }
var span = RM.slice(start, end);
console.log('  hook lines = ' + span.split('\n').length + '  sha256 = ' + sha(span));
/* purity: the hook must carry no entropy source and no DOM/global touch */
var banned = ['Math.random', 'Date.now', 'performance.now', 'new Date', 'window.',
  'document.', 'this.', 'crypto'];
var dirty = banned.filter(function (t) { return span.indexOf(t) >= 0; });
console.log('SECTION purity');
console.log('  banned tokens found = ' + JSON.stringify(dirty));
var okHook = runSuite(loadHook(span, 'tree hook'), 'tree hook (extracted verbatim)');
var okPurity = dirty.length === 0;
console.log('PURITY-' + (okPurity ? 'OK' : 'FAIL'));
console.log('SPLIT-' + (okHook && okPurity ? 'OK' : 'FAIL'));
process.exit(okHook && okPurity ? 0 : 1);
```

Run (instrument liveness, authoring AND post-build):
`node /tmp/p17/p17-split-probe.js --selftest` → `SELFTEST-OK`
Run (the round's hook):
`node /tmp/p17/p17-split-probe.js /tmp/wh-worldfeat` → `PURITY-OK`, `SPLIT-OK`
(exit 2 = `EXTRACT-FAIL`, the hook is absent → V6 FAIL, ruling R-HOOK)

### 2.7 Probe E — the §8 live-handle class, extended

```js
// p17-handle-probe.js — Testerbot P1-7 instrument E (pure text).
// THE P1-6 SECTION-8 LIVE-HANDLE CLASS, extended: classifies EVERY
// window.<GLOBAL> touch in the two files P1-7 may edit and fails any resolve
// shape that is neither (a) the pinned parked FD pair, (b) a direct
// window.WH_GAME.regionManager live resolve, (c) the pre-existing
// window.WH_GAME.renderer shape, (d) a comment, or (e) a pre-existing
// non-WH_GAME global that the baseline inventory already lists.
// usage: node p17-handle-probe.js [repoRoot]
var fs = require('fs'), path = require('path');
var ROOT = process.argv[2] || '/tmp/wh-worldfeat';
var FILES = ['prototype/js/region-manager.js', 'prototype/js/player.js'];
var PARKED = ['    FD_RGM = (window.WH_GAME && window.WH_GAME.game) ?',
  '      window.WH_GAME.game.regionManager : null;'];
var DIRECT = ['window.WH_GAME && window.WH_GAME.regionManager',
  'window.WH_GAME.regionManager'];
var RENDERER = ['window.WH_GAME && window.WH_GAME.renderer',
  'window.WH_GAME.renderer.capabilities'];
/* the baseline (1cc16ab) inventory, MEASURED by this probe at authoring
   (valspec §1.6). global -> per-occurrence count. Anything outside this map is
   a NEW global touch and must be a direct window.WH_GAME.regionManager resolve. */
var BASE = {
  'region-manager.js': { WH_CONFIG: 3, WH_REGION_DEFS: 1, WH_RegionManager: 2,
    WH_GROUND: 9, WH_GAME: 9, WH_ASSETS: 18, addEventListener: 1,
    removeEventListener: 1, WH_Enemy: 7, WH_ATMO: 4, WH_SHCONTACTS: 2,
    WH_HAZARDS: 4, WH_BARROWGLOW: 4, WH_DEBUG: 1, WH_RegionManagerLogic: 1,
    WH_ScatterPlan: 1, WH_WallPlan: 1, WH_RegionGeom: 1 },
  'player.js': { WH_CONFIG: 38, WH_GAME: 12, WH_RegionManager: 4, WH_ASSETS: 3,
    WH_CharacterAnim: 1, WH_LEVEL: 15, WH_MOVESET: 1, WH_Player: 1 }
};
/* the pre-existing WH_GAME COMBAT consumers (out of the fade class, out of this
   round: pinned byte-stable texts, exactly these two lines) */
var BLEED = ['      if (this.isDaggerGuard() && window.WH_GAME && Math.random() < BL.parryChance) {',
  '        window.WH_GAME.applyBleedToEnemy(attacker, BL.tickFraction * damage, BL.durationSec);'];
var tally = {}, bad = [], total = 0, parked = 0, direct = 0, renderer = 0, comment = 0, bleed = 0;
FILES.forEach(function (f) {
  var base = path.basename(f);
  var lines = fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n');
  tally[base] = {};
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i], m, re = /\bwindow\.([A-Za-z_$][\w$]*)/g;
    var names = [];
    while ((m = re.exec(line)) !== null) { names.push(m[1]); }
    if (!names.length) continue;
    total += names.length;
    names.forEach(function (n) {
      tally[base][n] = (tally[base][n] || 0) + 1;
    });
    if (names.indexOf('WH_GAME') < 0) continue;   // non-WH_GAME globals: inventory only
    var trimmed = line.replace(/^\s+/, '');
    if (trimmed.indexOf('//') === 0) { comment++; continue; }
    var isParked = PARKED.some(function (p) { return line === p; });
    var isDirect = DIRECT.some(function (d) { return line.indexOf(d) >= 0; });
    var isRenderer = base === 'region-manager.js' &&
      RENDERER.some(function (d) { return line.indexOf(d) >= 0; });
    var isBleed = BLEED.indexOf(line) >= 0;
    if (isParked) parked++;
    else if (isDirect) direct++;
    else if (isRenderer) renderer++;
    else if (isBleed) bleed++;
    else bad.push(base + ':' + (i + 1) + '  ' + JSON.stringify(line));
  }
});
console.log('SECTION wh_game-class');
console.log('  window touches total = ' + total);
console.log('  WH_GAME: parked-pair = ' + parked + '  direct-regionManager = ' + direct +
  '  renderer-shape = ' + renderer + '  combat-consumer = ' + bleed +
  '  comment = ' + comment + '  BANNED = ' + bad.length);
Object.keys(tally).forEach(function (f) {
  console.log('  INVENTORY ' + f + ' = ' + JSON.stringify(tally[f]));
});
console.log('SECTION new-globals');
var newGlobals = [];
Object.keys(tally).forEach(function (f) {
  var b = BASE[f] || {};
  Object.keys(tally[f]).forEach(function (n) {
    if ((b[n] || 0) !== tally[f][n]) newGlobals.push(f + ' ' + n + ' baseline ' +
      (b[n] || 0) + ' -> now ' + tally[f][n]);
  });
  Object.keys(b).forEach(function (n) {
    if (!(n in tally[f])) newGlobals.push(f + ' ' + n + ' baseline ' + b[n] + ' -> GONE');
  });
});
if (!newGlobals.length) console.log('  (none)');
newGlobals.forEach(function (s) { console.log('  DELTA ' + s); });
console.log('SECTION verdict');
bad.forEach(function (s) { console.log('  BANNED-SHAPE ' + s); });
var ok = bad.length === 0;
console.log('  parked pair count = ' + parked + ' (expected exactly 2)');
console.log('  combat consumer count = ' + bleed + ' (expected exactly 2)');
if (parked !== 2) ok = false;
if (bleed !== 2) ok = false;
console.log('HANDLE-' + (ok ? 'OK' : 'FAIL'));
process.exit(ok ? 0 : 1);
```

Run: `node /tmp/p17/p17-handle-probe.js /tmp/wh-worldfeat` → `HANDLE-OK`

### 2.8 Instrument liveness record (authoring, `1cc16ab`)

```
node --check ×5                                  exit 0
p17-split-probe.js --selftest                     SELFTEST-OK   (D1..D11 all OK, 7+5=12 vertices at plane 4.5)
p17-split-probe.js /tmp/wh-worldfeat              EXTRACT-FAIL  (hook absent — correct pre-build state)
p17-config-probe.js                               SECTION config / census / identity printed
p17-pins-probe.js                                 all spans + line pins printed (digests in §1)
p17-markers-probe.js                              style + globals + markers printed
p17-handle-probe.js                               HANDLE-OK, BANNED = 0, parked pair = 2
```

The extraction path itself was proven end-to-end at authoring by pointing tree mode
at a fixture directory holding a spec-conformant hook: `SPLIT-OK`, exit 0. A probe
that cannot execute a correct implementation would make V6 vacuous; it can, and it
did.

---

## 3. THE DERIVED NUMBERS (show the derivation line; never trust a table alone)

### 3.1 The band identity — why the split plane IS the collider band top

For a veg row, `whOccluderH` returns `mh.height * scale * cameraPull.trunkTopFrac`
(`region-manager.js:480`), and `whPropColliders` stores it as `row.h`
(`:545`) with the row's seat in `row.fy` (`:546`, `whPropFootY`). The world-space top
of the frozen trunk band is therefore **`fy + h`**, and spec §2 A3 defines the canopy
band as `[trunkTop, full height]` = **`[fy + h, fy + mh.height * scale]`** at radius
`r` = `colliderRadius` = `mh.width * scale / 2 * 0.25` (`:439`, `:467-473`).

`p17-config-probe.js SECTION identity` (synthetic meta height 10, width 4, fraction
0.45) prints:

```
livingOak    scale 1.7  rowH 7.65   fullH 17   band [7.65, 17]  localSplitY 4.5  r 0.85
witchwoodTree scale 0.8 rowH 3.6    fullH  8   band [ 3.6,  8]  localSplitY 4.5  r 0.4
deadShrub    scale 2.5  rowH 11.25  fullH 25   band [11.25, 25] localSplitY 4.5  r 1.25
mossBoulder  veg 0      rowH 10     fullH 10   band [  10, 10]  localSplitY 10   r 2
```

Three laws fall out, and they are the ones V7 asserts:

- **S-1 (same key).** `row.h` and the split plane read the SAME
  `cameraPull.trunkTopFrac`. A split that hardcodes `0.45`, or that invents a second
  fraction (e.g. `0.5` for "looks better"), makes the visual split and the collider
  band disagree and is a FAIL.
- **S-2 (scale-invariance).** `localSplitY = row.h / scale = height * frac = 4.5`
  for every veg scale in the table. The split in the geometry's own units therefore
  does not depend on the row's scale — which is what makes the split a pure function
  of `(geometry, CONFIG fraction)` and probe-assertable (spec §2 A5).
- **S-3 (non-veg control).** `mossBoulder` (veg 0) has `rowH == fullH` and
  `localSplitY = height`: there is no canopy to separate. If the split is not
  veg-gated, a boulder row would be cut in half at its own top (empty canopy piece)
  and the wall/boulder population would start emitting canopy bands — V8 FAIL.

**Caveat carried to the report (ruling R-SPLIT-ORIGIN):** `localSplitY = height *
frac` assumes the row's local geometry y=0 sits at the trunk base. If the GLB's local
origin is not the ground seat, the caller must convert world → local through the
row's own transform (`(fy + h - obj.position.y) / scale`) instead of assuming it.
Either form is acceptable; the report must state which one shipped and show the
numeric tie `splitY_world == fy + row.h` for three named rows. The probe tests the
partition law given a `splitY`; the caller's conversion is checked on V7.

### 3.2 The split population is row-driven, not name-driven — and `bramble` proves it

The canopy population is defined by the **collider rows**, not by asset names:
`whPropColliders` is the only producer of `table.circles` and it appends exactly
four families (`out.circles.push` count at authoring = **4**: prop rows
`region-manager.js:548`, wall-segment rows `:528`, scatter rows `:558`, world-wall
rows `:583`). Of those, only two can be veg:

| family | veg possible? | split-eligible? | why |
|---|---|---|---|
| per-prop rows (`index: i`) | **YES — 237** | YES, single-mesh clone per prop | `WH_ASSETS.instance(p.asset)` per row, one object per CONFIG prop |
| scatter tree rows (`index: 'scatter<j>'`) | **YES — ≤24** | YES, `whBuildSingle` per row | one clone per plan tree (`region-manager.js:2865`) |
| wall-segment rows (`index: i.k`) | NO (`vegWallPropRows = 0`) | NO | wall assets are stone; instanced-by-segment |
| world-wall rows (`out.circles.push(w)`, `index: wall-…`/`forecourt-…`) | NO by data **and** NO by structure | NO | the wall plan's four asset families are all non-veg at `1cc16ab` (`whWallA`, `whWallB`, `b3Gate`, `ironFenceSection`/`ironFenceCorner`, `lanternPost` → `vegClass` false) **and** every one of those rows rides a shared `InstancedMesh` with one shared material |

**Structural rule that outranks the flag (spec §2 A1):** even if a wall-family row
ever carried `veg === 1`, it must NOT be split. Two markers exist on such rows and the
split gate must respect them: `row.wmap` is attached to every world-wall row
(`region-manager.js` wall loop, `w.wmap = { kind: … }`) and gate rows resolve to the
shared `rm.dissolveArch` owner (`dsRegister`); the objects themselves are
`InstancedMesh`es built by `whBuildInstanced`. A split reached through `wmap`, the
gate arch, or an `InstancedMesh` is a V8 FAIL even when the row's `veg` flag is 1 —
"if a veg row is instanced, it is NOT split and is NOT overhead-eligible".

**The sharpest discriminator of this round:** `bramble` **is** veg
(`vegClass('bramble') === true`, also in `TRUNK_ASSETS`) **and** it is rendered as
part of the instanced bush population (`scatter.bushes.assets = [['bramble', …]]`,
built by `whBuildInstanced`). A split keyed on the asset NAME inside the instanced
builder would split bramble `InstancedMesh`es — impossible to do per-row and
catastrophic for the instance buffer. Spec §2 A1 forbids it ("if a veg row is
instanced, it is NOT split and is NOT overhead-eligible"). The instanced veg
population carries **no collider row** (bush instances never enter `plan.trees`;
`plan.instances` rows are r 0 — the P1-4b F2 note), so a **row-driven** split can
never reach it. V8 checks the direction of the gate, not the taste of it.

Corridor exemption, derived: `whMeetsCorridor` is a pure CONFIG test
(`chokepoint.centerX 0`, `chokepoint.width 8` → half-width 4; `boundary.z -25`;
`world.colliderCorridorHalfDepth 6`). Measured at authoring: the nearest veg prop
row in the whole world is **2.76 m** outside that rectangle (`hold_outskirts`, prop
index 54, `yewTree`); a veg row would need a trunk radius > 2.76 m (≈ a 22 m trunk
diameter at `TRUNK_RATIO 0.25`) to be corridor-exempt. **Zero veg rows are corridor
rows at `1cc16ab`**, so the exempt population this round must reason about is
instanced/shared geometry and enemies/ground/dome — not the corridor.

### 3.3 The canopy is exempt from the pull BY CONSTRUCTION — and the check that keeps it so

`updateCamera`'s scan iterates exactly one array:

```
player.js:2559   CP_CIRCLES = CP_RGM.propColliders(CP_RGM.logic.activeId).circles;
```

If the canopy never enters `circles`, no pull change is needed and no pull change is
possible (spec §3 B2: "canopy is exempt from pulling by construction"). Therefore:

- `out.circles.push` must stay **4** occurrences (authoring value) — a 5th push is a
  canopy row becoming a pull row = the "zoomed in effect" Nicko forbade = **V12 FAIL**.
- `out.exempt.push` must stay **1** (`:547`).
- The first-blocked capture line and the pull-applied branch lines are digest-pinned
  (§4 V12) and must remain byte-identical: the capture stays the FIRST blocked
  sample, `CP_I`, `CP_FIN` and `want` are computed exactly as today.

### 3.4 The short-circuit hazard (the capture must not inherit the pull's early exit)

The scan's outer loop at authoring:

```
player.js:2567   for (CP_K = 1; CP_K <= CP_N && CP_I < 0; CP_K++) {
```

`&& CP_I < 0` **stops sampling the segment the moment any row blocks the pull**. A
canopy capture placed naively inside that loop is therefore incomplete: with a trunk
blocking at sample 2 and a canopy overhead at sample 5, the canopy hit is never seen
and the player is still covered — Nicko's exact defect, only partly fixed. Spec §3 B2
says the overhead test rides the scan "per sample"; the valspec reads that as **every
sample in `1..CP_N`**, not "every sample until the pull fires". Two legal wirings:

- **(i)** keep one loop, drop the `&& CP_I < 0` short-circuit and preserve
  first-blocked semantics with an inner `if (CP_I < 0)` guard around the pull capture
  (behaviourally identical: `CP_I` is still the FIRST blocked sample), or
- **(ii)** run a second pass over the same samples for the canopy bands.

Anything else is a V11 FAIL with the derivation above quoted. This is the check most
likely to catch a "looks right in the diff, dead in play" build.

### 3.5 Two state machines per split row, one ramp law

Spec §3 B3: a row whose trunk band AND canopy band both intersect the segment keeps
its trunk piece in the dither population and hides its canopy piece. That is **two
`dsOwner` records** for one CONFIG prop, each with its own material binding set
(`dsOwner` clones per mesh, `region-manager.js:2046-2060`), each stepped by the SAME
`tickOccluderDissolve` walk (`:2277`) — no second machine, no second ramp.

Ramp arithmetic with `overheadOpacity: 0.0`: the covered target is `0`, so at
`riseSec 0.25` and 60 fps the maximum per-frame opacity step is `1 / (0.25 × 60) =
0.0667` — a 15-frame vanish, and its `span` is `1` because the state is `DS_HIDE`
(`:2318`). The `dissolveAlpha 0.35` / dither stipple values are NOT reused for
canopy: spec §3 B1 makes the canopy look HIDE, and the `hide` branch already ships.

---

## 4. CHECKS

Id scheme (house): **V0** floor; **V1..V5** baseline pins, seam, P1-6 re-baseline,
live-handle class, CONFIG; **V6..V10** ORDER A (split determinism, fraction source,
scope/exempt negatives, piece ownership, lifecycle); **V11..V15** ORDER B
(capture, pull invariance, HIDE boundary, peer reuse, kill switch); **V16..V19**
negatives, style, fence, registration negatives; **V20** consented SKIP.
Every check is a standalone, re-runnable command.

Map to the spec's contract items: A1 → V6/V7/V8; A2 → V9; A3 → V3/V5/V9/V12; A4 →
V10; A5 → V6/V7; §3 B1 → V5; B2 → V11/V12; B3 → V13; B4 → V14; B5 → V15;
spec §4 A/B → V12/V13 (+V20); C → V8/V19; D → V3 (+V20); E → V11/V16.

**The round's required symbols** (contract, grep-decidable; see rulings §6):

| id | contract |
|---|---|
| R-M1 | marker comment `WH_P1_7_OVERHEADCANOPY_V1` present in `region-manager.js` (≥1) **and** `player.js` (≥1) |
| R-M2 | the split's partition law is a module-scope pure function with the EXACT header `function whCanopyPartition(pos, nor, uv, splitY)` in `region-manager.js`, marked `WH_P1_7_SPLIT_HOOK` on the preceding comment line |
| R-M3 | the per-frame canopy capture rides module-scope scratch `var CP_OVERHEAD` in `player.js` (`CP_OVERHEAD` total occurrences ≥ 3: declare + reset + set) |
| R-M4 | `overheadHide` and `overheadOpacity` exist **inside** `WH_CONFIG.player.occluderDissolve` |
| R-M5 | the split plane derives from `CFG.player.cameraPull.trunkTopFrac` at its call site (no second fraction literal) |
| R-M6 | `whCanopyPartition` is called ONLY from the per-row build paths (prop loop / scatter tree loop) — never in `whBuildInstanced`, `whBuildSingle`, `buildWorld`, the enemy loop, or any frame function |

### V0 [BLOCKING] FLOOR — baseline freeze + instrument liveness

```bash
cd /tmp/wh-worldfeat
git rev-parse --abbrev-ref HEAD                  # feat/world-visuals
git log --oneline -3                            # print the tip
git merge-base --is-ancestor 1cc16ab HEAD && echo BASELINE-ANCESTOR-OK
git merge-base --is-ancestor d5da423 HEAD && echo P16-BASE-ANCESTOR-OK
git -c core.fsmonitor=false status --porcelain   # must be EMPTY except the round's own writes
node --check prototype/js/region-manager.js
node --check prototype/js/player.js
node --check prototype/js/CONFIG.js
node --check prototype/js/game.js
node --check /tmp/p17/p17-config-probe.js && node --check /tmp/p17/p17-pins-probe.js \
  && node --check /tmp/p17/p17-markers-probe.js && node --check /tmp/p17/p17-split-probe.js \
  && node --check /tmp/p17/p17-handle-probe.js && echo INSTRUMENTS-OK
node /tmp/p17/p17-split-probe.js --selftest     # SELFTEST-OK
node /tmp/p17/p17-config-probe.js | sed -n '/SECTION config/,/SECTION census/p'
```

PASS requires: branch `feat/world-visuals`; `1cc16ab` is an ancestor of HEAD
(`git merge-base --is-ancestor` exit 0 — IO paperwork/build-stamp commits on top are
IO's, per spec §6); `node --check` exit 0 for the four touched files and all five
probes; `SELFTEST-OK`; probe A prints `SECTION config` with no exception; no
modified tracked file outside the §6 allowlist. Record for V18:
`git diff --name-status 1cc16ab`, `--stat`, `--numstat`, and the created-vs-modified
split (`??` created / `M` modified).

### V1 [BLOCKING] BASELINE BYTE-PINS — `game.js` and `index.html` diff EMPTY

```bash
cd /tmp/wh-worldfeat
nsha() { printf '%s' "$(sed -n "$2p" "$1")" | sha256sum | cut -d' ' -f1; }
nsha prototype/js/game.js 110
git diff --stat 1cc16ab -- prototype/js/game.js prototype/index.html
git diff 1cc16ab -- prototype/js/game.js prototype/index.html | wc -l    # 0
sha256sum prototype/index.html
grep -c "<script" prototype/index.html        # 38
node /tmp/p17/p17-pins-probe.js | sed -n '/SECTION line game.js/,+6p'
node /tmp/p17/p17-pins-probe.js | sed -n '/SECTION filefacts/,+6p'
```

PASS requires: `game.js:110` text exactly
`    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false });`
with node-form digest `b4274d32…`; the `updateCamera` call site digest `40ce1249…`;
`git diff 1cc16ab -- prototype/js/game.js prototype/index.html` **EMPTY** (0 lines);
`index.html` sha256 `09530cf8…` and `<script` count 38.

**Ruling R-GAMEJS / R-INDEXHTML** (§6): neither file has a site in this round. A hunk
in either is a FAIL, and an `index.html` `<script src>` hunk is a duplicate-tag FAIL
(all five modules are already loaded; the fence creates no new js file).

### V2 [BLOCKING] UPDATE ORDER + DRIVER SEAM — the canopy rides the P1-6 slot

```bash
cd /tmp/wh-worldfeat
node /tmp/p17/p17-pins-probe.js | sed -n '/SECTION chain/,/chain ordered/p'
grep -n "fdTick(target, want, dt);\|dsTick(target, dt);" prototype/js/player.js
grep -n "if (want.y < floorY) want.y = floorY;\|var lerp2 = 1 - Math.exp(-CFG.camFollowLerp \* dt);\|this.camera.position.lerp(want, lerp2);\|this.camera.lookAt(target);" prototype/js/player.js
git diff -U0 1cc16ab -- prototype/js/player.js | grep -E "^\+" | grep -nE "camera\.(position|lookAt)|camDist|camYaw|camPitch" || echo NO-NEW-CAMERA-WRITE
```

PASS requires: the eight chain digests of §1.2 unchanged; `fdTick(target, want, dt);`
and `dsTick(target, dt);` still present and still ADJACENT (the overhead driver call,
if new, sits within 2 lines of them, after the floor clamp and before `lerp2`); and
`NO-NEW-CAMERA-WRITE` — no added line writes `camera.position`, `camera.lookAt`,
`camDist`, `camYaw` or `camPitch`. The overhead machine must move NO camera value by
design (spec §4 B: "the orbit distance is determined by trunks/walls exactly as now");
a new camera write is the zoom-punch defect class and fails here even if it "only
runs when covered".

### V3 [BLOCKING] P1-6 SHIPPED-LINE RE-BASELINE (A7/A8 must not regress)

```bash
cd /tmp/wh-worldfeat
nsha() { printf '%s' "$(sed -n "$2p" "$1")" | sha256sum | cut -d' ' -f1; }
for n in 2004 2005 2273 2277 2285 2290 2291 2315 2318 2322; do echo "rm:$n $(nsha prototype/js/region-manager.js $n)"; done
for n in 250 252 253 254 2557 2558; do echo "pl:$n $(nsha prototype/js/player.js $n)"; done
git diff -U0 1cc16ab -- prototype/js/player.js | grep -E "^[-+].*(dsTick|tickOccluderDissolve|clearOccluderDissolve)"
grep -c "dissolveActive" prototype/js/player.js      # 1 at authoring
```

Expected `nsha` values at `1cc16ab` (the pins of §1.3):

```
rm:2004 617214f3c88c4441ebe68437e930f6a1306252512659c03b37d19fa88048a568
rm:2005 227bc02403897afaadae25de7587bc1d2f6d9035e8248260adf3df55affdb81b
rm:2273 6fb11b8c9e88a6511af8b042fac2866824282dddb48f2531c712b910ab9a1e1e
rm:2277 a6e79ae694baf55dbfafb5560a3abdacdb845f2d4e061de71f26652126fd9368
rm:2285 0c6583c44134ee9734edf817c84ed36e79bbd877b1f7c87837dd8ee663b781ca
rm:2290 1eae5fc60d98fcc1e286454da12518c16d622009d710ca5bbab1422b9ebdc2ab
rm:2291 035c7ca37d71a8a2bb1ac6f864039aefd36ff114e243fb2262a7626c4e1a3039
rm:2315 d4c4d7fda057da51975ec7e5ffdd81317685fb9a4f123964e0564d6596bdb105
rm:2318 262fef3cf4ae82e6ec3a9ff8e47926631b19f4320e4753733756255988b877fd
rm:2322 389ab6dc785411560fa4c35eca812218c3f3632bebbadd7fbc77f164be92634f
pl:250  e7ba12864ee632e0227e945de99ad0a8b29a94d10467829725f4b0a83fc3521e
pl:252  d751101cee83a57663ee709b90aad06f8eb3e554688dc31bfff389b168009980
pl:253  6a1eb03384f2cb339350fb21fe9a0fe92989e17080834d8884c61c5f74bc0221
pl:254  5e254eb4ecbf30982ef13505b56cb78ea3d31796aec48fdfe90c0be5b2278ae1
pl:2557 69d7f2a935473e2e15e670fa53694ab13edeb27eaa2092ce85b7b96c5c7b3b7d
pl:2558 086f8c59ddbf73e52bc3594308a1d53d5cc0f3e3967f5575855d7b3321248b38
```

PASS requires the twelve digest pins of §1.3 to match, and: the `dsTick` body lines
250-254 still present with the direct handle, the enabled-off contract
(`clearOccluderDissolve()` on `enabled === false`) still first, `dissolveActive` still
read by the driver (`grep -c` ≥ 1), and no removed line touching the four driver/handle
lines. The A7/A8 fix shipped live and play-confirmed; P1-7 extends it, never re-opens it.

### V4 [BLOCKING] §8 LIVE-HANDLE CLASS, EXTENDED (any new global touch)

```bash
cd /tmp/wh-worldfeat
node /tmp/p17/p17-handle-probe.js            # must print HANDLE-OK
grep -n "WH_GAME\.game" prototype/js/player.js prototype/js/region-manager.js
grep -n "window\.WH_GAME" prototype/js/player.js prototype/js/region-manager.js
node /tmp/p17/p17-markers-probe.js | sed -n '/SECTION globals/,/SECTION markers/p'
# the extended set: EVERY new window.<GLOBAL> name this round introduces must be
# a direct regionManager resolve; diff the inventory against §1.6
node /tmp/p17/p17-handle-probe.js | sed -n '/SECTION new-globals/,/SECTION verdict/p'
```

PASS requires: `HANDLE-OK` (exit 0); the `.game` shape appears in **exactly** the two
parked lines (`player.js` 205/206) and nowhere else; the `renderer` shape count stays
6 and the combat-consumer pair stays 2; **every** new `window.*` touch introduced by
the diff is a `window.WH_GAME && window.WH_GAME.regionManager` direct resolve (the
`new-globals` delta list must contain no new name other than `WH_GAME` count changes
explained by such resolves). A new global read with no null-guard, a cached
`regionManager` in a module `var`, or any `WH_GAME.game` outside 205-206 = FAIL.

### V5 [BLOCKING] CONFIG — `trunkTopFrac` frozen, exactly two new keys

```bash
cd /tmp/wh-worldfeat
node /tmp/p17/p17-config-probe.js | sed -n '/SECTION config/,/SECTION census/p'
git diff -U0 1cc16ab -- prototype/js/CONFIG.js
git diff -U0 1cc16ab -- prototype/js/CONFIG.js | grep -E "^-[^-]" | wc -l    # 0 (pure addition)
sed -n '3095,3102p' prototype/js/CONFIG.js
```

PASS requires:

1. `player.cameraPull` prints EXACTLY
   `{"enabled":true,"camRadiusM":0.45,"skinM":0.3,"samples":6,"trunkTopFrac":0.45,"minFloor":0}`
   — the split fraction is the frozen key, unchanged, still `0.45`.
2. `player.occluderDissolve` prints **11 keys**: the nine of §1.7 with unchanged
   values, plus `"overheadHide":true` and `"overheadOpacity":0`.
3. `world.occluderFade.enabled = false` and `silhouette` unchanged.
4. The `CONFIG.js` diff is a **pure addition** (zero `-` lines) and every added line
   lies inside the `occluderDissolve: { … },` block (hunk header lands between the
   `cameraPull` row and the `silhouette:` row).

`trunkTopFrac` is the one key that binds the collider band, the pull and the split;
editing it is a FAIL, not a tuning delta.

### V6 [BLOCKING] ORDER A — SPLIT DETERMINISM (the hook, executed)

```bash
cd /tmp/wh-worldfeat
node /tmp/p17/p17-split-probe.js --selftest          # SELFTEST-OK
node /tmp/p17/p17-split-probe.js                     # PURITY-OK + SPLIT-OK
grep -n "WH_P1_7_SPLIT_HOOK\|function whCanopyPartition" prototype/js/region-manager.js
grep -n "toNonIndexed\|geo.index\|geometry.index" prototype/js/region-manager.js
```

PASS requires: `SELFTEST-OK` (the instrument can execute a correct law), then
`SPLIT-OK` on the extracted hook — the eleven assertions D1-D11:
counts sum to the source count; trunk count equals the independent `y <= splitY`
predicate count; `max trunk y <= splitY < min canopy y`; both pieces bitwise equal to
the reference law (source order preserved, `pos`/`nor`/`uv` slots aligned vertex-for-
vertex, no dedupe, no re-ordering); determinism across two calls; source arrays
unmutated; monotone in `splitY`; the two empty-piece edge cases; duplicate-y kept.
Plus `PURITY-OK`: the hook carries no `Math.random`, `Date.now`, `performance.now`,
`new Date`, `window.`, `document.`, `this.` or `crypto` — spec §2 A5 ("a pure function
of (mesh geometry, CONFIG fraction) — no runtime state").

`EXTRACT-FAIL` (exit 2) = **FAIL**, ruling R-HOOK; the child does not hand-roll its
own extraction of some other function. If the row geometries are indexed, the report
must state how the caller normalises (`toNonIndexed` or equivalent) so the partition
sees a per-vertex stream — an index-blind "split" would break triangles at the seam.

### V7 [BLOCKING] ORDER A — THE FRACTION SOURCE and the world↔local tie

```bash
cd /tmp/wh-worldfeat
node /tmp/p17/p17-config-probe.js | sed -n '/SECTION identity/,/SECTION classifier/p'
grep -n "cameraPull.trunkTopFrac" prototype/js/region-manager.js prototype/js/CONFIG.js
git diff -U0 1cc16ab -- prototype/js/region-manager.js | grep -E "^\+" | grep -E "0\.45|[^a-zA-Z_.]0\.[0-9]+" | grep -v "0\.25" || echo NO-SECOND-FRACTION
grep -n "whOccluderH(" prototype/js/region-manager.js
```

PASS requires: (a) the split's planner/caller reads `CFG.player.cameraPull.trunkTopFrac`
— after the round, `cameraPull.trunkTopFrac` has ≥ **2** hits in
`region-manager.js` (the frozen `whOccluderH` at §1.5 plus the split caller) and the
report quotes both; (b) `NO-SECOND-FRACTION` — no added line introduces another
`0.x` fraction for the split (0.25 = `TRUNK_RATIO` is the only permitted constant and
it is pre-existing); (c) the report shows the numeric tie `splitY_world == row.fy +
row.h` for three named rows (one per veg region family: `hold_outskirts`,
`darkwood_edge`, `forest_of_the_old_king`), with the arithmetic written out; (d)
`whOccluderH(` hit count grows by exactly 0 in the split path — the split READS the
band law, it does not re-derive it (a second `height * scale * frac` expression
written by hand inside the split is the S-1 failure class even when numerically
equal, because it can drift on the next edit).

### V8 [BLOCKING] ORDER A — SPLIT SCOPE + EXEMPT-POPULATION NEGATIVES

```bash
cd /tmp/wh-worldfeat
grep -n "whCanopyPartition" prototype/js/region-manager.js     # def + call sites only
node /tmp/p17/p17-pins-probe.js | grep -E "whBuildInstanced|whBuildSingle"
grep -n "out.circles.push\|out.exempt.push" prototype/js/region-manager.js   # 4 / 1
grep -n "canopy\|Canopy\|overhead\|Overhead" prototype/js/game.js prototype/index.html prototype/js/enemy.js
```

PASS requires:

1. **Row-driven only.** `whCanopyPartition` occurs at its definition and at call
   sites inside the per-row build paths (prop loop head anchor
   `for (var i = 0; i < regionCfg.props.length; i++) {` … the rotStains anchor; and
   the scatter-tree anchor `var tObj = whBuildSingle(sTree.asset);` … the
   `dsRegionBuilt` anchor). **Zero** occurrences inside `whBuildInstanced`,
   `whBuildSingle`, `buildWorld`, the enemy loop, or any function in the frame path.
   The parked spans of §1.4 must still match their digests (that is what makes
   "zero occurrences there" a byte-level fact, not a grep hope).
2. **Veg-gated.** The split gate tests the classification (`vegClass`/`row.veg`), not
   a name list of its own: `vegClass` still occurs exactly once as a definition and
   is the only classifier (`grep -c "function vegClass" == 1`); no new regex
   `/tree|oak|…/i` appears in the diff.
3. **Exempt negatives.** `out.circles.push` = 4 and `out.exempt.push` = 1 (unchanged)
   → the canopy population adds no collider row, so instanced wall rings, the shared
   material ring, the wall plan's `wmap`/gate rows and every corridor row stay out of
   it. The gate must also explicitly refuse a row that carries `row.wmap`, resolves to
   the shared `dissolveArch` owner, or whose object is an `InstancedMesh` — the veg
   flag alone is not sufficient authority (§3.2 structural rule); the child quotes the
   guard line and states that those three families are excluded by it.
4. **`bramble` counterexample.** The report must state explicitly that
   `vegClass('bramble') === true` yet bramble is INSTANCED (`scatter.bushes.assets`)
   and therefore never split, and that bush instance rows are r 0 (no collider row,
   no overhead eligibility). This is the §3.2 discriminator; a name-driven split
   fails on it.
5. **Enemies / ground / dome.** `grep -n "canopy\|overhead" game.js index.html
   enemy.js` prints nothing: the canopy population lives in `region-manager.js` only
   and nothing in the sky/ground/enemy code learns about it.

### V9 [BLOCKING] ORDER A — PIECE OWNERSHIP: two pieces, two bindings, no bleed

```bash
cd /tmp/wh-worldfeat
grep -n "mo.material = whFadePatchMaterialSingle(mo.material.clone());" prototype/js/region-manager.js
grep -c "whFadePatchMaterialSingle(" prototype/js/region-manager.js
git diff -U0 1cc16ab -- prototype/js/region-manager.js | grep -E "^\+.*\.material\.clone\(\)" || echo NO-NEW-BARE-CLONE
grep -n "function dsOwner" -A 14 prototype/js/region-manager.js
```

PASS requires: the per-clone patch line of §1.4 stays byte-identical and every piece
material still flows through the P1-6 grammar (`whFadePatchMaterialSingle` on a
per-mesh clone, or the `dsOwner` binder which clones per mesh); `NO-NEW-BARE-CLONE` —
the split must not hand-roll its own `material.clone()` outside that grammar (a bare
clone has no `userData.whFadeMaterial`, no owner, and leaks on dispose); the report
states **two `dsOwner` records per split row** (trunk owner + canopy owner) and that
neither shares a material instance with the other piece or with the asset template
(bleed law, spec §2 A2).

### V10 [BLOCKING] ORDER A — LIFECYCLE MIRRORS (dispose path)

```bash
cd /tmp/wh-worldfeat
grep -n "dsRegionDisposed\|dsRegionBuilt" prototype/js/region-manager.js
node /tmp/p17/p17-pins-probe.js | grep -E "dsStop|dsRegionDisposed|dsRegionBuilt|dsOwner"
git diff -U0 1cc16ab -- prototype/js/region-manager.js | grep -E "^\+.*(dispose|delete )" 
grep -n "for (var j = 0; j < copies.length; j++) copies[j].dispose();" prototype/js/region-manager.js
grep -n "if (obj.geometry) obj.geometry.dispose();" prototype/js/region-manager.js
```

PASS requires: the canopy registry is deleted in the SAME dispose path as the P1-6
registry (`delete rm.<something>[regionId]` inside the `dsRegionDisposed` span — the
child quotes the line); the piece material clones are disposed by the existing
`copies[j].dispose()` loop (unchanged line, §1.3 family); the piece geometries are
disposed either by `disposeRegion`'s group traverse (`obj.geometry.dispose()`,
unchanged) or explicitly in the split path — the report must state which, and whether
the ORIGINAL whole-row geometry is disposed or handed to one of the pieces (a leak
here is a FAIL); `dsStop`'s `dissolveActive` walk (unchanged) must therefore also
clear canopy owners — the report demonstrates it: every canopy owner is created via
`dsWant`, so it lives on the same `dissolveActive` list. Stale-region guard: a canopy
owner whose `regionId` ≠ the new active id is CLEARed on the same path as today
(spec §2 A4 "the overhead population registry clears with the region").

### V11 [BLOCKING] ORDER B — `CP_OVERHEAD`: captures EVERY sample, zero-alloc, reset cadence

```bash
cd /tmp/wh-worldfeat
grep -c "CP_OVERHEAD" prototype/js/player.js                       # >= 3
grep -n "CP_OVERHEAD" prototype/js/player.js
grep -n "CP_BLOCKER = null;" -A 4 -B 2 prototype/js/player.js      # reset group
grep -n "for (CP_K = 1; CP_K <= CP_N" prototype/js/player.js       # 2 at authoring
grep -c "CP_I < 0" prototype/js/player.js                          # 1 at authoring
git diff -U0 1cc16ab -- prototype/js/player.js | grep -E "^\+" | grep -E "for \(" 
git diff -U0 1cc16ab -- prototype/js/player.js | grep -E "^\+.*CP_OVERHEAD.*CP_I < 0" && echo SHORT-CIRCUIT-FAIL || echo COVERAGE-OK
node /tmp/p17/p17-markers-probe.js | grep "SCRATCH prototype/js/player.js"
```

PASS requires:

1. **Presence + shape (R-M3).** `CP_OVERHEAD` occurs ≥ 3 times, declared module-scope
   as `var CP_OVERHEAD` in the `CP_*` block (var-style — no `let`/`const`), and every
   use is scratch (no `[]`/`{}`/`new` allocation on the capture lines).
2. **Reset cadence.** The reset (`CP_OVERHEAD = null;` or `= 0;`) sits in the
   CP-blocker reset group — no more than 4 lines from `CP_BLOCKER = null;` and before
   the `if (CP.enabled && this.state === 'alive' &&` guard — so both captures are
   per-frame fresh and can never carry a stale hit across frames.
3. **Coverage (§3.4, the key check).** `COVERAGE-OK`: no added line that touches
   `CP_OVERHEAD` also tests `CP_I < 0`; and the sampling that decides canopy hits must
   reach every sample `1..CP_N`. The evidence is the added loop line(s): either
   `for (CP_K = 1; CP_K <= CP_N …` without `&& CP_I < 0` plus an inner `if (CP_I < 0)`
   guard around the pull capture, or a second pass. `CP_I < 0` count > 1 with any of
   them gating the canopy capture = FAIL (quote both lines).
4. **Zero-alloc + zero cost when idle.** With no canopy in range the added work is one
   band comparison per circle row per sample inside a loop that already runs (spec §4
   E): the report states the added comparisons per sample (1) and confirms no new
   array, closure or object literal in the frame path.

### V12 [BLOCKING] ORDER B — PULL-RESULT INVARIANCE (the canopy never pulls)

```bash
cd /tmp/wh-worldfeat
node -e '
var crypto=require("crypto");
["      CP_CIRCLES = CP_RGM.propColliders(CP_RGM.logic.activeId).circles;",
 "      CP_N = CP.samples;",
 "      CP_I = -1;",
 "          CP_C = CP_CIRCLES[CP_J];",
 "          if (CP_Y < CP_FY - 0.25 || CP_Y > CP_FY + CP_H) continue;",
 "          CP_LIM = CP_C.r + CP_RAD + CP.skinM;",
 "          if (fdPullBlock(CP_C)) {",
 "            if (CP_D <= CP_LIM * CP_LIM) { CP_I = CP_K - 1; CP_BLOCKER = CP_C; break; }",
 "      if (CP_I >= 0) {",
 "        CP_FIN = Math.max(CFG.camMinDistance, Math.sqrt(",
 "        want.set(target.x + offset.x * CP_TT,"].forEach(function (t) {
  console.log(crypto.createHash("sha256").update(t,"utf8").digest("hex"), JSON.stringify(t));
});'
grep -c "out.circles.push" prototype/js/region-manager.js          # 4
git diff -U0 1cc16ab -- prototype/js/player.js | grep -E "^-" | grep -vE "^---"
```

Expected values at `1cc16ab`:

```
9aafb811be3c8721a9c8654356ea699d1a22f556737074791d19fc352f572777  CP_CIRCLES (the row source)
57bbd7a1323816ad59e50af54a838fafa2f67f962d1007d807c4748c700cc164  CP_N = CP.samples;
7e096b745fb1e961a3b2ce2e1ba211efd19c86a17e24a8ed9016d0579467b01b  CP_I = -1;
632c646e740103083733f50a535552e5580fa88e6d8b2dc635b2aa8f7606a98f  CP_C = CP_CIRCLES[CP_J];
e7f8936a0eb7fa90336dfd6b001f9da22381a6e26a67d1d08b5447f24becccda  the y-band test (also at 2618 in the verify pass)
2e6849d895e71dcd597e9f904bf72363b643ca3507d44a4152f0ec16e2bb7796  CP_LIM = CP_C.r + CP_RAD + CP.skinM;
ce56319c97e7a47c156d254a11f3b48238bd61254a181a1ac48fa149aa469220  if (fdPullBlock(CP_C)) {
99d3ea6b16c8f4b9d1ba532e66339a612a7d3cdb794df1e2869df942150beec8  the first-blocked capture
05f97165356929d08388dbd30365e9d7e0c5d0599162e78d68df753028b06fdf  if (CP_I >= 0) {
980698764764b8111cc162dfa6e8be1cb9f7aa016ce42bdd81a676464fa76bb6  CP_FIN = Math.max(CFG.camMinDistance, Math.sqrt(
14f1dabc5697ae840886edf129ff62c13bbc020520f6947787e9fae4fddb0758  want.set(target.x + offset.x * CP_TT,
```

PASS requires: the eleven pull lines digest-match §1.3/§4 pin table (`CP_CIRCLES` =
`9aafb811…`, `CP_N` = `57bbd7a1…`, `CP_I = -1` = `7e096b74…`, band test =
`e7f8936a…`, `CP_LIM` = `2e6849d8…`, `fdPullBlock` gate = `ce56319c…`, first-blocked
capture = `99d3ea6b…`, `if (CP_I >= 0) {` = `05f97165…`, `CP_FIN` = `98069876…`,
`want.set` = `14f1dabc…`, `CP_C = …` = `632c646e…`); the ONLY removed lines in the
whole `player.js` diff are the deliberate ones the report lists (e.g. a scan-loop
header the coverage fix rewrote) — and no removed line touches the capture, the
`fdPullBlock` gate, the verify pass or the apply branch; `out.circles.push` still 4
(no canopy row can be pulled). Spec §4 B is a code-level invariant here: the orbit
distance is decided by trunks/walls exactly as today.

### V13 [BLOCKING] ORDER B — HIDE BOUNDARY PATH (canopy hides, never dithers)

```bash
cd /tmp/wh-worldfeat
grep -n "overheadOpacity" prototype/js/region-manager.js prototype/js/player.js prototype/js/CONFIG.js
grep -c "DS_HIDE" prototype/js/region-manager.js                    # 3 at authoring, must rise
grep -n "DS_HIDE\|DS_DITHER" prototype/js/region-manager.js
node /tmp/p17/p17-pins-probe.js | grep -E "dsBoundary|dsOpacity|tickOccluderDissolve|dsWant"
```

PASS requires: the canopy state is `DS_HIDE` with the opacity target read from
`DISSOLVE.overheadOpacity` (not a literal `0`, not `dissolveAlpha`); `DS_HIDE`
occurrences rise by ≥ 1 and the new ones are inside the canopy path; the canopy path
contains **no** `DS_DITHER` (spec §3 B1: overhead rows are exempt from any dither
look — Nicko asked for invisible, not stippled); the boundary machinery is the shipped
`dsBoundary`/`dsWant`/`dsOpacity` (their spans may change but the three state ids and
the CLEAR-on-arrival line hold per V3); and a row with trunk + canopy both hit yields
two independent owners in two different states (report, V9).

### V14 [BLOCKING] ORDER B — PEER REUSE (one peer set, no per-frame peer math)

```bash
cd /tmp/wh-worldfeat
grep -c "peers" prototype/js/player.js                              # 0 — must stay 0
grep -n "peers" prototype/js/region-manager.js
grep -c "var reach = extent + peer.r;" prototype/js/region-manager.js     # 1
grep -c "candidates.push(ownedRows\[n\]);" prototype/js/region-manager.js # 1
grep -c "for (var i = 0; i < hit.peers.length; i++) {" prototype/js/region-manager.js
grep -n "ownedRows.sort" prototype/js/region-manager.js
```

PASS requires: the peer set is still computed EXACTLY ONCE, at region build
(`dsRegister`: one `ownedRows.sort`, one `reach`, one `candidates.push`) — a second
peer geometry computation (a second sort, a second reach/extent formula, a per-frame
distance sweep) is a FAIL; the canopy path consumes `hit.peers` / the entries'
`peers` arrays (spec §3 B4 "the overhead population reuses the P1-6 peer set — a
canopy cluster over the player clears in one gesture"); `player.js` still contains
ZERO occurrences of `peers` (the frame path does not build peer sets). If the peer
radius no longer covers a canopy cluster, that is a REPORT deviation (a tuning
question), not a licence to add a second computation.

### V15 [BLOCKING] ORDER B — B5 KILL SWITCH + A6 ENABLED-OFF

```bash
cd /tmp/wh-worldfeat
grep -n "overheadHide" prototype/js/region-manager.js prototype/js/player.js prototype/js/CONFIG.js
node /tmp/p17/p17-config-probe.js | grep "occluderDissolve"
sed -n '/enabled) { rm.clearOccluderDissolve/,+2p' prototype/js/player.js
grep -n "clearOccluderDissolve" prototype/js/player.js prototype/js/region-manager.js
```

PASS requires: `overheadHide` is READ in code (≥ 1 hit outside `CONFIG.js`), in a
boolean guard that makes canopy pieces never enter the HIDE state when false — spec
§3 B5 explicitly allows either "the split still happens, the pieces never fade" or
"the split is skipped entirely"; the report STATES which wiring shipped (the simpler
one is preferred and must be named); and `occluderDissolve.enabled === false` still
means everything CLEAR: the `clearOccluderDissolve()` early-out line is byte-stable
(§1.3) and the canopy owners ride the same `dissolveActive` list, so the A6 contract
covers them (report demonstrates it). A kill switch that only skips the CAPTURE while
canopy owners can still be in `DS_HIDE` when it flips = FAIL (the flip must not leave
a hidden canopy behind).

### V16 [BLOCKING] NEGATIVE — ZERO NEW STOCK-FLAG MACHINERY

```bash
cd /tmp/wh-worldfeat
node /tmp/p17/p17-markers-probe.js | sed -n '/SECTION style/,/order =/p'
grep -c "onBeforeCompile" prototype/js/region-manager.js          # 4 — must stay 4
grep -c "ShaderMaterial" prototype/js/game.js                      # 3 — must stay 3
git status --porcelain -- prototype/assets prototype/builds/v8-playable.html
git diff --name-status 1cc16ab -- prototype/assets
```

PASS requires: `onBeforeCompile` = 4/0/0/0, `ShaderMaterial` = 0/0/0/3,
`CanvasTexture` = 6/0/0/2, `alphaMap` = 4/0/0/0, `alphaTest` = 6/0/1/0,
`customProgramCacheKey` = 3/0/0/0 — the ceilings of §1.9 unchanged (spec §0 "STOCK
MATERIAL FLAGS ONLY… NOT a shader"); no new file under `prototype/assets/` (spec §0
"no new GLB/asset files" — the split is runtime geometry); no new `<script>`; and any
new `console.log` is listed as a deviation and FAILS if it sits in a per-frame span.
`new THREE.` in `region-manager.js` MAY rise (the split builds two BufferGeometries);
the report states the delta.

### V17 [BLOCKING] HOUSE STYLE + INSTRUMENTS on the diff

```bash
cd /tmp/wh-worldfeat
node /tmp/p17/p17-markers-probe.js | sed -n '/SECTION style/,/SECTION globals/p'
git diff -U0 1cc16ab -- prototype/js/region-manager.js prototype/js/player.js | grep -E "^\+" | grep -nE "^\+\s*(const |let |import )|=>|\bclass \b" || echo NO-ES6-ADDED
git diff --stat 1cc16ab
node --check prototype/js/region-manager.js && node --check prototype/js/player.js && node --check prototype/js/CONFIG.js && echo SYNTAX-OK
```

PASS requires: `NO-ES6-ADDED` (no added `const`/`let`/`import`/arrow/`class` in the two
edited modules — house style is IIFE + `var`); `SYNTAX-OK`; the style census shows no
increase in the §1.9 ceilings; and every probe still passes `node --check` (the
instruments are part of the record, not scratch).

### V18 [BLOCKING] SCOPE FENCE (spec §6) + parked lanes byte-stable

```bash
cd /tmp/wh-worldfeat
git diff --name-status 1cc16ab
git diff --numstat 1cc16ab
git status --porcelain
node /tmp/p17/p17-pins-probe.js | grep -E "PARKED|FROZEN"
node /tmp/p17/p17-pins-probe.js | sed -n '/SECTION filefacts/,+6p'
```

PASS requires: modified paths ⊆ {`prototype/js/region-manager.js`,
`prototype/js/player.js`, `prototype/js/CONFIG.js`}; untracked paths ⊆
{`scratch/p1_7/*`} (plus this file and IO's own report/build-stamp commits, which are
IO's and excluded); the four PARKED span digests of §1.4 and the six FROZEN span
digests of §1.5 unchanged; `game.js` sha256 still `d3eb6499…`; `index.html` sha256
still `09530cf8…`; `prototype/assets/` untouched. Anything else — a new module file, a
touched parked lane, a build-stamp edit by Devbot — is a FAIL (the child cites §6).

### V19 [BLOCKING] REGISTRATION NEGATIVES — the 9 empty regions + shared geometry

```bash
cd /tmp/wh-worldfeat
node /tmp/p17/p17-config-probe.js | sed -n '/SECTION census/,/SECTION identity/p'
grep -n "vegClass(" prototype/js/region-manager.js
grep -n "overhead\|canopy\|Canopy\|Overhead" prototype/js/region-manager.js | head -40
grep -n "WH_P1_7_OVERHEADCANOPY_V1" prototype/js/region-manager.js prototype/js/player.js
```

PASS requires: the split/registration predicate is veg-gated (so the nine regions with
0 veg rows — §1.8 fact 2 — can never register a canopy entry); `WH_P1_7_OVERHEADCANOPY_V1`
present in both modules (R-M1); no registration path reaches the shared/instanced
families (the wall ring, the wall-plan instances, the requisition/wall plan, enemies,
ground, mist cards, the sky dome) — the child quotes the guard and states that those
objects are not traversed by the split; and the report enumerates, per region, the
canopy rows it observed at build (or the count the code proves) against the §1.8
table, explaining every difference (`r == 0` rows, `plan.trees` shortfall, late-asset
stand-ins).

### V20 [SKIP — pre-consented by spec §0 and §4] Runtime / playtest acceptance

No game launch, no harness, no browser this gate (spec §0). Spec §4 A-E are Nicko's
playtest: canopy vanishes completely when it covers, the trunk dithers, walking clear
rebuilds the canopy, no zoom-punch, open-world delta zero, FPS unchanged. SKIP with
that reason quoted; PASS at code level is a claim about the mechanism, not the look.

---

## 5. HOW TO REPORT

Final answer, structured exactly:

```
VERDICT: PASS | FAIL        (with exact failed check ids)
```

Then one line per check, in order:

```
V<n> <short name>: PASS | FAIL | SKIP — <one-clause evidence>
```

Evidence rules:

- PASS: quote the command and the decisive output (`SPLIT-OK`, `SELFTEST-OK`,
  `HANDLE-OK`, `COVERAGE-OK`, `diff empty`, `occluderDissolve` with 11 keys,
  `CP_OVERHEAD` = 4 hits at L…, `out.circles.push` = 4, `peer` count 1/0, the three
  `splitY_world == fy + h` arithmetic lines).
- FAIL: QUOTE the offending line(s) from the file or the diff, plus the probe line.
  Never fail on a line number alone.
- SKIP: expected **only** for V20; quote the no-harness reason (spec §0).
- A "Deviations / unexpected" section AFTER the per-check lines (always, even on
  PASS): extra diff hunks, a `cameraPull` value touched, a split fraction typed
  twice, a peer radius change, a new `console.log`, a straddling-triangle policy that
  changes the seam's art, a material clone outside the P1-6 grammar, an added camera
  write, a `plan.trees` shortfall, an indexed-geometry normalisation choice, the
  R-REQ-RING identification, and anything tuned.
- A check that fails twice: STOP, hand the exact error to IO; do not iterate a third
  time without IO.

End with the five contract calls:

(a) ORDER A status table — A1 (V6/V7/V8), A2 (V9), A3 (V3/V9/V12), A4 (V10),
    A5 (V6/V7).
(b) ORDER B status table — B1 (V5), B2 (V11/V12), B3 (V13), B4 (V14), B5 (V15).
(c) Tuning caveat: the only Nicko-tunable values this round are the TWO new keys
    (`overheadHide`, `overheadOpacity`) — and `riseSec`/`fallSec`, which already
    exist and drive the canopy ramp too. `cameraPull` (including `trunkTopFrac`), the
    silhouette block, `world.occluderFade`, the classifier tables and every collider
    law are OUT of scope: a change to any of them is V5/V7/V8/V18 FAIL, not tuning.
(d) Publish readiness for IO's rebuild (`prototype/builds/v8-playable.html` is IO's
    job; V18 expects Devbot to leave `game.js`/`index.html` alone) + acceptance
    A/B/C/D/E → Nicko playtest = V20 SKIP.
(e) The live-handle sentence, verbatim from §8: any new live path that resolves the
    region manager must use `window.WH_GAME && window.WH_GAME.regionManager`; the
    parked FD pair at `player.js` 205-206 is the sole `.game` exception in the tree.

## 6. AUTHORING RULINGS (spec-vs-tree resolutions; binding on the verdict child)

- **R-HOOK (the probe hook is contract, not suggestion).** Spec §5 requires a
  "pure-text probe executing the split math on a synthetic geometry row: partition
  boundaries, piece counts, the CONFIG fraction source". Executing an arbitrary
  implementation is only possible against a fixed entry point, so this valspec PINS
  it: `function whCanopyPartition(pos, nor, uv, splitY)` in `region-manager.js`,
  returning `{ trunk: {pos, nor, uv}, canopy: {pos, nor, uv} }` of FRESH Float32Arrays
  holding the source vertices in source order (`y <= splitY` → trunk, `y > splitY` →
  canopy), attributes aligned vertex-for-vertex. Probe D executes it (§2.6) and
  compares bitwise against the reference law. If Devbot ships a different signature,
  that is an **IO fence amendment BEFORE the verdict run**, not a verdict-time
  improvisation: absent the exact header, V6 is FAIL and the child quotes this ruling.
  The hook is the law's *executable form*; the geometry rebuild around it (BufferGeometry
  construction, index handling, transform preservation) stays Devbot's freedom.
- **R-SPLIT-ORIGIN (local space).** The partition works in the row's geometry-local
  space; the world plane is `fy + row.h` (§3.1). Either `height * frac` (when the
  GLB's local y=0 is the ground seat) or `(fy + row.h − obj.position.y) / scale` is
  legal; the report must state which and show the tie for three rows. A split that
  lands at a visibly different height than the collider band is V7 FAIL.
- **R-COVERAGE (the capture must see every sample).** §3.4. `&& CP_I < 0` on the
  scan's outer loop is the pull's early exit, not a licence to truncate the canopy
  capture. Two legal wirings, both acceptable; a capture truncated by the pull's
  first block is V11 FAIL with the derivation quoted.
- **R-POPULATION (row-driven, never name-driven).** The canopy population is a subset
  of the collider rows' veg membership, not a list of tree assets. `bramble` is veg
  AND instanced — the counterexample that kills a name-driven split (§3.2). Bush
  instances never carry a collider row, so they are out by construction.
- **R-EMPTY-REGIONS (9 of 12).** The census is derived from CONFIG + the live
  classifier; the child must not "find" canopy rows in `rot_den`, `veil_crypt`,
  `veil_galleries`, `lords_hold`, `fort_garrison`, `armory_deep`,
  `veil_spire_approach`, `tithe_vaults`, `the_remains`. A runtime count there is
  either a non-veg-gated registration (V19 FAIL) or a mis-read region id.
- **R-PEER (reuse means reuse).** One peer computation (`dsRegister`), consumed by
  both populations. A second sort / reach formula / per-frame sweep is V14 FAIL. If
  the shipped peer radius visibly fails to clear a cluster, that is a REPORT deviation
  for Nicko, not a new computation.
- **R-REQ-RING (spec §2 A1's "requisition ring" — spec-vs-tree resolution).** The
  string `requisition` appears in **neither** `region-manager.js` nor `player.js` at
  `1cc16ab`; the instanced ring that actually exists is the boundary wall's own `ring`
  stream inside `whWallPlan` (`stream('ring')`, the `addSegment('ring', …)` family that
  `buildWorld` renders as one `InstancedMesh` per wall asset). The verdict child reads
  spec §2 A1's exclusion list as: **the world wall ring (`whWallPlan` segments +
  arch/fence/posts), the instanced bush/grass scatter population, enemies, ground, sky
  dome — never split**. The report must state this identification explicitly instead
  of silently dropping the item. If IO intended a different object, that is an IO
  amendment, not a verdict-time guess.
- **R-B5 (kill switch disclosure).** Spec §3 B5 accepts either wiring; the report
  names the one that shipped and shows the state after a flip (nothing left in
  `DS_HIDE`, opacity restored to the CLEAR value on the next frame).
- **R-INDEXHTML / R-GAMEJS.** Both diffs MUST be EMPTY (`index.html` already loads all
  five modules; nothing in ORDER A/B needs a `game.js` site). A hunk in either is a
  FAIL, and the child cites this ruling rather than debating the fence.
- **R-BASE.** The freeze is `1cc16ab`; `d5da423` is its code parent and must remain an
  ancestor. IO build-stamp commits on `prototype/builds/*` are IO's paperwork and are
  excluded from the scope check; they change no pin.
- **R-CENSUS-RUNTIME.** Probe A derives prop rows exactly (no asset metadata needed).
  Scatter trees and `r > 0` rows depend on runtime GLB footprints: the census prints
  *maxima* (24 scatter targets) and the report reconciles the measured values. A
  count that cannot be explained by §1.8 + R-LAW-style reasoning is a deviation, not
  silently accepted.

## 7. TRACEABILITY (spec item → check)

| spec item | check |
|---|---|
| §0 laws (stock flags, no re-authoring, no harness, zero-alloc, allowed files) | V16, V6, V0, V11, V18 |
| §0 frozen pull band / same CONFIG key | V5, V7 |
| §1 anchors (vegClass 447, whOccluderH 480, collider build, P1-6 wiring) | V3, V5 (span digests), V19 |
| §2 A1 split at build | V6, V8 |
| §2 A2 own material clone + transform preserved | V9 |
| §2 A3 trunk joins the shipped population, canopy joins the new one, band `[trunkTop, full]`, r = colliderRadius | V7, V9, V12 |
| §2 A4 lifecycle / dispose | V10 |
| §2 A5 determinism (pure function of geometry + CONFIG) | V6, V7 |
| §3 B1 CONFIG additions, HIDE look, dither-exempt | V5, V13 |
| §3 B2 CP_OVERHEAD capture, no pull influence | V11, V12 |
| §3 B3 HIDE boundary, two machines per split row | V13, V9 |
| §3 B4 peer reuse | V14 |
| §3 B5 kill switch, enabled-off CLEAR | V15 |
| §4 A/B/C/D/E | V12, V13, V8, V3, V11 (+V20 SKIP) |
| §5 author brief | this file |
| §6 fence | V18 |
| P1-6 live-handle class (A7/A8 carryover) | V4, §8 |

---

## 8. CARRIED FORWARD — the P1-6 live-handle class (A7/A8), extended to this round

LIVE-killer class check. The rule, restated: **a live path resolves the region manager
as `window.WH_GAME && window.WH_GAME.regionManager` (direct).** `WH_GAME.game` never
existed and must never reappear; the parked FD pair is the sole exception and it is
dead code. P1-7 adds new live reads (the canopy capture, the overhead driver), so the
class is re-run with the grep set extended to EVERY new global touch:

```bash
cd /tmp/wh-worldfeat
node /tmp/p17/p17-handle-probe.js                                   # HANDLE-OK
grep -n "window.WH_GAME.game" prototype/js/player.js               # 205 + 206 ONLY
grep -c "window.WH_GAME && window.WH_GAME.regionManager" prototype/js/player.js   # >= 2
grep -n "CP_RGM = window.WH_GAME.regionManager;" prototype/js/player.js            # 1
grep -n "var rm = window.WH_GAME && window.WH_GAME.regionManager;" prototype/js/player.js  # 1
grep -n "window.WH_GAME ? window.WH_GAME.player : null" prototype/js/enemy.js      # 1 (precedent)
grep -n "window.WH_GAME = game;" prototype/js/game.js                              # 1 (assignment)
grep -n "regionManager: null," prototype/js/game.js                                # 1 (property)
grep -c "window.WH_GAME" prototype/js/region-manager.js                            # 9 (renderer shape only)
```

PASS: the `.game` shape survives ONLY inside the byte-stable parked FD block
(205-206); every live path carries the direct resolve; the precedent + assignment +
property rows hold; and the `new-globals` delta from probe E contains no new global
name other than `WH_GAME` count changes attributable to direct `regionManager`
resolves. Any live-path `.game` hit, any cached handle, any new unguarded global read
= FAIL.

---

VERDICT: PENDING
(authoring complete — the POST-BUILD verdict child flips this line to
`VERDICT: PASS` or `VERDICT: FAIL`.)

## 9. CLOSING VERDICT BINDING (IO gate order 4, 2026-12-25)

Executed verbatim by Testerbot against the built tree; 20/20 blocking PASS,
V20 SKIP by pre-consent; three contract-command artefacts documented in the
verdict run write-back (nsha line-shift, V10 BRE character-class, V12 node
literal digests) - equivalent anchor methods verified the pinned statements.

```json
{
  "gate": "P1-7 overhead canopy, gate order 4, closing verdict run",
  "validator": "testerbot",
  "verdict": "PASS",
  "counts": { "checks_total": 21, "blocking": 20, "pass": 20, "fail": 0, "skip": 1, "skip_ids": ["V20"] },
  "repo": "/tmp/wh-worldfeat",
  "branch": "feat/world-visuals",
  "head": "df4ae8ff70dcc0f4ca5c07bda1dd396f3604d5e8",
  "diff_base": "df4ae8f",
  "baseline_ancestor": "1cc16ab",
  "code_base": "d5da423",
  "tree_sha256": {
    "prototype/js/region-manager.js": "2db5b4c038305fca7fdb59b177b5349ef4eebcb5effa72ccd0ad53bca5d6118f",
    "prototype/js/player.js": "249143a9c7fc0bc4f5cc7e7c306fb49f4a0c30339dccbcff5df76f01a0ff04ab",
    "prototype/js/CONFIG.js": "a9ca96c16ad66a4d639a2d2943e588370122b9d3b4c7aad15d9e22654297fd10",
    "prototype/js/game.js": "d3eb64994e21e885fb401aa734ef93558ea0416d61e24758ed80ec681e51148c",
    "prototype/index.html": "09530cf87cc41092bd0c4887ea7d8c8f822cf41b35281f3875437053aeceec2b"
  },
  "tree_bytes_lines": {
    "prototype/js/region-manager.js": { "lines": 3450, "bytes": 159579 },
    "prototype/js/player.js": { "lines": 2767, "bytes": 125842 },
    "prototype/js/CONFIG.js": { "lines": 5509, "bytes": 372596 },
    "prototype/js/game.js": { "lines": 3760, "bytes": 172049 },
    "prototype/index.html": { "lines": 88, "bytes": 3938 }
  },
  "diff_numstat": { "prototype/js/CONFIG.js": [1, 0], "prototype/js/player.js": [31, 1], "prototype/js/region-manager.js": [229, 35] },
  "probes": {
    "path": "/tmp/p17",
    "node_check": "5/5 exit 0",
    "selftest": "SELFTEST-OK",
    "split_probe": "PURITY-OK + SPLIT-OK (exit 0)",
    "handle_probe": "HANDLE-OK (BANNED=0, parked=2)",
    "hook_sha256": "173c45440be9d0614cb5795d6c0b535736680e4311520298ad2e02ef67c62f2a"
  },
  "deviations": ["D-1 contract-command artefacts", "D-2 peer sweep invoked for both populations", "D-3 all-sample scan cost when bands exist", "D-4 tie re-derived", "D-5 straddler/buffer-reuse/shared-template policy", "D-6 valspec state line left to IO"],
  "next": "IO owns commit + push of the three files, the valspec state-line flip, and the v8-playable rebuild; Nicko owns playtest acceptance."
}
```

## 10. AMENDMENT A9 (12-25, IO ruling at Nicko's live defect report: "the new
canopy occlusion method does not work" — screenshot: full leaf cover, no
stipple). Serve side ruled fresh (the /playtest-feat/ button serves the
worktree live). Defect class = the spec's A3 pinned the canopy capture at
the TRUNK cylinder; leaf blooms spread far wider, so rays 2-4 m off the
trunk line never capture. A9 fix (IO-inline, A7/A8 pattern): player.js
cpCaptureOverhead's reach becomes
`row.r * (CFG.player.occluderDissolve.overheadBandSpread || 3.0) + padding`;
CONFIG.js gains that single key (default 3.0). region-manager.js untouched.

```bash
cd /tmp/wh-worldfeat
git rev-parse --short HEAD                                                  # A9 fix commit tip
grep -c "overheadBandSpread" prototype/js/player.js                          # 1 (the reach line only)
grep -c "overheadBandSpread" prototype/js/CONFIG.js                          # 1 (the key, default 3.0)
grep -n "overheadBandSpread: 3.0" prototype/js/CONFIG.js                     # 1
grep -n "reach = row.r \* (CFG.occluderDissolve.overheadBandSpread || 3.0) + padding;" prototype/js/player.js  # 1 (the A9 line)
grep -n "var dx = x - row.x, dz = z - row.z, reach = row.r + padding;" prototype/js/player.js  # 0 (the old reach GONE)
grep -c "window.WH_GAME.game" prototype/js/player.js                         # 2 (the parked pair only - §8 class)
grep -n "var CFG = window.WH_CONFIG.player;" prototype/js/player.js          # 1 (the READER-BASIS law: inside player.js, CFG = the player block, so CFG.occluderDissolve resolves CONFIG.js's player.occluderDissolve - the A9 reader path and lines 269/2585 all ride this alias; any NEW config read must resolve against this alias map)
grep -n "CFG.player.occluderDissolve" prototype/js/player.js                 # 0 (banned: double-nesting the alias)
git diff --numstat HEAD~1 -- prototype/js/region-manager.js prototype/js/game.js prototype/index.html  # 0 0 / 0 0 / 0 0
node --check prototype/js/player.js                                          # exit 0
node --check prototype/js/CONFIG.js                                          # exit 0
```

PASS (A9): reach line present (1), old reach gone (0), CONFIG key once at
3.0 under the player.occluderDissolve block, the CFG alias law pinned (no
CFG.player.* double-nesting in player.js), parked pair the only
double-nesting, region-manager/game/index.html zero-delta vs the A9
parent, node --check clean on both touched files. Any live-path/global
diff outside the two authorized lines = FAIL.

NOTE (12-25, A9 amendment erratum + the bounded-verdict correction): the
reach line's first IO draft wrote `CFG.player.occluderDissolve` - a
double-nesting of the ALIAS (CFG already IS the player block). The verdict
proved that shape THROWS TypeError (undefined property access - the
`|| 3.0` fallback never gets evaluated); the ban is the hard kind. The
window-global §8 class extends to NESTED ALIAS paths: any
`CFG.<child>.<key>` reader must resolve against the module's own alias map
(player.js: CFG = WH_CONFIG.player). The wrong-shape-vs-right-shape
discipline now applies to config paths exactly as to window globals.
(The prose block above once showed the banned shape illustratively; the
grep set above is the only detector - its ban line governs.)

PARKED CANDIDATE (A10, not authorized by this round): the canopy PEER
sweep (region-manager.js 2409/2461) still selects peers at trunk radii -
same defect class one layer down, bounded out of A9 by the rm-untouchable
fence. If Nicko's retest shows canopy clusters fading only partially (the
nearest tree clears, its neighbors lag), A10 widens the peer reach for
overhead populations. Parked until playtest evidence.

---

## 11. AMENDMENT A10 (12-25, IO ruling at Nicko's second live report — "Still not working with the canopy" — WHOLE-TREE FADE) — VERDICT: PENDING

Authority: `io/specs/p1-7-overhead-canopy-spec.md` §0's **P1-7-A10** bullet, read in
full this authoring wake (Nicko's choices, recorded there: the **alpha look**
(smooth crossfade, no stipple) for trees, holding at a **~35% ghost** while
covering). Parent: worktree `/tmp/wh-worldfeat`, branch `feat/world-visuals`,
tip **`5111ecd`** (a docs-only erratum over the A9-published code base). The A10
**diff parent and code base are `6059a98`** — verified identical: the only
worktree change at authoring is `M io/specs/p1-7-overhead-canopy-spec.md` (IO's
in-progress amendment text), and `git diff --numstat 6059a98 -- prototype/js/...`
is empty for all five tree files.

A10 amends the pair's code contract in exactly one direction: the overhead band
stops **guessing** a canopy radius and **measures** it, and the fade stops being
per-piece and becomes per-**ROW**. Sections 0-10 remain binding wherever A10 does
not speak; the supersessions are enumerated in §11.0.1 and nowhere else.

### 11.0.1 THE SUPERSESSIONS (exact — nothing else is superseded)

| A9/P1-7 text | superseded by | what changes |
|---|---|---|
| §10's reach line `reach = row.r * (CFG.occluderDissolve.overheadBandSpread \|\| 3.0) + padding;` | **W5** | `band.r` is preferred; the spread key becomes the FALLBACK arm only |
| **V13** "the canopy hides, never dithers" (the `DS_HIDE` routing) | **W6 / W7** | the canopy takes the **ROW LOOK**: veg rows → `DS_ALPHA` at `dissolveAlpha` 0.35 |
| **V14**'s peer radius (`row.r`) | **W9** | overhead peers reach at `band.r` — §10's PARKED CANDIDATE **closes here** |
| **V5** "exactly two new keys" | **W2** | a THIRD key, `treeLook` (default `'alpha'`); the `occluderDissolve` key-count pin moves **12 → 13** |

Everything else stands unchanged: the split (V6-V10), `CP_OVERHEAD` capture +
reset cadence (V11), pull-result invariance (V12 — the canopy still never pulls),
the B5 kill switch (V15), zero new stock-flag machinery (V16), house style (V17),
the fence (V18), registration negatives (V19), and **V20 = pre-consented SKIP**
(Nicko's playtest is the acceptance bar).

### 11.1 AUTHORIZATION SCOPE

AUTHORIZED — the ONLY three code files this amendment may touch:

| file | what A10 puts there |
|---|---|
| `prototype/js/region-manager.js` | the measurement (`whCanopyExtent` + the split-path call), the band's `r`, the row look (`dsRowLook`), the one-fade router (`dsWantRow`), the peer reach (`band.r`) |
| `prototype/js/player.js` | the capture reach arm ONLY (one expression, the A9 line's successor) |
| `prototype/js/CONFIG.js` | the single key `player.occluderDissolve.treeLook` (default `'alpha'`) |

Plus, outside the code fence: `scratch/p1_7/*` (Devbot's report) and this file's
A10 state line + run record. **NOTHING ELSE.**

OUT OF SCOPE — each item below is a **FAIL**, not a deviation to be disclosed:

- `prototype/js/game.js` and `prototype/index.html`: diffs **MUST BE EMPTY** (W13).
- Any fourth `prototype/` file, any new GLB/asset, anything under
  `prototype/builds/` (the publish build is IO's job, not Devbot's).
- `io/specs/*`: Devbot never writes it; the verdict child writes only §11's state
  line / run record.
- The split hook, the piece geometry, the material clones, the dispose path, the
  A4 dither/alpha machinery: **byte-stable** (H16 pins five spans).
- The parked lanes (the FD pair in `player.js`, the whfade/whBuildSingle blocks),
  `world.occluderFade` (stays FALSE), the classifier tables, and every
  `cameraPull` value (`trunkTopFrac`, `camRadiusM`, `skinM`): untouched.

### 11.2 THE A10 MARKER SET + RULINGS (R-A10, binding on the verdict child)

| token | file | hits | why it is pinned |
|---|---|---|---|
| `WH_P1_7_A10_WHOLETREEFADE_V1` | rm | 1 | the round marker |
| `function whCanopyExtent(pos, splitY)` | rm | 1 | **R-HOOK-A10a** — the measurement, extractable and EXECUTABLE (probe F) |
| `function dsRowLook(entry` | rm | 1 | the row look lives in ONE place |
| `function dsWantRow(rm, entry, regionId` | rm | 1 | the one-fade router |
| `dsWantRow(` | rm | 4 | def + exactly 3 call sites (trunk hit, overhead hit, peer) |
| `canopyR` | rm | 2 | one write (split path), one read (the band literal) |
| `r: pieces.canopyR` | rm | 1 | the overhead band's measured radius |
| `DISSOLVE.treeLook` | rm | 1 | the veg arm, read through the block alias |
| `treeLook` | `CONFIG.js` | 1 | default `'alpha'` |
| `treeLook` | `player.js` | **0** | the capture never reads a look |

- **R-A10-R1 (naming is instrument contract — the R-HOOK precedent, §6).** The
  three function heads and the `canopyR` field are pinned **exactly** because the
  probes execute or inspect them. A different name is an **IO fence amendment
  BEFORE the verdict run**, never a verdict-time improvisation: at verdict time it
  is a FAIL with this ruling quoted. The BODY of each function is Devbot's freedom.
- **R-A10-R2 (the measurement site).** The extent is computed **once**, in the
  split path (`splitCanopy`, the `parts.fullH` precedent), over the FULL source
  position array with the SAME `splitY` the partition used — so a vertex at
  `y == splitY` (TRUNK by the partition law) can never contribute — multiplied by
  the mesh's horizontal world scale (`Math.sqrt(matrix[0]^2 + matrix[10]^2)`; the
  matrix is the upright-checked world matrix already in scope) and **clamped to at
  least `row.r`**, so a canopy narrower than the trunk circle can never shrink the
  capture below A9's guarantee. It is stored as `parts.canopyR`; the split path's
  return contract grows that one field and nothing else.
- **R-A10-R3 (the band's r).** The overhead band literal carries `r: pieces.canopyR`;
  `player.js` reads `band.r`. A band **without** `r` (any future path) falls back to
  the A9 spread arm — that fallback is the ONLY reason the spread key survives, and
  `r === 0` is falsy, so it too routes to the fallback (probe R4).
- **R-A10-R4 (ONE fade = ONE owner call site).** `dsWantRow` resolves the row look
  **once** and wants `entry.owner` plus — when the row is split — `entry.overhead.owner`
  with that SAME state. No caller may want a row's owner directly (`dsWant` on
  `hit.owner` / `band.owner` is a FAIL): that is what makes "one fade" grep-provable.
  The **peer path is a fade trigger for the same row**, so it routes through the
  router too — otherwise a peer's canopy crossfades while its trunk stays solid
  (visible tearing), contradicting "ONE fade".
- **R-A10-R5 (the look).** Veg rows (`entry.row.veg === 1`) use `DISSOLVE.treeLook`;
  `'alpha'` → `DS_ALPHA` = the **A4 contract** (transparent flip + alphaTest floor +
  the opacity tween to `DISSOLVE.dissolveAlpha` = **0.35** = Nicko's ~35% ghost).
  Solid rows keep `DISSOLVE.look` (`'dither'` today). The `'hide'` arm stays in the
  resolver, **dormant**.
- **R-A10-R6 (DS_HIDE is dormant, NOT deleted).** After A10, `DS_HIDE` appears
  exactly **3×** in `region-manager.js`: (1) the constant line
  `var DS_CLEAR = 0, DS_DITHER = 1, DS_ALPHA = 2, DS_HIDE = 3;`, (2) the resolver's
  `'hide'` arm, (3) the ramp span `owner.state === DS_HIDE ? 1 : 1 - DISSOLVE.dissolveAlpha`.
  **Zero** occurrences inside the tick's per-hit routing block (the drain).
- **R-A10-R7 (the config reader basis — the A9 alias law, MIRRORED).** `region-manager.js`
  line 9 is `var CFG = window.WH_CONFIG;` — the **ROOT**. So `CFG.occluderDissolve.*`
  in `region-manager.js` is the same wrong-shape read that THREW in A9's erratum:
  the legal paths there are the block alias `DISSOLVE` (line 2004,
  `var DISSOLVE = CFG.player.occluderDissolve;`) or `CFG.player.occluderDissolve.*`.
  In `player.js` the A9 ban stands unchanged (`CFG` IS the player block).
- **R-A10-R8 (zero new stock-flag machinery).** The alpha look is `dsBoundary`'s
  EXISTING flip. `dsBoundary` / `dsOpacity` are byte-stable (H16.BOUNDARY /
  H16.OPACITY); `onBeforeCompile` in `region-manager.js` stays at **4**.
- **R-A10-R9 (build-time only).** The measurement runs at region build/registration,
  never in a frame path (H14). No per-frame allocation is added (S-A10-9).
- **R-A10-R10 (report duties — disclose, do not fix silently).** (i) the
  measurement's frame/origin assumption (the local XZ origin is the row axis — name
  any row whose GLB disagrees); (ii) every veg row whose split was REFUSED and
  therefore still has no band (it still cannot fade); (iii) any row where the
  `row.r` clamp, not the measurement, set `canopyR`; (iv) that the peer gesture
  widens with `band.r` (neighbours now fade in leaf-bloom clusters, not trunk discs).

### 11.3 S-A10 — THE SHELL CHECK SET (verbatim; run from the repo root)

S-A10-0 establishes the cwd (`cd /tmp/wh-worldfeat`); every block below runs in
that same shell, from that same directory. The `# expected` value on each line is
the pass condition — a different number is a FAIL of that block's W id.

```bash
cd /tmp/wh-worldfeat
# ---- S-A10-0  FLOOR: branch, the A10 parent, the parent blobs ----------------
git branch --show-current                                            # feat/world-visuals
git merge-base --is-ancestor 6059a98 HEAD && echo PARENT-OK          # PARENT-OK
git show 6059a98:prototype/js/region-manager.js | sha256sum
# 2db5b4c038305fca7fdb59b177b5349ef4eebcb5effa72ccd0ad53bca5d6118f
git show 6059a98:prototype/js/player.js | sha256sum
# 2c4d589ddb342f27327ca96244e8111cd26b43556d46ddbea663e3412d13ba17
git show 6059a98:prototype/js/CONFIG.js | sha256sum
# 05a413963af1c49d159333810b7134a8aff7e68348f76b4c30aa877f0741d8aa
git status --porcelain                                               # code: EMPTY (spec.md docs only)
```

```bash
# ---- S-A10-1  SCOPE: exactly three modified code files ----------------------
git diff --name-status 6059a98 -- prototype/js prototype/index.html
# M prototype/js/CONFIG.js
# M prototype/js/player.js
# M prototype/js/region-manager.js          (3 lines, no others)
git diff --numstat 6059a98 -- prototype/js
# reference scale only (NOT a pass condition): CONFIG.js 1 0 / player.js 1 1 /
# region-manager.js ~+43 -12
```

```bash
# ---- S-A10-2  CONFIG: the treeLook key, default 'alpha', 13 keys ------------
node -e "var vm=require('vm'),fs=require('fs');var c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync('prototype/js/CONFIG.js','utf8'),c);var d=c.window.WH_CONFIG.player.occluderDissolve;console.log('keys='+Object.keys(d).length+' treeLook='+JSON.stringify(d.treeLook)+' dissolveAlpha='+d.dissolveAlpha+' look='+JSON.stringify(d.look)+' spread='+d.overheadBandSpread+' overheadHide='+d.overheadHide+' overheadOpacity='+d.overheadOpacity);"
# keys=13 treeLook="alpha" dissolveAlpha=0.35 look="dither" spread=3 overheadHide=true overheadOpacity=0
grep -c "treeLook" prototype/js/CONFIG.js                            # 1
grep -n "treeLook: 'alpha'" prototype/js/CONFIG.js                   # 1
grep -c "treeLook" prototype/js/player.js                            # 0
grep -c "dissolveAlpha: 0.35" prototype/js/CONFIG.js                 # 1 (Nicko's ~35% ghost, unchanged)
grep -c "enabled: true, look: 'dither'," prototype/js/CONFIG.js      # 1 (solid rows keep dither)
```

```bash
# ---- S-A10-3  THE MEASUREMENT + the band's r --------------------------------
grep -c "WH_P1_7_A10_WHOLETREEFADE_V1" prototype/js/region-manager.js        # 1
grep -c "function whCanopyExtent(pos, splitY)" prototype/js/region-manager.js # 1
grep -c "whCanopyExtent(" prototype/js/region-manager.js              # 2 (def + exactly 1 call)
grep -c "canopyR" prototype/js/region-manager.js                      # 2 (write + read)
grep -n "r: pieces.canopyR" prototype/js/region-manager.js            # 1 (the band carries the extent)
grep -c "Math.max(" prototype/js/region-manager.js                    # >= 1 (the row.r clamp, R-A10-R2)
```

```bash
# ---- S-A10-4  THE CAPTURE REACH: band.r preferred, spread fallback ---------
grep -n "reach = (band.r || row.r \* (CFG.occluderDissolve.overheadBandSpread || 3.0)) + padding;" prototype/js/player.js
# 1  (the A10 reach line, on its own continuation line exactly as A9's was)
grep -c "reach = row.r \* (CFG.occluderDissolve.overheadBandSpread || 3.0) + padding;" prototype/js/player.js
# 0  (the A9 reach is GONE — superseded, not shadowed)
grep -c "overheadBandSpread" prototype/js/player.js                  # 1 (the fallback arm only)
grep -c "overheadBandSpread" prototype/js/CONFIG.js                   # 1 (the A9 key, untouched)
```

```bash
# ---- S-A10-5  BOTH OWNERS: the one-fade router ------------------------------
grep -c "function dsWantRow(rm, entry, regionId" prototype/js/region-manager.js   # 1
grep -c "dsWantRow(" prototype/js/region-manager.js                   # 4 (def + trunk hit + overhead hit + peer)
grep -c "dsWant(this, hit.owner" prototype/js/region-manager.js       # 0 (the trunk-hit path no longer wants the trunk alone)
grep -c "dsWant(this, band.owner" prototype/js/region-manager.js      # 0 (the overhead path no longer wants the canopy alone)
grep -c "dsWant(rm, overhead ?" prototype/js/region-manager.js        # 0 (the peer path routes through the router)
```

```bash
# ---- S-A10-6  THE LOOK RESOLUTION + DS_HIDE dormancy ------------------------
grep -c "function dsRowLook(entry" prototype/js/region-manager.js     # 1
grep -c "treeLook" prototype/js/region-manager.js                     # 1 (inside dsRowLook only)
grep -c "DISSOLVE.treeLook" prototype/js/region-manager.js            # 1
grep -c "DISSOLVE.look === 'hide'" prototype/js/region-manager.js     # 1 (dormant, not deleted)
grep -c "DS_HIDE" prototype/js/region-manager.js                      # 3 (definition + hide arm + ramp span)
grep -n "var DS_CLEAR = 0, DS_DITHER = 1, DS_ALPHA = 2, DS_HIDE = 3;" prototype/js/region-manager.js  # 1
```

```bash
# ---- S-A10-7  THE PEER REACH: overhead peers read band.r -------------------
grep -c "band.entry.row.r" prototype/js/region-manager.js             # 0 (the trunk-radius peer reach is GONE)
grep -n "band.hitT, band.r, true" prototype/js/region-manager.js      # 1 (the drain passes the measured extent)
grep -cE "overhead *\? *band\.r *: *row\.r" prototype/js/region-manager.js   # 1 (the peer circle test)
```

```bash
# ---- S-A10-8  CARRY-OVERS: the A9 §10 pins that still hold -----------------
grep -c "window.WH_GAME.game" prototype/js/player.js                  # 2 (the parked pair — sole .game exception, §8)
grep -c "window.WH_GAME && window.WH_GAME.regionManager" prototype/js/player.js   # 2 (the §8 live-handle class)
grep -n "var CFG = window.WH_CONFIG.player;" prototype/js/player.js   # 1 (the A9 reader-basis law)
grep -c "CFG.player.occluderDissolve" prototype/js/player.js          # 0 (A9 ban: no double-nesting the alias)
grep -c "CFG.occluderDissolve" prototype/js/region-manager.js         # 0 (R-A10-R7 mirror: rm's CFG is the ROOT)
grep -n "var CFG = window.WH_CONFIG;" prototype/js/region-manager.js  # 1
grep -n "var DISSOLVE = CFG.player.occluderDissolve;" prototype/js/region-manager.js  # 1
grep -c "WH_P1_7_SPLIT_HOOK" prototype/js/region-manager.js           # 1 (the A9 hook marker, untouched)
```

```bash
# ---- S-A10-9  HOUSE STYLE, ZERO-ALLOC, ZERO NEW SHADER MACHINERY -----------
git diff 6059a98 -- prototype/js | grep '^+' | grep -v '^+++' | grep -cE "\b(const|let)\b|=>|^\+ *class |^\+import "
# 0
git diff 6059a98 -- prototype/js | grep '^+' | grep -v '^+++' | grep -cE "new [A-Z]|\[\]|\{\}"
# 0  (no allocation added anywhere, let alone in the frame path)
git diff 6059a98 -- prototype/js | grep '^+' | grep -c "onBeforeCompile"          # 0
grep -c "onBeforeCompile" prototype/js/region-manager.js                           # 4 (6059a98 = 4, unchanged)
node --check prototype/js/region-manager.js && node --check prototype/js/player.js && node --check prototype/js/CONFIG.js && echo NODECHECK-OK
# NODECHECK-OK
```

```bash
# ---- S-A10-10  THE BYTE PINS: game.js + index.html are NOT this round's ----
git diff 6059a98 -- prototype/js/game.js prototype/index.html                        # EMPTY (no output)
sha256sum prototype/js/game.js prototype/index.html
# d3eb64994e21e885fb401aa734ef93558ea0416d61e24758ed80ec681e51148c  prototype/js/game.js
# 09530cf87cc41092bd0c4887ea7d8c8f822cf41b35281f3875437053aeceec2b  prototype/index.html
```

### 11.4 PROBE F — the canopy extent, EXECUTED on a hand-computed row

The measurement is the whole point of A10, so it is not grepped: it is
**executed**. The probe carries its own reference law, extracts the tree's
`whCanopyExtent` verbatim (R-HOOK-A10a) and runs ten assertions against a
synthetic 8-vertex row whose canopy radial max is **4.0** while three decoy
vertices would make a wrong implementation return **5.0**, **7.0** or **3.0**.

```js
// p17-a10-extent-probe.js — Testerbot P1-7 A10 instrument F (pure text/math).
// Executes THE CANOPY RADIAL-EXTENT MATH on a synthetic geometry row.
//   node p17-a10-extent-probe.js --selftest
//        runs the valspec's reference law (WH_P1_7_A10_WHOLETREEFADE_V1 /
//        function whCanopyExtent) on a hand-computed row; must print SELFTEST-OK.
//   node p17-a10-extent-probe.js [repoRoot]
//        extracts `function whCanopyExtent(pos, splitY)` from
//        <repoRoot>/prototype/js/region-manager.js (the REQUIRED probe hook,
//        valspec section 11 R-HOOK-A10a), executes it in a vm with Float32Array
//        + Math only, and compares against the hand-computed value.
// No THREE, no DOM, no game boot, no writes.
var fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
var sha = function (s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); };

/* ---- the synthetic row: trunk flare + a canopy whose radial max is 4.0 ---- */
/* splitY = 4.5 (the A3 band top of a 10 m tree at trunkTopFrac 0.45).         */
/* Vertex 2 sits at r = 5.0 but y = 2.0  (trunk: must NOT count).              */
/* Vertices 3,4 sit at y = 4.5 exactly (trunk by the `y <= splitY` law:       */
/* r 3.0 and 7.0 must NOT count).                                              */
/* Canopy radii: 3.0, 4.0, sqrt(2.4^2+3.2^2) = 4.0, sqrt(2) = 1.41421356.      */
var SPLIT_Y = 4.5;
var SYN = new Float32Array([
  0.0, 0.0, 0.0,   // 0 trunk  r 0.0
  5.0, 2.0, 0.0,   // 1 trunk  r 5.0   <- all-vertex max (discriminator)
  0.0, 4.5, 3.0,   // 2 trunk  r 3.0   <- y == splitY (boundary, trunk)
  0.0, 4.5, -7.0,  // 3 trunk  r 7.0   <- y == splitY, the widest trunk vertex
  3.0, 5.0, 0.0,   // 4 canopy r 3.0
  0.0, 6.0, -4.0,  // 5 canopy r 4.0   <- the expected max
  2.4, 7.0, 3.2,   // 6 canopy r 4.0   (3-4-5)
  1.0, 9.0, 1.0    // 7 canopy r 1.4142135623730951
]);
var WANT = 4.0;
var WANT_ALL_ABOVE = 7.0;   // splitY = -1: every vertex counts, max r = 7.0

/* ---- the reference implementation of the law (executable spec) ---- */
var REF_SRC = [
  'function whCanopyExtent(pos, splitY) {',
  '  var n = (pos.length / 3) | 0, best = 0;',
  '  for (var i = 0; i < n; i++) {',
  '    if (pos[i * 3 + 1] <= splitY) continue;',
  '    var x = pos[i * 3], z = pos[i * 3 + 2];',
  '    var r = Math.sqrt(x * x + z * z);',
  '    if (r > best) best = r;',
  '  }',
  '  return best;',
  '}'
].join('\n');

function loadHook(srcText, label) {
  var ctx = { Float32Array: Float32Array, Math: Math, Object: Object, Array: Array };
  vm.createContext(ctx);
  vm.runInContext(srcText + '\nthis.whCanopyExtent = whCanopyExtent;', ctx, { filename: label });
  return ctx.whCanopyExtent;
}

var failures = [];
function check(id, cond, detail) {
  console.log('  ' + id + ' = ' + (cond ? 'OK' : 'FAIL') + (detail ? '  (' + detail + ')' : ''));
  if (!cond) failures.push(id + ' ' + (detail || ''));
}
// The synthetic row is a Float32Array: 2.4 / 3.2 are stored rounded, so the
// 3-4-5 hypotenuse lands on 4.0000001. Tolerance 1e-6 (the discriminators
// below differ by >= 1.0, so this stays strictly decisive).
function near(a, b) { return Math.abs(a - b) < 1e-6; }

function runSuite(hook, tag) {
  console.log('SECTION extent run ' + tag);
  var before = sha(Array.prototype.join.call(SYN, ','));
  var ext = hook(SYN, SPLIT_Y);
  console.log('  splitY = ' + SPLIT_Y + '  extent = ' + ext);
  check('F1 extent == the hand-computed canopy max (4.0)', near(ext, WANT),
    'got ' + ext + ' want ' + WANT);
  check('F2 trunk flare (r 5.0, y 2.0) excluded', !near(ext, 5.0));
  check('F3 boundary vertex (y == splitY, r 7.0) is TRUNK', !near(ext, 7.0) && !near(ext, 3.0));
  check('F4 radial max, not a single-axis max (3.0)', !near(ext, 3.0));
  check('F5 determinism (two calls, same input, same value)', hook(SYN, SPLIT_Y) === ext);
  var empty = hook(SYN, 99);
  check('F6 edge: plane above every vertex -> 0 (not -Infinity)', empty === 0, 'got ' + empty);
  var allAbove = hook(SYN, -1);
  check('F7 edge: plane below every vertex -> all-vertex max 7.0', near(allAbove, WANT_ALL_ABOVE),
    'got ' + allAbove);
  var single = new Float32Array([0.0, 0.0, 0.0, 0.0, 5.0, 0.0]);
  var s = hook(single, SPLIT_Y);
  check('F8 edge: one on-axis canopy vertex -> 0, finite', s === 0 && isFinite(s), 'got ' + s);
  var after = sha(Array.prototype.join.call(SYN, ','));
  check('F9 source attribute array unmutated (digest before == after)', before === after,
    before.slice(0, 12) + '..');
  var neg = new Float32Array([-3.0, 6.0, 0.0, 0.0, 6.0, -4.0]);
  check('F10 sign-symmetric (negative x measures the same radius)',
    near(hook(neg, SPLIT_Y), 4.0), 'got ' + hook(neg, SPLIT_Y));
  return failures.length === 0;
}

var mode = process.argv[2] || '/tmp/wh-worldfeat';
if (mode === '--selftest') {
  var okRef = runSuite(loadHook(REF_SRC, 'reference'), 'reference (instrument liveness)');
  console.log('SELFTEST-' + (okRef ? 'OK' : 'FAIL'));
  process.exit(okRef ? 0 : 1);
}

/* ---- post-build mode: extract the REQUIRED hook from the tree ---- */
var ROOT = mode;
var RM = fs.readFileSync(path.join(ROOT, 'prototype/js/region-manager.js'), 'utf8');
var anchor = 'function whCanopyExtent(pos, splitY)';
var start = RM.indexOf(anchor);
console.log('SECTION extract');
console.log('  file = prototype/js/region-manager.js');
console.log('  anchor = ' + JSON.stringify(anchor));
console.log('  anchor hits = ' + (RM.split(anchor).length - 1));
if (start < 0) {
  console.log('EXTRACT-FAIL: the REQUIRED A10 probe hook is absent (valspec section 11 R-HOOK-A10a)');
  process.exit(2);
}
/* brace-match the hook body (string/comment aware) */
var j = RM.indexOf('{', start), depth = 0, mode2 = null, end = -1;
for (; j < RM.length; j++) {
  var ch = RM[j], nx = RM[j + 1];
  if (mode2 === 'line') { if (ch === '\n') mode2 = null; continue; }
  if (mode2 === 'block') { if (ch === '*' && nx === '/') { mode2 = null; j++; } continue; }
  if (mode2 === 'sq') { if (ch === '\\') { j++; continue; } if (ch === "'") mode2 = null; continue; }
  if (mode2 === 'dq') { if (ch === '\\') { j++; continue; } if (ch === '"') mode2 = null; continue; }
  if (ch === '/' && nx === '/') { mode2 = 'line'; j++; continue; }
  if (ch === '/' && nx === '*') { mode2 = 'block'; j++; continue; }
  if (ch === "'") { mode2 = 'sq'; continue; }
  if (ch === '"') { mode2 = 'dq'; continue; }
  if (ch === '{') depth++;
  else if (ch === '}') { depth--; if (depth === 0) { end = j + 1; break; } }
}
if (end < 0) { console.log('EXTRACT-UNBALANCED'); process.exit(2); }
var span = RM.slice(start, end);
console.log('  hook lines = ' + span.split('\n').length + '  sha256 = ' + sha(span));
var banned = ['Math.random', 'Date.now', 'performance.now', 'new Date', 'window.',
  'document.', 'this.', 'crypto', 'row.', 'band.'];
var dirty = banned.filter(function (t) { return span.indexOf(t) >= 0; });
console.log('SECTION purity');
console.log('  banned tokens found = ' + JSON.stringify(dirty));
var okHook = runSuite(loadHook(span, 'tree hook'), 'tree hook (extracted verbatim)');
var okPurity = dirty.length === 0;
console.log('PURITY-' + (okPurity ? 'OK' : 'FAIL'));
console.log('EXTENT-' + (okHook && okPurity ? 'OK' : 'FAIL'));
process.exit(okHook && okPurity ? 0 : 1);
```

Run (instrument liveness, authoring AND post-build):
`node /tmp/p17/p17-a10-extent-probe.js --selftest` → `SELFTEST-OK`
Run (this round's hook):
`node /tmp/p17/p17-a10-extent-probe.js /tmp/wh-worldfeat` → `PURITY-OK`, `EXTENT-OK`
(exit 2 = `EXTRACT-FAIL`, the hook is absent → **W3 FAIL**, ruling R-HOOK-A10a.)

### 11.5 PROBE G — the capture reach, proven BEHAVIOURALLY

The reach is proven by *which samples capture*, not by a regex: a captured band
latches `hitT` and links into the `CP_OVERHEAD` chain exactly as the live scan
relies on. Probe G extracts `cpCaptureOverhead` from `player.js` verbatim, feeds
it the tree's REAL `overheadBandSpread` (parsed out of `CONFIG.js` through a
`vm`), and runs nine cases: `band.r` preferred beyond the spread reach, the
inclusive boundary, the absent/`0` fallback, the world-y gate, the `hitT` latch,
the chain order, the padding arm, and per-band `row.r`.

```js
// p17-a10-reach-probe.js — Testerbot P1-7 A10 instrument G (pure text/math).
// Executes THE CANOPY CAPTURE REACH POLICY on synthetic bands:
//   reach = (band.r || row.r * (CFG.occluderDissolve.overheadBandSpread || 3.0)) + padding
//   node p17-a10-reach-probe.js --selftest   (reference law; must print SELFTEST-OK)
//   node p17-a10-reach-probe.js [repoRoot]   (extracts cpCaptureOverhead from
//                                            <repoRoot>/prototype/js/player.js)
// The reach policy is proven BEHAVIOURALLY (which samples capture), not by grep:
// a captured band latches hitT and links into the CP_OVERHEAD chain, exactly as
// the live scan relies on. No THREE, no DOM, no game boot, no writes.
var fs = require('fs'), path = require('path'), vm = require('vm');

/* ---- the reference implementation of the law (executable spec) ---- */
var REF_SRC = [
  'function cpCaptureOverhead(bands, x, y, z, padding, t) {',
  '  for (var i = 0; i < bands.length; i++) {',
  '    var band = bands[i];',
  '    if (band.hitT || y < band.bottom || y > band.top) continue;',
  '    var row = band.entry.row;',
  '    var dx = x - row.x, dz = z - row.z,',
  '      reach = (band.r || row.r * (CFG.occluderDissolve.overheadBandSpread || 3.0)) + padding;',
  '    if (dx * dx + dz * dz > reach * reach) continue;',
  '    band.hitT = t;',
  '    band.nextHit = CP_OVERHEAD;',
  '    CP_OVERHEAD = band;',
  '  }',
  '}'
].join('\n');

var failures = [];
function check(id, cond, detail) {
  console.log('  ' + id + ' = ' + (cond ? 'OK' : 'FAIL') + (detail ? '  (' + detail + ')' : ''));
  if (!cond) failures.push(id + ' ' + (detail || ''));
}

/* run a capture function in a vm with the module-level CFG + CP_OVERHEAD */
function loadCapture(srcText, spread, label) {
  var ctx = {
    Math: Math,
    CFG: { occluderDissolve: { overheadBandSpread: spread } },
    console: { log: function () {} }
  };
  vm.createContext(ctx);
  vm.runInContext('var CP_OVERHEAD = null;\n' + srcText +
    '\nthis.__cap = cpCaptureOverhead;' +
    '\nthis.__reset = function () { CP_OVERHEAD = null; };' +
    '\nthis.__head = function () { return CP_OVERHEAD; };', ctx, { filename: label });
  return { cap: ctx.__cap, reset: ctx.__reset, head: ctx.__head };
}

function band(r, rowR, opts) {
  var o = opts || {};
  return { entry: { row: { x: o.x || 0, z: 0, r: rowR == null ? 1.0 : rowR } },
    r: r, bottom: o.bottom == null ? 0 : o.bottom, top: o.top == null ? 10 : o.top,
    hitT: o.hitT || 0, nextHit: null };
}

function runSuite(inst, spread, tag) {
  var cap = inst.cap, reset = inst.reset, head = inst.head;
  console.log('SECTION reach run ' + tag);
  console.log('  spread (CFG.player.occluderDissolve.overheadBandSpread) = ' + spread);

  /* R1: band.r is PREFERRED over the spread fallback */
  reset();
  var b1 = band(6.0, 1.0);
  cap([b1], 5.0, 5.0, 0.0, 0, 0.5);
  check('R1 band.r 6.0 honours a 5.0 m sample (beyond the 3.0 spread reach)',
    b1.hitT === 0.5, 'hitT=' + b1.hitT);

  /* R2: the band.r boundary is inclusive (<=) */
  reset();
  var b2 = band(6.0, 1.0);
  cap([b2], 6.0, 5.0, 0.0, 0, 0.5);
  var b2b = band(6.0, 1.0);
  reset();
  cap([b2b], 6.0001, 5.0, 0.0, 0, 0.5);
  check('R2 band.r boundary inclusive at r, exclusive just beyond',
    b2.hitT === 0.5 && b2b.hitT === 0, 'at=' + b2.hitT + ' beyond=' + b2b.hitT);

  /* R3: r ABSENT -> row.r * spread fallback */
  reset();
  var b3a = band(undefined, 1.0);
  cap([b3a], spread - 0.0001, 5.0, 0.0, 0, 0.5);
  var b3b = band(undefined, 1.0);
  reset();
  cap([b3b], spread + 0.001, 5.0, 0.0, 0, 0.5);
  check('R3 r absent -> fallback row.r * spread',
    b3a.hitT === 0.5 && b3b.hitT === 0,
    'inside=' + b3a.hitT + ' outside=' + b3b.hitT + ' (reach ' + spread + ')');

  /* R4: r === 0 -> the || law routes to the fallback */
  reset();
  var b4 = band(0, 1.0);
  cap([b4], spread - 0.0001, 5.0, 0.0, 0, 0.5);
  check('R4 r === 0 is falsy -> fallback (no zero-radius band)', b4.hitT === 0.5,
    'hitT=' + b4.hitT);

  /* R5: the world-y gate [bottom, top] is preserved */
  reset();
  var b5 = band(6.0, 1.0, { bottom: 5, top: 10 });
  cap([b5], 1.0, 4.999, 0.0, 0, 0.5);
  var b5b = band(6.0, 1.0, { bottom: 5, top: 10 });
  reset();
  cap([b5b], 1.0, 10.001, 0.0, 0, 0.5);
  var b5c = band(6.0, 1.0, { bottom: 5, top: 10 });
  reset();
  cap([b5c], 1.0, 5.0, 0.0, 0, 0.5);
  check('R5 y gate preserved (below/above rejected, bottom inclusive)',
    b5.hitT === 0 && b5b.hitT === 0 && b5c.hitT === 0.5);

  /* R6: the per-sample hitT latch is preserved (one link per band) */
  reset();
  var b6 = band(6.0, 1.0, { hitT: 0.25 });
  cap([b6], 0.0, 5.0, 0.0, 0, 0.5);
  check('R6 a latched band is skipped (hitT unchanged)', b6.hitT === 0.25, 'hitT=' + b6.hitT);

  /* R7: the chain links every captured band, last captured at the head */
  reset();
  var c1 = band(6.0, 1.0), c2 = band(2.0, 1.0);
  cap([c1, c2], 1.0, 5.0, 0.0, 0, 0.5);
  var n = 0, walk = head(), order = [];
  while (walk) { order.push(walk === c1 ? 'c1' : 'c2'); walk = walk.nextHit; n++; }
  check('R7 both bands captured, chain head = last captured, len 2',
    n === 2 && head() === c2 && c2.nextHit === c1, 'len=' + n + ' order=' + order.join('>'));

  /* R8: padding is added to the chosen reach */
  var pad = 0.5;
  reset();
  var b8 = band(undefined, 1.0);
  cap([b8], spread + pad - 0.0001, 5.0, 0.0, pad, 0.5);
  var b8b = band(undefined, 1.0);
  reset();
  cap([b8b], spread + pad + 0.001, 5.0, 0.0, pad, 0.5);
  check('R8 padding added to the fallback reach', b8.hitT === 0.5 && b8b.hitT === 0,
    'inside=' + b8.hitT + ' outside=' + b8b.hitT);

  /* R9: per-band row.r is honoured (no cross-band leakage) */
  reset();
  var b9 = band(undefined, 2.0);
  cap([b9], 2.0 * spread - 0.0001, 5.0, 0.0, 0, 0.5);
  check('R9 fallback uses the hit band\'s own row.r', b9.hitT === 0.5, 'hitT=' + b9.hitT);

  return failures.length === 0;
}

var mode = process.argv[2] || '/tmp/wh-worldfeat';
if (mode === '--selftest') {
  var okRef = runSuite(loadCapture(REF_SRC, 3.0, 'reference'), 3.0,
    'reference (instrument liveness)');
  console.log('SELFTEST-' + (okRef ? 'OK' : 'FAIL'));
  process.exit(okRef ? 0 : 1);
}

/* ---- post-build mode: the tree's real spread + the extracted capture ---- */
var ROOT = mode;
var configText = fs.readFileSync(path.join(ROOT, 'prototype/js/CONFIG.js'), 'utf8');
var cctx = { window: {} };
vm.createContext(cctx);
vm.runInContext(configText, cctx, { filename: 'CONFIG.js' });
var block = cctx.window.WH_CONFIG.player.occluderDissolve;
var spread = block.overheadBandSpread;
console.log('SECTION config');
console.log('  overheadBandSpread = ' + spread + '  (fallback arm of the reach)');
console.log('  overheadHide = ' + block.overheadHide + '  overheadOpacity = ' + block.overheadOpacity);

var PJ = fs.readFileSync(path.join(ROOT, 'prototype/js/player.js'), 'utf8');
var anchor = 'function cpCaptureOverhead(bands, x, y, z, padding, t)';
var start = PJ.indexOf(anchor);
console.log('SECTION extract');
console.log('  file = prototype/js/player.js');
console.log('  anchor hits = ' + (PJ.split('function cpCaptureOverhead(').length - 1));
if (start < 0) {
  console.log('EXTRACT-FAIL: cpCaptureOverhead absent - the A10 reach cannot be read');
  process.exit(2);
}
var j = PJ.indexOf('{', start), depth = 0, mode2 = null, end = -1;
for (; j < PJ.length; j++) {
  var ch = PJ[j], nx = PJ[j + 1];
  if (mode2 === 'line') { if (ch === '\n') mode2 = null; continue; }
  if (mode2 === 'block') { if (ch === '*' && nx === '/') { mode2 = null; j++; } continue; }
  if (mode2 === 'sq') { if (ch === '\\') { j++; continue; } if (ch === "'") mode2 = null; continue; }
  if (mode2 === 'dq') { if (ch === '\\') { j++; continue; } if (ch === '"') mode2 = null; continue; }
  if (ch === '/' && nx === '/') { mode2 = 'line'; j++; continue; }
  if (ch === '/' && nx === '*') { mode2 = 'block'; j++; continue; }
  if (ch === "'") { mode2 = 'sq'; continue; }
  if (ch === '"') { mode2 = 'dq'; continue; }
  if (ch === '{') depth++;
  else if (ch === '}') { depth--; if (depth === 0) { end = j + 1; break; } }
}
if (end < 0) { console.log('EXTRACT-UNBALANCED'); process.exit(2); }
var span = PJ.slice(start, end);
console.log('  span lines = ' + span.split('\n').length);
console.log('  band.r hits in the span = ' + (span.split('band.r').length - 1));
console.log('  overheadBandSpread hits = ' + (span.split('overheadBandSpread').length - 1));

var okTree = runSuite(loadCapture(span, spread, 'tree capture'), spread, 'tree capture (extracted verbatim)');
console.log('REACH-' + (okTree ? 'OK' : 'FAIL'));
process.exit(okTree ? 0 : 1);
```

Run: `node /tmp/p17/p17-a10-reach-probe.js --selftest` → `SELFTEST-OK`
Run: `node /tmp/p17/p17-a10-reach-probe.js /tmp/wh-worldfeat` → `REACH-OK`
(A10-parent state, for contrast: `REACH-FAIL` with R1/R2 failing — `band.r` ignored
by the A9 reach. That failure IS the live defect A10 closes.)

### 11.6 PROBE H — the A10 structure, by anchored span extraction

The routing/look/dormancy/peer laws are cross-file *structure*, so they get a
span instrument rather than a pile of greps: every anchor is brace-matched
(string/comment aware), and the assertion engine is **self-tested against a
conformant fixture and a mutated one** (`DISCRIMINATION-OK`) so the child can
never be fooled by a vacuous pass.

```js
// p17-a10-struct-probe.js — Testerbot P1-7 A10 instrument H (pure text).
// Asserts the A10 STRUCTURE by anchored, brace-matched span extraction:
//   the one-fade router, the per-row look resolution, DS_HIDE dormancy,
//   the peer reach, the band.r registration, and the byte-stable A4 spans.
//   node p17-a10-struct-probe.js --selftest   (proves the engine PASSes a
//                                             conformant source and FAILs a
//                                             non-conformant one)
//   node p17-a10-struct-probe.js [repoRoot]   (asserts the built tree)
// No game boot, no THREE, no DOM, no writes.
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var sha = function (s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); };

var ANCH = {
  EXT: 'function whCanopyExtent(pos, splitY)',
  LOOK: 'function dsRowLook(entry',
  ROW: 'function dsWantRow(rm, entry, regionId',
  TICK: 'RegionManager.prototype.tickOccluderDissolve = function (',
  DRAIN: 'while (band) {',
  PEERS: 'function dsWantPeers(rm, hit, regionId',
  REG: 'function dsRegister(rm, regionId, region)',
  ENTRY: 'entry.overhead = {',
  SPLIT: 'function splitCanopy(holder, row, seedPhase, ownedSource, geometries)',
  DEFS: 'var DS_CLEAR = 0, DS_DITHER = 1, DS_ALPHA = 2, DS_HIDE = 3;',
  BOUNDARY: 'function dsBoundary(owner, state)',
  DISPOSE: 'function dsRegionDisposed(rm, regionId)',
  OPACITY: 'function dsOpacity(owner, value)',
  PIECES: 'function dsInstallPieces(mesh, geo, partition, seedPhase, ownedSource, geometries)',
  PARTITION: 'function whCanopyPartition(pos, nor, uv, splitY)'
};

/* the byte-pins: spans A10 must NOT re-author (authoring digests, 6059a98) */
var PINS = {
  BOUNDARY: 'f41e8fa0b321a7500928187256847ccea78c08d3a1ac70826d999487153ee287',
  DISPOSE: 'acc1454c59bbcd0c51774097cb992103893f11b296beae4caf78d6dd51b9c623',
  OPACITY: 'a278b8947834dcb545fe83dc2805d1599c48b95edcc9ef341e5a1effbac07ca6',
  PIECES: 'aa9bc625836d4aaed59e599fbca241abc1f01d749f8b0c25514d02bf7871be0f',
  PARTITION: '173c45440be9d0614cb5795d6c0b535736680e4311520298ad2e02ef67c62f2a'
};

function count(text, token) { return text.split(token).length - 1; }

/* brace-matched span from an anchor (string/comment aware) */
function spanAt(text, anchor) {
  var start = text.indexOf(anchor);
  if (start < 0) return null;
  var j = text.indexOf('{', start), depth = 0, mode = null, end = -1;
  for (; j < text.length; j++) {
    var ch = text[j], nx = text[j + 1];
    if (mode === 'line') { if (ch === '\n') mode = null; continue; }
    if (mode === 'block') { if (ch === '*' && nx === '/') { mode = null; j++; } continue; }
    if (mode === 'sq') { if (ch === '\\') { j++; continue; } if (ch === "'") mode = null; continue; }
    if (mode === 'dq') { if (ch === '\\') { j++; continue; } if (ch === '"') mode = null; continue; }
    if (ch === '/' && nx === '/') { mode = 'line'; j++; continue; }
    if (ch === '/' && nx === '*') { mode = 'block'; j++; continue; }
    if (ch === "'") { mode = 'sq'; continue; }
    if (ch === '"') { mode = 'dq'; continue; }
    if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (depth === 0) { end = j + 1; break; } }
  }
  return end < 0 ? null : text.slice(start, end);
}
/* the block that opens at a `while (band) {` / `if (...) {` anchor */
function blockAt(text, anchor) {
  var at = text.indexOf(anchor);
  if (at < 0) return null;
  return spanAt(text, text.slice(at, at + anchor.length).replace(/\{$/, '') + '{');
}

var failures = [];
function check(id, cond, detail) {
  console.log('  ' + id + ' = ' + (cond ? 'OK' : 'FAIL') + (detail ? '  (' + detail + ')' : ''));
  if (!cond) failures.push(id + ' ' + (detail || ''));
}

function suite(rm, pj, pins, tag) {
  console.log('SECTION struct run ' + tag);
  var s = {};
  Object.keys(ANCH).forEach(function (k) { s[k] = ANCH[k] === ANCH.DRAIN ? blockAt(rm, ANCH.DRAIN) : spanAt(rm, ANCH[k]); });
  var capSpan = spanAt(pj, 'function cpCaptureOverhead(bands, x, y, z, padding, t)');
  var missing = Object.keys(s).filter(function (k) { return !s[k]; });
  check('H0 every anchor resolves (no absent span)', missing.length === 0,
    missing.length ? 'absent: ' + missing.join(',') : 'anchors=' + Object.keys(ANCH).length);

  check('H1 version marker once', count(rm, 'WH_P1_7_A10_WHOLETREEFADE_V1') === 1,
    'hits=' + count(rm, 'WH_P1_7_A10_WHOLETREEFADE_V1'));
  check('H2 the extent hook is declared once (R-HOOK-A10a)',
    count(rm, ANCH.EXT) === 1, 'hits=' + count(rm, ANCH.EXT));
  check('H3 the extent law is called exactly once (one call site)',
    count(rm, 'whCanopyExtent(') === 2, 'hits=' + count(rm, 'whCanopyExtent(') + ' (def + 1 call)');
  check('H4 canopyR read/written exactly twice (one write, one read)',
    count(rm, 'canopyR') === 2, 'hits=' + count(rm, 'canopyR'));

  var sp = s.SPLIT || '';
  check('H5 split span: extent called once + world horizontal scale (matrix[0]/matrix[10]) + Math.max clamp + the canopyR write',
    count(sp, 'whCanopyExtent(') === 1 && count(sp, 'matrix[0]') >= 1 &&
    count(sp, 'matrix[10]') >= 1 && count(sp, 'Math.max(') >= 1 && count(sp, 'canopyR') === 1,
    'call=' + count(sp, 'whCanopyExtent(') + ' m0=' + count(sp, 'matrix[0]') +
    ' m10=' + count(sp, 'matrix[10]') + ' max=' + count(sp, 'Math.max(') + ' canopyR=' + count(sp, 'canopyR'));

  var en = s.ENTRY || '';
  check('H6 the overhead band literal carries r (the measured extent)',
    count(en, 'canopyR') === 1 && /(^|[^A-Za-z0-9_$.])r:/.test(en),
    'canopyR=' + count(en, 'canopyR') + ' has r:=' + /(^|[^A-Za-z0-9_$.])r:/.test(en));

  var lk = s.LOOK || '';
  check('H7 the row look resolver: veg reads DISSOLVE.treeLook -> DS_ALPHA; solid keeps DS_DITHER',
    count(rm, ANCH.LOOK) === 1 && count(lk, 'treeLook') === 1 &&
    lk.indexOf('DISSOLVE.treeLook') >= 0 && count(lk, 'DS_ALPHA') >= 1 &&
    count(lk, 'DS_DITHER') >= 1 && count(lk, 'veg') >= 1,
    'treeLook=' + count(lk, 'treeLook') + ' alpha=' + count(lk, 'DS_ALPHA') +
    ' dither=' + count(lk, 'DS_DITHER') + ' veg=' + count(lk, 'veg'));

  var rw = s.ROW || '';
  check('H8 the one-fade router wants BOTH owners under ONE resolved look',
    count(rm, ANCH.ROW) === 1 && count(rw, 'dsRowLook(') >= 1 && count(rw, 'dsWant(') === 2,
    'look=' + count(rw, 'dsRowLook(') + ' wants=' + count(rw, 'dsWant('));

  check('H9 the router has exactly 3 call sites (trunk hit + overhead hit + peer)',
    count(rm, 'dsWantRow(') === 4, 'hits=' + count(rm, 'dsWantRow(') + ' (def + 3)');

  var tk = s.TICK || '';
  check('H10 the trunk-hit path routes the row (not the trunk owner alone) and no longer assigns a look',
    count(tk, 'dsWantRow(this, hit,') >= 1 && count(tk, 'dsWant(this, hit.owner') === 0 &&
    count(tk, '= DS_ALPHA') === 0 && count(tk, '= DS_DITHER') === 0,
    'row=' + count(tk, 'dsWantRow(this, hit,') + ' trunkOnly=' + count(tk, 'dsWant(this, hit.owner') +
    ' alphaAssign=' + count(tk, '= DS_ALPHA') + ' ditherAssign=' + count(tk, '= DS_DITHER'));

  var dr = s.DRAIN || '';
  check('H11 the overhead drain: BOTH owners, peer radius = band.r, DS_HIDE gone (dormant)',
    count(dr, 'DS_HIDE') === 0 && count(dr, 'dsWantRow(this, band.entry,') >= 1 &&
    count(dr, 'dsWant(this, band.owner') === 0 && count(dr, 'band.entry.row.r') === 0 &&
    count(dr, 'band.r') >= 1,
    'hide=' + count(dr, 'DS_HIDE') + ' row=' + count(dr, 'dsWantRow(this, band.entry,') +
    ' canopyOnly=' + count(dr, 'dsWant(this, band.owner') + ' trunkR=' + count(dr, 'band.entry.row.r') +
    ' band.r=' + count(dr, 'band.r'));

  var pe = s.PEERS || '';
  check('H12 the peer reach reads band.r for overhead peers (the parked section 10 candidate closes)',
    count(pe, 'dsWantRow(rm, peer,') >= 1 && count(pe, 'dsWant(rm, overhead ?') === 0 &&
    /overhead\s*\?\s*band\.r\s*:\s*row\.r/.test(pe),
    'row=' + count(pe, 'dsWantRow(rm, peer,') + ' trunkOnly=' + count(pe, 'dsWant(rm, overhead ?') +
    ' reach=' + /overhead\s*\?\s*band\.r\s*:\s*row\.r/.test(pe));

  check('H13 DS_HIDE survives exactly 3x (definition + hide look + ramp span) = dormant, not deleted',
    count(rm, 'DS_HIDE') === 3 && count(rm, ANCH.DEFS) === 1 &&
    count(rm, "DISSOLVE.look === 'hide'") === 1,
    'DS_HIDE=' + count(rm, 'DS_HIDE') + ' defs=' + count(rm, ANCH.DEFS) +
    " hideLook=" + count(rm, "DISSOLVE.look === 'hide'"));

  check('H14 frame-path negative: the measurement never runs per frame',
    count(tk, 'whCanopyExtent(') === 0 && count(pe, 'whCanopyExtent(') === 0 &&
    count(capSpan || '', 'whCanopyExtent(') === 0,
    'tick=' + count(tk, 'whCanopyExtent(') + ' peers=' + count(pe, 'whCanopyExtent(') +
    ' capture=' + count(capSpan || '', 'whCanopyExtent('));

  check('H15 wrong config basis banned: DISSOLVE alias only (rm CFG is the ROOT)',
    count(rm, 'CFG.occluderDissolve') === 0, 'hits=' + count(rm, 'CFG.occluderDissolve'));

  if (!pins) {
    check('H16 byte pins SKIP (instrument selftest has no tree)', true, 'skipped');
  } else {
    Object.keys(pins).forEach(function (k) {
      var text = spanAt(rm, ANCH[k]);
      var got = text ? sha(text) : 'ABSENT';
      check('H16.' + k + ' span byte-stable vs 6059a98', got === pins[k],
        got.slice(0, 16) + ' vs ' + pins[k].slice(0, 16));
    });
    check('H16.ONBEFORECOMPILE no new shader hook in region-manager.js',
      count(rm, 'onBeforeCompile') === 4, 'hits=' + count(rm, 'onBeforeCompile') + ' (6059a98 = 4)');
  }
  return failures.length === 0;
}

/* ---- the selftest fixtures: a conformant excerpt and a mutated one ---- */
var GOOD = [
  '// WH_P1_7_A10_WHOLETREEFADE_V1',
  'var DS_CLEAR = 0, DS_DITHER = 1, DS_ALPHA = 2, DS_HIDE = 3;',
  'function whCanopyExtent(pos, splitY) {',
  '  var n = (pos.length / 3) | 0, best = 0;',
  '  for (var i = 0; i < n; i++) {',
  '    if (pos[i * 3 + 1] <= splitY) continue;',
  '    var r = Math.sqrt(pos[i * 3] * pos[i * 3] + pos[i * 3 + 2] * pos[i * 3 + 2]);',
  '    if (r > best) best = r;',
  '  }',
  '  return best;',
  '}',
  'function dsRowLook(entry) {',
  "  if (DISSOLVE.look === 'hide') return DS_HIDE;",
  "  if (entry.row.veg === 1 && DISSOLVE.treeLook === 'alpha') return DS_ALPHA;",
  "  if (DISSOLVE.look === 'dither' && whDitherTexture) return DS_DITHER;",
  '  return DS_ALPHA;',
  '}',
  'function dsWant(rm, owner, regionId, state) {',
  '  owner.state = state;',
  '}',
  'function dsWantRow(rm, entry, regionId) {',
  '  var state = dsRowLook(entry);',
  '  dsWant(rm, entry.owner, regionId, state);',
  '  if (entry.overhead) dsWant(rm, entry.overhead.owner, regionId, state);',
  '}',
  'function dsWantPeers(rm, hit, regionId, target, dx, dy, dz, hitT, radius, overhead) {',
  '  var peer = hit.peers[0], row = peer.row, band = peer.overhead;',
  '  var pr = overhead ? band.r : row.r;',
  '  if (dx * dx + dz * dz <= pr * pr) dsWantRow(rm, peer, regionId);',
  '}',
  'function dsRegister(rm, regionId, region) {',
  '  var pieces = region.pieces.get(obj);',
  '  if (pieces) {',
  '    entry.overhead = { entry: entry, owner: pieces.canopy, r: pieces.canopyR,',
  '      bottom: row.fy + row.h, top: row.fy + pieces.fullH, hitT: 0, nextHit: null };',
  '  }',
  '}',
  'function splitCanopy(holder, row, seedPhase, ownedSource, geometries) {',
  '  var matrix = mesh.matrixWorld.elements;',
  '  parts.canopyR = Math.max(whCanopyExtent(attr.position.array, splitY) *',
  '    Math.sqrt(matrix[0] * matrix[0] + matrix[10] * matrix[10]), row.r);',
  '  return parts;',
  '}',
  'RegionManager.prototype.tickOccluderDissolve = function (blocker, target, dx, dy, dz, hitT, dt) {',
  '  var hit = blocker && region && region.byIndex[blocker.index];',
  '  if (hit) dsWantRow(this, hit, regionId);',
  '  var band = this.overheadHit;',
  '  this.overheadHit = null;',
  '  while (band) {',
  '    if (DISSOLVE.overheadHide) {',
  '      dsWantRow(this, band.entry, regionId);',
  '      dsWantPeers(this, band.entry, regionId, target, dx, dy, dz, band.hitT, band.r, true);',
  '    }',
  '    var nextHit = band.nextHit;',
  '    band = nextHit;',
  '  }',
  '  var span = owner.state === DS_HIDE ? 1 : 1 - DISSOLVE.dissolveAlpha;',
  '};',
  'function dsBoundary(owner, state) { return state; }',
  'function dsRegionDisposed(rm, regionId) { return regionId; }',
  'function dsOpacity(owner, value) { return value; }',
  'function dsInstallPieces(mesh, geo, partition, seedPhase, ownedSource, geometries) { return 1; }',
  'function whCanopyPartition(pos, nor, uv, splitY) { return splitY; }'
].join('\n');

var BAD = GOOD
  .replace('  if (hit) dsWantRow(this, hit, regionId);',
    '  if (hit) dsWant(this, hit.owner, regionId, state);')
  .replace('      dsWantRow(this, band.entry, regionId);',
    '      dsWant(this, band.owner, regionId, DS_HIDE);')
  .replace('band.hitT, band.r, true', 'band.hitT, band.entry.row.r, true')
  .replace('  var pr = overhead ? band.r : row.r;',
    '  var pr = row.r;')
  .replace('  if (dx * dx + dz * dz <= pr * pr) dsWantRow(rm, hit, regionId);',
    '  if (dx * dx + dz * dz <= pr * pr) dsWant(rm, overhead ? band.owner : hit.owner, regionId, 2);');

var PJ_FIXTURE = 'function cpCaptureOverhead(bands, x, y, z, padding, t) {\n' +
  '  var reach = (band.r || row.r * (CFG.occluderDissolve.overheadBandSpread || 3.0)) + padding;\n}';

var mode = process.argv[2] || '/tmp/wh-worldfeat';
if (mode === '--selftest') {
  console.log('SECTION selftest: conformant fixture must PASS');
  var okGood = suite(GOOD, PJ_FIXTURE, null, 'GOOD fixture');
  failures = [];
  console.log('SECTION selftest: mutated fixture must FAIL');
  var okBad = suite(BAD, PJ_FIXTURE, null, 'BAD fixture');
  var discriminated = okGood === true && okBad === false;
  console.log('DISCRIMINATION-' + (discriminated ? 'OK' : 'FAIL') +
    '  (good=' + okGood + ' bad=' + okBad + ')');
  console.log('SELFTEST-' + (discriminated ? 'OK' : 'FAIL'));
  process.exit(discriminated ? 0 : 1);
}

var ROOT = mode;
var rm = fs.readFileSync(path.join(ROOT, 'prototype/js/region-manager.js'), 'utf8');
var pj = fs.readFileSync(path.join(ROOT, 'prototype/js/player.js'), 'utf8');
var okTree = suite(rm, pj, PINS, 'tree (region-manager.js + player.js)');
console.log('STRUCT-' + (okTree ? 'OK' : 'FAIL'));
process.exit(okTree ? 0 : 1);
```

Run: `node /tmp/p17/p17-a10-struct-probe.js --selftest` → `DISCRIMINATION-OK`, `SELFTEST-OK`
Run: `node /tmp/p17/p17-a10-struct-probe.js /tmp/wh-worldfeat` → `STRUCT-OK` (H0..H16 all OK)

### 11.7 Instrument liveness record (authoring, parent `6059a98` + a conformant fixture)

```bash
mkdir -p /tmp/p17
# paste each §11.4-§11.6 body between the heredoc marker of the same name
cat > /tmp/p17/p17-a10-extent-probe.js <<'A10_F_EOF'
… §11.4 …
A10_F_EOF
cat > /tmp/p17/p17-a10-reach-probe.js  <<'A10_G_EOF'
… §11.5 …
A10_G_EOF
cat > /tmp/p17/p17-a10-struct-probe.js <<'A10_H_EOF'
… §11.6 …
A10_H_EOF
node --check /tmp/p17/p17-a10-extent-probe.js
node --check /tmp/p17/p17-a10-reach-probe.js
node --check /tmp/p17/p17-a10-struct-probe.js
node /tmp/p17/p17-a10-extent-probe.js --selftest     # SELFTEST-OK
node /tmp/p17/p17-a10-reach-probe.js  --selftest     # SELFTEST-OK
node /tmp/p17/p17-a10-struct-probe.js --selftest     # DISCRIMINATION-OK / SELFTEST-OK
```

| instrument, against the A10-PARENT tree (`6059a98`) | output | reading |
|---|---|---|
| `node --check` ×3 (the probes) | exit 0 | instruments are syntactically clean |
| `p17-a10-extent-probe.js --selftest` | `SELFTEST-OK` (F1-F10 OK; extent `4.000000095367432` at `splitY` 4.5, the Float32-stored 3-4-5 hypotenuse) | the reference law runs |
| `p17-a10-extent-probe.js /tmp/wh-worldfeat` | `EXTRACT-FAIL`, exit 2 (anchor hits 0) | the hook is absent — the correct PRE-build state |
| `p17-a10-reach-probe.js --selftest` | `SELFTEST-OK` (R1-R9 OK) | the reference reach policy runs |
| `p17-a10-reach-probe.js /tmp/wh-worldfeat` | `REACH-FAIL`, exit 1 — R1/R2 FAIL, `band.r` hits in the span = 0 | the A9 reach ignores `band.r`: the defect, caught |
| `p17-a10-struct-probe.js --selftest` | `DISCRIMINATION-OK` (good=true bad=false), `SELFTEST-OK` | the engine passes a conformant source AND fails a mutated one |
| `p17-a10-struct-probe.js /tmp/wh-worldfeat` | `STRUCT-FAIL`, exit 1 — H0-H13 FAIL (H0: the `EXT`/`LOOK`/`ROW` anchors are absent; `canopyR` 0, `treeLook` 0, `dsWantRow` 0, `DS_HIDE` 5), H14/H15 and every H16 pin already OK | A10 is absent; the byte pins already hold |

**Satisfiability proof (no false-FAIL risk).** A conformant fixture was built
OUTSIDE the repo (`/tmp/p17_a10/sim`, a copy of the three files with the A10 shape
hand-applied per §11.2 — never touched in the worktree) and every instrument and
every shell pin was run against it: `EXTENT-OK`, `REACH-OK`, `STRUCT-OK` (H0-H16
all OK), and the shell set at exactly the counts stated above (marker 1, `canopyR`
2, `DS_HIDE` 3, `dsWantRow(` 4, `treeLook` 1/1/0, the A10 reach line 1 / the A9 line
0, `band.entry.row.r` 0, `keys=13 treeLook="alpha" dissolveAlpha=0.35 look="dither"`).
The check set is therefore **satisfiable and discriminating**: it passes a correct
A10 build and fails both the A10-parent tree and a mutated fixture.
The fixture's diff scale (reference only, not a condition): `region-manager.js`
≈ +43/−12, `player.js` +1/−1, `CONFIG.js` +1/−0.

### 11.8 THE W-CHECK TABLE — and the machine-decidable verdict rule

| id | name | pass condition |
|---|---|---|
| **W0** | FLOOR | S-A10-0 all as commented; the three probes `node --check` clean and all three `--selftest` runs `SELFTEST-OK` (`DISCRIMINATION-OK` for H) |
| **W1** | SCOPE FENCE | S-A10-1: exactly three modified code files, nothing else (a 4th file, a new asset, a `builds/` artefact = FAIL) |
| **W2** | CONFIG `treeLook` | S-A10-2: `keys=13 treeLook="alpha" dissolveAlpha=0.35 look="dither" spread=3`, the key once in CONFIG.js, **0** in player.js, `dissolveAlpha: 0.35` intact |
| **W3** | THE MEASUREMENT | S-A10-3 (marker 1, hook 1, 2 call-sites-worth, `Math.max(` ≥ 1) **+** probe F `PURITY-OK`+`EXTENT-OK` **+** H2/H3/H5 (one call site, the horizontal-scale read, the clamp) |
| **W4** | THE BAND'S `r` | S-A10-3 `r: pieces.canopyR` = 1 and `canopyR` = 2 **+** H4/H6 (the band literal carries `r`, nothing else) |
| **W5** | THE CAPTURE REACH | S-A10-4 **+** probe G `REACH-OK` (band.r preferred, absent/`0` fallback, gates preserved) |
| **W6** | BOTH OWNERS, ONE FADE | S-A10-5 **+** H8/H9/H10/H11 (router wants two owners under one resolved state; trunk-hit and overhead-hit both route the ROW; peer routes the row) |
| **W7** | THE ROW LOOK | S-A10-6 (resolver once, `DISSOLVE.treeLook` once, `DISSOLVE.look === 'hide'` once, `dissolveAlpha` 0.35) **+** H7 (veg→alpha, solid→dither) **+** H10 (no look assigned outside the resolver) |
| **W8** | `DS_HIDE` DORMANT | S-A10-6 (`DS_HIDE` = 3, the definition line byte-stable) **+** H11 (`DS_HIDE` = 0 inside the drain) **+** H13 (the three named sites); the child QUOTES them |
| **W9** | THE PEER REACH | S-A10-7 (`band.entry.row.r` = 0, `band.hitT, band.r, true` = 1, the ternary = 1) **+** H12; the §10 PARKED CANDIDATE is declared CLOSED in the run record |
| **W10** | THE A4 MACHINERY UNTOUCHED | H16.BOUNDARY + H16.OPACITY + H16.ONBEFORECOMPILE (rm still 4) **+** S-A10-9's `onBeforeCompile` added-lines = 0 |
| **W11** | A9 CARRY-OVERS | S-A10-8 all as commented (§8 parked pair = 2, the two live-handle resolves, the A9 alias ban = 0, its R-A10-R7 mirror = 0, `WH_P1_7_SPLIT_HOOK` still 1) |
| **W12** | HOUSE STYLE / ZERO-ALLOC | S-A10-9's two added-line censuses = 0 **+** H14 (the measurement in no frame path) |
| **W13** | BYTE PINS | S-A10-10: `game.js` + `index.html` diffs EMPTY at the two frozen sha256s **+** `NODECHECK-OK` |
| **W14** | LIFECYCLE UNCHANGED | H16.DISPOSE / H16.PIECES / H16.PARTITION byte-stable (the split's dispose + geometry paths are not re-authored) |
| **W15** | playtest acceptance | **SKIP** — pre-consented (spec §0/§4, §5): Nicko's playtest is the bar; no harness, no browser |

**THE VERDICT RULE (machine-decidable, no discretion).**

```
W0..W14 are BLOCKING. W15 is the ONLY pre-consented SKIP.
VERDICT = PASS  iff every W0..W14 reports PASS and W15 reports SKIP.
Any single FAIL  =>  VERDICT: FAIL, with every failed id listed and its
                     offending line QUOTED (never a line number alone, §5).
A check is decided by ITS instrument. Replacing probe F/G/H with an
"equivalent-looking" grep, or re-deriving a pinned number, is a FAIL of that
check (the §10 erratum law: "the grep set above is the only detector").
A check that fails twice: STOP and hand the exact error to IO (§5); never
iterate a third time without IO. Git stays READ-ONLY; no game, no browser, no
harness (§0).
```

### 11.9 CLOSING VERDICT JSON TEMPLATE (binding the five tree hashes)

The verdict child fills this in verbatim. The **two** unchanged files carry
absolute hashes (they are frozen); the **three** touched files carry the hashes
the child measures on the built tree.

```json
{
  "gate": "P1-7 overhead canopy — AMENDMENT A10 (whole-tree fade), closing verdict run",
  "validator": "testerbot",
  "amendment": "A10",
  "verdict": "<PASS | FAIL>",
  "counts": { "checks_total": 16, "blocking": 15, "pass": "<n>", "fail": "<n>", "skip": 1, "skip_ids": ["W15"] },
  "repo": "/tmp/wh-worldfeat",
  "branch": "feat/world-visuals",
  "head": "<git rev-parse HEAD>",
  "a10_parent": "6059a98",
  "parent_tree_sha256": {
    "prototype/js/region-manager.js": "2db5b4c038305fca7fdb59b177b5349ef4eebcb5effa72ccd0ad53bca5d6118f",
    "prototype/js/player.js": "2c4d589ddb342f27327ca96244e8111cd26b43556d46ddbea663e3412d13ba17",
    "prototype/js/CONFIG.js": "05a413963af1c49d159333810b7134a8aff7e68348f76b4c30aa877f0741d8aa"
  },
  "tree_sha256": {
    "prototype/js/region-manager.js": "<measured>",
    "prototype/js/player.js": "<measured>",
    "prototype/js/CONFIG.js": "<measured>",
    "prototype/js/game.js": "d3eb64994e21e885fb401aa734ef93558ea0416d61e24758ed80ec681e51148c",
    "prototype/index.html": "09530cf87cc41092bd0c4887ea7d8c8f822cf41b35281f3875437053aeec2b"
  },
  "tree_bytes_lines": {
    "prototype/js/region-manager.js": { "lines": "<n>", "bytes": "<n>" },
    "prototype/js/player.js": { "lines": "<n>", "bytes": "<n>" },
    "prototype/js/CONFIG.js": { "lines": "<n>", "bytes": "<n>" },
    "prototype/js/game.js": { "lines": 3760, "bytes": 172049 },
    "prototype/index.html": { "lines": 88, "bytes": 3938 }
  },
  "diff_numstat": { "prototype/js/CONFIG.js": ["<+>", "<->"], "prototype/js/player.js": ["<+>", "<->"], "prototype/js/region-manager.js": ["<+>", "<->"] },
  "probes": {
    "path": "/tmp/p17",
    "node_check": "<n>/<n> exit 0",
    "extent": "<SELFTEST-OK | EXTENT-OK / PURITY-OK>",
    "reach": "<SELFTEST-OK | REACH-OK>",
    "struct": "<SELFTEST-OK / DISCRIMINATION-OK | STRUCT-OK>",
    "hook_sha256": "<sha256 of the extracted whCanopyExtent span>"
  },
  "pinned_numbers": {
    "occluderDissolve_keys": 13,
    "treeLook": "alpha",
    "dissolveAlpha": 0.35,
    "overheadBandSpread": 3.0,
    "dsHidden_sites": ["constant line", "dsRowLook 'hide' arm", "the ramp span"],
    "dsWantRow_call_sites": 3,
    "peer_reach": "band.r for overhead peers"
  },
  "deviations": ["<every extra hunk, every disclosure per R-A10-R10, or 'none'>"],
  "next": "IO owns commit + push of the three files, the valspec state-line flip, and the v8-playable rebuild; Nicko owns playtest acceptance (W15)."
}
```

---

VERDICT: PASS
(the A10 state line — the POST-BUILD verdict child flips THIS line to
`VERDICT: PASS` or `VERDICT: FAIL`. The two earlier `^VERDICT: ` lines — §5's
report specimen and §8's P1-7 state line — stay untouched: §8 remains the state
line of the P1-7/A9 rounds, this one is the state line of A10.)

## 12. A10 CLOSING VERDICT BINDING (IO gate order 4, 2026-12-25)

Executed verbatim by Testerbot at the built tree; W0-W14 PASS, W15 SKIP
(pre-consented); 39/39 pinned greps independently recounted; the yaw-formula
disclosure ruled a sanctioned live-coverage limit per section 11.2 pins; the
committed bytes (bb5ad4f/775ab90) hash-identical to the measured content.

```json
{
  "gate": "P1-7 overhead canopy — AMENDMENT A10 (whole-tree fade), closing verdict run",
  "validator": "testerbot",
  "amendment": "A10",
  "verdict": "PASS",
  "counts": { "checks_total": 16, "blocking": 15, "pass": 15, "fail": 0, "skip": 1, "skip_ids": ["W15"] },
  "repo": "/tmp/wh-worldfeat",
  "branch": "feat/world-visuals",
  "head": "7135ed4abd4c207cb03c51d8552824d223789ae6",
  "head_after_run": "775ab908fb96ec4095e06e64ce7464016678800a",
  "head_note": "measured at 7135ed4 (docs tip, worktree carrying the build); IO committed bb5ad4f + 775ab90 after the checks finished and the three committed blobs hash identically to tree_sha256 below, with game.js/index.html unchanged",
  "a10_parent": "6059a98",
  "parent_tree_sha256": {
    "prototype/js/region-manager.js": "2db5b4c038305fca7fdb59b177b5349ef4eebcb5effa72ccd0ad53bca5d6118f",
    "prototype/js/player.js": "2c4d589ddb342f27327ca96244e8111cd26b43556d46ddbea663e3412d13ba17",
    "prototype/js/CONFIG.js": "05a413963af1c49d159333810b7134a8aff7e68348f76b4c30aa877f0741d8aa"
  },
  "tree_sha256": {
    "prototype/js/region-manager.js": "a71cf0979c5776806ad5df4838a7ff6158965bacc8a33ae68bd82ec709bfc491",
    "prototype/js/player.js": "ce510d490e2e72703a84f5d3e3a6f34104f78ff7c16710ee2ca44485a4a61909",
    "prototype/js/CONFIG.js": "ac184196eff661cbba327304de41b9799bc2e4c1265577cabb955632e224a412",
    "prototype/js/game.js": "d3eb64994e21e885fb401aa734ef93558ea0416d61e24758ed80ec681e51148c",
    "prototype/index.html": "09530cf87cc41092bd0c4887ea7d8c8f822cf41b35281f3875437053aeceec2b"
  },
  "tree_bytes_lines": {
    "prototype/js/region-manager.js": { "lines": 3474, "bytes": 160260 },
    "prototype/js/player.js": { "lines": 2768, "bytes": 125913 },
    "prototype/js/CONFIG.js": { "lines": 5511, "bytes": 372652 },
    "prototype/js/game.js": { "lines": 3760, "bytes": 172049 },
    "prototype/index.html": { "lines": 88, "bytes": 3938 }
  },
  "diff_numstat": { "prototype/js/CONFIG.js": [1, 0], "prototype/js/player.js": [1, 1], "prototype/js/region-manager.js": [40, 16] },
  "probes": {
    "path": "/tmp/p17",
    "node_check": "3/3 exit 0",
    "extent": "SELFTEST-OK | PURITY-OK / EXTENT-OK",
    "reach": "SELFTEST-OK | REACH-OK",
    "struct": "SELFTEST-OK / DISCRIMINATION-OK | STRUCT-OK",
    "hook_sha256": "e0538456986eb5ca2f0e4b5bee717dbb71aae1d2845d5624ceadde77c75bb58b"
  },
  "pinned_numbers": {
    "occluderDissolve_keys": 13,
    "treeLook": "alpha",
    "dissolveAlpha": 0.35,
    "overheadBandSpread": 3.0,
    "dsHidden_sites": ["constant line", "dsRowLook 'hide' arm", "the ramp span"],
    "dsWantRow_call_sites": 3,
    "peer_reach": "band.r for overhead peers"
  },
  "deviations": [
    "None beyond disclosure. Builder flag re-checked: the pinned sqrt(matrix[0]^2+matrix[10]^2) is yaw-dependent (sqrt(2)*|cos yaw|*scale) and the row.r clamp set canopyR on 17 of 237 configured veg rows — this matches valspec section 11 R-A10-R2/R-A10-R10(iii) as written; disclosed for IO, not scored.",
    "S-A10-1 numstat is +40/-16 vs the authoring reference scale ~+43/-12 (section 11.3 marks that line NOT a pass condition).",
    "S-A10-0 git status --porcelain shows the three built files modified plus the untracked scratch report; its 'code: EMPTY' comment is an authoring-time parent-tree pin that no compliant post-build (Devbot may not commit) can reproduce.",
    "dsWantRow gates the canopy owner on DISSOLVE.overheadHide to preserve the V15 B5 kill switch (function body is Devbot's freedom per R-A10-R1).",
    "The A9 'owner.overhead -> DISSOLVE.overheadOpacity' ramp override was removed: that line was the V13 DS_HIDE hide routing superseded by W6/W7 (section 11.0.1); overheadOpacity stays a verified CONFIG pin.",
    "Peer reach now uses band.r (R-A10-R10(iv)): neighbours fade in leaf-bloom clusters, not trunk discs; section 10 parked candidate CLOSED.",
    "R-A10-R10(i)/(ii): local XZ origin assumed to be the row axis (11 GLBs checked, none displaced); no projected geometry refusals; unsplit veg rows still have no band and cannot fade."
  ],
  "next": "IO owns commit + push of the three files, the valspec state-line flip, and the v8-playable rebuild; Nicko owns playtest acceptance (W15)."
}
```
