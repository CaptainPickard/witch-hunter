# BARROW-A3: STOP at PRE enumeration

Three hits, two outside the named set. Removed rows: none. No CONFIG edits or markers. No POST or byte-match claims. IO ruling needed on scope before removal. No git, game, browser or harness.

## PRE (installed A1 POST bank)

node --check scratch/barrow_glow/glow_probe.js passed silently. node scratch/barrow_glow/glow_probe.js --los exited 1 by design on the stop rule. Verbatim output:

```text
1 PASS 20/20 installed rows match banked POST and original keys; hook -163.4,-202.6
LOS -150.8,-215.2 -> -163.4,-202.6; length 17.8191 m; half-width 1.5 m; centre limit 6.0 m; 3/20 hits
whWallB x=-163.3 z=-200 yaw=0.77840735 perp=1.9092 m along=19.5869 m hook=2.6019 m
bramble x=-159.1 z=-206.6 yaw=1.26840735 perp=0.2121 m along=11.9501 m hook=5.8728 m OUTSIDE SUSPECT SET
graveMound x=-158.9 z=-204.8 yaw=2.35840735 perp=1.6263 m along=13.0815 m hook=5.0090 m OUTSIDE SUSPECT SET
STOP: 2 hit(s) outside named suspects
2 PASS (-164.2500,-201.5500) offset 1.3509 m -> (-162.5500,-203.6500) offset 1.3509 m, delta 0.0000 m
3 PASS inside true/true, nearest endpoint 2.0618 -> 2.0618 m
4 PASS normal (0.7044,-0.7098) -> (-0.7044,0.7098), dot -1.0000
5 PASS ellipse 20/20, worst 0.832146 < 1
6 PASS 11.3780 m (whWallA L1163 to skullPile) -> 4.2720 m (cemeteryGate L1165 to skullPile), 4 props
7 PASS 15/15 A2 defaults, 1 script immediately after hazards L85
8 PASS game.js init/update L3086/3621, region-manager.js build/dispose L2644/2659
```

## Judgment calls

Used a finite segment with round ends. Perp and along describe row centres; intersection tests use ground footprints per prototype/js/region-manager.js (local-X wall circles with CONFIG radius, quarter-radius bramble trunk, full graveMound radius). Widths from scratch/cc-c15/gen_den_sw.py, scratch/cc-c17/ledger2_probe.js and io/reports/2026-10-02-world-r5-implementation.md. These are static proxies, not a visual occlusion test. The whWallB centre projects past the hook but a wall circle overlaps. The bramble centre itself lies inside both gates, so the stop does not depend on footprint radius. cemeteryGate fails the 6 m centre gate. Named whWallA at -167,-201.1 does not intersect; installed yaw is 5.50159265, not the brief's 0.7784. Used asset and coordinates, not line numbers. Checks 1-8 above describe the untouched installation only.

VERDICT: PENDING


## RUN 2: BARROW-A3 static PASS

R1-R3: all three PRE hits reached CONFIG.js:1491 barrowGlow.yBase (1.2 m). No short or unknown hits. Removed only these three, within stop rule v2. POST has no footprint hits.

| PRE CONFIG.js slot | Asset | Height calculation (m) | Decision |
|---|---|---|---|
|1163|whWallB|boundaryWall.heightM = 7.2 (CONFIG.js:2938)|REMOVE R1|
|1172|bramble|(0.9034000039100647 - (-0.8938000202178955)) × 1.60 × 0.45 = 1.2939840173721315|REMOVE R2|
|1176|graveMound|(0.9484999775886536 - (-0.8429999947547913)) × 1.10 = 1.9706499695777895|REMOVE R2|

Sources under prototype/js: assets.js:47 and :20 map to art-direction/3d/assets/biome_library/wh-bramble-pixelated.glb and art-direction/3d/assets/graveyard/grave-mound-pixelated.glb respectively. Both GLB JSON chunks have one identity node, meshes[0].primitives[0].attributes.POSITION = 1; probe reads accessors[1].max[1] minus min[1]. This matches assets.js:435-446,755-757,915-919 (identity Box3 height, cached before sink, getMeta). No rendered or estimated bounds. region-manager.js:442-448,480-485,513-514,536-546 classify bramble as vegetation (CONFIG.js:3096 trunkTopFrac), graveMound as solid; :519-530 uses configured wall height, not sy. player.js:2565-2568,2605-2607 uses h relative to fy. R2 compares h alone to yBase, not absolute terrain elevation. Retained run-1 footprint assumptions.

### Removal markers and byte checks

Compared raw lines, including terminators, against a pre-edit CONFIG.js copy with equal line count. Output:

```text
Byte PASS: only changed lines [1163, 1172, 1176]
      // BARROW-A3: removed silhouette blocker (order 2026-12-25), was whWallB at -163.3,-200.0
      // BARROW-A3: removed silhouette blocker (order 2026-12-25), was bramble at -159.1,-206.6
      // BARROW-A3: removed silhouette blocker (order 2026-12-25), was graveMound at -158.9,-204.8

Survivors, door including land and glow, keepOut: identical
```

This includes both land destinations (door starts L1474), keepOut L617 and every surviving ensemble row. Check 6 compares the historical A1 PRE bank to installed rows. For A3 specifically, nearest skullPile clearance remains 4.2720 m before and after (cemeteryGate L1165 to skullPile L1261).

### Facade run consequence

whWallA (-167.0,-201.1) remains 3.9051 m centre-to-centre from whWallA (-166.1,-204.9), within 8 m. Not stranded by R5. Nothing moved.

### PRE: node scratch/barrow_glow/glow_probe.js --los --pre (before editing CONFIG, exit 0)

```text
1 PASS 20/20 installed rows match full bank and original keys; hook -163.4,-202.6
LOS -150.8,-215.2 -> -163.4,-202.6; length 17.8191 m; half-width 1.5 m; centre limit 6.0 m; 3/20 hits
whWallB x=-163.3 z=-200 yaw=0.77840735 perp=1.9092 m along=19.5869 m hook=2.6019 m h=7.2 m REMOVE
bramble x=-159.1 z=-206.6 yaw=1.26840735 perp=0.2121 m along=11.9501 m hook=5.8728 m h=1.2939840173721315 m REMOVE
graveMound x=-158.9 z=-204.8 yaw=2.35840735 perp=1.6263 m along=13.0815 m hook=5.0090 m h=1.9706499695777895 m REMOVE
Disclosure (short or unknown): none
LOS PASS 3 occluders >= 1.2 m; authorized removals 3
2 PASS (-164.2500,-201.5500) offset 1.3509 m -> (-162.5500,-203.6500) offset 1.3509 m, delta 0.0000 m
3 PASS inside true/true, nearest endpoint 2.0618 -> 2.0618 m
4 PASS normal (0.7044,-0.7098) -> (-0.7044,0.7098), dot -1.0000
5 PASS ellipse 20/20, worst 0.832146 < 1
6 PASS 11.3780 m (whWallA L1163 to skullPile) -> 4.2720 m (cemeteryGate L1165 to skullPile), 4 props
7 PASS 15/15 A2 defaults, 1 script immediately after hazards L85
8 PASS game.js init/update L3086/3621, region-manager.js build/dispose L2644/2659
```

### POST: node scratch/barrow_glow/glow_probe.js --los (exit 0)

```text
1 PASS 17/17 installed rows match removal-adjusted bank and original keys; hook -163.4,-202.6
LOS -150.8,-215.2 -> -163.4,-202.6; length 17.8191 m; half-width 1.5 m; centre limit 6.0 m; 0/17 hits
Disclosure (short or unknown): none
LOS PASS 0 occluders >= 1.2 m; authorized removals 3
Facade whWallA:-167,-201.1 nearest whWallA:-166.1,-204.9 3.9051 m; stranded=false
2 PASS (-164.2500,-201.5500) offset 1.3509 m -> (-162.5500,-203.6500) offset 1.3509 m, delta 0.0000 m
3 PASS inside true/true, nearest endpoint 2.0618 -> 2.0618 m
4 PASS normal (0.7044,-0.7098) -> (-0.7044,0.7098), dot -1.0000
5 PASS ellipse 17/17, worst 0.832146 < 1
6 PASS 11.3780 m (whWallA L1163 to skullPile) -> 4.2720 m (cemeteryGate L1165 to skullPile), 4 props
7 PASS 15/15 A2 defaults, 1 script immediately after hazards L85
8 PASS game.js init/update L3086/3621, region-manager.js build/dispose L2644/2659
```

node --check scratch/barrow_glow/glow_probe.js passed silently before PRE and POST. node --check prototype/js/CONFIG.js passed silently after removal. No git, browser, game or harness. Nicko's visual acceptance remains outstanding.

BUILD: COMPLETE
