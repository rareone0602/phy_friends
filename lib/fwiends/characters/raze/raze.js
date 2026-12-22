/*
 * Raze, a dark-teal dragon with one horn. Colors from the color bar on examples/IMG_2574.jpg; his owner asked for
 * the clothes of examples/IMG_2575.jpg: a short-sleeved teal hoodie with a gray hem and drawstrings, and white
 * headphones round the neck. Teal marks his right side and purple his left. The dark fur is lifted a little so that
 * its shade does not read as black, and his eyes are the bright rims of the sheet's.
 */
PhyFriends.define('raze', {
  palette: {
    fur: '#25506a', iris: '#7fe4fb', lav: '#bb9bff', teal: '#1690b0', cyan: '#4fcdf0', purple: '#8069de',
    hood: '#1f7d9c', gray: '#a3b1b8', white: '#ebecf2', blush: '#d88fb4',
  },
  eyes: { at: [34, 4], size: [15, 33], L: { fill: 'lav' } },
  blush: { at: [66, 27], size: [19, 11], tilt: 10 }, // The sheet draws none; phy's approved drawing gives this dusky pink, beyond the marks.
  mouth: { ink: 'white' },
  marks: [
    // A bar and a triangle under each eye, set as seen from their own side, so that a turn does not smear them.
    { shape: 'triangle', at: [-16, 32], size: [18, 17], turn: -30, fill: 'teal' },
    { shape: 'pill', at: [1, 31], size: [7, 18], tilt: 14, turn: -30, fill: 'teal' },
    { shape: 'triangle', at: [16, 32], size: [18, 17], turn: 30, fill: 'purple' },
    { shape: 'pill', at: [-1, 31], size: [7, 18], tilt: -14, turn: 30, fill: 'purple' },
    { on: 'coat', half: [[0, 98, 1], [15, 98, 1], [22, 113, 1], [0, 113, 1]], fill: 'hoodShade' }, // The pocket.
    { on: 'coat', shape: 'pill', at: [12, 86], size: [6, 25], tilt: -6, pair: true, fill: 'gray' },
    { on: 'legR', shape: 'diamond', t: 0.4, turn: -10, size: [18, 24], fill: 'teal' },
    { on: 'legR', shape: 'diamond', t: 0.4, turn: -100, size: [20, 26], fill: 'teal' },
    { on: 'legL', shape: 'diamond', t: 0.4, turn: 10, size: [18, 24], fill: 'purple' },
    { on: 'legL', shape: 'diamond', t: 0.4, turn: 100, size: [20, 26], fill: 'purple' },
    { on: 'tail', shape: 'leaf', t: 0.8, turn: 24, size: [8, 30], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.76, turn: 190, size: [8, 28], fill: 'cyan' },
    { on: 'phone', shape: 'oval', at: [38, 67], size: [9, 15], turn: 90, fill: 'hood' }, // The cups face outwards: two rings turned to us would read as eyes.
  ],
  ears: {
    at: [48, -54], tip: [76, -154], w: 58, face: 18, round: 0.35, fill: 'fur', inset: 0.4,
    R: { inner: 'teal', zones: [{ from: 0.68, fill: 'teal' }] },
    L: { zones: [{ from: 0.66, fill: 'purple' }] },
  },
  tufts: [
    { path: [[74, 4, -12], [94, 0, -12], [108, 6, -12]], r: [14, 9, 1], pair: true },
    { path: [[72, 22, -12], [90, 26, -12], [104, 36, -12]], r: [13, 9, 1], pair: true },
    { path: [[62, 38, -12], [76, 46, -12], [86, 58, -12]], r: [12, 8, 1], pair: true },
  ],
  hair: { // Swept from the horn towards his left; the back of the head is bare.
    fill: 'teal', proud: 7, flare: 3,
    hem: { tips: [[-52, -44, -58], [-30, -38, -52], [-10, -20, -46], [14, -2, -44], [40, -14, -38], [60, -2, -36], [82, -10, -44], [108, -34, -52]], depth: 14, back: -50 },
  },
  horns: [
    { path: [[8, -74, 10], [34, -96, 10], [62, -96, 6]], r: [17, 11, 1], fill: 'teal' },
    { path: [[42, -62, 8], [68, -74, 8], [92, -64, 4]], r: [15, 9, 1], fill: 'teal' },
    { path: [[0, -72, -20], [6, -72, -52], [8, -44, -78]], r: [15, 14, 1], fill: 'teal' }, // The tuft at the back.
    { path: [[6, -70, 42], [24, -54, 58], [27, -28, 66], [12, 0, 76]], r: [9, 13, 11, 1], fill: 'cyan' }, // The bright lock down to his left eye.
    { path: [[52, -56, 38], [64, -38, 42], [70, -16, 42]], r: [5, 6, 1], fill: 'cyan' },
  ],
  neck: { kind: 'roll', fill: 'hood', r: 12 },
  coat: { fill: 'hood', hem: 125, proud: 5, bands: [{ from: 117, to: 125, fill: 'gray' }] },
  sit: { elbow: [41, 88, 22], hand: [27, 112, 40], foot: { c: [44, 117, 46], r: [17, 16, 14] } },
  arms: { fill: 'fur', r: [12, 12.5], zones: [{ from: 0, to: 0.72, fill: 'hood', grow: 3 }, { from: 0.66, to: 0.72, fill: 'hoodShade', grow: 3.2 }], hand: 'fur' }, // Short sleeves.
  tail: { // On his right, as on both sheets.
    kind: 'slim', fill: 'fur', path: [[0, 0, 0], [-32, 8, -20], [-70, 6, -28], [-102, -18, -26], [-113, -64, -20]], r: [14, 13, 11, 9, 16, 15, 1],
    zones: [{ from: 0.28, to: 0.34, fill: 'teal' }, { from: 0.4, to: 0.45, fill: 'purple' }, { from: 0.5, to: 0.55, fill: 'purple' }, { from: 0.64, fill: 'teal', teeth: 3, grow: 2 }],
    tufts: [{ t: 0.78, to: [-24, -24, 0], r: 13, fill: 'teal' }, { t: 0.76, to: [22, -28, 0], r: 13, fill: 'teal' }],
  },
  extras: [
    { on: 'head', name: 'horn', path: [[-32, -58, 26], [-36, -88, 30], [-32, -124, 26]], r: [13, 10, 1], fill: 'cyan' },
    { on: 'body', name: 'cowl', at: [0, 72, -36], r: [31, 20, 14], fill: 'hood' }, // The hood, lying down his back.
    { on: 'body', name: 'phone', step: 10, at: [38, 67, 25], r: [8, 14, 14], fill: 'white', pair: true },
    { on: 'body', name: 'pad', step: 9, at: [30, 68, 27], r: [7, 12, 12], fill: 'gray', pair: true },
    { on: 'body', name: 'band', step: 9, path: [[2, 58, -50], [34, 58, -38], [48, 61, -4], [44, 66, 18]], r: 5, fill: 'white', pair: true },
  ],
});
