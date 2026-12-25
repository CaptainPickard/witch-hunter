// Witch Hunter prototype v1 - THE CORE SYSTEM: instance-region lifecycle.
// Single active region, pre-warm + hysteresis, per-region state persistence,
// boundary blocked except the chokepoint. Transition logic helpers are
// THREE-free so the validation harness can exercise them with mocks.

(function () {
  'use strict';

  var CFG = window.WH_CONFIG;
  var DEFS = window.WH_REGION_DEFS;

  // ---- THREE-free transition core (RegionManagerLogic) -----------------------
  // Pure state machine over ids/numbers. No THREE, no document. The live
  // RegionManager delegates to this so behavior is testable DOM-free.

  function RegionManagerLogic(initialRegionId) {
    this.activeId = initialRegionId;
    this.prewarmedId = null;
    this.buildCounts = {};            // regionId -> times built
    this.buildCounts[initialRegionId] = 1;
    this.regionStates = {};           // regionId -> { enemies: {idx: 'dead'|...} }
    this.boundary = CFG.boundary;
    this.chokepoint = CFG.chokepoint;
    this.preWarmDistance = CFG.preWarm.distance;
    this.hysteresisDistance = CFG.preWarm.hysteresis;
  }

  RegionManagerLogic.prototype.activeRegionIds = function () {
    return [this.activeId];
  };

  RegionManagerLogic.prototype.stateFor = function (regionId) {
    if (!this.regionStates[regionId]) {
      this.regionStates[regionId] = { enemies: {}, crossed: 0 };
    }
    return this.regionStates[regionId];
  };

  // Returns null, 'prewarm' (neighbor built hidden), 'dispose' (pre-warm
  // thrown away), or 'cross' (region swap; newActiveId set).
  // CC-C2: walks EVERY connection of the active region (B has two: the A/B
  // chokepoint plane and the B/C door). A region with one connection (A,
  // C) runs exactly the single-connection logic of before.
  RegionManagerLogic.prototype.tickTransition = function (x, z) {
    var result = { action: null, newActiveId: null, mappedPos: null };
    // CC-C8: only planes that exist in the active region (the C<->D line is
    // the den mouth: a plane while D is active, nothing while C is)
    var self = this;
    var conns = DEFS.connectionsOf(this.activeId).filter(function (c) { return DEFS.planeIn(c, self.activeId); });
    if (!conns.length) return result;

    // crossing: player crossed the plane inside the chokepoint corridor (or
    // a door's window; a locked door never crosses - game.js gate predicate).
    // Direction-agnostic: fires when the player's plane side differs from the
    // ACTIVE region's home side (walking into the neighbor's half), so both
    // A->B and B->A crossings trigger. (The old code compared against the
    // fixed conn.fromSide, which made B->A returns impossible.)
    for (var i = 0; i < conns.length; i++) {
      var conn = conns[i];
      var neighborId = DEFS.otherEnd(conn, this.activeId);
      var open = conn.door ?
        DEFS.insideDoorWindow(conn, x) && !this.doorLocked(conn, neighborId) :
        DEFS.insideChokepoint(conn, x);
      var sideNow = DEFS.sideOfPlane(conn, z);
      var activeSide = DEFS.sideIn(conn, this.activeId);
      if (open && sideNow !== activeSide) {
        // map position across, preserving approach direction: place the player
        // just past the plane ON THE NEIGHBOR'S HOME SIDE (not merely the
        // opposite of their current side, which can re-trigger a cross back).
        var mapped = DEFS.mapPositionAcross(conn, x, z, 2,
          DEFS.sideIn(conn, neighborId));
        // CC-C8: a door with land rows puts the player on the destination's row
        if (conn.door && conn.door.land && conn.door.land[neighborId]) mapped = landRow(conn, neighborId);
        result.action = 'cross';
        result.newActiveId = neighborId;
        result.mappedPos = mapped;
        result.conn = conn;
        this.stateFor(this.activeId).crossed++;
        this.stateFor(neighborId).crossed++;
        this.activeId = neighborId;
        this.prewarmedId = null;         // consumed by the swap
        this.buildCounts[neighborId] = (this.buildCounts[neighborId] || 0) + 1;
        return result;
      }
    }

    // pre-warm: close to the NEAREST connection's plane, approach direction
    // faces that neighbor. One pre-warm slot: a held pre-warm is only
    // replaced after the hysteresis below disposes it (no rebuild thrash
    // between B's two planes; with one connection this is the old
    // prewarmedId !== neighborId test).
    var near = conns[0];
    for (var j = 1; j < conns.length; j++) {
      if (DEFS.distanceToBoundary(conns[j], z) < DEFS.distanceToBoundary(near, z)) near = conns[j];
    }
    var dist = DEFS.distanceToBoundary(near, z);
    var nearId = DEFS.otherEnd(near, this.activeId);
    if (dist <= this.preWarmDistance && this.prewarmedId === null) {
      this.prewarmedId = nearId;
      this.buildCounts[nearId] = (this.buildCounts[nearId] || 0) + 1;
      result.action = 'prewarm';
      return result;
    }

    // hysteresis: player turned back beyond pre-warm band of the pre-warmed
    // neighbor's own plane -> dispose pre-warm
    if (this.prewarmedId !== null) {
      var pc = DEFS.connectionBetween(this.activeId, this.prewarmedId);
      if (!pc || DEFS.distanceToBoundary(pc, z) > this.preWarmDistance + this.hysteresisDistance) {
        this.prewarmedId = null;
        result.action = 'dispose';
        return result;
      }
    }

    return result;
  };

  // CC-C8: a door's landing row for a crossing INTO regionId (+ facing)
  function landRow(conn, regionId) {
    var L = conn.door.land[regionId];
    return { x: L.x, z: L.z, faceX: L.faceX, faceZ: L.faceZ };
  }

  // CC-C8 E-to-enter: the interact door (conn.door.interact) whose C-side
  // hook is within its radius of pos, or null. Never while the far side is
  // the active region (the den exits by walking the mouth plane).
  RegionManagerLogic.prototype.portalNear = function (pos) {
    var conns = DEFS.connectionsOf(this.activeId);
    for (var i = 0; i < conns.length; i++) {
      var I = conns[i].door ? conns[i].door.interact : null;
      if (!I || I.from !== this.activeId) continue;
      var dx = pos.x - I.x, dz = pos.z - I.z;
      if (dx * dx + dz * dz <= I.radius * I.radius) return conns[i];
    }
    return null;
  };

  // CC-C8: the 'cross' of tickTransition fired by an interact (no plane
  // walk): logic re-pointed to the other end, the player mapped onto its
  // land row. The region LEFT is kept as the pre-warm (game.js / the live
  // manager hide it instead of disposing): walking back out is an instant
  // swap, and its hysteresis never fires inside the 34 m den.
  RegionManagerLogic.prototype.forceCross = function (conn) {
    var oldId = this.activeId;
    var neighborId = DEFS.otherEnd(conn, oldId);
    this.stateFor(oldId).crossed++;
    this.stateFor(neighborId).crossed++;
    this.activeId = neighborId;
    this.prewarmedId = oldId;
    this.buildCounts[neighborId] = (this.buildCounts[neighborId] || 0) + 1;
    return { action: 'cross', newActiveId: neighborId, mappedPos: landRow(conn, neighborId), conn: conn };
  };

  // CC-C2 tutorial-law gate: crossings INTO conn.door.gatedTo are locked
  // while the predicate game.js installs (doorGate = !dayNight.dormant
  // inverted: true = locked) says so. No predicate = open.
  RegionManagerLogic.prototype.doorGate = null;
  RegionManagerLogic.prototype.doorLocked = function (conn, toId) {
    return !!(conn.door && conn.door.gatedTo === toId && this.doorGate && this.doorGate(conn));
  };

  // CC-C2 radial suspension: inside an OPEN door window within suspendDepthM
  // of the plane the active region's rim clamp does not apply, so a player
  // whose disc ends short of the line (C: rim z = -87.5, line -86) can reach
  // and cross it. The far half of the band only while the door is open
  // (that frame crosses); a locked door keeps the rim on the far half, so
  // a player in B's north strip never gains ground past B's rim.
  RegionManagerLogic.prototype.inOpenDoorBand = function (pos) {
    var conns = DEFS.connectionsOf(this.activeId);
    for (var i = 0; i < conns.length; i++) {
      var conn = conns[i];
      if (!conn.door || !DEFS.insideDoorWindow(conn, pos.x)) continue;
      if (!DEFS.planeIn(conn, this.activeId)) continue;   // CC-C8: no plane here
      var d = DEFS.sideIn(conn, this.activeId) * (pos.z - conn.planeCoord);
      if (d > conn.door.suspendDepthM || -d > conn.door.suspendDepthM) continue;
      if (d >= 0 || !this.doorLocked(conn, DEFS.otherEnd(conn, this.activeId))) return true;
    }
    return false;
  };

  // CC-C2 gate AT the line: on the frame the player would cross a LOCKED
  // door plane out of the active region's home half inside the window, z
  // is held at the line (crossing-frame hold, not a positional yank).
  // prevZ = this frame's pre-move z (game.js). A player already past the
  // line (stepped sideways into the window from B's north strip) is never
  // held; moving back toward home is always free.
  RegionManagerLogic.prototype.holdAtLockedDoor = function (prevZ, pos) {
    var conns = DEFS.connectionsOf(this.activeId);
    var held = false;
    for (var i = 0; i < conns.length; i++) {
      var conn = conns[i];
      if (!conn.door || !DEFS.insideDoorWindow(conn, pos.x)) continue;
      if (!this.doorLocked(conn, DEFS.otherEnd(conn, this.activeId))) continue;
      var s = DEFS.sideIn(conn, this.activeId);
      if (s * (prevZ - conn.planeCoord) >= 0 && s * (pos.z - conn.planeCoord) < 0) {
        pos.z = conn.planeCoord;
        held = true;
      }
    }
    return held;
  };

  // CC-C2: is the player near a door's arch while it is locked toward the
  // other side? (game.js reason toast + interact prompt)
  RegionManagerLogic.prototype.lockedDoorNear = function (pos, radius) {
    var conns = DEFS.connectionsOf(this.activeId);
    for (var i = 0; i < conns.length; i++) {
      var conn = conns[i];
      if (!conn.door || !this.doorLocked(conn, DEFS.otherEnd(conn, this.activeId))) continue;
      var dx = pos.x - conn.door.doorX, dz = pos.z - conn.planeCoord;
      if (dx * dx + dz * dz <= radius * radius) return conn;
    }
    return null;
  };

  // Boundary clamp for the player: blocked everywhere except inside the
  // chokepoint interval. Returns true if the position was clamped.
  // Clamp by the ACTIVE region's home side (logic.activeId), not by the
  // position's current side: a player who walks past the plane outside the
  // corridor is trespassing on the neighbor's side and must be pushed back
  // into their own region, regardless of which side they are now on.
  // CC-C2: plane 0 applies to its members only (C is not on it); door
  // connections have NO plane clamp (the plane is a cross-line in the
  // window, see holdAtLockedDoor).
  RegionManagerLogic.prototype.clampPlayerPlane = function (pos) {
    var conn = DEFS.connections[0];
    if (!conn) return false;
    if (!DEFS.isMember(conn, this.activeId)) return false;
    var insideChoke = DEFS.insideChokepoint(conn, pos.x);
    if (insideChoke) return false;     // free passage in the corridor
    var homeSide = DEFS.regions[this.activeId].side;   // +1 for A, -1 for B
    if (homeSide === 1) {
      // A side: keep z >= planeCoord (+ small epsilon)
      if (pos.z < conn.planeCoord) { pos.z = conn.planeCoord; return true; }
    } else {
      // B side: keep z <= planeCoord
      if (pos.z > conn.planeCoord) { pos.z = conn.planeCoord; return true; }
    }
    return false;
  };

  // Enemies never cross: hold at the boundary on the home-region side.
  // CC-C2: per-connection. A/B homes run today's plane-0 rules unchanged;
  // a home off plane 0 (C) holds margin-deep on its side of EVERY
  // connection it is a member of, then inside its own disc. (C spawns no
  // enemies in CC-C2: the rows exist for the next order.)
  RegionManagerLogic.prototype.clampEnemyToHomeSide = function (enemy, boundary) {
    var conn = DEFS.connections[0];
    if (!conn) return false;
    var margin = CFG.enemy.holdAtBoundaryMargin;
    if (!DEFS.isMember(conn, enemy.homeRegionId)) {
      var held = false;
      var homeConns = DEFS.connectionsOf(enemy.homeRegionId);
      for (var c = 0; c < homeConns.length; c++) {
        // CC-C8: a plane that does not exist in the home (C's view of the
        // den mouth) holds nobody; the den's own enemies stay behind it
        if (!DEFS.planeIn(homeConns[c], enemy.homeRegionId)) continue;
        var hs = DEFS.sideIn(homeConns[c], enemy.homeRegionId);
        var lim = homeConns[c].planeCoord + hs * margin;
        if (hs * (enemy.pos.z - lim) < 0) { enemy.pos.z = lim; held = true; }
      }
      var home = DEFS.regions[enemy.homeRegionId];
      if (home && home.center &&
          whClampRadialAt(enemy.pos, whPlayRadius(enemy.homeRegionId), home.center)) held = true;
      return held;
    }
    var isHomeA = enemy.homeRegionId === CFG.regionA.id;
    var clamped = false;
    if (isHomeA) {
      // A enemies stay on +z side; also block them sliding along x outside
      // the chokepoint into B, and hold them back by the margin even in the
      // corridor (enemies never cross, spec D2).
      var limit = conn.planeCoord + margin;
      if (enemy.pos.z < limit) { enemy.pos.z = limit; clamped = true; }
    } else {
      var limitB = conn.planeCoord - margin;
      if (enemy.pos.z > limitB) { enemy.pos.z = limitB; clamped = true; }
    }
    // R5 P0-5 (C11): enemies share the player's rim; the home-side hold line
    // stays authoritative when the radial pull would cross it.
    if (whClampRadial(enemy.pos, whPlayRadius(), isHomeA ? 1 : -1,
        conn.planeCoord + (isHomeA ? margin : -margin))) clamped = true;
    return clamped;
  };

  // ---- R5 P0-5: world bounds + prop colliders (no THREE import) -------------

  // Playable disc radius: player and enemies are held inside it.
  // CC-C2: per region (regionId optional): a region's own groundRadius
  // (C = 280) else the global CFG.world.groundRadius (A/B, and every
  // no-argument caller: today's value). playerMargin stays global.
  function whGroundRadius(regionId) {
    var reg = regionId ? DEFS.regions[regionId] : null;
    return (reg && reg.groundRadius) || CFG.world.groundRadius;
  }

  function whPlayRadius(regionId) {
    return whGroundRadius(regionId) - CFG.world.playerMargin;
  }

  // Visual ground radius per region. FogExp2 is 95% opaque at
  // d95 = sqrt(-ln(1 - fogOpaqueFrac)) / density; the disc reaches
  // visualGroundFogMult * d95 past the playable rim so its edge is never seen.
  function whVisualGroundRadius(regionId) {
    var W = CFG.world;
    var d95 = Math.sqrt(-Math.log(1 - W.fogOpaqueFrac)) /
      DEFS.regions[regionId].fogDensity;
    var r = Math.max(whGroundRadius(regionId),
      whPlayRadius(regionId) + W.visualGroundFogMult * d95);
    // CC-C3: a region may floor it (C: the edge past the 1/255 fog depth of
    // its thinnest phase fog from any reachable camera); A/B leave the row
    // unset = the formula alone
    var floor = DEFS.regions[regionId].cfg.visualGroundMinRadius;
    return floor ? Math.max(r, floor) : r;
  }

  // Radial rim clamp that respects a home-side plane limit (limitZ null = no
  // limit). Pulling toward the origin moves z toward 0, which can re-cross
  // the plane on B's side: then slide along the plane line onto the rim.
  function whClampRadial(pos, r, side, limitZ) {
    var d = Math.sqrt(pos.x * pos.x + pos.z * pos.z);
    if (!(d > r)) return false;        // inside (NaN is left to the callers)
    var k = r / d;
    pos.x *= k;
    pos.z *= k;
    if (limitZ !== null && (side === 1 ? pos.z < limitZ : pos.z > limitZ)) {
      pos.z = limitZ;
      pos.x = (pos.x < 0 ? -1 : 1) * Math.sqrt(Math.max(0, r * r - limitZ * limitZ));
    }
    return true;
  }

  // CC-C2: rim clamp for a region with its own disc center (no plane limit:
  // C's sides are door cross-lines, not walls).
  function whClampRadialAt(pos, r, center) {
    pos.x -= center.x;
    pos.z -= center.z;
    var hit = whClampRadial(pos, r, 1, null);
    pos.x += center.x;
    pos.z += center.z;
    return hit;
  }

  // P1-3 chord-cut ground split (io/specs/P1-3-crossfade-ground-split-spec.md
  // sec "Ground split"): a no-center region's flat ground disc is cut at the
  // CFG.boundary.z plane so a region's silhouettes can stand on the far side
  // of the boundary during the region crossfade without poking through the
  // other region's fogged ground. R (the shared-disc visual radius) and the
  // world plane z are passed in; the caller derives them from
  // whVisualGroundRadius(regionId) / CFG.boundary.z at build time. Shape
  // space maps to world by the same -PI/2 X flip the old CircleGeometry disc
  // used: shape (x, y) -> world (x, 0, -y), so the world chord z = plane is
  // the shape line y = s = -plane and the home half is
  //   A (side > 0, world z >= plane): shape y <= s (the shape BOTTOM arc)
  //   B (side < 0, world z <= plane): shape y >= s (the shape TOP arc).
  // Chord-endpoint angle a0 = asin(s / R); A's arc runs CCW
  // [PI - a0 .. 2PI + a0] (through the bottom), B's runs CCW
  // [a0 .. PI - a0] (through the top). Both halves close along the chord
  // line through the shared midpoint vertex (0, s), so their boundary-edge
  // structure on the seam matches exactly (same collinear sub-edges):
  // flush meet, no gap, no overlap, no T-junction vertex on a neighbor's
  // edge. Returns the point list [ seamMid, arc points..., ] for
  // whMeshFromShape; null when a degenerate guard fails (callers keep the
  // full disc).
  function whGroundHalfDiscPoints(R, plane, side) {
    if (!(R > 0) || Math.abs(plane) >= R) return null;
    var s = -plane;                              // shape-space chord line
    var a0 = Math.asin(s / R);                   // right chord-end angle
    var chordHalf = R * Math.cos(a0);            // = sqrt(R*R - plane*plane)
    if (!(chordHalf > 0)) return null;
    var pts = [ { x: 0, y: s } ];                // seam midpoint (T junction)
    var n = 24;                                  // arc segments per half
    var i, ang;
    if (side > 0) {
      // A: CCW from the left chord end (-chordHalf, s) through the bottom
      // to the right chord end (+chordHalf, s)
      for (i = 0; i <= n; i++) {
        ang = (Math.PI - a0) + (Math.PI + 2 * a0) * (i / n);
        pts.push({ x: Math.cos(ang) * R, y: Math.sin(ang) * R });
      }
    } else {
      // B: CCW from the right chord end (+chordHalf, s) through the top
      // to the left chord end (-chordHalf, s)
      for (i = 0; i <= n; i++) {
        ang = a0 + (Math.PI - 2 * a0) * (i / n);
        pts.push({ x: Math.cos(ang) * R, y: Math.sin(ang) * R });
      }
    }
    return pts;
  }

  // P1-3 (spec sec "Ground split"): build one home-half ground mesh from the
  // constructed points via THREE.Shape + THREE.ShapeGeometry (shape y = +z
  // world, shape x = x world: same convention as the old
  // ground.rotation.x = -PI/2). World UV = world coords, so a half keeps its
  // place on the disc's repeating canvas texture. DoubleSide + +z normals:
  // visible from either face. Returns null on any guard failure (callers
  // must fall back to the full disc).
  function whMeshFromShape(pts) {
    var shape = null, i;
    try {
      shape = new THREE.Shape();
      shape.moveTo(pts[0].x, pts[0].y);
      for (i = 1; i < pts.length; i++) shape.lineTo(pts[i].x, pts[i].y);
      var geo = new THREE.ShapeGeometry(shape, 1);
      return new THREE.Mesh(geo, null);
    } catch (err) {
      return null;
    }
  }

  // P1-3: whGroundRadius (CC-C2) with a C fallback row: an id with no
  // regions[] record (the round's id-string guards) reads CFG.regionC.
  function whGroundRadiusOf(regionId) {
    var reg = DEFS.regions[regionId];
    if (reg) return whGroundRadius(regionId);
    var cfgId = (CFG.regionC && CFG.regionC.id) === regionId ? CFG.regionC :
      ((CFG.regionD && CFG.regionD.id) === regionId ? CFG.regionD : null);
    return (cfgId && cfgId.groundRadius) || CFG.world.groundRadius;
  }

  // Does a prop circle meet the gate corridor rectangle (chokepoint x-span,
  // boundary.z +- colliderCorridorHalfDepth)? Such props never collide.
  function whMeetsCorridor(x, z, r) {
    var hw = CFG.chokepoint.width / 2;
    var hd = CFG.world.colliderCorridorHalfDepth;
    var nx = Math.max(CFG.chokepoint.centerX - hw, Math.min(CFG.chokepoint.centerX + hw, x));
    var nz = Math.max(CFG.boundary.z - hd, Math.min(CFG.boundary.z + hd, z));
    var dx = x - nx, dz = z - nz;
    return dx * dx + dz * dz <= r * r;
  }

  // Collider table for one region from CONFIG props + asset footprints.
  // C14 (IO ruling, R5): vegetation-class (trunk-dominant) props get TRUNK
  // colliders — radius = footprint/2 * TRUNK_RATIO — canopy leaves must be
  // brushable; trunk-is-the-body props (posts/stones/boulders/fences) keep
  // the full footprint. Devbot-classified list: TRUNK_ASSETS.
  var TRUNK_RATIO = 0.25;
  var TRUNK_ASSETS = { livingOak: 1, witchwoodTree: 1, birchTree: 1,
    deadTree: 1, deadTree2: 1, ancientOak: 1, hangingTree: 1,
    twistedSapling: 1, thornbush: 1, bramble: 1, largeFern: 1, deadShrub: 1,
    mossyStump: 1, hollowStump: 1 };
  // P1-4b (4.2): THE vegetation classifier — colliderRadius, whOccluderH and
  // the occluder-fade round all read this one function; the C14 name law
  // lives here and nowhere else (exported on window.WH_RegionManager below).
  function vegClass(name) {
    return !!(TRUNK_ASSETS[name] || /tree|oak|birch|sapling|bush|bramble|fern|shrub|stump/i.test(name));
  }
  // P1-4b (4.4): per-row dissolve seed — a stable 0..1 hash of the row's
  // index + name (FNV-1a over 'index|name', then three integer mixes). The
  // byte-exact law is pinned by the Testerbot probe: the seed column must
  // diff clean across this round (deterministic, no runtime state).
  function whFadeSeed(index, name) {
    var s = String(index) + '|' + String(name);
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h = h ^ s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    h = h >>> 15;
    h = Math.imul(h, 2246822519) >>> 0;
    h = Math.imul(h, 3266489917) >>> 0;
    h = h ^ (h >>> 13);
    return (h >>> 0) / 4294967295;
  }
  function colliderRadius(name, width, scale) {
    var r = width * scale / 2;
    if (vegClass(name)) {
      return r * TRUNK_RATIO;
    }
    return r;
  }

  // P1-4a (io/specs/p1-4a-camera-pullin-spec.md 1): occluder height law over
  // the SAME C14 classification (P1-4b: vegClass, the one shared classifier)
  // — vegetation class (trunk-dominant; canopy leaves are brushable by
  // design) occludes only its trunk top: nativeHeight * scale * trunkTopFrac;
  // every other circle is solid mass: nativeHeight * scale.
  function whOccluderH(name, mh, scale) {
    if (vegClass(name)) {
      return mh.height * scale * CFG.player.cameraPull.trunkTopFrac;
    }
    return mh.height * scale;
  }

  // P1-4a design 2: foot y at the prop seat — terrain regions (WH_GROUND.has:
  // C only) read WH_GROUND.footY with the region's own propFootR (the exact
  // computeFireSockets guard pattern, game.js); flat regions never touch
  // window.WH_GROUND (fy = 0). Guard also tolerates the terrain grid not
  // being built yet (footY's own fallback y = 0) and a missing WH_GROUND
  // (typeof test, same availability law wh-ground.js loads AFTER CONFIG.js).
  function whPropFootY(regionId, x, z) {
    var G = CFG.regionC && DEFS.regions[regionId] && DEFS.regions[regionId].cfg &&
      DEFS.regions[regionId].cfg.terrain && DEFS.regions[regionId].cfg.terrain.enabled &&
      typeof window.WH_GROUND !== 'undefined' ? window.WH_GROUND : null;
    var fr = CFG.regionC && CFG.regionC.terrain ? CFG.regionC.terrain.propFootR : 0;
    if (!G || !G.has(regionId)) return 0;
    return G.footY(regionId, x, z, fr);
  }

  // Round E: plan (optional) = whScatterPlan output; its extra trees join the
  // table as ordinary trunk colliders (index 'scatter<i>').
  // Round F: wall (optional) = whWallPlan output; its circles on this
  // region's side of the plane (within WALL_SIDE_PAD_M; chord + arch always)
  // join the table. Never corridor-exempt: arch legs/plugs bound the doorway.
  var WALL_SIDE_PAD_M = 3;
  function whPropColliders(regionId, meta, plan, wall) {
    var props = DEFS.regions[regionId].cfg.props;
    var out = { circles: [], exempt: [], complete: true };
    for (var i = 0; i < props.length; i++) {
      var p = props[i];
      var m = meta(p.asset);
      if (!m) out.complete = false;
      // CC-C8: a raised row (the outcrop lintel) takes no ground collider; a
      // wall row (per-axis segment) takes p.wall circles r collider.r along
      // its local X (the boundaryWall segCircles tech) instead of one circle
      if (p.noCollide) continue;
      if (p.wall) {
        if (!m) continue;
        var WR = CFG.boundaryWall.collider.r, len = m.width * p.scale;
        var ax = Math.cos(p.rotY), az = -Math.sin(p.rotY);
        // P1-4a design 1: boundary-wall segment circles occlude the wall's
        // full configured height (CFG.boundaryWall.heightM), seated at the
        // region's foot y (0 on A/B flat ground)
        for (var k = 0; k < p.wall; k++) {
          var t = ((k + 0.5) / p.wall - 0.5) * len;
          out.circles.push({ index: i + '.' + k, name: p.asset,
            x: p.x + ax * t, z: p.z + az * t, r: WR,
            h: CFG.boundaryWall.heightM,
            fy: whPropFootY(regionId, p.x + ax * t, p.z + az * t),
            veg: vegClass(p.asset) ? 1 : 0, seed: whFadeSeed(i + '.' + k, p.asset) });
        }
        continue;
      }
      var row = { index: i, name: p.asset, x: p.x, z: p.z,
                  r: m ? colliderRadius(p.asset, m.width, p.scale) : 0 };
      // P1-4b (4.3): attach the fade classification + seed at construction
      // time (the fields RIDE the cached rows, exactly like h/fy above).
      row.veg = vegClass(p.asset) ? 1 : 0;
      row.seed = whFadeSeed(row.index, row.name);
      // P1-4a design 1/2: attach occluder height + foot y at construction
      // time (the fields RIDE the cached rows; consumers see them unchanged
      // in shape). Meta-missing rows keep r 0 and stay unoccluding (fh 0).
      row.h = m ? whOccluderH(p.asset, m, p.scale) : 0;
      row.fy = whPropFootY(regionId, p.x, p.z);
      if (whMeetsCorridor(p.x, p.z, row.r)) out.exempt.push(row);
      else if (row.r > 0) out.circles.push(row);
    }
    if (plan) {
      if (!plan.complete) out.complete = false;
      for (var j = 0; j < plan.trees.length; j++) {
        var t = plan.trees[j];
        // P1-4a design 1: scatter trees are C14 vegetation rows — their
        // occluder top is the trunk only (nativeHeight * scale * frac)
        if (t.r > 0) {
          var tm2 = meta(t.asset);
          out.circles.push({ index: 'scatter' + j, name: t.asset,
            x: t.x, z: t.z, r: t.r,
            h: tm2 ? whOccluderH(t.asset, tm2, t.scale) : 12,
            fy: whPropFootY(regionId, t.x, t.z),
            // P1-4b (4.3): veg classification uses the SCATTER name law —
            // asset NAME here (these rows never went through the old inline
            // test); the seed uses the row's index string 'scatter<j>'.
            veg: vegClass(t.asset) ? 1 : 0,
            seed: whFadeSeed('scatter' + j, t.asset) });
        }
      }
    }
    // CC-C2: the world wall bounds the shared A/B disc only (plane-0
    // members); C's own disc never takes its circles
    if (wall && DEFS.isMember(DEFS.connections[0], regionId) && regionId) {
      if (!wall.complete) out.complete = false;
      var side = DEFS.regions[regionId].side;
      for (var k = 0; k < wall.colliders.length; k++) {
        var w = wall.colliders[k];
        if (side * (w.z - CFG.boundary.z) > -WALL_SIDE_PAD_M) {
          // P1-4b (4.3): the row RIDE happens inside whWallPlan (the veg +
          // seed fields are on every plan.colliders row); the instance map
          // rides the plan row in buildWorld, per wall-plan build order.
          w.wmap = { kind: w.name == null ? '' : (w.name === 'b3Gate' ? 'gate' : 'wall'),
            index: k };
          out.circles.push(w);
        }
      }
    }
    return out;
  }

  RegionManagerLogic.prototype.playRadius = whPlayRadius;
  RegionManagerLogic.prototype.visualGroundRadius = whVisualGroundRadius;

  // Full player clamp = boundary plane + radial rim in ONE call (game.js
  // clampPlayerToBounds returns early on true, so the rim must not depend on
  // the plane clamp not firing). Returns true if either clamp fired.
  // CC-C2: inside an open door band the rim is suspended (inOpenDoorBand);
  // a region with its own disc (C) clamps to that disc; A/B unchanged.
  RegionManagerLogic.prototype.clampPlayer = function (pos) {
    var plane = this.clampPlayerPlane(pos);
    if (this.inOpenDoorBand(pos)) return plane;
    var reg = DEFS.regions[this.activeId];
    if (reg.center) {
      var rimC = whClampRadialAt(pos, whPlayRadius(this.activeId), reg.center);
      return plane || rimC;
    }
    var conn = DEFS.connections[0];
    var limitZ = (conn && !DEFS.insideChokepoint(conn, pos.x)) ? conn.planeCoord : null;
    var rim = whClampRadial(pos, whPlayRadius(), DEFS.regions[this.activeId].side, limitZ);
    return plane || rim;
  };

  // Circle push-out against static colliders [{x, z, r}]: afterwards
  // |pos - c| >= c.r + radius for each circle visited; a dead-centre hit
  // pushes along +x (no NaN).
  RegionManagerLogic.prototype.pushOutCircles = function (pos, radius, circles) {
    var hit = false;
    for (var i = 0; i < circles.length; i++) {
      var c = circles[i];
      var dx = pos.x - c.x, dz = pos.z - c.z;
      var min = c.r + radius;
      var d2 = dx * dx + dz * dz;
      if (!(d2 < min * min)) continue;
      var d = Math.sqrt(d2);
      if (d < 1e-6) { dx = 1; dz = 0; d = 1; }
      pos.x = c.x + dx / d * min;
      pos.z = c.z + dz / d * min;
      hit = true;
    }
    return hit;
  };

  // ---- Procedural pixel-art ground texture (darkwood palette) ----------------
  // Boot-time cost only: one 256x256 canvas per region, cached on the canvas
  // element (region dispose throws away the CanvasTexture wrapper, the canvas
  // itself is reused on rebuild). No per-frame work.

  var GROUND_CANVAS_CACHE = {};

  // ---------------- P1-4b OCCLUDER FADE --------------------------------------
  // (spec 4.4/4.6/4.7; enabled flag CONFIG.world.occluderFade.enabled)
  // A fade TARGET = one circle row resolved to the object/mesh that renders
  // it. Kinds: 'instanced' = an instanced mesh whose CLONE carries the
  // whDissolve InstancedBufferAttribute (C cell buckets; the only instanced
  // rows registered today); 'single' = one object with a per-object
  // MATERIAL CLONE + whFadeUniform (scatter trees). Resolution is the
  // per-region whFadeByProp map keyed by row-index strings
  // {obj, instIdx, kind} (instIdx -1 for singles). The whole registry is
  // dirty-checked: a target's value changes only when a driver call moves
  // it; attribute uploads only on change (4.6).
  var WH_FADE_ATTRS = ['whDissolve'];
  // whFadePatched flags live on material CLONES (one per fadeable mesh), so a
  // template patch can never leak into stock meshes (R3: per-clone, never
  // per template).
  var whFadeList = [];          // [{region, kind, obj, instIdx, tObj, mesh, t, seed, attr, geo, mat}]
  var whFadeBuckets = {};       // bucketId(region|row-index) -> whFadeList ENTRY
  var whFadeByProp = {};        // FIXSPEC F3: whFadeByProp[regionId][tKey] -> {obj, instIdx, kind}
  var whFadeCounters = { calls: 0, fades: 0, unfades: 0, writes: 0, registered: 0 };

  // P1-4b (4.7A, FIXSPEC F5 + ADDENDUM P4/P5): the discard-dissolve patch.
  // Self-contained inline world-hash arm (spec 4.8's "either"; V-27 law).
  // ADDENDUM P4 REALITY (three r185 classic build): alphahash_pars_vertex/
  // batching_pars_fragment DO NOT EXIST in this bundle (verified by grep —
  // undefined includes THROW at material compile) — the vertex side
  // declares its own varyings/uniform and the fragment self-contains.
  // vWorldPosition is NOT guaranteed on these materials: the patch owns
  // `varying vec3 whVWorldPos`, computed by EXTENDING project_vertex
  // (modelMatrix + optional instanceMatrix), never replacing the chunk.
  // THRESHOLD ARM (P4/P1): dv <= 0 => threshold EXACTLY 0 (rest trees
  // byte-solid); while dissolving the floor is whSeedMin (CONFIG
  // world.occluderFade.hashMin, injected as sh.uniforms.whSeedMin, P5).
  // transparent stays false, depthWrite stays true (V-26); the per-CLONE
  // whFadePatched flag + customProgramCacheKey (P5: without it three's
  // program cache shares one program across clones with identical
  // onBeforeCompile text and the second clone's uniform writes bind to
  // the first clone's object) make the single-patch law mechanical.
  function whFadeHashFrag(sh) {
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <dithering_fragment>',
        '#include <dithering_fragment>\n' +
        'float whHashX = fract(sin(dot(floor(whVWorldPos), vec3(127.1, 311.7, 74.7))) * 43758.5453);\n' +
        'float whHashD = (vWhDissolve <= 0.0) ? 0.0 : max(whSeedMin, vWhDissolve);\n' +
        'if (whHashX < whHashD) discard;');
  }
  function whFadeProjectVarying(sh) {
    sh.vertexShader = sh.vertexShader
      .replace('#include <project_vertex>',
        '#include <project_vertex>\n' +
        'vec4 whW4 = vec4(transformed, 1.0);\n' +
        '#ifdef USE_INSTANCING\n' +
        '  whW4 = instanceMatrix * whW4;\n' +
        '#endif\n' +
        'whVWorldPos = (modelMatrix * whW4).xyz;');
  }
  function whFadePatchMaterial(m) {
    if (!m || m.whFadePatched) return m;
    m.whFadePatched = true;
    m.transparency = false;                       // 4.7: opaque, discard-based
    m.depthWrite = true;
    m.onBeforeCompile = function (sh) {
      sh.uniforms.whSeedMin = {
        value: window.WH_CONFIG.world.occluderFade.hashMin };   // P5
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>',
          '#include <common>\n#include <batching_pars_vertex>' +
          '\nattribute float whDissolve;\nuniform float whSeedMin;\nvarying float vWhDissolve;\nvarying vec3 whVWorldPos;')
        .replace('#include <begin_vertex>',
          '#include <batching_vertex>\n#include <begin_vertex>\n' +
          'vWhDissolve = whDissolve;');
      whFadeProjectVarying(sh);
      whFadeHashFrag(sh);
    };
    m.customProgramCacheKey = function () { return 'whfade:' + m.uuid; }; // P5
    return m;
  }
  // (FIXSPEC F5 + ADDENDUM P3/P5) single-kind uniform variant: ONE
  // whFadeUniform drives the threshold. Used by BOTH non-instanced
  // paths (CONFIG prop clones + whBuildSingle scatter). The SAME uniform
  // OBJECT rides m.userData.whFadeUniform, m.uniforms.whFadeUniform AND
  // sh.uniforms.whFadeUniform — writes through any surface flow without
  // re-binding. VS declares the uniform and folds it into vWhDissolve;
  // the FS is identical to the attribute variant (P4 self-contained).
  function whFadePatchMaterialSingle(m) {
    if (!m || m.whFadePatched) return m;
    m.whFadePatched = true;
    m.transparency = false;
    m.depthWrite = true;
    var u = m.userData.whFadeUniform || { value: 0 };           // P5
    m.userData.whFadeUniform = u;
    m.uniforms = m.uniforms || {};
    m.uniforms.whFadeUniform = u;
    m.onBeforeCompile = function (sh) {
      sh.uniforms.whSeedMin = {
        value: window.WH_CONFIG.world.occluderFade.hashMin };   // P5
      sh.uniforms.whFadeUniform = u;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>',
          '#include <common>\nuniform float whSeedMin;\nuniform float whFadeUniform;\nvarying float vWhDissolve;\nvarying vec3 whVWorldPos;')
        .replace('#include <begin_vertex>',
          '#include <begin_vertex>\nvWhDissolve = whFadeUniform;');
      whFadeProjectVarying(sh);
      whFadeHashFrag(sh);
    };
    m.customProgramCacheKey = function () { return 'whfade:' + m.uuid; }; // P5
    return m;
  }
  function whFadeDisposeMaterial(m) {
    m.whFadePatched = false;
    m.onBeforeCompile = undefined;
    m.needsUpdate = true;
  }
  // (4.4, FIXSPEC F3 + ADDENDUM P6) registration. kind selects the write
  // path: 'instanced' (a real InstancedMesh clone: mesh = the built CLONE
  // with the per-clone whDissolve attr, instIdx >= 0) or 'clone'/'single'
  // (NON-instanced renders: mesh stays null by design, tObj carries the
  // per-clone materials; uniform write via tObj traverse). seed = the
  // ROW's 0..1 fadeSeed (byte-exact whFadeSeed); tKey = the ROW's index
  // string (the same key whFadeApply is called with). Every entry is
  // ALSO pushed into the per-region whFadeByProp map (F3's resolution
  // surface) so disposeRegion can free the clones it owns.
  function whFadeRegister(region, kind, instIdx, tObj, mesh, seed, tKey) {
    var bucket = region + '|' + tKey;
    var e = whFadeBuckets[bucket];
    if (e === undefined) {
      e = { region: region, kind: kind, instIdx: instIdx,
            mesh: mesh || null, tObj: tObj || null, t: 0, seed: seed,
            attr: null, tKey: tKey, geo: null, mat: null };
      whFadeList.push(e);
      whFadeBuckets[bucket] = e;   // the ENTRY (whFadeApply/fadeHas read
                                   // fields; ADDENDUM P6: buckets map
                                   // bucket -> entry, no dead index store)
      whFadeCounters.registered++;
    }
    // FIXSPEC F3: the resolution map {obj, instIdx, kind} (a rebuilt row
    // refreshes the entry in place; a disposed one re-registers fresh).
    var bp = whFadeByProp[region];
    if (!bp) { bp = {}; whFadeByProp[region] = bp; }
    bp[tKey] = { obj: mesh || tObj || null, instIdx: instIdx, kind: kind, entry: e };
    return e;
  }

  // P1-4b (4.6, FIXSPEC F4 + ADDENDUM P1/P2) DRIVER: set row
  // (region|rowIndex)'s dissolve to dv (T-space 0..1), seeded with the
  // row's byte-exact whFadeSeed (V-8, the 4th argument; the registrar's
  // entry seed is the fallback). VALUE LAW (P1): the GPU-facing v =
  // mix(seed, 1, dv) for dv > 0, EXACT 0 for dv <= 0 (rest trees render
  // 100% solid; no seed residual at rest). Exactly ONE mix exists —
  // HERE. DIRTY GATE (V-22, v-space): the write happens only when
  // |e.t - v| > 1e-3 — no attribute/uniform churn on no-change frames.
  // PATH LAW (P2): the write path selects on e.kind — 'instanced'
  // (e.mesh + whDissolve attr), 'clone'/'single' (e.tObj traverse,
  // per-tree whFadeUniform; e.mesh is null by design on those rows).
  // The traverse walker reads MODULE-SCOPE scratch (zero per-call
  // closure alloc, V-23); WALK_V carries the value being written.
  var WALK_V = 0;
  function whFadeWalk(mo) {
    if (mo.isMesh && mo.userData.whFadeMaterial && mo.material &&
        mo.material.uniforms && mo.material.uniforms.whFadeUniform) {
      mo.material.uniforms.whFadeUniform.value = WALK_V;
    }
  }
  function whFadeApply(region, rowIndex, dv, seedIn) {
    whFadeCounters.calls++;
    var e = whFadeBuckets[region + '|' + rowIndex];
    if (!e) return 0;
    // P1: the value law (single mix site; dv <= 0 => exact 0)
    var sv = (seedIn === undefined || seedIn === null) ?
      (e.seed !== undefined && e.seed !== null ? e.seed : 0) : seedIn;
    var v = dv > 0 ? sv + (1 - sv) * dv : 0;
    // V-22 (v-space): dirty gate on the LAST WRITTEN value
    if (Math.abs(e.t - v) <= 1e-3) return 0;
    if (dv > 0 && e.t <= 1e-3) whFadeCounters.fades++;
    if (v <= 1e-3 && e.t > 1e-3) whFadeCounters.unfades++;
    e.t = v;
    if (e.kind === 'instanced') {
      // instanced path: write the instance's whDissolve slot on the mesh's
      // CLONE geometry (the shader thresholds max(whSeedMin, whDissolve)
      // itself; a missing mesh/attr is a guarded no-op, P2).
      if (!e.mesh || !e.mesh.geometry ||
          !e.mesh.geometry.attributes.whDissolve) return 0;
      var attr = e.mesh.geometry.attributes.whDissolve;
      attr.setX(e.instIdx, v);
      attr.needsUpdate = true;
    } else {
      // 'clone'/'single' path (P2): the per-tree material CLONE's
      // whFadeUniform rides the SAME v the attribute path sees. A
      // target whose clone objects are gone (pre-warm/teardown edge)
      // skips the write, keeping the registry consistent.
      if (!e.tObj || !e.tObj.traverse) return 0;
      WALK_V = v;
      e.tObj.traverse(whFadeWalk);
    }
    whFadeCounters.writes++;
    return 1;
  }

  function whRng(seed) {
    // mulberry32: small deterministic PRNG so each region's texture is stable.
    return function () {
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function whHexToRgb(hex) {
    return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
  }

  function whCss(rgb, jitter, rand) {
    var j = Math.round(jitter * (rand() * 2 - 1));
    var r = Math.max(0, Math.min(255, rgb[0] + j));
    var g = Math.max(0, Math.min(255, rgb[1] + j));
    var b = Math.max(0, Math.min(255, rgb[2] + j));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function buildGroundCanvas(regionId) {
    if (GROUND_CANVAS_CACHE[regionId]) return GROUND_CANVAS_CACHE[regionId];
    var gtc = CFG.world.groundTexture ||
      { size: 256, repeat: 12, blotchCount: 140, mossDensity: 0.06, puddleDensity: 0.03 };
    var size = gtc.size;
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');

    // Darkwood canon palette. Dominant tone per region (A olive, B charcoal);
    // the other region's tone is the secondary for tonal cross-blend.
    var isA = regionId === CFG.regionA.id;
    var dominant = whHexToRgb(isA ? CFG.world.groundColorA : CFG.world.groundColorB);
    var secondary = whHexToRgb(isA ? CFG.world.groundColorB : CFG.world.groundColorA);
    var umber = whHexToRgb(0x4a3f2a);
    var moss = whHexToRgb(0x56583a);
    var puddle = whHexToRgb(0x15171a);
    var rand = whRng(isA ? 1013904223 : 2040042217);
    // CC-C2: a region with its own ground palette (C deep forest) paints
    // the same recipe from its CONFIG tones + seed
    var rc = DEFS.regions[regionId].cfg;
    if (rc.groundColor !== undefined) {
      dominant = whHexToRgb(rc.groundColor);
      secondary = whHexToRgb(rc.groundColor2);
      rand = whRng(rc.groundSeed);
    }

    // Base: dominant tone.
    ctx.fillStyle = whCss(dominant, 0, rand);
    ctx.fillRect(0, 0, size, size);

    // Noise blotch clusters: secondary mud and burnt umber blobs in pixel-art
    // sized cells (1 to 2 px) so NearestFilter keeps hard edges.
    var blotchCount = gtc.blotchCount;
    for (var i = 0; i < blotchCount; i++) {
      var cx = Math.floor(rand() * size);
      var cy = Math.floor(rand() * size);
      var cells = 4 + Math.floor(rand() * 12);
      var tone = rand() < 0.6 ? secondary : umber;
      var jitter = 6 + rand() * 10;
      for (var c = 0; c < cells; c++) {
        var px = (cx + Math.floor(rand() * 7) - 3 + size) % size;
        var py = (cy + Math.floor(rand() * 7) - 3 + size) % size;
        var w = rand() < 0.5 ? 1 : 2;
        ctx.fillStyle = whCss(tone, jitter, rand);
        ctx.fillRect(px, py, w, w);
      }
    }

    // Fine grain: scattered single pixels of both tones so no area reads as
    // one flat color.
    var grainCount = Math.floor(size * size * 0.10);
    for (var g = 0; g < grainCount; g++) {
      ctx.fillStyle = whCss(rand() < 0.5 ? dominant : secondary, 14, rand);
      ctx.fillRect(Math.floor(rand() * size), Math.floor(rand() * size), 1, 1);
    }

    // Moss accents: pale sickly yellow-green specks, low density.
    var mossCount = Math.floor(size * size * gtc.mossDensity);
    for (var m = 0; m < mossCount; m++) {
      var mw = rand() < 0.3 ? 2 : 1;
      ctx.fillStyle = whCss(moss, 10, rand);
      ctx.fillRect(Math.floor(rand() * size), Math.floor(rand() * size), mw, mw);
    }

    // Wet puddle specks: near-black, slightly clustered.
    var puddleCount = Math.floor(size * size * gtc.puddleDensity);
    for (var p = 0; p < puddleCount; p++) {
      var sx = Math.floor(rand() * size);
      var sy = Math.floor(rand() * size);
      var specks = 1 + Math.floor(rand() * 3);
      for (var s = 0; s < specks; s++) {
        var px2 = (sx + Math.floor(rand() * 4) - 2 + size) % size;
        var py2 = (sy + Math.floor(rand() * 4) - 2 + size) % size;
        ctx.fillStyle = whCss(puddle, 4, rand);
        ctx.fillRect(px2, py2, 1, 1);
      }
    }

    GROUND_CANVAS_CACHE[regionId] = canvas;
    return canvas;
  }

  function makeGroundTexture(regionId) {
    var gtc = CFG.world.groundTexture || { repeat: 12 };
    var tex = new THREE.CanvasTexture(buildGroundCanvas(regionId));
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestMipmapLinearFilter;
    tex.generateMipmaps = true;
    var caps = window.WH_GAME && window.WH_GAME.renderer &&
      window.WH_GAME.renderer.capabilities;
    tex.anisotropy = Math.min(4, caps ? caps.getMaxAnisotropy() : 4);
    tex.colorSpace = THREE.SRGBColorSpace;
    // R5: repeat scales with the visual disc so texel density stays repeat/90
    // (CC-C2: per-region visual radius, global 90 reference: C's r ~336
    // disc gets ~45 repeats = the same ~15 m per tile as A/B)
    var rep = gtc.repeat * whVisualGroundRadius(regionId) / CFG.world.groundRadius;
    tex.repeat.set(rep, rep);
    return tex;
  }

  // ---- 10-03 change order 2: dirt path ribbon (Nicko: clearing walk to the
  // cemetery). Visual-only decal strip through region A's south clearing;
  // trees/lanterns are placed by CONFIG generation relative to the same sway
  // centerline x = swayAmp*sin(2pi(z-zFrom)/swayPeriod). No collider.
  // CC-C4a: seed (optional) = a CFG.roads row's textureSeed; A's ribbon
  // calls with none = today's canvas.
  function buildDirtPathCanvas(seed) {
    var size = 128;
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');
    var rand = whRng(seed || 78002024);
    var dirt = whHexToRgb(0x5a4a33);      // packed-dirt umber (darkwood canon)
    var dirtDark = whHexToRgb(0x463a27);  // wet-mud tone
    var pebble = whHexToRgb(0x6e5f45);
    ctx.fillStyle = whCss(dirt, 0, rand);
    ctx.fillRect(0, 0, size, size);
    // mud blotch clusters, pixel-art cells (same recipe as the ground canvas)
    for (var i = 0; i < 60; i++) {
      var cx = Math.floor(rand() * size);
      var cy = Math.floor(rand() * size);
      var cells = 4 + Math.floor(rand() * 10);
      var tone = rand() < 0.55 ? dirtDark : dirt;
      var jitter = 6 + rand() * 8;
      for (var c = 0; c < cells; c++) {
        var px = (cx + Math.floor(rand() * 7) - 3 + size) % size;
        var py = (cy + Math.floor(rand() * 7) - 3 + size) % size;
        var w = rand() < 0.5 ? 1 : 2;
        ctx.fillStyle = whCss(tone, jitter, rand);
        ctx.fillRect(px, py, w, w);
      }
    }
    // scattered pebbles + dark grain
    for (var g = 0; g < 260; g++) {
      ctx.fillStyle = whCss(rand() < 0.35 ? pebble : dirtDark, 8, rand);
      var gw = rand() < 0.85 ? 1 : 2;
      ctx.fillRect(Math.floor(rand() * size), Math.floor(rand() * size), gw, gw);
    }
    // soft darker edges (u extremes) so the strip blends into the mud ground
    var edgeW = 9;
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = whCss(dirtDark, 0, rand);
    ctx.fillRect(0, 0, edgeW, size);
    ctx.fillRect(size - edgeW, 0, edgeW, size);
    ctx.globalAlpha = 1;
    return canvas;
  }

  // Path centerline x at z (shared by the ribbon and the Round E scatter).
  function whPathCenterX(DP, z) {
    return DP.swayAmp * Math.sin(2 * Math.PI * (z - DP.zFrom) / DP.swayPeriod);
  }

  // Horizontal distance from (x, z) to the centerline polyline (1 m steps).
  function whDistToPath(DP, x, z) {
    var span = DP.zFrom - DP.zTo;
    var n = Math.ceil(span);
    var best = Infinity;
    var ax = whPathCenterX(DP, DP.zFrom), az = DP.zFrom;
    for (var i = 1; i <= n; i++) {
      var bz = DP.zFrom - Math.min(span, i);
      var bx = whPathCenterX(DP, bz);
      var ex = bx - ax, ez = bz - az;
      var len2 = ex * ex + ez * ez;
      var t = len2 > 0 ? ((x - ax) * ex + (z - az) * ez) / len2 : 0;
      t = Math.max(0, Math.min(1, t));
      var dx = x - (ax + ex * t), dz = z - (az + ez * t);
      var d = Math.sqrt(dx * dx + dz * dz);
      if (d < best) best = d;
      ax = bx; az = bz;
    }
    return best;
  }

  function buildDirtPath(regionId) {
    var DP = CFG.world.dirtPath;
    if (!DP || DP.regionId !== regionId) return null;
    // strip geometry in world space: per-segment quads along the sway curve,
    // v UV accumulates by arc length so the texture flows along the path.
    var segLen = 6;
    var zFrom = DP.zFrom, zTo = DP.zTo, hw = DP.halfWidth;
    var span = zFrom - zTo;
    var segCount = Math.ceil(span / segLen);
    var positions = [];
    var uvs = [];
    var indices = [];
    var arc = 0;
    var pxPrev = null, pzPrev = null;
    for (var s = 0; s <= segCount; s++) {
      var zz = zFrom - Math.min(span, s * segLen);
      var cx = whPathCenterX(DP, zz);
      var nx = 0, nz = 1;
      if (pxPrev !== null) {
        var dx = cx - pxPrev, dz = zz - pzPrev;
        var len = Math.sqrt(dx * dx + dz * dz) || 1;
        nx = dz / len; nz = -dx / len;    // left normal in XZ
        arc += len;
      }
      pxPrev = cx; pzPrev = zz;
      // v0 = c - n*hw, v1 = c + n*hw; uv u spans repeatAcrossWidth tiles
      positions.push(cx - nx * hw, DP.y, zz - nz * hw,
                     cx + nx * hw, DP.y, zz + nz * hw);
      uvs.push(0, arc / DP.tileLengthMeters,
               DP.repeatAcrossWidth, arc / DP.tileLengthMeters);
      if (s > 0) {
        var b = s * 2;
        // winding: CCW seen from +y so face normals point UP
        indices.push(b - 2, b, b - 1,  b - 1, b, b + 1);
      }
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position',
      new THREE.BufferAttribute(new Float32Array(positions), 3));
    geo.setAttribute('uv',
      new THREE.BufferAttribute(new Float32Array(uvs), 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    var tex = new THREE.CanvasTexture(buildDirtPathCanvas());
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.colorSpace = THREE.SRGBColorSpace;
    var caps = window.WH_GAME && window.WH_GAME.renderer &&
      window.WH_GAME.renderer.capabilities;
    tex.anisotropy = Math.min(4, caps ? caps.getMaxAnisotropy() : 4);
    var mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex,
      roughness: 1.0, metalness: 0.0, side: THREE.DoubleSide,
      // decal recipe: same y as the ground would z-fight; offset + 0.02 lift
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    var mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'dirt-path';
    return mesh;
  }

  // ---- CC-C4a: the King's Roads (CONFIG.roads polyline rows) ----------------
  // A road row is A's dirtPath recipe (halfWidth, tileLengthMeters,
  // repeatAcrossWidth, the dirt canvas) on a WAYPOINT centerline instead of
  // the z-swayed line: points = [[x, z], ...] through a Catmull-Rom curve
  // (or ring = {x, z, r}: a closed circle), resampled every ROAD_STEP_M of
  // arc, then pushed sideways by swayAmp * sin(2pi s / swayPeriod), ramped
  // to 0 over swayRampM at both ends so junctions + notch mouths stay put.
  // A's CFG.world.dirtPath row is NOT migrated: whRoadsFor lists it first
  // for its region and every caller reads it through whDistToPath exactly as
  // before (A byte-identical); rows here carry points/ring and take the
  // polyline path. Lines are pure (no THREE), cached per row id.
  var ROAD_STEP_M = 2;
  var ROAD_LINES = {};
  function whRoadLine(R) {
    if (ROAD_LINES[R.id]) return ROAD_LINES[R.id];
    var raw = [], i, k;
    if (R.ring) {
      var nr = Math.ceil(2 * Math.PI * R.ring.r / ROAD_STEP_M);
      for (i = 0; i <= nr; i++) {
        var th = 2 * Math.PI * i / nr;
        raw.push(R.ring.x + R.ring.r * Math.cos(th), R.ring.z + R.ring.r * Math.sin(th));
      }
    } else {
      var P = R.points;
      for (i = 0; i < P.length - 1; i++) {
        var p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
        var segN = Math.max(1, Math.ceil(Math.sqrt((p2[0] - p1[0]) * (p2[0] - p1[0]) +
          (p2[1] - p1[1]) * (p2[1] - p1[1])) / ROAD_STEP_M));
        for (k = 0; k < segN; k++) {
          var t = k / segN, t2 = t * t, t3 = t2 * t;
          raw.push(
            0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
              (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
            0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
              (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3));
        }
      }
      raw.push(P[P.length - 1][0], P[P.length - 1][1]);
    }
    var n = raw.length / 2, s = [0];
    for (i = 1; i < n; i++) {
      var ex = raw[2 * i] - raw[2 * i - 2], ez = raw[2 * i + 1] - raw[2 * i - 1];
      s.push(s[i - 1] + Math.sqrt(ex * ex + ez * ez));
    }
    var L = s[n - 1], amp = R.swayAmp || 0, ramp = R.swayRampM || 1;
    var pts = [], minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (i = 0; i < n; i++) {
      var a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
      var tx = raw[2 * b] - raw[2 * a], tz = raw[2 * b + 1] - raw[2 * a + 1];
      var tl = Math.sqrt(tx * tx + tz * tz) || 1;
      var w = Math.min(1, s[i] / ramp, (L - s[i]) / ramp);
      w = w * w * (3 - 2 * w);
      var off = amp ? amp * w * Math.sin(2 * Math.PI * s[i] / R.swayPeriod) : 0;
      var x = raw[2 * i] + tz / tl * off, z = raw[2 * i + 1] - tx / tl * off;
      pts.push(x, z);
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
    }
    return (ROAD_LINES[R.id] = { pts: pts, n: n,
      minX: minX, maxX: maxX, minZ: minZ, maxZ: maxZ });
  }

  // Every road of a region: A's dirtPath row (if its region) + CFG.roads rows.
  function whRoadsFor(regionId) {
    var out = [], DP = CFG.world.dirtPath;
    if (DP && DP.regionId === regionId) out.push(DP);
    (CFG.roads || []).forEach(function (R) { if (R.regionId === regionId) out.push(R); });
    return out;
  }

  // Horizontal distance from (x, z) to a road's centerline. A's dirtPath row:
  // whDistToPath (unchanged). Polyline rows: exact within ROAD_FAR_M of the
  // line's bounding box, else the box distance (a lower bound - every caller
  // only asks "closer than a band <= ROAD_FAR_M?").
  var ROAD_FAR_M = 30;
  function whDistToRoad(R, x, z) {
    if (!R.points && !R.ring) return whDistToPath(R, x, z);
    var Ln = whRoadLine(R);
    var bx = Math.max(Ln.minX - x, 0, x - Ln.maxX), bz = Math.max(Ln.minZ - z, 0, z - Ln.maxZ);
    var bd = Math.sqrt(bx * bx + bz * bz);
    if (bd > ROAD_FAR_M) return bd;
    var p = Ln.pts, best = Infinity;
    for (var i = 0; i < Ln.n - 1; i++) {
      var ax = p[2 * i], az = p[2 * i + 1];
      var ex = p[2 * i + 2] - ax, ez = p[2 * i + 3] - az;
      var len2 = ex * ex + ez * ez;
      var t = len2 > 0 ? ((x - ax) * ex + (z - az) * ez) / len2 : 0;
      t = Math.max(0, Math.min(1, t));
      var dx = x - (ax + ex * t), dz = z - (az + ez * t);
      var d = dx * dx + dz * dz;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }

  // Ribbon for one CFG.roads row: 3 vertices across (edge, center, edge) so a
  // cross-slope crease of the heightfield cannot swallow the middle; every
  // vertex seats on WH_GROUND.heightAt + R.lift in a heightfield region
  // (else R.lift over y 0). Same decal material recipe as A's ribbon.
  var ROAD_CANVAS = {};
  function buildRoad(regionId, R) {
    var Ln = whRoadLine(R), p = Ln.pts, hw = R.halfWidth;
    var G = window.WH_GROUND, terr = G && G.has(regionId);
    var positions = [], uvs = [], indices = [], arc = 0;
    for (var i = 0; i < Ln.n; i++) {
      var a = Math.max(0, i - 1), b = Math.min(Ln.n - 1, i + 1);
      var tx = p[2 * b] - p[2 * a], tz = p[2 * b + 1] - p[2 * a + 1];
      var tl = Math.sqrt(tx * tx + tz * tz) || 1;
      var nx = tz / tl, nz = -tx / tl;    // left normal in XZ (A's convention)
      if (i > 0) {
        var dx = p[2 * i] - p[2 * i - 2], dz = p[2 * i + 1] - p[2 * i - 1];
        arc += Math.sqrt(dx * dx + dz * dz);
      }
      for (var c = -1; c <= 1; c++) {
        var vx = p[2 * i] + nx * hw * c, vz = p[2 * i + 1] + nz * hw * c;
        positions.push(vx, (terr ? G.heightAt(regionId, vx, vz) : 0) + R.lift, vz);
        uvs.push((c + 1) / 2 * R.repeatAcrossWidth, arc / R.tileLengthMeters);
      }
      if (i > 0) {
        var q = i * 3;
        indices.push(q - 3, q, q - 2,  q - 2, q, q + 1,
                     q - 2, q + 1, q - 1,  q - 1, q + 1, q + 2);
      }
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvs), 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    var cv = ROAD_CANVAS[R.textureSeed] = ROAD_CANVAS[R.textureSeed] ||
      buildDirtPathCanvas(R.textureSeed);
    var tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.colorSpace = THREE.SRGBColorSpace;
    var caps = window.WH_GAME && window.WH_GAME.renderer &&
      window.WH_GAME.renderer.capabilities;
    tex.anisotropy = Math.min(4, caps ? caps.getMaxAnisotropy() : 4);
    var mat = new THREE.MeshStandardMaterial({
      color: 0xffffff, map: tex,
      roughness: 1.0, metalness: 0.0, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
    });
    var mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'road-' + R.id;
    return mesh;
  }

  // ---- Round E: seeded vegetation scatter (THREE-free, pure) -----------------
  // whScatterPlan(regionId, meta) is a pure function of CONFIG (scatter block,
  // region props/spawn/enemies/nodes, dirt path, boundary/chokepoint) and the
  // measured footprints meta(name) -> {width, height}. Each layer draws from
  // its own mulberry32 stream seeded by scatter.seed ^ hash(regionId:layer)
  // and consumes a FIXED number of draws per item, so the same inputs give
  // the same plan on every build and tuning one layer never moves another.

  function whHashStr(s) {
    var h = 2166136261;                // FNV-1a 32-bit
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function whPickWeighted(rand, rows) {
    var total = 0, i;
    for (i = 0; i < rows.length; i++) total += rows[i][1];
    var u = rand() * total;
    for (i = 0; i < rows.length; i++) {
      u -= rows[i][1];
      if (u < 0) return rows[i];
    }
    return rows[rows.length - 1];
  }

  // CC-C4a: a region's scatter params = CFG.scatter with the region's
  // cfg.scatterOverrides laid over it (one level deep: an object key merges
  // key-by-key, anything else - arrays, numbers - replaces). No override
  // row (A/B) = CFG.scatter itself, the very same object.
  function whScatterCfg(cfg) {
    var SC = CFG.scatter, O = cfg.scatterOverrides;
    if (!O) return SC;
    var out = {};
    Object.keys(SC).forEach(function (k) { out[k] = SC[k]; });
    Object.keys(O).forEach(function (k) {
      var base = SC[k], ov = O[k];
      if (base && ov && typeof base === 'object' && typeof ov === 'object' &&
          !Array.isArray(base) && !Array.isArray(ov)) {
        var m = {};
        Object.keys(base).forEach(function (j) { m[j] = base[j]; });
        Object.keys(ov).forEach(function (j) { m[j] = ov[j]; });
        out[k] = m;
      } else {
        out[k] = ov;
      }
    });
    return out;
  }

  // meta(name) -> {width, height}; CC-C4a: meta.heightAt(x, z) (optional) =
  // the terrain seat, carried on every instance as y (the plan stays pure:
  // the caller hands the height function in; none = no y, A/B as before).
  function whScatterPlan(regionId, meta) {
    var plan = { trees: [], instances: {}, complete: true,
      stats: { trees: 0, treeMisses: 0, ringBushes: 0, ringSkipped: 0,
               freeBushes: 0, grass: 0 } };
    if (!CFG.scatter || !CFG.scatter.enabled) return plan;
    var reg = DEFS.regions[regionId];
    var cfg = reg.cfg;
    if (cfg.scatter === false) return plan;   // CC-C2 gate (a region may still opt out)
    var SC = whScatterCfg(cfg);
    var C = SC.clear;
    var side = reg.side;
    var plane = CFG.boundary.z;
    // CC-C4a: an own-disc region (C) samples + bounds on its disc; A/B: the
    // shared disc at the origin with the plane side test (unchanged calls)
    var ctr = reg.center;
    var rPlay = ctr ? whPlayRadius(regionId) : whPlayRadius();
    var roads = whRoadsFor(regionId);
    var gx = CFG.chokepoint.centerX;
    var TWO_PI = Math.PI * 2;
    var heightAt = meta.heightAt || null;

    function m(name) {
      var v = meta(name);
      if (!v) plan.complete = false;
      return v;
    }
    function lerp(range, u) { return range[0] + (range[1] - range[0]) * u; }
    function stream(layer) { return whRng((SC.seed ^ whHashStr(regionId + ':' + layer)) | 0); }

    // CONFIG props as circles: r = gameplay collider radius, trunk = trunk
    // radius (width*scale/2*TRUNK_RATIO) for ring hosts, else 0.
    var hosts = {};
    SC.bushes.ringHosts.forEach(function (n) { hosts[n] = 1; });
    var circles = [];
    var trees = [];
    cfg.props.forEach(function (p) {
      var pm = m(p.asset);
      var c = { x: p.x, z: p.z,
        r: pm ? colliderRadius(p.asset, pm.width, p.scale) : 0,
        trunk: (pm && hosts[p.asset]) ? pm.width * p.scale / 2 * TRUNK_RATIO : 0 };
      circles.push(c);
      if (c.trunk > 0) trees.push(c);
    });
    var points = (cfg.enemies || []).concat(cfg.nodes || []);
    var enemyCount = (cfg.enemies || []).length;

    function inRegion(x, z, pad) {
      if (ctr) {
        var cx = x - ctr.x, cz = z - ctr.z;
        // CC-C4b: no flora on the rim ring (clear.floraMaxH, C only)
        if (heightAt && C.floraMaxH !== undefined && heightAt(x, z) > C.floraMaxH) return false;
        return Math.sqrt(cx * cx + cz * cz) <= rPlay - pad;
      }
      if (Math.sqrt(x * x + z * z) > rPlay - pad) return false;
      return side === 1 ? z > plane + pad : z < plane - pad;
    }
    // road bands: pathM = a fixed band from every centerline (trees, free
    // bushes); null = each road's own ribbon half-width + grass.pathPadM
    // (grass, rings, colonies). A: its one dirtPath row, the same tests.
    function nearRoad(x, z, pathM) {
      for (var r = 0; r < roads.length; r++) {
        var lim = pathM === null ? roads[r].halfWidth + SC.grass.pathPadM : pathM;
        if (whDistToRoad(roads[r], x, z) < lim) return true;
      }
      return false;
    }
    // CC-C2: door mouths of this region's door connections stay clear like
    // the A/B gate point (gateM); A has none
    var doors = DEFS.connectionsOf(regionId).filter(function (c) {
      return !!c.door && DEFS.planeIn(c, regionId);   // CC-C8: physical doors only
    });
    // spawn + gate (point and collider corridor) + door mouths + path band
    function clearOfWorld(x, z, pathM) {
      var dx = x - reg.spawn.x, dz = z - reg.spawn.z;
      if (dx * dx + dz * dz < C.spawnM * C.spawnM) return false;
      dx = x - gx; dz = z - plane;
      if (dx * dx + dz * dz < C.gateM * C.gateM) return false;
      for (var d = 0; d < doors.length; d++) {
        dx = x - doors[d].door.doorX; dz = z - doors[d].planeCoord;
        if (dx * dx + dz * dz < C.gateM * C.gateM) return false;
      }
      if (whMeetsCorridor(x, z, 0)) return false;
      if (nearRoad(x, z, pathM)) return false;
      return true;
    }
    var keepOut = (SC.keepOut || []).filter(function (k) { return k.regionId === regionId; });
    // enemy spawns, gather nodes and keep-out ellipses (trees + free bushes)
    function clearOfPoints(x, z) {
      for (var e = 0; e < keepOut.length; e++) {
        var kx = (x - keepOut[e].x) / keepOut[e].rx, kz = (z - keepOut[e].z) / keepOut[e].rz;
        if (kx * kx + kz * kz < 1) return false;
      }
      for (var i = 0; i < points.length; i++) {
        var lim = i < enemyCount ? C.enemyM : C.nodeM;
        var dx = x - points[i].x, dz = z - points[i].z;
        if (dx * dx + dz * dz < lim * lim) return false;
      }
      return true;
    }
    // inside any circle's r + pad (skip = the ring's own host)
    function hitsCircles(x, z, pad, skip) {
      for (var i = 0; i < circles.length; i++) {
        var c = circles[i];
        if (c === skip) continue;
        var lim = c.r + pad;
        var dx = x - c.x, dz = z - c.z;
        if (dx * dx + dz * dz < lim * lim) return true;
      }
      return false;
    }
    function sampleDisc(rand) {
      var rr = rPlay * Math.sqrt(rand());
      var th = TWO_PI * rand();
      if (ctr) return { x: ctr.x + rr * Math.cos(th), z: ctr.z + rr * Math.sin(th) };
      return { x: rr * Math.cos(th), z: rr * Math.sin(th) };
    }
    function addInstance(name, x, z, rotY, scale) {
      var it = { x: x, z: z, rotY: rotY, scale: scale };
      if (heightAt) it.y = heightAt(x, z);   // CC-C4a: exact terrain seat (C)
      (plan.instances[name] = plan.instances[name] || []).push(it);
    }

    // 1. extra trees: best-candidate - of N valid samples keep the one
    // farthest from every tree, the rim and the boundary plane.
    var T = SC.treesExtra;
    var rt = stream('trees');
    var target = T.targetCount[regionId] || 0;
    for (var t = 0; t < target; t++) {
      var best = null, bestGap = -1;
      for (var k = 0; k < T.candidates; k++) {
        var s = sampleDisc(rt);
        if (!inRegion(s.x, s.z, C.edgeM) || !clearOfWorld(s.x, s.z, C.pathM) ||
            !clearOfPoints(s.x, s.z) || hitsCircles(s.x, s.z, T.propClearM, null)) continue;
        var treeGap = Infinity;
        for (var q = 0; q < trees.length; q++) {
          var tdx = s.x - trees[q].x, tdz = s.z - trees[q].z;
          treeGap = Math.min(treeGap, Math.sqrt(tdx * tdx + tdz * tdz));
        }
        if (treeGap < T.minSpacingM) continue;
        // score counts the rim + plane as neighbours so the interior gaps win
        var gap = Math.min(treeGap, rPlay - Math.sqrt(s.x * s.x + s.z * s.z),
          Math.abs(s.z - plane));
        if (gap > bestGap) { best = s; bestGap = gap; }
      }
      var pick = whPickWeighted(rt, T.assets);
      var rotY = rt() * TWO_PI;
      var height = lerp([pick[2], pick[3]], rt());
      if (!best) { plan.stats.treeMisses++; continue; }
      var tm = m(pick[0]);
      var scale = tm && tm.height > 0 ? height / tm.height : 1;
      var row = { asset: pick[0], x: best.x, z: best.z, rotY: rotY, scale: scale,
        r: tm ? colliderRadius(pick[0], tm.width, scale) : 0 };
      plan.trees.push(row);
      var tc = { x: row.x, z: row.z, r: row.r,
        trunk: tm ? tm.width * scale / 2 * TRUNK_RATIO : 0 };
      circles.push(tc);
      trees.push(tc);
    }
    plan.stats.trees = plan.trees.length;

    var B = SC.bushes;
    var grassPathM = null;               // per-road ribbon band (nearRoad)
    function bushPick(rand, rows) {
      var bp = whPickWeighted(rand, rows);
      var h = lerp([bp[2], bp[3]], rand());
      var bm = m(bp[0]);
      var sc = bm && bm.height > 0 ? h / bm.height : 1;
      return { name: bp[0], scale: sc, own: bm ? bm.width * sc / 2 * B.selfRadiusFrac : 0,
               rotY: rand() * TWO_PI };
    }

    // 2. bush rings around EVERY tree (CONFIG ring hosts, then scatter trees)
    var R = B.atTreeRing;
    // CC-C4a: R.pathM (optional, C) = rings keep the trees' centerline band;
    // unset (A/B) = the ribbon band, as before
    var ringPathM = R.pathM !== undefined ? R.pathM : grassPathM;
    var rr2 = stream('rings');
    for (var h = 0; h < trees.length; h++) {
      var host = trees[h];
      var n = R.count[0] + Math.floor(rr2() * (R.count[1] - R.count[0] + 1));
      var a0 = rr2() * TWO_PI;
      for (var slot = 0; slot < n; slot++) {
        var ang = a0 + slot * TWO_PI / n + (rr2() - 0.5) * (TWO_PI / n) * 0.5;
        var rad = host.trunk * lerp(R.radiusFrac, rr2());
        var bp2 = bushPick(rr2, R.assets || B.assets);
        var bx = host.x + Math.cos(ang) * rad, bz = host.z + Math.sin(ang) * rad;
        if (!inRegion(bx, bz, 0) || !clearOfWorld(bx, bz, ringPathM) ||
            hitsCircles(bx, bz, bp2.own, host)) { plan.stats.ringSkipped++; continue; }
        addInstance(bp2.name, bx, bz, bp2.rotY, bp2.scale);
        plan.stats.ringBushes++;
      }
    }

    // 3. free bushes: uniform over the region, tree rejection rules
    var rf = stream('freeBushes');
    for (var fa = 0; fa < B.freeBushes * 30 && plan.stats.freeBushes < B.freeBushes; fa++) {
      var fs = sampleDisc(rf);
      var fp = bushPick(rf, B.assets);
      if (!inRegion(fs.x, fs.z, C.edgeM) || !clearOfWorld(fs.x, fs.z, C.pathM) ||
          !clearOfPoints(fs.x, fs.z) || hitsCircles(fs.x, fs.z, T.propClearM, null)) continue;
      addInstance(fp.name, fs.x, fs.z, fp.rotY, fp.scale);
      plan.stats.freeBushes++;
    }

    // 4. grass: uniform; skips only path, spawn, gate and collider circles
    var G = SC.grass;
    var gm = m(G.asset);
    var rg = stream('grass');
    for (var ga = 0; ga < G.count * 10 && plan.stats.grass < G.count; ga++) {
      var gs = sampleDisc(rg);
      var gh = lerp(G.height, rg());
      var grot = rg() * TWO_PI;
      var gsc = gm && gm.height > 0 ? gh / gm.height : 1;
      var gown = gm ? gm.width * gsc / 2 : 0;
      if (!inRegion(gs.x, gs.z, 0) || !clearOfWorld(gs.x, gs.z, grassPathM) ||
          hitsCircles(gs.x, gs.z, gown, null)) continue;
      addInstance(G.asset, gs.x, gs.z, grot, gsc);
      plan.stats.grass++;
    }

    // 5. CC-C4a ground colonies (SC.groundLayers, absent for A/B): per layer
    // `clusters` colonies of [min,max] items within spreadM of a seed point;
    // seeds obey the tree/free-bush rules (+ nearTreeFrac of them start at a
    // ring host's trunk band), items the grass rules. Fixed draws per item.
    (SC.groundLayers || []).forEach(function (L) {
      var lm = m(L.asset);
      var rl = stream('layer:' + L.id);
      var made = 0, items = 0;
      for (var la = 0; la < L.clusters * 30 && made < L.clusters; la++) {
        var ls = sampleDisc(rl);
        var nu = rl(), npick = rl(), nang = rl() * TWO_PI, nrad = rl();
        if (trees.length && nu < L.nearTreeFrac) {
          var th2 = trees[Math.floor(npick * trees.length)];
          var rad2 = th2.trunk * lerp(L.treeBandFrac, nrad);
          ls = { x: th2.x + Math.cos(nang) * rad2, z: th2.z + Math.sin(nang) * rad2 };
        }
        if (!inRegion(ls.x, ls.z, C.edgeM) || !clearOfWorld(ls.x, ls.z, C.pathM) ||
            !clearOfPoints(ls.x, ls.z)) continue;
        made++;
        var nItems = L.perCluster[0] + Math.floor(rl() * (L.perCluster[1] - L.perCluster[0] + 1));
        for (var li = 0; li < nItems; li++) {
          var lr = L.spreadM * Math.sqrt(rl()), lth = rl() * TWO_PI;
          var lh = lerp(L.height, rl());
          var lrot = rl() * TWO_PI;
          var lsc = lm && lm.height > 0 ? lh / lm.height : 1;
          var lx = ls.x + lr * Math.cos(lth), lz = ls.z + lr * Math.sin(lth);
          if (!inRegion(lx, lz, 0) || !clearOfWorld(lx, lz, grassPathM) ||
              hitsCircles(lx, lz, lm ? lm.width * lsc / 2 : 0, null)) continue;
          addInstance(L.asset, lx, lz, lrot, lsc);
          items++;
        }
      }
      plan.stats['layer:' + L.id] = made + '/' + items;
    });
    return plan;
  }

  // ---- Round F: boundary wall ring + gate arch (THREE-free, pure) -----------
  // whWallPlan(meta) is a pure function of CONFIG (boundaryWall, lightSockets,
  // both regions' props) and measured footprints. WORLD-level: one plan for
  // the shared disc, not per region. Streams: seed ^ hash('wall:ring'|
  // 'wall:chord'); fixed draws per segment (ring: jitter, rotJitter; chord:
  // facing, rotJitter) drawn BEFORE the exclusion test, so a nudge or drop
  // never shifts later segments.
  function whWallPlan(meta) {
    var W = CFG.boundaryWall;
    var plan = { segments: [], colliders: [], arch: null, lantern: null, sockets: [],
      doorArches: [],
      complete: true,
      stats: { ring: 0, chordE: 0, chordW: 0, nudged: 0, drops: 0, dropReasons: [],
               overDropLimit: false, colliders: 0, doorGap: 0 } };
    if (!W || !W.enabled) return plan;
    var TWO_PI = Math.PI * 2;
    var DEG = Math.PI / 180;
    // P1-4a design 1: EVERY whWallPlan circle row is solid mass — the door
    // segments, arch legs/plugs and forecourt fence/posts rows all carry
    // h = CFG.boundaryWall.heightM (the Round G full-height law) with the
    // region rows' fy 0 (rows are constructed region-agnostic; the region
    // side of the plane is A/B flat ground)
    var WHM = CFG.boundaryWall.heightM;
    function m(name) {
      var v = meta(name);
      if (!v) plan.complete = false;
      return v;
    }
    function stream(layer) { return whRng((W.seed ^ whHashStr('wall:' + layer)) | 0); }

    // exclusion targets: every CONFIG prop collider of BOTH regions
    var props = [];
    [CFG.regionA.id, CFG.regionB.id].forEach(function (rid) {
      DEFS.regions[rid].cfg.props.forEach(function (p, i) {
        var pm = m(p.asset);
        var r = pm ? colliderRadius(p.asset, pm.width, p.scale) : 0;
        if (r > 0) props.push({ id: rid + '#' + i + ':' + p.asset, x: p.x, z: p.z, r: r });
      });
    });
    var L = W.segmentLengthUnits;
    var CR = W.collider.r, CN = W.collider.perSegment;
    var EX = W.exclusion;
    // collider circle centers along a segment (axis = local X after rotY)
    function segCircles(x, z, rotY) {
      var ax = Math.cos(rotY), az = -Math.sin(rotY);
      var out = [];
      for (var k = 0; k < CN; k++) {
        var t = (k + 0.5) / CN - 0.5;          // -1/3, 0, +1/3 for CN = 3
        out.push({ x: x + ax * t * L, z: z + az * t * L });
      }
      return out;
    }
    function clash(cs) {
      for (var i = 0; i < cs.length; i++) {
        for (var j = 0; j < props.length; j++) {
          var p = props[j], lim = p.r + EX.clearM + CR;
          var dx = cs[i].x - p.x, dz = cs[i].z - p.z;
          if (dx * dx + dz * dz < lim * lim) return p.id;
        }
      }
      return null;
    }
    function scaleFor(asset) {
      var am = m(asset);
      var sx = am && am.width > 0 ? L / am.width : 1;
      return { sx: sx, sy: am && am.height > 0 ? W.heightM / am.height : sx,
               sz: sx * W.depthScale };
    }
    var scales = {};
    W.assets.forEach(function (a) { scales[a] = scaleFor(a); });
    function addSegment(kind, i, asset, x, z, rotY, cs) {
      var s = scales[asset];
      plan.segments.push({ kind: kind, i: i, asset: asset, x: x, z: z, rotY: rotY,
        sx: s.sx, sy: s.sy, sz: s.sz });
      // P1-4a design 1: wall-segment circles occlude the wall's full
      // configured height (h = CFG.boundaryWall.heightM, fy 0 on the flat A/B disc)
      for (var k = 0; k < cs.length; k++) {
        plan.colliders.push({ index: 'wall-' + kind + i + '.' + k, name: asset,
          x: cs[k].x, z: cs[k].z, r: CR, h: WHM, fy: 0,
          veg: vegClass(asset) ? 1 : 0, seed: whFadeSeed('wall-' + kind + i + '.' + k, asset) });
      }
    }
    function drop(kind, i, why) {
      plan.stats.drops++;
      plan.stats.dropReasons.push(kind + i + ' vs ' + why);
      if (plan.stats.drops > EX.maxDrops) plan.stats.overDropLimit = true;
    }

    // 1. ring: N segments around the full circle, chord <= length - overlap
    // so neighbours butt; asset alternates; radial jitter is a circular
    // 1-2-1 smoothing of per-segment uniform draws (no hard steps).
    // CC-C2: door connections cut the ring - a segment whose x-extent meets
    // the door window (+ wallGapPadM) near the door plane is not built (no
    // mesh, no colliders); draws are taken first, so no other segment moves
    var doorConns = DEFS.connections.filter(function (c) { return !!c.door; });
    function inDoorGap(x, z) {
      for (var d = 0; d < doorConns.length; d++) {
        var dr = doorConns[d].door;
        if (Math.abs(x - dr.doorX) < dr.doorHalfWidth + dr.wallGapPadM + L / 2 &&
            Math.abs(z - doorConns[d].planeCoord) < L) return true;
      }
      return false;
    }
    var R = W.radius;
    var N = Math.ceil(TWO_PI * R / (L - W.overlapM));
    var rr = stream('ring');
    var raw = [], rotJ = [];
    for (var i = 0; i < N; i++) {
      raw.push(rr() * 2 - 1);
      rotJ.push((rr() * 2 - 1) * W.jitter.rotJitterDeg * DEG);
    }
    for (i = 0; i < N; i++) {
      var sm = (raw[(i + N - 1) % N] + 2 * raw[i] + raw[(i + 1) % N]) / 4;
      var r0 = Math.max(W.minRadius, R + W.jitter.radial * sm);
      var th = i * TWO_PI / N;
      // local X along the tangent (-sin th, cos th); local +Z (the GLB's
      // front face) then points at the disc center
      var rot = -th - Math.PI / 2 + rotJ[i];
      var asset = W.assets[i % W.assets.length];
      if (inDoorGap(r0 * Math.cos(th), r0 * Math.sin(th))) { plan.stats.doorGap++; continue; }
      var placed = false, why = null;
      for (var nd = 0; nd <= EX.nudgeMaxM + 1e-9; nd += EX.nudgeStepM) {
        var rx = (r0 - nd) * Math.cos(th), rz = (r0 - nd) * Math.sin(th);
        var cs = segCircles(rx, rz, rot);
        var hit = clash(cs);
        if (!hit) {
          addSegment('ring', i, asset, rx, rz, rot, cs);
          if (nd > 0) plan.stats.nudged++;
          placed = true;
          break;
        }
        if (why === null) why = hit;
      }
      if (placed) plan.stats.ring++;
      else drop('ring', i, why);
    }

    // 2. chord along the boundary plane, both sides of the corridor, from
    // chordFromX to the ring intercept; same alternation, random facing
    // (the ivy front shows to region A or B), no radial jitter (on-plane).
    var zc = W.chordZ;
    var xEnd = W.chordToRim ? Math.sqrt(Math.max(0, R * R - zc * zc)) : W.chordFromX + L;
    var span = xEnd - W.chordFromX;
    var nc = Math.max(1, Math.ceil(span / (L - W.overlapM)));
    var step = span / nc;
    var rc = stream('chord');
    [1, -1].forEach(function (sd) {
      for (var c = 0; c < nc; c++) {
        var face = rc() < 0.5 ? 0 : Math.PI;
        var rj = (rc() * 2 - 1) * W.jitter.rotJitterDeg * DEG;
        var cx = sd * (W.chordFromX + (c + 0.5) * step);
        var crot = face + rj;
        var ccs = segCircles(cx, zc, crot);
        var chit = clash(ccs);
        var kind = sd === 1 ? 'chordE' : 'chordW';
        if (chit) { drop(kind, c, chit); continue; }
        addSegment(kind, c, W.assets[c % W.assets.length], cx, zc, crot, ccs);
        plan.stats[kind]++;
      }
    });

    // 3. gate arch over the chokepoint: scale so the measured clear opening
    // is >= fitOpening. Pillar blocks (opening edge .. outer half-width,
    // full depth) are ringed by leg circles inset by legs.r, plus corner
    // plugs at the four doorway-mouth corners, just OUTSIDE the opening.
    // NOT whMeetsCorridor-exempt: they are the doorway.
    var A = W.arch;
    var gm = m(A.asset);
    if (gm && gm.width > 0) {
      var s = A.fitOpening / (A.openingFrac * gm.width);
      var sz = s * A.depthScale;
      var ca = Math.cos(A.rotY), sa = Math.sin(A.rotY);
      // arch-local (x, z) -> world, like obj.rotation.y
      var toWorld = function (lx, lz) {
        return { x: A.x + lx * ca + lz * sa, z: A.z - lx * sa + lz * ca };
      };
      var opening = A.openingFrac * gm.width * s;
      var xi = opening / 2;                       // pillar inner face
      var xo = gm.width * s / 2;                  // pillar outer face
      var hd = A.depthFrac * gm.width * sz / 2;   // half depth
      var apexY = A.apexFrac * gm.height * s;
      plan.arch = { asset: A.asset, x: A.x, z: A.z, rotY: A.rotY,
        offsetX: -A.openingCenterFrac * gm.width * s,   // centers the opening on (x, z)
        scale: s, scaleZ: sz, opening: opening, halfWidth: xo, halfDepth: hd,
        apexY: apexY, height: gm.height * s };
      var LG = A.legs;
      var legCount = 0, plugCount = 0;
      [1, -1].forEach(function (sd) {
        // perimeter of the inset rectangle [xi + r, xo - r] x [-hd + r, hd - r]
        var x0 = xi + LG.r, x1 = xo - LG.r, z0 = -hd + LG.r, z1 = hd - LG.r;
        var nx = Math.max(1, Math.ceil((x1 - x0) / LG.spacingM));
        var nz = Math.max(1, Math.ceil((z1 - z0) / LG.spacingM));
        var pts = [];
        for (var a = 0; a < nx; a++) pts.push([x0 + (x1 - x0) * a / nx, z1]);   // front face
        for (a = 0; a < nz; a++) pts.push([x1, z1 - (z1 - z0) * a / nz]);       // outer face
        for (a = 0; a < nx; a++) pts.push([x1 - (x1 - x0) * a / nx, z0]);       // back face
        for (a = 0; a < nz; a++) pts.push([x0, z0 + (z1 - z0) * a / nz]);       // inner face
        pts.forEach(function (pt) {
          var w = toWorld(sd * pt[0], pt[1]);
          // P1-4a design 1: arch legs are solid mass at the wall's height
          plan.colliders.push({ index: 'arch-leg' + (sd === 1 ? 'E' : 'W') + legCount++,
            name: A.asset, x: w.x, z: w.z, r: LG.r, h: WHM, fy: 0,
            veg: vegClass(A.asset) ? 1 : 0,
            seed: whFadeSeed('arch-leg' + (sd === 1 ? 'E' : 'W') + (legCount - 1), A.asset) });
        });
        if (A.plugCorners) {
          [hd, -hd].forEach(function (pz) {
            var w = toWorld(sd * (xi + A.plugR), pz);
            // P1-4a design 1: archetype plugs — same solid-mass h law
            plan.colliders.push({ index: 'arch-plug' + plugCount++, name: A.asset,
              x: w.x, z: w.z, r: A.plugR, h: WHM, fy: 0,
              veg: vegClass(A.asset) ? 1 : 0,
              seed: whFadeSeed('arch-plug' + (plugCount - 1), A.asset) });
          });
        }
      });
      plan.stats.archLegs = legCount;
      plan.stats.archPlugs = plugCount;

      // 4. lantern hung under the opening apex (arch child) + its socket
      var LT = W.lantern;
      var lm = m(LT.asset);
      if (lm && lm.height > 0) {
        var lh = LT.heightM * LT.scale;
        var ly = apexY - LT.topBelowApexM - lh;   // base y; hook top = apex - topBelowApexM
        plan.lantern = { asset: LT.asset, localY: ly, scale: lh / lm.height, height: lh };
        var SK = CFG.lightSockets[A.asset];
        if (SK) {
          var so = toWorld(SK.offset[0], SK.offset[1]);
          plan.sockets.push({ id: A.asset + '@lantern', x: so.x, y: ly + lh * SK.heightFraction,
            z: so.z, intensity: SK.intensity, weight: 1 });
        }
      }
    }
    // 5. CC-C2 door arches (region-defs conn.door.arch): the gate-arch fit
    // math on the door's own row; VISUAL ONLY (no leg colliders - the
    // door's gate logic is the door; region-manager holdAtLockedDoor)
    doorConns.forEach(function (c) {
      var DA = c.door.arch;
      var dm = DA ? m(DA.asset) : null;
      if (!dm || !(dm.width > 0)) return;
      var ds = DA.fitOpening / (DA.openingFrac * dm.width);
      plan.doorArches.push({ asset: DA.asset, x: DA.x, z: DA.z, rotY: DA.rotY,
        offsetX: -DA.openingCenterFrac * dm.width * ds,
        scale: ds, scaleZ: ds * DA.depthScale });
    });
    // 6. CC-B2 gate forecourt (io/specs/cc-b2-gate-forecourt-spec.md): iron-
    // fence runs at z = forecourt.fence.z tying the arch into the chord wall
    // line + paired lantern posts flanking the approach. ADDITIVE: the stream
    // 'wall:forecourt' (seed ^ hash of the layer name) seeded draws happen
    // BEFORE any exclusion/corridor test (butt-discipline law) so a skip never
    // shifts a later placement; ring/chord/arch/door state above is untouched.
    // Segments ride the EXISTING generic instancing loop in buildWorld (per-axis
    // sx/sy/sz, y 0), colliders go into plan.colliders (full footprint r =
    // width*scale/2 via colliderRadius - ironFence*/lanternPost are NOT trunk-
    // class), and post sockets carry explicit world y (b3Gate world-socket
    // precedent: y = height*scale*heightFraction, offset [0,0]).
    if (W.forecourt) {
      var F = W.forecourt.fence;
      var fr = stream('forecourt');          // seeded stream (butt-discipline)
      var fm = m(F.asset), cm2 = m(F.cornerAsset);
      if (plan.arch && fm && cm2) {
        // fence must start OUTSIDE the arch pillar face, never inside it:
        // max(chordFromX, halfWidth + archPadM + clearM) at plan time
        var fFromX = Math.max(W.chordFromX,
          plan.arch.halfWidth + W.forecourt.archPadM + W.forecourt.clearM);
        var fSpan = F.toX - fFromX;
        var fLen = fm.width * F.scale;       // sectionLength = meta width * scale
        var fnc = fSpan > 0
          ? Math.max(1, Math.ceil(fSpan / (fLen - F.overlapM))) : 0;
        var fStep = fnc > 0 ? fSpan / fnc : 0;
        var fcorners = 0, fskips = 0;
        var fcountE = 0, fcountW = 0;
        [1, -1].forEach(function (sd) {
          var kind = sd === 1 ? 'fenceE' : 'fenceW';
          for (var c = 0; c < fnc; c++) {
            var isLast = c === fnc - 1;
            var asset = isLast ? F.cornerAsset : F.asset;
            var mm2 = isLast ? cm2 : fm;
            // same seat math both sides (coverage symmetric); the corner rides
            // the last seat on each side as the run's terminus
            var x = sd * (fFromX + (c + 0.5) * fStep);
            // rotY so the section's local X runs along world X; the mirrored
            // side flips PI to keep the ivy/detail face outward
            var rotY = sd === 1 ? 0 : Math.PI;
            fr();                            // fixed seeded draws per placement,
            fr();                            // taken BEFORE the exclusion test
            var r = colliderRadius(asset, mm2.width, F.scale);
            if (whMeetsCorridor(x, F.z, r)) { fskips++; continue; }
            plan.segments.push({ kind: kind, i: c, asset: asset,
              x: x, y: 0, z: F.z, rotY: rotY,
              sx: F.scale, sy: F.scale, sz: F.scale });
            if (isLast) {
              fcorners++;
            }
            // P1-4a design 1: fence sections are solid mass at the wall's
            // configured height (the mm2 asset row governs only the collider
            // radius; h is the boundaryWall height law on every solid wall-class row)
            plan.colliders.push({ index: 'forecourt-' + kind + '-' + c,
              name: asset, x: x, z: F.z, r: r, h: WHM, fy: 0,
              veg: vegClass(asset) ? 1 : 0,
              seed: whFadeSeed('forecourt-' + kind + '-' + c, asset) });
            // fenceE/fenceW count the run's fence SECTIONS per side; the
            // corner terminus is counted separately in fenceCorners (valspec
            // A1.e: new collider entries == fenceE + fenceW + fenceCorners)
            if (!isLast) { if (sd === 1) fcountE++; else fcountW++; }
          }
        });
        plan.stats.fenceE = fcountE;
        plan.stats.fenceW = fcountW;
        plan.stats.fenceCorners = fcorners;
        plan.stats.forecourtSkips = fskips;
        // posts: 2 fixed CONFIG placements (+ full-footprint colliders + world
        // sockets with explicit y)
        var postsPlaced = 0;
        var PSK = CFG.lightSockets.lanternPost;
        W.forecourt.posts.forEach(function (P, pi) {
          var pm2 = m(P.asset);
          if (!pm2) return;
          fr();                              // fixed draw per post placement
          var pr = colliderRadius(P.asset, pm2.width, P.scale);
          if (whMeetsCorridor(P.x, P.z, pr)) { fskips++; return; }
          plan.segments.push({ kind: 'post', i: pi, asset: P.asset,
            x: P.x, y: 0, z: P.z, rotY: P.rotY || 0,
            sx: P.scale, sy: P.scale, sz: P.scale });
          postsPlaced++;
          // P1-4a design 1: lantern posts occlude their own asset height
          // (full footprint; solid-class per the C14 law)
          plan.colliders.push({ index: 'forecourt-post' + pi, name: P.asset,
            x: P.x, z: P.z, r: pr, h: pm2.height * P.scale, fy: 0,
            veg: vegClass(P.asset) ? 1 : 0,
            seed: whFadeSeed('forecourt-post' + pi, P.asset) });
          if (PSK) {
            plan.sockets.push({ id: P.asset + '@forecourt' + (P.x < 0 ? 'W' : 'E'),
              x: P.x, y: pm2.height * P.scale * PSK.heightFraction, z: P.z,
              intensity: PSK.intensity, weight: 1 });
          }
        });
        plan.stats.posts = postsPlaced;
        plan.stats.forecourtSkips = fskips;
      }
    }
    plan.stats.colliders = plan.colliders.length;
    return plan;
  }

  // One InstancedMesh per template mesh (the Round E GLBs are single-mesh:
  // one per asset per region). Shares the pixelated template's geometry and
  // material; matrices are written ONCE here, never per frame. Whole-mesh
  // frustum culling over the instance bounding sphere. Round F: items may
  // carry per-axis sx/sy/sz (+ y) instead of a uniform scale.
  // P1-4b (FIXSPEC F2): the shared-template attribute machinery of Round 1
  // is REMOVED (the cross-region instance-collision hazard spec 4.6 froze).
  // The fadeable path is OPT-IN per caller: whBuildInstanced(name, list,
  // {fadeable: true}) builds each InstancedMesh on a CLONED geometry that
  // carries ONE InstancedBufferAttribute 'whDissolve' (Float32, zeros,
  // length = list.length) added BEFORE the mesh's first render (R2), with
  // the material's fade patch applied on a material CLONE (R3: never the
  // template). The SHARED template geometry receives NO attributes and is
  // NEVER disposed by this round (V-16 ownership law). No caller opts in
  // today (amended F2: all veg render per-prop; the buckets are r 0) — the
  // machinery is dormant but wired (registry + disposal cover the clone).
  // Non-fadeable callers keep the 2-arg call byte-identical.
  function whBuildInstanced(name, list, opts) {
    var fadeable = !!(opts && opts.fadeable);
    var tmpl = window.WH_ASSETS.getTemplate(name);
    var out = [];
    if (!tmpl || !list || !list.length) return out;
    tmpl.updateMatrixWorld(true);
    var inv = new THREE.Matrix4().copy(tmpl.matrixWorld).invert();
    var local = new THREE.Matrix4();
    var mat = new THREE.Matrix4();
    var pos = new THREE.Vector3();
    var quat = new THREE.Quaternion();
    var scl = new THREE.Vector3();
    var up = new THREE.Vector3(0, 1, 0);
    tmpl.traverse(function (o) {
      if (!o.isMesh) return;
      local.multiplyMatrices(inv, o.matrixWorld);
      var geo = o.geometry, fMat = o.material, fAttr = null;
      if (fadeable) {
        // FIXSPEC F2: the fadeable mesh owns a CLONED geometry with its OWN
        // whDissolve attribute (per-region instance space; two regions that
        // instance the same asset write independent arrays) + a CLONED,
        // patched material. The template geometry/material stay untouched.
        geo = o.geometry.clone();
        fAttr = new THREE.InstancedBufferAttribute(
          new Float32Array(list.length), 1);   // whDissolve zeros (init 0)
        geo.setAttribute('whDissolve', fAttr);
        fMat = whFadePatchMaterial(o.material.clone());
      }
      var im = new THREE.InstancedMesh(geo, fMat, list.length);
      if (fadeable) {
        im.userData.whFadeClone = { geo: geo, mat: fMat, attr: fAttr };
      }
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        pos.set(it.x, it.y || 0, it.z);
        quat.setFromAxisAngle(up, it.rotY);
        if (it.sx !== undefined) scl.set(it.sx, it.sy, it.sz);
        else scl.setScalar(it.scale);
        mat.compose(pos, quat, scl).multiply(local);
        im.setMatrixAt(i, mat);
      }
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      im.frustumCulled = true;
      im.castShadow = false;
      im.receiveShadow = false;
      im.name = 'scatter-' + name;
      out.push(im);
    });
    return out;
  }

  // P1-4b (FIXSPEC F2): the dead shared-geometry attribute writer of
  // Round 1 is REMOVED — writes go through whFadeApply's two paths
  // (uniform singles / whDissolve instanced), both dirty-checked there.

  // P1-4b (4.6): a fadeable CLONE = a fresh template clone carrying its own
  // material clone + the injected alphaHash chunks ('single' kind); a stock
  // mesh shares the template material and must never be faded in place.
  function whBuildSingle(name) {
    var tmpl = window.WH_ASSETS.getTemplate(name);
    if (!tmpl) return window.WH_ASSETS.instance(name);
    var obj = window.WH_ASSETS.instance(name);
    obj.traverse(function (o) {
      if (!o.isMesh) return;
      // ADDENDUM P3: non-instanced render -> the UNIFORM patcher
      o.material = whFadePatchMaterialSingle(o.material.clone());
      o.userData.whFadeMaterial = true;
    });
    return obj;
  }

  // ---- P1-6 stock-material occluder dissolve --------------------------------
  var DISSOLVE = CFG.player.occluderDissolve;
  var DS_CLEAR = 0, DS_DITHER = 1, DS_ALPHA = 2, DS_HIDE = 3;
  var whDitherTexture = null;

  function dsInitTexture() {
    if (whDitherTexture) return;
    var canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.max(1, Math.floor(DISSOLVE.ditherSize));
    var ctx = canvas.getContext('2d');
    if (!ctx) return; // keep the plain-alpha fallback if Canvas 2D is unavailable
    var cell = Math.max(1, Math.floor(DISSOLVE.ditherCell));
    var random = whRng(6271);
    var floor = DISSOLVE.alphaTestFloor;
    var top = floor / Math.max(floor, DISSOLVE.dissolveAlpha);
    for (var y = 0; y < canvas.height; y += cell) {
      for (var x = 0; x < canvas.width; x += cell) {
        // Stock alphaMap reads green. Low ranks cross the fixed alphaTest
        // during the ramp; bright cells keep a visible stipple at rest.
        var rank = random();
        var v = rank < 0.5 ? Math.round(255 * (floor + (top - floor) * rank * 2)) : 255;
        ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
        ctx.fillRect(x, y, cell, cell);
      }
    }
    // Boot-global and shared. Only page teardown releases this texture.
    whDitherTexture = new THREE.CanvasTexture(canvas);
    whDitherTexture.magFilter = THREE.NearestFilter;
    whDitherTexture.minFilter = THREE.NearestFilter;
    whDitherTexture.generateMipmaps = false;
    whDitherTexture.wrapS = whDitherTexture.wrapT = THREE.RepeatWrapping;
    window.addEventListener('pagehide', dsDisposeTexture);
  }

  function dsDisposeTexture(event) {
    if (event.persisted || !whDitherTexture) return;
    whDitherTexture.dispose();
    whDitherTexture = null;
    window.removeEventListener('pagehide', dsDisposeTexture);
  }

  function dsPhaseDraw() {
    // r185 copies the alpha-map transform after this material hook. Only
    // the stock UV transform changes between draws; no texture upload.
    this.alphaMap.offset.x = this.userData.whDitherPhase;
  }

  // WH_P1_7_OVERHEADCANOPY_V1: separate visual bands, never pull rows.
  // WH_P1_7_SPLIT_HOOK
  function whCanopyPartition(pos, nor, uv, splitY) {
    var count = pos.length / 3, lower = 0;
    var above = new Uint8Array(count);
    for (var i = 0; i < count; i++) {
      if (pos[i * 3 + 1] <= splitY) lower++;
      else above[i] = 1;
    }
    function piece(n) {
      return { count: n, pos: new Float32Array(n * 3), nor: new Float32Array(n * 3),
        uv: new Float32Array(n * 2) };
    }
    var trunk = piece(lower), canopy = piece(count - lower);
    var ti = 0, ci = 0;
    for (var j = 0; j < count; j++) {
      var out = above[j] ? canopy : trunk;
      var at = above[j] ? ci++ : ti++;
      for (var k = 0; k < 3; k++) {
        out.pos[at * 3 + k] = pos[j * 3 + k];
        if (nor) out.nor[at * 3 + k] = nor[j * 3 + k];
      }
      if (uv) {
        out.uv[at * 2] = uv[j * 2];
        out.uv[at * 2 + 1] = uv[j * 2 + 1];
      }
    }
    return { trunk: trunk, canopy: canopy, above: above };
  }

  // WH_P1_7_A10_WHOLETREEFADE_V1: measure above the same plane as the split.
  function whCanopyExtent(pos, splitY) {
    var best = 0;
    for (var i = 0; i < pos.length; i += 3) {
      if (pos[i + 1] <= splitY) continue;
      var x = pos[i], z = pos[i + 2];
      var r2 = x * x + z * z;
      if (r2 > best) best = r2;
    }
    return Math.sqrt(best);
  }

  function dsSplitMesh(obj) {
    var mesh = null, meshes = 0;
    obj.traverse(function (child) {
      if (child.isMesh) { mesh = child; meshes++; }
    });
    if (meshes !== 1 || !mesh.parent || mesh.children.length ||
        mesh.isInstancedMesh || mesh.isBatchedMesh || mesh.isSkinnedMesh ||
        mesh.morphTargetInfluences || !mesh.material || Array.isArray(mesh.material)) return null;
    var geo = mesh.geometry;
    if (!geo || !geo.isBufferGeometry || !geo.attributes.position ||
        geo.attributes.position.isInterleavedBufferAttribute || geo.drawRange.start !== 0 ||
        geo.drawRange.count < (geo.index ? geo.index.count : geo.attributes.position.count)) return null;
    return mesh;
  }

  function dsPieceGeometry(geo, triangles) {
    var out = new THREE.BufferGeometry();
    Object.keys(geo.attributes).forEach(function (name) {
      var attr = geo.attributes[name], size = attr.itemSize;
      var interleaved = attr.isInterleavedBufferAttribute;
      var input = interleaved ? attr.data.array : attr.array;
      var stride = interleaved ? attr.data.stride : size;
      var offset = interleaved ? attr.offset : 0;
      var data = new input.constructor(triangles.length * 3 * size);
      for (var i = 0; i < triangles.length; i++) {
        for (var v = 0; v < 3; v++) {
          var from = (triangles[i] + v) * stride + offset;
          var to = (i * 3 + v) * size;
          for (var j = 0; j < size; j++) data[to + j] = input[from + j];
        }
      }
      out.setAttribute(name, new THREE.BufferAttribute(data, size, attr.normalized));
    });
    return out;
  }

  function dsInstallPieces(mesh, geo, partition, seedPhase, ownedSource, geometries) {
    if (!partition.trunk.count || !partition.canopy.count) return null;
    var lower = [], upper = [];
    // Keep every source triangle intact. A straddler follows its majority
    // side; splitting its corners into separate draw calls would tear the art.
    var above = partition.above;
    for (var i = 0; i < above.length; i += 3) {
      var bucket = above[i] + above[i + 1] + above[i + 2] >= 2 ? upper : lower;
      bucket.push(i);
    }
    if (!lower.length || !upper.length) return null;
    var bySplit = geometries.get(mesh.geometry);
    if (!bySplit) {
      bySplit = new Map();
      geometries.set(mesh.geometry, bySplit);
    }
    // With a rising plane the lower set only grows. For the same source,
    // equal counts therefore mean identical triangles, even at different scales.
    var pair = bySplit.get(lower.length);
    if (!pair) {
      pair = { trunk: dsPieceGeometry(geo, lower), canopy: dsPieceGeometry(geo, upper) };
      bySplit.set(lower.length, pair);
    }
    var trunk = mesh.clone(false), canopy = mesh.clone(false);
    trunk.geometry = pair.trunk;
    canopy.geometry = pair.canopy;
    trunk.userData.whCanopyPiece = canopy.userData.whCanopyPiece = true;
    trunk.userData.whFadeMaterial = canopy.userData.whFadeMaterial = false;
    var owners = { trunk: dsOwner(trunk, seedPhase), canopy: dsOwner(canopy, seedPhase) };
    var parent = mesh.parent;
    parent.remove(mesh);
    parent.add(trunk, canopy);
    // Loader templates share the source buffers; only row-owned material
    // copies (scatter and tint) may be released when removing the whole mesh.
    if (ownedSource || mesh.userData.whFadeMaterial) mesh.material.dispose();
    return owners;
  }

  function dsOwner(obj, seedPhase) {
    var piece = !!obj.userData.whCanopyPiece;
    var bindings = [];
    obj.traverse(function (mesh) {
      if (!mesh.isMesh || !mesh.material) return;
      var original = mesh.material;
      var list = Array.isArray(original) ? original : [original];
      var copies = list.map(function (material) { return material.clone(); });
      var material = Array.isArray(original) ? copies : copies[0];
      if (piece) mesh.material = material;
      bindings.push({ mesh: mesh, original: piece ? material : original, copies: copies,
        source: list, material: material });
    });
    return { obj: obj, material: bindings, seedPhase: seedPhase,
      phase: seedPhase - Math.floor(seedPhase), state: DS_CLEAR, opacity: 1,
      piece: !!piece, overhead: false, regionId: null, wanted: false, next: null };
  }

  function dsBoundary(owner, state) {
    if (owner.state === state) return;
    var bindings = owner.material;
    for (var i = 0; i < bindings.length; i++) {
      var b = bindings[i];
      for (var j = 0; j < b.copies.length; j++) {
        var m = b.copies[j];
        var source = b.source[j];
        if (state === DS_CLEAR) {
          m.transparent = owner.piece ? source.transparent : false;
          m.depthWrite = owner.piece ? source.depthWrite : true;
          m.alphaTest = source.alphaTest;
          m.opacity = source.opacity;
          m.forceSinglePass = source.forceSinglePass;
        } else {
          if (owner.state === DS_CLEAR) {
            m.transparent = true;
            m.depthWrite = false;
            // Avoid the renderer's per-draw version bumps for double-sided glass.
            m.forceSinglePass = true;
            m.userData.whDitherPhase = owner.phase;
          }
          m.alphaTest = DISSOLVE.alphaTestFloor;
          if (state === DS_DITHER) m.onBeforeRender = dsPhaseDraw;
        }
        m.alphaMap = state === DS_CLEAR && owner.piece ? source.alphaMap
          : state === DS_DITHER ? whDitherTexture : null;
        if (state !== DS_DITHER) m.onBeforeRender = THREE.Material.prototype.onBeforeRender;
        m.needsUpdate = true;
      }
      // CLEAR uses the exact original, including authored alpha/depth flags.
      b.mesh.material = state === DS_CLEAR ? b.original : b.material;
    }
    owner.state = state;
  }

  function dsOpacity(owner, value) {
    if (owner.opacity === value) return;
    owner.opacity = value;
    for (var i = 0; i < owner.material.length; i++) {
      var b = owner.material[i];
      for (var j = 0; j < b.copies.length; j++) b.copies[j].opacity = value * b.source[j].opacity;
    }
  }

  function dsScatterKey(name, x, z) { return name + '|' + x + '|' + z; }

  function dsRegister(rm, regionId, region) {
    var circles = rm.propColliders(regionId).circles;
    var byIndex = Object.create(null), ownedRows = [], maxRadius = 0;
    var overhead = [];
    var shared = 0, noPropOwner = 0, noScatterOwner = 0, noArchOwner = 0;
    for (var i = 0; i < circles.length; i++) {
      var row = circles[i];
      var key = row.index;
      var isScatter = typeof key === 'string' && key.indexOf('scatter') === 0;
      var seedPhase = i * DISSOLVE.ditherPhaseStep;
      var obj, pieces = null, owner = null;
      if (row.wmap) {
        if (row.wmap.kind === 'gate') {
          obj = rm.dissolveArch;
          if (obj && !rm.dissolveArchOwner) rm.dissolveArchOwner = dsOwner(obj, seedPhase);
          owner = rm.dissolveArchOwner;
        } else shared++;
      } else {
        if (isScatter) {
          obj = region.scatter[dsScatterKey(row.name, row.x, row.z)];
        } else {
          obj = window.WH_ASSETS.isPending(row.name) ? null : region.props[parseInt(key, 10)];
        }
        if (obj) {
          if (row.veg === 1 && !row.wmap && obj !== rm.dissolveArch &&
              (isScatter || typeof key === 'number')) {
            if (!region.pieces.has(obj)) {
              pieces = region.split(obj, row, seedPhase, !isScatter && region.tinted[key], region.geometries);
              region.pieces.set(obj, pieces);
              if (pieces) {
                region.owners.set(pieces.trunk.obj, pieces.trunk);
                region.owners.set(pieces.canopy.obj, pieces.canopy);
              }
            } else pieces = region.pieces.get(obj);
          }
          owner = pieces ? pieces.trunk : region.owners.get(obj);
          if (!owner) {
            owner = dsOwner(obj, seedPhase);
            region.owners.set(obj, owner);
          }
        }
      }
      var registered = owner && owner.material.length;
      if (!registered) {
        if (!row.wmap && !isScatter) noPropOwner++;
        else if (isScatter) noScatterOwner++;
        else if (row.wmap.kind === 'gate') noArchOwner++;
      }
      var entry = { row: row, owner: registered ? owner : null, seedPhase: seedPhase, peers: [] };
      if (pieces) {
        pieces.canopy.overhead = true;
        entry.overhead = { entry: entry, owner: pieces.canopy, bottom: row.fy + row.h,
          top: row.fy + pieces.fullH, r: pieces.canopyR, hitT: 0, nextHit: null };
        overhead.push(entry.overhead);
      }
      byIndex[key] = entry;
      if (registered) {
        ownedRows.push(entry);
        maxRadius = Math.max(maxRadius, row.r);
      }
    }
    // Precompute local candidates while building. The frame never walks
    // the collider table; it only touches the hit's candidates + active list.
    ownedRows.sort(function (a, b) { return a.row.x - b.row.x; });
    var padding = CFG.player.cameraPull.camRadiusM + CFG.player.cameraPull.skinM;
    for (var k = 0; k < circles.length; k++) {
      var blocker = circles[k];
      var candidates = byIndex[blocker.index].peers;
      var extent = 2 * (blocker.r + padding);
      var lo = 0, hi = ownedRows.length;
      while (lo < hi) {
        var mid = (lo + hi) >>> 1;
        if (ownedRows[mid].row.x < blocker.x - extent - maxRadius) lo = mid + 1;
        else hi = mid;
      }
      for (var n = lo; n < ownedRows.length; n++) {
        var peer = ownedRows[n].row;
        if (peer.x > blocker.x + extent + maxRadius) break;
        var dx = peer.x - blocker.x, dz = peer.z - blocker.z;
        var reach = extent + peer.r;
        if (peer !== blocker && dx * dx + dz * dz <= reach * reach) candidates.push(ownedRows[n]);
      }
    }
    region.byIndex = byIndex;
    rm.overheadRegions[regionId] = overhead;
    region.census = { circles: circles.length, registered: ownedRows.length, shared: shared,
      canopy: overhead.length, noPropOwner: noPropOwner, noScatterOwner: noScatterOwner, noArchOwner: noArchOwner };
  }

  function dsRegionBuilt(rm, regionId, props, scatter) {
    dsInitTexture();
    var region = { props: props.objects, scatter: scatter, split: props.split, tinted: props.tinted,
      owners: new Map(), pieces: new Map(), geometries: new Map(), pending: [] };
    rm.dissolveRegions[regionId] = region;
    dsRegister(rm, regionId, region);
    // Late assets can change the circles projection or replace a stand-in.
    // Refresh outside the frame; successful swaps are batched by microtask.
    var scheduled = false;
    function refresh() {
      scheduled = false;
      if (rm.dissolveRegions[regionId] === region) dsRegister(rm, regionId, region);
    }
    function onSwap() {
      if (scheduled) return;
      scheduled = true;
      Promise.resolve().then(refresh);
    }
    region.onSwap = onSwap;
    var specProps = DEFS.regions[regionId].cfg.props;
    for (var i = 0; i < region.props.length; i++) {
      if (!specProps[i].noCollide && window.WH_ASSETS.isPending(specProps[i].asset)) {
        region.props[i].addEventListener('childadded', onSwap);
        region.pending.push(region.props[i]);
      }
    }
    if (!rm.colliders[regionId] || region.pending.length) window.WH_ASSETS.whenAllSettled().then(refresh);
  }

  function dsStop(rm, regionId) {
    var prev = null, owner = rm.dissolveActive;
    while (owner) {
      var next = owner.next;
      if (regionId === null || owner.regionId === regionId) {
        dsBoundary(owner, DS_CLEAR);
        owner.opacity = 1;
        owner.wanted = false;
        owner.next = null;
        owner.regionId = null;
        if (prev) prev.next = next;
        else rm.dissolveActive = next;
      } else prev = owner;
      owner = next;
    }
  }

  function dsRegionDisposed(rm, regionId) {
    var region = rm.dissolveRegions[regionId];
    if (!region) return;
    dsStop(rm, regionId);
    for (var i = 0; i < region.pending.length; i++) region.pending[i].removeEventListener('childadded', region.onSwap);
    region.owners.forEach(function (owner) {
      dsBoundary(owner, DS_CLEAR);
      for (var i = 0; i < owner.material.length; i++) {
        var copies = owner.material[i].copies;
        for (var j = 0; j < copies.length; j++) copies[j].dispose();
      }
    });
    region.geometries.forEach(function (bySplit) {
      bySplit.forEach(function (pair) {
        pair.trunk.dispose();
        pair.canopy.dispose();
      });
    });
    delete rm.overheadRegions[regionId];
    delete rm.dissolveRegions[regionId];
  }

  function dsWant(rm, owner, regionId, state) {
    if (!owner || owner.wanted) return;
    if (owner.state === DS_CLEAR) {
      owner.next = rm.dissolveActive;
      rm.dissolveActive = owner;
    }
    dsBoundary(owner, state);
    owner.wanted = true;
    owner.regionId = regionId;
  }

  function dsRowLook(entry) {
    var veg = entry.row.veg === 1;
    if (!veg && DISSOLVE.look === 'hide') return DS_HIDE;
    var look = veg ? DISSOLVE.treeLook : DISSOLVE.look;
    return look === 'dither' && whDitherTexture ? DS_DITHER : DS_ALPHA;
  }

  function dsWantRow(rm, entry, regionId) {
    var state = dsRowLook(entry);
    dsWant(rm, entry.owner, regionId, state);
    if (DISSOLVE.overheadHide && entry.overhead) dsWant(rm, entry.overhead.owner, regionId, state);
  }

  function dsWantPeers(rm, hit, regionId, target, dx, dy, dz, hitT, radius, overhead) {
    var ray2 = dx * dx + dz * dz;
    var padding = CFG.player.cameraPull.camRadiusM + CFG.player.cameraPull.skinM;
    var halfT = ray2 > 0 ? (radius + padding) / Math.sqrt(ray2) : 0;
    var tMin = Math.max(0, hitT - halfT), tMax = Math.min(1, hitT + halfT);
    for (var i = 0; i < hit.peers.length; i++) {
      var peer = hit.peers[i], row = peer.row;
      var band = peer.overhead;
      if (overhead && !band) continue;
      var x = row.x - target.x, z = row.z - target.z;
      var t = ray2 > 0 ? (x * dx + z * dz) / ray2 : hitT;
      t = Math.max(tMin, Math.min(tMax, t));
      var y = target.y + t * dy;
      if (overhead) {
        if (y < band.bottom || y > band.top) continue;
      } else {
        var fy = row.fy == null ? -6 : row.fy;
        var h = row.h == null ? 12 : row.h;
        if (y < fy - 0.25 || y > fy + h) continue;
      }
      x -= t * dx;
      z -= t * dz;
      var reach = overhead ? band.r : row.r;
      if (x * x + z * z <= reach * reach) dsWantRow(rm, peer, regionId);
    }
  }

  // ---- Live region manager (THREE scene wiring) ------------------------------

  function RegionManager(scene, enemyStateRestoreCb) {
    this.logic = new RegionManagerLogic(CFG.regionA.id);
    this.scene = scene;
    this.groups = {};                 // regionId -> THREE.Group (visible or pre-warm)
    this.enemies = {};                // regionId -> [WH_Enemy]
    this.packs = {};                  // CC-C5: regionId -> derived wolf packs (WH_Enemy.buildPacks)
    this.restoreEnemyState = enemyStateRestoreCb || function () {};
    this.buildCounter = 0;            // mock-observable build counter
    this.dissolveRegions = Object.create(null);
    this.overheadRegions = Object.create(null);
    this.overheadHit = null;
    this.dissolveActive = null;
    // P1-3 (io/specs/P1-3-crossfade-ground-split-spec.md): the region LEFT by
    // the last swap (tickTransition / forceCross / switchTo). Read by game.js
    // regionFadeTick (the deferred disposal at fade completion) and by the
    // den-door path (which still disposes it instantly). Cleared immediately
    // after disposal; a switchTo(null) never fires in game.js.
    this.previousActiveId = null;
  }

  RegionManager.prototype.clearOccluderDissolve = function () {
    if (this.dissolveActive) dsStop(this, null);
  };

  RegionManager.prototype.tickOccluderDissolve = function (blocker, target, dx, dy, dz, hitT, dt) {
    var owner;
    for (owner = this.dissolveActive; owner; owner = owner.next) owner.wanted = false;
    var clearAlpha = 1;

    var regionId = this.logic.activeId;
    var region = this.dissolveRegions[regionId];
    var hit = blocker && region && region.byIndex[blocker.index];
    if (hit && hit.row.name === blocker.name && hit.row.x === blocker.x && hit.row.z === blocker.z) {
      dsWantRow(this, hit, regionId);
      dsWantPeers(this, hit, regionId, target, dx, dy, dz, hitT, blocker.r, false);
    }
    var band = this.overheadHit;
    this.overheadHit = null;
    while (band) {
      if (DISSOLVE.overheadHide) {
        dsWantRow(this, band.entry, regionId);
        dsWantPeers(this, band.entry, regionId, target, dx, dy, dz, band.hitT, band.r, true);
      }
      var nextHit = band.nextHit;
      band.hitT = 0;
      band.nextHit = null;
      band = nextHit;
    }

    var prev = null;
    owner = this.dissolveActive;
    while (owner) {
      var next = owner.next;
      var span = owner.state === DS_HIDE ? 1 : 1 - DISSOLVE.dissolveAlpha;
      var goal = owner.wanted ? clearAlpha - span : clearAlpha;
      var clearOverhead = owner.overhead && (!DISSOLVE.overheadHide || owner.regionId !== regionId);
      // A live look switch can also move opacity back up while still covered.
      var sec = owner.wanted ? DISSOLVE.riseSec : DISSOLVE.fallSec;
      var step = !clearOverhead && sec > 0 ? span * Math.max(0, dt) / sec : 1;
      dsOpacity(owner, owner.opacity > goal ? Math.max(goal, owner.opacity - step)
        : Math.min(goal, owner.opacity + step));
      if (!owner.wanted && owner.opacity === clearAlpha) {
        dsBoundary(owner, DS_CLEAR);
        owner.next = null;
        owner.regionId = null;
        if (prev) prev.next = next;
        else this.dissolveActive = next;
      } else prev = owner;
      owner = next;
    }
  };

  RegionManager.prototype.activeRegionIds = function () {
    return this.logic.activeRegionIds();
  };

  RegionManager.prototype.clampEnemyToHomeSide = function (enemy, boundary) {
    return this.logic.clampEnemyToHomeSide(enemy, boundary);
  };

  // R5 P0-5: collider table per region (cached once every footprint is known).
  RegionManager.prototype.propColliders = function (regionId) {
    this.colliders = this.colliders || {};
    if (this.colliders[regionId]) return this.colliders[regionId];
    var table = whPropColliders(regionId, function (name) {
      return window.WH_ASSETS.getMeta(name);
    }, this.scatterPlan(regionId), this.wallPlan());
    if (table.complete) this.colliders[regionId] = table;
    return table;
  };

  // P1-4b (4.2): the ONE vegetation-classification law (C14 name list +
  // TRUNK_ASSETS), exported for game.js / player.js / debug. Region-manager
  // is the only definer; no caller re-types the regex.
  RegionManager.prototype.vegClass = vegClass;

  // Round F: the world wall plan (one for the shared disc; cached once every
  // footprint is known, like the scatter plan; logs its counts once).
  RegionManager.prototype.wallPlan = function () {
    if (this.wallPlanCache) return this.wallPlanCache;
    var plan = whWallPlan(function (name) {
      return window.WH_ASSETS.getMeta(name);
    });
    if (plan.complete) {
      this.wallPlanCache = plan;
      console.log('[WH wall] ' + JSON.stringify(plan.stats));
      if (plan.stats.overDropLimit) {
        console.warn('[WH wall] drops ' + plan.stats.drops + ' > maxDrops ' +
          CFG.boundaryWall.exclusion.maxDrops + ': ' + plan.stats.dropReasons.join('; '));
      }
    }
    return plan;
  };

  // Round F: world-level light sockets (gate-arch lantern), live in BOTH
  // regions; fresh objects per call (game.js computeSockets writes .d).
  RegionManager.prototype.worldSockets = function () {
    var s = this.wallPlan().sockets;
    var out = [];
    for (var i = 0; i < s.length; i++) {
      out.push({ id: s[i].id, x: s[i].x, y: s[i].y, z: s[i].z,
                 intensity: s[i].intensity, weight: s[i].weight });
    }
    return out;
  };

  // Round F: build the wall ring + chord (one InstancedMesh per wall asset =
  // 2 draw calls) and the gate arch + hung lantern ONCE into a world group
  // added straight to the scene. Region groups are disposed on swaps; this
  // group is not a region group, so disposeRegion never touches it and a
  // rebuild can never double-add it (guarded by this.worldGroup).
  RegionManager.prototype.buildWorld = function () {
    if (this.worldGroup) return this.worldGroup;
    var plan = this.wallPlan();
    if (!plan.complete) return null;  // footprints not known yet: next buildRegion retries
    var group = new THREE.Group();
    group.name = 'world-boundary-wall';
    var W = CFG.boundaryWall;
    var byAsset = {};
    plan.segments.forEach(function (sg) {
      (byAsset[sg.asset] = byAsset[sg.asset] || []).push({ x: sg.x, y: -W.sinkM, z: sg.z,
        rotY: sg.rotY, sx: sg.sx, sy: sg.sy, sz: sg.sz });
    });
    // P1-4b (4.3): the plan row -> instance map for wall-plan collider rows,
    // resolved per asset against byAsset build order (each map entry = the
    // byAsset list + the instance's index within it) so every plan.colliders
    // row can address its OWN rendered instance. The arch body (one
    // WH_ASSETS.instance clone, the gate prop) gets no map (non-instanced).
    // (Mass rows today: the map is dormant until a fadeable wall asset
    // exists — the registration guard is veg==1.)
    var assetCount = {};
    plan.colliders.forEach(function (pc) {
      var aname = pc.name;
      if (!byAsset[aname]) return;
      var k = assetCount[aname] || 0;
      var aList = byAsset[aname];
      if (k < aList.length) {
        pc.wmap = { asset: aname, kind: 'wall', index: k };
        assetCount[aname] = k + 1;
      }
    });
    Object.keys(byAsset).forEach(function (name) {
      whBuildInstanced(name, byAsset[name]).forEach(function (im) {
        im.name = 'wall-' + name;
        group.add(im);
      });
    });
    if (plan.arch) {
      var A = plan.arch;
      var arch = new THREE.Group();          // unscaled: origin = opening center
      arch.name = 'gate-arch';
      arch.position.set(A.x, 0, A.z);
      arch.rotation.y = A.rotY;
      var gate = window.WH_ASSETS.instance(A.asset);
      this.dissolveArch = gate;
      gate.position.x = A.offsetX;
      gate.scale.set(A.scale, A.scale, A.scaleZ);
      arch.add(gate);
      if (plan.lantern) {
        var lan = window.WH_ASSETS.instance(plan.lantern.asset);
        lan.position.set(0, plan.lantern.localY, 0);
        lan.scale.setScalar(plan.lantern.scale);
        lan.traverse(function (o) {
          // pixel-art glass: the emissive map gets the same nearest filter
          // prepTemplate gives the base map (shared template material)
          if (o.isMesh && o.material && o.material.emissiveMap) {
            o.material.emissiveMap.magFilter = THREE.NearestFilter;
            o.material.emissiveMap.needsUpdate = true;
          }
        });
        arch.add(lan);
      }
      group.add(arch);
    }
    // CC-C2: door arches (world group: seen from both sides of the door)
    plan.doorArches.forEach(function (D) {
      var da = new THREE.Group();          // unscaled: origin = opening center
      da.name = 'door-arch';
      da.position.set(D.x, 0, D.z);
      da.rotation.y = D.rotY;
      var dg = window.WH_ASSETS.instance(D.asset);
      dg.position.x = D.offsetX;
      dg.scale.set(D.scale, D.scale, D.scaleZ);
      da.add(dg);
      group.add(da);
    });
    this.scene.add(group);
    this.worldGroup = group;
    return group;
  };

  // Round E: scatter plan per region (cached once every footprint is known,
  // like the collider table; logs its counts once).
  RegionManager.prototype.scatterPlan = function (regionId) {
    this.scatterPlans = this.scatterPlans || {};
    if (this.scatterPlans[regionId]) return this.scatterPlans[regionId];
    var meta = function (name) {
      return window.WH_ASSETS.getMeta(name);
    };
    // CC-C4a: a heightfield region seats every instance on the exact B-TRI
    // ground (tiny ground cover: the exact seat, not footY); A/B: none
    var G = window.WH_GROUND;
    if (G && G.has(regionId)) {
      meta.heightAt = function (x, z) { return G.heightAt(regionId, x, z); };
    }
    var plan = whScatterPlan(regionId, meta);
    if (plan.complete) {
      this.scatterPlans[regionId] = plan;
      console.log('[WH scatter] ' + regionId + ' ' + JSON.stringify(plan.stats));
    }
    return plan;
  };

  // R5 P0-5: push a circle (player) out of the ACTIVE region's prop colliders.
  // The first call (boot frame 1) also writes the spawn validator report.
  RegionManager.prototype.pushOutOfProps = function (pos, radius) {
    if (!this.spawnReport) this.spawnReport = this.validateSpawns();
    return this.logic.pushOutCircles(pos, radius,
      this.propColliders(this.logic.activeId).circles);
  };

  // R5 P0-5 spawn validator over BOTH regions straight from CONFIG: (i) home
  // side (props past the plane, enemies past the hold line), (ii) inside the
  // playable radius, (iii) region spawn outside every collider. Logs one
  // console line; never throws.
  RegionManager.prototype.validateSpawns = function () {
    var report = { props: 0, enemies: 0, violations: [], exempt: [] };
    try {
      var self = this;
      var rPlay = whPlayRadius();
      var plane = CFG.boundary.z;
      var hold = CFG.enemy.holdAtBoundaryMargin;
      [CFG.regionA.id, CFG.regionB.id].forEach(function (rid) {
        var reg = DEFS.regions[rid];
        var isA = reg.side === 1;
        var bad = function (kind, index, name, x, z, why) {
          report.violations.push({ kind: kind, region: rid, index: index,
            name: name, x: x, z: z, why: why });
        };
        reg.cfg.props.forEach(function (p, i) {
          report.props++;
          if (isA ? !(p.z > plane) : !(p.z < plane)) bad('prop', i, p.asset, p.x, p.z, 'side');
          if (Math.sqrt(p.x * p.x + p.z * p.z) > rPlay) bad('prop', i, p.asset, p.x, p.z, 'radius');
        });
        reg.cfg.enemies.forEach(function (e, i) {
          report.enemies++;
          if (isA ? !(e.z >= plane + hold) : !(e.z <= plane - hold)) bad('enemy', i, e.type, e.x, e.z, 'side');
          if (Math.sqrt(e.x * e.x + e.z * e.z) > rPlay) bad('enemy', i, e.type, e.x, e.z, 'radius');
        });
        var table = self.propColliders(rid);
        table.exempt.forEach(function (c) {
          report.exempt.push({ kind: 'collider-corridor', region: rid, index: c.index,
            name: c.name, x: c.x, z: c.z, r: c.r });
        });
        table.circles.forEach(function (c) {
          var dx = reg.spawn.x - c.x, dz = reg.spawn.z - c.z;
          var d = Math.sqrt(dx * dx + dz * dz);
          if (d < c.r + CFG.player.radius) {
            bad('spawn', c.index, c.name, reg.spawn.x, reg.spawn.z,
              'spawn inside collider r=' + c.r.toFixed(3) + ' d=' + d.toFixed(3));
          }
        });
      });
    } catch (err) {
      report.error = String(err);
    }
    console.log('[WH spawn-validator] props=' + report.props + ' enemies=' +
      report.enemies + ' violations=' + report.violations.length + ' exempt=' +
      report.exempt.length + (report.error ? ' error=' + report.error : '') +
      ' ' + JSON.stringify(report.violations));
    return report;
  };

  // CC-C4 prop y-feed: the terrain seat under a prop's footprint (min ground
  // at its center + 4 points at terrain.propFootR) in a heightfield region;
  // 0 everywhere else (A/B: today's y).
  function whGroundFeed(regionId, x, z) {
    var G = window.WH_GROUND;
    if (!G || !G.has(regionId)) return 0;
    return G.footY(regionId, x, z, DEFS.regions[regionId].cfg.terrain.propFootR);
  }

  // CC-C8: per-row tint - clone this instance's materials (the shared
  // template material stays untouched) and multiply their colour
  function whTintObject(obj, hex) {
    var tint = new THREE.Color(hex);
    obj.traverse(function (o) {
      if (!o.isMesh || !o.material) return;
      var list = Array.isArray(o.material) ? o.material : [o.material];
      var out = list.map(function (m) {
        var c = m.clone();
        if (c.color) c.color.multiply(tint);
        return c;
      });
      o.material = Array.isArray(o.material) ? out : out[0];
    });
  }

  // CC-C8 outcrop dressing (region C): the rot stains (enemy.js rotPoolMesh,
  // the CC-C7 nest pool builder: terrain-conforming, one per stains row at
  // its own radius) + the doorway void (a black card in the recess, fogged
  // like the rock around it). null when the region has no stains row.
  function whBuildRotStains(regionId, RL) {
    if (!RL || !RL.stains || !window.WH_Enemy || !window.WH_Enemy.rotPoolMesh) return null;
    var g = new THREE.Group();
    g.name = 'rot-stains';
    RL.stains.forEach(function (st, k) {
      var P = {};
      Object.keys(RL.pool).forEach(function (key) { P[key] = RL.pool[key]; });
      P.radius = st.radius;
      P.textureSeed = RL.pool.textureSeed + k;
      g.add(window.WH_Enemy.rotPoolMesh(regionId, st.x, st.z, P));
    });
    if (RL.void) {
      var V = RL.void;
      var card = new THREE.Mesh(new THREE.PlaneGeometry(V.width, V.height),
        new THREE.MeshBasicMaterial({ color: V.color, side: THREE.DoubleSide }));
      card.name = 'den-door-void';
      card.position.set(V.x, whGroundFeed(regionId, V.x, V.z) + V.height / 2 - 0.3, V.z);
      card.rotation.y = V.rotY;
      g.add(card);
    }
    return g;
  }

  // P1-7 mist builder: separate stream from scatter, stable across rebuilds.
  function buildMistCards(regionId, group) {
    var mistCards = CFG.atmos.mistCards;
    var region = DEFS.regions[regionId];
    var cv = document.createElement('canvas');
    cv.width = 64; cv.height = 64;
    var ctx = cv.getContext('2d');
    var grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.7)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    var mistTex = new THREE.CanvasTexture(cv);
    mistTex.colorSpace = THREE.SRGBColorSpace;
    group.userData.whMistTexture = mistTex;
    var rand = whRng((mistCards.seed ^ whHashStr(regionId + ':mist-cards')) | 0);
    var radius = mistCards.radiusFrac * whVisualGroundRadius(regionId);
    var cx = region.center ? region.center.x : 0;
    var cz = region.center ? region.center.z : 0;
    for (var mi = 0; mi < mistCards.count; mi++) {
      var angle = rand() * Math.PI * 2;
      var r = Math.sqrt(rand()) * radius;
      var y = mistCards.yMin + (mistCards.yMax - mistCards.yMin) *
        (mi + rand()) / mistCards.count;
      var size = mistCards.sizeMin + rand() * (mistCards.sizeMax - mistCards.sizeMin);
      var opacity = mistCards.opacityMin + rand() *
        (mistCards.opacityMax - mistCards.opacityMin);
      var sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: mistTex, color: mistCards.colorHex, transparent: true,
        opacity: opacity, depthWrite: false, fog: false
      }));
      sprite.name = 'mist-card-' + mi;
      sprite.position.set(cx + Math.cos(angle) * r, y, cz + Math.sin(angle) * r);
      sprite.scale.set(size, size, 1);
      group.add(sprite);
    }
    if (window.WH_ATMO) window.WH_ATMO.cardsBuilt = mistCards.count;
  }

  // Build a region group from CONFIG data (props + ground + enemies). Pre-warm
  // builds set visible=false.
  RegionManager.prototype.buildRegion = function (regionId, hidden) {
    if (this.groups[regionId]) {
      // already built (pre-warm): just reveal or keep hidden
      if (!hidden) this.groups[regionId].visible = true;
      return this.groups[regionId];
    }
    var region = DEFS.regions[regionId];
    var group = new THREE.Group();
    group.name = 'region-' + regionId;
    this.buildCounter++;
    this.buildWorld();                // Round F: world wall, once (no-op after)

    // ground disc: procedural pixel-art canvas texture (boot-time, cached),
    // region-biased blotch mix (A olive-dominant, B charcoal-dominant)
    // CC-C4: a heightfield region (WH_GROUND.has: C only) walks on the
    // seeded terrain mesh; its flat disc stays only as the SKIRT under and
    // outside the 560 m mesh square, plain-colored at the mesh's rim color
    // (the rim fades to h 0, so mesh edge and skirt meet flush). CC-C4b:
    // skirt = terrain.skirtColor (stone) when set - the rim mountains' edge
    // fade lands on it.
    var hasTerrain = window.WH_GROUND && window.WH_GROUND.has(regionId);
    var groundMat = hasTerrain ? new THREE.MeshStandardMaterial({
      color: region.cfg.terrain.skirtColor !== undefined ? region.cfg.terrain.skirtColor :
        region.cfg.terrain.meshColorMoss,
      roughness: 0.95, metalness: 0.0, side: THREE.DoubleSide
    }) : new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: makeGroundTexture(regionId),
      roughness: 1.0, metalness: 0.0, side: THREE.DoubleSide
    });
    // CC-C2: own-disc region (C): centered on its disc, sunk to groundY
    var ground = null;
    if (region.center) {
      ground = new THREE.Mesh(
        new THREE.CircleGeometry(whVisualGroundRadius(regionId), 48),
        groundMat
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.set(region.center.x, region.cfg.groundY || 0, region.center.z);
    } else {
      // P1-3 chord-cut ground halves (io/specs/P1-3-crossfade-ground-split-spec.md
      // sec "Ground split", valspec T1/T2): the shared-disc regions (A/B, no
      // CONFIG center) split their ground at the CFG.boundary.z plane. Region
      // A builds the home arc half z >= plane, region B the home arc half
      // z <= plane; each region's silhouettes (props + ground) can stand past
      // the boundary line without poking through the other region's fogged
      // ground plane during the ground crossfade. The seam runs exactly on
      // the plane, so the two halves meet flush (no gap, no overlap); the C
      // full-disc path above is untouched. Runtime-derived, all CONFIG:
      // R_vis = whVisualGroundRadius(regionId), plane = CFG.boundary.z;
      // every degenerate guard keeps today's full disc (no gap possible: a
      // failed half build falls back to the full disc, and the two halves'
      // seam is only built when BOTH pass their guards).
      var Rvis = whVisualGroundRadius(regionId);
      var plane = CFG.boundary.z;
      var sHome = region.side;                 // +1 A, -1 B (region-defs makeRegion)
      var sIdOk = (sHome === 1 || sHome === -1);
      var planeAbsOk = Math.abs(plane) <= Rvis;
      var groundIdOk = regionId === CFG.regionA.id || regionId === CFG.regionB.id;
      var rOk = Rvis >= whGroundRadiusOf(regionId);
      var ptsA = whGroundHalfDiscPoints(Rvis, plane, 1);
      var ptsB = whGroundHalfDiscPoints(Rvis, plane, -1);
      var halfA = ptsA ? whMeshFromShape(ptsA) : null;
      var halfB = ptsB ? whMeshFromShape(ptsB) : null;
      if (!sIdOk || !planeAbsOk || !groundIdOk || !rOk) {
        ground = new THREE.Mesh(
          new THREE.CircleGeometry(Rvis, 48), groundMat);
        ground.rotation.x = -Math.PI / 2;
      } else if (!halfA || !halfB) {
        ground = new THREE.Mesh(
          new THREE.CircleGeometry(Rvis, 48), groundMat);
        ground.rotation.x = -Math.PI / 2;
      } else {
        halfA.material = groundMat;
        halfA.rotation.x = -Math.PI / 2;
        halfB.material = groundMat;
        halfB.rotation.x = -Math.PI / 2;
        ground = new THREE.Group();
        ground.add(halfA);
        ground.add(halfB);
      }
    }
    ground.name = 'ground';
    group.add(ground);
    // CC-C4: the terrain mesh (built once, ~27 ms, cached by WH_GROUND; a
    // region dispose frees its GPU buffers, three re-uploads on re-entry)
    if (hasTerrain) group.add(window.WH_GROUND.mesh(regionId));

    // P1-7: seeded, camera-facing soft-alpha cards replace B's flat mist
    // sheet. Each card owns its material; the group's texture is freed once
    // on region disposal. No card participates in physics/collider lists.
    var cardsCfg = CFG.atmos && CFG.atmos.mistCards;
    if (CFG.atmos && CFG.atmos.enabled !== false && cardsCfg &&
        cardsCfg.enabled && regionId === cardsCfg.regionId) {
      buildMistCards(regionId, group);
    } else {
      // Flag-off rollback: the original single-plane path remains intact.
      var mistCfg = CFG.mistPlane;
      if (mistCfg && mistCfg.enabled && regionId === mistCfg.regionId) {
        var mistMat = new THREE.MeshBasicMaterial({
          color: mistCfg.colorHex,
          transparent: true,
          opacity: mistCfg.opacityX100 / 100,
          side: THREE.DoubleSide,
          depthWrite: false
        });
        var mist = new THREE.Mesh(
          new THREE.PlaneGeometry(whVisualGroundRadius(regionId) * 2,
            whVisualGroundRadius(regionId) * 2),
          mistMat
        );
        mist.rotation.x = -Math.PI / 2;
        mist.position.y = mistCfg.y;
        mist.name = 'mist-plane';
        group.add(mist);
      }
    }

    // 10-03 change order 2: dirt path ribbon (visual only, region-gated by
    // CFG.world.dirtPath.regionId; no collider, polygon-offset decal).
    var dirtPath = buildDirtPath(regionId);
    if (dirtPath) group.add(dirtPath);
    // CC-C4a: the region's CFG.roads ribbons (C: the King's Roads; unlit -
    // no light rows exist for roads; one mesh per road = 5 draw calls in C)
    (CFG.roads || []).forEach(function (R) {
      if (R.regionId === regionId) group.add(buildRoad(regionId, R));
    });

    // props from manifest
    var regionCfg = region.cfg;
    var assets = window.WH_ASSETS;
    var dissolveProps = [], dissolveScatter = Object.create(null), dissolveTinted = [];
    // CC-C3: a region whose CONFIG sets cullDistanceM (C only) records every
    // prop for the per-frame visibility cull (cullProps); A/B: no list
    var cullList = regionCfg.cullDistanceM ? [] : null;
    // P1-4b: the region's collider table (r > 0 veg rows count = the
    // registry cap) is read here ONLY when the fade is on (off = zero new
    // work; the table builds lazily off its own path as today).
    var fadeTable = CFG.world.occluderFade && CFG.world.occluderFade.enabled
      ? this.propColliders(regionId) : null;
    // P1-4b (RV-4 FIX, wake 49): the registration lookup is a map over the
    // region's circle rows keyed by ROW INDEX STRING (whPropColliders
    // returns {circles, exempt, complete} only — the circleByIdx field the
    // fix child read never existed). Built once per region build; the prop
    // loop below resolves its row through this map. Exempt rows are NOT in
    // circles (never register — V-30 law stands).
    var circleByIdx = null;
    if (fadeTable) {
      circleByIdx = {};
      var ftC = fadeTable.circles;
      for (var fci = 0; fci < ftC.length; fci++) {
        circleByIdx[String(ftC[fci].index)] = ftC[fci];
      }
    }
    for (var i = 0; i < regionCfg.props.length; i++) {
      var p = regionCfg.props[i];
      var obj = assets.instance(p.asset);
      obj.position.set(p.x, whGroundFeed(regionId, p.x, p.z) + (p.y || 0), p.z);
      obj.rotation.y = p.rotY;
      // CC-C8: a wall row is per-axis (scale = length, sy / sz = height /
      // thickness, the boundaryWall segment look); tint = this row's own
      // material copy multiplied (rot egg sacs; the template stays clean)
      if (p.sy !== undefined) obj.scale.set(p.scale, p.sy, p.sz !== undefined ? p.sz : p.scale);
      else obj.scale.setScalar(p.scale);
      if (p.tint !== undefined) {
        whTintObject(obj, p.tint);
        dissolveTinted[i] = !assets.isPending(p.asset);
      }
      group.add(obj);
      dissolveProps[i] = obj;
      // P1-4b (4.4): one registry target per collider row r > 0, resolved
      // by ROW INDEX (prop i => the same row as CONFIG.props[i]); the clone
      // gets a fade material ONLY when row.veg (R1: never in place).
      if (fadeTable) {
        var fk = i + '';
        var frow = circleByIdx && circleByIdx[fk];
        if (frow && frow.r > 0) {
          if (frow.veg) {
            // this prop clone is the row's render: swap to a fadeable
            // material (per-clone; the template material is untouched)
            // ADDENDUM P3: NON-instanced render -> the UNIFORM patcher
            // (the attribute variant is for real InstancedMesh only)
            obj.traverse(function (mo) {
              if (mo.isMesh) {
                mo.material = whFadePatchMaterialSingle(mo.material.clone());
                mo.userData.whFadeMaterial = true;
              }
            });
          }
          whFadeRegister(regionId, 'clone', i, obj, null, frow.seed, fk);
        }
      }
      // CC-C8: a row's own cullM = its own hide band (show = cullM x cullShowFrac)
      if (cullList) cullList.push(p.cullM ? { obj: obj, x: p.x, z: p.z, hide2: p.cullM * p.cullM,
        show2: Math.pow(p.cullM * regionCfg.cullShowFrac, 2) } : { obj: obj, x: p.x, z: p.z });
    }
    // CC-C8: the outcrop's rot stains (mouth pool + trail) + the doorway
    // void card (CONFIG regionC.rotLair; the C7 nest pool builder)
    var stains = whBuildRotStains(regionId, regionCfg.rotLair);
    if (stains) {
      group.add(stains);
      var RL = regionCfg.rotLair;
      if (cullList) cullList.push({ obj: stains, x: RL.stains[0].x, z: RL.stains[0].z,
        hide2: RL.cullM * RL.cullM, show2: Math.pow(RL.cullM * regionCfg.cullShowFrac, 2) });
    }

    // Round E scatter: extra trees as normal props (colliders via
    // propColliders), bushes + grass as one InstancedMesh per asset.
    // P1-4b (4.6): each scatter ROW must be addressable for fading — the
    // tree objects (in plan.trees order, the same order the collider rows
    // use) join the registry as 'single' targets (row index = list position).
    var plan = this.scatterPlan(regionId);
    for (var si = 0; si < plan.trees.length; si++) {
      var sTree = plan.trees[si];
      // P1-4b: the row's fade target (its material clone + uniform handle).
      // material cloning happens HERE, once per tree clone (R1) —
      // whBuildSingle RETURNS the clone; ADDENDUM P3: THIS object is THE
      // tree (built FIRST, positioned, added to the group) so the visible
      // render and the registry entry are the same object (the fix child's
      // double instance left a stock tree visible + a patched clone
      // orphaned at origin — fixed: ONE instance, added + registered).
      var tObj = whBuildSingle(sTree.asset);
      tObj.position.set(sTree.x, whGroundFeed(regionId, sTree.x, sTree.z), sTree.z);
      tObj.rotation.y = sTree.rotY;
      tObj.scale.setScalar(sTree.scale);
      group.add(tObj);
      dissolveScatter[dsScatterKey(sTree.asset, sTree.x, sTree.z)] = tObj;
      if (cullList) cullList.push({ obj: tObj, x: sTree.x, z: sTree.z });
      whFadeRegister(regionId, 'single', -1, tObj, tObj,
        whFadeSeed('scatter' + si, sTree.asset), 'scatter' + si);
    }
    // Only dsRegister's placed-prop/scatter rows reach this build callback.
    // Keep it for the existing late-load refresh, never call it from a frame.
    function splitCanopy(holder, row, seedPhase, ownedSource, geometries) {
      if (assets.isPending(row.name) || assets.isFailed(row.name)) return null;
      var mesh = dsSplitMesh(holder);
      if (!mesh) return null;
      var fraction = CFG.player.cameraPull.trunkTopFrac;
      if (!(fraction > 0 && fraction < 1 && row.h > 0)) return null;
      mesh.updateWorldMatrix(true, false);
      var matrix = mesh.matrixWorld.elements;
      // Use the actual mesh seat (loader ground alignment, sink, and row Y).
      // Only upright geometry has a constant local Y for the world plane.
      if (matrix[1] !== 0 || matrix[9] !== 0 || matrix[5] <= 0) return null;
      var splitY = (row.fy + row.h - matrix[13]) / matrix[5];
      var source = mesh.geometry;
      var geo = source.index ? source.toNonIndexed() : source;
      var attr = geo.attributes;
      var parts = null;
      if (attr.position.itemSize === 3 && attr.position.count % 3 === 0) {
        var partition = whCanopyPartition(attr.position.array, attr.normal && attr.normal.array,
          attr.uv && attr.uv.array, splitY);
        parts = dsInstallPieces(mesh, geo, partition, seedPhase, ownedSource, geometries);
        if (parts) {
          parts.fullH = row.h / fraction;
          var scaleXZ = Math.sqrt(matrix[0] * matrix[0] + matrix[10] * matrix[10]);
          parts.canopyR = Math.max(row.r, whCanopyExtent(attr.position.array, splitY) * scaleXZ);
        }
      }
      if (geo !== source) geo.dispose();
      return parts;
    }
    this.cullLists = this.cullLists || {};
    if (cullList) this.cullLists[regionId] = cullList;
    // CC-C4a: a region with scatterCellM (C) buckets each asset's instances
    // into scatterCellM grid cells: one InstancedMesh per (asset, cell) that
    // joins the cull list as ONE object at its centroid, hidden whole when the
    // player is past scatterCullM + the cell's radius (no per-instance
    // culling). A/B: one InstancedMesh per asset, frustum culling only.
    var cellM = regionCfg.scatterCellM;
    Object.keys(plan.instances).forEach(function (name) {
      var all = plan.instances[name];
      if (!cellM || !cullList) {
        whBuildInstanced(name, all).forEach(function (im) { group.add(im); });
        return;
      }
      var cells = {};
      all.forEach(function (it) {
        var key = Math.floor(it.x / cellM) + ':' + Math.floor(it.z / cellM);
        (cells[key] = cells[key] || []).push(it);
      });
      var cellNames = Object.keys(cells);
      for (var ck = 0; ck < cellNames.length; ck++) {
        var key = cellNames[ck];
        var list = cells[key], cx = 0, cz = 0, r = 0, q;
        for (q = 0; q < list.length; q++) { cx += list[q].x; cz += list[q].z; }
        cx /= list.length; cz /= list.length;
        for (q = 0; q < list.length; q++) {
          r = Math.max(r, Math.sqrt((list[q].x - cx) * (list[q].x - cx) +
            (list[q].z - cz) * (list[q].z - cz)));
        }
        var hide = regionCfg.scatterCullM + r;
        var show = regionCfg.scatterCullM * regionCfg.cullShowFrac + r;
        whBuildInstanced(name, list).forEach(function (im) {
          group.add(im);
          cullList.push({ obj: im, x: cx, z: cz, hide2: hide * hide, show2: show * show });
        });
      }
    });

    // enemies (fresh instances; dead state restored below)
    // CC-C8: + the region's lair rows (regionD.lairs: the rot mother),
    // instanced AFTER the enemy rows on the same body path, same per-index
    // dead state (the den's roster: index 0 = her)
    this.enemies[regionId] = [];
    var enemyRows = regionCfg.enemies.concat(regionCfg.lairs || []);
    for (var j = 0; j < enemyRows.length; j++) {
      var e = enemyRows[j];
      var enemy = new window.WH_Enemy(e.type, this.scene, regionId, e.x, e.z);
      // CC-C5: type -> body via CONFIG.enemy.bodyByType (was the bandit /
      // ghoul ternary); a type's bodyHeight / bodyYawDeg (wolf) override the
      // humanoid characterHeight / facing - bandit / ghoul carry neither.
      var bodyName = window.WH_Enemy.bodyNameFor(e.type);
      var eCfg = CFG.enemy[e.type] || {};
      var eBody = window.WH_ASSETS.instance(bodyName);
      var eScale = (eCfg.bodyHeight || CFG.world.characterHeight) /
        (window.WH_ASSETS.groundHeight(bodyName) || CFG.world.characterHeight);
      eBody.scale.setScalar(eScale);
      eBody.position.y = -(window.WH_ASSETS.groundMinY(bodyName) * eScale);
      // Enemy bob writes the holder position; keep the lift on one level.
      eBody.children[0].position.y += window.WH_ASSETS.groundMinY(bodyName);
      if (eCfg.bodyYawDeg) eBody.rotation.y = eCfg.bodyYawDeg * Math.PI / 180;
      enemy.setBody(eBody);
      // CC-LS1: per-enemy contact blob; radius from body meta width x scale
      if (window.WH_SHCONTACTS) window.WH_SHCONTACTS.attach(enemy,
        { bodyName: bodyName, scale: eScale });
      this.enemies[regionId].push(enemy);
      group.add(enemy.root);
    }

    // per-region persistence: dead stay dead
    var st = this.logic.stateFor(regionId);
    for (var k = 0; k < this.enemies[regionId].length; k++) {
      if (st.enemies[k] === 'dead') {
        this.enemies[regionId][k].hp = 0;
        this.enemies[regionId][k].setFsm('dead');
        this.enemies[regionId][k].deadFall = 1;
      }
    }
    // CC-C5: wolf packs DERIVED from the alive list just restored (dead rows
    // stay out), never persisted: a partial kill rebuilds around survivors
    this.packs[regionId] = window.WH_Enemy.buildPacks(this.enemies[regionId],
      regionCfg.enemies, regionId);

    // CC-H5b: hand hazards (the Tithe Vaults flame vents) hang their group
    // off this region group (disposeRegion frees it with the region)
    if (window.WH_HAZARDS) window.WH_HAZARDS.onRegionBuilt(regionId, group);
    if (window.WH_BARROWGLOW) window.WH_BARROWGLOW.onRegionBuilt(regionId, group);
    dsRegionBuilt(this, regionId,
      { objects: dissolveProps, split: splitCanopy, tinted: dissolveTinted }, dissolveScatter);

    group.visible = !hidden;
    this.scene.add(group);
    this.groups[regionId] = group;
    return group;
  };

  // Unload + dispose a region's scene contents.
  RegionManager.prototype.disposeRegion = function (regionId) {
    var group = this.groups[regionId];
    if (!group) return;
    // CC-H5b: drop the module's per-region rows (the group itself is freed
    // by the traverse below - it is a child of this region group)
    if (window.WH_HAZARDS) window.WH_HAZARDS.onRegionDisposed(regionId);
    if (window.WH_BARROWGLOW) window.WH_BARROWGLOW.onRegionDisposed(regionId);
    dsRegionDisposed(this, regionId);
    this.scene.remove(group);
    group.traverse(function (obj) {
      if (obj.isSprite && obj.name.indexOf('mist-card-') === 0) {
        obj.material.dispose(); // shared map is freed once below, not per card
      }
      if (obj.isMesh) {
        if (obj.isInstancedMesh) obj.dispose();   // Round E: instance buffer
        // Split geometry and materials are disposed once by dsRegionDisposed.
        if (obj.userData.whCanopyPiece) return;
        if (obj.geometry) obj.geometry.dispose();
        var mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach(function (m) {
          if (!m) return;
          if (m.map) m.map.dispose();
          if (m.roughnessMap) m.roughnessMap.dispose();
          if (m.normalMap) m.normalMap.dispose();
          m.dispose();
        });
      }
    });
    if (group.userData.whMistTexture) group.userData.whMistTexture.dispose();
    if (window.WH_ATMO && regionId === CFG.atmos.mistCards.regionId) {
      window.WH_ATMO.cardsBuilt = 0;
    }
    // P1-4b (4.9, FIXSPEC F2/F3): this region's registry entries go (R4: the
    // driver's next pass must not write into a disposed attribute); the
    // material CLONES and the CLONED fadeable geometries this round created
    // are freed here (the SHARED template geometry and materials are NOT).
    for (var fi = 0; fi < whFadeList.length; fi++) {
      var fe = whFadeList[fi];
      if (fe.region !== regionId) continue;
      var fbBucket = regionId + '|' + fe.tKey;
      delete whFadeBuckets[fbBucket];
      var fbp = whFadeByProp[regionId];
      if (fbp) delete fbp[fe.tKey];
      if (fe.tObj) {
        // the clone's per-clone material clones: disposed + flagged off
        // (the object itself is thrown away with the group below)
        fe.tObj.traverse(function (mo) {
          if (mo.isMesh && mo.userData.whFadeMaterial) {
            var fmats = Array.isArray(mo.material) ? mo.material : [mo.material];
            fmats.forEach(function (fm) {
              if (!fm) return;
              whFadeDisposeMaterial(fm);
              fm.dispose();
            });
            mo.material = null;
            mo.userData.whFadeMaterial = false;
          }
        });
      }
      // FIXSPEC F2: a fadeable instanced mesh (kind 'instanced') owns its
      // CLONED geometry — disposed here with its entry; templates untouched.
      if (fe.kind === 'instanced' && fe.mesh) {
        var fc = fe.mesh.userData && fe.mesh.userData.whFadeClone;
        if (fc) {
          if (fc.geo) fc.geo.dispose();
          if (fc.mat) whFadeDisposeMaterial(fc.mat);
          fe.mesh.userData.whFadeClone = null;
        }
      }
    }
    var fk2 = whFadeList.length;
    whFadeList = whFadeList.filter(function (e) { return e.region !== regionId; });
    if (fk2 !== whFadeList.length) whFadeCounters.registered -= (fk2 - whFadeList.length);
    delete this.groups[regionId];
    delete this.enemies[regionId];
    delete this.packs[regionId];        // CC-C5
    if (this.cullLists) delete this.cullLists[regionId];   // CC-C3
  };

  // CC-C3 per-frame visibility cull (C only: regions without a cull list,
  // A/B, return at once). Distance from the PLAYER (x, z) to each recorded
  // prop: visible props hide past cullDistanceM, hidden props re-show inside
  // cullDistanceM * cullShowFrac (hysteresis, no flicker at the band). Both
  // bands sit past C's fog-invisible depth (CONFIG.regionC ledger), so the
  // toggle is never seen. No allocation; no geometry rebuild.
  RegionManager.prototype.cullProps = function (regionId, x, z) {
    var list = this.cullLists && this.cullLists[regionId];
    if (!list) return;
    var cfg = DEFS.regions[regionId].cfg;
    var hide2 = cfg.cullDistanceM * cfg.cullDistanceM;
    var show = cfg.cullDistanceM * cfg.cullShowFrac, show2 = show * show;
    for (var i = 0; i < list.length; i++) {
      var c = list[i], dx = c.x - x, dz = c.z - z, d2 = dx * dx + dz * dz;
      // CC-C4a: a scatter cell carries its own bands (scatterCullM + radius)
      if (c.obj.visible) {
        if (d2 > (c.hide2 || hide2)) c.obj.visible = false;
      } else if (d2 < (c.show2 || show2)) {
        c.obj.visible = true;
      }
    }
  };

  // Main per-frame entry. Applies transition logic to live scene. Returns the
  // transition result for the caller (HUD updates etc).
  // CC-C2: with more than one neighbor the hidden (pre-warm) group and the
  // region left behind are tracked by id, not by neighborOf (single
  // neighbor: the same groups as before).
  RegionManager.prototype.disposeHiddenExcept = function (keepId) {
    var self = this;
    Object.keys(this.groups).forEach(function (rid) {
      if (rid !== keepId && rid !== self.logic.activeId && !self.groups[rid].visible) {
        self.disposeRegion(rid);
      }
    });
  };

  RegionManager.prototype.tickTransition = function (x, z) {
    var prevActiveId = this.logic.activeId;
    var result = this.logic.tickTransition(x, z);
    if (result.action === 'prewarm') {
      this.buildRegion(result.newActiveId || this.logic.prewarmedId, true);
    } else if (result.action === 'dispose') {
      // logic already cleared prewarmedId: every hidden group goes
      this.disposeHiddenExcept(null);
    } else if (result.action === 'cross') {
      // P1-3 (io/specs/P1-3-crossfade-ground-split-spec.md): the region LEFT
      // is recorded for game.js. A walked A/B gate cross defers its disposal
      // to the regionFadeTick completion (the fogged-silhouette backdrop);
      // the call site either starts the fade (no conn.door) or disposes
      // immediately (the den door keeps today's instant path).
      var oldId = prevActiveId;
      this.previousActiveId = oldId;
      // reveal the pre-warmed neighbor (instant swap: already built)
      var newGroup = this.groups[result.newActiveId];
      if (newGroup) {
        newGroup.visible = true;
      } else {
        this.buildRegion(result.newActiveId, false);
      }
      // P1-3: the group LEFT stays VISIBLE (deferred disposal in game.js);
      // a third region's stale pre-warm still goes.
      this.disposeHiddenExcept(oldId);
      this.enemies[result.newActiveId] = this.enemies[result.newActiveId] || [];
    }
    // CC-C3: the active region's prop cull (on a cross: at the mapped spot)
    this.cullProps(this.logic.activeId,
      result.mappedPos ? result.mappedPos.x : x,
      result.mappedPos ? result.mappedPos.z : z);
    return result;
  };

  // CC-C8 E-to-enter: the interact door's cross (logic.forceCross). The
  // target is built (or revealed); the region LEFT is hidden, not disposed -
  // it stays as the pre-warm the den's mouth plane walks back into. Any
  // other hidden group goes. Returns the logic result (game.js applies it
  // like a tickTransition cross).
  // P1-3 (io/specs/P1-3-crossfade-ground-split-spec.md): the left region is
  // recorded as the previousActiveId (the caller may dispose it - the
  // den-door path does). Hidden, not visible: this round leaves today's
  // door path untouched. No C/D-conn case exists on this path today.
  RegionManager.prototype.forceCross = function (conn) {
    var oldId = this.logic.activeId;
    var result = this.logic.forceCross(conn);
    var newId = result.newActiveId;
    if (this.groups[newId]) this.groups[newId].visible = true;
    else this.buildRegion(newId, false);
    if (this.groups[oldId]) this.groups[oldId].visible = false;
    this.disposeHiddenExcept(oldId);
    this.previousActiveId = oldId;
    this.enemies[newId] = this.enemies[newId] || [];
    this.cullProps(newId, result.mappedPos.x, result.mappedPos.z);
    return result;
  };

  // C3 death respawn at a camp in the OTHER region: the 'cross' swap of
  // tickTransition without walking the gate (target built or revealed, old
  // region disposed, logic re-pointed). game.js applies lighting / sky /
  // banner like a cross. Returns false when already active.
  RegionManager.prototype.switchTo = function (regionId) {
    var oldId = this.logic.activeId;
    this.previousActiveId = oldId;
    if (regionId === oldId) return false;
    this.logic.activeId = regionId;
    this.logic.prewarmedId = null;
    this.logic.buildCounts[regionId] = (this.logic.buildCounts[regionId] || 0) + 1;
    if (this.groups[regionId]) this.groups[regionId].visible = true;
    else this.buildRegion(regionId, false);
    if (this.groups[oldId]) this.disposeRegion(oldId);
    this.disposeHiddenExcept(null);     // CC-C2: no stale pre-warm of a third region
    this.enemies[regionId] = this.enemies[regionId] || [];
    return true;
  };

  // P1-3 (io/specs/P1-3-crossfade-ground-split-spec.md): the id of the
  // region LEFT by the last region swap (set by tickTransition / forceCross
  // / switchTo; the deferred-disposal + den-door dispose callers read it)
  RegionManager.prototype.getPreviousActiveId = function () {
    return this.previousActiveId != null ? this.previousActiveId : null;
  };

  // P1-3 (io/specs/P1-3-crossfade-ground-split-spec.md): clear the recorded
  // region-left id (the den-door caller reads then disposes it)
  RegionManager.prototype.clearPreviousActiveId = function () {
    this.previousActiveId = null;
  };

  RegionManager.prototype.updateEnemies =function (dt, playerPos, playerAlive, canDamagePlayer, activeId) {
    var list = this.enemies[activeId] || [];
    var boundary = { z: CFG.boundary.z };
    var self = this;
    // CC-C5: pack FSM first (patrol slots / regroup / pack aggro), then the
    // members' own updates read it this frame. A/B: no packs, a no-op.
    window.WH_Enemy.updatePacks(this.packs[activeId], dt);
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      e.update(dt, playerPos, playerAlive, canDamagePlayer, boundary, this);
    }
    // circle push-out among enemies + player
    var circles = [{ pos: playerPos, radius: CFG.player.radius }];
    for (var j = 0; j < list.length; j++) {
      if (list[j].fsm !== 'dead') circles.push({ pos: list[j].pos, radius: list[j].cfg.radius });
    }
    for (var k = 0; k < list.length; k++) {
      if (list[k].fsm === 'dead') continue;
      var others = circles.slice();
      others.splice(k + 1, 1);
      list[k].separateFrom(others, CFG.enemy.separationPush, dt);
    }
    // record dead state for persistence
    var st = this.logic.stateFor(activeId);
    for (var m = 0; m < list.length; m++) {
      // CC-AE1: raid-member corpses stay TRANSIENT - raiders are not CONFIG
      // roster rows; saving their indexes would inflate regionStates forever.
      if (list[m].fsm === 'dead' && !list[m].raidMember) st.enemies[m] = 'dead';
    }
  };

  RegionManager.prototype.getEnemies = function (activeId) {
    return this.enemies[activeId] || [];
  };

  // Debug summary for window.WH_DEBUG.
  RegionManager.prototype.debugSummary = function () {
    var self = this;
    var states = {};
    Object.keys(this.logic.regionStates).forEach(function (rid) {
      var dead = 0, total = 0;
      var list = self.enemies[rid] || [];
      total = Math.max(list.length, Object.keys(self.logic.regionStates[rid].enemies).length);
      list.forEach(function (e) { if (e.fsm === 'dead') dead++; });
      Object.keys(self.logic.regionStates[rid].enemies).forEach(function (k) {
        if (self.logic.regionStates[rid].enemies[k] === 'dead') dead = Math.max(dead, Number(k) + 1 > dead ? dead + 1 : dead);
      });
      states[rid] = { deadEnemies: dead, knownEnemies: total, crossed: self.logic.regionStates[rid].crossed };
    });
    return states;
  };

  window.WH_RegionManager = RegionManager;
  window.WH_RegionManagerLogic = RegionManagerLogic;
  window.WH_ScatterPlan = whScatterPlan;   // Round E: pure, for debug/tests
  window.WH_WallPlan = whWallPlan;         // Round F: pure, for debug/tests
  // P1-4b (4.2/4.4/4.6): the fade machinery's debug/debug-only surface. The
  // driver (player.js) reads whFadeApply + fadeHas; Testerbot/debug read the
  // counters. No new console.log in steady state (4.6 budget).
  RegionManager.prototype.whFadeApply = function (region, rowIndex, dv) {
    return whFadeApply(region, rowIndex, dv);
  };
  RegionManager.prototype.fadeHas = function (region, rowIndex) {
    var e = whFadeBuckets[region + '|' + rowIndex];
    return e !== undefined && e !== null;
  };
  RegionManager.prototype.whFadeCounters = function () {
    return whFadeCounters;
  };
  // (Testerbot harness edge, 4.4): register a target without a full region
  // build (the registry law is identical to the in-build paths).
  RegionManager.prototype.whFadeRegisterForDebug = function (region, kind, instIdx, tObj, mesh, seed, tKey) {
    return whFadeRegister(region, kind, instIdx, tObj, mesh, seed, tKey);
  };
  // C3 camp deploy clearances (js/camp.js): the same pure helpers the
  // scatter uses for the dirt path band, the gate corridor and the rim
  window.WH_RegionGeom = {
    distToPath: whDistToPath,
    roadsFor: whRoadsFor,             // CC-C4a: A's dirtPath + CFG.roads rows
    distToRoad: whDistToRoad,
    meetsCorridor: whMeetsCorridor,
    playRadius: whPlayRadius
  };
})();