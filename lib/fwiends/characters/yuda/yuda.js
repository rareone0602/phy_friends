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
    // The white rises to a wide point between the eyes, under a line of light blue, and ends in shingles on the cheek, the first a point beside the eye.
    { half: [[0, -45, 1], [23, -15, 1], [16, 0], [0, 8]], fill: 'edge' },
    { half: [[0, -35, 1], [17, -12, 1], [34, -17], [58, -11], [83, 2, 1], [80, 8, 1], [87, 17, 1], [80, 22, 1], [84, 32, 1], [75, 37, 1], [74, 44, 1], [60, 48], [38, 53], [0, 55]], fill: 'white' },
    { shape: 'oval', at: [30, -36], size: [21, 16], tilt: 12, fill: 'white', pair: true },
    // The chest, the forearms and the shins meet the slate in the same light blue line, as in waving.png.
    { on: 'body', half: [[0, 44], [32, 60], [45, 76], [52, 87, 1], [47, 92], [51, 104, 1], [43, 109], [43, 121, 1], [28, 132], [0, 141]], fill: 'edge' },
    { on: 'body', half: [[0, 44], [29, 60], [41, 76], [47, 85, 1], [42, 90], [46, 101, 1], [38, 106], [38, 117, 1], [25, 128], [0, 137]], fill: 'white' },
  ],
  ears: { at: [46, -50], tip: [78, -130], w: 74, face: 16, round: 0.5, fill: 'fur', inner: 'inner', inset: 0.32, fluff: { fill: 'fur', inset: 0.3, to: 0.28 } },
  tufts: [
    // The crest leans to his right, with a smaller spike beside it.
    { path: [[12, -58, 0], [3, -84, 4], [-13, -107, 8], [-38, -127, 10]], r: [30, 23, 14, 1] },
    { path: [[31, -60, 0], [32, -88, 2], [23, -115, 5]], r: [18, 11, 1] },
    // The ruff of the cheeks: a slate lock behind each white point, which would be lost on paper.
    { path: [[66, -34, -8], [84, -33, -10], [101, -23, -12]], r: [17, 9, 1], pair: true },
    { path: [[72, -10, -8], [92, -7, -10], [110, 5, -12]], r: [18, 12, 1], pair: true },
    { path: [[66, 12, -8], [87, 18, -10], [105, 33, -12]], r: [20, 13, 1], pair: true },
    { path: [[56, 26, -12], [74, 37, -13], [90, 53, -14]], r: [18, 12, 1], pair: true },
    { path: [[56, 27, 28], [75, 25, 16], [94, 30, 0]], r: [8, 6, 1], pair: true, fill: 'white' },
    { path: [[52, 29, 26], [68, 34, 16], [81, 46, 4]], r: [10, 8, 1], pair: true, fill: 'white' },
  ],
  neck: { fill: 'cyan', hem: { line: [[0, 104, 1], [36, 83], [72, 68], [110, 65], [180, 65]], sym: true }, r: [41, 20, 35], spread: 0.06, flare: 0,
    bands: [{ from: 44, to: { line: [[0, 65], [60, 59], [180, 57]], sym: true }, fill: 'cyanShade' }] },
  arms: { zones: [{ from: 0.61, fill: 'edge', teeth: 3 }, { from: 0.67, fill: 'white', teeth: 3 }] },
  legs: { zones: [{ from: 0.62, fill: 'edge', teeth: 3 }, { from: 0.68, fill: 'white', teeth: 3 }] },
  // Seated, the elbow is low and forward and the hip wide, so that the slate of the forelegs shows above the white paws and no thigh between them.
  sit: { elbow: [38, 100, 41], hand: [20, 116, 42], hip: [33, 110, 2], knee: [44, 112, 20], ankle: [46, 117, 34], foot: { c: [52, 116, 40], r: [20, 17, 15] } },
  tail: {
    path: [[0, -6, 0], [34, -4, -20], [72, -10, -30], [102, -44, -28], [109, -96, -22], [101, -156, -14]], r: [9, 18, 27, 28, 16, 1],
    zones: [{ from: 0.47, to: 0.68, fill: 'band', teeth: 4, grow: 1.8 }, { from: 0.6, fill: 'lilac', teeth: 4, grow: 1.8 }],
    tufts: [{ t: 0.7, to: [31, -30, 0], r: 15, fill: 'lilac' }, { t: 0.95, to: [-9, -25, 0], r: 6, fill: 'lilac' }],
  },
  extras: [ // The bandana is knotted at the left of his neck, and its two ends stand out there.
    { on: 'body', name: 'endUp', path: [[40, 62, 2], [64, 60, 0], [97, 57, -4]], r: [5, 12, 1], fill: 'cyan', step: 7 },
    { on: 'body', name: 'endDown', path: [[40, 64, 2], [57, 77, 2], [78, 98, 0]], r: [5, 12, 1], fill: 'cyan', step: 7.5 },
    { on: 'body', name: 'knot', at: [42, 63, 6], r: [7, 7, 7], fill: 'cyanShade', step: 8 },
  ],
});
