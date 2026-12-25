# CC-ND1 + RB1 VALSPEC — North Wolf Den + Rot Spawn Brood Den (independent Testerbot validation spec)

**VERDICT: PENDING**

Round: CC-ND1 + RB1 (one round, two items, both region C) · 2026-12-25 · Author: Testerbot
(gate order 2 — written BEFORE Devbot builds)
Source of truth: `io/specs/cc-nd1-rb1-dens-spec.md` (§0 LAWS, §1 CC-ND1, §2 CC-RB1, §3
ACCEPTANCE, §4 author brief, §5 FENCE).
Style parents (the PROVEN sibling machinery, carried wholesale): `io/specs/cc-wd1-west-wolfpack-den-valspec.md`
(landed fd286d5, PASS 13/13) + `io/specs/cc-ed1-east-wolfpack-den-valspec.md` (landed, PASS 13/13)
and their specs. The clearance families G-1..G-8, the site-probe method, the census style, the
constraint-solved-layout law and the machine-decidable verdict format are the siblings' — this
file re-instantiates them for TWO sites in one CONFIG.js.

Round contract: IO spec → Testerbot valspec (this file) → Devbot build → Testerbot validation →
IO commit + build + release flip. Children never commit; IO is the sole git gatekeeper.

**Base-commit rule.** Validation diffs against HEAD **`13479d481cc61977c02f341c2bbe3c50f5ba42e6`**
(`feat/world-visuals`, the post-539d6a3 A10-published `775ab90` code base + the spec-of-record
commit). Devbot leaves ALL changes UNSTAGED (NO-GIT, §5); Testerbot runs `git diff` against HEAD,
never against a Devbot commit.

**Markers this round (both NEW, both baseline 0):** `north_hollow_den` (CC-ND1) and
`rot_brood_den` (CC-RB1). They are the only strings that may appear in the served bundle by
virtue of this round.

**The round in one line.** Region C gets two dens: the north pack's hollow (11 prop rows + 4
bonePile node rows, byte-shape-identical to west/east) and the rot brood's nest (7 prop rows +
3 `rotspawn` spawn rows). The ONLY file that changes in the game is `prototype/js/CONFIG.js`.
Everything else — `game.js`, `prototype/index.html`, `gather.js`, `assets.js`, every other CONFIG
block, all eleven other regions' enemies arrays, `CONFIG.enemy` — is byte-empty.

---

## V-0 Ground state (Testerbot's own census, RUN this wake at 13479d4, before any build)

All numbers below were measured by Testerbot in `/tmp/wh-worldfeat` at HEAD
`13479d481cc61977c02f341c2bbe3c50f5ba42e6`. Devbot must keep every one of them true.

### 0.1 Tree and working state

- `git rev-parse HEAD` = `13479d481cc61977c02f341c2bbe3c50f5ba42e6`; `git status -sb` prints
  `## feat/world-visuals` and **nothing else** (no untracked, no modified, no staged);
  `git diff --stat` prints nothing. The round's diff starts from a clean tree.
- File sha256 pins (the round's byte-stability set starts here):

| file | sha256 | this round |
|---|---|---|
| `prototype/js/CONFIG.js` | `ac184196eff661cbba327304de41b9799bc2e4c1265577cabb955632e224a412` (5511 lines) | **THE ONLY FILE THAT MAY CHANGE** |
| `prototype/js/gather.js` | `492d6337061244362be39809d1f71dc5a5cb306a6a32e5394c6e9a766fbbf6ea` (178 lines) | EMPTY diff (V-3) |
| `prototype/js/game.js` | `d3eb64994e21e885fb401aa734ef93558ea0416d61e24758ed80ec681e51148c` | EMPTY diff (§0 law) |
| `prototype/index.html` | `09530cf87cc41092bd0c4887ea7d8c8f822cf41b35281f3875437053aeceec2b` | EMPTY diff (§0 law) |
| `prototype/js/assets.js` | `9f86327d83cf5cc5c232f9d2351a2f87d028d0020d37bad4e6f34ba03f9037df` (927 lines) | EMPTY diff (no new assets, §0) |
| `prototype/js/region-manager.js` | `a71cf0979c5776806ad5df4838a7ff6158965bacc8a33ae68bd82ec709bfc491` | EMPTY diff |
| `prototype/js/region-defs.js` | `461a8112a2063775b3bb99ab3821953cd737e2a603f0922ecad011caddf5e06b` | EMPTY diff |
| `prototype/js/save.js` | `823fad17167c3bff2a5663bd3ba510867cdeb2bfe3a0682352492f1609574e11` | EMPTY diff (no new region) |
| `prototype/js/enemy.js` | `ef4e3c7717c5cea99a252cef63f06ab6d74a19f9cda6b0660b1117abe7ffa636` | EMPTY diff |
| `prototype/js/wh-ground.js` | `f9775cb00f03ae36d5cd15c870de02b73f2ce46bcb34467fa230d4b0500aacb5` | EMPTY diff |
| `prototype/js/player.js` | `ce510d490e2e72703a84f5d3e3a6f34104f78ff7c16710ee2ca44485a4a61909` | EMPTY diff |

### 0.2 CONFIG.js structure (line pins are 13479d4-state; the verdict re-derives by key)

- Top-level keys by line: `regions` 21, `world` 145, `regionA` 197, `regionB` 409, **`regionC`
  584**, `regionD` 1448, `regionE` 1581, `regionF` 1706, `regionG` 1809, `regionH` 2002,
  `regionI` 2158, `regionJ` 2237, `regionK` 2349, `regionL` 2551, `scatter` 2666, **`roads` 2752**,
  `raid` 2805, `encounters` 2832, `hazards` 2902, `boundary` 2912, `boundaryWall` 2931,
  `player` 3049, `enemy` 3322, `wolfPacks` 3714, `hud` 3739, `assets` 3864 (the LOADER config,
  not the manifest — see V-0.6). Then, as SEPARATE `window.WH_CONFIG.<name> = {` assignments:
  `camp` 4603, **`gather` 5032** (inside it `nodeTypes` 5077..5091, close `};` 5092),
  `equip` 5096.
- **regionC** (584..1447): `id: 'forest_of_the_old_king'`, `center {x: 0, z: -366}`,
  `groundRadius: 280` → **playable radius 278.5** (C4b rim fade; rim rise `from: 240, to: 280,
  peakH: 34, cliffSlopeDeg: 38`). Sub-blocks: `spawn` 647, `enemies` **689..767**, `terrain`
  **852..930**, `props` **931..1327**, `nodes` **1332..1357**, `rotLair` (CC-C8 doorway) 1369.
- **regionC.enemies = 55 rows** (689 open, 767 close), sha256 `13fb7dcb1d23cd0b08c4ee588b276c85bc15bca1c32598a8d6c5f20b2aaba38e`:
  **28 `wolf`** (12 CC-C5 east/west/north at 690–701 + 16 CC-C16b densify at 714–729),
  **25 `bandit`** (702–713, 736–745, 764–766), **2 `coven`** (758–759, comma-first shape).
  Row indices 0..54 — **the array is append-only by row-index persistence law** (save-state
  per-index dead state; the CC-EC1 note at 749–757 is the normative wording). The round's 3
  rotspawn rows land at **indices 55/56/57**.
- **regionC.props = 234 rows** (931 open, 1327 close). Asset census (exact):
  mossBoulder 60 · yewTree 33 · treeStump 23 · witchwoodTree 21 · deadTree 18 · rubblePile 12 ·
  banditCampfire 7 · bramble 7 · banditBedroll 6 · okFencePost 6 · skullPile 5 · cemeteryGate 3 ·
  whWallA 3 · graveMound 3 · lanternPost 2 · churchCornerButtress 2 · okFenceCornerV 2 ·
  okFenceStonewall 2 · okRuinColumn 2 · okTreeOak 2 · **blightcap 2 · buriedCoffin 2** ·
  mourningStatue 1 · whWallB 1 · churchArchway 1 · **stoneSteps 1** · stoneCrossTilted 1 ·
  okFarmCottage 1 · okFarmWell 1 · okFenceGate 1 · okFarmBarn 1 · okRuinArch 1 · okTreePine 1
  = **234**. Eight rows carry a legacy `y:` key (C15/C17 outcrop shape — *not* license, V-2.4).
  **Tail rows (the append point):** 1313–1326 are the CC-WM1 redseam rows; the LAST row is
  `      { asset: 'deadTree', x: 68, z: -578, rotY: 5.9, scale: 1.40 },      // redseam scar-lip leaner E (CC-WM1)`
  at **1326** (trailing comma present), close `    ],` at **1327**.
- **regionC.nodes = 16 rows** (1332 open, 1357 close): **8 `bonePile`** (1333–1336 the CC-WD1
  west larder, 1342–1345 the CC-ED1 east larder) + **8 `ironVein`** (1349–1356 CC-WM1 redseam).
  Tail row 1356 `      { type: 'ironVein', x: 50, z: -574 },      // CC-WM1 redseam vein 8 (W bowl floor)`
  (trailing comma), close `    ],` at **1357**. This is an EXISTING key — the round APPENDS.
- **regionC.enemies tail (the comma-first law's pre-image):** last row **766** is
  `      { type: 'bandit', x: 59, z: -574.5 }      // redseam squatter 3 (CC-WM1)`
  — **no trailing comma** (the array's last element). Close `    ],` at **767**.
  ⇒ The rotspawn append MUST use the **comma-first continuation shape** (CC-EC1 758 / CC-WM1
  764 precedent) and MUST leave line 766 byte-identical. Rewriting 766 to add a comma = a `−`
  line = **B1**. See V-2.5.
- Fires: **7** `banditCampfire` prop rows — (−60,−186), (−106.1,−472.1), (−140,−506),
  (−207.8,−246), (95,−236), (118,−448.6), (144.2,−536.9).
- Roads: `roads: [` 2752 → `],` 2799, **9 rows**, block sha256
  `5c54220c8260afc4b8a2f4872928fa655c9b5fffa840ca9935d229efdae64994`: kingsRoad (8 pts),
  stoneApproach (2), **stoneRing (`ring {x:0, z:-366, r:34}`)**, northRoad (6), eastRoad (6),
  westRoad (6), northNotch (2), eastNotch (2), westNotch (2); every halfWidth 2.2.
- `gather.nodeTypes` 5077..5091, sha256
  `c31ad7e1609dc300af28ea7b4c57eb2b96cd6c962d6b179f6773aa175cb6708c` — **six** keys:
  `herbBundle, deadwoodPile, mushroomCluster, graveMoss, bonePile, ironVein`.
  **`blightcap` IS NOT A NODE TYPE** ⇒ §2's conditional resolves to *dressing-only*: the RB1
  site gets **no gather node** and the round adds **no nodeType** (N-2).

### 0.3 wolfPacks, the north loop, and the pack censuses

- `wolfPacks: [` 3714 → `],` 3734, block sha256
  **`2e2afb6097e39a166f58107231e3f74cfbdfe77f06e383a658db5b20a8dfd1bd`** (identical to the WD1
  and ED1 baselines — carried untouched through four rounds). **7 packs** (east/west/north/sw/
  se/ss/nw2), all `regionId: 'forest_of_the_old_king'`, all `members: 4, spawnSpread: 6`.
- **North row (L9), lines 3721–3723, byte-exact:**
  `{ id: 'north', regionId: 'forest_of_the_old_king', members: 4, spawnSpread: 6,  // L9 Wolf den North`
  `waypoints: [[-25, -520], [-30, -548], [-62, -562], [-50, -585], [-25, -586],`
  `[10, -578], [25, -545], [12, -515]] }` — the eight pairs (−25,−520) (−30,−548) (−62,−562)
  (−50,−585) (−25,−586) (10,−578) (25,−545) (12,−515). **The pack loop is unchanged this round.**
- North wolf spawn rows 698–701: (−25.0,−520.0) (−18.8,−521.2) (−13.4,−516.4) (−6.9,−519.6),
  `packId: 'north'`, `waypointPhase` 0..3.
- Censuses (whole-file unless noted): `type: 'wolf'` = **30** (28 regionC.enemies rows +
  **2 comp tokens in `encounters`**, lines 2869/2891 — *not* enemy rows; this corrects the
  ED1-era "28 whole-file" note, N-4) · `packId` = **30** · `'north'` = **6** (4 spawn rows 698–701 +
  the C4b notch guard `{ id: 'north', x: 0, z: -596, halfWidth: 10, blocker: true }` at 899 +
  the pack row 3721) · `id: 'north'` = **2** (899 + 3721) · `type: 'bonePile'` = **20** whole-file
  (regionB 4 at 569–572, regionC 8, regionH 8 at 2144–2153) · `type: 'rotspawn'` rows in region
  data = **0** (ten whole-file `rotspawn` tokens, all config/comment — this is exactly IO §0's
  "zero static spawn rows anywhere").
- `CONFIG.enemy.rotspawn` — lines **3522..3535**, sha256
  `0daa4094aefd6d4e3e6b51f8206b353d39f5a50f361377b516e65ab495e01fc1`: `hp: 26, dmg: 5,
  speed: 2.4, aggro: 14, scale: 0.8, pattern: 'chase-melee', loot: [{mat:'rot-silk', n:[0,1]}],
  radius: 0.45, attackRange: 1.3, leashRadius: 24 (from its spawn point), staggerTime: 0.3,
  lunge: true, attackPhase {...}, corpseLingerSec: 8, maxCorpses: 4, riseSec: 0.8`.
  **UNTOUCHED — byte-for-byte (§0, §4).**
- `CONFIG.enemy.rotmother.minions` — lines **3502–3503**: `{ asset: 'rotspawn', cap: 3,
  interval: 7.0, range: 6.0, dieOnMasterDeath: true }`. **UNTOUCHED** (the region D brood
  spawner; the forest nest is a different, static thing).
- regionD: `enemies: []` (1498, **0 rows**) + `lairs: [` 1503 → 1 row
  `{ type: 'rotmother', x: -185.8, z: -180.2 }` (1504). The rotmother stays region D.

### 0.4 The deep-dungeon byte-stability set (the "nothing else moved" law, §0/§3-C)

Enemies-array census per region at 13479d4 (**the round adds ZERO rows to any of these**):

| region | enemies array | rows | typed census | lairs |
|---|---|---|---|---|
| A | 217..229 | 11 | bandit 6, ghoul 5 | — |
| B | 417..421 | 3 | ghoul 2, bandit 1 | — |
| C | 689..767 | 55 | wolf 28, bandit 25, coven 2 | — |
| D | 1498..1499 | 0 | — | 1 `rotmother` (1504) |
| E | 1631..1634 | 2 | coven 2 | — |
| F | 1756..1759 | 2 | ghoul 2 | — |
| G | 1852..1853 | 0 | — | — |
| H | 2045..2048 | 2 | bandit 2 | — |
| I | 2191..2194 | 2 | ghoul 2 | — |
| J | 2275..2278 | 2 | ghoul 2 | 1 `scarreader` (2289) |
| K | 2421..2431 | 5 | zealot 3, ghoul 2 | 1 `tithecaptain` (2440) |
| L | 2596 | 0 | — | 1 `lastchancel` (2599) |

Line-number-free block hashes (the verdict recomputes them by key delimiters, never by line
number, because the C append shifts every later line):
regionA `e143106d4f6ee608…`, regionB `13a9887d119b1141…`, regionD `3d280ee94d160202…`,
regionE `c3e08dc1a02f3b23…`, regionF `c90913bb592714e5…`, regionG `9d79b8d914481de6…`,
regionH `95df1af75f7773da…`, regionI `e3fcf14ebc0c9f64…`, regionJ `b7527fd2e3a8f91d…`,
regionK `30f7b53e121b8e37…`, regionL `8ffa1420c44ff4e3…` — full 64-hex values in the verdict
JSON template (§ Closing). Reproduction shape (verified this wake, regionD):

```bash
awk '/^  regionD: \{/{s=1} s{print} s&&/^  regionE: \{/{exit}' prototype/js/CONFIG.js \
  | sed '$d' | sha256sum     # = 3d280ee94d160202568a0412819c04cd45607bd170d48653d36255c34c6360db
```
(regionL has no following region key: close on `^  scatter: {` instead, same `sed '$d'` trim.)

### 0.5 The parked lanes + the camera-pull trunk band (byte-pinned, §0)

Not this round's surface; the diff must not touch them:

- `world.occluderFade` — CONFIG **184..193**, sha256
  `63f3539d7242ef4fb378cb45dcef4073c485c6e06f5757183e79804a15bdf62a`:
  `enabled: false` + the 2026-11-28 INCIDENT comment (the P1-4c parked lane).
- `player.cameraPull` — CONFIG **3095–3096**:
  `cameraPull: { enabled: true, camRadiusM: 0.45, skinM: 0.30, samples: 6,` /
  `trunkTopFrac: 0.45, minFloor: 0.0 },` — **the trunk band value 0.45 is byte-pinned.**
- `player.silhouette` — 3105 `silhouette: { enabled: false, hex: 0x262b20 }`; `sceneFade` —
  3008..3009 `{ durationSec: 1.5 }`.
- The parked P1-4b machinery lives in `region-manager.js`/`player.js`/`game.js` — all three are
  sha-pinned in V-0.1 and EMPTY-diff this round (V-3).

### 0.6 Asset-key existence verification (the §2 verification clause, RUN before pinning names)

MANIFEST = `prototype/js/assets.js` (sha `9f86327d…`). Every key the round needs, with its
manifest line — **all seven EXIST, ZERO discards, ZERO substitutions**:

| key | assets.js line | glb |
|---|---|---|
| `deadTree` | 32 | biome_library |
| `mossBoulder` | 64 | `m9-pixelated.glb` |
| `blightcap` | **70** | `m14-blightcap-pixelated.glb` (CC-C8 den furniture) |
| `stoneSteps` | **71** | `crypt/stone-steps-pixelated.glb` |
| `skullPile` | **72** | `crypt/skull-pile-pixelated.glb` |
| `buriedCoffin` | 21 | `graveyard/buried-coffin-pixelated.glb` |
| `rubblePile` | 99 | `church-kit/rubble-pile-pixelated.glb` |

All seven already appear in regionC.props today (mossBoulder 60, deadTree 18, rubblePile 12,
skullPile 5, blightcap 2, buriedCoffin 2, stoneSteps 1) — the round uses NO new asset (§0).

### 0.7 Tooling inventory, syntax baseline, bundle baseline

- `node --check` baseline this wake: CONFIG.js, gather.js, game.js, save.js, region-manager.js,
  region-defs.js, assets.js — **7/7 OK** (node v26.12.1).
- `prototype/builds/v8-playable.html` exists, **115,673 lines**; `north_hollow_den` = **0**,
  `rot_brood_den` = **0** (both markers are NEW this round; any count ≥ 1 is this round's work).
- Sibling tooling (TRACKED, therefore **byte-frozen** — the builder derives NEW files, it never
  edits these): `scratch/cc-wd1/clearance.py` `6e8266e1af079234d31d460ce34c681052cc6ac50ff1479ec88a3572e28be9a9`,
  `scratch/cc-wd1/seat_probe.js` `d48adcbd9898f79e767c8362068432e34841e6ca7bb9a5fd42c13000b4bbd965`,
  `scratch/cc-ed1/clearance_ed1.py` `68acab5b4f6454fc70d1d6453375e7e7ac0c7462c87b0961db077bceef2f2c11`,
  `scratch/cc-ed1/preseat_probe.js` `c73fdd357a0621f7c6cbc3980217e84b3a25f65b2696e3e6f87f1b044ba23da6`,
  `scratch/cc-ed1/site_scan.py` `5491151606a414ea6ee61daa18a77aaf018a9764b2d42d9a4cca2a8424d7d5c1`,
  `scratch/cc-ed1/fix_valspec.py` `4e0623dfd32824214b355a988b386a48547f2df5cd35bcc3cb8f6ed104476358`.
- The round's own scratch dir **does not exist yet**: `scratch/cc_nd1_rb1/` (§5 fence name) —
  Devbot creates it with the two adapted tools (V-8/V-9). `scratch/cc-nd1-rb1/` is accepted as
  an equivalent name (sibling convention); anything else = **B10**.
- `tools/build_v8.py` exists; the build runs IN the worktree, and the served/repo bundle is what
  gets grepped.

### 0.8 Site-law arithmetic Testerbot derived this wake (the two seats; RULES, not coordinates)

These are census facts the builder inherits. **They are envelopes and proofs, not row pins** —
the builder's audit script decides the exact seats and pins them in the build note; the verdict
re-derives every margin from the landed rows (V-8).

**(a) The §1 ND1 band `(-35..0) × (-570..-540)` is INFEASIBLE under the G-family. This is the
round's single most important census correction (N-1).** Measured on a 0.1 m lattice
(105,651 points inside the band, all against the 56 pack waypoints, the 28 C wolf rows, the 9
road rows (segment distance − 2.2, the stoneRing as `|dist − 34|`), the 7 fires and the ≤262 m
C-centre cap):

- points satisfying the whole law set: **0**.
- best combined margin inside the band: **−4.41 m** at (−35.0,−568.0) (waypoint gap 20.59,
  road edge 30.17).
- the largest waypoint distance anywhere in the band is **28.26 m**, at (−2.9,−540.0) —
  where the road edge is **−0.16 m** (the northRoad centerline is *on* that point).
- the largest road edge anywhere in the band is **30.35 m**, at (−35.0,−570.0) — where the
  nearest waypoint is **18.87 m** (< 25).
  Cause: the **northRoad** (`points: [[0,-400],[-3,-420],[-12,-460],[5,-500],[-5,-540],[0,-596]]`,
  halfWidth 2.2) runs through the band's east half (x ≈ −5..0 at z −540..−596), and the north
  loop's own waypoint **(−30,−548)** covers its west half with a 25 m disc. The two exclusions
  overlap across the entire band. The band also sits **inside** the patrol loop (the loop's
  southernmost point is (−25,−586); nothing in the band is south of it), so §1's "SOUTH of the
  patrol loop" prose is unsatisfiable together with the band.

  **Ruling (Devbot builds to this):** §1's band is *placement guidance*, the G-family is *law*
  (the ED-1 expected-class precedent, verbatim: "prose rows are placement guidance; the
  clearance table is law"). The audit must seat the north den in a law-abiding pocket and the
  build note must record the seat plus the N-1 proof. Testerbot's own re-derivation of the
  nearest law-abiding row envelope (0.1 m lattice, all five families) is the **west shelf**:
  **x ∈ [−130.0, −80.0], z ∈ [−615.4, −480.0]** (555,267 lattice points; best headroom
  (−121.7,−557.8) with 34.85 m on the tightest family), plus an interior north lobe around
  x −60..−32 for z −540..−480. A fully law-abiding 15-row ND1 layout exists inside that
  envelope (Testerbot's reference solve: tightest family = new-prop mutual 3.31 m vs the
  2.5 m floor) — the round is buildable; it is not buildable in the band.
- For reference the whole north quadrant is gentle: nearest fire to the west shelf
  (−140,−506) ≈ 37.6 m at (−124,−540) (limit 20), C-centre radius 213–228 m (cap 262), and the
  north row nearest any west-shelf point is > 68 m (limit 5.0).

**(b) The §2 RB1 band `(40..110) × (−340..−260)` IS feasible, but only in its south-west
pocket.** Scan of the band's centre candidates (0.5 m lattice, 22,701 points) against the §2
law (centre ≥60 m from every one of the 56 pack waypoints, ≥25 m from every one of the 234 C
prop rows, ≥36 m from every C gather cache, road edge ≥30 m, ≤262 m from the C centre):
**652 centres pass**; envelope **x ∈ [44.0, 101.5], z ∈ [−336.0, −313.0]**; best centre
(52.5,−318.0) with waypoint gap **64.74**, prop gap **30.00**, cache gap **194.92**, road edge
**34.94**, C-centre radius **71.14**. Only two pre-existing props sit anywhere near the band —
`treeStump` (74.5,−338.4) and `yewTree` (82.6,−276.2) — and no gather cache is within 150 m.
Binding laws, in order: the `ss`/`east`-side pack loops (≥60), the eastRoad + stoneRing road
edge (≥30), then the two props (≥25). **The pocket is tight**: the rows sit ~3–9 m off the
centre, so the audit must keep the structure compact and biased away from the treeStump.

---

## V-1 Build and bundle marker counts (ND1 + RB1)

```bash
python3 tools/build_v8.py && echo "BUILD_EXIT=$?"
grep -c north_hollow_den prototype/builds/v8-playable.html
grep -c rot_brood_den     prototype/builds/v8-playable.html
```

**Pass.** `BUILD_EXIT=0`, no Python traceback, and **each** marker count **≥ 6**. Both
baselines are 0 (V-0.7). **BLOCKING** below (B12).

**Ledger (additionality, not bloat).** CONFIG comments survive `build_v8` byte-identical (WD1
V-0 parity; east/west both grep 17/17 today). Expected distinct contributors **per marker**:
props-section banner (1), the row comments (≥ 3), and for ND1 the nodes banner (1) + node row
comments (≥ 1) ⇒ **≥ 4 distinct contributors each**. A count ≥ 6 reached by one padded comment
(< 4 contributors, or > 3 hits from a single source row) = **B2**. Testerbot keeps a per-hit
ledger (`grep -n north_hollow_den` / `grep -n rot_brood_den` on the built bundle) and reproduces
it in the verdict.

---

## V-2 CONFIG.js diff purity and the three insertion surfaces

```bash
git diff prototype/js/CONFIG.js
git diff prototype/js/CONFIG.js | grep -c "^-[^-]"        # must print 0
git diff prototype/js/CONFIG.js | grep -n '^@@'           # hunk map, read each one
```

**Pass thresholds (all required; BLOCKING on any failure).**

1. **Pure-add:** `grep -c "^-[^-]"` = **0**. Zero pre-existing lines rewritten, re-indented or
   moved. (WD1/ED1 append-only precedent at whole-file scope.)
2. **Three insertion surfaces ONLY** — every hunk must sit inside one of these:
   - **S1 — `regionC.props` append.** New rows + banners between the last pre-existing prop row
     (line 1326, the CC-WM1 `deadTree` at (68,−578)) and the close `    ],` (1327).
     *Two hunks inside S1 are fine* (e.g. the ND1 block and the RB1 block separated by context);
     a hunk anywhere else in props = **B3**.
   - **S2 — `regionC.nodes` append.** 4 ND1 `bonePile` rows + 1 banner between the last
     pre-existing node row (1356, the CC-WM1 `ironVein` at (50,−574)) and the close `    ],`
     (1357). **Append into the EXISTING key — re-creating `nodes: [` = a `−` line = B1.**
   - **S3 — `regionC.enemies` append.** 3 `rotspawn` rows + 1 banner between line 766 and the
     close `    ],` (767).
   Any fourth surface (a `spawn`, `terrain`, `rotLair`, `roads`, `wolfPacks`, `scatterOverrides`
   or top-level key hunk, or any other region) = **B3**.
3. **Row shapes (exact):**
   - ND1/RB1 props: `{ asset: '<key>', x: <n>, z: <n>, rotY: <n.nn>, scale: <n.nn> }` + an
     end-of-line comment. **No `y:` key, ever** — `region-manager.js` `whGroundFeed()`
     (2737; prop seat at 2985 `obj.position.set(p.x, whGroundFeed(regionId, p.x, p.z) +
     (p.y || 0), p.z)`) seats C props on the terrain. The eight legacy `y:` rows in props are
     C15/C17 outcrop shape, **not** license. Any `y:` on a new row = **B3**.
   - ND1 nodes: `{ type: 'bonePile', x: <n>, z: <n> }` (no other key).
   - RB1 spawns: `{ type: 'rotspawn', x: <n>, z: <n> }` (no `packId`, no `waypointPhase`, no
     combat field — the type carries its behaviour from `CONFIG.enemy.rotspawn`).
   Exactly the keys named; any extra key on any new row = **B3**.
4. **Set law.**
   - ND1 = **11 prop rows**: 3 `deadTree` (thicket mouth, N-facing arc toward the pack's loop;
     the **mid** row is the tallest of the three = the mouth's gate), 3 `mossBoulder` (hollow
     rim), 2 `skullPile` + 1 `buriedCoffin` (the larder = a past victim's cache), 2
     `rubblePile` (chewed earth) — **and 4 node rows, all `type: 'bonePile'`**.
   - RB1 = **7 prop rows**: 1 `stoneSteps` (nest mouth), 1 `skullPile` (carrion cache),
     2 `blightcap` (fungal clusters), 1 `rubblePile`, 2 `deadTree` (shelter arch) — **and
     3 `type: 'rotspawn'` spawn rows, and NO node row** (N-2: no blightcap nodeType exists).
   Counts/multiplicities off = **B3**; any 4th rotspawn row, or a rotspawn row outside region C,
   = **B10**.
5. **The comma-first law for S3 (byte-sacred pre-image).** The last pre-existing enemies row
   (line 766) has **no trailing comma**. The rotspawn block therefore begins with a
   comma-first continuation line (first non-space character `,`), exactly as CC-EC1 (758) and
   CC-WM1 (764) did, e.g. the shape `      ,{ type: 'rotspawn', x: <n>, z: <n> },   // rot_brood_den ...`.
   Line 766 must appear byte-identical in the diff context (never as a `+`/`−` pair) and the
   final new row must carry no trailing comma if it is the array's last element. A rewritten
   766 = **B1**.
6. **Banners.** Each insertion carries a marker banner comment whose literal text includes the
   round marker (`north_hollow_den` / `rot_brood_den`) AND (ND1) the art anchor filename
   `concept-05-night-ambush`. RB1's banner must cite `concept-05-night-ambush` (the §0 palette
   anchor); citing `concept-03-blight` as the rot-family frame is sanctioned but optional.
   Missing marker or missing anchor = **B6**.

---

## V-3 Byte-stability set — the EMPTY-diff law (§0)

```bash
for f in prototype/js/gather.js prototype/js/game.js prototype/js/assets.js \
         prototype/js/region-manager.js prototype/js/region-defs.js prototype/js/save.js \
         prototype/js/enemy.js prototype/js/wh-ground.js prototype/js/player.js \
         prototype/index.html; do
  echo "== $f"; git diff --stat -- "$f"; git diff -- "$f" | grep -c "^@@"; done
sha256sum prototype/js/gather.js prototype/js/game.js prototype/js/assets.js prototype/index.html
```

**Pass thresholds (all required; BLOCKING on any failure).**

1. Every file above prints an EMPTY diff and `grep -c "^@@"` = **0**, and its sha256 equals the
   V-0.1 pin. `game.js` EMPTY is the §0 law verbatim ("game.js diff MUST BE EMPTY");
   `prototype/index.html` "untouched" is the same law. Any hunk = **B8**.
2. **`gather.js` EMPTY is itself the seat law.** The CC-WD1 terrain seat is REPO BASELINE:
   line **60** `    holder.position.set(x, window.WH_GROUND && window.WH_GROUND.has(regionId) ? window.WH_GROUND.heightAt(regionId, x, z) : 0, z);`
   and line **146** `    node.mesh.position.set(pick.x, window.WH_GROUND && window.WH_GROUND.has(node.regionId) ? window.WH_GROUND.heightAt(node.regionId, pick.x, pick.z) : 0, pick.z);`
   Both are sha-pinned above; the round's 4 new bonePile rows ride them for free. A "helpful"
   seat tweak = scope drift = **B4**.
3. **The parked lanes stay parked** (§0.5): the CONFIG diff must not touch `world.occluderFade`
   (184..193, `enabled: false`), `player.cameraPull` (3095–3096, `trunkTopFrac: 0.45`),
   `player.silhouette` (3105, `enabled: false`) or `sceneFade` (3008–3009). Check:
   `git diff prototype/js/CONFIG.js | grep -nE "occluderFade|cameraPull|trunkTopFrac|silhouette|sceneFade"` prints NOTHING.
   Any hit = **B8**.
4. **The deep-run regions stay byte-where-they-are** (§0/§3-C):
   `git diff prototype/js/CONFIG.js | grep -nE "region[DEFGHIJKL]|scarreader|zealot|tithecaptain|lastchancel|rotmother|lairs:"` prints **NOTHING**, and the per-region block/array hashes re-derived by key
   delimiter equal V-0.4. The 3 rotspawn rows are the ONLY new enemy rows in all region data.
5. **`CONFIG.enemy` untouched, rotspawn row included** (§0/§4): the diff contains no line inside
   `enemy: {` (3322..3738) — `git diff prototype/js/CONFIG.js | grep -nE "leashRadius|lunge|chase-melee|minions|cap: 3|interval: 7.0|hp:|hpMax:|dmg:"` prints NOTHING, and
   `awk '/^    rotspawn: \{/{s=1} s{print} s&&/^    \},$/{exit}' prototype/js/CONFIG.js | sha256sum`
   still equals `0daa4094aefd6d4e3e6b51f8206b353d39f5a50f361377b516e65ab495e01fc1`
   (the `{s=1} … exit` form is REQUIRED — a plain `/start/,/end/` range re-triggers on the
   bestiary row at 5327 and hashes to the wrong block; measured this wake). The rotmother's
   region D brood spawner (`cap: 3, interval: 7.0`, 3502–3503) is byte-stable. Any drift = **B6**.

---

## V-4 Syntax gate — `node --check`

```bash
for f in CONFIG.js gather.js game.js save.js region-manager.js region-defs.js assets.js; do
  node --check prototype/js/$f && echo "$f OK"; done
```

**Pass.** All seven print OK, exit 0 (baseline 7/7, V-0.7). Any syntax error = **B9** — the v8
inliner happily bundles broken JS, so a green build is NOT a syntax pass. IO §4 names CONFIG.js;
Testerbot sweeps all seven because the bundle eats them all (WD1/ED1 precedent).

---

## V-5 Asset and node-type legality (§0 laws + §2 verification clause)

```bash
git diff --stat -- prototype/js/assets.js
git diff prototype/js/CONFIG.js | grep "^+" | grep -oE "asset: '[A-Za-z0-9]+'|type: '[A-Za-z0-9]+'"
grep -nE "deadTree|mossBoulder|skullPile|buriedCoffin|rubblePile|stoneSteps|blightcap" prototype/js/assets.js
awk '/^  nodeTypes: \{/{s=1} s{print} s&&/^  \},?$/{exit}' prototype/js/CONFIG.js | grep -oE '^(    |      ,)[a-zA-Z]+:'
# expect EXACTLY six: herbBundle, deadwoodPile, mushroomCluster, graveMoss, bonePile, ,ironVein
awk '/^  nodeTypes: \{/{s=1} s{print} s&&/^  \},?$/{exit}' prototype/js/CONFIG.js | sha256sum
# must still print c31ad7e1609dc300af28ea7b4c57eb2b96cd6c962d6b179f6773aa175cb6708c
```

**Pass thresholds.**

1. **`assets.js` diff EMPTY** — no new GLB rows, no pngs rows, no manifest edits = **B6**.
2. Every new prop `asset:` ∈ **{ deadTree, mossBoulder, skullPile, buriedCoffin, rubblePile }
   (ND1)** ∪ **{ stoneSteps, skullPile, blightcap, rubblePile, deadTree } (RB1)** = 7 keys total,
   all verified in the MANIFEST this wake (V-0.6: deadTree 32, mossBoulder 64, blightcap 70,
   stoneSteps 71, skullPile 72, buriedCoffin 21, rubblePile 99). Any other key = **B6**.
3. Every new node `type:` = `bonePile` **only**; `bonePile` exists in `CONFIG.gather.nodeTypes`
   (5086: `Bone Pile`, boneShard ×2, respawnSec 150, glowColor 0xbbbbaa, scale 1.0) — PRE-EXISTING,
   not this round's surface. **`blightcap` is NOT a nodeType** (V-0.2) ⇒ the RB1 blightcaps are
   dressing-only, the round adds **zero** node rows outside ND1's 4 bonePiles, and **no new
   nodeType / item / recipe / loot roll** may appear. Any of those = **B6** (N-2).
4. `CONFIG.gather` block sha256 unchanged (`nodeTypes` block `c31ad7e1…`), `CONFIG.enemy.rotspawn`
   sha unchanged (V-3.5).

---

## V-6 Pack law — wolfPacks byte-purity and the north loop

```bash
awk '/^    wolfPacks: \[/{s=1} s{print} s&&/^    \],$/{exit}' prototype/js/CONFIG.js | sha256sum
git diff prototype/js/CONFIG.js | grep -n "wolfPacks\|waypoint\|packId"    # must print NOTHING
grep -c "type: 'wolf'" prototype/js/CONFIG.js        # 30 (V-0.3; 28 enemy rows + 2 comp tokens)
grep -c "'north'"      prototype/js/CONFIG.js        # 6
grep -c "id: 'north'"  prototype/js/CONFIG.js        # 2
```

**Pass thresholds (all required; BLOCKING on any failure).**

1. wolfPacks block sha256 = `2e2afb6097e39a166f58107231e3f74cfbdfe77f06e383a658db5b20a8dfd1bd`
   — byte-identical to V-0.3 — and the diff-grep prints NOTHING: no wolfPacks hunk, no waypoint
   edit, no packId row touched.
2. North **L9** waypoints byte-exact: `[[-25,-520],[-30,-548],[-62,-562],[-50,-585],[-25,-586],
   [10,-578],[25,-545],[12,-515]]`; the 4 north spawn rows (698–701) byte-exact
   (`packId: 'north'`, phases 0..3). The den site is WHERE the pack lives, not a mechanical
   change (§0). Any drift = **B7**.
3. `type: 'wolf'` still **30** whole-file, **28** inside regionC.enemies; `packId` still **30**;
   `'north'` still **6**; `id: 'north'` still **2**. **Zero new wolf rows, packs, waypoint
   edits, behaviour fields or enemy-type rows anywhere in the diff** (the 3 rotspawn rows are
   the round's only enemy rows, §2).

---

## V-7 File-set law, save safety and scratch purity

```bash
git status --short
git diff --stat
git diff prototype/js/save.js | wc -l        # = 0
git status --short | grep -E "^[MADRC]"      # must print NOTHING (nothing staged)
```

**Pass thresholds.**

1. Modified files ⊆ **{ `prototype/js/CONFIG.js`, `prototype/builds/v8-playable.html` }**;
   untracked ⊆ **{ `scratch/cc_nd1_rb1/*` (or `scratch/cc-nd1-rb1/*`),
   `io/reports/cc-nd1-rb1-build-note.md`, `io/specs/cc-nd1-rb1-dens-valspec.md` (this file) }**.
   Anything else = **B10**: gather.js, game.js, assets.js, save.js, enemy.js,
   region-manager.js, region-defs.js, wh-ground.js, player.js, index.html, roads, scatter,
   terrain, wolfPacks — all EMPTY (V-3).
2. `git diff prototype/js/save.js` = **empty** (no new region, no region-defs change) = **B8**.
3. **Scratch purity:** the six TRACKED sibling scripts (V-0.7) must be sha-identical — Devbot
   derives new files, never edits the proven tools. `git status --short scratch/` may show ONLY
   the round's own new directory (plus pre-existing untracked from other rounds, which must not
   grow). A sha drift on any pinned sibling script = **B8**.
4. No staged entries, no new commits, no pushes by Devbot (NO-GIT, §5) = **B11**.

---

## V-8 Clearance geometry (RUNNABLE — the governing geometry law, §0 site law + §1/§2)

Devbot delivers **`scratch/cc_nd1_rb1/clearance_nd1_rb1.py`** (new file, untracked, NO-GIT),
derived from the proven `scratch/cc-ed1/clearance_ed1.py` (sha-pinned V-0.7): pure-stdlib regex
census out of the LIVE `prototype/js/CONFIG.js`, `math.hypot` distances, one printed line per
check (`LABEL: value  limit  PASS/FAIL`), `RESULT: CLEARED|FAILED …`, **exit 0 iff every margin
passes**. It must exclude this round's own rows post-landing via the **NEW_TAG line exclusion**
(`north_hollow_den` and `rot_brood_den` — the WD1 G-5a self-match fix, carried in the ED1
script). Testerbot re-runs it at the verdict:

```bash
python3 scratch/cc_nd1_rb1/clearance_nd1_rb1.py
```

**Layout input law.** The layout numbers are **NOT** in this valspec. The script's tables are
the BUILDER-pinned final layouts (build note + the `+` lines of the CONFIG diff, which are
byte-authoritative). Testerbot re-derives every margin from the landed rows and requires
agreement with the builder's pasted table to **≤ 0.05 m** (float/print rounding). Optional and
welcome: `scratch/cc_nd1_rb1/layout_pins.json` carrying the same rows — if present it must
agree with the diff exactly (0.0 m).

**Row sets.** `U_ND` = the 11 ND1 prop rows + the 4 ND1 node rows (the union law, WD1 A-1).
`P_ND` = the 11 props. `N_ND` = the 4 nodes. `P_RB` = the 7 RB1 prop rows. `S_RB` = the 3
rotspawn rows. `U_RB` = `P_RB ∪ S_RB`. Pre-existing census (post-landing, NEW_TAG excluded):
234 C props, 16 C nodes, 55 C enemies (28 wolves), 7 fires, 9 road rows, 56 waypoints.

### V-8.1 North den — families (every row must print PASS)

| # | family | rule (expression over the BUILDER-pinned layout) | threshold |
|---|---|---|---|
| 1 | **G1-n** | `min dist(u, w)` for u ∈ U_ND, w ∈ the 28 regionC wolf spawn rows | **≥ 5.0 m** |
| 2 | **G2-n** | `min dist(u, w)` for u ∈ U_ND, w ∈ all **56 pack waypoints** *and* the 28 wolf rows — §1's "nearest row/waypoint ≥ 25.0" applied to the **union** (strictly stronger than the sibling split props 25 / nodes 20) | **≥ 25.0 m** |
| 3 | **G3-n** | `min dist(u, f)` for u ∈ U_ND, f ∈ the 7 `banditCampfire` rows | **≥ 20.0 m** |
| 4 | **G4-n** | props → every road SEGMENT **edge** (`segment distance − halfWidth 2.2`; stoneRing = `abs(dist − 34) − 2.2`) | **≥ 30.0 m** |
| 5 | **G5a-n** | `min dist(p, q)`, p ∈ P_ND, q ∈ all pre-existing C props (NEW_TAG excluded) | **≥ 3.0 m** |
| 6 | **G5b-n** | props → all pre-existing tree-family props (`/tree\|oak\|ash\|yew\|witchwood/i` — the sibling regex) | **≥ 4.0 m** |
| 7 | **G5c-n** | new props mutual (cluster law, not a pile) | **≥ 2.5 m** |
| 8 | **G6a-n** | nodes → all tree-family props (old + new) | **≥ 4.0 m** |
| 9 | **G6b-n** | nodes → all other props (old + new) | **≥ 3.0 m** |
| 10 | **G6c-n** | nodes mutual | **≥ 6.0 m** |
| 11 | **G6d-n** | nodes → the pinned hollow centre | **≤ 12.0 m** |
| 12 | **G7-n** | every U_ND row → C centre (0,−366) | **≤ 262.0 m** (playable 278.5 − 16.5; **HARD**, no expected-class exemption — the WD1 N-2 precedent) |
| 13 | **G8-n** | seat probe (V-9): per row `|WH_GROUND.heightAt('forest_of_the_old_king',x,z)|` and slope over 1 m | **|y| ≤ 26 m** and **slope ≤ 8.6 deg** (§0 site law; see N-3) |

### V-8.2 Rot brood den — families (every row must print PASS)

| # | family | rule (expression over the BUILDER-pinned layout) | threshold |
|---|---|---|---|
| 1 | **G1-r** | every `U_RB` row → every regionC wolf spawn row | **≥ 5.0 m** |
| 2 | **G2-r** | **the SITE centre** → every one of the 56 pack waypoints (§2's "≥ 60 m from every wolf-pack loop" — predator-conflict law) | **≥ 60.0 m** |
| 2b | **G2-r-lo** | every `U_RB` row → every waypoint (*derived*: 60.0 − the 12.0 m structure radius of G6d-r, so the whole nest body inherits the law's intent; §2's 60 binds the site) | **≥ 48.0 m** |
| 3 | **G3-r** | every `U_RB` row → every fire | **≥ 20.0 m** |
| 4 | **G4-r** | props → every road segment edge | **≥ 30.0 m** |
| 5 | **G5a-r** | props → every pre-existing C prop row (incl. the two BUILT dens' 15+15 rows and the CC-WM1 redseam rows) | **≥ 25.0 m** |
| 6 | **G5b-r** | spawn rows → every pre-existing C prop row | **≥ 25.0 m** |
| 7 | **G5c-r** | new props mutual | **≥ 2.5 m** |
| 8 | **G5d-r** | new props ↔ spawn rows (a body must not intersect the furniture) | **≥ 3.0 m** |
| 9 | **G6a-r** | spawn rows mutual (§2) | **≥ 5.0 m** |
| 10 | **G6b-r** | every spawn row → the site centre (§2's leashRadius: `CONFIG.enemy.rotspawn.leashRadius = 24`, measured from its own spawn point) | **≤ 24.0 m** |
| 11 | **G6c-r** | the site centre must lie **inside the triangle** of the 3 spawn rows ("the nest centre between them" — sign-of-cross-product test, machine-decidable) | **inside** |
| 12 | **G6d-r** | props → the site centre (the structure rows define the nest; the sibling G-6d shape) | **≤ 12.0 m** |
| 13 | **G6e-r** | every `U_RB` row → every C gather cache (bonePile/ironVein rows) | **≥ 36.0 m** |
| 14 | **G7-r** | spawn rows → C centre: §2's "≥ 25 m inside the C border ring" = 278.5 − 25 | **≤ 253.5 m** |
| 14b | **G7-r2** | props → C centre (the general cap) | **≤ 262.0 m** |
| 15 | **G8-r** | seat probe (V-9) | **|y| ≤ 26 m**, **slope ≤ 8.6 deg** |

**Pass.** Both sites' tables print every row PASS, `RESULT: CLEARED`, exit 0; the builder's
pasted numbers match Testerbot's re-run within **0.05 m**; the envelopes of V-0.8 are respected
(the ND1 seat inside a law-abiding pocket — **not** the §1 band, N-1; the RB1 seat inside
x ∈ [44.0,101.5], z ∈ [−336.0,−313.0] unless the audit proves a better one). Any FAIL row, a
missing/unrunnable script, a drifted script sha, or exit ≠ 0 = **B5**.

---

## V-9 Landed-row seat probe (RUNNABLE — G8, both sites)

Devbot delivers **`scratch/cc_nd1_rb1/seat_probe.js`** on the proven `preseat_probe.js` /
`seat_probe.js` harness (TRACKED-CORE-THREE-free: `globalThis.window = globalThis`,
`self = globalThis`, require the vendored `three.classic` stub + `CONFIG.js` + `wh-ground.js`;
no browser, no real THREE runtime, no puppeteer):

```bash
node scratch/cc_nd1_rb1/seat_probe.js
```

It prints, per row (11 + 4 ND1, 7 + 3 RB1 = **25 rows**), `WH_GROUND.heightAt('forest_of_the_old_king', x, z)`
and the local slope. `wh-ground.js` exports `heightAt` (294) and `slopeTan` (320, ±0.5 m central
differences = the 1 m span the law names) at 373–374; C is a heightfield region
(`WH_GROUND.has('forest_of_the_old_king')` = true).

**Pass thresholds (every row; BLOCKING on breach = B5).**

1. `has()` true and every printed `|y| ≤ 26 m` (the heightfield ceiling convention; real C
   heights here are non-trivial — print them, never assert zero).
2. **slope over 1 m ≤ 8.6 deg** — the §0 site law for BOTH items. (The sibling rounds' 31 deg
   figure was a cliff guard; §0's own sentence — "the y band + slope <= 8.6 deg over 1 m" —
   governs this round. A 0.05 deg print tolerance is allowed, see XD-4.)
3. Exit 0; all 25 rows print; a final summary line naming both sites.
4. **Landed-CONFIG cross-check:** the probe's table must equal the landed rows byte-for-value
   (x/z identical; the CONFIG rows and the probe table are 1-decimal values). Any mismatch =
   **B5** — the landed rows would be off-spec or unseated.
5. Devbot pastes the probe output into the build note; Testerbot re-runs and compares (≤ 0.05 m /
   ≤ 0.5 deg).

---

## V-10 The rotspawn spawn-row pins (§2 — the round's only new enemy rows)

```bash
git diff prototype/js/CONFIG.js | grep "^+" | grep "type: 'rotspawn'"
grep -c "type: 'rotspawn'" prototype/js/CONFIG.js    # 3 after the round, 0 before (V-0.3)
```

**Pass thresholds.**

1. **Exactly 3** new rows, `type: 'rotspawn'`, all inside `regionC.enemies` (**region C only** —
   a row in D or any other region = **B10**), appended after the CC-WM1 squatters (indices
   55/56/57, the row-index persistence law; no pre-existing row moved).
2. Row shape `{ type: 'rotspawn', x, z }` — no `packId`, no `waypointPhase`, no combat field, no
   per-row leash override (the type's `leashRadius: 24` governs; §0's "CONFIG.enemy.rotspawn is
   COMPLETE and untouched").
3. V-8.2 rows 9–11 pass: mutual **≥ 5.0 m**, each **≤ 24.0 m** from the site centre, and the
   site centre **inside the 3-row triangle**.
4. Each rotspawn row's end-of-line comment carries `rot_brood_den` (V-1's ledger material).
5. `CONFIG.enemy.rotspawn` sha unchanged (V-3.5) and `type: 'rotspawn'` rows elsewhere in region
   data still **0** (regionD's brood spawner is runtime config, not a row).

---

## V-11 Art and palette law (§0 palette law, both items)

```bash
git diff prototype/js/CONFIG.js | grep "^+" | \
  grep -inE "lantern|campfire|startLit|light:|color|0xff|0xf[0-9a-f][0-9a-f]|ember|torch|glowColor"
```

**Pass thresholds.**

1. **No matches among the new rows.** Den dressing = bone/bare-earth neutrals (ND1) and
   stone + bone + fungus in the indigo/charcoal base (RB1). The one pre-existing glow in play,
   `bonePile`'s `glowColor: 0xbbbbaa` (nodeTypes 5086), is **not this round's surface** — it is
   pre-existing and must not be re-stated per row. Any warm accent, any `startLit` / `light:` /
   colour / glow key on a new row = **B6**.
2. No new warm-accent asset anywhere (V-5's key set already enforces; this is the belt).
3. ND1's props banner cites `concept-05-night-ambush` verbatim; RB1's banner cites it too
   (`concept-03-blight` optional, see V-2.6).
4. The rot aesthetic must not drag the CC-C8 den kit's interior vocabulary onto the forest
   floor beyond the 5 sanctioned keys of V-5.2 (no `whWallA/B`, no `stoneSarcophagus`, no
   `b6Bones`).

---

## V-12 Build note and process law (§4/§5 deliverables)

```bash
ls scratch/cc_nd1_rb1/ ; cat io/reports/cc-nd1-rb1-build-note.md
```

**Pass thresholds.**

1. `io/reports/cc-nd1-rb1-build-note.md` EXISTS and contains, verbatim: the `git diff --stat`
   paste (and the ABSENCES, which are part of its meaning), the **pinned final layout tables for
   BOTH sites** (every row: asset/type, x, z, rotY/scale where applicable, plus each site
   centre), the bundle marker ledger (`grep -n` per hit, ≥ 4 contributors per marker), the FULL
   `clearance_nd1_rb1.py` output (both sites), the `seat_probe.js` output (25 rows), the
   `node --check` results, and every numbered **XD-n** deviation with its evidence. A missing
   paste Testerbot cannot re-verify = **B11**.
2. `scratch/cc_nd1_rb1/clearance_nd1_rb1.py` + `scratch/cc_nd1_rb1/seat_probe.js` present and
   runnable by Testerbot (B5/B11). Their sha256s are pinned IN the build note so the verdict can
   detect a post-run edit.
3. **NO harness runs, NO headless-browser smoke tests** by Devbot — `node --check` + `grep` +
   `python3 clearance` + `node seat_probe` only. Any puppeteer/browser artifact = **B11**.
4. **NO git commands** (NO-GIT): changes unstaged, zero commits, zero pushes = **B11**.
5. The build note must state the **§1 band correction** (V-0.8a / N-1) explicitly — where the den
   actually went and why — or the round cannot be adjudicated (a silent relocation = **B11**).

---

## V-13 Adjudication rubric (gate step 4 — Testerbot runs, in order)

1. `git status -sb` + `git diff --stat` → file set == V-7.1.
2. V-2 CONFIG diff sweep → pure-add, three surfaces, row/set/banner law, comma-first pre-image.
3. V-3 byte-stability set (10 files EMPTY + 4 sha pins) + parked lanes + deep regions +
   `CONFIG.enemy`.
4. V-4 `node --check` 7/7.
5. V-5 asset/type/key sweep (incl. the blightcap-dressing verdict); V-6 wolfPacks sha + the
   five censuses; V-7 save.js + NO-GO + scratch purity.
6. V-8 `python3 scratch/cc_nd1_rb1/clearance_nd1_rb1.py` → every row PASS for BOTH sites,
   `RESULT: CLEARED`, compared with the builder's paste (≤ 0.05 m); envelopes of V-0.8 respected.
7. V-9 `node scratch/cc_nd1_rb1/seat_probe.js` → 25/25 rows inside |y| / slope ceilings +
   landed-CONFIG cross-check.
8. V-1 build + BOTH marker ledgers. V-10 spawn pins. V-11 art greps. V-12 note completeness.
9. Adjudicate every recorded XD-n against the tables below; then emit the closing JSON.

**PASS** = every check green AND zero blocking deviations AND all deviations recorded.
**FAIL** = any blocking deviation or missing marker; the verdict lists check-by-check results,
the failing margins, and the remediation card for IO. **Zero-vs-list rule:** a blocking item
Testerbot discovers UNRECORDED fails the round even if everything else is green.

---

## Deviation classes + sanctions

**Expected-class deviations (Devbot MAY adopt, recording each as a numbered XD-n in the build
note; Testerbot PASSES a recorded expected-class deviation).**

| class | deviation | verification hook |
|---|---|---|
| XD-1 | **The ND1 seat is NOT in §1's band** — it sits in a law-abiding pocket (V-0.8a west shelf or equivalent), with the N-1 proof recorded. Sanctioned by the §1/§0 hierarchy (the G-family is law, the band is guidance) | V-8.1 + V-12.5 |
| XD-2 | The RB1 seat sits anywhere inside the derived pocket envelope (V-0.8b) rather than at the max-margin centre | V-8.2 |
| XD-3 | Row positions/rotY/scale differ from any illustrative wording in §1/§2, provided every V-8 minimum/cap clears and the set law (V-2.4) holds | V-8 |
| XD-4 | Clearance/seat numbers differ from Testerbot's reference by ≤ 0.05 m (or ≤ 0.05 deg slope), all limits still cleared | V-8 / V-9 |
| XD-5 | Bundle marker count in the 6–20 band with distribution skew, provided the ≥ 4-contributor ledger holds and no single source row carries > 3 hits | V-1 |
| XD-6 | Blank-line / comment drift at the insertion edges (context lines shift with the append); append-only law intact | V-2.1 |
| XD-7 | MORE than the minimum row comments carry the marker, or the banners carry extra prose, provided ≥ 4 distinct contributors and the ≤ 3-hits-per-row law hold | V-1 |
| XD-8 | The clearance script prints census values that differ from this valspec's V-0 figures where its live-census re-derivation disagrees with a quoted figure, provided every LIMIT still clears (the printed values are guidance; the LIMITS are law) | V-8 |
| XD-9 | RB1 carries no gather node at all (the §2 conditional resolving to "no") — this is the **required** outcome given V-0.2, not a deviation; listed so the build note must state it | V-5.3 |
| XD-10 | The optional `layout_pins.json` or extra per-row comments are present/absent; the diff `+` lines remain the authoritative pin | V-8 / V-12 |
| XD-11 | The rotspawn rows carry an end-of-line phase/zone note in their comments (prose only), provided the row shape is exactly `{ type, x, z }` | V-10.2 |

**Blocking classes (any one → round FAILED; Testerbot issues the remediation card; re-gate
required).**

| class | violation | verified by |
|---|---|---|
| B1 | **byte-purity:** any `−` line (excluding `---`/`+++` headers) in the CONFIG.js diff; any pre-existing line rewritten or moved (props 931–1326, nodes 1332–1356, enemies 689–766, terrain, roads, wolfPacks, enemy — all byte-sacred); in particular a rewritten enemies tail line 766 (the comma-first law) | V-2.1/V-2.5 |
| B2 | **bloat-row:** a marker ≥ 6 but with < 4 distinct contributors, or any single source row carrying > 3 hits | V-1 |
| B3 | placement/shape: a hunk outside S1/S2/S3; a `y:` key on a new prop row; row-shape drift off the four sanctioned shapes; set-law counts off (ND1 11 props + 4 nodes, RB1 7 props + 3 spawns, with the exact asset multiplicities); a re-created `nodes:` key | V-2 |
| B4 | **gather.js non-empty** — the terrain seat is repo baseline; any hunk is the violation. Also marker bob / respawn / signature drift | V-3.2 |
| B5 | geometry: any V-8 row below its minimum or above its cap; any seat row > 26 m or slope > 8.6 deg; clearance script / probe missing, unrunnable or sha-drifted; margin mismatch > 0.05 m; probe↔CONFIG cross-check mismatch; a site that violates its derived envelope with no recorded audit proof | V-8 / V-9 |
| B6 | art/type law: asset outside the 7-key set; ANY `assets.js` diff; a new nodeType/item/recipe/loot roll; a warm-accent or light/colour row in the new block; banner missing its marker or the ND1 anchor; ANY `CONFIG.enemy` drift (rotspawn row included) or rotmother `minions` drift | V-5 / V-11 / V-3.5 |
| B7 | pack law: any wolfPacks hunk or sha drift; north-waypoint byte drift; `type: 'wolf'` ≠ 30; `packId` ≠ 30; `'north'` ≠ 6; `id: 'north'` ≠ 2; any new pack/row/behaviour field | V-6 |
| B8 | save/no-go: save.js diff non-empty; any of gather.js / game.js / assets.js / region-manager.js / region-defs.js / enemy.js / wh-ground.js / player.js / index.html modified; roads/scatter/terrain hunks; the parked lanes (occluderFade / cameraPull / trunkTopFrac / silhouette / sceneFade) touched; a pinned **sibling** scratch script sha-drifted | V-3 / V-7.3 |
| B9 | syntax: any of the seven files failing `node --check` | V-4 |
| B10 | file-set law: a modified file outside { CONFIG.js, v8-playable.html }; a new script outside the round's scratch dir; **any rotspawn row outside region C**, a 4th rotspawn row, or a node row outside ND1's 4 | V-7 / V-10 |
| B11 | process: ANY git commit/push by Devbot; a headless-browser/harness artifact; the build note missing its pastes (diff stats, both pinned layouts, both marker ledgers, both clearance tables, the 25-row probe output, `node --check`); the N-1 seat correction unstated | V-12 |
| B12 | build: `tools/build_v8.py` exit ≠ 0, or either post-rebuild marker count < 6 | V-1 |

---

## Notes (Testerbot census corrections — Devbot builds to THESE)

**N-1 (the §1 band is infeasible — the round's central correction).** Proof in V-0.8a: 0 of
105,651 band lattice points satisfy the G-family; the northRoad bisects the band's east half and
waypoint (−30,−548)'s 25 m disc covers its west half; best combined margin −4.41 m. The band also
lies INSIDE the patrol loop, so "SOUTH of the patrol loop" is prose the tree cannot satisfy.
Ruling: the G-family is law, the band is guidance (the ED-1 expected-class wording, verbatim).
The nearest law-abiding row envelope is the **west shelf** x ∈ [−130,−80], z ∈ [−615.4,−480.0]
plus the interior north lobe x −60..−32 for z −540..−480; the audit seats the den there and the
build note records the proof (XD-1).

**N-2 (blightcap is dressing, not economy).** `CONFIG.gather.nodeTypes` has six keys and
`blightcap` is not one (V-0.2). §2's conditional therefore resolves to "the blightcap stays
dressing-only and the report says so" ⇒ RB1 = **7 prop rows + 3 spawn rows, no node row, no new
nodeType**. The two blightcap rows are the manifest prop (assets.js 70) as fungal clusters.
Any attempt to add a `blightcap` nodeType or a rot-silk gather node = **B6** (rot-silk stays a
combat drop only, §2 loot-identity law).

**N-3 (the slope ceiling is 8.6 deg this round, not 31).** §0's site law says "the y band +
slope <= 8.6 deg over 1 m" for BOTH items; the WD1/ED1 probes used a 31 deg cliff guard. The
tighter number governs. C's terrain is gentle away from the rim (the rim rise starts at r 240:
`rim {from: 240, to: 280, peakH: 34, cliffSlopeDeg: 38}`), so both seats — the west shelf at
r ≈ 213–228 and the RB1 pocket at r ≈ 69–115 — sit on the base fBm, not the rim. A seat that
cannot hold 8.6 deg must be re-solved, not granted an exemption.

**N-4 (whole-file wolf census is 30, not 28).** `type: 'wolf'` appears 30× whole-file: 28
regionC.enemies rows + 2 comp tokens inside `CONFIG.encounters` (lines 2869 `'lair-edge wolf
pack'`, 2891 `'night roads'`). The ED1 valspec's "28 whole-file" predates AE1. V-6 pins 30/28 and
both must hold; the round adds neither.

**N-5 (the comma-first append is the ONLY byte-safe way into regionC.enemies).** Line 766 ends
without a comma, so the append must open with `,{`. CC-EC1 (758) and CC-WM1 (764) are the
precedents. Adding a comma to 766 = a `−` line = B1, and a `],`-rewrite = B1 too.

**N-6 (two radius caps for RB1).** §2's "≥ 25 m inside the C border ring" = **≤ 253.5 m** from
(0,−366) (playable 278.5 − 25) for the SPAWN rows, while the general G-7 cap is **≤ 262 m**.
Both appear in V-8.2 (rows 14 and 14b); the stricter governs the spawn rows. At the derived
pocket both are vacuous in practice (rows sit at r ≈ 70–115).

**N-7 (clearance-scan caveat, carried from ED1 N-5).** The clearance script scans the whole C
block for props/enemies. Its NEW_TAG exclusion drops this round's own rows post-landing; the
WD1/ED1 dens, the WM1 redseam rows, the CC-EC1 covens and the CC-C16b bandits all stay in the
census (correctly — they are the "nothing else moved" neighbours). Never add rows to make a
printed margin match a spec quote: the LIMITS are law.

**N-8 (marker material).** CONFIG comments survive `build_v8` byte-identical (east/west both
grep 17/17 in the current bundle). Banner + per-row comments are the sanctioned marker carriers;
no code-token marker is needed or wanted.

---

## Post-verdict law — IO close-out (§5 fence; not a Devbot surface)

Testerbot **PASS** → IO commits (identity CaptainPickard <pickard.nicko@gmail.com>) and pushes
`feat/world-visuals` via the HTTPS credential route, builds v8, flips the release server
(`tools/wh_release_flip.py`), verifies **served** bytes, journals, ticks GOALS.md. Children never
push. Testerbot **FAIL** → remediation card + re-gate (or IO inline-landing per the 2-death law,
disclosed in the round note).

Post-gate slice — serve-flip verification (curl-only, no browser; AFTER IO's commit + flip):

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://172.16.5.1:8793/current/prototype/builds/v8-playable.html
curl -s http://172.16.5.1:8793/current/prototype/builds/v8-playable.html | grep -c north_hollow_den
curl -s http://172.16.5.1:8793/current/prototype/builds/v8-playable.html | grep -c rot_brood_den
```

**Pass.** HTTP 200 AND served-byte counts ≥ 6 for BOTH markers — SERVED bytes, never the repo
copy. A 200-with-0-count means the flip is stale: IO re-runs the flip and re-verifies. Nicko's
playtest remains the final acceptance bar; this valspec NEVER substitutes for it.

---

## Closing JSON template (machine-decidable verdict artefact)

The verdict run writes this object to the head of the verdict document (and, if IO wants it
machine-readable, to `io/specs/cc-nd1-rb1-dens-verdict.json`). Every `tree` value is a sha256
read at the verdict; the round's law is that only `CONFIG.js`, the bundle and the two hash
fields may differ from V-0.1.

```json
{
  "template_version": "cc-nd1-rb1-v1",
  "round": "CC-ND1+RB1",
  "verdict": "PENDING",
  "valspec": "io/specs/cc-nd1-rb1-dens-valspec.md",
  "base_commit": "13479d481cc61977c02f341c2bbe3c50f5ba42e6",
  "head_at_verdict": "<40-hex>",
  "markers": { "north_hollow_den": 0, "rot_brood_den": 0 },
  "rows": { "nd1": { "props": 11, "nodes": 4 }, "rb1": { "props": 7, "spawns": 3 } },
  "tree": {
    "prototype/js/CONFIG.js": "<sha256 at verdict>",
    "prototype/js/gather.js": "492d6337061244362be39809d1f71dc5a5cb306a6a32e5394c6e9a766fbbf6ea",
    "prototype/js/game.js": "d3eb64994e21e885fb401aa734ef93558ea0416d61e24758ed80ec681e51148c",
    "prototype/index.html": "09530cf87cc41092bd0c4887ea7d8c8f822cf41b35281f3875437053aeceec2b",
    "prototype/js/assets.js": "9f86327d83cf5cc5c232f9d2351a2f87d028d0020d37bad4e6f34ba03f9037df",
    "prototype/js/region-manager.js": "a71cf0979c5776806ad5df4838a7ff6158965bacc8a33ae68bd82ec709bfc491",
    "prototype/js/region-defs.js": "461a8112a2063775b3bb99ab3821953cd737e2a603f0922ecad011caddf5e06b",
    "prototype/js/save.js": "823fad17167c3bff2a5663bd3ba510867cdeb2bfe3a0682352492f1609574e11",
    "prototype/js/enemy.js": "ef4e3c7717c5cea99a252cef63f06ab6d74a19f9cda6b0660b1117abe7ffa636",
    "prototype/js/wh-ground.js": "f9775cb00f03ae36d5cd15c870de02b73f2ce46bcb34467fa230d4b0500aacb5",
    "prototype/js/player.js": "ce510d490e2e72703a84f5d3e3a6f34104f78ff7c16710ee2ca44485a4a61909"
  },
  "config_blocks": {
    "wolfPacks_3714_3734": "2e2afb6097e39a166f58107231e3f74cfbdfe77f06e383a658db5b20a8dfd1bd",
    "roads_2752_2799": "5c54220c8260afc4b8a2f4872928fa655c9b5fffa840ca9935d229efdae64994",
    "gather_nodeTypes": "c31ad7e1609dc300af28ea7b4c57eb2b96cd6c962d6b179f6773aa175cb6708c",
    "enemy_rotspawn_3522_3535": "0daa4094aefd6d4e3e6b51f8206b353d39f5a50f361377b516e65ab495e01fc1",
    "world_occluderFade_184_193": "63f3539d7242ef4fb378cb45dcef4073c485c6e06f5757183e79804a15bdf62a",
    "regionD": "3d280ee94d160202568a0412819c04cd45607bd170d48653d36255c34c6360db",
    "regionE": "c3e08dc1a02f3b23f5421ceda4fb15d2dad2a84a145e24709bb146b54340f469",
    "regionF": "c90913bb592714e5e07fbdb59ba51ad89996a5f402b20f3020779f599528558c",
    "regionG": "9d79b8d914481de6a07433235a657dd615de70d45cc0823d241bbe65b8f5f027",
    "regionH": "95df1af75f7773da75a5c3e679e5882b19ed9dc8a16f64f7ff27d73be8190b23",
    "regionI": "e3fcf14ebc0c9f64782b892b3e0fc1ba7ff9104713f8b8868983fd87e3e5e4ed",
    "regionJ": "b7527fd2e3a8f91d285ef8cb71cefbe5ad7b56a0bc2dc6a7b29d9a55cb75fd38",
    "regionK": "30f7b53e121b8e37576cdd063462fbad1ad0724ed826e16106181238136cc7b9",
    "regionL": "8ffa1420c44ff4e3a906e415cb07f6dc0a75c6a116ff836254521c2f8f9a35db",
    "regionA": "e143106d4f6ee608313c02cfc48b4bf6a7916117c792639d5e5d240c8cd65924",
    "regionB": "13a9887d119b11414608d1a7872d9ebfbe90b40cecddba0a4ea3e817a3c4486a"
  },
  "sites": {
    "nd1": { "center": [null, null], "band_used": "derived pocket (N-1)", "clearance": "CLEARED", "min_margins": {} },
    "rb1": { "center": [null, null], "band_used": "§2 band pocket", "clearance": "CLEARED", "min_margins": {} }
  },
  "checks": {
    "V-1": "PENDING", "V-2": "PENDING", "V-3": "PENDING", "V-4": "PENDING",
    "V-5": "PENDING", "V-6": "PENDING", "V-7": "PENDING", "V-8": "PENDING",
    "V-9": "PENDING", "V-10": "PENDING", "V-11": "PENDING", "V-12": "PENDING"
  },
  "blocking": [],
  "recorded_deviations": [],
  "filler_fields": ["sites.nd1.center", "sites.rb1.center", "sites.*.min_margins", "checks.*"],
  "filler_note": "null / PENDING values are placeholders: the verdict run fills them from the landed CONFIG and the two audit scripts. Any placeholder left at verdict time = the check was not run = FAIL."
}
```

---

*Author: Testerbot (gate order 2). Base 13479d4. This file is the only file Testerbot writes this
round; the game, the tools and the sibling scripts are read-only to the validator.*
**VERDICT: PASS**

## V-CLOSING (verdict binding + errata, IO gate order 4, 2026-12-25)

Executed verbatim: 12/12 green, zero blocking; the clearance re-derivation from
scratch reproduced all 28 family values to 0.00 m; region J adjudication:
base and landed byte-identical at 33dff114 - the valspec quoted pin
(b7527fd2) is a SPEC-PIN ARTEFACT, unreproducible from any contiguous range,
commit, or newline variant; byte-identity by sha256 wins (ART-1). ART-2:
the occluderFade range label reads 184..196, not 184..193 (benign label slip,
digest genuine). ART-3 (CONDITION SATISFIED): IO rebuilt v8 in the worktree
before the flip; served bytes verified >= 17 ND1 / 12 RB1 markers.

```json
{
  "template_version": "cc-nd1-rb1-v1",
  "round": "CC-ND1+RB1",
  "verdict": "PASS",
  "validator": "testerbot",
  "gate": "gate order 4 (closing verdict), executed verbatim against the built tree",
  "valspec": "io/specs/cc-nd1-rb1-dens-valspec.md",
  "spec_of_record": "io/specs/cc-nd1-rb1-dens-spec.md",
  "base_commit": "13479d481cc61977c02f341c2bbe3c50f5ba42e6",
  "head_at_verdict": "bc05a46fdcc136894c25e7c643da932a98f20295",
  "code_base": "775ab90",
  "repo": "/tmp/wh-worldfeat",
  "branch": "feat/world-visuals",
  "markers": { "north_hollow_den": 17, "rot_brood_den": 12 },
  "marker_source": "rebuilt bundle on a byte-identical clone at HEAD bc05a46 + the landed CONFIG (BUILD_EXIT=0)",
  "rows": { "nd1": { "props": 11, "nodes": 4 }, "rb1": { "props": 7, "spawns": 3 } },
  "tree": {
    "prototype/js/CONFIG.js": "6f238a527601a52b97cf625d6f3c46b33fea851bfe724095901df1addff6fdb1",
    "prototype/js/gather.js": "492d6337061244362be39809d1f71dc5a5cb306a6a32e5394c6e9a766fbbf6ea",
    "prototype/js/game.js": "d3eb64994e21e885fb401aa734ef93558ea0416d61e24758ed80ec681e51148c",
    "prototype/index.html": "09530cf87cc41092bd0c4887ea7d8c8f822cf41b35281f3875437053aeceec2b",
    "prototype/js/assets.js": "9f86327d83cf5cc5c232f9d2351a2f87d028d0020d37bad4e6f34ba03f9037df",
    "prototype/js/region-manager.js": "a71cf0979c5776806ad5df4838a7ff6158965bacc8a33ae68bd82ec709bfc491",
    "prototype/js/region-defs.js": "461a8112a2063775b3bb99ab3821953cd737e2a603f0922ecad011caddf5e06b",
    "prototype/js/save.js": "823fad17167c3bff2a5663bd3ba510867cdeb2bfe3a0682352492f1609574e11",
    "prototype/js/enemy.js": "ef4e3c7717c5cea99a252cef63f06ab6d74a19f9cda6b0660b1117abe7ffa636",
    "prototype/js/wh-ground.js": "f9775cb00f03ae36d5cd15c870de02b73f2ce46bcb34467fa230d4b0500aacb5",
    "prototype/js/player.js": "ce510d490e2e72703a84f5d3e3a6f34104f78ff7c16710ee2ca44485a4a61909",
    "prototype/builds/v8-playable.html": "4dcabfed5236beb8f8613fb139c63698574b707dd3fffd4fb272cd8bc054fc69"
  },
  "config_blocks": {
    "wolfPacks_3714_3734": "2e2afb6097e39a166f58107231e3f74cfbdfe77f06e383a658db5b20a8dfd1bd",
    "roads_2752_2799": "5c54220c8260afc4b8a2f4872928fa655c9b5fffa840ca9935d229efdae64994",
    "gather_nodeTypes": "c31ad7e1609dc300af28ea7b4c57eb2b96cd6c962d6b179f6773aa175cb6708c",
    "enemy_rotspawn_3522_3535": "0daa4094aefd6d4e3e6b51f8206b353d39f5a50f361377b516e65ab495e01fc1",
    "world_occluderFade_184_196": "63f3539d7242ef4fb378cb45dcef4073c485c6e06f5757183e79804a15bdf62a",
    "regionA": "e143106d4f6ee608313c02cfc48b4bf6a7916117c792639d5e5d240c8cd65924",
    "regionB": "13a9887d119b11414608d1a7872d9ebfbe90b40cecddba0a4ea3e817a3c4486a",
    "regionC": "8905107e2dfb319e56284ee9967125a267164c1c100f7d945f1f62a9d714d9f7",
    "regionD": "3d280ee94d160202568a0412819c04cd45607bd170d48653d36255c34c6360db",
    "regionE": "c3e08dc1a02f3b23f5421ceda4fb15d2dad2a84a145e24709bb146b54340f469",
    "regionF": "c90913bb592714e5e07fbdb59ba51ad89996a5f402b20f3020779f599528558c",
    "regionG": "9d79b8d914481de6a07433235a657dd615de70d45cc0823d241bbe65b8f5f027",
    "regionH": "95df1af75f7773da75a5c3e679e5882b19ed9dc8a16f64f7ff27d73be8190b23",
    "regionI": "e3fcf14ebc0c9f64782b892b3e0fc1ba7ff9104713f8b8868983fd87e3e5e4ed",
    "regionJ": "33dff114e282bb11051a9ad9dd6a69039f3057bf8c35cf03a27eb7cbb6a761b5",
    "regionK": "30f7b53e121b8e37576cdd063462fbad1ad0724ed826e16106181238136cc7b9",
    "regionL": "8ffa1420c44ff4e3a906e415cb07f6dc0a75c6a116ff836254521c2f8f9a35db"
  },
  "config_arrays_regionC": {
    "props_936_1362": "9ca4197f2c8debda7bd20f45072255acb43d273f9e891d5dd2617959122bf151",
    "enemies_689_772": "dee817f3c4601f152d534aac557bb99ecb378fcd0595569b55b9abe6ce6600dc",
    "nodes_1367_1399": "9d60d837b8664262190ed4a81c4a43d65efb8c54f29dee7c2c2e98b6aa207de5"
  },
  "sites": {
    "nd1": {
      "center": [-108.0, -519.4],
      "band_used": "derived pocket (N-1; amended west shelf x -130..-80, z -615.4..-480)",
      "clearance": "CLEARED",
      "rows": 15,
      "min_margins": { "G5c_n_props_mutual": 2.75, "G6b_n_nodes_other_props": 3.08, "G6a_n_nodes_trees": 4.31, "G6d_n_nodes_center": 11.0, "G2_n_union_waypoints_wolves": 55.26, "G7_n_c_center": 196.65, "max_abs_y_m": 1.01, "max_slope_deg": 5.317 }
    },
    "rb1": {
      "center": [52.5, -315.0],
      "band_used": "§2 band pocket (amended envelope x 44.0..101.5, z -336.0..-313.0)",
      "clearance": "CLEARED",
      "rows": 10,
      "min_margins": { "G6a_r_spawns_mutual": 5.78, "G5d_r_props_spawns": 3.55, "G5c_r_props_mutual": 3.2, "G2_r_site_waypoints": 61.92, "G4_r_props_road_edge": 32.05, "G6c_r_site_in_triangle": "inside", "max_abs_y_m": 3.399, "max_slope_deg": 6.874 }
    }
  },
  "checks": {
    "V-1": "PASS", "V-2": "PASS", "V-3": "PASS", "V-4": "PASS",
    "V-5": "PASS", "V-6": "PASS", "V-7": "PASS", "V-8": "PASS",
    "V-9": "PASS", "V-10": "PASS", "V-11": "PASS", "V-12": "PASS"
  },
  "blocking": [],
  "recorded_deviations": [
    "XD-1 ND1 seat outside the §1 band (N-1: 0/105,651 band points pass; west shelf amended bc05a46)",
    "XD-2 RB1 seat (52.5,-315.0) inside the derived pocket",
    "XD-3 row positions/rotY/scale",
    "XD-5/XD-7 markers 17/12, one hit per source line, >=4 contributors",
    "XD-9 blightcap dressing-only, no RB1 gather row / nodeType",
    "XD-10 layout_pins.json present and exact (0.0 m)",
    "XD-11 prose-only zone notes on rotspawn rows",
    "ART-1 valspec regionJ pin b7527fd2..fd38 unreproducible (no commit, range or variant); tree byte-identical; 33dff114..61b5 bound",
    "ART-2 valspec occluderFade range label 184..193 -> digest reproduces on 184..196; bytes unchanged",
    "ART-3 tracked bundle not regenerated in the worktree (0/0, 4dcabfed..54fc69); V-1 reproduced on a byte-identical clone (exit 0, 17/12)"
  ],
  "artefacts": ["ART-1 regionJ spec pin", "ART-2 occluderFade range label", "ART-3 bundle-not-landed (IO close-out condition)"],
  "served_bytes_check": "NOT RUN — post-commit surface (IO flips, then curl counts both markers >= 6 on SERVED bytes)",
  "playtest": "Nicko's playtest remains the final acceptance bar; this valspec never substitutes for it",
  "filler_fields": ["sites.nd1.center", "sites.rb1.center", "sites.*.min_margins", "checks.*"],
  "filler_note": "All placeholders filled from the landed CONFIG and this run's re-derivation; no PENDING value remains."
}
```
