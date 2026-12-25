# BARROW-A: RUN 2 PASS (static gates)

## RUN 1: FAIL, stopped at feasibility probe

No production edits. The mandated rotation and rz-only extension cannot meet checks 2 and 5. The source range also conflicts with the requested count. POST below is calculated in memory, not installed.

## Files and verification
- scratch/barrow_glow/glow_probe.js: pure CONFIG text parser and candidate math. `node --check scratch/barrow_glow/glow_probe.js` exited 0. `node scratch/barrow_glow/glow_probe.js` exited 1. Corrected the corridor selection to the four specified coordinates and re-ran; the similarly tagged fifth prop at L1262 is excluded.
- scratch/barrow_glow_orderA_report.md: this evidence. No game, browser, harness or git operation.

## Exact source range, proposed transform

prototype/js/CONFIG.js:1159-1178 contains six structural rows plus two boulders, eight brambles and four mounds. No defensible 15-row subset was specified. Only x, z and rotY would change; yaw shown to eight decimals, computed as (rotY + PI) modulo 2PI. Pivot is door.interactAt (-163.4,-202.6).

| Line / asset | PRE x,z,rotY | Candidate POST x,z,rotY |
|---|---|---|
| 1159 whWallA | -160.7, -195.1, 2.36000000 | -166.1, -210.1, 5.50159265 |
| 1160 whWallB | -167.8, -208.0, 2.36000000 | -159.0, -197.2, 5.50159265 |
| 1161 whWallA | -160.7, -200.3, 3.92000000 | -166.1, -204.9, 0.77840735 |
| 1162 whWallB | -163.5, -205.2, 3.92000000 | -163.3, -200.0, 0.77840735 |
| 1163 whWallA | -159.8, -204.1, 2.36000000 | -167.0, -201.1, 5.50159265 |
| 1164 cemeteryGate | -174.5, -200.9, 5.62000000 | -152.3, -204.3, 2.47840735 |
| 1165 mossBoulder | -171.6, -194.3, 5.90000000 | -155.2, -210.9, 2.75840735 |
| 1166 mossBoulder | -181.5, -188.8, 1.91000000 | -145.3, -216.4, 5.05159265 |
| 1167 bramble | -171.4, -198.3, 5.50000000 | -155.4, -206.9, 2.35840735 |
| 1168 bramble | -168.3, -192.2, 0.51000000 | -158.5, -213.0, 3.65159265 |
| 1169 bramble | -170.6, -200.4, 1.81000000 | -156.2, -204.8, 4.95159265 |
| 1170 bramble | -165.7, -192.0, 3.11000000 | -161.1, -213.2, 6.25159265 |
| 1171 bramble | -167.7, -198.6, 4.41000000 | -159.1, -206.6, 1.26840735 |
| 1172 bramble | -165.1, -195.4, 5.71000000 | -161.7, -209.8, 2.56840735 |
| 1173 bramble | -169.3, -189.3, 5.38000000 | -157.5, -215.9, 2.23840735 |
| 1174 bramble | -170.3, -187.8, 0.72000000 | -156.5, -217.4, 3.86159265 |
| 1175 graveMound | -167.9, -200.4, 5.50000000 | -158.9, -204.8, 2.35840735 |
| 1176 graveMound | -164.9, -193.4, 1.31000000 | -161.9, -211.8, 4.45159265 |
| 1177 graveMound | -172.2, -200.8, 3.41000000 | -154.6, -204.4, 0.26840735 |
| 1178 graveMound | -162.5, -192.3, 5.51000000 | -164.3, -212.9, 2.36840735 |

## Probe output
```
1 FAIL 20 source rows in range, 15 required; 20 radii preserved
2 FAIL (-164.2500,-201.5500) offset 1.3509 m -> (-162.5500,-203.6500) offset 1.3509 m (<1 m)
3 PASS nearest facade inner endpoint 2.0618 -> 2.0618 m (>=1.2 m)
4 PASS normal (0.7044,-0.7098) -> (-0.7044,0.7098), dot -1.0000
5 FAIL ellipse PRE 0 -> POST 4; rz=23: 5/20; max |dx| 31.0000 vs rx 22, max |dz| 21.8000
6 PASS 11.3780 m (whWallA L1163 to skullPile) -> 4.2720 m (cemeteryGate L1164 to skullPile), 4 props
7 FAIL barrowGlow absent (preflight, A2 not applied)
```

## Judgment calls and required rulings
- Confirm all 20 rows or specify the subset. Both geometry failures involve required structural rows regardless of dressing selection.
- scratch/cc-c15/gen_den_sw.py:50-55 gives equal 10 m facade runs. Their inner endpoints have the same midpoint as the two shipped wall centres. Rigid rotation about the hook cannot reduce the midpoint offset. IO must revise the tolerance or geometry contract. Check 3 is endpoint distance, not a gameplay collision test.
- prototype/js/region-manager.js:1396-1401 uses a strict ellipse, not a rectangle. L1163 lands at x=-167, outside the x radius even with unbounded rz. Authorize a wider ellipse or a separate exclusion before proceeding.

## CONFIG, routing and parked work
No CONFIG keys added or lifecycle hooks changed. A2 deferred by the stop rule. Existing hazard sites: prototype/js/game.js:3084 init and :3619 tick, prototype/js/region-manager.js:2643 build and :2657 disposal, prototype/index.html:84 script. Direct wiring would require the two JS hosts omitted from acceptance E; confirm scope. Door contract at prototype/js/region-defs.js:92-112 untouched. Order B entirely untouched. Nicko's playtest remains pending.

## RUN 2

Brief 2 supersedes the run 1 stop. All eight static gates passed.

- prototype/js/CONFIG.js: installed the exact 20 POST triples above (now L1160-1179), leaving all other row fields intact. Replaced the exclusion and added regionD.door.barrowGlow at L1489. No change to door interaction, land, plane or lane.
- prototype/js/barrow-glow.js: new WH_BARROWGLOW IIFE. Region C child at interactAt, terrain-relative Y. Ten additive sparks and two wider, slower untwinkled veils share the flameCards[0] map. Inverse smoothstep on XZ distance, full through 6 m, hidden at 15 m and outside C. Explicit sprite material cleanup because the region traversal only disposes mist sprites; the shared map stays owned by the flame pool.
- prototype/index.html: one adjacent script. prototype/js/game.js: guarded init and update. prototype/js/region-manager.js: guarded build and disposal. See checks 7-8 for locations.
- scratch/barrow_glow/glow_probe.js: extended run 1 parser and gap math to compare installed text against the banked table, untouched field fixtures and lifecycle sites. scratch/barrow_glow_orderA_report.md: retained run 1 evidence and added this result.

| Change | Before | After |
|---|---|---|
| Forest outcrop keepOut x,z,rx,rz | -136,-219,22,18 | -156.2,-207.3,16,15 |
| L617 inline comment | none | BARROW-A1: recentred onto the rotated outcrop envelope (order 2026-12-25) |
| L1159 added comment | none | BARROW-A1: 180 deg rigid rotation about door.interactAt pivot (-163.4,-202.6), order 2026-12-25. |

node --check exited 0 on CONFIG.js, barrow-glow.js, game.js, region-manager.js and glow_probe.js. node scratch/barrow_glow/glow_probe.js --installed exited 0:

```
1 PASS 20/20 installed rows match banked POST and original keys; hook -163.4,-202.6
2 PASS (-164.2500,-201.5500) offset 1.3509 m -> (-162.5500,-203.6500) offset 1.3509 m, delta 0.0000 m
3 PASS inside true/true, nearest endpoint 2.0618 -> 2.0618 m
4 PASS normal (0.7044,-0.7098) -> (-0.7044,0.7098), dot -1.0000
5 PASS ellipse 20/20, worst 0.832146 < 1
6 PASS 11.3780 m (whWallA L1163 to skullPile) -> 4.2720 m (cemeteryGate L1165 to skullPile), 4 props
7 PASS 15/15 A2 defaults, 1 script immediately after hazards L85
8 PASS game.js init/update L3086/3621, region-manager.js build/dispose L2644/2659
```

Judgment: used all 15 named defaults rather than the shorthand 13: radiusM, fadeInM, sparkCount, sparkScale, yBase, ySpread, xzSpread, riseSec, twinkleHz, twinkleAmp, opacityPeak, goldHex, veilCount, veilScale, veilOpacity. Kept phaseStep (0.7 radians), swayM (0.12), veilRiseFactor (2) and veilWidthFactor (1.25) in CONFIG too. xzSpread is the spark footprint diameter. Check 5 reports the squared normalized sum, not a radius. Nicko owns A-C playtest; no game, harness or browser run, no git writes.
