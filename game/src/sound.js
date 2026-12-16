// Lantern Row — tiny WebAudio chimes, no audio files.
// A soft pentatonic pluck for finds (rising with each one), a low thud for
// a wrong tap, a shimmer for hints and a little arpeggio for finishing.
(function () {
  'use strict';
  var ctx = null, muted = false;
  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, at, dur, type, gain) {
    if (muted || !ensure()) return;
    var t = ctx.currentTime + at;
    var osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type || 'sine'; osc.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain || 0.16, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.05);
  }
  var SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
  window.LanternRow = window.LanternRow || {};
  window.LanternRow.sound = {
    unlock: function () { ensure(); },
    found: function (n) {
      var f = SCALE[Math.min(n, SCALE.length - 1)];
      tone(f, 0, 0.5, 'sine', 0.18); tone(f * 2, 0.02, 0.32, 'triangle', 0.07);
    },
    wrong: function () { tone(140, 0, 0.28, 'triangle', 0.16); tone(98, 0.03, 0.3, 'sine', 0.14); },
    hint: function () { tone(1318.5, 0, 0.4, 'sine', 0.1); tone(1760, 0.09, 0.45, 'sine', 0.09); },
    complete: function () {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * 0.11, 0.6, 'triangle', 0.15); });
    },
    tick: function () { tone(1568, 0, 0.08, 'sine', 0.05); },
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; }
  };
})();
