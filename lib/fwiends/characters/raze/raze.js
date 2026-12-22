/*
 * Raze, a dark-teal dragon with one horn. His colors are those of the color bar on examples/IMG_2574.jpg, unchanged;
 * his owner asked for the clothes of examples/IMG_2575.jpg: a short-sleeved teal hoodie with a gray hem and
 * drawstrings, and white headphones round the neck. The hoodie and the gray are a step lighter than on the
 * sheet, where only ink outlines part them from the fur. Teal marks his right side and purple his left, to the claws.
 */
PhyFriends.define('raze', {
  palette: {
    fur: '#174052', iris: '#42c8ee', lav: '#a87cf7', teal: '#11809e', cyan: '#42c8ee', purple: '#745cd4',
    hood: '#105f7e', gray: '#667d85', white: '#efeef3', blush: '#d88fb4', ink: '#0b1f29',
  },
  eyes: { at: [34, 4], size: [14, 33], stroke: 'iris', L: { fill: 'lav', stroke: 'lav' } }, // Closed, they keep their bright rims: a shade would be lost on the dark face.
  blush: { at: [62, 25], size: [18, 11.5], tilt: 8 }, // The sheet draws none; phy's approved drawing gives this dusky pink, beyond the marks.
  mouth: { at: [0, 29], ink: 'cyan', fill: 'cyan', tongue: 'cyan' }, // The sheet's bared teeth are cyan; a dark mouth is lost on this face.
  marks: [
    // The streaks of his hair.
    { on: 'hair', shape: 'leaf', at: [-13, -37], size: [8.5, 34], tilt: -6, fill: 'cyan' },
    { on: 'hair', shape: 'leaf', at: [47, -39], size: [9.5, 44], tilt: -20, fill: 'cyan' },
    // The drawstrings with their ends, and the pocket, which his forelegs hide when he sits.
    { on: 'coat', shape: 'pill', at: [7.4, 85], size: [5, 28], tilt: -4, pair: true, fill: 'gray' },
    { on: 'coat', shape: 'pill', at: [8.5, 101], size: [2.6, 6], tilt: -4, pair: true, fill: 'gray' },
    { on: 'coat', when: 'stand', half: [[0, 91], [14, 91, 1], [23, 107, 1], [0, 107]], fill: 'hoodShade' },
    { on: 'coat', when: 'stand', half: [[0, 92.6], [13, 92.6, 1], [20.6, 105.4, 1], [0, 105.4]], fill: 'hood' },
    // The end of the mark on his right arm, below the sleeve.
    { on: 'armR', shape: 'square', t: 0.67, turn: -20, size: [32, 4.6], fill: 'teal' },
    // The marks of each side, in its color.
    ...[['R', -1, 'teal'], ['L', 1, 'purple']].flatMap(([side, way, fill]) => [
      // Under each eye a slanted bar and, inside it, a triangle.
      ...[[[47, 24.5], [41.5, 25.5], [43.5, 38], [49, 36.5]], [[29.5, 25], [21, 38.5], [34.5, 39.5]]].map((points) => ({ points: points.map(([x, y]) => [x * way, y, 1]), fill })),
      // A diamond between two brackets on each thigh.
      ...[{ when: 'sit', t: 0.36, turn: 180 }, { when: 'stand', t: 0.66, turn: 10 * way }].flatMap((thigh) => [
        { on: `leg${side}`, ...thigh, size: [11, 18], shape: 'diamond', fill },
        ...[-1, 1].map((k) => ({ on: `leg${side}`, ...thigh, points: [[16, 0], [9, -11.5], [6.4, -10], [12.4, 0], [6.4, 10], [9, 11.5]].map(([x, y]) => [x * k, y, 1]), fill })),
      ]),
      // Three claws to a paw. Those of the hands lie along the arm, so that on a raised hand they point away from the wrist.
      ...[12.5, 19, 25.5].map((x) => ({ on: `hand${side}`, when: 'sit', shape: 'drop', tilt: 180, at: [x * way, 122.5], size: [4.6, 7.5], fill })),
      ...[-7, 0, 7].map((x) => ({ on: `arm${side}`, when: 'stand', t: 1, lift: -2, points: [[x - 2.1, 3], [x + 2.1, 3], [x + 1.9, 8], [x, 12.5, 1], [x - 1.9, 8]], fill })),
      ...[[45, 124], [54, 126], [63, 124]].map(([x, y]) => ({ on: `foot${side}`, when: 'sit', shape: 'drop', tilt: 180, at: [x * way, y], size: [5, 8], fill })),
      ...[[13, 179], [22, 180], [31, 179]].map(([x, y]) => ({ on: `foot${side}`, when: 'stand', shape: 'drop', tilt: 180, at: [x * way, y], size: [5, 8], fill })),
    ]),
    { on: 'cowl', turn: 180, shape: 'crescent', at: [0, 80], size: [46, 10], fill: 'hoodShade' }, // The mouth of the hood, behind.
    // Down the tail: a ragged patch, two teal stripes and three purple ones over its back, and the streaks of the tuft.
    { on: 'tail', t: 0.17, turn: 90, lift: 0.8, points: [[0, -13, 1], [31, -10, 1], [13, -4, 1], [20, 3, 1], [0, 15, 1], [-20, 3, 1], [-13, -4, 1], [-31, -10, 1]], fill: 'teal' },
    ...[[0.27, 'teal', 46], [0.32, 'teal', 44], [0.39, 'purple', 41], [0.44, 'purple', 39], [0.49, 'purple', 37]].map(([t, fill, w]) => ({ on: 'tail', shape: 'square', t, turn: 90, lift: 0.8, size: [w, 3.8], fill })),
    { on: 'tail', shape: 'leaf', t: 0.84, turn: 34, size: [7, 30], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.74, turn: -50, size: [7, 28], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.8, turn: 150, size: [7, 30], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.76, turn: 222, size: [7, 28], fill: 'cyan' },
    { on: 'cupR', shape: 'oval', at: [-26, 65], size: [10.5, 12], fill: 'hood' },
  ],
  ears: { // Each with its inside and its tip in the color of its side, a step in its outer edge under the tip and one of fur at its root.
    at: [47, -53], tip: [80, -160], w: 86, face: 20, round: 0.5, crisp: 0.75, waist: 0.24, fill: 'fur', inset: 0.27, fluff: { fill: 'fur', to: 0.05, inset: 0.2 },
    R: { inner: 'teal', zones: [{ from: 0.68, fill: 'teal' }], tufts: [{ t: 0.7, x: 0.66, to: [8, -22], r: 6, fill: 'teal' }, { t: 0.12, x: 0.8, to: [9, -26], r: 9, fill: 'fur' }] },
    L: {
      inner: 'purple', zones: [{ from: 0.68, fill: 'purple' }],
      tufts: [
        { t: 0.7, x: 0.66, to: [8, -22], r: 6, fill: 'purple' }, { t: 0.12, x: 0.8, to: [9, -26], r: 9, fill: 'fur' },
        // The black earring through its outer edge, in short arcs that go with the ear.
        ...[[0.52, 1.33, 0.3, -2.7, 0], [0.544, 1.35, -0.7, -2.6, 0.3], [0.564, 1.33, -1.6, -2.1, 0.6], [0.578, 1.26, -2.2, -1.3, 0.8], [0.582, 1.16, -2.6, -0.3, 0.9], [0.578, 1.04, -2.5, 0.8, 0.8], [0.564, 0.92, -2, 1.7, 0.7], [0.544, 0.84, -1.3, 2.4, 0.4], [0.52, 0.79, -0.3, 2.7, 0], [0.496, 0.79, 0.7, 2.6, -0.3], [0.476, 0.82, 1.6, 2.1, -0.6], [0.462, 0.89, 2.2, 1.3, -0.8], [0.458, 0.99, 2.6, 0.3, -0.9], [0.462, 1.09, 2.5, -0.8, -0.8], [0.476, 1.19, 2, -1.7, -0.7], [0.496, 1.27, 1.3, -2.4, -0.4]]
          .map(([t, x, ...to]) => ({ t, x, to, r: 2, fill: 'ink' })),
      ],
    },
  },
  tufts: [ // The jagged fluff of each cheek, three locks a side; the rest is the coat's.
    { path: [[64, -24, -10], [84, -29, -16], [102, -31, -20]], r: [15, 10, 1], pair: true },
    { path: [[66, 2, -8], [87, 6, -14], [107, 16, -20]], r: [17, 11, 1], pair: true },
    { path: [[57, 22, -4], [76, 31, -12], [93, 45, -20]], r: [15, 10, 1], pair: true },
  ],
  hair: { // Swept from the horn towards his left; right of the horn the head is bare, and so is the back but for a tuft (horns).
    fill: 'teal', proud: 4, flare: 0, coat: null,
    hem: {
      tips: [
        [-62, -76, -78], [-40, -74, -78], [-26, -27, -50], [-9, -14, -46], [13, -8, -44], [29, -17, -42], [45, -8, -46], [64, -24, -54], [80, -48, -78],
        ...[100, 124, 148, 172, 196, 220, 244, 270].map((lon) => [lon, -78, -79]), // Any higher, and paper shows under its edge from his left.
      ],
      depth: 16,
    },
  },
  horns: [
    { path: [[4, -72, 10], [26, -92, 8], [54, -102, 4]], r: [17, 11, 0.8], fill: 'teal' }, // The cowlick towards his left ear,
    { path: [[22, -79, 17], [37, -88, 14], [53, -96, 8]], r: [2, 4.5, 0.8], fill: 'cyan' }, // and the light under it.
    { path: [[3, -76, 28], [19, -62, 45], [25, -36, 60], [17, -10, 60], [-2, 14, 66]], r: [5, 11, 10.5, 7, 0.8], fill: 'cyan' }, // The bright lock, down between his eyes. It lies close, so that it stays on the face side on.
    { path: [[4, -72, -20], [9, -66, -48], [8, -44, -74]], r: [15, 10, 1], fill: 'teal' }, // The tuft behind, in two locks towards his right, and its streak.
    { path: [[-2, -74, -20], [-9, -66, -52], [-20, -31, -80]], r: [18, 13, 1], fill: 'teal' },
    { path: [[-2, -70, -49], [-7, -58, -68], [-13, -42, -80]], r: [2, 4, 0.8], fill: 'cyan' },
  ],
  neck: { kind: 'roll', fill: 'hood', r: 11, wide: [36, 34] },
  body: { fill: 'fur' }, // Its shade, a little under the hem, would read as black.
  coat: { fill: 'hood', hem: 115, proud: 4, skirt: 0.3, bands: [{ from: 110.5, to: 115, fill: 'gray' }] },
  sit: { shoulder: [34, 72, 14], elbow: [30, 96, 30], hand: [19, 118, 43], hip: [28, 116, 2], knee: [48, 118, 18], ankle: [53, 120, 30], foot: { c: [54, 121, 36], r: [17.5, 12.5, 15] } }, // Low and a little apart, so that the drawstrings hang clear of his forelegs.
  standing: { elbow: [48, 85, 8], hand: [57, 106, 14] }, // Held a little out, so that the short sleeves show against the front.
  legs: { r: [14, 12.5] },
  arms: { fill: 'hood', r: [12, 11.5], tuck: 0.6, zones: [{ from: 0.58, fill: 'fur', grow: 0 }, { from: 0.1, to: 0.61, fill: 'hood', grow: 2.4 }, { from: 0.54, to: 0.61, fill: 'hoodShade', grow: 2.6 }], hand: 'fur' },
  tail: { // On his right, as on both sheets: thick at the root, with a tuft round its point.
    kind: 'slim', fill: 'fur', path: [[0, 3, 0], [-32, 0, -34], [-68, -6, -58], [-97, -22, -62], [-112, -52, -50], [-116, -88, -34]], r: [18, 17, 15, 12, 21, 16, 0.8],
    zones: [{ from: 0.6, fill: 'teal' }],
    tufts: [
      { t: 0.61, to: [-16, -40, 9], r: 13, fill: 'fur', over: true }, // The tail itself, to its point, over the brush.
      { t: 0.86, to: [-20, -26, 0], r: 11, fill: 'teal' }, { t: 0.78, to: [24, -32, 0], r: 13, fill: 'teal' }, { t: 0.66, to: [22, -20, 0], r: 10, fill: 'teal' },
    ],
    plume: { from: 0.7, to: 0.86, rings: 2, n: 5, len: 1, r: 0.9 },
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
