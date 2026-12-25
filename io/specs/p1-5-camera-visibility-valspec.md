# P1-5 — CAMERA VISIBILITY VALIDATION SPEC (Testerbot, gate order 2, PRE-BUILD)

Authority: `io/specs/p1-5-camera-visibility-spec.md` (IO spec of record, read in
full this authoring wake; its section numbers are cited as "spec §n").
Worktree `/tmp/wh-worldfeat`, branch `feat/world-visuals`.

STATUS: PRE-BUILD. Written BEFORE Devbot starts. Every check below is executed
by the POST-BUILD validation child against the Devbot diff, then the header
state line flips from `VERDICT: PENDING` to `VERDICT: PASS` / `VERDICT: FAIL`.
This file is the source of record: the child does not re-invent the numbers.

Round scope (spec §2/§3): ORDER A = pull repair in `player.js`; ORDER B =
ordered opaque silhouette in `player.js` + one `CONFIG.js` block (B1).

---

## 0. RULES FOR THE VALIDATOR

- **Git is READ-ONLY.** `git status/log/diff/show/rev-parse/numstat/grep` only.
  NEVER `git add / commit / push / stash / checkout / restore / clean / rm`.
  IO is the sole git gatekeeper; Devbot and Testerbot never commit.
- **NO game launches. NO harness runs. NO headless browser. NO npm install, NO
  network** (spec §0). The only instruments: `node --check`, `grep`, `sha256sum`,
  `git diff`, and the pure text/math node probes in §2 of this file. Nicko's
  playtest is the acceptance bar after IO publishes.
- **Anchors are TEXT, never line numbers.** The line numbers quoted below are
  authoring-time landmarks on tip `72bc699`; Devbot's edit moves them. Every
  pass condition keys on a grep needle / extraction anchor, never on a bare
  line number.
- **Write surface for the child:** the probe copy under `/tmp/p15/` (outside the
  repo, so it cannot pollute the fence) and, if IO wants it, the run log under
  `scratch/p1_5/` (allowed by spec §6). Nothing else. Never edit `prototype/js/`.
- **A FAIL quotes the offending line(s) from the file or the diff.** A SKIP
  states the reason and is pre-consented only where this file says so.
- House convention law (spec §0): IIFE + `window` globals, `var` style, no ES
  modules / `import` / `const` / `let` / arrow functions / `class` in
  `prototype/js`; zero per-frame allocation in the pull path.

## 1. BASELINE FROZEN AT AUTHORING (measured this wake, tip 72bc699)

| fact | value |
|---|---|
| branch | `feat/world-visuals` |
| HEAD | `72bc699` — `docs(spec): P1-5 camera visibility spec of record (pull-repair + ordered silhouette; Nicko 12-25 GO; Genshin-park ruling)` |
| `git status --porcelain` | **EMPTY** (clean tree; no modified, no untracked) |
| spec's base `8b072fb` | **ANCESTOR** of `72bc699`; `git diff --name-status 8b072fb 72bc699` = `A io/specs/p1-5-camera-visibility-spec.md` **only** |
| consequence | the code baseline of 8b072fb and 72bc699 is **identical**; the round's diff base = `72bc699` (paperwork-only delta) |
| `player.js` | 2671 lines, sha256 `18f11323dddc11e05c0479cdf04727242851f89e94d26662cb05e297ef9e253d` |
| `CONFIG.js` | 5502 lines, sha256 `e69d5519665a53723832745bd6149828839e553d053d4eeae6b92395db66287a` |
| `game.js` | 3760 lines, sha256 `d3eb64994e21e885fb401aa734ef93558ea0416d61e24758ed80ec681e51148c` |
| `game.js:110` (renderer) | `var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false });` |
| `game.js:110` sha256 | `ecd6896fa38272ed85b36511d62bed41f8b0caaf3335c076ecdbee27eafd1b56` |
| `prototype/vendor/three.classic.js` | sha256 `9a14fed2d1a8413edf623cae96008e3433964ab421340f89a0316716ec8e5a1a` (r185) |
| `prototype/index.html` | 88 lines, `<script` count 38 (frozen) |
| `prototype/builds/` | `v1-playable.html`, `v2-playable.html`, `v8-playable.html` (IO's job; not this round) |
| `scratch/p1_5/` | **does not exist yet** (created by Devbot or the validator as needed; inside the allowlist) |

### 1.1 Authoritative byte pins (copy these, they are exact)

```
game.js (whole)   d3eb64994e21e885fb401aa734ef93558ea0416d61e24758ed80ec681e51148c
game.js line 110  ecd6896fa38272ed85b36511d62bed41f8b0caaf3335c076ecdbee27eafd1b56
```

Both were computed this wake with
`sha256sum prototype/js/game.js` and
`sed -n '110p' prototype/js/game.js | sha256sum`.
The child re-runs both commands and compares against these strings (V17).

### 1.2 Authoring-time landmark map (TEXT anchors govern; re-locate, never trust the number)

| anchor | authoring-time site | needle |
|---|---|---|
| pull guard (single early-out) | player.js:2491 | `if (CP.enabled && this.state === 'alive' &&` |
| orbit preamble start | player.js:2467 | `var target = this.pos.clone();` |
| floorY clamp (A5 order) | player.js:2598 | `if (want.y < floorY) want.y = floorY;` |
| fdTick driver call (A5 order) | player.js:2602 | `fdTick(target, want, dt);` |
| camera lerp (A5 order) | player.js:2610 | `this.camera.position.lerp(want, lerp2);` |
| DEFECT 1 (telemetry-only floor) | player.js:2574-2591 | `CP_FIN` computed, floored `if (CP_FIN < CFG.camMinDistance)`, then `want.set(target.x + (CP_X - target.x), CP_Y, target.z + (CP_Z - target.z));` — **CP_X/CP_Z are raw, CP_FIN is never applied** |
| DEFECT 2 (unverified half-band + unconditional re-halve) | player.js:2537-2566 | `CP_MX = (CP_X + target.x) / 2;` … `CP_TT = CP_SHRINK * (CP_K / CP_N);` … tail `CP_SHRINK = 0.5; CP_X = target.x + (CP_MX - target.x) * CP_SHRINK;` |
| body hook | player.js:401 | `Player.prototype.setBody = function (meshRoot) {` |
| CONFIG pull block | CONFIG.js:3095-3096 | `cameraPull: { enabled: true, camRadiusM: 0.45, skinM: 0.30, samples: 6,` / `trunkTopFrac: 0.45, minFloor: 0.0 }` |
| CONFIG camera rows | CONFIG.js:3069-3076 | `camMinDistance: 3.0`, `camMaxDistance: 14.0`, `camHeight: 2.6`, `camGroundClearance: 0.4`, `camPitchDistShrink: 0.35`, `camFollowLerp: 12.0` |
| renderer construction | game.js:110 | `new THREE.WebGLRenderer({ canvas: canvas, antialias: false })` |
| render-order tiers in use | game.js:1783/1867/1901/1903, daynight.js:246, game.js:557/592 | `-10` dome, `-9` stars, `-8` glow, `-7` core, requisition `ring.renderOrder = 2` |

Authoring-time census (re-measure post-build; these are the expected values):

```
grep -cE '^  var CP'            prototype/js/player.js = 23
grep -c  'onBeforeCompile'     prototype/js/player.js = 0    (region-manager.js = 4)
grep -cE '(^|[^a-zA-Z.])(const|let) ' prototype/js/CONFIG.js = 0
grep -c  '=>'                  prototype/js/CONFIG.js = 7    (string literals)
grep -c  'Math.random'         prototype/js/CONFIG.js = 0, player.js = 1 (pre-existing)
grep -c  'prototype:'          prototype/js/CONFIG.js = 0
grep -c  'silhouette'          prototype/js/player.js = 0    (CONFIG.js = 2 comment-only hits pre-build)
grep -c  'GreaterDepth'        prototype/vendor/three.classic.js = 9 (r185 constant present)
'new ' inside updateCamera span (target → fdTick)            = 1 (the offset Vector3)
'clone(' / '[]' inside the same span                         = 2 / 0
```

## 2. THE INSTRUMENTS (pure text/math; embedded so they are re-runnable)

### 2.1 Install

```bash
mkdir -p /tmp/p15
cat > /tmp/p15/p1-5-pull-probe.js <<'PROBE_EOF'
… (paste the ENTIRE §2.2 source between the fences, replacing this placeholder line) …
PROBE_EOF
node --check /tmp/p15/p1-5-pull-probe.js        # must exit 0 BEFORE any run
```

The heredoc body is exactly the `js` block of §2.2 (206 lines at authoring;
authoring-time in-memory `vm.Script` compile: OK). If IO prefers the probe to
live in the repo, `scratch/p1_5/p1-5-pull-probe.js` is inside the spec §6
allowlist — the probe itself writes NOTHING to disk.

### 2.2 Probe source (paste verbatim between the heredoc markers)

```js
// p1-5-pull-probe.js — Testerbot P1-5 instrument. Pure text + math:
// extracts updateCamera's orbit+pull+floor span from player.js and runs it
// with stub inputs. NO game boot, NO browser, NO writes, NO network.
// usage: node p1-5-pull-probe.js [repoRoot]      (default /tmp/wh-worldfeat)
var fs = require('fs'), path = require('path'), vm = require('vm');
var ROOT = process.argv[2] || '/tmp/wh-worldfeat';

/* ---------- 1. real CONFIG via vm (CONFIG.js touches window only) -------- */
var ctx = { window: {}, console: console, Math: Math, JSON: JSON };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'prototype/js/CONFIG.js'), 'utf8'),
  ctx, { filename: 'CONFIG.js' });
var ROOTCFG = ctx.window.WH_CONFIG;
var CFG = ROOTCFG.player;
var CP = CFG.cameraPull;
console.log('SECTION config');
console.log('CONFIG.cameraPull = ' + JSON.stringify(CP));
console.log('CONFIG.player.silhouette = ' + JSON.stringify(CFG.silhouette === undefined ? null : CFG.silhouette));
console.log('CONFIG.player keys added outside cameraPull/silhouette: ' +
  Object.keys(CFG).filter(function (k) {
    return k !== 'cameraPull' && k !== 'silhouette';
  }).length + ' (informational; the diff census in V19 is binding)');

/* ---------- 2. Vector3 stub (only the members the span may use) --------- */
function V3(x, y, z) { this.x = x || 0; this.y = y || 0; this.z = z || 0; }
V3.prototype.clone = function () { return new V3(this.x, this.y, this.z); };
V3.prototype.copy = function (v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; };
V3.prototype.add = function (v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; };
V3.prototype.sub = function (v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; };
V3.prototype.multiplyScalar = function (s) { this.x *= s; this.y *= s; this.z *= s; return this; };
V3.prototype.set = function (x, y, z) { this.x = x; this.y = y; this.z = z; return this; };
V3.prototype.length = function () { return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z); };
V3.prototype.normalize = function () { var l = this.length() || 1; return this.multiplyScalar(1 / l); };
V3.prototype.lerp = function (v, a) {
  this.x += (v.x - this.x) * a; this.y += (v.y - this.y) * a; this.z += (v.z - this.z) * a; return this;
};
var THREE = new Proxy({ Vector3: V3 }, {
  get: function (t, k) {
    if (k in t) return t[k];
    throw new Error('probe stub: THREE.' + String(k) +
      ' used by the live span but not stubbed — report this to IO, do not guess');
  }
});

/* ---------- 3. extract the live span ----------------------------------- */
var L = fs.readFileSync(path.join(ROOT, 'prototype/js/player.js'), 'utf8').split('\n');
function find(re, from) { for (var i = from || 0; i < L.length; i++) { if (re.test(L[i])) return i; } return -1; }
var sOrbit = find(/var target = this\.pos\.clone\(\);/, 0);
var sFd = find(/^\s*fdTick\(target, want, dt\);/, sOrbit + 1);
var dA = find(/^\s*var CP = window\.WH_CONFIG\.player\.cameraPull;/, 0);
var dB = find(/^\s*var CP_BL = false;/, dA + 1);
if (sOrbit < 0 || sFd < 0 || sFd <= sOrbit || dA < 0 || dB <= dA) {
  console.log('SECTION extract');
  console.log('EXTRACT-FAIL orbit=' + sOrbit + ' fdTick=' + sFd + ' declA=' + dA + ' declB=' + dB);
  console.log('(anchors are law: spec A4 pins the guard/scratch shape, A5 pins the ' +
    'floor->fdTick->lerp order — a missing anchor is a V1 FAIL, not a probe bug)');
  process.exit(2);
}
var declSrc = L.slice(dA, dB + 1).join('\n');          // the CP_* module scratch block
var spanSrc = L.slice(sOrbit, sFd).join('\n');         // orbit + pull + floor clamp (fdTick excluded)
console.log('SECTION extract');
console.log('EXTRACT OK orbit_line=' + (sOrbit + 1) + ' fdTick_line=' + (sFd + 1) +
  ' decl_lines=' + (dA + 1) + '..' + (dB + 1) + ' span_lines=' + (sFd - sOrbit));
function countIn(re) { return (spanSrc.match(re) || []).length; }
console.log('ZERO-ALLOC new=' + countIn(/\bnew\s/g) +
  ' clone=' + countIn(/\.clone\(/g) +
  ' slice=' + countIn(/\.slice\(/g) +
  ' arraylit=' + countIn(/\[\]/g) +
  ' span_chars=' + spanSrc.length +
  '  (expected new=1 [the pre-existing offset Vector3], clone=2 [pos.clone +' +
  ' target.clone], slice=0 arraylit=0; the pre-existing lazy lastCameraPull' +
  ' object literal is exempt)');

/* ---------- 4. build the runner ---------------------------------------- */
var bodySrc = declSrc + '\n' + spanSrc +
  '\n;return { want: want, target: target, effDist: effDist, rec: this.lastCameraPull };';
var run;
try {
  run = new Function('THREE', 'window', 'CFG', 'fdTick', 'fdPullBlock', 'CIRCLES', bodySrc);
} catch (e) {
  console.log('COMPILE-FAIL ' + e.message);
  process.exit(2);
}
function mkWindow(circles) {
  return {
    WH_CONFIG: ROOTCFG,
    WH_GAME: { game: { regionManager: {
      logic: { activeId: 'probe' },
      propColliders: function () { return { circles: circles, exempt: [], complete: true }; }
    } } }
  };
}
var PITCH = 22 * Math.PI / 180;
var CAMDIST = 7.0;
function mkPlayer() {
  return { pos: new V3(0, 0, 0), camYaw: 0, camPitch: PITCH, camDist: CAMDIST,
    state: 'alive', lockTarget: null, lastCameraPull: null };
}

/* ---------- 5. the frozen case table (derivation in the valspec §3) ---- */
function circ(z, r, h, veg, x) {
  return { index: 'c' + z, name: 'tree', x: x || 0, z: z, r: r, h: h, fy: 0, veg: veg };
}
var SLIVER14 = { index: 'g', name: 'tree', x: 0.793727, z: 3.60, r: 0.05, h: 5.5, fy: 0, veg: 1 };
var CASES = [
  { id: 'P1', name: 'clear path, no rows (A3)', circles: [], expect: 7.0, clear: true },
  { id: 'P2', name: 'yew trunk 5.5 m back', circles: [circ(5.5, 0.82, 5.5, 1)], expect: 3.5 },
  { id: 'P3', name: 'yew trunk 4.0 m back', circles: [circ(4.0, 0.82, 5.5, 1)], expect: 3.0 },
  { id: 'P4', name: 'yew trunk 3.0 m back', circles: [circ(3.0, 0.82, 5.5, 1)], expect: 3.0 },
  { id: 'P5', name: 'yew trunk 2.0 m back (first sample)', circles: [circ(2.0, 0.82, 5.5, 1)], expect: 3.0 },
  { id: 'P6', name: 'yew trunk 1.2 m back (target inside)', circles: [circ(1.2, 0.82, 5.5, 1)], expect: 3.0 },
  { id: 'P7', name: 'wall 6.0 m back (r .45 h 7.2)', circles: [circ(6.0, 0.45, 7.2, 0)], expect: 4.6666667 },
  { id: 'P8', name: 'wall 3.5 m back', circles: [circ(3.5, 0.45, 7.2, 0)], expect: 3.0 },
  { id: 'P9', name: 'unmapped row (h/fy undefined) 5.5 m', circles: [
      { index: 'u', name: 'tree', x: 0, z: 5.5, r: 0.82, h: undefined, fy: undefined, veg: 1 }],
    expect: 3.5 },
  { id: 'P10', name: 'yew lateral x 1.6 z 5.0 (never in LIM)', circles: [circ(5.0, 0.82, 5.5, 1, 1.6)], expect: 7.0, clear: true },
  { id: 'P11', name: 'low bush r .6 h 1.5 z 3.0 (above y band)', circles: [circ(3.0, 0.6, 1.5, 1)], expect: 7.0, clear: true },
  { id: 'P12', name: 'only last sample blocked (c 7.30)', circles: [circ(7.30, 0.82, 5.5, 1)], expect: 5.8333333 },
  { id: 'P13', name: 'two rows 5.5 + 6.0 (first governs)', circles: [circ(5.5, 0.82, 5.5, 1), circ(6.0, 0.82, 5.5, 1)], expect: 3.5 },
  { id: 'P14', name: 'grazing twin: yew 6.4 + tangent sliver (verify retreat)', circles: [circ(6.4, 0.82, 5.5, 1), SLIVER14], expect: 3.1111111 }
];

/* ---------- 6. independent reference: circle test + pass-1 first block - */
function isBlocked(p, circles) {
  for (var j = 0; j < circles.length; j++) {
    var c = circles[j];
    var h = (c.h === undefined || c.h === null) ? 12 : c.h;
    var fy = (c.fy === undefined || c.fy === null) ? -6 : c.fy;
    if (p.y < fy - 0.25 || p.y > fy + h) continue;
    var lim = c.r + CP.camRadiusM + CP.skinM;
    if (lim <= 0) continue;
    var dx = p.x - c.x, dz = p.z - c.z;
    if (dx * dx + dz * dz <= lim * lim) return true;
  }
  return false;
}
function orbitPoint(eff) {
  return new V3(0, CFG.camHeight + Math.sin(PITCH) * eff, Math.cos(PITCH) * eff);
}
var pitchCap = Math.max(CFG.camMinDistance, CFG.camMaxDistance *
  (1 - CFG.camPitchDistShrink * Math.max(0, Math.sin(PITCH))));
var effExpected = Math.max(CFG.camMinDistance, Math.min(pitchCap, CAMDIST));
console.log('SECTION geometry');
console.log('pitchCap=' + pitchCap.toFixed(6) + ' effDist_expected=' + effExpected.toFixed(6) +
  ' want0=' + JSON.stringify(orbitPoint(effExpected)) + ' seg=' + effExpected.toFixed(6) +
  ' spacing=' + (effExpected / CP.samples).toFixed(6) + ' camMinDistance=' + CFG.camMinDistance);

/* ---------- 7. run the case matrix ------------------------------------- */
var TOL = 0.02;
var fails = 0, ran = 0;
console.log('SECTION cases');
CASES.forEach(function (c) {
  var p = mkPlayer();
  var out;
  try {
    out = run.call(p, THREE, mkWindow(c.circles), CFG, function () {}, function () { return true; }, c.circles);
  } catch (e) {
    fails++; console.log(c.id + ' ' + c.name + ': THROW ' + e.message); return;
  }
  ran++;
  var want = out.want, tgt = out.target;
  var applied = Math.sqrt(Math.pow(want.x - tgt.x, 2) + Math.pow(want.y - tgt.y, 2) + Math.pow(want.z - tgt.z, 2));
  var rec = out.rec ? out.rec.dist : null;
  var orbit = orbitPoint(effExpected);
  // reference pass-1 first blocked sample (t = k/N)
  var I = -1;
  for (var k = 1; k <= CP.samples; k++) {
    var tt = k / CP.samples;
    var q = new V3(tgt.x + (orbit.x - tgt.x) * tt, tgt.y + (orbit.y - tgt.y) * tt, tgt.z + (orbit.z - tgt.z) * tt);
    if (isBlocked(q, c.circles)) { I = k - 1; break; }
  }
  var bad = [];
  // NaN guard (always)
  if (!isFinite(want.x) || !isFinite(want.y) || !isFinite(want.z)) bad.push('NaN/Inf want');
  if (want.y < CFG.camGroundClearance - 1e-9) bad.push('floorY want.y=' + want.y.toFixed(4));
  if (c.clear) {
    // L5 A3 exact-legacy
    if (Math.abs(want.x - orbit.x) > 1e-9 || Math.abs(want.y - orbit.y) > 1e-9 ||
        Math.abs(want.z - orbit.z) > 1e-9) bad.push('L5 want!=orbit');
    if (rec !== null) bad.push('L5 record written on clear path');
  } else {
    // L1 floor
    if (applied < CFG.camMinDistance - 1e-6) bad.push('L1 floor (applied ' + applied.toFixed(4) + ')');
    // L2 telemetry honesty
    if (rec === null || Math.abs(rec - applied) > 1e-6) bad.push('L2 rec/dist mismatch (rec ' + rec + ')');
    // L3 verified-clear unless the floor itself binds
    if (applied > CFG.camMinDistance + 1e-6 &&
        isBlocked(new V3(want.x, want.y, want.z), c.circles)) bad.push('L3 final point still blocked');
    // L4 never beyond the last clear pass-1 sample  [P1-5-A2 authorized: floor carve]
    if (I >= 1 && applied > CFG.camMinDistance + 1e-6 && applied > (I / CP.samples) * effExpected + 1e-6) bad.push('L4 beyond last clear sample');
    if (I === 0 && Math.abs(applied - CFG.camMinDistance) > 1e-6) bad.push('L4 I==0 must be floor-exact');
  }
  // L6 contract shape
  if (Math.abs(applied - c.expect) > TOL) {
    bad.push('L6 applied ' + applied.toFixed(4) + ' != contract ' + c.expect.toFixed(4));
  }
  if (bad.length) fails++;
  console.log(c.id + ' ' + c.name + ': I=' + I + ' applied=' + applied.toFixed(4) +
    ' rec=' + (rec === null ? 'null' : rec.toFixed(4)) + ' wantY=' + want.y.toFixed(4) +
    ' -> ' + (bad.length ? 'FAIL[' + bad.join('; ') + ']' : 'PASS'));
});
console.log('SUMMARY cases=' + ran + '/' + CASES.length + ' failures=' + fails);
process.exit(fails ? 1 : 0);
```

### 2.3 Run

```bash
node /tmp/p15/p1-5-pull-probe.js /tmp/wh-worldfeat | tee /tmp/p15/probe.out
echo "exit=$?"
```

Standalone / re-runnable: no state, no writes, no network. Re-run it after every
Devbot re-submission; the expectations never change.

### 2.4 What the probe does and does not prove

- It runs **Devbot's real code** (the extracted `updateCamera` span) against
  stub inputs — the pull is a pure function of `(target, want, circles, CFG)`
  (spec §2 A4/A5 keep it inline and allocation-free, which is exactly what makes
  extraction legal). No game boot, no three.js, no DOM.
- It does **not** prove the visual result (ghost colour, occlusion appearance) —
  that is Nicko's playtest (V20 SKIP).
- If the extraction anchors are gone, the probe exits 2 with `EXTRACT-FAIL` and
  V1 FAILs: the anchors are contract, not probe convenience (A4 pins the guard /
  scratch shape, A5 pins floor → fdTick → lerp).

## 3. THE DERIVED NUMBERS (show this derivation line; do not trust the table alone)

Scene (frozen): `pos (0,0,0)` → `target = pos + camHeight = (0, 2.6, 0)`;
`camYaw 0`, `camPitch 22°`, `camDist 7.0`;
`pitchCap = max(3.0, 14.0 × (1 − 0.35 × sin 22°)) = 12.164428` → `effDist = 7.000000`;
`want0 = (0, 2.6 + 7 sin 22°, 7 cos 22°) = (0, 5.222246, 6.490287)`; segment 7.000000 m;
sample spacing `7/6 = 1.166667 m`; `LIM = r + camRadiusM 0.45 + skinM 0.30`
(yew trunk r 0.82 → **1.57**, boundary wall r 0.45 → **1.20**); y band `[fy−0.25, fy+h]`.

Contract law used for every number (spec §2 A1/A2):
1. pass 1 scans `t = k/6` and takes the **first blocked sample** `k` → candidate
   point at `t = (k−1)/6`;
2. each verify round (≤2) re-scans **target → current CP point** at 6 samples and
   moves the point to the **LAST CLEAR sample** (fraction `(j−1)/6` of that band),
   stopping early when the whole band is clear;
3. `applied = max(|CP − target|, camMinDistance 3.0)`, direction = unit(CP − target),
   falling back to the original orbit direction when `|CP − target| = 0`;
4. `CP_REC.dist = applied` (telemetry must equal what the camera uses).

| id | scene | pass-1 I | boundary (m) | legacy recorded → applied | **contract applied** |
|---|---|---|---|---|---|
| P1 | no rows | −1 | — | — → 7.0000 | **7.000000 (want untouched)** |
| P2 | yew 5.5 m | 3 | 4.2387 | 3.5000 → 3.5000 | **3.500000** |
| P3 | yew 4.0 m | 2 | 2.6209 | 3.0000 → 2.3333 ✗ | **3.000000 (floor)** |
| P4 | yew 3.0 m | 1 | 1.5423 | 3.0000 → 1.1667 ✗ | **3.000000 (floor)** |
| P5 | yew 2.0 m | 0 | 0.4638 | 3.0000 → 0.0000 ✗ | **3.000000 (floor, CP==target)** |
| P6 | yew 1.2 m | 0 | 0.0000 | 3.0000 → 0.0000 ✗ | **3.000000 (floor, CP==target)** |
| P7 | wall 6.0 m | 4 | 5.1770 | 4.6667 → 4.6667 | **4.666667** |
| P8 | wall 3.5 m | 2 | 2.4806 | 3.0000 → 2.3333 ✗ | **3.000000 (floor)** |
| P9 | unmapped row 5.5 m | 3 | 4.2387 | 3.5000 → 3.5000 | **3.500000** |
| P10 | yew lateral x 1.6 | −1 | — | — → 7.0000 | **7.000000 (want untouched)** |
| P11 | bush above y band | −1 | — | — → 7.0000 | **7.000000 (want untouched)** |
| P12 | sliver c 7.30 (I = 5 edge) | 5 | 6.1800 | 5.8333 → 5.8333 | **5.833333** |
| P13 | two rows 5.5 + 6.0 | 3 | 4.2387 | 3.5000 → 3.5000 | **3.500000** |
| P14 | yew 6.4 + tangent sliver | 4 | 3.7749 | 4.6667 → 4.6667 ✗ | **3.111111** |

Derivation lines for the two discriminating cases:

- **P2 (the round's headline case).** `z(t) = 6.490287 t`; the yew blocks
  `|z − 5.5| ≤ 1.57` → `z ≥ 3.93` → `t ≥ 0.6055`. Samples `k = 1..6` give
  `z = 1.0817, 2.1634, 3.2452, 4.3269, 5.4086, 6.4903`; the first blocked is
  `k = 4` → `I = 3` → candidate `t = 3/6` → **3.500000 m** (`z = 3.2452`). The
  verify band 0 → 3.2452 is then clear (its densest sample is `z = 3.2452`,
  `|Δ| = 2.2548 > 1.57`) → stop → contract = **3.5 m**, i.e. the law-cleared
  distance (boundary 4.2387) minus a fraction of one sample band (1.1667).
- **P14 (the defect-2 case).** yew 6.4 → `I = 4` → candidate 4.666667 m
  (`z = 4.3269`). Verify round 1 re-scans that band at `z = 0.7212, 1.4423,
  2.1634, 2.8846, 3.6058, 4.3269`; the tangent sliver (`x 0.793727, z 3.60,
  r 0.05` → half-width `√(0.80² − 0.793727²) = 0.100`, blocked `z ∈ [3.50, 3.70]`)
  blocks the `j = 5` sample → last clear `j = 4` → retreat to `4/6` of the band →
  **3.111111 m**. Round 2 re-scans 0 → 2.8846 (clear) → stop. Legacy instead
  keeps the unverified 4.666667 m (boundary 3.7749 → the live point sits inside
  the yew) — that is DEFECT 2, and P14 is its machine-decidable fingerprint.

**Why P2 alone cannot convict the old code:** at 5.5 m the legacy half-band scan
happens to be clear, so legacy also returns 3.5 there. The legacy defect fires on
**P3/P4/P5/P6/P8** (recorded 3.0 vs applied < 3.0 = DEFECT 1, the floor in the
telemetry only) and on **P14** (applied beyond the first verified block =
DEFECT 2). All three fingerprint classes must pass; that is the repair.

## 4. CHECKS

Id scheme: **V0** = floor (baseline + instrument), **V1..V14** = functional
(A1..A5, B1..B6), **V15** = secrets-scan negative, **V16..V18** = negative laws,
**V19** = scope fence, **V20** = consented SKIP. Each check is a standalone,
re-runnable command.

Map to the spec's contract items: A1 → V1/V2/V4/V5; A2 → V3; A3 → V5; A4 → V6;
A5 → V7; B1 → V9; B2 → V10/V12; B3 → V11/V13; B4 → V12(b); B5 → V13; B6 → V14;
spec §4 acceptance A/B/C/D → V5 (B: clear-path exactness), V11/V12/V13 (C: swaps,
no lingering clone), V13 (D: ghost never tints the body), V20 (all, Nicko).

### V0 [BLOCKING] FLOOR — baseline freeze + instrument liveness

```bash
cd /tmp/wh-worldfeat
git rev-parse --abbrev-ref HEAD            # feat/world-visuals
git log -1 --format=%h                     # print HEAD (P1-5-A8: may have moved for IO doc commits)
git -c core.fsmonitor=false status --porcelain
node --check prototype/js/player.js
node --check prototype/js/CONFIG.js
sed -n '110p' prototype/js/game.js | sha256sum
```

PASS requires: branch `feat/world-visuals`; **`git diff 72bc699 --name-status`
contains ONLY the allowed set: `M prototype/js/player.js`, `M prototype/js/CONFIG.js`,
`??`/`A` entries under `scratch/p1_5/`, and `A`/`M io/specs/p1-5-camera-visibility-*.md`
(IO gate paperwork commits 959a0bf/e72ac45 + the amendment commit — nothing else)**;
(P1-5-A8 authorized: rebase the verdict pin onto the CURRENT tip — `git log
72bc699..HEAD --oneline` must contain ONLY `docs:(P1-5)` commits made by IO;
the no-git law binds Devbot and validator children, NOT IO); `node --check`
exit 0 for both touched files; the game.js:110 digest equals
`ecd6896fa38272ed85b36511d62bed41f8b0caaf3335c076ecdbee27eafd1b56`.

Also record (these feed V16-V19): `git status --porcelain`, `git diff --stat 72bc699`,
`git diff --name-status 72bc699`, and the created-vs-modified split
(`??` = created, `M` = modified). Expected created-vs-modified at authoring time
(the validator's own paperwork is not part of Devbot's deliverable):

```
M prototype/js/player.js          (ORDERS A + B)
M prototype/js/CONFIG.js          (B1 block only)
?? scratch/p1_5/…                 (probes/report only, if used)
?? io/specs/p1-5-camera-visibility-valspec.md   (this file — Testerbot)
(plus, pre-existing and NOT Devbot's: prototype/builds/v8-playable.html may be
 modified by IO's build step — if it appears, it is IO's, not a fence breach,
 but say so explicitly in the report)
```

### V1 [BLOCKING] A1 — the pull span is still extractable and still inline

```bash
mkdir -p /tmp/p15 && cat > /tmp/p15/p1-5-pull-probe.js <<'PROBE_EOF'
# …paste §2.2 verbatim…
PROBE_EOF
node --check /tmp/p15/p1-5-pull-probe.js
node /tmp/p15/p1-5-pull-probe.js /tmp/wh-worldfeat
```

PASS: `node --check` exit 0 **and** the probe prints
`EXTRACT OK orbit_line=… fdTick_line=…` with `SECTION extract`, `SECTION config`
and the `SECTION cases` header. `EXTRACT-FAIL` / `COMPILE-FAIL` = FAIL (quote the
line, hand the anchor diff to Devbot; the guard/scratch/order shape is A4+A5 law).

Also quote the probe's `ZERO-ALLOC` line — `new` inside the extracted span must be
**1** and `clone` **2** (see V6 for the frozen span baselines). A rise = V6 FAIL.

### V2 [BLOCKING] A1 — the verify pass re-scans the CURRENT band, and the unconditional round-tail re-halve is gone

1. Numeric (binding): probe case **P14** must print `applied=3.1111` (±0.02) and
   `PASS`. The legacy shape returns 4.6667 there — if P14 reads ~4.6667 the old
   unverified tail survives.
2. Text (corroborating, quote both):
   `git diff 72bc699 -- prototype/js/player.js | grep -nE '^[-+].*(CP_MX|CP_SHRINK|CP_SY)'`
   — every surviving `CP_MX` / `CP_SHRINK` / `CP_SY` line must be shown to
   interpolate the **current** band (target → CP point), not the midpoint, and
   the retreat assignment must sit inside the `CP_BL` (blocked) branch, not after
   the loop. The authoring-time fingerprint of DEFECT 2 is the pair
   `CP_MX = (CP_X + target.x) / 2;` + tail `CP_SHRINK = 0.5; CP_X = target.x + (CP_MX - target.x) * CP_SHRINK;`
   — if those two statements survive unguarded, FAIL even if P14 happens to pass.
3. Bounded: the verify loop must stay bounded (≤2 rounds / a numeric cap) — quote
   the loop header; no `while (true)`.

### V3 [BLOCKING] A2 — camMinDistance BINDS `want`, and telemetry equals the applied distance

Probe cases **P3, P4, P5, P6, P8** must print `applied=3.0000` and `PASS`
(L1 floor + L2 honesty). Those five are exactly the legacy defect: legacy
recorded `dist 3.0` while the camera sat at 2.3333 / 1.1667 / 0.0000.
Additionally quote from the diff: the `want.set(…)` (or equivalent) line that
constructs the final point from a **floored distance × unit direction**
(`Math.max(` + `camMinDistance` + a normalize/divide-by-length) and
`CP_REC.dist = <that same floored distance>`. A `CP_FIN` that is computed,
floored, and then never used to place `want` = FAIL (authoring-time DEFECT 1).
Zero-distance guard: P5/P6 must not print `NaN/Inf want` and must print exactly
3.0000 (unit fallback = original orbit direction, A2 "along the ORIGINAL orbit
direction").

### V4 [BLOCKING] A1 — the final point is verified clear (or the floor binds)

Probe L3: for every non-clear case, if `applied > camMinDistance` then the applied
point must not be inside any circle; if `applied == camMinDistance` the point may
be inside (the floor is law, e.g. P4 at 3.0 m sits in the yew by construction).
L4: `applied ≤ (I/N)·7.0` (never beyond the last clear pass-1 sample) **when
`applied > camMinDistance`** (P1-5-A2 authorized: the floor carve — when the
camMinDistance floor binds, L1+L2 carry the contract; the floor is law and may
legitimately place `want` beyond the last clear sample, e.g. P3/P4/P8), and for
`I == 0` exactly `applied == camMinDistance`.
All 14 lines must read `PASS`; quote any `FAIL[...]` verbatim from the probe.

### V5 [BLOCKING] A3 — exact-legacy on the clear path (spec §4 acceptance B)

Probe **P1, P10, P11** must print `applied=7.0000` with `want == orbit point`
to 1e-9 (L5) and `rec=null` (no record written on the clear path). P10/P11 are
the near-miss clears: P10 clears the LIM by 0.03 m (`d_min = 1.60 > 1.57`) and
P11 clears on the y band only (`y ≥ 2.6 > fy + h = 1.5`). Any movement of `want`
on those three = A3 FAIL (spec: "the exact old path … unchanged").

### V6 [BLOCKING] A4 — one guard, zero allocation in the per-frame branch

```bash
cd /tmp/wh-worldfeat
grep -c 'if (CP.enabled && this.state' prototype/js/player.js        # 1
grep -cE '^  var CP' prototype/js/player.js                           # >= 23
grep -n 'var CP = window.WH_CONFIG.player.cameraPull;' prototype/js/player.js   # 1
grep -c 'lastCameraPull' prototype/js/player.js                        # 5
grep -cE '(^|[^a-zA-Z.])(const|let) |=>' prototype/js/player.js        # 0
```

PASS: guard count **exactly 1** (still a single early-out, disabled = one flag
check); the `var CP…` module-scope scratch block is **>= 23** declarations and any
ADDITION must be quoted and shown to be module-scope `var CP_…` (a `var` inside
the per-frame branch is a FAIL); `lastCameraPull` hit count unchanged at **5**;
no ES6 introduced.

**Zero-allocation is judged by the probe, not by a whole-file diff grep** (the
silhouette legitimately needs `new THREE.MeshBasicMaterial` and `meshRoot.clone()`
— a naive `grep '^\+.*new '` over the diff would false-FAIL Order B). The binding
number is the probe's `ZERO-ALLOC` line over the EXTRACTED span:

```
ZERO-ALLOC new=1 clone=2 slice=0 arraylit=0 …
```

The authoring-time baselines inside the extracted span (measured on `72bc699`,
`awk 'NR>=2467 && NR<=2601' prototype/js/player.js`): `new ` **1** (the
`offset` Vector3), `.clone(` **2** (`this.pos.clone()`, `target.clone()`),
`.slice(` **0**, `[]` **0**. Post-build these four numbers must be **unchanged**
(the pull stays allocation-free); the pre-existing lazy `lastCameraPull` object
literal is exempt. Quote the line. A rise in `new`/`[]` inside the span = FAIL.

### V7 [BLOCKING] A5 — order untouched: pull → floorY clamp → fdTick → lerp → lookAt

```bash
cd /tmp/wh-worldfeat
grep -n 'if (CP.enabled && this.state'          prototype/js/player.js
grep -n 'if (want.y < floorY) want.y = floorY;' prototype/js/player.js
grep -n 'fdTick(target, want, dt);'             prototype/js/player.js
grep -n 'this.camera.position.lerp(want, lerp2);' prototype/js/player.js
grep -n 'this.camera.lookAt(target);'           prototype/js/player.js
```

PASS: the five line numbers are strictly increasing and each needle occurs
exactly once. Quote them. The lerp shape (`1 - Math.exp(-CFG.camFollowLerp * dt)`)
must be byte-identical in the diff (no ± line).

### V8 [BLOCKING] A1/A2 — the valspec's own arithmetic reproduces (self-check)

The probe's `SECTION geometry` line is Testerbot's own math, independent of
Devbot's code. It must print exactly:

```
pitchCap=12.164428 effDist_expected=7.000000 want0={"x":0,"y":5.222246153911384,"z":6.490286981967512} seg=7.000000 spacing=1.166667 camMinDistance=3
```

(P1-5-A3 authorized: the expected line now carries the probe's full-precision
JSON floats — Node's own serialization; the rounded form was a legacy-literal
typo. Any OTHER change to the constants remains STOP-and-report.)

If it differs, the **CONFIG camera constants moved** (they are out of scope for
this round): STOP, report to IO, and do not silently re-derive — every number in
§3 is frozen against these constants, and V9/V19 would already FAIL on a CONFIG
drift.

### V9 [BLOCKING] B1 — CONFIG silhouette block parses, is nested right, and the pull rows are untouched

```bash
cd /tmp/wh-worldfeat
node -e "var vm=require('vm'),fs=require('fs');var c={window:{},console:console,Math:Math,JSON:JSON};vm.createContext(c);vm.runInContext(fs.readFileSync('prototype/js/CONFIG.js','utf8'),c,{filename:'CONFIG.js'});var P=c.window.WH_CONFIG.player;console.log('silhouette='+JSON.stringify(P.silhouette));console.log('cameraPull='+JSON.stringify(P.cameraPull));"
git diff 72bc699 -- prototype/js/CONFIG.js
```

PASS: the vm parse throws nothing (this is the "CONFIG silhouette vm-parse" gate);
`P.silhouette` exists **under `player`** (spec B1 says "inside the player block
near cameraPull" — `WH_CONFIG.player.silhouette`, not `world.*`);
`silhouette.enabled === true` (strict boolean, not truthy);
`typeof silhouette.hex === 'number'`, integer, `0 ≤ hex ≤ 0xFFFFFF`
(spec §3 B1 proposes `0x262b20` = `2501408`; the exact hex is **Nicko's tuning
surface** — a different in-range hex is PASS *with disclosure*, an out-of-range or
string colour is FAIL); (P1-5-A4 authorized: JSON-serialized values, not source-literal spelling —
`vm` prints shortened decimals.)
`cameraPull` JSON value-equal to
`{"enabled":true,"camRadiusM":0.45,"skinM":0.3,"samples":6,"trunkTopFrac":0.45,"minFloor":0}`;
the `CONFIG.js` diff hunk contains **only** the silhouette block insert (plus at
most comment lines) — any other key add/remove/reorder = FAIL.

### V10 [BLOCKING] B2 — the x-ray twin is a stock MeshBasicMaterial clone with GreaterDepth and no depth write

```bash
cd /tmp/wh-worldfeat
git diff -U3 72bc699 -- prototype/js/player.js | grep -nE '^\+' | grep -nE 'MeshBasicMaterial|GreaterDepth|depthWrite|transparent|fog|frustumCulled|renderOrder|clone\(|traverse|dispose'
grep -n 'GreaterDepth' prototype/js/player.js
```

PASS (all must be quoted from the ADDED lines):
- `meshRoot.clone()` (or `this.body.clone()`) is the clone source — **never** a
  weapon/hand node (B4);
- one new `THREE.MeshBasicMaterial({ color: CFG.player.silhouette.hex, fog: false })`;
- `depthFunc = THREE.GreaterDepth` (vendor constant present: `const GreaterDepth = 6;`
  at three.classic.js:392, exported at 79925 — quote the `grep -c 'GreaterDepth'
  prototype/vendor/three.classic.js` count ≥ 9 pre-existing);
- `depthWrite = false`, `transparent = false`;
- a `traverse` that replaces **every** material on the clone with that one material;
- `frustumCulled = false` and `renderOrder = 1` on the clone;
- the clone is added to the **same parent** as `meshRoot` (quote the `add(...)`).

Any of: a second material type, `depthWrite` left true, `transparent: true`, a
shader patch, a `map`/texture, or a clone of a mounted item = FAIL.

### V11 [BLOCKING] B3 — body draws after its silhouette (2 > 1), legacy 0 when disabled

PASS: inside `setBody` (and only there), when `silhouette.enabled` the player body
is `traverse`d and every mesh gets `renderOrder = 2`; when disabled it is `0`.
Quote both branches. The requisition ring's `renderOrder = 2` in `game.js:557/592`
must be **untouched** (`git diff 72bc699 -- prototype/js/game.js` empty — V17).
The silhouette tier `1` must not collide with any other tier in use
(-10 dome / -9 stars / -8 glow / -7 core / 2 body). The tier census:

```bash
grep -rn 'renderOrder' prototype/js/ | grep -v '^prototype/js/player.js'
```

### V12 [BLOCKING] B2 lifecycle — dispose on re-entry, no lingering clone, body-only

`setBody` is the variant/hand-swap rebuild path (spec §1: "on variant/hand swaps
setBody REBUILDS this.body — the silhouette must (re)build here too"; spec §4
acceptance C). PASS:
- (a) on re-entry the previous silhouette is removed from its parent **and** its
  material disposed (`traverse` + `material.dispose()`, quote it) before the new
  clone is created — no accumulating clones;
- (b) the clone source is `meshRoot` only; the silhouette block contains **no**
  `weaponPivot` / `mountWeapon` / `this.weapon` / hand-bone reference
  (`grep` the added block = 0 hits) — B4 body-only, with the later-order note;
- (c) the silhouette reference is stored on `this` (e.g. `this.silhouette`) so the
  next `setBody` can find it — quote the store and the teardown read;
- (d) `SkinnedMesh.clone()` shares the skeleton in r185
  (`copy(source){ … this.skeleton = source.skeleton; }`, three.classic.js ≈23950) —
  quote that vendor line as the reason no extra posing cost is added. No new
  `AnimationMixer` / `SkeletonHelper` / `updateMatrixWorld` in the diff
  **scoped `-- prototype/js`** (P1-5-A9 authorized: the judged surface is the
  code; valspec text quoting these words is IO gate paperwork, not code).

### V13 [BLOCKING] B5/B6 + acceptance D — opaque, non-depth-writing, no tint of the body, disabled = zero delta

PASS (quote each):
- the silhouette material is opaque (`transparent = false`) and never writes depth
  (`depthWrite = false`) — it must not enter the transparent sort;
- `fog: false` on the silhouette material only; no other fog edit;
- the body's own materials are **not** re-coloured/replaced (the ghost is a
  separate object) — grep the diff for `material.color` / `.emissive` on the body
  path = 0 (acceptance D: spells-cyan stays cyan);
- `silhouette.enabled === false` restores legacy exactly: no clone created, no
  material disposed, body `renderOrder = 0` — quote the guard and state that the
  disabled branch allocates nothing.

### V14 [BLOCKING] B5 — render-side purity: no renderer / RT / pipeline edits

```bash
cd /tmp/wh-worldfeat
git diff 72bc699 --stat -- prototype/js/player.js prototype/js/CONFIG.js
grep -rn 'logarithmicDepthBuffer\|stencilBuffer' prototype/js/ | head
```
PASS: no `logarithmicDepthBuffer` introduced; `sceneRT stencilBuffer:false`
(game.js:2001) untouched; no post/RT change (V17 covers game.js byte-stability).
`renderOrder` on the silhouette must be `1` (draw-ordered), not an attempt to fix
depth with a tier outside the -10..2 census.

### V15 [BLOCKING] SECRETS-SCAN NEGATIVE (with positive control OUTSIDE the repo)

Threat: a key/token/credential or a private absolute path committed with the round.

```bash
cd /tmp/wh-worldfeat
cat > /tmp/p15/patterns.txt <<'PAT'
(?i)(api[_-]?key|secret|passwd|password|token|private[_-]?key|access[_-]?key)\s*[:=]\s*['"][^'"]{8,}['"]
(?i)bearer\s+[a-z0-9._-]{20,}
(?i)(mongodb|postgres|mysql|redis)://[^\s'"]{8,}
-----BEGIN [A-Z ]*PRIVATE KEY-----
(?<![0-9a-f])[0-9a-f]{40,}(?![0-9a-f])
PAT
cat > /tmp/p15/control.txt <<'CTL'
# POSITIVE CONTROL — planted by Testerbot, DELIBERATELY FAKE, outside the repo.
# P1-5-A10 authorized: corpus extended so EVERY pattern of patterns.txt has a sample.
api_key = "fake-positive-control-not-real-12345678"
Bearer aaaafakepositivecontroltoken111122223333
mysql://fake-control-user:notapassword@nonexistent.invalid/ctl
0123456789abcdef0123456789abcdef01234567
-----BEGIN RSA PRIVATE KEY-----
CTL
(P1-5-A5 authorized: one -P pattern per invocation — this grep build rejects
`-P -f <file>` with multiple patterns; the loop replaces the three single grep
lines that stood here at authoring time.)
cd /tmp/wh-worldfeat
ok=1
while IFS= read -r pat; do
  [ -z "$pat" ] && continue
  if grep -qP -- "$pat" /tmp/p15/control.txt; then echo "ctl-match: $pat"; else ok=0; echo "ctl-DEAD: $pat"; fi
done < /tmp/p15/patterns.txt
[ "$ok" = "1" ] && echo "control=ALL-MATCH(ok)" || echo "control=BROKEN(pattern set dead - fix before judging)"
git diff 72bc699 -- prototype/js/player.js prototype/js/CONFIG.js | grep -E '^\+' > /tmp/p15/added.txt || true
while IFS= read -r pat; do
  [ -z "$pat" ] && continue
  grep -P -- "$pat" /tmp/p15/added.txt || true
done < /tmp/p15/patterns.txt
echo "diff=SCANNED (printed lines above = triage per the rule below)"
while IFS= read -r pat; do
  [ -z "$pat" ] && continue
  grep -rInP -- "$pat" scratch/p1_5/ 2>/dev/null || true
done < /tmp/p15/patterns.txt
echo "scratch=SCANNED (printed lines above = triage per the rule below)"
```

PASS: the control prints `control=ALL-MATCH(ok)` (a broken pattern set must never
pass) and the diff/scratch scans print NO secret hits (triage rule below).
40+ hex hits are triaged: any hit adjacent to key/secret wording = FAIL; asset
names/ids are false positives (state them). No `.env`, `*.key`, `*credential*`
file may appear in `git status` (created files = FAIL even if empty).

### V16 [BLOCKING] NEGATIVE — zero NEW `onBeforeCompile` anywhere in the diff

```bash
cd /tmp/wh-worldfeat
git diff -U0 72bc699 -- prototype/js | grep -E '^\+' | grep -c 'onBeforeCompile'        # 0
grep -c 'onBeforeCompile' prototype/js/player.js                        # 0
grep -c 'onBeforeCompile' prototype/js/CONFIG.js                        # 0
grep -rc 'onBeforeCompile' prototype/js/region-manager.js                # 4 (pre-existing, out of scope)
```
(P1-5-A9 authorized: the counters judge the CODE surface — `git diff -U0
72bc699 -- prototype/js | grep -E '^\+'` counts only code lines; the valspec's
own committed text quotes these very patterns and is IO gate paperwork, outside
the judged surface [V0 already declares it legal]; parked-lane keyword scans
are also scoped to `-- prototype/js`.)
PASS: `0 / 0 / 0 / 4`. Any new code occurrence = FAIL (spec §0 hard law; the
parked P1-4c shader lane must stay parked).

### V17 [BLOCKING] NEGATIVE — `game.js:110` byte-stable, `game.js` untouched

```bash
cd /tmp/wh-worldfeat
git diff 72bc699 --stat -- prototype/js/game.js          # EMPTY
sha256sum prototype/js/game.js                          # d3eb6499…
sed -n '110p' prototype/js/game.js | sha256sum           # ecd6896fa38…
grep -c 'new THREE.WebGLRenderer({ canvas: canvas, antialias: false })' prototype/js/game.js   # 1
```
PASS: empty diff, both digests equal the §1.1 pins, renderer-construction count 1.
No `WebGLRenderer(` line may change anywhere (spec §0: no renderer-construction
edits).

### V18 [BLOCKING] NEGATIVE — no new textures, no new lights, no new deps, no harness

```bash
cd /tmp/wh-worldfeat
git diff -U0 72bc699 -- prototype/js | grep -E '^\+' | grep -cE 'TextureLoader|new THREE\.(Texture|CanvasTexture|DataTexture)|createTexture'   # 0
git diff -U0 72bc699 -- prototype/js | grep -E '^\+' | grep -cE 'PointLight|SpotLight|DirectionalLight|HemisphereLight|AmbientLight'            # 0
git diff -U0 72bc699 -- prototype/js | grep -E '^\+' | grep -cE '\brequire\(|\bimport\s|\bfetch\(|\bXMLHttpRequest|puppeteer|playwright|jest'     # 0
ls package.json node_modules 2>/dev/null || echo "deps=ABSENT(ok)"
grep -rn 'MeshBasicMaterial' prototype/vendor/three.classic.js | head -2    # stock material exists (r185)
```
(P1-5-A7 authorized: manifest law rescoped — the absence assertion binds the
REPO ROOT [the `ls` line below]; no NEW manifest/lock/package file may appear in
the round diff; baseline-tracked nested manifests such as `sui/ts/package.json`
are out of scope — the V19 diff fence owns the no-non-scope-diff assertion.)
PASS: all three added-line counts 0 (P1-5-A9: counters scoped to `-- prototype/js`
like V16 — the valspec's own text is paperwork, not code); no `package.json` /
`node_modules` at the repo root and no NEW manifest/lock/package file in the
round diff; the silhouette uses the **stock** `MeshBasicMaterial`
(already exported by the vendor bundle — no new asset, no new import).

### V19 [BLOCKING] SCOPE FENCE — the diff vs `72bc699` stays inside the allowlist

```bash
cd /tmp/wh-worldfeat
git -c core.fsmonitor=false status --porcelain
git diff --name-status 72bc699
git diff --numstat 72bc699
```

Allowlist (spec §6): `prototype/js/player.js`, `prototype/js/CONFIG.js`,
`scratch/p1_5/*` (probes/reports), plus this valspec
(`io/specs/p1-5-camera-visibility-valspec.md`, Testerbot's, untracked until IO
commits). Everything else:
- `prototype/js/game.js`, `region-manager.js`, `enemy.js`, `assets.js`, `index.html`,
  `prototype/builds/*`, `prototype/vendor/*`, `tools/*`, `docs/*`, `art-direction/*`
  → **any** modification = FAIL;
- `prototype/builds/v8-playable.html` modified **by IO's build step** is not a
  Devbot breach — report it as IO's, with the timestamp;
- any created file outside the set (`.env`, `*.key`, new `.js` in `prototype/js/`,
  a new `.html`) = FAIL.
PASS requires: the created-vs-modified split is printed explicitly
(`M player.js`, `M CONFIG.js`, `?? scratch/p1_5/…`, `?? …valspec.md`), the
`numstat` deltas are quoted, and no path outside the allowlist appears.
Also confirm the parked lane is untouched: `git diff 72bc699 -- prototype/js/region-manager.js`
empty (no `occluderFade` / `whFade*` / P1-4c edits — spec §0/§4 PARKED PREFERENCE).

### V20 [SKIP — pre-consented by spec §0 and §4] Runtime / playtest acceptance

Nicko's playtest is the bar: no camera slam-to-the-back-of-the-head, the dark
ghost visible where the trunk covers the body, zero delta in the open, ghost
follows the swapped body with no double-body, spells-cyan untouched. Under the
no-launch / no-harness law this is **SKIP** for the validation child; it is
covered code-level by V2-V5 (camera numbers), V10-V13 (ghost law) and reported to
IO as "awaiting Nicko".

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
- PASS: quote the command + the decisive output (`SUMMARY cases=14/14 failures=0`,
  `diff empty`, `sha256 ecd6896fa38…`, `silhouette={"enabled":true,"hex":…}`).
- FAIL: QUOTE the offending line(s) from the file or the diff, plus the probe line.
- SKIP: expected **only** for V20; quote the no-harness reason.
- "Deviations / unexpected" section after the per-check lines (always, even on
  PASS): extra diff hunks, a second `new` in the span, a scratch count above 23
  without justification, a hex outside `0x262b20`, `EXTRACT-FAIL`, any P-case
  inside tolerance but outside the L1-L5 law window, and anything tuned.
- A check that fails twice: STOP, hand the exact error to IO; do not iterate a
  third time without IO.

End with the four contract calls:

(a) ORDER A status table — A1 (V1/V2/V4/V5), A2 (V3), A3 (V5), A4 (V6), A5 (V7),
    plus the defect evidence: DEFECT 1 fingerprinted by P3/P4/P5/P6/P8 (legacy
    recorded 3.0 / applied <3.0), DEFECT 2 by P14 (legacy 4.6667 unverified vs
    contract 3.1111).
(b) ORDER B status table — B1 (V9), B2 (V10/V12), B3 (V11/V13), B4 (V12b),
    B5 (V13/V14), B6 (V13).
(c) Tuning caveat: `silhouette.hex` (and only that) is Nicko's surface; the law is
    that it lives in CONFIG (V9) and is read from CONFIG in code (V10). Camera
    constants (`cameraPull`, `camMinDistance` …) are **out of scope** — any change
    to them is V9/V19 FAIL, not tuning.
(d) Publish readiness for IO's rebuild (`prototype/builds/v8-playable.html` is
    IO's job; V17/V19 expect Devbot to leave it alone) + acceptance A/B/C/D →
    Nicko playtest = V20 SKIP.

## 7. AMENDMENT LOG — P1-5-A2..A8 (2026-12-25, IO rulings at pin sites)

- **P1-5-A2 (L4 floor carve):** instrument line + §4-L4 prose — L4 (`applied ≤ (I/N)·7.0`)
  now holds only when `applied > camMinDistance`; when the floor binds, L1+L2 carry the
  contract. Cause: the valspec's L-law contradicted the spec's own A2 floor mandate
  (Devbot self-evidence: P3/P4/P8 hit 3.0 exactly and were flagged only by L4).
- **P1-5-A3 (V8 literal):** expected SECTION-geometry line rewritten to the probe's
  full-precision JSON floats (Node serialization); rounded form was a literal typo.
- **P1-5-A4 (V9 literal):** `cameraPull` expectation switched to JSON-serialized values
  (`skinM:0.3`, `minFloor:0`) — value equality, not source-literal spelling.
- **P1-5-A5 (V15 instrument):** per-pattern grep loop replaces `grep -P -f <file>` —
  this box's grep rejects multi-pattern -f; positive-control semantics preserved.
- **P1-5-A6 (hash pin):** `game.js:110` sha256 literal was 65 chars (typo); corrected to
  the 64-char digest verified live by IO this wake.
- **P1-5-A7 (V18 scope):** manifest absence binds the repo root + the round diff;
  baseline-tracked nested manifests (e.g. `sui/ts/package.json`) are out of scope, owned
  by the V19 fence.
- **P1-5-A8 (V0 pin):** verdict pin rebased onto the current tip (`docs:(P1-5)` gate-paperwork
  commits by IO between authoring and verdict are the LAW; the no-git law binds children).
- **P1-5-A9 (A9 negative-counter scope):** V16/V18 counters + V12(d) keywords are scoped
  `-- prototype/js` — verdict FAIL evidence showed 100% of whole-diff hits were the
  valspec's own committed command text (self-reference artifact); the code surface is 0.
- **P1-5-A10 (V15 control corpus):** control.txt extended so every pattern of patterns.txt
  has a positive-control sample (bearer / DB URI / 40-hex added) — `control=ALL-MATCH(ok)`
  within the check itself, per the canary proof.
- Product verdict status: unchanged by A2-A8 — Devbot's instrument self-evidence showed
  all 14 derived distances matched; the nine "fails" were instrument/predicate defects.
  The POST-BUILD validation child re-runs the FULL amended instrument.

---

VERDICT: PENDING
(authoring complete — the POST-BUILD validation child flips this line to
`VERDICT: PASS` or `VERDICT: FAIL`.)
