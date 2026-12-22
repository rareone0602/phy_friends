/*
 * Yuda, a slate-blue wolf. Colors from examples/icon.png, the color standard; the body, the bandana, the pads and
 * the tail from waving.png and card.png, the eyes from teacup.png and waving.png, the nose from teacup.png. The white
 * and the lilac are a step deeper than theirs, to hold on paper. The owner keeps this design, not the later one of
 * bandana.png.
 */
PhyFriends.define('yuda', {
  palette: {
    fur: '#6c7ba7', white: '#ecedf5', iris: '#4e5691', blush: '#9fd6f2', glow: '#74d6f7',
    inner: '#88d5dd', edge: '#97b4ce', cyan: '#97efff', band: '#a0b3ea', lilac: '#cfcefb',
  },
  // A wide head with a high cheekbone and a shallow chin, as in icon.png. The snout is narrow, so that
  // the far eye still shows past it at 45 degrees.
  head: { r: [86, 67, 74], cheeks: 0.05, cheekY: 0.24, jaw: 0.14, taper: 0.06, flat: 0.42, muzzle: { out: 0.4, w: 0.34, h: 0.28, y: 0.5, blunt: 0.6 } },
  // Round eyes, dark above and bright below, each with a white pupil in its middle under one long lash: waving.png and
  // teacup.png have them alike.
  eyes: { at: [35, 2], size: [26, 34], shape: 'oval', low: 'glow', split: 0.16,
    shine: { fill: 'white', at: [0.02, -0.06], size: [0.34, 0.3] }, brow: { fill: 'iris', lift: 0, long: 34, tilt: -10, width: 5.2 } },
  nose: { at: [0, 18.5], shape: 'triangle', size: [12, 8.5], fill: 'iris' },
  blush: { at: [51, 26], size: [20, 12] }, // Soft sky blue: the owner's choice over the peach of the pictures.
  mouth: { at: [0, 30.5], rest: [[-4.5, -1], [0, 1.8], [4.5, -1]], ink: 'iris', fill: 'iris', tongue: 'cyan' }, // Cyan inside, as in waving.png.
  marks: [
    // The white rises to a wide point between the eyes, just below the brows, under a line of light blue. Its cheeks go
    // on round the side, so that their fur is white at the outline.
    { half: [[0, -39, 1], [24, -14, 1], [16, 0], [0, 8]], fill: 'edge' },
    { half: [[0, -28, 1], [17, -11, 1], [34, -17], [58, -11], [80, 4], [96, 14], [102, 34], [94, 56], [54, 70], [0, 74]], fill: 'white' },
    { shape: 'oval', at: [32, -38], size: [23, 17], tilt: -14, fill: 'white', pair: true }, // The outer ends are the higher.
    // The pads of his paws are cyan. A seated friend shows them on its soles.
    { on: 'foot', when: 'sit', shape: 'oval', at: [55, 122], size: [17, 12], fill: 'inner' },
    ...[[44, 112, -20], [54.5, 107.5, 0], [65, 112, 20]].map(([x, y, tilt]) => ({ on: 'foot', when: 'sit', shape: 'oval', at: [x, y], size: [6.6, 8], tilt, fill: 'inner' })),
    // The chest, the forearms and the shins meet the slate in the same light blue line, as in waving.png.
    { on: 'body', half: [[0, 44], [28, 60], [33, 76], [35, 88, 1], [34, 93], [42, 104, 1], [40, 110], [43, 121, 1], [28, 132], [0, 141]], fill: 'edge' },
    { on: 'body', half: [[0, 44], [24, 60], [29, 76], [31, 86, 1], [30, 91], [37, 101, 1], [35, 107], [38, 117, 1], [25, 128], [0, 137]], fill: 'white' },
  ],
  ears: { at: [48, -48], tip: [86, -128], w: 78, face: 16, round: 0.5, fill: 'fur', inner: 'inner', inset: 0.32, fluff: { fill: 'fur', inset: 0.3, to: 0.28 },
    R: { fluff: { fill: 'fur', inset: 0.3, to: 0.44 } } }, // Higher under the lock on that side, so that no blue shows below it when the ear droops.
  tufts: [
    // One broad crest leans to his right, and a lock of the same hair lies over the root of his right ear.
    { path: [[14, -58, 0], [2, -91, -5], [-36, -121, -21]], r: [30, 19, 1] },
    { path: [[-30, -50, 14], [-60, -69, 4], [-103, -67, -6]], r: [21, 14, 1] },
    // The ruff is slate down to the eyes, and white on the cheeks below them, where one lock stands out the furthest, as in icon.png.
    { path: [[66, -36, -8], [86, -38, -10], [106, -33, -14]], r: [16, 8, 1], pair: true },
    { path: [[72, -14, -8], [93, -14, -11], [114, -6, -15]], r: [16, 9, 1], pair: true },
    { path: [[72, 1, -10], [90, 4, -12], [108, 13, -15]], r: [13, 8, 1], pair: true },
    { path: [[66, 16, 6], [88, 19, 0], [112, 27, -6]], r: [15, 9, 1], pair: true, fill: 'white' },
    { path: [[54, 33, 12], [74, 40, 6], [94, 50, 0]], r: [15, 9, 1], pair: true, fill: 'white' },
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
