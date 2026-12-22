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
  // A pup's head, as in icon.png: wide and round, with full cheeks, a soft chin and a short snout.
  head: { r: [88, 68, 74], cheeks: 0.08, cheekY: 0.42, jaw: 0.04, flat: 0.45, muzzle: { out: 0.2, w: 0.34, h: 0.26, y: 0.48, blunt: 0.4 } },
  eyes: { at: [33, 6], size: [16, 34], low: 'glow', split: 0.2 },
  blush: { at: [53, 30], size: [23, 13] }, // Soft sky blue: the owner's choice over the peach of the pictures.
  mouth: { at: [0, 30.5], ink: 'iris', fill: 'iris', tongue: 'cyan' }, // Cyan inside, as in waving.png.
  marks: [
    // The white rises to a low, wide point between the eyes, with a line of light blue as broad all along both of its
    // slopes. Its cheeks go on round the side, so that their fur is white at the outline.
    { half: [[0, -40, 1], [28, -14, 1], [20, -6], [0, 0]], fill: 'edge' },
    { half: [[0, -31, 1], [20, -13, 1], [36, -15], [58, -12], [82, -5], [100, 0], [118, 7, 1], [105, 13], [122, 25, 1], [105, 32], [110, 46, 1], [90, 52], [52, 62], [0, 66]], fill: 'white' },
    { shape: 'oval', at: [32, -41], size: [24, 18], tilt: -14, fill: 'white', pair: true }, // The outer ends are the higher.
    // The pads of his paws are cyan. A seated friend shows them on its soles.
    { on: 'foot', when: 'sit', shape: 'oval', at: [55, 122], size: [17, 12], fill: 'inner' },
    ...[[44, 112, -20], [54.5, 107.5, 0], [65, 112, 20]].map(([x, y, tilt]) => ({ on: 'foot', when: 'sit', shape: 'oval', at: [x, y], size: [6.6, 8], tilt, fill: 'inner' })),
    // The chest, the forearms and the shins meet the slate in the same light blue line, as in waving.png.
    { on: 'body', half: [[0, 44], [28, 60], [33, 76], [35, 88, 1], [34, 93], [42, 104, 1], [40, 110], [43, 121, 1], [28, 132], [0, 141]], fill: 'edge' },
    { on: 'body', half: [[0, 44], [24, 60], [29, 76], [31, 86, 1], [30, 91], [37, 101, 1], [35, 107], [38, 117, 1], [25, 128], [0, 137]], fill: 'white' },
  ],
  // Set wide and leaning outwards. The fur in them grows in steps from the side of the crown.
  ears: { at: [50, -46], tip: [95, -126], w: 82, face: 16, round: 0.4, fill: 'fur', inner: 'inner', inset: 0.3, fluff: { fill: 'fur', inset: 0.3, to: 0.12, teeth: 2 },
    tufts: [{ t: 0.4, x: -0.55, to: [21, 3], r: 9.5 }, { t: 0.2, x: -0.58, to: [27, 6], r: 11 }],
    R: { fluff: { fill: 'fur', inset: 0.24, to: 0.42, teeth: 2 } } }, // Higher under the lock on that side, so that no blue shows below it when the ear droops.
  tufts: [
    // One broad crest leans to his right, and a lock of the same hair lies over the root of his right ear.
    { path: [[14, -54, 0], [6, -92, -4], [-36, -123, -18]], r: [36, 23, 1] },
    { path: [[-24, -44, 18], [-64, -68, 10], [-114, -72, 0]], r: [28, 19, 1] },
    // The cheeks in two groups: slate at the temple and behind the jaw, and between them two bold locks of the white.
    { path: [[64, -22, -10], [88, -22, -14], [112, -12, -18]], r: [21, 13, 1], pair: true },
    { path: [[62, 8, -26], [86, 18, -34], [106, 34, -40]], r: [20, 12, 1], pair: true },
    { path: [[60, 13, 10], [88, 13, -4], [114, 15, -22]], r: [18, 11, 1], pair: true, fill: 'white' },
    { path: [[50, 32, 18], [74, 40, 6], [97, 54, -10]], r: [16, 10, 1], pair: true, fill: 'white' },
  ],
  fur: { head: [{ y: -8, n: 3, len: 20, r: 16, from: 116, down: 0.45 }, { y: 18, n: 3, len: 22, r: 17, from: 108, down: 0.65 }] }, // A few broad locks round the back.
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
