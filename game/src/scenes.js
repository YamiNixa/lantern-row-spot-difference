// Lantern Row — scene catalogue.
// Every scene shares one market skeleton (sky, rooftops, three stalls,
// lantern strings, crowd) so the two panels always read as the same place,
// while palette, backdrop and props give each stop its own mood.
// A difference is pure data: where it sits, how big its click target is,
// which little object is involved, and how the right-hand panel changes it.
//   vanish  object is only in the left panel
//   appear  object is only in the right panel
//   recolor object is in both, wearing a different colour on the right
//   move    object is in both, shifted on the right
//   resize  object is in both, bigger or smaller on the right
//   pattern object is in both, its pattern flips on the right
(function () {
  'use strict';

  function diff(x, y, r, kind, thing, a, b, dx, dy) {
    return { x: x, y: y, r: r, kind: kind, thing: thing, a: a, b: b, dx: dx || 0, dy: dy || 0 };
  }

  var SCENES = [
    {
      name: 'Dusk Market', place: 'Lantern Row, first lamps', backdrop: 'market', seed: 11, seconds: 170,
      sky: ['#2b2350', '#6b3560', '#e07856'], roof: '#241c3d', ground: '#3a2745',
      stalls: ['#c94f4f', '#2e8b8b', '#e0a458'], wood: '#5a3a2e', glow: '#ffd98a', crowd: '#1d1533',
      diffs: [
        diff(86, 64, 30, 'recolor', 'lantern', '#e94f4f', '#37b8a6'),
        diff(424, 58, 28, 'vanish', 'bird', '#f4e3c2'),
        diff(150, 238, 30, 'recolor', 'sign', '#f2c14e', '#7ec8e3'),
        diff(292, 286, 30, 'appear', 'cat', '#f0e6da'),
        diff(420, 224, 30, 'resize', 'jar', '#b565d8', null, 0, 0),
        diff(196, 330, 30, 'move', 'basket', '#d9903f', null, 34, 0),
        diff(512, 150, 28, 'pattern', 'flag', '#e94f4f', '#f7f3e8')
      ]
    },
    {
      name: 'Tea House Alley', place: 'Steam, porcelain, quiet talk', backdrop: 'alley', seed: 23, seconds: 160,
      sky: ['#16283f', '#27506b', '#7fb0a5'], roof: '#12202f', ground: '#24343a',
      stalls: ['#3f7f6a', '#b85c48', '#d9b166'], wood: '#4a3428', glow: '#ffe9b0', crowd: '#101c26',
      diffs: [
        diff(120, 92, 28, 'vanish', 'lantern', '#ffd166'),
        diff(330, 58, 28, 'appear', 'star', '#fff3c4'),
        diff(88, 262, 30, 'recolor', 'teapot', '#e8e3d8', '#c94f6d'),
        diff(262, 214, 30, 'pattern', 'sign', '#f7f3e8', '#2e8b8b'),
        diff(438, 278, 30, 'move', 'cup', '#7ec8e3', null, -36, 6),
        diff(502, 176, 28, 'recolor', 'plant', '#4caf7d', '#e07856'),
        diff(196, 344, 30, 'vanish', 'cat', '#2b2b3a')
      ]
    },
    {
      name: 'River Bridge Stalls', place: 'Reflections under the arch', backdrop: 'bridge', seed: 37, seconds: 155,
      sky: ['#1b2a5e', '#3d4a8a', '#c96f8a'], roof: '#1a2145', ground: '#22355c',
      stalls: ['#e07a4f', '#4f7fc9', '#c94f8a'], wood: '#51362c', glow: '#ffd98a', crowd: '#141c3d',
      diffs: [
        diff(70, 140, 28, 'appear', 'kite', '#f2c14e'),
        diff(250, 74, 28, 'recolor', 'lantern', '#f7f3e8', '#e94f4f'),
        diff(150, 286, 30, 'vanish', 'fish', '#7ec8e3'),
        diff(368, 240, 30, 'resize', 'umbrella', '#c94f4f', null, 0, 0),
        diff(478, 300, 30, 'recolor', 'jar', '#37b8a6', '#f2c14e'),
        diff(292, 168, 28, 'move', 'flag', '#37b8a6', null, 0, 30),
        diff(96, 352, 30, 'pattern', 'basket', '#d9903f', '#8a5a2b')
      ]
    },
    {
      name: 'Rooftop Festival', place: 'Drums above the sleeping streets', backdrop: 'rooftop', seed: 41, seconds: 150,
      sky: ['#241447', '#5b2a6e', '#e05a7a'], roof: '#1c1038', ground: '#33204d',
      stalls: ['#e94f7a', '#f2a541', '#5a6ee0'], wood: '#5a3a2e', glow: '#ffe9b0', crowd: '#180d30',
      diffs: [
        diff(452, 66, 28, 'vanish', 'balloon', '#e94f7a'),
        diff(140, 58, 28, 'recolor', 'star', '#fff3c4', '#7ec8e3'),
        diff(96, 250, 30, 'resize', 'drum', '#c94f4f', null, 0, 0),
        diff(282, 224, 30, 'appear', 'flower', '#f28bb4'),
        diff(424, 262, 30, 'recolor', 'sign', '#37b8a6', '#f2c14e'),
        diff(206, 336, 30, 'move', 'hat', '#f2a541', null, 38, -4),
        diff(520, 170, 28, 'vanish', 'lantern', '#ffd166')
      ]
    },
    {
      name: 'Spice Bazaar', place: 'Saffron, chilli and cedar smoke', backdrop: 'bazaar', seed: 53, seconds: 145,
      sky: ['#33183d', '#7a2e4a', '#e08a4f'], roof: '#2a1230', ground: '#40263a',
      stalls: ['#d94f30', '#e0a458', '#7a9a3f'], wood: '#5f3b26', glow: '#ffd98a', crowd: '#22102a',
      diffs: [
        diff(104, 78, 28, 'pattern', 'flag', '#e0a458', '#7a2e4a'),
        diff(386, 62, 28, 'appear', 'bird', '#f4e3c2'),
        diff(168, 272, 30, 'recolor', 'bowl', '#c94f4f', '#37b8a6'),
        diff(316, 300, 30, 'vanish', 'jar', '#e0a458'),
        diff(462, 216, 30, 'move', 'plant', '#7a9a3f', null, -34, 0),
        diff(76, 338, 30, 'resize', 'basket', '#d9903f', null, 0, 0),
        diff(250, 196, 28, 'recolor', 'lantern', '#e94f4f', '#f7f3e8')
      ]
    },
    {
      name: 'Dawn Closing', place: 'Last bowls before the shutters', backdrop: 'dawn', seed: 67, seconds: 140,
      sky: ['#3a4a7a', '#c97a6a', '#f7c873'], roof: '#2c3352', ground: '#4a3a4a',
      stalls: ['#b85c6a', '#5a8a7a', '#d9a45a'], wood: '#5a4030', glow: '#fff0c0', crowd: '#262a45',
      diffs: [
        diff(486, 84, 28, 'recolor', 'balloon', '#7ec8e3', '#e94f7a'),
        diff(128, 116, 28, 'vanish', 'kite', '#f28bb4'),
        diff(220, 252, 30, 'appear', 'teapot', '#e8e3d8'),
        diff(356, 286, 30, 'pattern', 'sign', '#f2c14e', '#b85c6a'),
        diff(92, 306, 30, 'move', 'cat', '#f0e6da', null, 36, 0),
        diff(448, 330, 30, 'recolor', 'flower', '#e94f4f', '#f7f3e8'),
        diff(290, 150, 28, 'resize', 'clock', '#f7f3e8', null, 0, 0)
      ]
    }
  ];

  // resize differences carry their scale in b (right panel multiplier).
  SCENES.forEach(function (scene) {
    scene.diffs.forEach(function (d) {
      if (d.kind === 'resize') d.b = 1.55;
    });
  });

  window.LanternRow = window.LanternRow || {};
  window.LanternRow.SCENES = SCENES;
  window.LanternRow.PANEL_W = 560;
  window.LanternRow.PANEL_H = 420;
})();
