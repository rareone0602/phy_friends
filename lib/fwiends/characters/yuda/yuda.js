/*
 * Yuda, a slate-blue wolf. Colors from examples/icon.png, the color standard; the body, the bandana and
 * the tail from waving.png and card.png, the eyes from teacup.png. The owner keeps this design, not the later one of
 * bandana.png.
 */
PhyFriends.define('yuda', {
  palette: {
    fur: '#6c7ba7', white: '#ecedf5', iris: '#414f94', blush: '#9fd6f2', glow: '#55b4ec',
    inner: '#88d5dd', edge: '#9dbfe6', cyan: '#8ae6f6', band: '#94a1d9', lilac: '#c1bff0',
  },
  eyes: { at: [33, 4], size: [16, 34], low: 'glow', split: 0.2 },
  blush: { at: [56, 29], size: [25, 13] }, // Soft sky blue: the owner's choice over the peach of the pictures.
  mouth: { ink: 'iris', fill: 'iris', tongue: 'inner' }, // Cyan inside, as in waving.png.
  marks: [
    // The white rises to a wide point between the eyes, under a line of light blue, and ends in shingles on the cheek.
    { half: [[0, -45, 1], [23, -15, 1], [16, 0], [0, 8]], fill: 'edge' },
    { half: [[0, -35, 1], [17, -12, 1], [34, -17], [56, -12], [76, -3, 1], [79, 3], [95, 9, 1], [86, 16], [100, 28, 1], [84, 35], [89, 49, 1], [72, 58], [46, 68], [0, 74]], fill: 'white' },
    { shape: 'oval', at: [30, -36], size: [21, 16], tilt: 12, fill: 'white', pair: true },
    // The chest, the forearms and the shins meet the slate in the same light blue line, as in waving.png.
    { on: 'body', half: [[0, 44], [32, 60], [37, 84], [36, 103, 1], [32, 106], [32, 119, 1], [23, 130], [0, 141]], fill: 'edge' },
    { on: 'body', half: [[0, 44], [29, 60], [33, 83], [32, 99, 1], [28, 103], [28, 115, 1], [20, 126], [0, 137]], fill: 'white' },
  ],
  ears: { at: [50, -46], tip: [90, -132], w: 80, face: 16, round: 0.42, fill: 'fur', inner: 'inner', inset: 0.32, fluff: { fill: 'fur', inset: 0.3, to: 0.28 } },
  tufts: [
    // The crest leans to his right, with a smaller spike beside it.
    { path: [[10, -60, 0], [5, -90, 4], [-8, -110, 8], [-34, -121, 10]], r: [28, 21, 11, 1] },
    { path: [[26, -66, 0], [35, -88, 2], [34, -108, 5]], r: [16, 9, 1] },
    // The ruff of the cheeks: slate behind, so that the white points before it show on paper.
    { path: [[66, -34, -8], [86, -33, -10], [105, -22, -12]], r: [17, 9, 1], pair: true },
    { path: [[72, -10, -8], [94, -7, -10], [115, 6, -12]], r: [18, 12, 1], pair: true },
    { path: [[66, 14, -8], [88, 20, -10], [106, 40, -12]], r: [21, 14, 1], pair: true },
    { path: [[62, 19, 2], [77, 22, 2], [91, 33, 0]], r: [12, 7, 1], pair: true, fill: 'white' },
    { path: [[58, 30, 4], [72, 38, 4], [84, 52, 2]], r: [14, 8, 1], pair: true, fill: 'white' },
  ],
  neck: { fill: 'cyan', hem: { line: [[0, 109, 1], [32, 89], [66, 77], [110, 71], [180, 69]], sym: true }, r: [41, 20, 35], spread: 0.06, flare: 0 },
  arms: { zones: [{ from: 0.58, fill: 'edge', teeth: 3 }, { from: 0.64, fill: 'white', teeth: 3 }] },
  legs: { zones: [{ from: 0.48, fill: 'edge', teeth: 3 }, { from: 0.54, fill: 'white', teeth: 3 }] },
  sit: { elbow: [38, 90, 24], hand: [21, 114, 41], ankle: [46, 117, 34], foot: { c: [52, 116, 40], r: [20, 17, 15] } },
  tail: {
    path: [[0, 0, 0], [36, 4, -20], [76, 0, -30], [103, -30, -28], [109, -74, -22], [122, -116, -14]], r: [9, 20, 28, 28, 20, 3],
    zones: [{ from: 0.47, to: 0.68, fill: 'band', teeth: 4 }, { from: 0.6, fill: 'lilac', teeth: 4 }],
    tufts: [{ t: 0.7, to: [31, -30, 0], r: 15, fill: 'lilac' }],
  },
  extras: [ // The bandana is knotted at the left of his neck, and its two ends stand out there.
    { on: 'body', name: 'endUp', path: [[40, 62, 2], [62, 57, 0], [92, 48, -4]], r: [5, 12, 1], fill: 'cyan', step: 7 },
    { on: 'body', name: 'endDown', path: [[40, 64, 2], [58, 74, 2], [82, 92, 0]], r: [5, 12, 1], fill: 'cyan', step: 7.5 },
    { on: 'body', name: 'knot', at: [42, 63, 6], r: [7, 7, 7], fill: 'cyanShade', step: 8 },
  ],
});
