/*
 * cowosus, an australian shepherd with a pineapple in him. Colors from examples/sheet.png; he wears
 * no accessories. The white is the sheet's cool one, deepened so that it holds on warm paper, and the
 * eyes' pale blue is deepened a good deal, so that they read. His blush is pale yellow, as his owner asked.
 */
PhyFriends.define('cowosus', {
  palette: {
    fur: '#e9eaef', iris: '#1f94c6', blush: '#fff08c', lime: '#aed66c', leaf: '#7a9e48', peach: '#fbc99b',
    gold: '#fcc244', amber: '#ee8f16', orange: '#f3892a', red: '#e8433f', mint: '#6fd6a8', yellow: '#ffe250',
  },
  eyes: { at: [33, 0], size: [15, 34], L: { low: 'orange', split: 0.18 } }, // The left eye's foot is orange, as his owner asked.
  blush: { at: [55, 34], size: [25, 14] },
  mouth: { at: [0, 33], tongue: 'yellow' }, // Below the mint band; the sheet's tongue is yellow.
  marks: [
    { points: [[-12, -50, 1], [-8, -20], [-13, 14], [-40, 26], [-70, 22], [-100, 34], [-124, 34], [-140, -10], [-128, -56], [-78, -98], [-30, -80]], fill: 'lime' }, // Round his right eye only, and on to the back of his head.
    { points: [[24, 27], [50, 20], [74, 15], [98, 14], [102, 28], [86, 46], [62, 60], [30, 70], [31, 50]], pair: true, fill: 'peach' },
    { shape: 'line', points: [[-40, 27], [-21, 21], [0, 18], [21, 21], [40, 27]], width: 6, fill: 'mint' },
    { shape: 'oval', at: [29, -32], size: [18, 12], tilt: -8, pair: true, fill: 'peach' },
    { on: 'body', half: [[0, 40], [32, 50], [32, 80], [24, 100], [16, 120], [0, 134]], fill: 'fur' }, // A white belly on golden hips.
    { on: 'body', shape: 'star', at: [0, 117], size: [22, 22], fill: 'gold' },
    { on: 'body', turn: 180, points: [[0, 84, 1], [7, 98], [28, 90, 1], [16, 109], [0, 117], [-16, 109], [-28, 90, 1], [-7, 98]], fill: 'lime' }, // Pineapple leaves over the tail.
    { on: 'arm', shape: 'oval', t: 0.24, turn: 24, size: [10, 9], fill: 'lime' },
    { on: 'arm', shape: 'oval', t: 0.36, turn: 60, size: [8, 8], fill: 'lime' },
    { on: 'leg', when: 'sit', shape: 'diamond', t: 0.64, turn: -12, size: [16, 30], fill: 'amber' }, // Long, since the knee foreshortens it.
    { on: 'leg', when: 'stand', shape: 'diamond', t: 0.58, turn: 6, size: [14, 19], fill: 'amber' },
    ...[90, 180].map((turn) => ({ on: 'leg', shape: 'diamond', t: 0.54, turn, size: [12, 17], fill: 'amber' })),
    ...[['sit', [25, 107]], ['stand', [50, 105]]].map(([when, at]) => ({ on: 'hand', when, shape: 'ring', at, size: [10, 10], width: 4, fill: 'yellow' })), // A pineapple ring on the back of each hand.
    { on: 'foot', when: 'sit', shape: 'oval', at: [55, 122], size: [17, 12], fill: 'yellow' }, // The sheet's yellow paw pads.
    ...[[45, 110], [55, 106], [65, 110]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [7, 7.5], fill: 'yellow' })),
  ],
  ears: {
    at: [50, -52], w: 68, face: 14, round: 0.6, fill: 'lime', inner: 'fur', inset: 0.36,
    R: { tip: [80, -142], zones: [{ from: 0.64, fill: 'leaf' }], fluff: { fill: 'lime', to: 0.16 } },
    L: { at: [55, -57, 6], tip: [68, -126, -10], w: 70, face: 36, inner: null, fold: { at: 0.5, drop: 58, out: 16, forward: 20, spread: 1.15, tip: { from: 0.55, fill: 'leaf' } } },
  },
  tufts: [ // The side of the head is lime on his right and white on his left; the lower tufts are the peach cheeks'.
    { path: [[-72, -14, -20], [-86, -10, -18], [-97, 0, -16]], r: [14, 9, 1.5], fill: 'lime' },
    { path: [[72, -14, -20], [86, -10, -18], [97, 0, -16]], r: [14, 9, 1.5] },
    ...[[[64, 28], [82, 22], [97, 24]], [[58, 34], [75, 36], [87, 41]], [[46, 43], [60, 46], [70, 51]]].map((path) => ({ path: path.map(([x, y], i) => [x, y, 2 - 3 * i]), r: [12, 8, 1.5], pair: true, fill: 'peach' })),
  ],
  horns: [ // The red-tipped curl on his crown, a lock beside it, and the shaggy white under it.
    { path: [[4, -66, 8], [-10, -94, 0], [-5, -118, 2], [13, -131, 14], [37, -127, 28]], r: [18, 12, 11, 9, 1.5], fill: 'fur', zones: [{ from: 0.52, fill: 'red', teeth: 2 }] },
    { path: [[10, -70, 14], [27, -79, 16], [43, -78, 18]], r: [14, 9, 1.5], fill: 'fur' },
    { path: [[-2, -70, 20], [-30, -70, 36], [-56, -48, 40]], r: [14, 12, 1.5], fill: 'fur' },
    { path: [[-2, -66, 30], [-16, -60, 50], [-22, -42, 58]], r: [13, 11, 1.5], fill: 'fur' },
  ],
  neck: { fill: 'fur', trim: { fill: 'lime', width: 8 }, flare: 5, r: [42, 20, 35], // A bib of fur, longest in front, tipped like a pineapple's leaves.
    hem: { tips: [[0, 107], [26, 99], [54, 90], [84, 83], [114, 80]], sym: true, depth: 13, back: 82 } },
  body: { fill: 'gold', build: [1.08, 1, 1.04] },
  sit: { elbow: [36, 88, 24], hand: [24, 110, 40], hip: [28, 110, 2], knee: [54, 100, 18], ankle: [54, 118, 36], foot: { c: [54, 118, 42], r: [18, 17, 14] } },
  arms: { fill: 'fur', zones: [{ from: 0.46, to: 0.58, fill: 'peach', teeth: 3, grow: 1.5 }], hand: 'fur' },
  legs: { fill: 'gold', zones: [{ from: 0.76, to: 0.87, fill: 'peach', teeth: 3, grow: 1.5 }, { from: 0.87, fill: 'fur' }], foot: 'fur' },
  tail: { // Gold, then white, then three lime points.
    fill: 'gold', r: [8, 20, 31, 28, 5], zones: [{ from: 0.62, fill: 'fur', teeth: 4 }, { from: 0.78, fill: 'lime', teeth: 4 }],
    tufts: [{ t: 0.84, to: [-26, -30, 4], r: 15, fill: 'lime' }, { t: 0.8, to: [32, -34, 0], r: 15, fill: 'lime' }],
  },
});
