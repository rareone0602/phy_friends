/*
 * cowosus, an australian shepherd with a pineapple in him. Colors from examples/sheet.png; he wears
 * no accessories. The white is the sheet's cool one, deepened so that it holds on warm paper, and the
 * eyes' pale blue is deepened a good deal, so that they read. His blush is pale yellow, as his owner asked.
 */
PhyFriends.define('cowosus', {
  palette: {
    fur: '#e9eaef', iris: '#1f94c6', blush: '#fff08c', lime: '#aed66c', leaf: '#7a9e48', peach: '#fbc99b',
    gold: '#fcc244', amber: '#e5820f', orange: '#f3892a', red: '#e8433f', mint: '#6fd6a8', yellow: '#ffe250',
  },
  eyes: { at: [33, 0], size: [14, 33], L: { low: 'orange', split: 0.18 } }, // The left eye's foot is orange, as his owner asked.
  blush: { at: [54, 32], size: [22, 12] },
  mouth: { at: [0, 34], tongue: 'yellow' }, // Below the mint band; the sheet's tongue is yellow.
  marks: [
    { points: [[-12, -50, 1], [-8, -20], [-12, 10], [-26, 26], [-70, 24], [-100, 34], [-124, 34], [-140, -10], [-128, -56], [-78, -98], [-30, -80]], fill: 'lime' }, // Round his right eye only, and on to the back of his head.
    { half: [[0, 19], [40, 21], [70, 14], [100, 10], [114, 18], [112, 34], [96, 50], [74, 62], [50, 63], [32, 57], [0, 56]], fill: 'peach' }, // The cheeks, from the band to the jaw,
    { half: [[0, 14], [16, 18], [27, 32], [27, 46], [20, 55], [0, 57]], fill: 'fur' }, // and the white muzzle between them.
    { half: [[0, 15], [24, 16.5], [52, 21, 1], [26, 22.5], [0, 21.5]], fill: 'mint' },
    { points: [[37, -31, 1], [38, -36], [29, -39], [20, -33], [22, -27], [30, -25], [37, -27]], pair: true, fill: 'peach' }, // Each brow has the sheet's bite out of its outer side.
    { on: 'body', points: [[6, 137, 1], [15, 124], [27, 106], [42, 93], [62, 88], [88, 90], [100, 104], [84, 126], [40, 140]], pair: true, fill: 'gold' }, // Golden hips round a white belly,
    { on: 'body', turn: 180, half: [[0, 102], [30, 99], [62, 93], [84, 91], [92, 104], [74, 126], [36, 135], [0, 136]], fill: 'gold' }, // and all round behind.
    { on: 'body', shape: 'star', at: [0, 111], size: [19, 19], fill: 'gold' },
    { on: 'body', turn: 180, points: [[0, 81, 1], [5, 92], [5, 104, 1], [13, 94], [29, 90, 1], [20, 100], [6, 112], [-6, 112], [-20, 100], [-29, 90, 1], [-13, 94], [-5, 104, 1], [-5, 92]], fill: 'lime' }, // Pineapple leaves over the tail.
    { on: 'body', when: 'sit', shape: 'diamond', at: [50, 95], size: [13, 16], pair: true, fill: 'amber' },
    { on: 'body', when: 'stand', shape: 'diamond', at: [28, 115], size: [14, 18], pair: true, fill: 'amber' },
    { on: 'arm', shape: 'oval', t: 0.27, turn: 40, size: [10, 9], fill: 'lime' },
    { on: 'arm', when: 'stand', shape: 'oval', t: 0.42, turn: 80, size: [8, 7], fill: 'lime' },
    ...[90, 180].map((turn) => ({ on: 'leg', when: 'stand', shape: 'diamond', t: 0.54, turn, size: [12, 17], fill: 'amber' })),
    { on: 'hand', when: 'stand', shape: 'ring', at: [50, 105], size: [10, 10], width: 4, fill: 'yellow' }, // A pineapple ring on the back of each hand; seated, the paws are down and only the pads are yellow.
    { on: 'foot', when: 'sit', shape: 'oval', at: [52, 123.5], size: [16, 11], fill: 'yellow' }, // The sheet's yellow paw pads.
    ...[[42.5, 113], [52, 109.5], [61.5, 113]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [6.5, 7], fill: 'yellow' })),
  ],
  ears: {
    at: [50, -52], w: 68, face: 14, round: 0.6, fill: 'lime', inner: 'fur', inset: 0.36,
    R: { tip: [80, -142], zones: [{ from: 0.64, fill: 'leaf' }], fluff: { fill: 'lime', to: 0.16 } },
    L: { at: [58, -56, 6], tip: [68, -127, -4], w: 74, face: 20, inner: null, fold: { at: 0.5, drop: 62, out: 14, forward: 20, spread: 1.05, tip: { from: 0.52, fill: 'leaf' } } },
  },
  tufts: [ // The side of the head is lime on his right and white on his left; the lower tufts are the peach cheeks'.
    { path: [[-72, -14, -20], [-86, -10, -18], [-97, 0, -16]], r: [14, 9, 1.5], fill: 'lime' },
    { path: [[72, -14, -20], [86, -10, -18], [97, 0, -16]], r: [14, 9, 1.5] },
    ...[[[64, 28], [82, 22], [97, 24]], [[58, 34], [75, 36], [87, 41]], [[46, 43], [60, 46], [70, 51]]].map((path) => ({ path: path.map(([x, y], i) => [x, y, 2 - 3 * i]), r: [12, 8, 1.5], pair: true, fill: 'peach' })),
  ],
  horns: [ // The red-tipped curl on his crown, and the shaggy white under it that falls over the top of the lime.
    { path: [[-2, -66, 18], [-14, -94, 14], [-9, -119, 14], [9, -132, 20], [36, -130, 28]], r: [17, 12, 10.5, 8.5, 1.5], fill: 'fur', zones: [{ from: 0.52, fill: 'red', teeth: 2 }] },
    { path: [[12, -66, 20], [26, -84, 18], [42, -91, 18]], r: [15, 10, 1.5], fill: 'fur' },
    { path: [[14, -66, 26], [38, -73, 32], [58, -66, 34]], r: [14, 10, 1.5], fill: 'fur' },
    { path: [[-8, -70, 14], [-34, -76, 26], [-60, -62, 34]], r: [13, 10, 1.5], fill: 'fur' },
    { path: [[-6, -68, 28], [-30, -64, 42], [-46, -44, 50]], r: [13, 10, 1.5], fill: 'fur' },
    { path: [[0, -66, 32], [-16, -58, 52], [-24, -38, 60]], r: [13, 10, 1.5], fill: 'fur' },
  ],
  neck: { fill: 'fur', trim: { fill: 'lime', width: 8 }, flare: 2, spread: 0.1, r: [43, 20, 32], // A bib of fur, longest in front, tipped like a pineapple's leaves.
    hem: { tips: [[0, 97], [26, 90], [54, 83], [84, 78], [114, 77]], sym: true, depth: 12, back: 78 } },
  body: { fill: 'fur', build: [1.04, 1, 1.04] },
  sit: { hand: [22, 114, 42], knee: [42, 117, 20], foot: { c: [52, 119, 40], r: [18, 14.5, 14] } },
  arms: { fill: 'fur', zones: [{ from: 0.58, to: 0.7, fill: 'peach', teeth: 3, grow: 1.5 }], hand: 'fur' },
  legs: { fill: 'gold', zones: [{ from: 0.76, to: 0.87, fill: 'peach', teeth: 3, grow: 1.5 }, { from: 0.87, fill: 'fur' }], foot: 'fur' },
  tail: { // Gold, then white, then three lime points.
    fill: 'gold', path: [[0, 0, 0], [34, 4, -14], [68, -12, -24], [92, -44, -24], [98, -106, -18]], r: [8, 20, 31, 27, 2],
    zones: [{ from: 0.58, to: 0.8, fill: 'fur', teeth: 4 }, { from: 0.74, fill: 'lime', teeth: 4, grow: 2.4 }],
    tufts: [{ t: 0.78, to: [-24, -44, 4], r: 17, fill: 'lime' }, { t: 0.78, to: [34, -38, 0], r: 17, fill: 'lime' }],
  },
});
