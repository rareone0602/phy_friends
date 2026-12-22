/*
 * Raze, a dark-teal dragon with one horn. Colors from the color bar on examples/IMG_2574.jpg; his owner asked for
 * the clothes of examples/IMG_2575.jpg: a short-sleeved teal hoodie with a gray hem and drawstrings, and white
 * headphones round the neck. Teal marks his right side and purple his left. The dark fur is lifted a little so that
 * its shade does not read as black, and his eyes are the bright rims of the sheet's.
 */
PhyFriends.define('raze', {
  palette: {
    fur: '#1f4d62', iris: '#7fe4fb', lav: '#bb9bff', teal: '#1690b0', cyan: '#4fcdf0', purple: '#8069de',
    hood: '#1a7094', gray: '#9dacb4', white: '#ebecf2', blush: '#d88fb4',
  },
  eyes: { at: [34, 4], size: [16, 34], stroke: 'iris', L: { fill: 'lav', stroke: 'lav' } }, // Closed, they keep their bright rims: a shade would be lost on the dark face.
  blush: { at: [65, 27], size: [19, 11], tilt: 10 }, // The sheet draws none; phy's approved drawing gives this dusky pink, beyond the marks.
  mouth: { ink: 'white', fill: 'white', tongue: 'cyan' }, // The sheet's teeth and cyan tongue; a dark mouth is lost on this face.
  marks: [
    // A slanted bar and, inside it, a triangle under each eye, set as seen from their own side, so that a turn does not smear them.
    { shape: 'pill', at: [-12, 33], size: [7, 18], tilt: 40, turn: -30, fill: 'teal' },
    { points: [[7, 25, 1], [8, 41, 1], [-9, 41, 1]], turn: -30, fill: 'teal' },
    { shape: 'pill', at: [12, 33], size: [7, 18], tilt: -40, turn: 30, fill: 'purple' },
    { points: [[-7, 25, 1], [9, 41, 1], [-8, 41, 1]], turn: 30, fill: 'purple' },
    { on: 'coat', half: [[0, 98, 1], [17, 98, 1], [26, 115, 1], [0, 115, 1]], fill: 'hoodShade' }, // The pocket.
    { on: 'coat', shape: 'pill', at: [11, 85], size: [6, 22], tilt: -8, pair: true, fill: 'gray' },
    { on: 'legR', shape: 'diamond', t: 0.54, turn: -24, size: [19, 24], fill: 'teal' },
    { on: 'legR', shape: 'diamond', t: 0.5, turn: -112, size: [20, 26], fill: 'teal' },
    { on: 'legL', shape: 'diamond', t: 0.54, turn: 24, size: [19, 24], fill: 'purple' },
    { on: 'legL', shape: 'diamond', t: 0.5, turn: 112, size: [20, 26], fill: 'purple' },
    { on: 'tail', shape: 'leaf', t: 0.82, turn: 34, size: [6, 30], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.74, turn: -30, size: [6, 26], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.78, turn: 180, size: [7, 30], fill: 'cyan' },
    { on: 'cupR', shape: 'oval', at: [-27, 71], size: [12, 13], fill: 'hood' },
  ],
  ears: {
    at: [50, -50], tip: [82, -158], w: 86, face: 14, round: 0.2, waist: 0.24, fill: 'fur', inset: 0.4,
    R: { inner: 'teal', zones: [{ from: 0.68, fill: 'teal' }] },
    L: { zones: [{ from: 0.66, fill: 'purple' }] },
  },
  tufts: [
    { path: [[70, 4, -12], [88, 3, -14], [104, 7, -16]], r: [15, 8, 0.8], pair: true },
    { path: [[68, 20, -12], [88, 25, -16], [106, 37, -20]], r: [16, 9, 0.8], pair: true },
    { path: [[56, 36, -10], [72, 46, -14], [84, 60, -18]], r: [14, 8, 0.8], pair: true },
    { path: [[44, 8, -52], [52, 14, -70], [56, 26, -88]], r: [15, 9, 0.8], pair: true }, // Fluff behind, for the turns.
    { path: [[34, 30, -50], [40, 40, -64], [42, 54, -78]], r: [14, 8, 0.8], pair: true },
  ],
  hair: { // Swept from the horn towards his left; the back of the head is bare.
    fill: 'teal', proud: 6, flare: 0,
    hem: { tips: [[-46, -44, -56], [-24, -26, -46], [6, -4, -40], [33, -14, -40], [48, -12, -46]], depth: 14, back: -52 },
  },
  horns: [
    { path: [[14, -74, 10], [40, -94, 8], [66, -92, 4]], r: [18, 11, 0.8], fill: 'teal' }, // The cowlick towards his left ear.
    { path: [[0, -72, -20], [6, -72, -52], [8, -44, -78]], r: [15, 14, 1], fill: 'teal' }, // The tuft at the back.
    { path: [[4, -72, 34], [20, -54, 48], [24, -28, 58], [12, 4, 70]], r: [9, 13, 11, 0.8], fill: 'cyan' }, // The bright lock, down between his eyes.
    { path: [[46, -56, 30], [57, -40, 34], [61, -16, 36]], r: [5, 7, 0.8], fill: 'cyan' },
  ],
  neck: { kind: 'roll', fill: 'hood', r: 12 },
  coat: { fill: 'hood', hem: 125, proud: 5, bands: [{ from: 117, to: 125, fill: 'gray' }] },
  sit: { elbow: [43, 90, 16], hand: [31, 117, 40], foot: { c: [44, 117, 46], r: [17, 16, 14] } },
  standing: { elbow: [48, 85, 8], hand: [57, 106, 14] }, // Held a little out, so that the short sleeves show against the front.
  arms: { fill: 'fur', r: [12, 12], zones: [{ from: 0, to: 0.64, fill: 'hood', grow: 3 }, { from: 0.57, to: 0.64, fill: 'hoodShade', grow: 3.2 }], hand: 'fur' },
  tail: { // On his right, as on both sheets.
    kind: 'slim', fill: 'fur', path: [[0, 0, 0], [-32, 8, -20], [-70, 6, -28], [-106, -16, -26], [-119, -68, -20]], r: [14, 13, 11, 9, 16, 12, 0.8],
    zones: [{ from: 0.28, to: 0.34, fill: 'teal' }, { from: 0.4, to: 0.45, fill: 'purple' }, { from: 0.5, to: 0.55, fill: 'purple' }, { from: 0.62, fill: 'teal', teeth: 3, grow: 2 }],
    tufts: [{ t: 0.7, to: [-26, -26, 0], r: 13, fill: 'teal' }, { t: 0.82, to: [-16, -34, 0], r: 12, fill: 'teal' }, { t: 0.76, to: [22, -34, 0], r: 13, fill: 'teal' }],
  },
  extras: [
    { on: 'head', name: 'horn', path: [[-32, -58, 26], [-36, -88, 30], [-32, -124, 26]], r: [13, 10, 1], fill: 'cyan' },
    { on: 'body', name: 'cowl', at: [0, 72, -36], r: [31, 20, 14], fill: 'hood' }, // The hood, lying down his back.
    // As on the sheet, only the cup on his right shows its ring; two of them turned to us would read as eyes.
    { on: 'body', name: 'cupR', step: 10, at: [-27, 71, 32], r: [12.5, 13, 8], fill: 'white' },
    { on: 'body', name: 'cupL', step: 10, at: [32, 70, 26], r: [8, 13, 13], fill: 'white' },
    { on: 'body', name: 'padL', step: 11, at: [26, 70, 29], r: [8, 12, 12], fill: 'hood' },
    { on: 'body', name: 'band', step: 9, path: [[2, 58, -50], [34, 58, -38], [48, 61, -4], [44, 66, 18]], r: 5, fill: 'white', pair: true },
  ],
});
