# CC-ND1 + RB1 SPEC — North Wolf Den + Rot Spawn Brood Den (Forest of the Old King)

Issued by IO, 2026-12-25, at Nicko's order: "lets give all these enemies a
home in the current main old king Forest area. Also the den issue as well."
His clarify picks option A: orphans only — the deep-dungeon encounters stay
where they are. Two items, one round, both region C (Forest of the Old King):
(1) CC-ND1: the NORTH wolf den body (the doc 41 L9 site the wolfPacks
registry already references at CONFIG wolfPacks 'north' "L9 Wolf den North");
(2) CC-RB1: a Rot Spawn brood den (the type's only live home today is the
rotmother's runtime brood spawner in region D — zero static spawn rows
anywhere).

BUILDER RUNNER: Devbot (children never commit; IO is the sole git
gatekeeper). Validation spec: Testerbot authors io/specs/cc-nd1-rb1-dens
-valspec.md BEFORE the build (gate order 2). Proven siblings are the law
shaped as: io/specs/cc-wd1-west-wolfpack-den-spec.md +
io/specs/cc-ed1-east-wolfpack-den-spec.md + their valspecs (read them
FIRST; the row vocabulary, clearance families G-1..G-7, the site-probe
method, the palette law and the strict-sibling discipline carry wholesale).

## 0. LAWS (hard)
- NO new assets, NO new CONFIG keys, NO behavior changes, NO pack/wolf-row
  changes (the ND1 law: the den site is WHERE the pack lives, not a
  mechanical change; the north/l8 wolves keep their exact loop), NO new
  gather node types (the larder = bonePile nodes, boneShard x2, respawn 150,
  the WD1/ED1 identity), NO new items/recipes.
- RB1 adds rotspawn SPAWN ROWS + dressing only; CONFIG.enemy.rotspawn is
  COMPLETE and untouched (26 hp / 5 dmg / 0.8 scale / chase-melee / lunge /
  rot-silk loot / leashRadius 24); the rotmother's region D brood spawner
  table (minions cap 3 / interval 7.0) is UNTOUCHED. The brood den is the
  forest nest of the young — her outcrop stays region D.
- The deep-dungeon encounters stay byte-where-they-are (scarreader region J,
  zealots+vault, lastchancel chamber, tithe captain): this round adds NO row
  to any of those regions and touches NO deep-run line.
- Palette law: indigo/charcoal base, den dressing = bone/bare-earth neutrals,
  NO new warm accents (the CC-WD1 anchor law, both items).
- Site law (both items): terrain-seat probe (the y band + slope <= 8.6 deg
  over 1 m), clearance.py G-1..G-7 families re-derived for the new seats,
  the row layouts FINAL + constraint-solved in the spec (the builder runs
  the audit with the existing scratch tooling and pins the final numbers in
  the build report; Testerbot re-derives in the verdict).
- Zero-alloc / byte-stability laws as always; game.js diff EMPTY allowed to
  change ONLY if the build tooling requires the row arrays' region map —
  game.js diff MUST BE EMPTY (prop/gather/spawn rows live in CONFIG).
  prototype/index.html untouched. The park-lane byte-stability set from the
  P1-7 valspec section 1.0 applies.

## 1. CC-ND1 — North Wolf Den (source of truth: docs/planning/41 Family 1;
CONFIG wolfPacks 'north' row's own L9 comment)
- Bestiary grammar: wolves = no block/parry; zero new combat fields.
- Territory: the north pack patrols x -25..-6.9 at z -516..-521 (packId
  'north', 4 wolves + spawnSpread 6). Den hollow center SOUTH-OF/SIDE-OF the
  patrol loop, G-2 = nearest row/waypoint >= 25.0 m (the WD1 recomputation
  law), everything else G-1..G-7 as the ED1 valspec froze them (player spawn
  >= 36 m, fires, road edges, corridor, C-center <= 262 m cap).
- ND1 BAND AMENDMENT (CC-ND1+RB1 valspec finding N-1, Testerbot: the
  original (-35..0)x(-570..-540) band is INFEASIBLE - northRoad bisects its
  east half and the waypoint (-30,-548) disc covers the west; 0 of 105,651
  lattice points pass, best combined margin -4.41 m): the governing ND1
  envelope is x in [-130,-80], z in [-615.4,-480.0] (verified feasible; a
  fully compliant 15-row layout exists there by reference solve). The site
  keeps the pack-territory intent: the den rides the pack's HOME quadrant,
  the patrol loop connects by the pack's own roaming.
- Row family EXACTLY the sibling shape: 3 deadTree thicket mouth (facing the
  pack's patrol = N-facing arc, the tallest mid = the mouth's gate), 3
  mossBoulder hollow rim, 2 skullPile + 1 buriedCoffin larder (a past
  victim's cache), 2 rubblePile chewed earth; 4 bonePile gather nodes
  (mutual >= 6.0, props >= 3.0-4.0 per CONFIG.gather.placement, center
  <= 12 from the hollow). 11 prop rows + 4 node rows, the sibling counts.
- Art anchor: concept-05-night-ambush.png (the den-family anchor; re-confirmed
  against the north site, the palette law binds).

## 2. CC-RB1 — Rot Spawn Brood Den (source of truth: docs/planning 41 Family 1
lair grammar + the CC-C8 outcrop precedent; CONFIG.enemy.rotspawn row)
- The site: a nest hollow in region C's mid-north forest. RB1 BAND AMENDMENT
  (the valspec's feasibility run, 652 candidate centres): the governing
  envelope is x in [44.0,101.5], z in [-336.0,-313.0] (binding factors: the
  pack loops >= 60, the eastRoad/stoneRing edges >= 30, the 2 nearest props
  >= 25).
- Structure rows (the CC-C8 den-kit vocabulary, NO new assets): a
  stoneSteps nest mouth + a skullPile carrion cache + 2 blightcap fungal
  clusters + 1 rubblePile + 2 deadTree shelter arch = 7 prop rows (the
  rot aesthetic: stone + bone + fungus; the indigo/charcoal law holds).
  VERIFY each asset key exists in CONFIG assets before pinning names (the
  C7/C8 boot-critical comment names crypt stoneSteps, skullPile, blightcap —
  use the EXACT keys in the tree, discard any that does not exist and note
  the substitution).
- Spawn rows: type 'rotspawn' x3 (the brood guards), >= 5.0 m mutual, all
  within leashRadius 24 of the site, >= 25 m inside the C border ring, the
  nest center between them. The 3 rows are the ONLY new enemy rows in all
  region data this round.
- The blightcap rows: if a gather node type for blightcap exists in the
  tree, the site gets 1 blightcap gather node (the rot economy); if not, the
  blightcap stays dressing-only and the report says so. rot-silk stays a
  combat-drop only (no new gather type).
- Loot identity law: nothing else changes.

## 3. ACCEPTANCE (Nicko-phrased)
- A. Wolves: the north pack comes home to a den as real as west/east — walk
  the site, the thicket mouth, the larder; the pack loop unchanged.
- B. Brood: the forest nest holds 3 rotspawn that lunge and fade like ghoul
  hops; killing them yields rot-silk; the rotmother (region D) unaffected.
- C. Nothing else moved: the vault guardians, the delve wardens, the
  chamber — untouched.
- D. The forest still plays: no new obstruction on his paths (the clearance
  families prove it).
- E. FPS unchanged (static rows riding WH_GROUND seats, no new runtime work).

## 4. VALSPEC AUTHOR BRIEF (Testerbot, gate order 2)
Author io/specs/cc-nd1-rb1-dens-valspec.md: freeze the post-539d6a3 tree +
clean status; pin the row layouts after the audit scripts run (the builder
pins finals in the build report — the valspec BUILDS ON the report's pinned
layouts with its own re-derivation of the clearance matrix, the site-probe
bands, the sibling-shape censuses (11+4 / 7+3), the asset-key existence
greps, the zero-new-key/asset/type census, the byte-stability set (game.js,
index.html, the parked lanes, the deep-run regions' enemies arrays,
CONFIG.enemy untouched except NOTHING (rotspawn row included)), node --check
on touched files, and the WH_GROUND seat lines. Machine-decidable verdict
header (VERDICT: PENDING at authoring).

## 5. Fence
Base = post-539d6a3 tip. Allowed: prototype/js/CONFIG.js (region C prop rows
+ gather nodes + the rotspawn spawn rows ONLY), tools/ or scratch/ audit
scripts (new/updated, outside the game), scratch/cc_nd1_rb1/*, the valspec.
game.js, prototype/index.html, every other CONFIG block, the deep regions'
enemies arrays: byte-empty diffs. No new assets. No new CONFIG keys (the
rotspawn row already exists — adding keys = FAIL).
