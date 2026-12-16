// Lantern Row — procedural scene painting.
// One seeded painter draws both panels: the same seed replays the same
// stars, goods and crowd, so the ONLY differences are the designed ones
// from scenes.js, applied to the right panel. Panels are painted once per
// scene into offscreen canvases; play.js blits them each frame.
(function () {
  'use strict';
  var W = 560, H = 420;

  function rng(seed) {
    var s = seed * 2654435761 >>> 0;
    return function () {
      s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function circle(c, x, y, r, fill) {
    c.beginPath(); c.arc(x, y, r, 0, 6.284);
    if (fill) { c.fillStyle = fill; c.fill(); }
  }
  function glowDot(c, x, y, r, color) {
    var g = c.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,210,120,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.284); c.fill();
  }

  // ---- little objects that differences are made of -----------------------
  function drawThing(c, thing, x, y, color, alt, scale) {
    c.save(); c.translate(x, y); c.scale(scale || 1, scale || 1);
    c.lineWidth = 2; c.strokeStyle = 'rgba(20,12,30,.55)';
    if (thing === 'lantern') {
      glowDot(c, 0, 0, 34, 'rgba(255,205,110,.55)');
      c.beginPath(); c.ellipse(0, 0, 13, 16, 0, 0, 6.284); c.fillStyle = color; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-13, -6); c.quadraticCurveTo(0, -1, 13, -6);
      c.moveTo(-13, 6); c.quadraticCurveTo(0, 11, 13, 6); c.stroke();
      c.fillStyle = '#3a2745'; c.fillRect(-5, -20, 10, 5); c.fillRect(-5, 15, 10, 5);
      c.beginPath(); c.moveTo(0, 20); c.lineTo(0, 28); c.stroke();
    } else if (thing === 'cat') {
      c.fillStyle = color;
      c.beginPath(); c.ellipse(0, 8, 16, 11, 0, 0, 6.284); c.fill(); c.stroke();
      circle(c, -11, -4, 9, color); c.stroke();
      c.beginPath(); c.moveTo(-18, -10); c.lineTo(-16, -19); c.lineTo(-10, -12);
      c.moveTo(-8, -12); c.lineTo(-3, -19); c.lineTo(-2, -9); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(14, 10); c.quadraticCurveTo(26, 2, 22, -12); c.lineWidth = 4; c.strokeStyle = color; c.stroke();
      circle(c, -14, -5, 1.6, '#241c3d'); circle(c, -7, -5, 1.6, '#241c3d');
    } else if (thing === 'jar' || thing === 'bowl') {
      c.beginPath();
      if (thing === 'jar') { c.moveTo(-7, -16); c.lineTo(7, -16); c.quadraticCurveTo(16, -4, 13, 12); c.quadraticCurveTo(0, 19, -13, 12); c.quadraticCurveTo(-16, -4, -7, -16); }
      else { c.moveTo(-17, -6); c.quadraticCurveTo(0, 18, 17, -6); c.closePath(); }
      c.fillStyle = color; c.fill(); c.stroke();
      c.beginPath(); c.ellipse(0, thing === 'jar' ? -16 : -6, thing === 'jar' ? 8 : 17, 3.5, 0, 0, 6.284);
      c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-11, 2); c.quadraticCurveTo(0, 7, 11, 2); c.stroke();
    } else if (thing === 'sign') {
      c.fillStyle = '#3a2745'; c.fillRect(-2, -26, 4, 10);
      rr(c, -17, -17, 34, 36, 5); c.fillStyle = color; c.fill(); c.stroke();
      c.strokeStyle = alt ? '#fff' : '#5a2e2e'; c.lineWidth = 3;
      if (alt) { // dotted pattern variant
        c.fillStyle = '#5a2e2e';
        [[-8, -8], [8, -8], [0, 1], [-8, 10], [8, 10]].forEach(function (p) { circle(c, p[0], p[1], 3, '#5a2e2e'); });
      } else { // brush-stroke glyphs
        c.beginPath(); c.moveTo(-9, -8); c.lineTo(9, -8); c.moveTo(0, -12); c.lineTo(0, 0);
        c.moveTo(-8, 6); c.quadraticCurveTo(0, 12, 8, 6); c.stroke();
      }
    } else if (thing === 'flag') {
      c.strokeStyle = '#3a2745'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(-12, -20); c.lineTo(-12, 20); c.stroke();
      c.beginPath(); c.moveTo(-12, -20); c.quadraticCurveTo(4, -15, 18, -19);
      c.quadraticCurveTo(6, -8, -12, -4); c.closePath();
      c.fillStyle = color; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(20,12,30,.55)'; c.stroke();
      if (alt) { circle(c, 1, -13, 4.5, '#e94f4f'); }
      else { c.beginPath(); c.moveTo(-8, -18); c.quadraticCurveTo(2, -14, 13, -17); c.strokeStyle = '#fff'; c.stroke(); }
    } else if (thing === 'bird') {
      c.fillStyle = color;
      c.beginPath(); c.ellipse(0, 2, 14, 9, -0.25, 0, 6.284); c.fill(); c.stroke();
      circle(c, 12, -6, 6.5, color); c.stroke();
      c.beginPath(); c.moveTo(18, -6); c.lineTo(26, -3); c.lineTo(18, -1); c.fillStyle = '#e0a458'; c.fill();
      c.beginPath(); c.moveTo(-12, 0); c.lineTo(-24, -7); c.lineTo(-20, 4); c.closePath(); c.fillStyle = color; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-4, -2); c.quadraticCurveTo(4, -10, 10, -2); c.stroke();
      circle(c, 13, -7, 1.6, '#241c3d');
    } else if (thing === 'balloon') {
      c.beginPath(); c.ellipse(0, -8, 14, 17, 0, 0, 6.284); c.fillStyle = color; c.fill(); c.stroke();
      c.beginPath(); c.ellipse(-5, -14, 4, 7, 0.4, 0, 6.284); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill();
      c.beginPath(); c.moveTo(0, 9); c.quadraticCurveTo(-5, 18, 2, 28); c.stroke();
    } else if (thing === 'kite') {
      c.beginPath(); c.moveTo(0, -20); c.lineTo(15, 0); c.lineTo(0, 22); c.lineTo(-15, 0); c.closePath();
      c.fillStyle = color; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(0, -20); c.lineTo(0, 22); c.moveTo(-15, 0); c.lineTo(15, 0); c.stroke();
      c.beginPath(); c.moveTo(0, 22); c.quadraticCurveTo(-8, 32, -2, 40); c.stroke();
    } else if (thing === 'star') {
      glowDot(c, 0, 0, 26, 'rgba(255,240,180,.6)');
      c.beginPath();
      for (var i = 0; i < 10; i++) {
        var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? 7 : 16;
        var px = Math.cos(a) * rad, py = Math.sin(a) * rad;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fillStyle = color; c.fill(); c.stroke();
    } else if (thing === 'plant' || thing === 'flower') {
      c.beginPath(); c.moveTo(-11, 6); c.lineTo(11, 6); c.lineTo(8, 20); c.lineTo(-8, 20); c.closePath();
      c.fillStyle = '#b85c48'; c.fill(); c.stroke();
      c.strokeStyle = '#3f7f4a'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -10); c.stroke();
      if (thing === 'flower') {
        for (var k = 0; k < 6; k++) {
          var fa = k * Math.PI / 3;
          circle(c, Math.cos(fa) * 8, -14 + Math.sin(fa) * 8, 6, color);
        }
        circle(c, 0, -14, 5, '#f2c14e');
      } else {
        c.fillStyle = color;
        [[-10, -8, -0.7], [10, -10, 0.7], [0, -18, 0]].forEach(function (l) {
          c.save(); c.translate(l[0], l[1]); c.rotate(l[2]);
          c.beginPath(); c.ellipse(0, 0, 6, 12, 0, 0, 6.284); c.fill(); c.restore();
        });
      }
    } else if (thing === 'teapot' || thing === 'cup') {
      c.fillStyle = color;
      if (thing === 'teapot') {
        c.beginPath(); c.ellipse(0, 4, 16, 12, 0, 0, 6.284); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(14, 0); c.lineTo(24, -8); c.lineTo(16, 6); c.closePath(); c.fill(); c.stroke();
        c.beginPath(); c.arc(-15, 2, 7, 1.2, 5.2); c.lineWidth = 3.5; c.stroke();
        circle(c, 0, -10, 4, '#5a3a2e');
      } else {
        c.beginPath(); c.moveTo(-12, -8); c.lineTo(12, -8); c.quadraticCurveTo(10, 12, 0, 12);
        c.quadraticCurveTo(-10, 12, -12, -8); c.fill(); c.stroke();
        c.beginPath(); c.arc(14, 0, 6, -1.2, 1.4); c.lineWidth = 3; c.stroke();
        c.beginPath(); c.moveTo(-5, -14); c.quadraticCurveTo(-8, -20, -4, -25);
        c.moveTo(4, -14); c.quadraticCurveTo(1, -20, 5, -25); c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke();
      }
    } else if (thing === 'basket') {
      c.beginPath(); c.moveTo(-17, -4); c.lineTo(17, -4); c.lineTo(12, 17); c.lineTo(-12, 17); c.closePath();
      c.fillStyle = color; c.fill(); c.stroke();
      c.beginPath(); c.arc(0, -4, 14, Math.PI, 0); c.lineWidth = 3; c.stroke();
      c.lineWidth = 2;
      if (alt) { c.beginPath(); c.moveTo(-14, 4); c.lineTo(14, 4); c.moveTo(-13, 11); c.lineTo(13, 11); c.stroke(); }
      else { circle(c, -7, -8, 5, '#e94f4f'); circle(c, 3, -10, 5, '#f2a541'); circle(c, 11, -7, 5, '#7a9a3f'); }
    } else if (thing === 'umbrella') {
      c.beginPath(); c.arc(0, 2, 20, Math.PI, 0);
      c.quadraticCurveTo(10, -4, 0, 2); c.quadraticCurveTo(-10, -4, -20, 2); c.closePath();
      c.fillStyle = color; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(0, -18); c.lineTo(0, 16); c.quadraticCurveTo(0, 23, 7, 21); c.lineWidth = 3; c.stroke();
    } else if (thing === 'fish') {
      c.beginPath(); c.ellipse(0, 0, 17, 9, 0, 0, 6.284); c.fillStyle = color; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-15, 0); c.lineTo(-25, -9); c.lineTo(-25, 9); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(2, -8); c.quadraticCurveTo(8, 0, 2, 8); c.stroke();
      circle(c, 10, -2, 2, '#241c3d');
    } else if (thing === 'drum') {
      c.beginPath(); c.ellipse(0, -10, 17, 6, 0, 0, 6.284); c.fillStyle = '#f7f3e8'; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-17, -10); c.lineTo(-17, 12); c.quadraticCurveTo(0, 19, 17, 12); c.lineTo(17, -10);
      c.fillStyle = color; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-17, -2); c.lineTo(0, 8); c.lineTo(17, -2); c.strokeStyle = '#fff'; c.stroke();
    } else if (thing === 'hat') {
      c.beginPath(); c.ellipse(0, 8, 20, 6, 0, 0, 6.284); c.fillStyle = color; c.fill(); c.stroke();
      c.beginPath(); c.arc(0, 8, 12, Math.PI, 0); c.fill(); c.stroke();
      c.fillStyle = '#c94f4f'; c.fillRect(-12, 2, 24, 5);
    } else if (thing === 'clock') {
      circle(c, 0, 0, 16, color); c.stroke();
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -10); c.moveTo(0, 0); c.lineTo(7, 4);
      c.lineWidth = 3; c.strokeStyle = '#3a2745'; c.stroke();
      circle(c, 0, 0, 2.5, '#c94f4f');
    }
    c.restore();
  }

  // ---- base layers --------------------------------------------------------
  function paintSky(c, scene, rand) {
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, scene.sky[0]); g.addColorStop(0.55, scene.sky[1]); g.addColorStop(1, scene.sky[2]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (var i = 0; i < 70; i++) {
      var x = rand() * W, y = rand() * 150, r = rand() * 1.6 + 0.4;
      c.globalAlpha = 0.35 + rand() * 0.6; circle(c, x, y, r, '#fff8e0');
    }
    c.globalAlpha = 1;
    glowDot(c, 492, 52, 52, 'rgba(255,240,200,.5)');
    circle(c, 492, 52, 21, '#fdf3d0');
    circle(c, 484, 46, 17, scene.sky[1]); // crescent bite
    // distant rooftops / skyline
    c.fillStyle = scene.roof;
    var x2 = -10;
    while (x2 < W + 20) {
      var bw = 46 + rand() * 58, bh = 52 + rand() * 62, by = 196 - bh;
      c.fillRect(x2, by, bw, bh + 30);
      c.beginPath(); // tiled cap
      c.moveTo(x2 - 5, by + 4); c.quadraticCurveTo(x2 + bw / 2, by - 16, x2 + bw + 5, by + 4);
      c.lineTo(x2 + bw, by + 10); c.lineTo(x2, by + 10); c.closePath(); c.fill();
      for (var wy = by + 20; wy < 186; wy += 22) {
        for (var wx = x2 + 9; wx < x2 + bw - 8; wx += 18) {
          if (rand() > 0.45) { c.fillStyle = rand() > 0.3 ? '#ffd98a' : '#9adbe8'; c.globalAlpha = 0.55 + rand() * 0.45; c.fillRect(wx, wy, 7, 9); }
        }
      }
      c.globalAlpha = 1; c.fillStyle = scene.roof;
      x2 += bw + 4 + rand() * 10;
    }
    if (scene.backdrop === 'rooftop') { // water tanks + aerials
      c.fillStyle = scene.roof;
      c.fillRect(58, 92, 34, 26); c.beginPath(); c.moveTo(54, 94); c.lineTo(75, 78); c.lineTo(96, 94); c.closePath(); c.fill();
      c.strokeStyle = scene.roof; c.lineWidth = 3;
      c.beginPath(); c.moveTo(430, 118); c.lineTo(430, 66); c.moveTo(412, 80); c.lineTo(448, 80); c.stroke();
    }
    if (scene.backdrop === 'alley') { // tall side walls
      c.fillStyle = 'rgba(10,18,28,.55)';
      c.fillRect(0, 60, 42, 260); c.fillRect(W - 42, 60, 42, 260);
    }
  }

  function lanternString(c, scene, y, sag, count, rand) {
    c.strokeStyle = 'rgba(15,10,28,.8)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-6, y);
    c.quadraticCurveTo(W / 2, y + sag * 2, W + 6, y - 8); c.stroke();
    var cols = ['#e94f4f', '#f2a541', '#ffd166', '#37b8a6', '#f28bb4'];
    for (var i = 0; i < count; i++) {
      var t = (i + 0.5) / count;
      var x = -6 + t * (W + 12);
      var yy = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * (y - 8);
      glowDot(c, x, yy + 13, 24, 'rgba(255,205,110,.4)');
      c.beginPath(); c.moveTo(x, yy); c.lineTo(x, yy + 5); c.stroke();
      c.beginPath(); c.ellipse(x, yy + 13, 8, 9.5, 0, 0, 6.284);
      c.fillStyle = cols[Math.floor(rand() * cols.length)]; c.fill();
      c.strokeStyle = 'rgba(20,12,30,.45)'; c.lineWidth = 1.2; c.stroke();
      c.strokeStyle = 'rgba(15,10,28,.8)'; c.lineWidth = 2;
    }
  }

  function stall(c, scene, x, w, color, rand) {
    var top = 196, counter = 300;
    // posts + back curtain
    c.fillStyle = 'rgba(24,16,40,.72)'; c.fillRect(x + 8, top + 18, w - 16, counter - top - 6);
    glowDot(c, x + w / 2, top + 62, 66, 'rgba(255,205,110,.35)');
    c.fillStyle = scene.wood;
    c.fillRect(x + 4, top + 8, 7, 128); c.fillRect(x + w - 11, top + 8, 7, 128);
    // striped awning with scalloped edge
    for (var i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? '#f7f0dd' : color;
      var ax = x - 4 + i * (w + 8) / 8;
      c.beginPath();
      c.moveTo(ax, top + 16); c.lineTo(ax + (w + 8) / 8, top + 16);
      c.lineTo(ax + (w + 8) / 8 - 5, top - 14); c.lineTo(ax + 5, top - 14); c.closePath(); c.fill();
      c.beginPath(); c.arc(ax + (w + 8) / 16, top + 16, (w + 8) / 16, 0, Math.PI); c.fill();
    }
    c.strokeStyle = 'rgba(20,12,30,.4)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(x - 4, top + 16); c.lineTo(x + w + 4, top + 16); c.stroke();
    // shelves of jars and bowls
    var goods = ['#e94f4f', '#f2a541', '#37b8a6', '#f2c14e', '#c94f8a', '#7ec8e3', '#7a9a3f'];
    [top + 52, top + 82].forEach(function (sy) {
      c.fillStyle = scene.wood; c.fillRect(x + 14, sy + 12, w - 28, 5);
      for (var gx = x + 24; gx < x + w - 18; gx += 21) {
        var gc = goods[Math.floor(rand() * goods.length)];
        if (rand() > 0.5) { rr(c, gx - 6, sy - 4, 12, 16, 4); c.fillStyle = gc; c.fill(); }
        else { circle(c, gx, sy + 5, 7, gc); }
        c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(gx - 3, sy - 2, 3, 7);
      }
    });
    // counter with produce piles
    c.fillStyle = scene.wood; c.fillRect(x, counter, w, 34);
    c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x, counter, w, 5);
    for (var px = x + 20; px < x + w - 8; px += 34) {
      var pc = goods[Math.floor(rand() * goods.length)];
      circle(c, px, counter - 4, 9, pc); circle(c, px + 12, counter - 4, 9, pc); circle(c, px + 6, counter - 13, 9, pc);
      c.fillStyle = 'rgba(255,255,255,.5)'; circle(c, px + 3, counter - 16, 2.6, 'rgba(255,255,255,.6)');
    }
    // hanging sign
    rr(c, x + w / 2 - 15, top + 20, 30, 24, 4);
    c.fillStyle = '#f7f0dd'; c.fill(); c.strokeStyle = 'rgba(20,12,30,.5)'; c.stroke();
    c.strokeStyle = color; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x + w / 2 - 8, top + 29); c.lineTo(x + w / 2 + 8, top + 29);
    c.moveTo(x + w / 2, top + 25); c.lineTo(x + w / 2, top + 38); c.stroke();
  }

  function paintGround(c, scene, rand) {
    c.fillStyle = scene.ground; c.fillRect(0, 330, W, H - 330);
    if (scene.backdrop === 'bridge') {
      var g = c.createLinearGradient(0, 330, 0, H);
      g.addColorStop(0, '#2c4a7a'); g.addColorStop(1, '#16283f');
      c.fillStyle = g; c.fillRect(0, 344, W, H - 344);
      c.fillStyle = '#3a2c4a'; c.fillRect(0, 330, W, 16); // bridge deck
      for (var i = 0; i < 46; i++) { // lantern reflections
        c.globalAlpha = 0.25 + rand() * 0.5;
        c.fillStyle = ['#ffd98a', '#e94f4f', '#37b8a6'][Math.floor(rand() * 3)];
        c.fillRect(rand() * W, 352 + rand() * 58, 10 + rand() * 26, 2.5);
      }
      c.globalAlpha = 1;
    } else {
      for (var j = 0; j < 60; j++) { // cobble glints
        c.globalAlpha = 0.12 + rand() * 0.25; c.fillStyle = '#ffe9b0';
        c.beginPath(); c.ellipse(rand() * W, 338 + rand() * 74, 8 + rand() * 18, 2.5, 0, 0, 6.284); c.fill();
      }
      c.globalAlpha = 1;
    }
    // crowd silhouettes along the bottom
    var heads = 9;
    for (var k = 0; k < heads; k++) {
      var hx = 18 + k * (W - 30) / (heads - 1) + (rand() - 0.5) * 16;
      var hy = 386 + rand() * 14, hr = 13 + rand() * 5;
      c.fillStyle = scene.crowd;
      c.beginPath(); c.ellipse(hx, hy + hr + 22, hr + 9, 24, 0, Math.PI, 0); c.fill();
      circle(c, hx, hy, hr, scene.crowd);
      if (rand() > 0.55) { // hat brim
        c.beginPath(); c.ellipse(hx, hy - hr + 4, hr + 7, 4.5, 0, 0, 6.284); c.fill();
      }
      if (rand() > 0.6) glowDot(c, hx + hr + 8, hy + 6, 15, 'rgba(255,205,110,.45)');
    }
  }

  function paintPanel(scene, variant) {
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    var rand = rng(scene.seed);
    paintSky(c, scene, rand);
    lanternString(c, scene, 96, 26, 11, rand);
    stall(c, scene, 26, 158, scene.stalls[0], rand);
    stall(c, scene, 201, 158, scene.stalls[1], rand);
    stall(c, scene, 376, 158, scene.stalls[2], rand);
    lanternString(c, scene, 158, 18, 13, rand);
    paintGround(c, scene, rand);
    // designed differences on top, so they sit in the scene
    scene.diffs.forEach(function (d) {
      var right = variant === 1;
      if (d.kind === 'vanish' && right) return;
      if (d.kind === 'appear' && !right) return;
      var x = d.x + (right && d.kind === 'move' ? d.dx : 0);
      var y = d.y + (right && d.kind === 'move' ? d.dy : 0);
      var color = right && d.kind === 'recolor' ? d.b : d.a;
      var alt = right && d.kind === 'pattern';
      if (alt && d.b) color = d.a; // pattern keeps base colour, flips motif
      var scale = right && d.kind === 'resize' ? d.b : 1;
      drawThing(c, d.thing, x, y, color, alt, scale);
    });
    // soft vignette to unify the two panels
    var v = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,6,24,.34)');
    c.fillStyle = v; c.fillRect(0, 0, W, H);
    return cv;
  }

  window.LanternRow = window.LanternRow || {};
  window.LanternRow.paintPanel = paintPanel;
})();
