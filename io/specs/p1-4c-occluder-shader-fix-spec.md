# P1-4c — Occluder-Fade Shader Compile Failure: Incident Evidence + Fix Spec

Status: PRE-STAGED IO ROUND (spec only; Testerbot valspec next; dispatch on GO)
Incident date: 2026-11-28 (UTC). Reported by Nicko: "a bunch of assets are missing"
(playtest button, desktop, fresh load, world renders but props/characters absent/invisible).

## 1. Root cause (measured, not inferred)

Commit 303f13d (P1-4b occluder fade finish pass) patches materials for the dissolve
(customProgramCacheKey `whfade:<uuid>`, onBeforeCompile injection, whVWorldPos varying).

On a fresh boot at 303f13d with `world.occluderFade.enabled: true`:

- renderer.info.programs = 64; **47 FAIL** compile, all MeshStandardMaterial,
  each failing program usedTimes=1 (one mesh each, never drawn).
- Console GLSL (captured via console hook + forced unique cache-key recompiles):

```
VERTEX  ERROR: 0:600: 'whW4' : redefinition
  600: vec4 whW4 = vec4(transformed, 1.0);
FRAGMENT ERROR: 0:1973: 'whVWorldPos' : undeclared identifier
FRAGMENT ERROR: 0:1973: 'dot' : no matching overloaded function found
```

Interpretation: the vertex injection block lands TWICE (redefinition of whW4) and the
`whVWorldPos` varying declaration never reaches the fragment shader. Result: EVERY
whfade-patched mesh draws NOTHING -> props/characters invisible. Deterministic
(reproduced identically on the container's SwiftShader chromium) — not GPU-specific.

Server side was 100% clean all incident: 86/86 asset GETs 200, no 404s, boot 18s,
median 2.3 ms. Engine boot 80/80 loaded, 0 stand-ins, HUD failure elements empty.
This defect escaped validation because Testerbot's P1-4b verdict validated DATA rows
(147/222 registered, law sims) — never shader-compile state.

## 2. Shipped relief (b19c1e7 + build 002aa2a)

`world.occluderFade.enabled: false` at boot:
- registration 147 -> 14, all remaining whfade materials compile with 0 errors
  (verified per-material unique-key recompile: 0 console errors),
- world verified populated (trees/structures/props visible in repro; region crosses
  clean; counters healthy).
This is the P1-4a law exactly (config rollback lever per spec). Kill switch does NOT
heal already-patched materials mid-session — relief requires fresh load only.

## 3. Fix requirements (P1-4c, Devbot)

F1. Vertex injection must be IDEMPOTENT: single whW4 declaration per program.
    Guard markers must guard BOTH the whW4 block and the varying declaration.
F2. Fragment must receive the `whVWorldPos` varying declaration (vertex writes,
    fragment reads). Keep exactly ONE mix(seed,1,dv) site (ADDENDUM P1 unchanged).
F3. The enabled=false code path (14 patched materials, 0 compile errors at 002aa2a)
    is the working reference for single-site injection — diff true- vs false-path
    injection and align the true path to it.
F4. Boot with enabled=true must reach 0 failing programs
    (renderer.info.programs diagnostics all clean).
F5. No regression of the P1-4b law: dv<=0 => exact 0, decayPerSec decay,
    single active record, stale-region guard unchanged.
F6. Rebuild v8 stamp; both surfaces (button worktree + 8793 release) verified.

## 4. Acceptance criteria (Testerbot)

V1. Fresh boot at build HEAD, enabled=true: renderer.info.programs diagnostics
    -> 0 programs with shaderError/programLog; patched material count > 40.
V2. Console (hooked pre-boot): zero THREE.WebGLProgram shader errors.
V3. Boot barrier completes; 0 stand-ins; HUD '#wh-asset-fail' empty.
V4. enabled=false boot: patched materials compile 0 errors (regression of relief).
V5. Law sims unchanged (dv<=0 exact 0; decay; single mix site) — rerun P1-4b
    validator gates at PASS level.
V6. Playtest bar: NICKO's play (trees fade behind camera and RESTORE) — his
    thumbs-up is the only acceptance for the visual behavior.
