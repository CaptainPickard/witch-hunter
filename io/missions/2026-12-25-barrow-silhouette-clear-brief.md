# ASTRABOT MISSION BRIEF - barrow entrance silhouette clear, Order A3 (forest side)

From IO, 2026-12-25. Nicko playtest quotes (verbatim, this session):

> "Ok the old king burrow is facing the correct way, but now there seems to be some rectangular section in front of the door, and this is blocking the glow particles effect in the entrance."

Clarify answers (verbatim, this session):
- Fix shape: "Remove the blocking wall run entirely - most open view, barrow loses one facade section" (his pick; "wall run" read as the blocking prop generally, not a specific asset).
- Close-up look: "It looks like the doorway's own dark silhouette is duplicated / doubled."

You are Astrabot, running as a Claude Code print-mode agent in the witch-hunter
repo worktree /tmp/wh-worldfeat (branch feat/world-visuals, tip daf93be + this
brief's IO docs commit). Report changed files and verification evidence.
Children never commit: IO is the sole git gatekeeper.

## 0. LAWS (hard, no exceptions)

- NO automated harness runs AND no headless-browser smoke runs. Nicko's
  playtest is the ONLY acceptance test.
- One change order at a time; report each completed sub-step. Children never
  commit; IO is the sole git gatekeeper.
- All tunables in CONFIG - no magic numbers in game code. A removal order adds
  NO new game code.
- Art law: pixelated (512 NEAREST + 5-bit posterize), raw meshes, darkwood
  palette, one accent per frame. No new GLBs.
- Player copy: never the word "free"; no hardcoded agent names.
- JS syntax check (node --check) is the ONLY verification allowed.
- STOP RULE: if the corridor enumeration removes MORE than the named suspect
  set (cemeteryGate + the two whWallB/whWallA L1162/L1163-analogue rows),
  STOP and report instead of gutting the facade.

## 1. Current mechanics (verified by IO - do not re-research)

- The 2026-12-25 180-degree flip (BARROW-A1, shipped, verified by IO at
  probe 20/20 PASS) rotated 20 prop rows about the door contract pivot
  door.interactAt = (-163.4, -202.6) (CONFIG regionD.door). Nicko confirms
  the rotation is right; the shipped wall/gate ensemble now puts a
  gate-shaped dark silhouette on the APPROACH SIDE of the mouth, and the
  gold glow (WH_BARROWGLOW sprites, additive, depth-tested, anchored at the
  hook, rising yBase 1.2 to ySpread 2.2, radius gated 6->15 m) is hidden
  behind it from the player's line of sight. His close-up read: the doorway
  silhouette appears DOUBLED.
- DO NOT re-research the rotation: the banked POST table lives in
  scratch/barrow_glow_orderA_report.md (run 2 section) and the installed
  text matches it 20/20 (probe check 1). Rows are now at CONFIG L1160-1179
  WITH the +1 comment offset - do NOT trust line numbers: the probe parses
  by asset key + x,z coords (its own law, proven today).
- Named suspects (IO's numbers, from the banked POST table; the probe's
  corridor test is the arbiter of membership):
  - cemeteryGate POST (-152.3, -204.3, yaw 2.4784) - ~11.5 m E of the hook;
    a dark gate-shaped rectangle on the approach side = Nicko's
    "duplicated doorway silhouette" suspect.
  - whWallB POST (-163.3, -200.0, yaw 0.7784) + whWallA POST (-167.0,
    -201.1, yaw 0.7784) - the diagonal run 2.6-4.1 m N/NW of the hook that
    can graze the corridor.
- DOOR CONTRACT (never move, never remove): regionD.door planeZ -215.2,
  doorX -150.8, doorHalfWidth 3.0, interactAt/land rows (both), fadeIn/
  fadeOut/exitFadeOut, barrowGlow block (all 19 keys, L1489), door text.
  The glow stays anchored exactly where it is. keepOut ellipse row
  (forest outcrop (-156.2, -207.3, 16, 15)) UNCHANGED - removal shrinks the
  covered envelope; assert it stays 19/19-covered.
- Hazard contract: check 6's skullPile minimum distances - removal can only
  ADD clearance; re-assert POST removal.

## 2. ORDER A3 - scope

1. Extend scratch/barrow_glow/glow_probe.js with a `--los` mode: parse the
   20 installed ensemble rows from CONFIG text (asset-key based, same as
   today), then for the straight LOS ray from the C-side door-plane crossing
   (-150.8, -215.2) to the hook (-163.4, -202.6), enumerate every row whose
   footprint intersects a corridor of half-width 1.5 m around that ray AND
   whose centre lies within 6.0 m of the hook. Print the intersect list with
   asset, x, z, yaw, perpendicular distance to the ray, and range along it.
   `node --check` first, then run WITHOUT --installed (read-only mode).
2. Install the removal in prototype/js/CONFIG.js: delete every enumerated
   row from the 20-row ensemble. Replace each removed row with a
   one-line comment `// BARROW-A3: removed silhouette blocker (order
   2026-12-25), was <asset> at <x>,<z>` to keep the audit trail greppable.
   Touch NOTHING else in the file (no field edits on surviving rows, no
   comment moves besides the removal slots).
3. Re-run the probe suite: banked checks re-expect the 20-row bank minus the
   enumerated removals (probe updates its banked expectation in the
   removal-only way), plus: (a) LOS re-run prints ZERO intersecting rows;
   (b) surviving rows byte-match; (c) door-contract rows byte-match;
   (d) keepOut ellipse row byte-match + 19-minus-removed coverage assert
   with the same check-5 formula; (e) skullPile distances re-asserted.
4. `node --check` on every touched JS. NO game, browser, harness or git ops.

## 3. Acceptance criteria

- A. (IO/static) probe `--los` PRE lists >= 1 blocker and POST lists 0;
  removal set = exactly the enumerated rows; contract/ellipse/land rows
  untouched; node --check clean.
- B. (NICKO) same approach as the screenshot: no doubled dark doorway
  silhouette in front of the entrance; the gold sparkle glow reads CLEANLY
  in the doorway; the barrow still reads as an enclosed tomb; the rest of
  the forest side unchanged.
- C. (NICKO) nothing else about the barrow area changed.

Order B - do NOT implement: any glow retint/retiming, any wall-slide or
mouth-widening, any new props. Fenced.

## 4. Report

scratch/barrow_silhouette_orderA3_report.md: enumerated blocker list (PRE),
removed rows, all probe outputs verbatim, judgment calls. IO reads it
before Nicko re-playtests.
