/*
 * jiaoyue, a lavender dog with a white face and chest, gray brow dots and a big purple tail with a white end. Color
 * standard: examples/PENUP_20261001_192151.png; the closed eyes are from examples/work_9.png. The pale lavender, blue
 * and gray are deepened so that they hold on paper, and the white is a cool one, tinted with the fur's own hue, so that
 * it stands off the warm paper.
 * Owner's and phy's wish: the beaded clip on the left ear is left out.
 */
PhyFriends.define('jiaoyue', {
  palette: {
    fur: '#d8cdf0', white: '#ebe8f5', iris: '#62bfec', blush: '#f9bed1', ear: '#c5b7ec',
    inner: '#aa98e9', purple: '#9484ca', brow: '#a9a7b4', toe: '#bbb2d2', lash: '#4e3c50', tongue: '#ff4360',
  },
  eyes: { at: [33, 4], size: [16, 35], fill: 'lash', low: 'iris', split: -0.3, stroke: 'lash' },
  blush: { at: [57, 29], size: [24, 13] }, // The pictures draw none; phy's approved drawing gives this soft pink.
  mouth: { at: [0, 30], tongue: 'tongue' },
  marks: [
    { half: [[0, 9], [11, 4], [20, -8], [36, -17], [54, -12], [72, 1, 1], [70, 12], [72, 25], [78, 38, 1], [54, 50], [0, 57]], fill: 'white' },
    { shape: 'oval', at: [31, -34], size: [16, 12], tilt: -24, fill: 'brow', pair: true },
    // The toes, two short strokes on each paw, as both pictures draw them.
    ...[['hand', 12], ['hand', 22], ['foot', 45], ['foot', 55]].map(([on, x]) => ({ on, when: 'sit', shape: 'line', points: [[x, 120], [x, 128]], width: 2.8, fill: 'toe' })),
    { on: 'neck', half: [[0, 50], [33, 50], [43, 62], [40, 82, 1], [28, 78], [21, 92, 1], [12, 86], [0, 102, 1]], fill: 'white' },
  ],
  // Broad at the root and round at the tip, with ragged fur in the opening, as in both pictures.
  ears: { at: [50, -50], tip: [90, -140], w: 82, face: 20, round: 0.78, fill: 'ear', inner: 'inner', inset: 0.36, fluff: { fill: 'ear', to: 0.3 } },
  tufts: [
    // Four broad locks stand up on the crown, and two big ones stand out from each cheek.
    { path: [[-30, -60, 6], [-36, -76, 9], [-45, -91, 10]], r: [20, 12, 5, 1] },
    { path: [[-14, -60, 6], [-14, -84, 9], [-8, -108, 10]], r: [26, 17, 7, 1] },
    { path: [[9, -60, 6], [14, -82, 9], [23, -103, 10]], r: [25, 16, 7, 1] },
    { path: [[32, -58, 4], [40, -74, 7], [52, -89, 8]], r: [19, 12, 5, 1] },
    { path: [[60, -12, -8], [82, -15, -10], [101, -13, -12]], r: [22, 14, 6, 1], pair: true },
    { path: [[58, 10, -8], [84, 15, -9], [107, 24, -10]], r: [26, 18, 8, 1], pair: true },
  ],
  // The ruff is lavender round the back and sides, with the white bib in front that ends in a point, as in the seated picture.
  neck: { fill: 'fur', flare: 1, spread: 0.14, skirt: 0.8, hem: { tips: [[0, 102], [32, 95], [64, 94], [98, 90], [138, 88]], sym: true, depth: 11, back: 88 }, c: [0, 58, -3], r: [49, 20, 32] },
  // The forelegs stand side by side in front, between the hind feet.
  sit: { elbow: [26, 92, 28], hand: [17, 119, 38], knee: [42, 112, 20], ankle: [47, 117, 34], foot: { c: [50, 120, 36], r: [17, 13, 16] } },
  body: { build: [1.1, 1, 1.05] },
  arms: { r: [12, 15], zones: [{ from: 0.74, fill: 'white' }] },
  legs: { foot: 'white', zones: [{ from: 0.78, fill: 'white', teeth: 3 }] },
  // It rises behind the right hip (the viewer's left), as in both pictures.
  tail: {
    fill: 'purple', path: [[0, 0, 0], [-48, 2, -20], [-90, -28, -29], [-106, -78, -25], [-110, -116, -20], [-112, -152, -14]], r: [9, 24, 33, 30, 18, 1.5],
    zones: [{ from: 0.5, fill: 'white', teeth: 4, grow: 1.5 }],
    tufts: [{ t: 0.25, to: [-40, 17, 0], r: 15 }, { t: 0.36, to: [-42, 12, 0], r: 17 }, { t: 0.72, to: [28, -34, 4], r: 14, fill: 'white' }, { t: 0.78, to: [-25, -30, 0], r: 12, fill: 'white' }],
  },
});
