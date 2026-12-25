# ASTRABOT MISSION BRIEF 2 - barrow entrance silhouette clear, A3 RUN 2

From IO, 2026-12-25. RUN 1 STOP STATE (honored, banked): the --los probe
enumerated THREE corridor-intersecting rows:
1. whWallB POST (-163.3, -200.0, yaw 0.7784) - in the authorized suspect set.
2. bramble POST (-159.1, -206.6).
3. graveMound POST (-158.9, -204.8).
CONFIG.js untouched by run 1. Probe checks 1-8 PASS. LOS probe exited 1 on
the stop rule. scratch/barrow_glow/glow_probe.js + this evidence banked.

## IO RUN-2 RULINGS (binding for this run)

- R1. The removal set = whWallB (-163.3, -200.0) REMOVED, always. It is the
  occluding wall segment Nicko read as the duplicated doorway silhouette, and
  his A3 pick was "Remove the blocking wall run entirely - most open view,
  barrow loses one facade section". Its whWallA companion (-167.0, -201.1)
  STAYS (behind-the-door facade, outside the corridor per enumeration).
- R2. The two dressing rows are HEIGHT-GATED, not auto-removed: extend the
  LOS check with a height clause - a row occludes the glow band only if its
  occluder height (parse the same occluder/height data the pull loop uses;
  cite the exact source lines in your report) reaches glowYBase = 1.2 m.
  graveMound and bramble are removed ONLY if the measured height >= 1.2 m;
  otherwise they STAY and the report discloses the measured value. If a
  height is UNRECOVERABLE from the tree (no data row), treat the row as
  KEEP + disclose - never guess.
- R3. POST gate: the LOS re-run must show ZERO rows meeting the height
  clause; the remaining intersecting-but-short rows print with their heights
  as the disclosure list.
- R4. All other run-1 order items carry over verbatim: marker comments
  (BARROW-A3), removal-only CONFIG edits, adapted checks 1-8 re-run (banked
  expectation = the 20-row bank minus the removal set), contract/
  ellipse/land byte-matches, skullPile distances re-asserted, keepOut row
  UNCHANGED, node --check, NO game/browser/harness/git ops.
- STOP RULE v2: if the enumerated removal set ends up REMOVING MORE THAN
  {whWallB + up to 2 height-gated dressing rows}, STOP and report.
- R5. Judgment-call disclosure on a NEW hazard: removing a wall segment can
  strand the facade run visually (a lone whWallA floating). If the surviving
  neighbor is > 8 m away from any other wall/gate row, say so in the report
  under 'facade run consequence' - do not move anything on your own.

## Report

scratch/barrow_silhouette_orderA3_report.md - APPEND a RUN 2 section (keep
run-1 evidence on top; never rewrite prior rows): heights table with sources,
removal set with markers, all probe outputs verbatim, facade-run consequence
disclosure. Write /tmp/delegation_result_barrow_a3b.md EARLY (draft) and
overwrite as you refine; end with VERDICT: PENDING -> BUILD: COMPLETE.
