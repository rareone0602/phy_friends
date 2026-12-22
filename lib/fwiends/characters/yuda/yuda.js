/*
 * Yuda, a slate-blue wolf. Colors from examples/icon.png, the color standard; the body, the bandana, the pads and
 * the tail from waving.png and card.png, the eyes from teacup.png. The white and the lilac are a step deeper than
 * theirs, to hold on paper. The owner keeps this design, not the later one of bandana.png.
 */
PhyFriends.define('yuda', {
  palette: {
    fur: '#6c7ba7', white: '#ecedf5', iris: '#4e5691', blush: '#9fd6f2', glow: '#74d6f7',
    inner: '#88d5dd', edge: '#97b4ce', cyan: '#97efff', band: '#a0b3ea', lilac: '#cfcefb',
  },
  eyes: { at: [33, 4], size: [16, 34], low: 'glow', split: 0.2 },
  blush: { at: [56, 29], size: [25, 13] }, // Soft sky blue: the owner's choice over the peach of the pictures.
  mouth: { ink: 'iris', fill: 'iris', tongue: 'cyan' }, // Cyan inside, as in waving.png.
  marks: [
    // The white rises to a wide point between the eyes, just below the brows, under a line of light blue. Its cheeks go
    // on round the side, so that their fur is white at the outline.
    { half: [[0, -37, 1], [22, -14, 1], [16, 0], [0, 8]], fill: 'edge' },
    { half: [[0, -28, 1], [17, -11, 1], [34, -17], [58, -11], [80, 4], [96, 14], [104, 40], [86, 56], [44, 62], [0, 62]], fill: 'white' },
    { shape: 'oval', at: [32, -38], size: [23, 17], tilt: -14, fill: 'white', pair: true }, // The outer ends are the higher.
    // The pads of his paws are cyan. A seated friend shows them on its soles.
    { on: 'foot', when: 'sit', shape: 'oval', at: [55, 122], size: [17, 12], fill: 'inner' },
    ...[[44, 112, -20], [54.5, 107.5, 0], [65, 112, 20]].map(([x, y, tilt]) => ({ on: 'foot', when: 'sit', shape: 'oval', at: [x, y], size: [6.6, 8], tilt, fill: 'inner' })),
    // The chest, the forearms and the shins meet the slate in the same light blue line, as in waving.png.
    { on: 'body', half: [[0, 44], [28, 60], [33, 76], [35, 88, 1], [34, 93], [42, 104, 1], [40, 110], [43, 121, 1], [28, 132], [0, 141]], fill: 'edge' },
    { on: 'body', half: [[0, 44], [24, 60], [29, 76], [31, 86, 1], [30, 91], [37, 101, 1], [35, 107], [38, 117, 1], [25, 128], [0, 137]], fill: 'white' },
  ],
  ears: { at: [46, -50], tip: [78, -130], w: 74, face: 16, round: 0.5, fill: 'fur', inner: 'inner', inset: 0.32, fluff: { fill: 'fur', inset: 0.3, to: 0.28 } },
  tufts: [
    // One broad crest leans to his right, and a lock of the same hair lies over the root of his right ear.
    { path: [[15, -56, 0], [4, -92, 6], [-33, -122, 10]], r: [33, 21, 1] },
    { path: [[-30, -52, 14], [-57, -70, 3], [-93, -69, -8]], r: [19, 13, 1] },
    // The ruff is slate down to the eyes, and white on the cheeks below them.
    { path: [[66, -34, -8], [84, -34, -10], [101, -27, -12]], r: [17, 9, 1], pair: true },
    { path: [[72, -12, -8], [91, -11, -10], [108, -3, -12]], r: [17, 11, 1], pair: true },
    { path: [[72, 2, -10], [88, 5, -12], [103, 15, -14]], r: [13, 9, 1], pair: true },
    { path: [[68, 17, 4], [86, 21, 0], [103, 31, -4]], r: [13, 9, 1], pair: true, fill: 'white' },
    { path: [[55, 32, 12], [73, 38, 6], [87, 49, 2]], r: [16, 10, 1], pair: true, fill: 'white' },
  ],
  neck: { fill: 'cyan', hem: { line: [[0, 104, 1], [36, 83], [72, 68], [110, 65], [180, 65]], sym: true }, r: [41, 20, 35], spread: 0.06, flare: 0,
    bands: [{ from: 44, to: { line: [[0, 65], [60, 59], [180, 57]], sym: true }, fill: 'cyanShade' }] },
  arms: { zones: [{ from: 0.61, fill: 'edge', teeth: 3 }, { from: 0.67, fill: 'white', teeth: 3 }] },
  legs: { zones: [{ from: 0.62, fill: 'edge', teeth: 3 }, { from: 0.68, fill: 'white', teeth: 3 }] },
  // Seated, the elbow is low and forward and the hip wide, so that the slate of the forelegs shows above the white paws and no thigh between them.
  sit: { elbow: [38, 100, 41], hand: [20, 116, 42], hip: [33, 110, 2], knee: [44, 112, 20], ankle: [46, 117, 34], foot: { c: [52, 116, 40], r: [20, 17, 15] } },
  tail: {
    path: [[0, -6, 0], [34, -4, -20], [72, -10, -30], [102, -44, -28], [109, -96, -22], [101, -156, -14]], r: [9, 18, 27, 28, 16, 1],
    zones: [{ from: 0.5, to: 0.7, fill: 'band', teeth: 4, grow: 1.8 }, { from: 0.62, fill: 'lilac', teeth: 4, grow: 1.8 }],
    tufts: [{ t: 0.7, to: [31, -30, 0], r: 15, fill: 'lilac' }, { t: 0.95, to: [-9, -25, 0], r: 6, fill: 'lilac' }],
  },
  extras: [ // The bandana is knotted at the left of his neck, and its two ends stand out there.
    { on: 'body', name: 'endUp', path: [[40, 62, 2], [66, 60, 2], [102, 63, -2]], r: [5, 12, 1], fill: 'cyan', step: 7 },
    { on: 'body', name: 'endDown', path: [[40, 64, 2], [62, 71, 0], [87, 84, -4]], r: [5, 9, 1], fill: 'cyan', step: 7.5 },
    { on: 'body', name: 'knot', at: [42, 63, 6], r: [7, 7, 7], fill: 'cyanShade', step: 8 },
  ],
});
