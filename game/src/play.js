// Lantern Row — game state, input, markers, timer, hints and scoring.
// Click either panel: a correct spot rings BOTH panels with a popping
// gold ring and check; a wrong spot shakes, flashes a red X and burns
// five seconds. Hints are limited, cost score, and pulse on one unfound
// difference. The clock bar drains the whole time you play.
(function () {
  'use strict';
  var LR = window.LanternRow;
  var W = LR.PANEL_W, H = LR.PANEL_H;

  var els = {}, panels = [null, null], raf = 0, lastTick = 0;
  var state = null;

  function freshState() {
    return {
      mode: 'title', // title | playing | paused | complete | victory | timeup
      sceneIndex: 0, found: [], score: 0, hintsLeft: 3,
      secondsLeft: 0, secondsTotal: 1, wrongs: 0,
      marks: [],        // {x,y,born} pop animations
      crosses: [],      // {panel,x,y,born} wrong-tap flashes
      hintIndex: -1, hintUntil: 0, shakeUntil: 0, lastWholeSecond: -1,
      stars: 0, timeBonus: 0
    };
  }

  function scene() { return LR.SCENES[state.sceneIndex]; }
  function remain() { return scene().diffs.length - state.found.length; }

  function loadScene(index, keepScore) {
    state.sceneIndex = index;
    state.found = []; state.marks = []; state.crosses = [];
    state.hintsLeft = 3; state.hintIndex = -1; state.wrongs = 0;
    state.secondsTotal = scene().seconds;
    state.secondsLeft = scene().seconds;
    state.lastWholeSecond = -1;
    if (!keepScore) state.score = 0;
    panels = [LR.paintPanel(scene(), 0), LR.paintPanel(scene(), 1)];
    syncHud();
  }

  function fmtTime(s) {
    s = Math.max(0, Math.ceil(s));
    return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
  }

  function syncHud() {
    els.sceneName.textContent = 'Scene ' + (state.sceneIndex + 1) + ' of ' + LR.SCENES.length +
      ' · ' + scene().name;
    els.place.textContent = scene().place;
    els.counter.textContent = 'Found ' + state.found.length + ' of ' + scene().diffs.length +
      ' · ' + remain() + (remain() === 1 ? ' remains' : ' remain');
    els.score.textContent = 'Score ' + state.score;
    els.clock.textContent = fmtTime(state.secondsLeft);
    els.hintBtn.textContent = 'Hint (' + state.hintsLeft + ')  [H]';
    els.hintBtn.disabled = state.hintsLeft <= 0 || state.mode !== 'playing';
    var frac = Math.max(0, Math.min(1, state.secondsLeft / state.secondsTotal));
    els.timeFill.style.width = (frac * 100).toFixed(1) + '%';
    els.timeFill.className = 'time-fill' + (state.secondsLeft <= 20 ? ' danger' : state.secondsLeft <= 45 ? ' warn' : '');
    // progress pips
    els.pips.innerHTML = scene().diffs.map(function (_, i) {
      return '<span class="pip' + (state.found.indexOf(i) >= 0 ? ' on' : '') + '"></span>';
    }).join('');
  }

  function showOverlay(html) {
    if (!html) { els.overlay.style.display = 'none'; els.overlay.innerHTML = ''; return; }
    els.overlay.innerHTML = html;
    els.overlay.style.display = 'flex';
    var btn = els.overlay.querySelector('button');
    if (btn) btn.addEventListener('click', onOverlayButton);
  }

  function titleHtml() {
    return '<div class="card"><div class="lanterns">🏮 🏮 🏮</div>' +
      '<h1>Lantern Row</h1><p class="sub">A spot-the-difference night market</p>' +
      '<p>Six stops along the row, <b>seven differences</b> hiding in each pair of panels.<br>' +
      'Click a difference in <b>either</b> panel to ring it on both. Wrong taps cost <b>5 seconds</b>.<br>' +
      'Hints pulse on one hiding spot — three per scene, <b>H</b> to use, <b>P</b> to pause.</p>' +
      '<button data-act="start">Light the first lantern →</button></div>';
  }
  function completeHtml() {
    var stars = '★★★'.slice(0, state.stars) + '☆☆☆'.slice(0, 3 - state.stars);
    var last = state.sceneIndex >= LR.SCENES.length - 1;
    return '<div class="card"><div class="stars">' + stars + '</div>' +
      '<h1>' + scene().name + ' — complete!</h1>' +
      '<p>All 7 differences found with ' + fmtTime(state.secondsLeft) + ' to spare.<br>' +
      'Time bonus <b>+' + state.timeBonus + '</b> · Score <b>' + state.score + '</b></p>' +
      '<button data-act="' + (last ? 'victory' : 'next') + '">' +
      (last ? 'See the whole row →' : 'Next: ' + LR.SCENES[state.sceneIndex + 1].name + ' →') + '</button></div>';
  }
  function victoryHtml() {
    return '<div class="card"><div class="lanterns">🏮 ✨ 🏮</div>' +
      '<h1>The whole row, spotted!</h1>' +
      '<p>All six scenes cleared — 42 differences found.<br>Final score <b>' + state.score + '</b></p>' +
      '<button data-act="again">Walk the row again</button></div>';
  }
  function timeupHtml() {
    return '<div class="card"><h1>The lanterns went out…</h1>' +
      '<p>Time ran out in ' + scene().name + ' with ' + remain() + ' still hiding.<br>' +
      'Score so far <b>' + state.score + '</b></p>' +
      '<button data-act="retry">Relight this scene</button></div>';
  }
  function pausedHtml() {
    return '<div class="card"><h1>Paused</h1><p>The market waits. ' + remain() +
      ' differences still hiding in ' + scene().name + '.</p>' +
      '<button data-act="resume">Back to the stalls</button></div>';
  }

  function onOverlayButton(ev) {
    var act = ev.currentTarget.getAttribute('data-act');
    LR.sound.unlock();
    if (act === 'start' || act === 'again') { loadScene(0, false); state.mode = 'playing'; showOverlay(null); }
    else if (act === 'next') { loadScene(state.sceneIndex + 1, true); state.mode = 'playing'; showOverlay(null); }
    else if (act === 'victory') { state.mode = 'victory'; showOverlay(victoryHtml()); }
    else if (act === 'retry') { loadScene(state.sceneIndex, true); state.mode = 'playing'; showOverlay(null); }
    else if (act === 'resume') { state.mode = 'playing'; showOverlay(null); }
    syncHud();
  }

  function finishScene() {
    state.timeBonus = Math.round(state.secondsLeft) * 5;
    state.score += state.timeBonus;
    state.stars = state.wrongs === 0 && state.hintsLeft === 3 ? 3
      : (state.wrongs <= 3 ? 2 : 1);
    state.mode = 'complete';
    LR.sound.complete();
    showOverlay(completeHtml());
    syncHud();
  }

  function useHint() {
    if (state.mode !== 'playing' || state.hintsLeft <= 0) return;
    var open = scene().diffs.map(function (_, i) { return i; })
      .filter(function (i) { return state.found.indexOf(i) < 0; });
    if (!open.length) return;
    state.hintIndex = open[Math.floor(Math.random() * open.length)];
    state.hintUntil = performance.now() + 2600;
    state.hintsLeft--;
    state.score = Math.max(0, state.score - 50);
    LR.sound.hint();
    syncHud();
  }

  function togglePause() {
    if (state.mode === 'playing') { state.mode = 'paused'; showOverlay(pausedHtml()); }
    else if (state.mode === 'paused') { state.mode = 'playing'; showOverlay(null); }
    syncHud();
  }

  function onPanelClick(panel, ev) {
    if (state.mode !== 'playing') return;
    LR.sound.unlock();
    var rect = els.canvases[panel].getBoundingClientRect();
    var x = (ev.clientX - rect.left) * W / rect.width;
    var y = (ev.clientY - rect.top) * H / rect.height;
    var hit = -1, best = 1e9;
    scene().diffs.forEach(function (d, i) {
      if (state.found.indexOf(i) >= 0) return;
      // moved differences can be clicked at either home
      [[d.x, d.y], [d.x + d.dx, d.y + d.dy]].forEach(function (p) {
        var dist = Math.hypot(x - p[0], y - p[1]);
        if (dist <= d.r + 8 && dist < best) { best = dist; hit = i; }
      });
    });
    var now = performance.now();
    if (hit >= 0) {
      state.found.push(hit);
      var d = scene().diffs[hit];
      state.marks.push({ x: d.x, y: d.y, born: now });
      state.score += 100;
      if (state.hintIndex === hit) state.hintIndex = -1;
      LR.sound.found(state.found.length - 1);
      syncHud();
      if (remain() === 0) setTimeout(finishScene, 650);
    } else {
      state.wrongs++;
      state.secondsLeft = Math.max(0, state.secondsLeft - 5);
      state.score = Math.max(0, state.score - 25);
      state.crosses.push({ panel: panel, x: x, y: y, born: now });
      state.shakeUntil = now + 320;
      LR.sound.wrong();
      syncHud();
    }
  }

  function drawMarker(c, x, y, age) {
    var pop = age < 380 ? 1 + 0.55 * Math.sin(age / 380 * Math.PI) * (1 - age / 380) : 1;
    var r = 27 * pop;
    c.save();
    c.beginPath(); c.arc(x, y, r, 0, 6.284);
    c.strokeStyle = 'rgba(255,214,90,.95)'; c.lineWidth = 4;
    c.shadowColor = 'rgba(255,190,60,.9)'; c.shadowBlur = 12; c.stroke();
    c.shadowBlur = 0;
    c.beginPath(); c.arc(x, y, r, 0, 6.284);
    c.strokeStyle = 'rgba(90,40,10,.65)'; c.lineWidth = 1.4; c.stroke();
    // check badge at the ring's shoulder
    var bx = x + r * 0.72, by = y - r * 0.72;
    c.beginPath(); c.arc(bx, by, 10, 0, 6.284);
    c.fillStyle = '#37b873'; c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.stroke();
    c.beginPath(); c.moveTo(bx - 5, by); c.lineTo(bx - 1.5, by + 4); c.lineTo(bx + 5.5, by - 4.5);
    c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke();
    c.restore();
  }

  function drawFrame(now) {
    var shake = now < state.shakeUntil
      ? Math.sin(now / 28) * 4 * (state.shakeUntil - now) / 320 : 0;
    els.stage.style.transform = shake ? 'translateX(' + shake.toFixed(1) + 'px)' : '';
    for (var p = 0; p < 2; p++) {
      var c = els.canvases[p].getContext('2d');
      c.clearRect(0, 0, W, H);
      if (panels[p]) c.drawImage(panels[p], 0, 0);
      state.marks.forEach(function (m) { drawMarker(c, m.x, m.y, now - m.born); });
      if (state.hintIndex >= 0 && now < state.hintUntil) {
        var d = scene().diffs[state.hintIndex];
        var pulse = 30 + Math.sin(now / 160) * 7;
        c.save();
        c.beginPath(); c.arc(d.x, d.y, pulse, 0, 6.284);
        c.strokeStyle = 'rgba(126,200,227,.95)'; c.lineWidth = 3.5;
        c.setLineDash([8, 6]); c.lineDashOffset = -now / 40;
        c.shadowColor = 'rgba(126,200,227,.9)'; c.shadowBlur = 10; c.stroke();
        c.restore();
      }
      state.crosses = state.crosses.filter(function (cr) { return now - cr.born < 650; });
      state.crosses.forEach(function (cr) {
        if (cr.panel !== p) return;
        var a = 1 - (now - cr.born) / 650;
        c.save(); c.globalAlpha = a;
        c.strokeStyle = '#ff4d4d'; c.lineWidth = 5; c.lineCap = 'round';
        c.beginPath();
        c.moveTo(cr.x - 13, cr.y - 13); c.lineTo(cr.x + 13, cr.y + 13);
        c.moveTo(cr.x + 13, cr.y - 13); c.lineTo(cr.x - 13, cr.y + 13);
        c.stroke(); c.restore();
      });
    }
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    var dt = Math.min(0.1, (now - lastTick) / 1000 || 0);
    lastTick = now;
    if (state.mode === 'playing') {
      state.secondsLeft -= dt;
      var whole = Math.ceil(state.secondsLeft);
      if (whole !== state.lastWholeSecond) {
        state.lastWholeSecond = whole;
        if (whole <= 10 && whole > 0) LR.sound.tick();
        syncHud();
      } else {
        var frac = Math.max(0, state.secondsLeft / state.secondsTotal);
        els.timeFill.style.width = (frac * 100).toFixed(1) + '%';
      }
      if (state.secondsLeft <= 0) {
        state.secondsLeft = 0; state.mode = 'timeup';
        showOverlay(timeupHtml()); syncHud();
      }
    }
    drawFrame(now);
  }

  // Demo entry for screenshots: jump straight into a mid-game state.
  function applyDemo(q) {
    var si = Math.max(0, Math.min(LR.SCENES.length - 1, parseInt(q.get('scene') || '1', 10) - 1));
    loadScene(si, false);
    state.score = parseInt(q.get('score') || '0', 10) || 0;
    var foundN = Math.max(0, Math.min(7, parseInt(q.get('found') || '0', 10) || 0));
    var now = performance.now();
    for (var i = 0; i < foundN; i++) {
      state.found.push(i);
      state.marks.push({ x: scene().diffs[i].x, y: scene().diffs[i].y, born: now - 900 });
    }
    if (q.get('time')) state.secondsLeft = parseFloat(q.get('time'));
    state.mode = 'playing';
    if (q.get('hint') === '1' && foundN < 7) {
      state.hintIndex = foundN; state.hintUntil = now + 60000; state.hintsLeft = 2;
    }
    if (q.get('complete') === '1') {
      state.found = scene().diffs.map(function (_, i) { return i; });
      state.marks = scene().diffs.map(function (d) { return { x: d.x, y: d.y, born: now - 900 }; });
      state.stars = 3; state.timeBonus = 420; state.score += 420;
      state.mode = 'complete'; showOverlay(completeHtml());
    } else if (q.get('victory') === '1') {
      state.mode = 'victory'; showOverlay(victoryHtml());
    } else if (q.get('title') === '1') {
      state.mode = 'title'; showOverlay(titleHtml());
    } else {
      showOverlay(null);
    }
    syncHud();
  }

  LR.startGame = function (q) {
    ['sceneName', 'place', 'counter', 'score', 'clock', 'pips', 'timeFill', 'hintBtn', 'overlay', 'stage']
      .forEach(function (id) { els[id] = document.getElementById(id); });
    els.canvases = [document.getElementById('panelA'), document.getElementById('panelB')];
    state = freshState();
    els.canvases.forEach(function (cv, p) {
      cv.addEventListener('click', function (ev) { onPanelClick(p, ev); });
    });
    els.hintBtn.addEventListener('click', useHint);
    document.getElementById('pauseBtn').addEventListener('click', togglePause);
    document.getElementById('muteBtn').addEventListener('click', function (ev) {
      ev.currentTarget.textContent = LR.sound.toggleMute() ? '🔇' : '🔊';
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'h' || ev.key === 'H') useHint();
      else if (ev.key === 'p' || ev.key === 'P' || ev.key === 'Escape') togglePause();
    });
    if (q && (q.get('scene') || q.get('title') || q.get('victory'))) applyDemo(q);
    else { loadScene(0, false); state.mode = 'title'; showOverlay(titleHtml()); syncHud(); }
    lastTick = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  };
})();
