# ASTRABOT MISSION BRIEF 2 - Barrow Order A RESUME (rulings issued)

2026-12-25, from IO. This resumes Order A after run 1 stopped at the
feasibility probe (correct stop: two IO brief defects + one scope omission,
all ruled below). Brief 1 (io/missions/2026-12-25-barrow-entrance.md) still
stands everywhere not amended here. You are Astrabot in /tmp/wh-worldfeat
(feat/world-visuals). You NEVER commit or push.

Run 1's evidence is banked and IO-verified:
- scratch/barrow_glow_orderA_report.md (the 20-row POST table + probe output)
- scratch/barrow_glow/glow_probe.js (pure CONFIG text parser; extend it - do
  not restart from scratch).

## 0. LAWS (unchanged from brief 1, hard)

- NO game launches, NO harness runs, NO headless-browser smoke runs. Allowed:
  `node --check` on touched js + the pure-text CONFIG probe (no game boot).
- You NEVER commit/push or run git writes. IO is the sole git gatekeeper.
- Work ONLY in /tmp/wh-worldfeat (branch stays feat/world-visuals).
- ALL tunables in CONFIG - no magic numbers in game code.
- NO new GLBs, NO new textures, NO new PointLights; ONE texture ref only
  (the game.flameCards map).
- ONE accent per frame: gold sparkles ONLY at the barrow mouth.
- ONE change order at a time: Order A only (A1 + A2 per rulings). The Order B
  fence in brief 1 section "Order B - do NOT implement" is binding.

## 1. IO RULINGS (run 1 park list - all three resolved)

RULING 1 - ROW COUNT: 20. Rotate ALL rows in CONFIG.js 1159-1178 (6 structural
+ 14 dressing: 2 mossBoulder, 8 bramble, 4 graveMound). Brief 1's "15" was an
IO miscount (9 vs the actual 14 dressing rows). The banked 20-row POST table in
run 1's report is the target state, verified by IO (spot-checked pivots and
yaw wraps). Apply it as-installed.

RULING 2 - GAP-CENTRE CHECK REPLACED. Delete acceptance check 2's "< 1.0 m
post-rotation" - it is geometrically unsatisfiable (distance pivot->gap-centre
is invariant under rotation about the pivot; the shipped value 1.3509 m is
today's working geometry). The real contract:
- 2a. The interact hook (-163.4, -202.6) stays inside the gap; its distance to
  the nearest gap endpoint must be PRESERVED by the rotation (pre == post,
  report both numbers; run 1 measured 2.0618 m both ways - keep >= 1.2 m).
- 2b. Report pre/post gap-centre distance to the hook as an INVARIANCE check
  (both 1.3509 m, delta < 0.01 m), not as an absolute threshold.

RULING 3 - KEEPOUT: RECENTRE + RESIZE the outcrop keepOut row, do NOT stretch
the old rect. The scatter exclusion is a strict ellipse (region-manager.js
1396-1402 clearOfPoints: reject when kx^2 + kz^2 < 1). Replace the row
{ regionId: 'forest_of_the_old_king', x: -136, z: -219, rx: 22, rz: 18 }
with:
  { regionId: 'forest_of_the_old_king', x: -156.2, z: -207.3, rx: 16, rz: 15 }
(IO pre-computed over the POST envelope x [-167.0, -145.3],
z [-217.4, -197.2]: worst normalized row = 0.917 < 1, every POST row inside).
Add a one-line comment on the row: "BARROW-A1: recentred onto the rotated
outcrop envelope (order 2026-12-25)".

## 2. WIRING SCOPE (the omission run 1 flagged - now ruled)

Allowed files, complete list: CONFIG.js (rows, keepOut, barrowGlow),
js/barrow-glow.js (new), index.html (script line after hazards.js, line ~84
area), game.js (TWO wiring sites only: init near :3084 where hazards init, and
the tick near :3619 where hazards update is called), region-manager.js (TWO
sites only: the build hook near :2643 mirror of buildVents, and the disposal
site near :2657 so the glow group dies with its region), scratch/ (probe +
report). Any change outside these sites -> do not apply, note it in the report.
Mirror the hazards module's exact lifecycle shape (same guard style, same
call-site placement); window export = window.WH_BARROWGLOW.

## 3. WORK (execute in order)

A1 - Apply the 20-row POST table from run 1's report verbatim to CONFIG.js
1159-1178 (x, z, rotY only; every other key preserved as shipped). Update the
comment block above the rows with one BARROW-A1 line (180 deg rigid rotation
about door.interactAt pivot (-163.4,-202.6), order 2026-12-25). Apply RULING 3
to the keepOut row at line ~613-617 (the -136 row).

A2 - Implement the gold glow exactly per brief 1 section A2 (CONFIG block
regionD.door.barrowGlow with brief 1's IO-proposed defaults; js/barrow-glow.js
IIFE; makeCard/emberTexture recipe; additive spark + veil cards; ramp +
twinkle opacity formula; visible only while active region is
forest_of_the_old_king; no prompt/toast/HUD). Wire per section 2 above. index
.html script line placed after the hazards.js script line.

## 4. ACCEPTANCE (supersedes brief 1 section 3 D/E; A/B/C are Nicko's to pass)

- E. IO-only: node --check clean on every touched js (CONFIG.js,
  js/barrow-glow.js, game.js, region-manager.js).
- D. Extend glow_probe.js to an INSTALLED-rows mode (parse the shipped CONFIG
  rows and assert the POST state). All 7 checks must PASS with the ruled
  criteria:
  1. Row count: the rotated block = the 20 rows of run 1's POST table,
     field-for-field (x/z/rotY), other keys untouched. PASS/FAIL.
  2. Gap invariance: hook->gap-centre distance pre == post (delta < 0.01 m).
     PASS/FAIL. (Report the numbers.)
  3. Hook clearance: distance hook -> nearest gap endpoint >= 1.2 m, preserved
     pre == post. PASS/FAIL.
  4. Facade normal flips 180 (dot approx -1.0). PASS/FAIL.
  5. Keepout: with the NEW ellipse (x -156.2, z -207.3, rx 16, rz 15) every
     POST row inside (kx^2 + kz^2 < 1 for all 20; print the worst value).
     PASS/FAIL.
  6. Corridor props (-144.7,-180.8 / -176.5,-233.0 / -148.7,-206.6 /
     -149.8,-233.5): min distance from any POST row >= 3 m. PASS/FAIL.
  7. CONFIG: regionD.door.barrowGlow parses; all 13 keys from brief 1 A2
     present with sane numbers; index.html has exactly one new script line
     after hazards.js. PASS/FAIL.
  8. Wiring: the two game.js sites and the two region-manager.js sites each
     contain the mirror lines (grep count >= 1 per site; quote line numbers).
     PASS/FAIL.
- Update the report (append a "RUN 2" section or rewrite it) with the applied
  change list per file, a before/after table only where values changed
  (keepOut row + comment diff), the 8 check outputs with the numbers, and
  judgment calls. Do not re-litigate Order B.

## Report

Update scratch/barrow_glow_orderA_report.md (RUN 2 heading). Final reply:
per-file change summary + 8 PASS/FAIL one-liners + any parked notes, compact.
