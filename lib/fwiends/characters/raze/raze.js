/*
 * Raze, a dark-teal dragon with one horn. His colors are those of the color bar on examples/IMG_2574.jpg, unchanged;
 * his owner asked for the clothes of examples/IMG_2575.jpg: a short-sleeved teal hoodie with a gray hem and
 * drawstrings, and white headphones round the neck. The hoodie is a step lighter than on the sheet, where only
 * an ink outline parts it from the fur. Teal marks his right side and purple his left, to the claws. The face is that
 * of both sheets: a short snout, eyes half shut under a heavy lid, and a crooked smile with one fang on his right.
 */
PhyFriends.define('raze', {
  palette: {
    fur: '#174052', iris: '#42c8ee', lav: '#a87cf7', teal: '#11809e', cyan: '#42c8ee', purple: '#745cd4',
    hood: '#105f7e', gray: '#556a72', white: '#efeef3', blush: '#d88fb4',
  },
  // A high cheek and a small chin. The snout is short and low, so that the brow and the bright lock stand clear of it in profile.
  head: { r: [85, 67, 74], cheeks: 0.05, cheekY: 0.2, jaw: 0.24, taper: 0.05, flat: 0.34, muzzle: { out: 0.4, w: 0.34, h: 0.25, y: 0.52, blunt: 0.6 } },
  // Dark under the lid and bright below it, each with a white slit. Closed, they keep the bright color: a shade would be lost on the dark face.
  eyes: {
    at: [34.5, 0], size: [26.5, 34], shape: 'round', tilt: 5, lid: 0.28, split: -0.08,
    R: { fill: 'teal', low: 'cyan', stroke: 'iris', shine: { fill: 'white', at: [0.07, 0.08], size: [0.2, 0.44] } },
    L: { fill: 'purple', low: 'lav', stroke: 'lav', shine: { fill: 'white', at: [-0.07, 0.08], size: [0.2, 0.44] } },
  },
  blush: { at: [54, 21.5], size: [13, 9.5], tilt: 8 }, // The sheet draws none; phy's approved drawing gives this dusky pink, beyond the marks.
  nose: { at: [5.5, 20], shape: 'dot', size: [4, 3], fill: 'teal', pair: true }, // Nostrils. The sheet's are ink, which would be lost here.
  // The sheet's bared teeth are cyan; a dark mouth is lost on this face.
  mouth: { at: [0, 32], ink: 'cyan', fill: 'cyan', tongue: 'cyan', rest: [[-14, -5.5], [-11, -1], [-9, 0.2, 1], [-7, 5.4, 1], [-4.6, 1.5, 1], [1, 2.2], [8, 0.4]] },
  fur: { head: { len: 0.8, from: 80 } }, // Shorter than the house's, so that the long points of his cheeks are the ones seen.
  marks: [
    // The streaks of his hair.
    { on: 'hair', points: [[-17, -74, 1], [-6, -64], [-3, -46, 1], [-10, -58]], fill: 'cyan' },
    { on: 'hair', points: [[-2, -50, 1], [-3, -32, 1], [-17, -28, 1]], fill: 'cyan' },
    // The drawstrings with their ends, and the pocket, which his forelegs hide when he sits.
    { on: 'coat', shape: 'pill', at: [7.5, 81], size: [4.8, 20], tilt: -5, pair: true, fill: 'gray' },
    { on: 'coat', shape: 'pill', at: [8.5, 93], size: [2.4, 5], tilt: -5, pair: true, fill: 'gray' },
    { on: 'coat', when: 'stand', half: [[0, 91], [14, 91, 1], [23, 107, 1], [0, 107]], fill: 'hoodShade' },
    { on: 'coat', when: 'stand', half: [[0, 92.6], [13, 92.6, 1], [20.6, 105.4, 1], [0, 105.4]], fill: 'hood' },
    // The end of the mark on his right arm, below the sleeve.
    { on: 'armR', shape: 'square', t: 0.64, turn: -20, size: [32, 4.4], fill: 'teal' },
    // The marks of each side, in its color.
    ...[['R', -1, 'teal', 'cyan'], ['L', 1, 'purple', 'purple']].flatMap(([side, way, fill, light]) => [
      // Under each eye a slanted bar and, inside it, a triangle; beside it a point of color.
      ...[[[42.5, 19.5], [38, 20], [41, 31.5], [45.5, 30.5]], [[32.5, 20.5], [25.5, 32], [37.5, 32.5]]].map((points) => ({ points: points.map(([x, y]) => [x * way, y, 1]), fill })),
      { points: [[49.5, -5, 1], [55, 0.5], [51, 6.5, 1], [50, 1]].map(([x, y, c]) => [x * way, y, c]), fill: light },
      // A diamond between two brackets on each thigh.
      ...[{ when: 'sit', t: 0.36, turn: 180 }, { when: 'stand', t: 0.66, turn: 10 * way }].flatMap((thigh) => [
        { on: `leg${side}`, ...thigh, size: [11, 18], shape: 'diamond', fill },
        ...[-1, 1].map((k) => ({ on: `leg${side}`, ...thigh, points: [[16, 0], [9, -11.5], [6.4, -10], [12.4, 0], [6.4, 10], [9, 11.5]].map(([x, y]) => [x * k, y, 1]), fill })),
      ]),
      // Three claws to a paw. Those of the hands lie along the arm, so that on a raised hand they point away from the wrist.
      ...[-7, 0, 7].map((x) => ({ on: `arm${side}`, t: 1, lift: -2, points: [[x - 2, 8.5], [x + 2, 8.5], [x + 1.8, 13], [x, 17.5, 1], [x - 1.8, 13]], fill })),
      ...[[38, 124], [47, 126], [56, 124]].map(([x, y]) => ({ on: `foot${side}`, when: 'sit', shape: 'drop', tilt: 180, at: [x * way, y], size: [5, 8], fill })),
      ...[[13, 179], [22, 180], [31, 179]].map(([x, y]) => ({ on: `foot${side}`, when: 'stand', shape: 'drop', tilt: 180, at: [x * way, y], size: [5, 8], fill })),
    ]),
    // Down the tail: a ragged patch, two teal stripes and three purple ones over its back, and its dark point in the tuft.
    { on: 'tail', t: 0.24, turn: 90, points: [[-22, -9, 1], [-9, -5, 1], [-20, 1, 1], [0, 11, 1], [20, 1, 1], [9, -5, 1], [22, -9, 1]], fill: 'teal' },
    ...[0, 180].map((turn) => ({ on: 'tail', t: 0.6, turn, lift: 2, points: [[-15, -4, 1], [15, -4, 1], [0, 24, 1]], fill: 'fur' })),
    ...[[0.36, 'teal'], [0.415, 'teal'], [0.5, 'purple'], [0.56, 'purple'], [0.62, 'purple']].map(([t, fill]) => ({ on: 'tail', shape: 'square', t, turn: 90, lift: 2, size: [26, 4.2], fill })),
    { on: 'tail', shape: 'leaf', t: 0.84, turn: 34, size: [6, 28], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.76, turn: -42, size: [6, 26], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.8, turn: 150, size: [6, 28], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.76, turn: 222, size: [6, 26], fill: 'cyan' },
    { on: 'cupR', shape: 'oval', at: [-26, 65], size: [10.5, 12], fill: 'hood' },
  ],
  ears: { // Each with its inside and its tip in the color of its side, two strokes of fur between them, and a step in its outer edge under the tip.
    at: [47, -54], tip: [79, -158], w: 70, face: 24, round: 0.2, fill: 'fur', inset: 0.34, fluff: { fill: 'fur', to: 0.03, inset: 0.26 },
    R: { inner: 'teal', zones: [{ from: 0.66, fill: 'teal' }], tufts: [{ t: 0.72, x: 0.66, to: [8, -20], r: 5.4, fill: 'teal' }, { t: 0.585, x: -0.7, to: [20, -7.5, -8], r: 3.2, fill: 'fur' }, { t: 0.585, x: 0.7, to: [-9.6, -16.5, 5], r: 3.2, fill: 'fur' }] },
    L: {
      inner: 'purple', zones: [{ from: 0.66, fill: 'purple' }],
      tufts: [
        { t: 0.72, x: 0.66, to: [8, -20], r: 5.4, fill: 'purple' }, { t: 0.585, x: -0.7, to: [20, -7.5, -8], r: 3.2, fill: 'fur' }, { t: 0.585, x: 0.7, to: [-9.6, -16.5, 5], r: 3.2, fill: 'fur' },
        // The black earring through its outer edge, in short arcs, each drawn from both its ends, that go with the ear.
        ...[[0.514, 0.66, 0.484, 0.85, 4, 5], [0.484, 0.85, 0.486, 1.08, 6, 1.5], [0.486, 1.08, 0.52, 1.25, 5.5, -2.5], [0.52, 1.25, 0.561, 1.22, 0.5, -5], [0.561, 1.22, 0.576, 1.04, -4, -3]]
          .flatMap(([t, x, u, v, dx, dy]) => [{ t, x, to: [dx, dy] }, { t: u, x: v, to: [-dx, -dy] }]).map((arc) => ({ ...arc, r: 1.9, fill: 'furShade' })),
      ],
    },
  },
  tufts: [ // The long point of each cheek and the short one under it; the rest of the fluff is the coat's.
    { path: [[68, 18, -12], [88, 22, -14], [106, 33, -16]], r: [15, 9, 0.8], pair: true },
    { path: [[48, 28, 2], [60, 39, -4], [73, 53, -10]], r: [12, 7, 0.8], pair: true },
  ],
  hair: { // Swept from the horn towards his left; right of the horn the head is bare, and so is the back but for a tuft.
    fill: 'teal', proud: 6, flare: 0, coat: null,
    hem: {
      tips: [
        [-62, -75, -77], [-36, -77, -80], [-25, -29, -48], [-9, -17, -44], [13, -5, -42], [29, -16, -40], [43, -9, -44], [61, -23, -52], [80, -46, -66], [100, -64, -66],
        [124, -64, -67], [146, -66, -68], [160, -60, -68], [172, -44, -52], [194, -27, -60], [212, -60, -70], [230, -69, -71], [255, -71, -73], [280, -74, -76],
      ],
      depth: 16,
    },
  },
  horns: [
    { path: [[6, -74, 10], [28, -91, 8], [54, -97, 4]], r: [15, 9, 0.8], fill: 'teal' }, // The cowlick towards his left ear,
    { path: [[22, -80, 16], [36, -88, 13], [50, -93, 8]], r: [2, 4, 0.8], fill: 'cyan' }, // and the light under it.
    { path: [[-4, -76, 30], [17, -62, 50], [27, -35, 61], [22, -9, 69], [3, 10, 75]], r: [4, 10, 9.5, 7, 0.8], fill: 'cyan' }, // The bright lock, down between his eyes and over the corner of the left.
    { path: [[37, -62, 32], [49, -48, 38], [54, -24, 44]], r: [3, 5, 0.8], fill: 'cyan' },
    { path: [[0, -74, -26], [-8, -66, -56], [-20, -32, -80]], r: [16, 13, 1], fill: 'teal' }, // The tuft behind, towards his right, and its streak.
    { path: [[-2, -70, -49], [-7, -58, -68], [-13, -42, -80]], r: [2, 4, 0.8], fill: 'cyan' },
  ],
  neck: { kind: 'roll', fill: 'hood', r: 11, wide: [36, 34] },
  body: { fill: 'fur' }, // Its shade, a little under the hem, would read as black.
  coat: { fill: 'hood', hem: 113, proud: 4, skirt: 0.3, bands: [{ from: 109.5, to: 113, fill: 'gray' }] },
  sit: { shoulder: [30, 86, 16], elbow: [35, 98, 28], hand: [22, 117, 42] }, // Low and a little apart, so that the drawstrings hang clear of his forelegs.
  standing: { elbow: [48, 85, 8], hand: [57, 106, 14] }, // Held a little out, so that the short sleeves show against the front.
  arms: { fill: 'hood', r: [12, 12], zones: [{ from: 0.56, fill: 'fur', grow: 0 }, { from: 0, to: 0.58, fill: 'hood', grow: 2.4 }, { from: 0.51, to: 0.58, fill: 'hoodShade', grow: 2.6 }], hand: 'fur' },
  tail: { // On his right, as on both sheets: thick at the root, with a tuft round its point.
    kind: 'slim', fill: 'fur', path: [[0, 0, 0], [-34, 5, -20], [-72, 0, -28], [-107, -18, -26], [-119, -70, -20]], r: [18, 16, 13, 10, 19, 15, 0.8],
    zones: [{ from: 0.6, fill: 'teal', grow: 2 }],
    tufts: [{ t: 0.76, to: [22, -32, 0], r: 12, fill: 'teal' }],
    plume: { from: 0.68, to: 0.9, rings: 3, n: 5, len: 1.1, r: 0.9 },
  },
  extras: [
    { on: 'head', name: 'horn', path: [[-32, -58, 26], [-36, -88, 30], [-32, -124, 26]], r: [13, 10, 1], fill: 'cyan' },
    { on: 'body', name: 'cowl', at: [0, 72, -36], r: [31, 20, 14], fill: 'hood' }, // The hood, lying down his back.
    { on: 'body', name: 'collar', step: 7, at: [2, 50, 31], points: [[-15, 0], [15, 0], [0, 17, 1]], thick: 1, fill: 'fur' }, // The open neck of the hoodie.
    // As on the sheet, only the cup on his right shows its ring; two of them turned to us would read as eyes. It is a flat disc, so that it stays a ring in a turn.
    { on: 'body', name: 'cupR', step: 10, at: [-26, 65, 36], r: [11.5, 12, 4], fill: 'white' },
    { on: 'body', name: 'cupL', step: 10, at: [29, 64, 28], r: [7.5, 12, 9], fill: 'white' },
    { on: 'body', name: 'padL', step: 11, at: [24, 64, 31], r: [7.5, 11.5, 8.5], fill: 'hood' },
    { on: 'body', name: 'band', step: 9, path: [[36, 44, 4], [36, 53, 15], [29, 59, 26]], r: 3.6, fill: 'white', pair: true },
  ],
});
