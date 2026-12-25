# CC-ND1 + RB1 — Devbot build evidence

Gate 3 build against `bc05a46` (amended spec); CONFIG baseline is byte-identical
at `775ab90`, `13479d4`, `75ca490`, and `bc05a46`. The independent verdict stays
with Testerbot. The only changed tracked file is `prototype/js/CONFIG.js`;
`game.js`, `index.html`, the tracked bundle, all other source files, and the
frozen WD1/ED1 tools are unchanged. No staging, commit, push, browser, game
harness, or release flip. Read-only Git commands supplied the required scope evidence.

## Check ledger

| Check | Build self-evidence |
|---|---|
| V-0 | Clean entry at `75ca490`; clean amended tip `bc05a46` before edits. CONFIG baseline digest unchanged; bundle marker baselines 0/0. |
| V-1 | Exact v8 build command in an isolated snapshot of the worktree inputs (source fence): exit 0. ND1 17 and RB1 12 distinct marker lines; one marker per contributor. Repo bundle left byte-identical. |
| V-2 | 42 added lines, 0 deletions, three appends at original lines 766/1326/1356; exact shapes/row families, comma-first spawn continuation, anchors and full pin comparison passed. |
| V-3 | All protected file and block bytes unchanged; 10 file digests match. Region J has a pre-existing quoted digest discrepancy (below); byte equality to all baselines verified. |
| V-4 | `node --check` 7/7 OK; scratch seat probe syntax also OK. |
| V-5 | Seven existing asset keys verified, zero substitutions. Six unchanged node types; only ND1 bonePile nodes. Enemy rotspawn definition and gather tables unchanged. |
| V-6 | wolfPacks hash matches. Census: 30 file wolf lines / 28 C wolf rows; packId 30, north 6, id north 2. Whole-file byte reconstruction preserves every patrol row. |
| V-7 | CONFIG only tracked diff; save diff 0, index empty, sibling hashes unchanged. Untracked files only the audit files and reports in the fence. |
| V-8 | Both geometry matrices cleared (exit 0); census 234 props / 16 nodes / 55 enemies / 28 wolves / 7 fires / 9 roads / 56 waypoints before this round. |
| V-9 | `WH_GROUND.has` true; landed coordinates match all 25 pins, all inside height/slope bounds; maximum 1 m grades ND1 5.32°, RB1 6.87° (exit 0). |
| V-10 | Three `rotspawn` rows and no others, C indices 55–57. Minimum mutual 5.78 m, maximum from site 3.94 m, site inside their triangle. |
| V-11 | No warm-accent/light/color matches (expected grep exit 1); both prop banners cite `concept-05-night-ambush`. |
| V-12 | Required report and scratch tools delivered; full verbatim evidence and numbered disclosures below. |
| V-13 | Independent adjudication not issued by Devbot. Runtime play/loot/performance not exercised. |

### Baseline discrepancy for Testerbot (V-3.4)

Using the valspec's delimiter method (from `regionJ` to just before `regionK`),
`775ab90`, `13479d4`, amended HEAD, and the working copy all give
`33dff114e282bb11051a9ad9dd6a69039f3057bf8c35cf03a27eb7cbb6a761b5`.
The valspec quotes `b7527fd2e3a8f91d285ef8cb71cefbe5ad7b56a0bc2dc6a7b29d9a55cb75fd38`.
The literal quoted J pin does not match; Region J is byte-identical to the
specified baseline, including its enemies. No spec, probe command or Region J
source was edited to reconcile the mismatch.

## Site search and disclosures

- **XD-1 / N-1 (now spec amendment `bc05a46`):** the old ND1 band overlaps the
  northRoad and the exclusion disc of `(-30,-548)`. Exact 0.1 m lattice scan
  found zero suitable centres; the selected site is on the permitted west shelf.
- **XD-2:** RB1 uses `(52.5,-315.0)` inside the amended pocket rather than the
  reference centre `(52.5,-318.0)`; the audit screened all rows, not just centres.
- **XD-3:** final positions/rotations use the rotated ED1 family and the compact
  CC-C8-inspired kit shown below. The ND1 northward mouth keeps its tallest tree
  in the middle; its east side opens toward north-pack territory.
- **XD-5 / XD-7:** marker counts are 17/12, on separate banners and individual
  rows, with at most one hit per source line.
- **XD-9 / N-2:** `blightcap` is a manifest prop, not one of the six gather node
  types. Both fungal clusters are dressing only. No RB1 gather row or rot-silk
  economy change.
- **XD-10 / XD-11:** `layout_pins.json` mirrors the landed rows, including yaw,
  scale and prose. Spawn zones are comment-only; there are no per-row overrides.
- No remaining layout, census or rounding departures. The V-3 baseline pin
  discrepancy is separate from expected-class build deviations.

The adapted scanner filters centres, solves rotated templates at 0.1 m authored
precision against the full G-family, then checks centre and every proposed row
using the same ±0.5 m WH_GROUND differences as the landed probe. It showed the
same result before and after landing with the corrected full baseline census:

```text
N-1 original ND1 band: 0/105651 compliant; best margin -4.41 m at (-35.0, -568.0); wolf/waypoint gap 20.59 m, road-edge gap 30.17 m
RB1 original band: 652/22701 centre candidates before terrain
ND1: 5642 centres, 7491 cleared layouts before terrain, 3894 after terrain
ND1: selected (-108.0, -519.4), yaw 155 deg, tightest margin 0.08 m, max slope incl. center 5.32 deg
RB1: 652 centres, 269 cleared layouts before terrain, 130 after terrain
RB1: selected (52.5, -315.0), yaw 270 deg, tightest margin 0.55 m, max slope incl. center 6.87 deg
```

## Pinned layouts

### ND1 — centre `(-108.0, -519.4)`

| Surface | Asset/type | x | z | rotY | Scale | Row comment |
|---|---|---:|---:|---:|---:|---|
| props | `deadTree` | -102.3 | -522.2 | 2.02 | 1.70 | thicket mouth left |
| props | `deadTree` | -108.2 | -526.1 | 2.32 | 1.90 | thicket mouth mid (tallest, the mouth's gate) |
| props | `deadTree` | -112.2 | -526.9 | 3.11 | 1.40 | thicket mouth right |
| props | `mossBoulder` | -114.2 | -517.9 | 3.51 | 1.80 | rim rear right |
| props | `mossBoulder` | -109.1 | -512.2 | 4.81 | 2.00 | rim rear |
| props | `mossBoulder` | -114.3 | -522.4 | 1.02 | 1.30 | rim right |
| props | `skullPile` | -104.7 | -514.6 | 3.01 | 1.20 | larder pile 1 |
| props | `skullPile` | -102.1 | -515.5 | 5.51 | 1.00 | larder pile 2 |
| props | `buriedCoffin` | -102.9 | -511.5 | 3.91 | 1.60 | larder: the past victim's cache |
| props | `rubblePile` | -102.6 | -519.1 | 1.52 | 1.10 | chewed earth left |
| props | `rubblePile` | -98.6 | -520.6 | 3.61 | 1.00 | chewed earth outer left |
| nodes | `bonePile` | -110.9 | -509.7 | — | — | larder cache by the rim boulders |
| nodes | `bonePile` | -98.9 | -514.1 | — | — | larder cache by the coffin |
| nodes | `bonePile` | -118.1 | -521.4 | — | — | outer scatter |
| nodes | `bonePile` | -107.9 | -530.4 | — | — | thicket mouth approach |

### RB1 — centre `(52.5, -315.0)`

| Surface | Asset/type | x | z | rotY | Scale | Row comment |
|---|---|---:|---:|---:|---:|---|
| props | `stoneSteps` | 47.2 | -315.0 | 4.71 | 1.10 | nest mouth |
| props | `skullPile` | 56.0 | -319.0 | 5.26 | 1.10 | carrion cache |
| props | `blightcap` | 58.5 | -316.6 | 5.71 | 1.40 | fungal cluster left |
| props | `blightcap` | 58.5 | -313.4 | 1.08 | 1.60 | fungal cluster right |
| props | `rubblePile` | 56.0 | -311.0 | 2.73 | 1.15 | nest bank rubble |
| props | `deadTree` | 52.0 | -321.8 | 4.18 | 1.60 | shelter arch left |
| props | `deadTree` | 52.0 | -308.2 | 5.16 | 1.70 | shelter arch right |
| enemies | `rotspawn` | 55.3 | -315.0 | — | — | brood guard 1 (rear) |
| enemies | `rotspawn` | 50.7 | -318.5 | — | — | brood guard 2 (left) |
| enemies | `rotspawn` | 50.7 | -311.5 | — | — | brood guard 3 (right) |

## `git diff --stat`

```text
 prototype/js/CONFIG.js | 42 ++++++++++++++++++++++++++++++++++++++++++
 1 file changed, 42 insertions(+)
```

## Verbatim check output, marker ledgers, clearance and terrain matrices

Only the final shell exit is shown for each command block; the empty staged-entry and palette greps intentionally return 1.

```text
## V-0 live baseline
775ab90 ac184196eff661cbba327304de41b9799bc2e4c1265577cabb955632e224a412
13479d4 ac184196eff661cbba327304de41b9799bc2e4c1265577cabb955632e224a412
75ca490 ac184196eff661cbba327304de41b9799bc2e4c1265577cabb955632e224a412
bc05a46 ac184196eff661cbba327304de41b9799bc2e4c1265577cabb955632e224a412
HEAD ac184196eff661cbba327304de41b9799bc2e4c1265577cabb955632e224a412
bc05a46fdcc136894c25e7c643da932a98f20295
Tracked bundle marker baseline: 0 0
## V-1 isolated bundle
## V-1 (last shell exit 0)
wrote /home/hermeswebui/.hermes/profiles/devbot/cache/scratch/cc-nd1-bundle-td1p88mh/prototype/builds/v8-playable.html 3731790 bytes
BUILD_EXIT=0
17
12

north_hollow_den: 17 distinct contributors
88622:      // north_hollow_den CC-ND1: the north pack's DEN SITE (doc 41 Family 1,
88629:      { asset: 'deadTree', x: -102.3, z: -522.2, rotY: 2.02, scale: 1.70 },   // north_hollow_den thicket mouth left
88630:      { asset: 'deadTree', x: -108.2, z: -526.1, rotY: 2.32, scale: 1.90 },   // north_hollow_den thicket mouth mid (tallest, the mouth's gate)
88631:      { asset: 'deadTree', x: -112.2, z: -526.9, rotY: 3.11, scale: 1.40 },   // north_hollow_den thicket mouth right
88632:      { asset: 'mossBoulder', x: -114.2, z: -517.9, rotY: 3.51, scale: 1.80 },   // north_hollow_den rim rear right
88633:      { asset: 'mossBoulder', x: -109.1, z: -512.2, rotY: 4.81, scale: 2.00 },   // north_hollow_den rim rear
88634:      { asset: 'mossBoulder', x: -114.3, z: -522.4, rotY: 1.02, scale: 1.30 },   // north_hollow_den rim right
88635:      { asset: 'skullPile', x: -104.7, z: -514.6, rotY: 3.01, scale: 1.20 },   // north_hollow_den larder pile 1
88636:      { asset: 'skullPile', x: -102.1, z: -515.5, rotY: 5.51, scale: 1.00 },   // north_hollow_den larder pile 2
88637:      { asset: 'buriedCoffin', x: -102.9, z: -511.5, rotY: 3.91, scale: 1.60 },   // north_hollow_den larder: the past victim's cache
88638:      { asset: 'rubblePile', x: -102.6, z: -519.1, rotY: 1.52, scale: 1.10 },   // north_hollow_den chewed earth left
88639:      { asset: 'rubblePile', x: -98.6, z: -520.6, rotY: 3.61, scale: 1.00 },   // north_hollow_den chewed earth outer left
88682:      // north_hollow_den CC-ND1: the den LARDER cache nodes (doc 41 Family 1;
88685:      { type: 'bonePile', x: -110.9, z: -509.7 },   // north_hollow_den larder cache by the rim boulders
88686:      { type: 'bonePile', x: -98.9, z: -514.1 },   // north_hollow_den larder cache by the coffin
88687:      { type: 'bonePile', x: -118.1, z: -521.4 },   // north_hollow_den outer scatter
88688:      { type: 'bonePile', x: -107.9, z: -530.4 },   // north_hollow_den thicket mouth approach
rot_brood_den: 12 distinct contributors
88057:      // rot_brood_den CC-RB1: three forest brood guards (concept-05-night-ambush).
88059:      ,{ type: 'rotspawn', x: 55.3, z: -315.0 },   // rot_brood_den brood guard 1 (rear)
88060:      { type: 'rotspawn', x: 50.7, z: -318.5 },   // rot_brood_den brood guard 2 (left)
88061:      { type: 'rotspawn', x: 50.7, z: -311.5 }   // rot_brood_den brood guard 3 (right)
88640:      // rot_brood_den CC-RB1: the rot brood's NEST SITE (doc 41 Family 1,
88645:      { asset: 'stoneSteps', x: 47.2, z: -315.0, rotY: 4.71, scale: 1.10 },   // rot_brood_den nest mouth
88646:      { asset: 'skullPile', x: 56.0, z: -319.0, rotY: 5.26, scale: 1.10 },   // rot_brood_den carrion cache
88647:      { asset: 'blightcap', x: 58.5, z: -316.6, rotY: 5.71, scale: 1.40 },   // rot_brood_den fungal cluster left
88648:      { asset: 'blightcap', x: 58.5, z: -313.4, rotY: 1.08, scale: 1.60 },   // rot_brood_den fungal cluster right
88649:      { asset: 'rubblePile', x: 56.0, z: -311.0, rotY: 2.73, scale: 1.15 },   // rot_brood_den nest bank rubble
88650:      { asset: 'deadTree', x: 52.0, z: -321.8, rotY: 4.18, scale: 1.60 },   // rot_brood_den shelter arch left
88651:      { asset: 'deadTree', x: 52.0, z: -308.2, rotY: 5.16, scale: 1.70 },   // rot_brood_den shelter arch right
## V-2 (last shell exit 0)
diff --git a/prototype/js/CONFIG.js b/prototype/js/CONFIG.js
index d7733e8..5e364bf 100644
--- a/prototype/js/CONFIG.js
+++ b/prototype/js/CONFIG.js
@@ -764,6 +764,11 @@ window.WH_CONFIG = {
       ,{ type: 'bandit', x: 56.5, z: -580.5 },   // redseam squatter 1 (CC-WM1)
       { type: 'bandit', x: 61.5, z: -580 },     // redseam squatter 2 (CC-WM1)
       { type: 'bandit', x: 59, z: -574.5 }      // redseam squatter 3 (CC-WM1)
+      // rot_brood_den CC-RB1: three forest brood guards (concept-05-night-ambush).
+      // Comma-first continuation keeps the prior spawn row byte-identical.
+      ,{ type: 'rotspawn', x: 55.3, z: -315.0 },   // rot_brood_den brood guard 1 (rear)
+      { type: 'rotspawn', x: 50.7, z: -318.5 },   // rot_brood_den brood guard 2 (left)
+      { type: 'rotspawn', x: 50.7, z: -311.5 }   // rot_brood_den brood guard 3 (right)
     ],
     // CC-C3 ANCIENT FOREST (R-62.6, io/missions/2026-10-07-cc-c3-ancient-forest.md):
     // hand-placed rows, no runtime random. CC-C2's 120-tree 8-10 band is
@@ -1324,6 +1329,36 @@ window.WH_CONFIG = {
       { asset: 'treeStump', x: 66.5, z: -573, rotY: 5.8, scale: 1.20 },   // redseam clearing stump E (CC-WM1)
       { asset: 'deadTree', x: 47, z: -585, rotY: 2.4, scale: 1.60 },      // redseam scar-lip leaner SW (CC-WM1)
       { asset: 'deadTree', x: 68, z: -578, rotY: 5.9, scale: 1.40 },      // redseam scar-lip leaner E (CC-WM1)
+      // north_hollow_den CC-ND1: the north pack's DEN SITE (doc 41 Family 1,
+      // L9; io/specs/cc-nd1-rb1-dens-spec.md; art anchor
+      // concept-05-night-ambush - moonlit hollow, indigo/charcoal base, NO new
+      // warm accents: den dressing = bone/bare-earth neutrals). Hollow center
+      // (-108.0,-519.4) on the amended west shelf beside the unchanged patrol loop.
+      // Thicket mouth arc (3 deadTree, NE-facing) / hollow rim (3 mossBoulder) /
+      // the LARDER (2 skullPile + buriedCoffin) / chewed earth (2 rubblePile).
+      { asset: 'deadTree', x: -102.3, z: -522.2, rotY: 2.02, scale: 1.70 },   // north_hollow_den thicket mouth left
+      { asset: 'deadTree', x: -108.2, z: -526.1, rotY: 2.32, scale: 1.90 },   // north_hollow_den thicket mouth mid (tallest, the mouth's gate)
+      { asset: 'deadTree', x: -112.2, z: -526.9, rotY: 3.11, scale: 1.40 },   // north_hollow_den thicket mouth right
+      { asset: 'mossBoulder', x: -114.2, z: -517.9, rotY: 3.51, scale: 1.80 },   // north_hollow_den rim rear right
+      { asset: 'mossBoulder', x: -109.1, z: -512.2, rotY: 4.81, scale: 2.00 },   // north_hollow_den rim rear
+      { asset: 'mossBoulder', x: -114.3, z: -522.4, rotY: 1.02, scale: 1.30 },   // north_hollow_den rim right
+      { asset: 'skullPile', x: -104.7, z: -514.6, rotY: 3.01, scale: 1.20 },   // north_hollow_den larder pile 1
+      { asset: 'skullPile', x: -102.1, z: -515.5, rotY: 5.51, scale: 1.00 },   // north_hollow_den larder pile 2
+      { asset: 'buriedCoffin', x: -102.9, z: -511.5, rotY: 3.91, scale: 1.60 },   // north_hollow_den larder: the past victim's cache
+      { asset: 'rubblePile', x: -102.6, z: -519.1, rotY: 1.52, scale: 1.10 },   // north_hollow_den chewed earth left
+      { asset: 'rubblePile', x: -98.6, z: -520.6, rotY: 3.61, scale: 1.00 },   // north_hollow_den chewed earth outer left
+      // rot_brood_den CC-RB1: the rot brood's NEST SITE (doc 41 Family 1,
+      // CC-C8 den kit; io/specs/cc-nd1-rb1-dens-spec.md; art anchor
+      // concept-05-night-ambush - indigo/charcoal, stone/bone/fungus dressing).
+      // Hollow center (52.5,-315.0). Stone mouth, carrion cache, fungal clusters
+      // (dressing only), rubble bank and a two-tree shelter arch.
+      { asset: 'stoneSteps', x: 47.2, z: -315.0, rotY: 4.71, scale: 1.10 },   // rot_brood_den nest mouth
+      { asset: 'skullPile', x: 56.0, z: -319.0, rotY: 5.26, scale: 1.10 },   // rot_brood_den carrion cache
+      { asset: 'blightcap', x: 58.5, z: -316.6, rotY: 5.71, scale: 1.40 },   // rot_brood_den fungal cluster left
+      { asset: 'blightcap', x: 58.5, z: -313.4, rotY: 1.08, scale: 1.60 },   // rot_brood_den fungal cluster right
+      { asset: 'rubblePile', x: 56.0, z: -311.0, rotY: 2.73, scale: 1.15 },   // rot_brood_den nest bank rubble
+      { asset: 'deadTree', x: 52.0, z: -321.8, rotY: 4.18, scale: 1.60 },   // rot_brood_den shelter arch left
+      { asset: 'deadTree', x: 52.0, z: -308.2, rotY: 5.16, scale: 1.70 },   // rot_brood_den shelter arch right
     ],
     // west_hollow_den CC-WD1: the den LARDER cache nodes (doc 41 Family 1: the
     // den's loot identity is what the beast ate; CONFIG.gather bonePile, boneShard
@@ -1354,6 +1389,13 @@ window.WH_CONFIG = {
       { type: 'ironVein', x: 57, z: -584 },      // CC-WM1 redseam vein 6 (S bowl lip)
       { type: 'ironVein', x: 51.5, z: -581.5 },  // CC-WM1 redseam vein 7 (SW bowl lip)
       { type: 'ironVein', x: 50, z: -574 },      // CC-WM1 redseam vein 8 (W bowl floor)
+      // north_hollow_den CC-ND1: the den LARDER cache nodes (doc 41 Family 1;
+      // concept-05-night-ambush; CONFIG.gather bonePile, boneShard x2,
+      // respawn 150 - SAME type, no new node type, no new item, no new recipe).
+      { type: 'bonePile', x: -110.9, z: -509.7 },   // north_hollow_den larder cache by the rim boulders
+      { type: 'bonePile', x: -98.9, z: -514.1 },   // north_hollow_den larder cache by the coffin
+      { type: 'bonePile', x: -118.1, z: -521.4 },   // north_hollow_den outer scatter
+      { type: 'bonePile', x: -107.9, z: -530.4 },   // north_hollow_den thicket mouth approach
     ],
     // CC-C8 ROT MOTHER'S DOORWAY dressing (sec 1-2; region-manager buildRegion
     // -> WH_Enemy.buildRotStains). The CC-C7 pool / light / fog rows MOVED into
0
5:@@ -764,6 +764,11 @@ window.WH_CONFIG = {
17:@@ -1324,6 +1329,36 @@ window.WH_CONFIG = {
54:@@ -1354,6 +1389,13 @@ window.WH_CONFIG = {

## V-3 (last shell exit 0)
== prototype/js/gather.js
0
== prototype/js/game.js
0
== prototype/js/assets.js
0
== prototype/js/region-manager.js
0
== prototype/js/region-defs.js
0
== prototype/js/save.js
0
== prototype/js/enemy.js
0
== prototype/js/wh-ground.js
0
== prototype/js/player.js
0
== prototype/index.html
0
492d6337061244362be39809d1f71dc5a5cb306a6a32e5394c6e9a766fbbf6ea  prototype/js/gather.js
d3eb64994e21e885fb401aa734ef93558ea0416d61e24758ed80ec681e51148c  prototype/js/game.js
9f86327d83cf5cc5c232f9d2351a2f87d028d0020d37bad4e6f34ba03f9037df  prototype/js/assets.js
09530cf87cc41092bd0c4887ea7d8c8f822cf41b35281f3875437053aeceec2b  prototype/index.html

## V-4 (last shell exit 0)
CONFIG.js OK
gather.js OK
game.js OK
save.js OK
region-manager.js OK
region-defs.js OK
assets.js OK

## V-5 (last shell exit 0)
type: 'rotspawn'
type: 'rotspawn'
type: 'rotspawn'
asset: 'deadTree'
asset: 'deadTree'
asset: 'deadTree'
asset: 'mossBoulder'
asset: 'mossBoulder'
asset: 'mossBoulder'
asset: 'skullPile'
asset: 'skullPile'
asset: 'buriedCoffin'
asset: 'rubblePile'
asset: 'rubblePile'
asset: 'stoneSteps'
asset: 'skullPile'
asset: 'blightcap'
asset: 'blightcap'
asset: 'rubblePile'
asset: 'deadTree'
asset: 'deadTree'
type: 'bonePile'
type: 'bonePile'
type: 'bonePile'
type: 'bonePile'
21:    buriedCoffin: 'art-direction/3d/assets/graveyard/buried-coffin-pixelated.glb',
32:    deadTree: 'art-direction/3d/assets/biome_library/m18-dead-tree-pixelated.glb',
64:    mossBoulder: 'art-direction/3d/assets/biome_library/m9-pixelated.glb',
68:    // CC-C8 den furniture: the EXISTING m14 blightcap (5,786 tris) + the crypt
70:    blightcap: 'art-direction/3d/assets/biome_library/m14-blightcap-pixelated.glb',
71:    stoneSteps: 'art-direction/3d/assets/crypt/stone-steps-pixelated.glb',
72:    skullPile: 'art-direction/3d/assets/crypt/skull-pile-pixelated.glb',
99:    rubblePile: 'art-direction/3d/assets/church-kit/rubble-pile-pixelated.glb',
    herbBundle:
    deadwoodPile:
    mushroomCluster:
    graveMoss:
    bonePile:
      ,ironVein:
c31ad7e1609dc300af28ea7b4c57eb2b96cd6c962d6b179f6773aa175cb6708c  -

## V-6 (last shell exit 0)
2e2afb6097e39a166f58107231e3f74cfbdfe77f06e383a658db5b20a8dfd1bd  -
30
6
2

## V-7 (last shell exit 1)
 M prototype/js/CONFIG.js
?? scratch/cc_nd1_rb1/
 prototype/js/CONFIG.js | 42 ++++++++++++++++++++++++++++++++++++++++++
 1 file changed, 42 insertions(+)
0

## V-8 (last shell exit 0)
Census props/nodes/enemies/wolves/fires/roads/waypoints: 234 16 55 28 7 9 56
ND1 center (-108.0, -519.4); landed x/z cross-check: PASS
  G1 union → wolves: 73.60 m  >= 5  PASS
  G2 union → waypoints and wolves: 55.26 m  >= 25  PASS
  G3 union → fires: 26.77 m  >= 20  PASS
  G4 props → road edges: 93.39 m  >= 30  PASS
  G5a props → existing props: 14.01 m  >= 3  PASS
  G5b props → existing trees: 14.01 m  >= 4  PASS
  G5c props mutual: 2.75 m  >= 2.5  PASS
  G6a nodes → trees (old + new): 4.31 m  >= 4  PASS
  G6b nodes → other props (old + new): 3.08 m  >= 3  PASS
  G6c nodes mutual: 12.78 m  >= 6  PASS
  G6d nodes → site: 11.00 m  <= 12  PASS
  G7 union → C center: 196.65 m  <= 262  PASS
  Site → waypoints and wolves: 62.70 m  >= 25  PASS
  Site → road edges: 102.84 m  >= 30  PASS
  Union → player spawn: 428.05 m  >= 36  PASS
  Union → outcrop walking axis: 178.09 m  >= 6  PASS
  Site in amended envelope: inside  = inside  PASS
  G8 terrain: see seat_probe.js
RB1 center (52.5, -315.0); landed x/z cross-check: PASS
  G1 union → wolves: 55.78 m  >= 5  PASS
  G2 site → waypoints: 61.92 m  >= 60  PASS
  G2-lo union → waypoints: 55.32 m  >= 48  PASS
  G3 union → fires: 84.03 m  >= 20  PASS
  G4 props → road edges: 32.05 m  >= 30  PASS
  G5a props → existing props: 26.34 m  >= 25  PASS
  G5b spawns → existing props: 27.23 m  >= 25  PASS
  G5c props mutual: 3.20 m  >= 2.5  PASS
  G5d props → spawns: 3.55 m  >= 3  PASS
  G6a spawns mutual: 5.78 m  >= 5  PASS
  G6b spawns → site: 3.94 m  <= 24  PASS
  G6c site in spawn triangle: inside  = inside  PASS
  G6d props → site: 6.82 m  <= 12  PASS
  G6e union → existing caches: 191.38 m  >= 36  PASS
  G7 spawns → C center: 75.23 m  <= 253.5  PASS
  G7-r2 props → C center: 78.67 m  <= 262  PASS
  Site → all closed wolf loop segments: 61.92 m  >= 60  PASS
  Site and union → props incl. ND1: 26.34 m  >= 25  PASS
  Site and union → caches incl. ND1: 191.38 m  >= 36  PASS
  Site → road edges: 36.99 m  >= 30  PASS
  Union → player spawn: 218.48 m  >= 36  PASS
  Union → outcrop walking axis: 68.25 m  >= 6  PASS
  Site in amended envelope: inside  = inside  PASS
  G8 terrain: see seat_probe.js
RESULT: CLEARED

## V-9 (last shell exit 0)
WH_GROUND.has(forest_of_the_old_king) = true
ND1 pin cross-check: PASS (15 rows)
PASS deadTree      (-102.3,-522.2) y=0.91 m slope1m=2.45 deg
PASS deadTree      (-108.2,-526.1) y=0.57 m slope1m=1.42 deg
PASS deadTree      (-112.2,-526.9) y=0.55 m slope1m=1.50 deg
PASS mossBoulder   (-114.2,-517.9) y=0.49 m slope1m=0.87 deg
PASS mossBoulder   (-109.1,-512.2) y=0.63 m slope1m=1.16 deg
PASS mossBoulder   (-114.3,-522.4) y=0.50 m slope1m=1.90 deg
PASS skullPile     (-104.7,-514.6) y=0.71 m slope1m=5.32 deg
PASS skullPile     (-102.1,-515.5) y=0.75 m slope1m=2.71 deg
PASS buriedCoffin  (-102.9,-511.5) y=0.50 m slope1m=4.19 deg
PASS rubblePile    (-102.6,-519.1) y=1.01 m slope1m=1.20 deg
PASS rubblePile    (-98.6,-520.6) y=0.99 m slope1m=1.87 deg
PASS bonePile      (-110.9,-509.7) y=0.59 m slope1m=0.93 deg
PASS bonePile      (-98.9,-514.1) y=0.74 m slope1m=0.72 deg
PASS bonePile      (-118.1,-521.4) y=0.72 m slope1m=4.80 deg
PASS bonePile      (-107.9,-530.4) y=0.65 m slope1m=3.72 deg
RB1 pin cross-check: PASS (10 rows)
PASS rotspawn      (55.3,-315.0) y=3.04 m slope1m=6.27 deg
PASS rotspawn      (50.7,-318.5) y=3.17 m slope1m=1.89 deg
PASS rotspawn      (50.7,-311.5) y=3.07 m slope1m=6.04 deg
PASS stoneSteps    (47.2,-315.0) y=3.28 m slope1m=5.23 deg
PASS skullPile     (56.0,-319.0) y=3.40 m slope1m=3.81 deg
PASS blightcap     (58.5,-316.6) y=3.27 m slope1m=6.83 deg
PASS blightcap     (58.5,-313.4) y=2.86 m slope1m=5.63 deg
PASS rubblePile    (56.0,-311.0) y=2.62 m slope1m=6.21 deg
PASS deadTree      (52.0,-321.8) y=3.26 m slope1m=4.43 deg
PASS deadTree      (52.0,-308.2) y=2.74 m slope1m=6.87 deg
ND1 + RB1 SEAT: ALL 25 PASS

## V-10 (last shell exit 0)
+      ,{ type: 'rotspawn', x: 55.3, z: -315.0 },   // rot_brood_den brood guard 1 (rear)
+      { type: 'rotspawn', x: 50.7, z: -318.5 },   // rot_brood_den brood guard 2 (left)
+      { type: 'rotspawn', x: 50.7, z: -311.5 }   // rot_brood_den brood guard 3 (right)
3

## V-11 (last shell exit 1)

## Semantic assertions
CONFIG byte reconstruction PASS; old append lines 766/1326/1356 only; 0 deletions
Layout pins (including rotation, scale, comment), exact families and comma positions PASS
C enemies 55→58, old indices preserved; rotspawn 55/56/57; C props 234→252; C nodes 16→20
C wolf rows 28, file wolf lines 30, packId 30, north 6, id north 2; bonePile lines 24
EMPTY + pinned 492d6337061244362be39809d1f71dc5a5cb306a6a32e5394c6e9a766fbbf6ea  prototype/js/gather.js
EMPTY + pinned d3eb64994e21e885fb401aa734ef93558ea0416d61e24758ed80ec681e51148c  prototype/js/game.js
EMPTY + pinned 09530cf87cc41092bd0c4887ea7d8c8f822cf41b35281f3875437053aeceec2b  prototype/index.html
EMPTY + pinned 9f86327d83cf5cc5c232f9d2351a2f87d028d0020d37bad4e6f34ba03f9037df  prototype/js/assets.js
EMPTY + pinned a71cf0979c5776806ad5df4838a7ff6158965bacc8a33ae68bd82ec709bfc491  prototype/js/region-manager.js
EMPTY + pinned 461a8112a2063775b3bb99ab3821953cd737e2a603f0922ecad011caddf5e06b  prototype/js/region-defs.js
EMPTY + pinned 823fad17167c3bff2a5663bd3ba510867cdeb2bfe3a0682352492f1609574e11  prototype/js/save.js
EMPTY + pinned ef4e3c7717c5cea99a252cef63f06ab6d74a19f9cda6b0660b1117abe7ffa636  prototype/js/enemy.js
EMPTY + pinned f9775cb00f03ae36d5cd15c870de02b73f2ce46bcb34467fa230d4b0500aacb5  prototype/js/wh-ground.js
EMPTY + pinned ce510d490e2e72703a84f5d3e3a6f34104f78ff7c16710ee2ca44485a4a61909  prototype/js/player.js
Pinned wolfPacks: 2e2afb6097e39a166f58107231e3f74cfbdfe77f06e383a658db5b20a8dfd1bd
Pinned roads: 5c54220c8260afc4b8a2f4872928fa655c9b5fffa840ca9935d229efdae64994
Pinned gather_nodeTypes: c31ad7e1609dc300af28ea7b4c57eb2b96cd6c962d6b179f6773aa175cb6708c
Pinned enemy_rotspawn: 0daa4094aefd6d4e3e6b51f8206b353d39f5a50f361377b516e65ab495e01fc1
Pinned regionA (all bytes incl. enemies): e143106d4f6ee608313c02cfc48b4bf6a7916117c792639d5e5d240c8cd65924
Pinned regionB (all bytes incl. enemies): 13a9887d119b11414608d1a7872d9ebfbe90b40cecddba0a4ea3e817a3c4486a
Pinned regionD (all bytes incl. enemies): 3d280ee94d160202568a0412819c04cd45607bd170d48653d36255c34c6360db
Pinned regionE (all bytes incl. enemies): c3e08dc1a02f3b23f5421ceda4fb15d2dad2a84a145e24709bb146b54340f469
Pinned regionF (all bytes incl. enemies): c90913bb592714e5e07fbdb59ba51ad89996a5f402b20f3020779f599528558c
Pinned regionG (all bytes incl. enemies): 9d79b8d914481de6a07433235a657dd615de70d45cc0823d241bbe65b8f5f027
Pinned regionH (all bytes incl. enemies): 95df1af75f7773da75a5c3e679e5882b19ed9dc8a16f64f7ff27d73be8190b23
Pinned regionI (all bytes incl. enemies): e3fcf14ebc0c9f64782b892b3e0fc1ba7ff9104713f8b8868983fd87e3e5e4ed
BASELINE PIN DISCREPANCY regionJ: valspec b7527fd2e3a8f91d285ef8cb71cefbe5ad7b56a0bc2dc6a7b29d9a55cb75fd38; actual baseline and landed 33dff114e282bb11051a9ad9dd6a69039f3057bf8c35cf03a27eb7cbb6a761b5. No byte changes.
Pinned regionK (all bytes incl. enemies): 30f7b53e121b8e37576cdd063462fbad1ad0724ed826e16106181238136cc7b9
Pinned regionL (all bytes incl. enemies): 8ffa1420c44ff4e3a906e415cb07f6dc0a75c6a116ff836254521c2f8f9a35db
CONFIG diff grep no matches: occluderFade|cameraPull|trunkTopFrac|silhouette|sceneFade
CONFIG diff grep no matches: region[DEFGHIJKL]|scarreader|zealot|tithecaptain|lastchancel|rotmother|lairs:
CONFIG diff grep no matches: leashRadius|lunge|chase-melee|minions|cap: 3|interval: 7.0|hp:|hpMax:|dmg:
CONFIG diff grep no matches: wolfPacks|waypoint|packId
WH_GROUND carry-through (gather.js:60/146; region-manager.js:2985):
gather.js:60:    holder.position.set(x, window.WH_GROUND && window.WH_GROUND.has(regionId) ? window.WH_GROUND.heightAt(regionId, x, z) : 0, z);
gather.js:146:    node.mesh.position.set(pick.x, window.WH_GROUND && window.WH_GROUND.has(node.regionId) ? window.WH_GROUND.heightAt(node.regionId, pick.x, pick.z) : 0, pick.z);
region-manager.js:2985:      obj.position.set(p.x, whGroundFeed(regionId, p.x, p.z) + (p.y || 0), p.z);
Frozen sibling 6e8266e1af079234d31d460ce34c681052cc6ac50ff1479ec88a3572e28be9a9  scratch/cc-wd1/clearance.py
Frozen sibling d48adcbd9898f79e767c8362068432e34841e6ca7bb9a5fd42c13000b4bbd965  scratch/cc-wd1/seat_probe.js
Frozen sibling 68acab5b4f6454fc70d1d6453375e7e7ac0c7462c87b0961db077bceef2f2c11  scratch/cc-ed1/clearance_ed1.py
Frozen sibling c73fdd357a0621f7c6cbc3980217e84b3a25f65b2696e3e6f87f1b044ba23da6  scratch/cc-ed1/preseat_probe.js
Frozen sibling 5491151606a414ea6ee61daa18a77aaf018a9764b2d42d9a4cca2a8424d7d5c1  scratch/cc-ed1/site_scan.py
Frozen sibling 4e0623dfd32824214b355a988b386a48547f2df5cd35bcc3cb8f6ed104476358  scratch/cc-ed1/fix_valspec.py
Reproducibility pin b82f106272db47c627b755b24655b2904fc643164fb9c5c9a30e26b26707bc34  scratch/cc_nd1_rb1/clearance_nd1_rb1.py
Reproducibility pin 156e7e0010522746cdd677719b27c90c9a779117d0478e3f5f3f6cea9d90908c  scratch/cc_nd1_rb1/layout_pins.json
Reproducibility pin 7946f5562e001182db0fdae7562a9b0d42c90a44cb3d4462dd2ddb85c072184f  scratch/cc_nd1_rb1/seat_probe.js
Reproducibility pin 58b78f221cfd55f99052aac4828b014cc62b98c738a2d1f471ffa0144041c408  scratch/cc_nd1_rb1/site_scan.py
All static self-evidence assertions passed.
```

## Final V-12 file-set check

The literal V-12 command listed the audit directory and read the full note (exit 0). `git diff --check` exit 0.

```text
 M prototype/js/CONFIG.js
?? io/reports/cc-nd1-rb1-build-note.md
?? scratch/cc_nd1_rb1/clearance_nd1_rb1.py
?? scratch/cc_nd1_rb1/devbot_report.md
?? scratch/cc_nd1_rb1/layout_pins.json
?? scratch/cc_nd1_rb1/seat_probe.js
?? scratch/cc_nd1_rb1/site_scan.py
```
