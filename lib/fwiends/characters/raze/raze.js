/*
 * Raze, a dark-teal dragon with one horn. Colors from the color bar on examples/IMG_2574.jpg; his owner asked for
 * the clothes of examples/IMG_2575.jpg: a short-sleeved teal hoodie with a gray hem and drawstrings, and white
 * headphones round the neck. Teal marks his right side and purple his left. The dark fur is lifted a little so that
 * its shade does not read as black, and his eyes are the bright rims of the sheet's.
 */
PhyFriends.define('raze', {
  palette: {
    fur: '#1f4d62', iris: '#7fe4fb', lav: '#bb9bff', teal: '#1690b0', cyan: '#4fcdf0', purple: '#8069de',
    hood: '#1a7094', gray: '#8d9fa8', white: '#ebecf2', blush: '#d88fb4',
  },
  eyes: { at: [34, 4], size: [14, 33], stroke: 'iris', L: { fill: 'lav', stroke: 'lav' } }, // Closed, they keep their bright rims: a shade would be lost on the dark face.
  blush: { at: [64, 27], size: [19, 11], tilt: 10 }, // The sheet draws none; phy's approved drawing gives this dusky pink, beyond the marks.
  mouth: { ink: 'white', fill: 'white', tongue: 'cyan' }, // The sheet's teeth and cyan tongue; a dark mouth is lost on this face.
  marks: [
    // A slanted bar and, inside it, a triangle under each eye, set as seen from their own side, so that a turn does not smear them.
    { shape: 'pill', at: [-11, 32], size: [6, 16], tilt: 32, turn: -30, fill: 'teal' },
    { points: [[5, 25, 1], [8, 39, 1], [-6, 39, 1]], turn: -30, fill: 'teal' },
    { shape: 'pill', at: [11, 32], size: [6, 16], tilt: -32, turn: 30, fill: 'purple' },
    { points: [[-5, 25, 1], [6, 39, 1], [-8, 39, 1]], turn: 30, fill: 'purple' },
    { on: 'coat', shape: 'pill', at: [6.5, 80], size: [4.6, 21], tilt: -4, pair: true, fill: 'gray' },
    { on: 'legR', when: 'stand', shape: 'diamond', t: 0.62, turn: -8, size: [15, 21], fill: 'teal' },
    { on: 'legL', when: 'stand', shape: 'diamond', t: 0.62, turn: 8, size: [15, 21], fill: 'purple' },
    { on: 'legR', shape: 'diamond', t: 0.5, turn: -122, size: [16, 22], fill: 'teal' },
    { on: 'legL', shape: 'diamond', t: 0.5, turn: 122, size: [16, 22], fill: 'purple' },
    { on: 'tail', shape: 'leaf', t: 0.82, turn: 34, size: [6, 30], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.74, turn: -30, size: [6, 26], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.78, turn: 180, size: [7, 30], fill: 'cyan' },
    { on: 'cupR', shape: 'oval', at: [-26, 65], size: [12, 13], fill: 'hood' },
  ],
  ears: {
    at: [47, -54], tip: [79, -158], w: 70, face: 14, round: 0.2, fill: 'fur', inset: 0.34,
    R: { inner: 'teal', zones: [{ from: 0.68, fill: 'teal' }] },
    L: { zones: [{ from: 0.66, fill: 'purple' }] },
  },
  tufts: [ // The long point of each cheek and the short one under it; the rest of the fluff is the coat's.
    { path: [[68, 18, -12], [88, 22, -14], [106, 33, -16]], r: [15, 9, 0.8], pair: true },
    { path: [[48, 28, 2], [60, 39, -4], [73, 53, -10]], r: [12, 7, 0.8], pair: true },
  ],
  hair: { // Swept from the horn towards his left; the back of the head is bare.
    fill: 'teal', proud: 6, flare: 0,
    hem: { tips: [[-42, -42, -58], [-26, -27, -50], [-6, -21, -46], [13, -4, -42], [29, -17, -40], [42, -10, -44], [60, -22, -50]], depth: 16, back: -56 },
  },
  horns: [
    { path: [[10, -72, 8], [38, -92, 6], [68, -94, 2]], r: [17, 10, 0.8], fill: 'teal' }, // The cowlick towards his left ear.
    { path: [[2, -72, -22], [6, -68, -54], [8, -42, -78]], r: [16, 13, 1], fill: 'teal' }, // The tuft at the back.
    { path: [[-2, -76, 30], [16, -60, 50], [23, -34, 63], [11, 3, 74]], r: [4, 10, 7.5, 0.8], fill: 'cyan' }, // The bright lock, down between his eyes.
    { path: [[36, -64, 30], [52, -46, 38], [56, -17, 44]], r: [4, 6, 0.8], fill: 'cyan' },
  ],
  neck: { kind: 'roll', fill: 'hood', r: 11, wide: [36, 34] },
  body: { fill: 'fur' }, // Its shade, a little under the hem, would read as black.
  coat: { fill: 'hood', hem: 113, proud: 4, skirt: 0.3, bands: [{ from: 107, to: 113, fill: 'gray' }] },
  sit: { shoulder: [30, 86, 16], elbow: [35, 98, 28], hand: [22, 117, 42] }, // Low and a little apart, so that the drawstrings hang clear of his forelegs.
  standing: { elbow: [48, 85, 8], hand: [57, 106, 14] }, // Held a little out, so that the short sleeves show against the front.
  arms: { fill: 'hood', r: [12, 12], zones: [{ from: 0.56, fill: 'fur', grow: 0 }, { from: 0, to: 0.58, fill: 'hood', grow: 2.4 }, { from: 0.51, to: 0.58, fill: 'hoodShade', grow: 2.6 }], hand: 'fur' },
  tail: { // On his right, as on both sheets.
    kind: 'slim', fill: 'fur', path: [[0, 0, 0], [-32, 8, -20], [-70, 6, -28], [-106, -16, -26], [-119, -68, -20]], r: [14, 13, 11, 10, 19, 14, 0.8],
    zones: [{ from: 0.28, to: 0.34, fill: 'teal' }, { from: 0.4, to: 0.45, fill: 'purple' }, { from: 0.5, to: 0.55, fill: 'purple' }, { from: 0.62, fill: 'teal', teeth: 3, grow: 2 }],
    tufts: [{ t: 0.76, to: [22, -32, 0], r: 12, fill: 'teal' }],
  },
  extras: [
    { on: 'head', name: 'horn', path: [[-32, -58, 26], [-36, -88, 30], [-32, -124, 26]], r: [13, 10, 1], fill: 'cyan' },
    { on: 'body', name: 'cowl', at: [0, 72, -36], r: [31, 20, 14], fill: 'hood' }, // The hood, lying down his back.
    // As on the sheet, only the cup on his right shows its ring; two of them turned to us would read as eyes. It is a flat disc, so that it stays a ring in a turn.
    { on: 'body', name: 'cupR', step: 10, at: [-26, 65, 36], r: [11.5, 12, 4], fill: 'white' },
    { on: 'body', name: 'cupL', step: 10, at: [29, 64, 28], r: [7.5, 12, 9], fill: 'white' },
    { on: 'body', name: 'padL', step: 11, at: [24, 64, 31], r: [7.5, 11.5, 8.5], fill: 'hood' },
    { on: 'body', name: 'band', step: 9, path: [[36, 44, 4], [36, 53, 15], [29, 59, 26]], r: 3.6, fill: 'white', pair: true },
  ],
});
