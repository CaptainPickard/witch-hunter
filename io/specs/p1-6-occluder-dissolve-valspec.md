# P1-6 — OCCLUDER DITHER-DISSOLVE VALIDATION SPEC (Testerbot, gate order 2, PRE-BUILD)

Authority: `io/specs/p1-6-occluder-dissolve-spec.md` (IO spec of record, read in
full this authoring wake, **including Amendment P1-6-A1**; its section numbers
are cited as "spec §n"). Worktree `/tmp/wh-worldfeat`, branch
`feat/world-visuals`, baseline frozen at **`6b173af`** (post-BARROW-A3).

STATUS: PRE-BUILD. Written BEFORE Devbot starts. Every check below is executed
by the POST-BUILD verdict child against the Devbot diff; the header state line
at the bottom flips from `VERDICT: PENDING` to `VERDICT: PASS` / `VERDICT: FAIL`.
This file is the source of record: the child does not re-invent the numbers.

Round scope (spec §2/§3): ORDER A = the occluder dissolve state machine
(CONFIG block + region registration + the per-frame driver in the `fdTick`
slot); ORDER B = the silhouette CONFIG flip. **Dither ships first; `alpha` is
the one-key fallback (A1); `hide` ships as the third key (A1/A4).**

---

## 0. RULES FOR THE VALIDATOR

- **Git is READ-ONLY.** `git status/log/diff/show/rev-parse/numstat/grep/merge-base`
  only. NEVER `git add / commit / push / stash / checkout / restore / clean / rm`.
  IO is the sole git gatekeeper; Devbot and Testerbot never commit.
- **NO game launches. NO harness runs. NO headless browser. NO npm install, NO
  network** (spec §0). The only instruments: `node --check`, `grep`, `sha256sum`,
  `git diff`, `vm` and the pure text/math node probes in §2. Nicko's playtest is
  the acceptance bar after IO publishes.
- **Anchors are TEXT, never line numbers.** Every number quoted below is an
  authoring-time landmark on `6b173af`; Devbot's edit moves them. Every pass
  condition keys on a grep needle / extraction anchor / content digest, never on
  a bare line number.
- **Write surface for the child:** the probe copies under `/tmp/p16/` (outside
  the repo, so they cannot pollute the fence) and, if IO wants a run log,
  `scratch/p1_6/` (inside the spec §6 allowlist). Nothing else. Never edit
  `prototype/js/`. Never write inside `io/specs/` except this file's verdict line
  and amendment log.
- A FAIL **quotes** the offending line(s) from the file or the diff. A SKIP
  states the reason and is pre-consented only where this file says so.
- House convention law (spec §0): IIFE + `window` globals, `var` style; no
  `import` / `const` / `let` / arrow functions / `class` added to `prototype/js`;
  zero per-frame allocation in the driver branch.

## 1. BASELINE FROZEN AT AUTHORING (measured this wake, tip `6b173af`)

| fact | value |
|---|---|
| branch | `feat/world-visuals` |
| baseline commit | **`6b173af`** — `feat(barrow): BARROW-A3 silhouette blocker removal …` (spec §0: "freeze the post-A3 HEAD") |
| `git status --porcelain` at authoring | **EMPTY** (clean tree) |
| one commit landed ON TOP during this authoring wake | `78a943d` `build: v8 stamp 6b173af (BARROW-A3 …)` — `git show --stat 78a943d` = ` prototype/builds/v8-playable.html \| 8 ++++----`; `git diff --name-only 6b173af..78a943d` = `prototype/builds/v8-playable.html` **only** → **the code surface of 78a943d and 6b173af is identical** |
| consequence | the round's diff base = `6b173af`; IO build-stamp commits on `prototype/builds/*` are IO's (not a fence breach) and are **excluded** from the scope check |
| `player.js` | 2726 lines, sha256 `0e44c6292ae8871a1a6681699e2b095a675168996e7140d99dbf9f6df7113f19` |
| `region-manager.js` | 2939 lines, sha256 `3a1cba5197099378cc1675ee83146b313a9bd6072aa3aaac998bf3abe2fb7261` |
| `game.js` | 3761 lines, sha256 `d3eb64994e21e885fb401aa734ef93558ea0416d61e24758ed80ec681e51148c` |
| `CONFIG.js` | 5504 lines, sha256 `9fae7da6b3b639a307fd7fe3e66da2f7614e0eaf412cfa0620930a3d39c4e10f` |
| `prototype/index.html` | 89 lines, `<script` count **38**, sha256 `09530cf87cc41092bd0c4887ea7d8c8f822cf41b35281f3875437053aeceec2b` |
| `prototype/builds/` | `v1-playable.html`, `v2-playable.html`, `v8-playable.html` (IO's job; not this round) |
| `scratch/p1_6/` | **does not exist yet** (created by Devbot or the validator if used; inside the allowlist) |

### 1.1 Authoritative byte pins (copy these, they are exact)

`game.js:110` — the renderer line (spec §0 byte-pin):

```
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false });
```

```
sed -n '110p' prototype/js/game.js | sha256sum   ->  ecd6896fa38272ed85b36511d62bed41f8b0caaf3335c076ecdbee27eafd1b56
(no trailing newline; node probe B form)        ->  b4274d32e375c5c92a25e898b4979648865c3ccf583f36b6ea19f23cd75e555c
```

`game.js` `updateCamera` call site (the frame-order owner):

```
    game.player.updateCamera(dt);        sha256 40ce1249bf61c7497cd8b7b9236234081ce650bc44dd785fee762977b78cf574
```

Both digests were computed this wake with `sed -n '<n>p' prototype/js/game.js |
sha256sum` and with the node probe (§2.3, `SECTION game.js`). The child re-runs
both and compares against these strings.

### 1.2 The P1-5 update order chain — 7 marker lines, each digest-pinned

Extracted by probe B (`SECTION update-order-chain`). Authoring-time lines in
`player.js` `Player.prototype.updateCamera`; **the digests are the pin, the line
numbers are landmarks.**

```
chain 2520 | "    var target = this.pos.clone();"                              sha256 8b83823a17cc080c2acc191c009f370e96e16262c3263b0a8db7567471e74aca
chain 2544 | "    if (CP.enabled && this.state === 'alive' &&"                  sha256 dff0d28dc3accf3726a37183731cd1a43671000e194d339907d5624d29863a6f
chain 2652 | "    if (want.y < floorY) want.y = floorY;"                       sha256 888e09b7b32b69d43e7fd7c6f0a13c237ddc2da5bc79b25e5c149170ec925369
chain 2656 | "    fdTick(target, want, dt);"                                   sha256 77edffb933eec43f4c3c8d18df7e69b63ccd9b60b3ad09f46c520986e69c217e
chain 2663 | "    var lerp2 = 1 - Math.exp(-CFG.camFollowLerp * dt);"          sha256 2843f5f6b120dfdae940a02ae053c4c400c9b12c9ca5b0a48467bf8771798c9b
chain 2664 | "    this.camera.position.lerp(want, lerp2);"                     sha256 379cc9127670208a844b684ad22939ef270d023a570fcdbf2feaece43859e1ee
chain 2666 | "    this.camera.lookAt(target);"                                 sha256 dff8d383cfe3e28c766a6a4a8e3e2c12e973c006abb9ab6300a3b58deed2d6ec
```

Order at authoring: strictly increasing line numbers. Spec §1 seam: **pull →
floorY clamp → `fdTick` (driver slot) → lerp**. This order is the P1-5 contract
and must survive the round.

### 1.3 The P1-5 pull contract — repaired-law marker lines (digest pins)

```
pull guard                 player.js:2544  dff0d28dc3accf3726a37183731cd1a43671000e194d339907d5624d29863a6f
pull row source            player.js:2548  9aafb811be3c8721a9c8654356ea699d1a22f556737074791d19fc352f572777
fdPullBlock call           player.js:2578  ce56319c97e7a47c156d254a11f3b48238bd61254a181a1ac48fa149aa469220
first-blocked-sample break player.js:2579  35c37b8b76d9673c72d9fc7bafc84eee00b2c092056f4262df4d9698eb044f93
pull applied branch        player.js:2583  05f97165356929d08388dbd30365e9d7e0c5d0599162e78d68df753028b06fdf
verify last-clear retreat  player.js:2615  d9fa94874b09333ed3b03eaa885bd3b08d1678f4e68b40f6d51689d0f3857032
P1-5 floor (P1-5 V3)       player.js:2626  980698764764b8111cc162dfa6e8be1cb9f7aa016ce42bdd81a676464fa76bb6
want rewrite               player.js:2631  14f1dabc5697ae840886edf129ff62c13bbc020520f6947787e9fae4fddb0758
record lazy create         player.js:2636  e47196a9f55695464659986e5ad274a2db6905dabef742b8dc96a953ecf0a0a0
record bind                player.js:2640  6db0fbbc2473da308c787d8a2e6827d701028dc6b2f9f1ed997f4e5706a348f8
record tail                player.js:2648  fc4ca6fd93b7480569a1696e2110f64260f0477b98590625c812576482d71928
```

(each digest is the sha256 of that exact source line, no trailing newline —
probe C, `SECTION markers`; the line text is quoted in §1.2/§1.4 and in the
probe output, and the digest binds it)


### 1.4 The parked P1-4b machinery (spec §0: **byte-STABLE dead code**)

`CONFIG.world.occluderFade` ships **enabled: false** (the 2026-11-28 patcher
incident). The driver therefore early-outs at `player.js:204`:

```
    if (!FD.enabled) { fdDrop(); return; }   // A8 rollback: instant restore    sha256 1a35543c7c377c4beb173d7bff0f87937ba4b8ea8c485ecf95f2ed7aacb65974
```

Byte-stable region-manager spans pinned by probe B (`SECTION rm-dead-blocks`):

```
whFadeSeed                  line 454   918e58e1b00701b0e93c75e7ce7d83ef9b7a0d87e1a6b7be0657e07000c14097
fade header + vars          line 639   f1fac2fd10232344983713a1d7f961d8012dbcb981c10b14f02b1f5681814390
whFadeHashFrag              line 676   57e547835cd039e48cc309fef4f17248784b9be462d420276915b79b40dde293
whFadeProjectVarying        line 684   3d31ab76e42314c6223dba4d738badcf63fb7227b4c3d1e4723dcc9b5bf9c66e
whFadePatchMaterial         line 694   e67e11446c722e7dbf8e9bc6ac3fbd881bed53e8c2afe1d10676b307db80ac13
whFadePatchMaterialSingle   line 722   033bfd1249e6ec1c1bce3c3904371c68c92c72bd40193bfe299d01d8645f2781
whFadeDisposeMaterial       line 746   e3f0646a01c6d021ee976efeb8a306204344b09fd8e0e43a78c4b61cd08d0486
whFadeRegister              line 760   ff704fe89f39df85decbf073e19cd62d65664a0e636144530e89b1afadf137c5
whFadeWalk                  line 795   d19a56cdd0da8a0c3efe5c7a459d12379ff8923adfee64811f71d310250d16ca
whFadeApply                 line 801   0d259e49d7dbefb9d596602cdbd74d27ec37d7d604ff3355d1f3d53e1a61a374
whBuildSingle               line 1990  b5105cb0ad47be43b7d42855c58f6d6b2d355972cbca37b32a91ed887584c517
fade exports (2915-2929)              8c11ac7b58c3a0f481d2af35edab1fa1a6645044408bab5f085558f4e93a73e2
vegClass (the ONE classifier)  line 447  2747cc39429f5c66c736a31c5e94b9656391981b0848f55a6650104b3891cbcb
TRUNK_ASSETS + TRUNK_RATIO     line 439  3484078af0c5b4e01c04daf7c1387d8ad5b37184345455f5411bb84d6760276f
```

### 1.5 The silhouette block (spec §3: CONFIG only — *nothing else changes*)

```
copySilhouetteChildren   e09197551fefd8c34e4f4bdce63466d5f1819a87758760841c0ef84436d94a60  (12 lines)
setBodyRenderOrder       0b903b3a1e55644d943d5115721876eabddfaf4f21b56a8fbe466e3db62ece57  (7 lines)
setBody                  48cce0389e4e68ede18affc1aa2665c09d38875bc3de53a9d6b333981390be12  (49 lines)
the three together       38cf632fc54d0d323695a9d83a66d6d211973c5286025b94ef6044d53cb0e970
silhouette tier line     player.js:421  5ded33a2f2a563464fd1d731158ccec61299eac159c0b77c14ee83482cf44a27
   "    node.renderOrder = CFG.silhouette && CFG.silhouette.enabled ? 2 : 0;"
silhouette build gate    player.js:446  b33948dbd8b8007150b9edf688aa8824e132a1c360f793b159935f7f961f2e00
   "    if (CFG.silhouette && CFG.silhouette.enabled) {"
```

### 1.5b The parked P1-4b driver functions in `player.js` (probe B, `SECTION p1-4b-driver`)

```
fdRowHit      line 92   6518b29b0780c83c8745da51a4e1c577aa4f8300d719ec5af1b69a1a1f593c75   (20 lines)
fdClaim       line 118  7b5668192089f663ff11f0d750395de06627fd377ce484f4cb440e918f216ceb   (18 lines)
fdApply       line 145  75a5bad531d37783c09ab0aadc8d3fa69b50e1586e9076ad1c7e312c321a9b49   (20 lines)
fdDrop        line 187  a82aa201df7eeffa4729c5fde978580a73718c99c9132cee7deffb78122c1ee1   (10 lines)
fdTick        line 203  b9c7b88a80838b58e42d764a8e775b981ac48186b87742d0faee29b9b3e3a2cc   (29 lines)  <-- SEAM SLOT: may grow additively
fdPullBlock   line 238  52c5a36c90aa4ca11cbe6baf99014bfdbdf9d4a5ae4ea029e6128ba8c17f1c4e   (7 lines)
```

`fdPullBlock` stays byte-stable because spec A5 keeps the P1-5 pull contract
unchanged: the pull still pulls for exactly the rows it pulls for today (the
dissolve composes *after* the pull — spec §1's last bullet: "the round only
swaps the LOOK of what happens while covered"), and the P1-4b ownership split
stays dead behind `occluderFade.enabled: false` (V7 clause 4).


### 1.6 CONFIG pins

```
cameraPull L1   CONFIG.js:3095  18d770d4affd6538fcbf6430e54567649a307b6ffce807bc69769baa07d1cbc6
cameraPull L2   CONFIG.js:3096  65883036f9c5d1d83fb79ac3244e6a133f5a2ec179931bbafb588d2bc8c64235
silhouette      CONFIG.js:3097  91661ff993f1b53c8cac5bf9bbe7ed30c213e30a18e83e15f5b35ff08be68d0a
   text: "    silhouette: { enabled: true, hex: 0x262b20 }"   <-- the ONE line the round flips
occluderFade    CONFIG.js:184   975a7d83bcca84da7d85ad2a7c70cebed38a418787b87d120c1f9a0890ebea0c
```

Baseline parsed values (probe A, `vm` — authoritative over spelling):

```
player.cameraPull  = {"enabled":true,"camRadiusM":0.45,"skinM":0.3,"samples":6,"trunkTopFrac":0.45,"minFloor":0}
player.silhouette  = {"enabled":true,"hex":2501408}
player.occluderDissolve = ABSENT            <-- ORDER A1 creates it
world.occluderFade = {"enabled":false,"dissolveM":1.2,"hashMin":0.02,"pullFadeSlack":0.25,"decayPerSec":2}
```

### 1.7 Authoring-time census (re-measure post-build; these are the expected values)

```
grep -c 'onBeforeCompile'   player.js = 0   region-manager.js = 4   game.js = 0   CONFIG.js = 0   index.html = 0
grep -c 'ShaderMaterial'    player.js = 0   region-manager.js = 0   game.js = 3   CONFIG.js = 0
grep -c 'CanvasTexture'     player.js = 0   region-manager.js = 5   game.js = 2
grep -c 'alphaMap'          player.js = 0   region-manager.js = 0   game.js = 0
grep -c 'alphaTest'         player.js = 0   region-manager.js = 0   game.js = 0
grep -c 'NearestFilter'     player.js = 0   region-manager.js = 5   game.js = 4
grep -c 'customProgramCacheKey' region-manager.js = 3   (all inside the parked dead block)
house-style ceilings (must not increase):
  import:    player 0 / rm 0 / game 0 / CONFIG 0
  const:     player 0 / rm 0 / game 6 (strings) / CONFIG 0
  let:       player 0 / rm 0 / game 0 / CONFIG 0
  '=>':      player 0 / rm 3 (strings) / game 0 / CONFIG 7 (strings)
index.html '<script' = 38
```

## 2. THE INSTRUMENTS (pure text/math; embedded so they are re-runnable)

### 2.1 Install

```bash
mkdir -p /tmp/p16
# paste each §2.3/§2.4/§2.5 body between the heredoc markers of the same name
cat > /tmp/p16/p1-6-config-probe.js  <<'PROBE_A_EOF'
… §2.3 …
PROBE_A_EOF
cat > /tmp/p16/p1-6-pins-probe.js    <<'PROBE_B_EOF'
… §2.4 …
PROBE_B_EOF
cat > /tmp/p16/p1-6-markers-probe.js <<'PROBE_C_EOF'
… §2.5 …
PROBE_C_EOF
node --check /tmp/p16/p1-6-config-probe.js
node --check /tmp/p16/p1-6-pins-probe.js
node --check /tmp/p16/p1-6-markers-probe.js
```

All three must exit 0 BEFORE any run. If IO prefers the probes to live in the
repo, `scratch/p1_6/` is inside the spec §6 allowlist; the probes themselves
write NOTHING to disk.

### 2.2 What the probes prove, and what they do not

- **Probe A** proves the CONFIG surface by *parsing* it (nesting + values, not
  spelling) and derives the registration census from the pull loop's own row
  source. It never boots the game.
- **Probe B** proves byte-stability: it extracts a named span by anchor and
  brace-matching (string/comment aware) and hashes it, so a moved line is
  invisible while a changed byte is not.
- **Probe C** hashes single marker lines and counts house-style tokens.
- They do **not** prove visual behaviour, frame cost, or that the stipple reads
  well. That is Nicko's playtest (V19 = SKIP).

### 2.3 Probe A — CONFIG parse + classifier + registration census

```js
// p1-6-config-probe.js — Testerbot P1-6 instrument A (pure text/math).
// Loads CONFIG.js + region-defs.js in a vm sandbox (no THREE, no DOM, no game),
// extracts the LIVE vegetation classifier verbatim from region-manager.js and
// derives the registration census from the pull loop's row source.
// usage: node p1-6-config-probe.js [repoRoot]     default /tmp/wh-worldfeat
var fs = require('fs'), path = require('path'), vm = require('vm');
var ROOT = process.argv[2] || '/tmp/wh-worldfeat';
function read(p) { return fs.readFileSync(path.join(ROOT, p), 'utf8'); }

var ctx = { window: {}, console: { log: function () {} }, Math: Math, JSON: JSON,
  Object: Object, String: String, Array: Array, RegExp: RegExp };
vm.createContext(ctx);
vm.runInContext(read('prototype/js/CONFIG.js'), ctx, { filename: 'CONFIG.js' });
vm.runInContext(read('prototype/js/region-defs.js'), ctx, { filename: 'region-defs.js' });
var CFG = ctx.window.WH_CONFIG, DEFS = ctx.window.WH_REGION_DEFS;

/* ---- the live classifier, extracted verbatim (single source of truth) ---- */
var RM = read('prototype/js/region-manager.js');
function span(re, name) {
  var m = re.exec(RM);
  if (!m) throw new Error('EXTRACT-FAIL ' + name);
  return m[0];
}
var trunkSrc = span(/var TRUNK_RATIO = [\s\S]*?var TRUNK_ASSETS = \{[\s\S]*?\};/, 'TRUNK_ASSETS');
var vegSrc = span(/function vegClass\(name\) \{[\s\S]*?\n  \}/, 'vegClass');
var vegCtx = { window: {}, String: String, RegExp: RegExp };
vm.createContext(vegCtx);
vm.runInContext(trunkSrc + '\n' + vegSrc + '\nthis.vegClass = vegClass;', vegCtx);
var vegClass = vegCtx.vegClass;

/* ---- census over the pull loop's row source (whPropColliders, spec §1) ---- */
var out = { regions: {}, totals: { propRows: 0, wallRows: 0, vegRows: 0, noCollide: 0 } };
var ids = Object.keys(DEFS.regions);
ids.forEach(function (rid) {
  var reg = DEFS.regions[rid];
  var props = (reg.cfg && reg.cfg.props) || [];
  var r = { props: props.length, noCollide: 0, wallProps: 0, wallRows: 0,
    plainRows: 0, propRows: 0, vegRows: 0, nonVegRows: 0, assetsWithWall: {} };
  props.forEach(function (p) {
    if (p.noCollide) { r.noCollide++; return; }
    if (p.wall) { r.wallProps++; r.wallRows += p.wall; r.assetsWithWall[p.asset] = (r.assetsWithWall[p.asset] || 0) + 1; }
    else r.plainRows++;
    r.propRows++;
    if (vegClass(p.asset)) r.vegRows++; else r.nonVegRows++;
  });
  out.totals.propRows += r.propRows; out.totals.wallRows += r.wallRows;
  out.totals.vegRows += r.vegRows; out.totals.noCollide += r.noCollide;
  out.regions[rid] = r;
});
/* wall-segment circle rows are per-prop-index ('i.k'); plain prop rows are 'i' */
out.totals.circleRowProjection = 0;
Object.keys(out.regions).forEach(function (rid) {
  var r = out.regions[rid];
  out.totals.circleRowProjection += (r.plainRows + r.wallRows);
});

/* ---- CONFIG surface under contract ---- */
function js(v) { return JSON.stringify(v); }
console.log('SECTION config');
console.log('keys.player.cameraPull = ' + js(CFG.player.cameraPull));
console.log('keys.player.silhouette = ' + js(CFG.player.silhouette));
console.log('player.occluderDissolve = ' + (CFG.player.occluderDissolve === undefined
  ? 'ABSENT' : js(CFG.player.occluderDissolve)));
console.log('world.occluderFade.enabled = ' + js(CFG.world.occluderFade && CFG.world.occluderFade.enabled));
console.log('world.occluderFade = ' + js(CFG.world.occluderFade));
console.log('player.block keys = ' + js(Object.keys(CFG.player).slice(-12)));
console.log('SECTION census');
console.log('regions = ' + js(Object.keys(out.regions)));
console.log('census = ' + js(out.regions));
console.log('totals = ' + js(out.totals));
console.log('SECTION classifier');
console.log('TRUNK_ASSETS entries = ' + js(Object.keys(vegCtx.TRUNK_ASSETS || {}).length));
['livingOak', 'witchwoodTree', 'bramble', 'graveMound', 'whWallA', 'mossBoulder',
 'cemeteryGate', 'deadShrub'].forEach(function (n) {
  console.log('vegClass(' + n + ') = ' + vegClass(n));
});
```

Run: `node /tmp/p16/p1-6-config-probe.js /tmp/wh-worldfeat`

### 2.4 Probe B — anchor-delimited byte pins

```js
// p1-6-pins-probe.js — Testerbot P1-6 instrument B (pure text).
// Anchor-delimited byte pins for the P1-6 round: extracts named spans from the
// repo files and prints sha256 per span. No THREE, no DOM, no game boot.
// usage: node p1-6-pins-probe.js [repoRoot]     default /tmp/wh-worldfeat
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var ROOT = process.argv[2] || '/tmp/wh-worldfeat';
function read(p) { return fs.readFileSync(path.join(ROOT, p), 'utf8'); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }

// brace-balanced extraction from a start anchor (string/comment aware)
function fnSpan(src, startRe, label) {
  var m = startRe.exec(src);
  if (!m) throw new Error('EXTRACT-FAIL ' + label);
  var i = src.indexOf('{', m.index);
  if (i < 0) throw new Error('EXTRACT-FAIL-BRACE ' + label);
  var depth = 0, mode = null;
  for (; i < src.length; i++) {
    var c = src[i], n = src[i + 1];
    if (mode === 'line') { if (c === '\n') mode = null; continue; }
    if (mode === 'block') { if (c === '*' && n === '/') { mode = null; i++; } continue; }
    if (mode === 'sq') { if (c === '\\') { i++; continue; } if (c === "'") mode = null; continue; }
    if (mode === 'dq') { if (c === '\\') { i++; continue; } if (c === '"') mode = null; continue; }
    if (mode === 'tpl') { if (c === '\\') { i++; continue; } if (c === '`') mode = null; continue; }
    if (c === '/' && n === '/') { mode = 'line'; i++; continue; }
    if (c === '/' && n === '*') { mode = 'block'; i++; continue; }
    if (c === "'") { mode = 'sq'; continue; }
    if (c === '"') { mode = 'dq'; continue; }
    if (c === '`') { mode = 'tpl'; continue; }
    if (c === '{') { depth++; continue; }
    if (c === '}') { depth--; if (depth === 0) { i++; break; } continue; }
  }
  if (depth !== 0) throw new Error('EXTRACT-UNBALANCED ' + label);
  return src.slice(m.index, i);
}
// line-range extraction: start anchor line through end anchor line (inclusive)
function lineSpan(src, startRe, endRe, label) {
  var lines = src.split('\n');
  var s = -1, e = -1, i;
  for (i = 0; i < lines.length; i++) if (s < 0 && startRe.test(lines[i])) { s = i; break; }
  if (s < 0) throw new Error('EXTRACT-FAIL-START ' + label);
  for (i = s; i < lines.length; i++) if (endRe.test(lines[i])) { e = i; break; }
  if (e < 0) throw new Error('EXTRACT-FAIL-END ' + label);
  return lines.slice(s, e + 1).join('\n');
}
function lineNo(src, needle) {
  var lines = src.split('\n');
  for (var i = 0; i < lines.length; i++) if (lines[i].indexOf(needle) >= 0) return i + 1;
  return -1;
}

var GAME = read('prototype/js/game.js');
var PLAYER = read('prototype/js/player.js');
var RM = read('prototype/js/region-manager.js');

var PINS = {};

// ---- game.js:110 renderer (spec §0 byte-pin) -------------------------------
var g110 = GAME.split('\n')[109];
console.log('SECTION game.js');
console.log('game.js:110 text   = ' + JSON.stringify(g110));
console.log('game.js:110 sha256 = ' + sha(g110));
// the updateCamera call site: located by content (line numbers drift; text does not)
var gUC = lineNo(GAME, 'game.player.updateCamera(dt);');
var g3702 = gUC > 0 ? GAME.split('\n')[gUC - 1] : '';
console.log('game.js updateCamera line = ' + gUC);
console.log('game.js updateCamera text   = ' + JSON.stringify(g3702));
console.log('game.js updateCamera sha256 = ' + sha(g3702));
console.log('game.js sha256 (whole) = ' + sha(GAME));

// ---- player.js: the P1-5 update order chain (marker lines, in order) -------
console.log('SECTION update-order-chain');
var CHAIN = [
  'var target = this.pos.clone();',
  'if (CP.enabled && this.state === \'alive\' &&',
  'if (want.y < floorY) want.y = floorY;',
  'fdTick(target, want, dt);',
  'var lerp2 = 1 - Math.exp(-CFG.camFollowLerp * dt);',
  'this.camera.position.lerp(want, lerp2);',
  'this.camera.lookAt(target);'
];
var prev = -1, ordered = true, chainReport = [];
CHAIN.forEach(function (needle) {
  var n = lineNo(PLAYER, needle);
  if (n > 0 && n < prev) ordered = false;
  if (n > 0) prev = n;
  var txt = n > 0 ? PLAYER.split('\n')[n - 1] : '';
  chainReport.push({ line: n, text: txt, sha: n > 0 ? sha(txt) : null });
  console.log('chain ' + n + ' | ' + JSON.stringify(txt) + ' | sha256 ' + (n > 0 ? sha(txt) : 'MISSING'));
});
console.log('chain ordered = ' + ordered);

// ---- player.js: silhouette block (CONFIG-only round: must stay byte-stable)-
console.log('SECTION silhouette-block');
var SIL_START = /^  function copySilhouetteChildren\(source, clone\) \{/m;
var silText = fnSpan(PLAYER, SIL_START, 'copySilhouetteChildren');
console.log('copySilhouetteChildren sha256 = ' + sha(silText) + ' (' + silText.split('\n').length + ' lines)');
var ordText = fnSpan(PLAYER, /^  function setBodyRenderOrder\(node\) \{/m, 'setBodyRenderOrder');
console.log('setBodyRenderOrder sha256 = ' + sha(ordText) + ' (' + ordText.split('\n').length + ' lines)');
var setBodyText = fnSpan(PLAYER, /^  Player\.prototype\.setBody = function \(meshRoot\) \{/m, 'setBody');
console.log('setBody sha256 = ' + sha(setBodyText) + ' (' + setBodyText.split('\n').length + ' lines)');
console.log('silhouette block sha256 (3 spans) = ' + sha(silText + '\n' + ordText + '\n' + setBodyText));

// ---- player.js: the P1-4b driver (context pin, informational) --------------
console.log('SECTION p1-4b-driver');
['fdRowHit', 'fdClaim', 'fdApply', 'fdDrop', 'fdTick', 'fdPullBlock'].forEach(function (fn) {
  var t = fnSpan(PLAYER, new RegExp('^  function ' + fn + '\\\(.*\\\) \\{', 'm'), fn);
  console.log(fn + ' sha256 = ' + sha(t) + '  lines=' + t.split('\n').length +
    '  line=' + lineNo(PLAYER, 'function ' + fn));
});

// ---- player.js: the pull telemetry record (P1-5 contract surface) -----------
console.log('SECTION pull-record');
var recText = lineSpan(PLAYER, /if \(!this\.lastCameraPull\) \{/,
  /CP_REC\.sampleCount = CP_N;/, 'pull-record');
console.log('pull record block sha256 = ' + sha(recText));
console.log('pull record block:\n' + recText);

// ---- region-manager.js: parked P1-4b dead blocks (byte-STABLE) --------------
console.log('SECTION rm-dead-blocks');
var seedText = fnSpan(RM, /^  function whFadeSeed\(index, name\) \{/m, 'whFadeSeed');
console.log('whFadeSeed sha256 = ' + sha(seedText) + '  line=' + lineNo(RM, 'function whFadeSeed'));
var deadHeader = lineSpan(RM, /^  \/\/ ---------------- P1-4b OCCLUDER FADE/,
  /^  var whFadeCounters = \{ calls: 0, fades: 0, unfades: 0, writes: 0, registered: 0 \};/, 'fade-header');
console.log('fade header+vars sha256 = ' + sha(deadHeader) + '  line=' + lineNo(RM, 'P1-4b OCCLUDER FADE'));
['whFadeHashFrag', 'whFadeProjectVarying', 'whFadePatchMaterial', 'whFadePatchMaterialSingle',
 'whFadeDisposeMaterial', 'whFadeRegister', 'whFadeWalk', 'whFadeApply', 'whBuildSingle']
  .forEach(function (fn) {
    var t = fnSpan(RM, new RegExp('^  function ' + fn + '\\\(.*\\\) \\{', 'm'), fn);
    PINS[fn] = sha(t);
    console.log(fn + ' sha256 = ' + sha(t) + '  lines=' + t.split('\n').length +
      '  line=' + lineNo(RM, 'function ' + fn));
  });
var exportsText = lineSpan(RM, /^  RegionManager\.prototype\.whFadeApply = function/,
  /^  RegionManager\.prototype\.whFadeRegisterForDebug/, 'fade-exports');
exportsText += '\n' + fnSpan(RM, /^  RegionManager\.prototype\.whFadeRegisterForDebug = function/m, 'fadeExportsTail');
console.log('fade exports sha256 = ' + sha(exportsText) + '  line=' + lineNo(RM, 'prototype.whFadeApply'));
var vegText = fnSpan(RM, /^  function vegClass\(name\) \{/m, 'vegClass');
console.log('vegClass sha256 = ' + sha(vegText) + '  line=' + lineNo(RM, 'function vegClass'));
var trunkText = lineSpan(RM, /^  var TRUNK_RATIO = 0\.25;/, /^    mossyStump: 1, hollowStump: 1 \};/, 'TRUNK_ASSETS');
console.log('TRUNK_ASSETS sha256 = ' + sha(trunkText) + '  line=' + lineNo(RM, 'var TRUNK_RATIO'));

// ---- census -----------------------------------------------------------------
console.log('SECTION census');
['onBeforeCompile', 'ShaderMaterial', 'CanvasTexture', 'alphaMap', 'alphaTest',
 'depthWrite', 'NearestFilter', 'transparent', 'customProgramCacheKey']
  .forEach(function (k) {
    var c = function (s) { return (s.match(new RegExp(k, 'g')) || []).length; };
    console.log('count ' + k + ': player=' + c(PLAYER) + ' rm=' + c(RM) + ' game=' + c(GAME));
  });
```

Run: `node /tmp/p16/p1-6-pins-probe.js /tmp/wh-worldfeat`

### 2.5 Probe C — marker-line digests + style census

```js
// p1-6-markers-probe.js — Testerbot P1-6 instrument C (pure text).
// Single-line digests of the round's marker lines + house-style censuses.
// usage: node p1-6-markers-probe.js [repoRoot]   default /tmp/wh-worldfeat
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var ROOT = process.argv[2] || '/tmp/wh-worldfeat';
function read(p) { return fs.readFileSync(path.join(ROOT, p), 'utf8'); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }

var F = { 'player.js': read('prototype/js/player.js'),
  'region-manager.js': read('prototype/js/region-manager.js'),
  'game.js': read('prototype/js/game.js'),
  'CONFIG.js': read('prototype/js/CONFIG.js'),
  'index.html': read('prototype/index.html') };

function findLine(file, needle) {
  var lines = F[file].split('\n');
  for (var i = 0; i < lines.length; i++) if (lines[i].indexOf(needle) >= 0) return i + 1;
  return -1;
}
var MARKERS = [
  ['player.js', 'if (CP.enabled && this.state === \'alive\' &&', 'pull guard'],
  ['player.js', 'CP_CIRCLES = CP_RGM.propColliders(CP_RGM.logic.activeId).circles;', 'pull row source'],
  ['player.js', 'if (CP_D <= CP_LIM * CP_LIM) { CP_I = CP_K - 1; break; }', 'first-blocked-sample break'],
  ['player.js', 'if (CP_I >= 0) {', 'pull applied branch'],
  ['player.js', 'CP_SHRINK = (CP_K - 1) / CP_N;', 'verify last-clear retreat'],
  ['player.js', 'CP_FIN = Math.max(CFG.camMinDistance, Math.sqrt(', 'P1-5 floor'],
  ['player.js', 'want.set(target.x + offset.x * CP_TT,', 'want rewrite'],
  ['player.js', 'if (!this.lastCameraPull) {', 'record lazy create'],
  ['player.js', 'CP_REC = this.lastCameraPull;', 'record bind'],
  ['player.js', 'CP_REC.sampleCount = CP_N;', 'record tail'],
  ['player.js', 'if (want.y < floorY) want.y = floorY;', 'floorY clamp'],
  ['player.js', 'fdTick(target, want, dt);', 'SEAM driver call'],
  ['player.js', 'if (!FD.enabled) { fdDrop(); return; }', 'P1-4b kill switch'],
  ['player.js', 'if (fdPullBlock(CP_C)) {', 'fdPullBlock call'],
  ['player.js', 'node.renderOrder = CFG.silhouette && CFG.silhouette.enabled ? 2 : 0;', 'silhouette tier body'],
  ['player.js', 'if (CFG.silhouette && CFG.silhouette.enabled) {', 'silhouette build gate'],
  ['region-manager.js', 'if (window.WH_HAZARDS) window.WH_HAZARDS.onRegionBuilt(regionId, group);', 'mirror site (barrow-glow sibling)'],
  ['region-manager.js', 'if (window.WH_BARROWGLOW) window.WH_BARROWGLOW.onRegionDisposed(regionId);', 'dispose mirror site'],
  ['region-manager.js', 'var fadeTable = CFG.world.occluderFade && CFG.world.occluderFade.enabled', 'P1-4b registration gate'],
  ['region-manager.js', 'if (frow && frow.r > 0) {', 'P1-4b per-row resolve'],
  ['region-manager.js', 'var tObj = whBuildSingle(sTree.asset);', 'scatter single resolve'],
  ['CONFIG.js', 'cameraPull: { enabled: true, camRadiusM: 0.45, skinM: 0.30, samples: 6,', 'CONFIG cameraPull L1'],
  ['CONFIG.js', 'trunkTopFrac: 0.45, minFloor: 0.0 },', 'CONFIG cameraPull L2'],
  ['CONFIG.js', 'silhouette: { enabled: true, hex: 0x262b20 }', 'CONFIG silhouette (flips)'],
  ['CONFIG.js', 'occluderFade: {', 'CONFIG occluderFade header'],
  ['index.html', '<script src="js/barrow-glow.js"></script>', 'index.html barrow-glow tag']
];
console.log('SECTION markers');
MARKERS.forEach(function (m) {
  var n = findLine(m[0], m[1]);
  var txt = n > 0 ? F[m[0]].split('\n')[n - 1] : '';
  console.log((m[2] + ' | ' + m[0] + ':' + n + ' | sha256 ' + (n > 0 ? sha(txt) : 'MISSING')) +
    '\n    text = ' + JSON.stringify(txt));
});

console.log('SECTION style-census');
function cnt(s, re) { return (s.match(re) || []).length; }
Object.keys(F).forEach(function (k) {
  var s = F[k];
  console.log(k + ': import=' + cnt(s, /^\s*import\s/m) + ' const=' + cnt(s, /(^|[^A-Za-z0-9_.$])const\s/g) +
    ' let=' + cnt(s, /(^|[^A-Za-z0-9_.$])let\s/g) + ' arrow=' + cnt(s, /=>/g) +
    ' class=' + cnt(s, /(^|[^A-Za-z0-9_.$])class\s/g) + ' backtick=' + cnt(s, /`/g));
});
console.log('SECTION index');
console.log('index.html <script count = ' + cnt(F['index.html'], /<script/g));
console.log('index.html lines = ' + F['index.html'].split('\n').length);
console.log('SECTION file-lines');
Object.keys(F).forEach(function (k) { console.log(k + ' lines = ' + F[k].split('\n').length); });
```

Run: `node /tmp/p16/p1-6-markers-probe.js /tmp/wh-worldfeat`

## 3. THE DERIVED NUMBERS (show the derivation line; do not trust a table alone)

### 3.1 The registration set — derived from the live pull loop, not guessed

The pull loop's **only** row source is one array (`player.js:2548`):

```
CP_CIRCLES = CP_RGM.propColliders(CP_RGM.logic.activeId).circles;
```

and `whPropColliders` (region-manager.js:508-588) is the only producer of that
array. It appends exactly three row families:

1. **per-prop rows** — `index: i` for `cfg.props[i]` when `!p.noCollide`, `r > 0`,
   and the row does **not** meet the camera corridor (corridor rows go to
   `out.exempt` and are dropped: `if (whMeetsCorridor(...)) out.exempt.push(row);
   else if (row.r > 0) out.circles.push(row);` region-manager.js:547-548);
2. **per-wall-segment rows** — `index: i + '.' + k`, `p.wall` of them for each
   `p.wall` prop (region-manager.js:526-533);
3. **scatter rows** (`index: 'scatter' + j`, region-manager.js:558) and
   **world-wall rows** (region-manager.js:583) — both only when an asset
   footprint is known (`r > 0` / `plan.complete`).

Rows 1-2 are derivable **exactly** from CONFIG (no asset metadata needed); rows 3
depend on runtime GLB footprints and cannot be derived offline. Probe A computes
rows 1-2 from `WH_CONFIG` + the *live* classifier extracted verbatim from
region-manager.js:

| region | plain prop rows | wall-segment rows | props-derived circle rows | of which veg | veg==0 |
|---|---|---|---|---|---|
| `hold_outskirts` | 133 | 0 | **133** | 95 | |
| `darkwood_edge` | 73 | 0 | **73** | 37 | |
| `forest_of_the_old_king` | 220 | 47 | **267** | 105 | |
| `rot_den` | 25 | 80 | **105** | 0 | ZERO |
| `veil_crypt` | 14 | 49 | **63** | 0 | ZERO |
| `veil_galleries` | 8 | 49 | **57** | 0 | ZERO |
| `lords_hold` | 24 | 1044 | **1068** | 0 | ZERO |
| `fort_garrison` | 22 | 384 | **406** | 0 | ZERO |
| `armory_deep` | 13 | 80 | **93** | 0 | ZERO |
| `veil_spire_approach` | 15 | 90 | **105** | 0 | ZERO |
| `tithe_vaults` | 15 | 100 | **115** | 0 | ZERO |
| `the_remains` | 13 | 100 | **113** | 0 | ZERO |
| **totals (12 regions)** | **575** | **2023** | **2598** | **237** | 9 of 12 regions |

(The 4 `noCollide` props — 3 in `darkwood_edge`, 1 in `forest_of_the_old_king` —
are excluded before either count, matching region-manager.js:518.)

**The contract this table pins (no guessed count is asserted anywhere):**

- **R-LAW 1 (single source).** Registration must iterate
  `propColliders(regionId).circles` — the same array the pull loop reads. A
  second array, a re-derived list, or a per-row scan of `regionCfg.props`
  instead of the table is a FAIL (**V11**).
- **R-LAW 2 (no veg gate).** The registration predicate must **not** be
  `row.veg`. A veg-gated predicate registers **237** prop rows and drops
  **2361** of them, and registers **zero** prop rows in **9 of 12** regions
  (`rot_den`, `veil_crypt`, `veil_galleries`, `lords_hold`, `fort_garrison`,
  `armory_deep`, `veil_spire_approach`, `tithe_vaults`, `the_remains`). Acceptance
  D (spec §4: "other occluder rows (walls, boulders): the stipple works the same")
  is unreachable through a veg gate, so the gate is machine-decidable FAIL
  (**V11**). This is the round's sharpest discriminator: it is derived from the
  live classifier, not from taste.
- **R-LAW 3 (exempt never registers).** Corridor rows land in `out.exempt` and
  never enter `circles`; registration must therefore never see them (**V11**).
- **R-LAW 4 (owner).** A row is registrable only if the region build created a
  per-row material instance for it (spec §1: "each registered row owns its
  material instance, so stock-flag animation on a row's material cannot bleed
  into siblings"). Rows that share one material (the wall-plan `InstancedMesh`
  ring, region-manager.js:583 rows; enemy meshes; the ground mesh; the sky dome)
  are **out** — that is the bleed law, and it is the *only* legal reason a
  `circles` row may go unregistered. The report must state the unregistered
  count and why for each family.

### 3.2 The dither texture math (spec §0 / A1)

`ditherSize: 64`, `ditherCell: 4` → `64/4 = 16` cells per axis → **256 stipple
cells**; `ditherPhaseStep: 0.61` × row index gives each row its own threshold
phase, so a cluster does not dissolve in lockstep. `alphaTestFloor: 0.02`
matches the parked round's `world.occluderFade.hashMin: 0.02` (no full-alpha
single-pixel shimmer). `dissolveAlpha: 0.35` is the resting opacity while
covered; `riseSec: 0.25` / `fallSec: 0.25` are the ramp times, so the maximum
per-frame opacity step at 60 fps is `(1 - 0.35) / (0.25 × 60) = 0.0433`, i.e. the
ramp law is bounded and never a pop.

### 3.3 The "zero new stock-flag machinery" arithmetic

`onBeforeCompile` baseline = `player 0 + region-manager 4 + game 0 + CONFIG 0`;
the 4 are **all** inside the parked P1-4b dead block (§1.4). Therefore
"zero new `onBeforeCompile`" is machine-decidable as **the same four counts after
the round**, region-manager.js included: a 5th hit anywhere is the banned
P1-4b shader-string failure class returning. `ShaderMaterial` baseline = 3, all
in `game.js`'s sky (dome/stars); a 4th is FAIL.

## 4. CHECKS

Id scheme: **V0** = floor (baseline + instruments), **V1..V5** = pins and seam,
**V6** = zero-alloc, **V7..V10** = CONFIG + look + stock flags + texture,
**V11..V12** = registration set and its negative, **V13..V16** = negative laws,
**V17** = silhouette, **V18** = parked-lane no-regression, **V19** = consented
SKIP. Each check is a standalone, re-runnable command.

Map to the spec's contract items: A1 → V7/V8; A2 → V11/V12; A3 → V3/V4/V5/V6/V9;
A4/A4b → V8/V10; A5 → V4; A6 → V9(b); A7 → V9(c)/V11(c); §3 (ORDER B) → V17;
spec §4 acceptance A/B → V4/V8/V9 (code level) + V19 (Nicko); C → V17; D → V11(b)
+ V12; E → V13/V14/V18.

### V0 [BLOCKING] FLOOR — baseline freeze + instrument liveness

```bash
cd /tmp/wh-worldfeat
git rev-parse --abbrev-ref HEAD                 # feat/world-visuals
git log --oneline -3                            # print the tip
git merge-base --is-ancestor 6b173af HEAD && echo BASELINE-ANCESTOR-OK
git -c core.fsmonitor=false status --porcelain  # must be EMPTY except the round's own writes
node --check prototype/js/player.js
node --check prototype/js/region-manager.js
node --check prototype/js/game.js
node --check prototype/js/CONFIG.js
node --check /tmp/p16/p1-6-config-probe.js && node --check /tmp/p16/p1-6-pins-probe.js && node --check /tmp/p16/p1-6-markers-probe.js && echo INSTRUMENTS-OK
node /tmp/p16/p1-6-config-probe.js | head -8
```

PASS requires: branch `feat/world-visuals`; **`6b173af` is an ancestor of HEAD**
(`git merge-base --is-ancestor` exit 0 — IO paperwork/build-stamp commits on top
are the LAW, per spec §0; the no-git law binds children, not IO); `node --check`
exit 0 for all four touched files and for all three probes; probe A prints
`SECTION config` with no exception; `git status --porcelain` shows no modified
tracked file outside the §6 allowlist.

Record for V16: `git diff --name-status 6b173af`, `git diff --stat 6b173af`,
`git diff --numstat 6b173af`, and the created-vs-modified split (`??` = created,
`M` = modified).

### V1 [BLOCKING] BASELINE BYTE-PINS — `game.js` is not this round's file

```bash
cd /tmp/wh-worldfeat
sed -n '110p' prototype/js/game.js | sha256sum
git diff --stat 6b173af -- prototype/js/game.js
node /tmp/p16/p1-6-pins-probe.js | sed -n '1,6p'
```

PASS requires: `game.js:110` digest `ecd6896f…` (sed form) **and** text exactly
`    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false });`;
`game.js` `updateCamera` call site digest `40ce1249…`; and
`git diff 6b173af -- prototype/js/game.js` **EMPTY**.

**Authoring ruling P1-6-V-R2** (see §6): the dissolve needs no `game.js` site —
the driver rides the `fdTick` slot inside `player.js`, the region handle is
resolved live off `window.WH_GAME` (player.js:205-206), and a boot-global
texture has an in-file precedent at region-manager.js:943-945 (created inside the
region build path, no `game.js` involvement; load order `index.html:65 <
index.html:87`). Any `game.js` hunk = FAIL with this ruling quoted.

### V2 [BLOCKING] UPDATE ORDER CHAIN — pull → floorY → driver slot → lerp

```bash
node /tmp/p16/p1-6-pins-probe.js | sed -n '/SECTION update-order-chain/,/chain ordered/p'
```

PASS requires, all seven marker digests equal to §1.2 **and** `chain ordered =
true`. Evidence: paste the seven lines.

Additional (same check): the **seam window** — the text strictly between the
floorY-clamp line and the lerp2 line must contain **the byte-exact
`fdTick(target, want, dt);` line plus at most ONE additional statement** (the
P1-6 driver invocation, if the implementation does not extend `fdTick`). Comment
and blank lines are not statements. Any other statement in that window (a second
scan, a lerp tweak, a `want` mutation) = FAIL. Print the window:

```bash
awk '/if \(want\.y < floorY\) want\.y = floorY;/{f=1} f{print NR": "$0} /var lerp2 = 1 - Math\.exp/{if(f)exit}' prototype/js/player.js
```

### V3 [BLOCKING] SEAM PIN — the driver is wired into the P1-5 slot, and it is alive

The parked P1-4b kill switch (`world.occluderFade.enabled: false`) makes a naive
hook a **silent no-op**. This check is the round's biggest silent-failure trap.

```bash
cd /tmp/wh-worldfeat
grep -n "occluderDissolve" prototype/js/player.js
grep -n "occluderFade\|FD\.enabled" prototype/js/player.js
node /tmp/p16/p1-6-markers-probe.js | grep -E "SEAM driver call|P1-4b kill switch"
```

PASS requires ALL of:

1. the seam line `    fdTick(target, want, dt);` still present, digest `77edffb9…`;
2. the P1-6 driver's **enabled gate reads `player.occluderDissolve.enabled`**
   (grep hit on `occluderDissolve` inside the driver's guard), and the driver
   invocation is **not** downstream of the P1-4b early-out: if the P1-6 driver is
   called from **inside** `fdTick`, its invocation line number must be **less
   than** the line number of `    if (!FD.enabled) { fdDrop(); return; }   // A8
   rollback: instant restore` (that line returns, so anything after it never
   runs while `occluderFade.enabled` is false). Quote both line numbers.
   A sibling call in the seam window satisfies this clause by construction;
3. **exactly one** P1-6 driver entry point exists in the seam window (no second
   hook elsewhere in `updateCamera`; `grep -n "occluderDissolve" player.js`
   shows no read outside the driver functions and the seam);
4. the driver's **no-work early-out** exists: `enabled === false` → immediate
   return **and** "no blocker this frame AND every registered row already CLEAR"
   → immediate return (spec A3). Quote both guard lines.

**Authoring ruling P1-6-V-R4** (§6) covers clause 2: a driver gated on
`world.occluderFade.enabled` or on `FD.enabled` is a dead round and must FAIL,
not be "fixed by flipping the parked flag" (that flag is byte-pinned false, V7).

### V4 [BLOCKING] A5 — the P1-5 pull contract is untouched

```bash
cd /tmp/wh-worldfeat
node /tmp/p16/p1-6-markers-probe.js | sed -n '/SECTION markers/,/SECTION style-census/p' | grep -E "pull |first-blocked|verify last-clear|want rewrite|record |fdPullBlock|floorY|P1-5 floor"
git diff -U3 6b173af -- prototype/js/player.js | sed -n '/CP.enabled/,/want.y < floorY/p'
```

PASS requires: the eleven §1.3 marker digests unchanged (guard, row source,
`fdPullBlock` call, first-blocked break, applied branch, verify retreat, P1-5
floor, `want.set`, record create/bind/tail) **except** that the pull span may
carry **at most two** whitelisted hunks:

- (a) the **blocker-identity capture** at the first-blocked-sample break
  (spec §1: the pull "records the blocking row's identity"), and
- (b) the **additive record field write** (V5).

Every other hunk inside `if (CP.enabled && …` … `if (want.y < floorY) want.y =
floorY;` = FAIL. Quote every hunk. If the break line itself changes shape, the
digest of `if (CP_D <= CP_LIM * CP_LIM) { CP_I = CP_K - 1; break; }` will differ:
that is acceptable **only** when the quoted diff shows the identity capture and
nothing else (the sample index `CP_I` and the `break` must both survive verbatim).

### V5 [BLOCKING] BLOCKER-IDENTITY RECORD — the driver consumes, it does not re-scan

Baseline fact (probe B, `SECTION pull-record`): the record is created lazily with
**8 fields** and carries **no row identity** — `enabled, activeId, t, tClear,
dist, effDist, y, sampleCount`. The identity channel is therefore an *addition*
this round must make; it is not pre-existing code the valspec can assume.

```bash
cd /tmp/wh-worldfeat
node /tmp/p16/p1-6-pins-probe.js | sed -n '/SECTION pull-record/,/^$/p'
grep -n "lastCameraPull" prototype/js/player.js
grep -nE "block(Idx|Index|Name|er|Row|Circle)" prototype/js/player.js
```

PASS requires ALL of:

1. all 8 baseline field names still present on the record (additive only — a
   rename or removal breaks the P1-4a telemetry contract);
2. at least one **new** field whose name matches `/block/i` exists on the record,
   assigned from the pull's own scan (the capture must sit inside the
   `if (CP_I >= 0) {` … branch or be written by the break path it feeds) — quote
   the assignment;
3. the P1-6 driver **reads** that field (or the module-scope scratch it rides)
   and the driver contains **no** `propColliders(` call and **no** loop over
   `.circles` (V6 has the mechanical form).

If Devbot chooses a module-scope scratch channel instead of a record field,
clause 2 is satisfied by the equivalent evidence: a zero-alloc scratch var
written at the break and read by the driver. State which channel was used.

### V6 [BLOCKING] ZERO-ALLOC DRIVER BRANCH (the CP_/FD_ scratch pattern)

```bash
cd /tmp/wh-worldfeat
# the driver's own spans: every top-level function whose body carries the round marker
node -e '
var fs=require("fs");var S=fs.readFileSync("prototype/js/player.js","utf8");
var re=/^  function ([A-Za-z0-9_]+)\([^\n]*\) \{/gm,m,starts=[];
while((m=re.exec(S))) starts.push({name:m[1],i:m.index});
starts.push({name:"<eof>",i:S.length});
var bad=["new ","{}","[]",".clone(",".map(",".filter(",".slice(","Object.keys(","Array.isArray(","String(",".push(",".concat(",".join("];
for(var k=0;k<starts.length-1;k++){
  var body=S.slice(starts[k].i,starts[k+1].i);
  if(!/P1-6/.test(body)&&!/^d(is|s|sl)[A-Z_]/.test(starts[k].name)) continue;
  var hits=bad.map(function(t){var c=(body.split(t).length-1);return c?t+"="+c:null}).filter(Boolean);
  console.log((hits.length?"ALLOC":"CLEAN")+" "+starts[k].name+(hits.length?"  "+hits.join(" "):""));
}'
grep -n "WH_P1_6_OCCLUDERDISSOLVE_V1\|P1-6" prototype/js/player.js prototype/js/region-manager.js | head
```

PASS requires:

1. every P1-6-marked driver function in `player.js` prints `CLEAN` (no `new`,
   no `{}` / `[]` literal, no `.clone(` / `.map(` / `.filter(` / `.slice(` /
   `.push(` / `Object.keys(` / `Array.isArray(` / `String(` in its body);
2. the round carries the greppable marker **`WH_P1_6_OCCLUDERDISSOLVE_V1`**
   (mirrors the P1-4b `WH_P1_4B_OCCLUDERFADE_V1` convention) — exactly once, in
   `player.js`'s driver block, so this check has a stable target;
3. the **only** permitted allocation is a cited lazy-init guard (e.g. `if
   (!DS_TEX) { … }` for the boot-global texture). The report names the guard
   line(s); the census may then show that function as `ALLOC` with the line
   quoted. An allocation without a named guard = FAIL;
4. no new `console.log` inside the driver (steady-state budget).

### V7 [BLOCKING] A1 — CONFIG `player.occluderDissolve` parses, is nested right, and the frozen keys are untouched

```bash
node /tmp/p16/p1-6-config-probe.js | sed -n '/SECTION config/,/SECTION census/p'
cd /tmp/wh-worldfeat && grep -n "occluderDissolve" -A 8 prototype/js/CONFIG.js
```

PASS requires (values, not spelling — compare against the probe's JSON):

1. `player.occluderDissolve` **exists** with **exactly these 9 keys**:
   `enabled:true`, `look:'dither'`, `dissolveAlpha:0.35`, `riseSec:0.25`,
   `fallSec:0.25`, `ditherSize:64`, `ditherCell:4`, `ditherPhaseStep:0.61`,
   `alphaTestFloor:0.02` (spec A1's proposed set — these are the shipped values).
   Any extra key = FAIL unless it is listed in the report's tuning table **and**
   read by code; any missing key = FAIL (A1 is a closed block); a **value**
   differing from the set above is a declared tuning delta (report it in §5's
   deviations; a silent mismatch = FAIL). `look` must be one of
   `'dither' | 'alpha' | 'hide'` and ship as `'dither'` (A4b);
2. it is nested at **`WH_CONFIG.player.*`** (probe A reads `CFG.player` — a
   `world.occluderDissolve` placement prints `ABSENT` and fails here), and its
   **source** sits inside the `player: { … }` block within ±40 lines of
   `cameraPull: {` (CONFIG.js:3095) — quote both line numbers;
3. `player.cameraPull` **exactly**
   `{"enabled":true,"camRadiusM":0.45,"skinM":0.3,"samples":6,"trunkTopFrac":0.45,"minFloor":0}`
   and its two source lines' digests unchanged (§1.6);
4. `world.occluderFade` **exactly**
   `{"enabled":false,"dissolveM":1.2,"hashMin":0.02,"pullFadeSlack":0.25,"decayPerSec":2}`
   — in particular `enabled` stays **false** (flipping it true re-arms the
   2026-11-28 patcher incident; spec §0 keeps that path dead).

### V8 [BLOCKING] A4/A4b — three looks ship, one key selects, dither is default

```bash
cd /tmp/wh-worldfeat
grep -nE "'dither'|\"dither\"|'alpha'|\"alpha\"|'hide'|\"hide\"" prototype/js/player.js prototype/js/region-manager.js
grep -n "dissolveAlpha\|riseSec\|fallSec\|ditherPhaseStep\|alphaTestFloor\|ditherCell\|ditherSize" prototype/js/player.js prototype/js/region-manager.js
```

PASS requires: all three look tokens are handled in code (`dither` = the
alphaMap stipple path; `alpha` = the same machine **without** alphaMap; `hide` =
opacity target **0**), and **no code change is needed to switch looks** — the
look is read from CONFIG at the decision point, never hardcoded in a branch that
would require an edit to swap. Quote the `look` branch. A `look` value that falls
through to "everything dissolves the same way" is FAIL (A4b's whole point is a
one-key comparison).

### V9 [BLOCKING] A3/A6/A7 — the stock-flag state machine

```bash
cd /tmp/wh-worldfeat
grep -nE "\.transparent\s*=|\.depthWrite\s*=|\.alphaMap\s*=|\.alphaTest\s*=|\.opacity\s*=" prototype/js/player.js prototype/js/region-manager.js
grep -nE "CLEAR|DISSOLV|state\s*===|prevState|boundary" prototype/js/player.js | head -30
git diff 6b173af -- prototype/js/region-manager.js | grep -nE "^\+.*(transparent|depthWrite|alphaMap|alphaTest|opacity)" 
```

PASS requires ALL of:

1. **exactly one** `transparent` flip site pair (one `= true` on entering
   DISSOLVING, one `= false` on returning to CLEAR) — the flags are flipped at a
   **state boundary**, never per frame (spec A3). If the diff shows
   `transparent` written inside a per-frame ramp, FAIL;
2. `depthWrite = false` on enter, `depthWrite = true` on restore; `alphaMap =
   <the shared dither texture>` on enter, `alphaMap = null` on restore;
   `alphaTest` set from `CONFIG.player.occluderDissolve.alphaTestFloor` on enter
   and restored to the row's pre-round value on restore;
3. **opacity is the only per-frame write**, and it moves toward
   `target = 1.0 (CLEAR) | dissolveAlpha (DISSOLVING)` over `riseSec`/`fallSec`
   with `dt` — quote the line; the ramp must clamp at both ends;
4. the **enabled early-out** (V3 clause 4) and the **dispose restore path**
   (spec A7): on region disposal every registered row is set CLEAR and its stock
   flags are restored (`transparent false`, `depthWrite true`, `alphaMap null`)
   **before** the group dispose — quote the restore block and show it is inside
   `RegionManager.prototype.disposeRegion`'s mirror region
   (anchors `region-manager.js:2659` `WH_BARROWGLOW … onRegionDisposed` /
   `:2643` `WH_HAZARDS … onRegionBuilt` mark the mirror band);
5. the CLEAR state leaves the material **byte-legacy**: `transparent` false,
   `depthWrite` true, no `alphaMap` → an untouched row renders exactly as today
   (spec A3/A6 "exact-legacy frame"). The report asserts this explicitly.

### V10 [BLOCKING] GENERATED-TEXTURE LAW (spec §0 + A4)

```bash
cd /tmp/wh-worldfeat
git diff 6b173af -- prototype/js | grep -cE "^\+.*new THREE\.CanvasTexture"
git diff 6b173af -- prototype/js | grep -nE "^\+.*(CanvasTexture|NearestFilter|magFilter|minFilter|generateMipmaps|anisotropy|needsUpdate|wrapS|repeat)"
grep -n "CanvasTexture" prototype/js/player.js prototype/js/region-manager.js
```

PASS requires ALL of:

1. the round adds **exactly one** `new THREE.CanvasTexture` in the whole round
   diff (delta `+1`, in one file) — the dither pattern; no other new texture;
2. it is **one shared instance** for all faded rows: declared at IIFE **module
   scope** (2-space indent, `var`) and created once under a null guard — **never
   inside the per-row/prop loop** and never per region (`grep` shows no
   `CanvasTexture` between the `for (` loop bounds of the prop build). Quote the
   declaration + the guard;
3. **NEAREST upscale**: `magFilter = THREE.NearestFilter` and
   `minFilter = THREE.NearestFilter` (or `NearestMipmapNearestFilter` if mipmaps
   are explicitly enabled; mixing with a linear filter = FAIL);
   `generateMipmaps` must be stated (either `false`, or consistent with the
   mipmap min filter);
4. **lifecycle documented**: a comment within 3 lines of the creation site states
   the texture is boot-global / shared, and the region dispose path must **not**
   dispose it per region (a per-region `dispose()` on the shared texture = FAIL:
   the second region would sample a freed texture). Quote both;
5. `ditherSize` / `ditherCell` come from CONFIG (V8), not from literals in the
   canvas code.

### V11 [BLOCKING] A2 — the registration set (derived, §3.1)

```bash
cd /tmp/wh-worldfeat
grep -n "propColliders" prototype/js/region-manager.js prototype/js/player.js
grep -nE "seedPhase|ditherPhaseStep" prototype/js/region-manager.js prototype/js/player.js
grep -nE "frow\.veg|\.veg\b" prototype/js/region-manager.js
git diff 6b173af -- prototype/js/region-manager.js | sed -n '/register/,+6p'
node /tmp/p16/p1-6-config-probe.js | sed -n '/SECTION census/,/SECTION classifier/p'
```

PASS requires ALL of:

1. **single source** — the registration iterates the colliders table
   (`propColliders(regionId).circles`). Quote the loop head. Any other row
   enumeration = FAIL;
2. **no veg gate** — no new registration site sits inside an `if (… .veg …)`
   condition (§3.1 R-LAW 2: a veg gate loses 2361 of 2598 prop rows and zeroes 9
   of 12 regions);
3. **records** carry `{ mesh/obj, material, seedPhase }` with
   `seedPhase = <row ordinal or index> × CONFIG.player.occluderDissolve.ditherPhaseStep`
   (spec A2) — quote the record construction. A literal phase constant instead of
   the CONFIG read = FAIL;
4. **dispose mirror** — the registration has a lifecycle mirror in
   `disposeRegion` (unregister + flag restore, V9 clause 4);
5. **census reconciliation** — the report states, per active region, how many
   `circles` rows exist and how many registered, and explains each unregistered
   family by §3.1 R-LAW 4 (shared material). The valspec asserts **no absolute
   count** (family 3 of §3.1 is runtime-meta dependent); the binding numbers are
   the derived props-level census in §3.1 and the zero-veg regions.

### V12 [BLOCKING] A2/§0 — REGISTRATION NEGATIVE: enemy / ground / dome never register

```bash
cd /tmp/wh-worldfeat
grep -nE "register" prototype/js/enemy.js prototype/js/npc.js prototype/js/wh-ground.js prototype/js/game.js | head
git diff --name-status 6b173af | grep -E "enemy\.js|npc\.js|wh-ground\.js|assets\.js" || echo NO-ENEMY-GROUND-TOUCH
# the row source's construction sites (the only producers of the pull loop's array)
grep -n "out.circles.push" prototype/js/region-manager.js
grep -n "this.enemies\[regionId\]" prototype/js/region-manager.js | head -3
grep -n "var dome = new THREE.Mesh" prototype/js/game.js
grep -n "map: makeGroundTexture(regionId)" prototype/js/region-manager.js
```

PASS requires ALL of:

1. `enemy.js`, `npc.js`, `wh-ground.js`, `assets.js` are **unmodified** (the
   stealth law: an x-ray outline through walls reads through geometry, so enemy
   rows never fade — spec §0). Quote `git diff --name-status`;
2. every `out.circles.push` site in region-manager.js is one of the three
   families of §3.1 (props / scatter / wall plan) — quote all sites; there is no
   fourth producer;
3. negative evidence that the three named families are outside the row source:
   enemies live in `this.enemies[regionId] = []` (region-manager.js:2601) /
   `.push(enemy)` (`:2623`), the ground is a mesh built with
   `map: makeGroundTexture(regionId)` (`:2362`), the dome is
   `var dome = new THREE.Mesh(…, domeMat)` in `game.js:1782` with `renderOrder
   = -10` — none of them is a collider row, so none can be registered. Quote the
   four anchors;
4. no P1-6 register call takes an enemy/ground/dome argument (grep the diff:
   no line matching `register` also matching `/enemy|ground|dome/i`).

### V13 [BLOCKING] NEGATIVE — the parked P1-4b lane is byte-stable dead code

```bash
node /tmp/p16/p1-6-pins-probe.js | sed -n '/SECTION rm-dead-blocks/,/SECTION census/p'
cd /tmp/wh-worldfeat && git diff 6b173af -- prototype/js/region-manager.js
```

PASS requires: all 14 digests of §1.4 equal (`whFadeSeed`, the fade header+vars
block, the 8 patcher/registry functions, `whBuildSingle`, the exports block,
`vegClass`, `TRUNK_ASSETS`), and the quoted `region-manager.js` diff contains no
hunk touching the `// ---------------- P1-4b OCCLUDER FADE` … block, the patcher
functions, or `whBuildSingle`. The round may **use** the parked registry's
shape; it may not edit, delete, or re-wire it (spec §0).

### V14 [BLOCKING] NEGATIVE — zero new `onBeforeCompile`, zero new `ShaderMaterial`

```bash
cd /tmp/wh-worldfeat
for f in player.js region-manager.js game.js CONFIG.js; do printf "%s onBeforeCompile=%s ShaderMaterial=%s\n" $f "$(grep -c onBeforeCompile prototype/js/$f)" "$(grep -c ShaderMaterial prototype/js/$f)"; done
grep -c onBeforeCompile prototype/index.html
git diff 6b173af -- prototype/js | grep -cE "^\+.*(onBeforeCompile|ShaderMaterial|shaderMaterial)"
```

PASS requires: `onBeforeCompile` = 0 / **4** / 0 / 0 and index.html 0 (the 4 are
the parked block, §1.4/§3.3); `ShaderMaterial` = 0 / 0 / **3** / 0; and the round
diff adds **zero** lines containing either token. A 5th `onBeforeCompile` or a
4th `ShaderMaterial` = FAIL (the banned P1-4b shader-string class).

### V15 [BLOCKING] INSTRUMENTS AND HOUSE STYLE on the diff

```bash
cd /tmp/wh-worldfeat
node --check prototype/js/player.js && node --check prototype/js/region-manager.js && node --check prototype/js/CONFIG.js && echo SYNTAX-OK
node /tmp/p16/p1-6-markers-probe.js | sed -n '/SECTION style-census/,/SECTION index/p'
git diff 6b173af -- prototype/js | grep -E "^\+" | grep -cE "(^|[^A-Za-z0-9_.$])(const|let)\s|=>|\bclass\s|^\+\s*import\s"
```

PASS requires: `node --check` exit 0 on every touched `.js` (this is the *only*
code-correctness instrument — no game, no harness, spec §0); the style census
never exceeds the §1.7 ceilings; and the last command prints `0` (no new
`const`/`let`/arrow/`class`/`import` in `prototype/js`). The probe markers for
V2/V3/V4 must be re-printed in the report so the verdict is auditable.

### V16 [BLOCKING] SCOPE FENCE (spec §6)

```bash
cd /tmp/wh-worldfeat
git diff --name-status 6b173af
git status --porcelain
git diff --numstat 6b173af -- prototype/js
git diff --name-only 6b173af | grep -E "\.(glb|gltf|png|jpg|jpeg|ktx2)$" || echo NO-NEW-ASSETS
```

PASS requires the diff vs `6b173af` to contain **only**:

```
M prototype/js/player.js            (driver hook: the seam slot)
M prototype/js/region-manager.js    (registration + state machine + dispose mirror)
M prototype/js/CONFIG.js            (the occluderDissolve block + the silhouette flip)
?? scratch/p1_6/…                   (probes / report, if used — Devbot's or the child's)
?? io/specs/p1-6-occluder-dissolve-valspec.md   (this file — Testerbot)
(IO-only, not a fence breach if present: M prototype/builds/v8-playable.html)
```

`prototype/js/game.js` and `prototype/index.html` **must not appear** (rulings
P1-6-V-R1/R2, §6: nothing in this round needs them — all five allowlisted files
are already loaded at index.html:45/48/63/65/87, and an added `<script>` would be
a duplicate tag). No new `.glb`/image/ktx asset, no new js file, no
`package.json`, no harness, no vendored library, no `vendor/` change.

### V17 [BLOCKING] ORDER B — the silhouette block is byte-stable; only the key flips

```bash
cd /tmp/wh-worldfeat
node /tmp/p16/p1-6-pins-probe.js | sed -n '/SECTION silhouette-block/,/SECTION p1-4b-driver/p'
node /tmp/p16/p1-6-config-probe.js | grep "silhouette"
grep -nE "^\s*silhouette: \{ enabled: false, hex: 0x262b20 \},?$" prototype/js/CONFIG.js
git diff 6b173af -- prototype/js/player.js | grep -nE "^[-+].*(silhouette|GreaterDepth|renderOrder)" || echo NO-SILHOUETTE-CODE-DELTA
```

PASS requires ALL of:

1. `CFG.player.silhouette` parses as `{"enabled":false,"hex":2501408}` — the flip
   is done, the colour is untouched;
2. the three silhouette spans' digests unchanged (§1.5) and the two in-code
   silhouette gate lines byte-exact (`player.js:421`, `player.js:446`);
3. no silhouette-related code hunk in `player.js` at all (spec §3: "Nothing else
   changes in the silhouette block or setBody code");
4. the ghost stays a live code path when the key is true (spec §1/A6): the code
   was not deleted, only the CONFIG key flipped — prove it by the digests in (2).

### V18 [BLOCKING] NEGATIVE — the parked fade's kill switch and driver survive

```bash
cd /tmp/wh-worldfeat
node /tmp/p16/p1-6-markers-probe.js | grep -E "P1-4b kill switch|fdPullBlock call"
node /tmp/p16/p1-6-pins-probe.js | sed -n '/SECTION p1-4b-driver/,/SECTION pull-record/p'
```

PASS requires: the `if (!FD.enabled) { fdDrop(); return; }` line digest unchanged
(`1a35543c7c377c4beb173d7bff0f87937ba4b8ea8c485ecf95f2ed7aacb65974`); the
`fdPullBlock` call line digest unchanged
(`ce56319c97e7a47c156d254a11f3b48238bd61254a181a1ac48fa149aa469220`); and the
function digests `fdRowHit` `6518b29b…`, `fdClaim` `7b566819…`, `fdApply`
`75a5bad5…`, `fdDrop` `a82aa201…`, `fdPullBlock` `52c5a36c…` unchanged (§1.5b,
full digests there). `fdTick` **may** change — it is the seam slot — but only
additively (V3 clause 2 keeps the kill-switch line and its position rule). A
P1-4b behaviour change hidden in this round = FAIL.

### V19 [SKIP — pre-consented by spec §0 and §4] Runtime / playtest acceptance

Nicko's playtest is the bar: a trunk between camera and player breaks into square
pixel stipple and fades so the REAL player reads through it; walking clear
rebuilds it in chunks; open world = zero visual delta; the camera still never
slams; the ghost is off by default and does not fight the dissolve when flipped
on; other regions (walls, boulders) stipple the same and leave no residue; FPS
unchanged in the open. Under the no-launch / no-harness law this is **SKIP** for
the verdict child; it is covered code-level by V4 (pull intact), V7/V8/V10 (the
look surface + texture), V9 (state machine and legacy clear), V11/V12
(registration breadth + stealth negative), V18 (no parked-lane regression) and
reported to IO as "awaiting Nicko".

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

- PASS: quote the command and the decisive output (`chain ordered = true`,
  `all 14 digests equal`, `diff empty`, `occluderDissolve={"enabled":true,…}`,
  `onBeforeCompile 0/4/0/0`, `ALLOC-guard cited at line N`).
- FAIL: QUOTE the offending line(s) from the file or the diff, plus the probe
  line. Never fail on a line number alone.
- SKIP: expected **only** for V19; quote the no-harness reason (spec §0).
- A "Deviations / unexpected" section after the per-check lines (always, even on
  PASS): extra diff hunks, a `cameraPull` value touched, a `look` value hardcoded,
  a registration count that cannot be explained by §3.1 R-LAW 4, a second
  `CanvasTexture`, an `alphaTest`/`alphaMap` write inside the per-frame ramp, any
  new `console.log`, and anything tuned.
- A check that fails twice: STOP, hand the exact error to IO; do not iterate a
  third time without IO.

End with the four contract calls:

(a) ORDER A status table — A1 (V7), A2 (V11/V12), A3 (V3/V5/V6/V9), A4/A4b
    (V8/V10), A5 (V4), A6 (V3/V9), A7 (V9/V11).
(b) ORDER B status — the CONFIG flip only (V17).
(c) Tuning caveat: **all nine `occluderDissolve` values are Nicko-tunable**
    (spec A1: "All values PROPOSED"). At verdict time they must match §V7's
    shipped set unless the report declares the deviation as a tuning delta; the
    law is that they live in CONFIG (V7) and are read from CONFIG in code
    (V8/V10/V11). `cameraPull`, the silhouette `hex`, `world.occluderFade` and
    every camera constant are **out of scope** — a change to any of them is
    V7/V16 FAIL, not tuning. `silhouette.enabled` is the round's single
    sanctioned CONFIG edit (ORDER B).
(d) Publish readiness for IO's rebuild (`prototype/builds/v8-playable.html` is
    IO's job; V16 expects Devbot to leave `game.js`/`index.html` alone) +
    acceptance A/B/C/D/E → Nicko playtest = V19 SKIP.

## 6. AUTHORING RULINGS (spec-vs-tree resolutions; binding on the verdict child)

- **P1-6-V-R1 (`index.html`).** Spec §0 allows "one script tag adjacent to
  barrow-glow". All five allowlisted files are already loaded (index.html:45,
  48, 63, 65, 87) and the fence creates no new js file, so an added `<script src>`
  could only be a duplicate tag: **`index.html` diff must be EMPTY**. If Devbot
  believes a new module file is required, that is an IO fence amendment BEFORE
  the verdict child runs — the child FAILS an `index.html` hunk and cites this
  ruling.
- **P1-6-V-R2 (`game.js`).** Spec §0 allows "init + tick mirrors ONLY" and pins
  `game.js:110` + the update-order chain. Nothing in the P1-6 mechanics needs a
  `game.js` site (driver = the `fdTick` slot in player.js:2656; region handle =
  live off `window.WH_GAME`, player.js:205-206; boot-global texture precedent =
  region-manager.js:943-945), so **`game.js` diff must be EMPTY**; the pins are
  the digests of §1.1. Same amendment rule as R1.
- **P1-6-V-R3 (CONFIG nesting).** The block is `WH_CONFIG.player.occluderDissolve`
  (spec A1 names `player.occluderDissolve`), placed in the `player:` block near
  `cameraPull` (CONFIG.js:3095-3097). `WH_CONFIG.world.*` placement = FAIL
  (probe A prints `ABSENT` under `CFG.player`).
- **P1-6-V-R4 (the alive gate).** `world.occluderFade.enabled` ships **false**
  (§1.4) and `fdTick` returns at its first statement. A P1-6 driver wired
  downstream of that early-out, or gated on `FD.enabled` /
  `world.occluderFade.enabled`, is a **silently dead round** and must FAIL V3 —
  not be rescued by flipping the parked flag (V7 clause 4 forbids that).
- **P1-6-V-R5 (spec §1 discrepancy — the "blocker identity record").** Spec §1
  says the pull "records the blocking row's identity into the telemetry record
  (CP_REC)". The baseline record does **not** carry a row identity: it is created
  with 8 fields (`enabled, activeId, t, tClear, dist, effDist, y, sampleCount`,
  player.js:2636-2648) and only the first-blocked *sample* index `CP_I` is
  written. The identity channel is therefore an **addition** this round makes,
  not existing code the valspec may assume. V5 accepts either the record-field
  channel (spec-named) or a zero-alloc module-scope scratch, provided the capture
  sits in the pull's own scan and the driver reads it (no second traversal).
- **P1-6-V-R6 (baseline pin base).** The freeze is `6b173af`. The build-stamp
  commit `78a943d` that landed on top during authoring touches only
  `prototype/builds/v8-playable.html` (`git diff --name-only 6b173af..78a943d`),
  so it changes no pin: `6b173af` remains the diff base and the ancestor check in
  V0 accepts further IO stamps on `prototype/builds/*` only.

## 8. AMENDMENT P1-6-A7 authorized check (12-25, IO ruling at pin site): the driver's WH_GAME handle shape

LIVE-killer class check (P1-6-A7 in the impl spec log): the dsTick rm handle
must resolve the ACTUAL game-object shape. Static instrument, added to the
V3 family; verdict run 2 re-runs it with the suite.

```bash
cd /tmp/wh-worldfeat
grep -n "window.WH_GAME.game" prototype/js/player.js                 # EXACTLY the parked pair 205-206, NOTHING else
grep -c "window.WH_GAME && window.WH_GAME.regionManager" prototype/js/player.js    # >= 2 (dsTick 250 + pull guard)
grep -n "CP_RGM = window.WH_GAME.regionManager;" prototype/js/player.js             # 1 (the assignment, hunk 2)
grep -n "window.WH_GAME ? window.WH_GAME.player : null" prototype/js/enemy.js        # 1 (the codebase's established consumer pattern - the precedent)
grep -n "window.WH_GAME = game;" prototype/js/game.js                                # 1 (assignment site, byte-stable)
grep -n "regionManager: null," prototype/js/game.js                                  # 1 (the property the game object actually carries)
```

PASS (P1-6-A8 scope): the double-nesting string survives ONLY inside the
byte-stable parked FD block at 205-206 (ruled permanently dead, exception
list explicit in the grep output); the LIVE path (dsTick hunk 248-255 AND
the pull guard hunk 2556-2560) carries the direct resolve; the precedent +
assignment + property rows hold. Any live-path hit = FAIL.

---

VERDICT: PENDING
(authoring complete — the POST-BUILD verdict child flips this line to
`VERDICT: PASS` or `VERDICT: FAIL`.)
