// BARROW-A2: forest-side door cue. The region owns the group, the flame pool owns the map.
(function () {
  'use strict';
  var cfg = window.WH_CONFIG;
  var forest = cfg.regionC.id, door = cfg.regionD.door;
  var anchor = door.interactAt, glow = door.barrowGlow;
  var game, group, cards = [], time = 0;
  var tau = 2 * Math.PI;

  function init(g) { game = g; }

  function emberTexture() {
    var first = game && game.flameCards && game.flameCards[0];
    return first && first.material && first.material.map;
  }

  function makeCard(tex, hex) {
    var sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex, color: hex, blending: THREE.AdditiveBlending,
      transparent: true, depthWrite: false
    }));
    sprite.visible = false;
    return sprite;
  }

  function onRegionBuilt(regionId, parentGroup) {
    if (regionId !== forest) return;
    var tex = emberTexture();
    if (!tex) return;
    group = new THREE.Group();
    group.name = 'wh-barrow-glow';
    group.visible = false;
    var ground = window.WH_GROUND;
    group.position.set(anchor.x, ground ? ground.heightAt(regionId, anchor.x, anchor.z) : 0, anchor.z);
    var count = glow.sparkCount + glow.veilCount;
    for (var i = 0; i < count; i++) {
      var veil = i >= glow.sparkCount;
      var sprite = makeCard(tex, glow.goldHex);
      sprite.scale.setScalar(veil ? glow.veilScale : glow.sparkScale);
      var jitter = Math.random();
      var phase = (i + jitter) * glow.phaseStep;
      var radius = glow.xzSpread * Math.sqrt(Math.random()) / 2;
      if (veil) radius *= glow.veilWidthFactor;
      cards.push({ sprite: sprite, veil: veil, phase: phase,
        x: radius * Math.cos(phase), z: radius * Math.sin(phase),
        offset: ((veil ? i - glow.sparkCount : i) + jitter) / (veil ? glow.veilCount : glow.sparkCount),
        period: glow.riseSec * (veil ? glow.veilRiseFactor : 1) });
      group.add(sprite);
    }
    parentGroup.add(group);
  }

  function update(dt, playerPos, activeRegionId) {
    if (!group) return;
    var ramp = 0;
    if (activeRegionId === forest) {
      var dist = Math.hypot(playerPos.x - anchor.x, playerPos.z - anchor.z);
      ramp = 1 - THREE.MathUtils.smoothstep(dist, glow.fadeInM, glow.radiusM);
    }
    var visible = ramp > 0;
    if (!visible && !group.visible) return;
    group.visible = visible;
    time += dt;
    var half = glow.twinkleAmp / 2;
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i], sprite = c.sprite;
      sprite.visible = visible;
      if (!visible) continue;
      var rise = (time / c.period + c.offset) % 1;
      var angle = tau * rise + c.phase;
      sprite.position.set(c.x + glow.swayM * Math.cos(angle), glow.yBase + glow.ySpread * rise,
        c.z + glow.swayM * Math.sin(angle));
      var intensity = c.veil ? glow.veilOpacity : 1 - half + half * Math.sin(tau * glow.twinkleHz * time + c.phase);
      sprite.material.opacity = glow.opacityPeak * ramp * intensity;
    }
  }

  function onRegionDisposed(regionId) {
    if (regionId !== forest || !group) return;
    // Region traversal only disposes mist sprites. Release our materials, never their shared map.
    cards.forEach(function (c) { c.sprite.material.dispose(); });
    cards.length = 0;
    group = null;
    time = 0;
  }

  window.WH_BARROWGLOW = {
    init: init, update: update,
    onRegionBuilt: onRegionBuilt, onRegionDisposed: onRegionDisposed
  };
})();
