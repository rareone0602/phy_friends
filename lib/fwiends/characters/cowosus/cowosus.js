/*
 * cowosus, an australian shepherd with a pineapple in him. Colors from examples/sheet.png; he wears
 * no accessories. The white is a warm cream, deepened so that it holds on paper, and the eyes' pale
 * blue is deepened a good deal, so that they read. His blush is pale yellow, as his owner asked.
 */
PhyFriends.define('cowosus', {
  palette: {
    fur: '#f0ebe0', iris: '#2596c8', blush: '#fff08c', lime: '#aed46b', leaf: '#7a9e48', peach: '#f9c594',
    gold: '#fcc244', amber: '#ee8f16', orange: '#f3892a', red: '#e8433f', mint: '#6fd6a8',
  },
  eyes: { at: [33, 0], size: [14, 33], L: { low: 'orange', split: 0.18 } }, // The left eye's foot is orange, as his owner asked.
  blush: { at: [55, 32], size: [25, 14] },
  mouth: { at: [0, 31] }, // Below the mint band.
  marks: [
    { points: [[-12, -50, 1], [-8, -20], [-14, 14], [-40, 24], [-70, 16], [-100, 4], [-98, -40], [-60, -84], [-30, -76]], fill: 'lime' }, // Round his right eye only.
    { points: [[26, 22], [52, 14], [78, 4, 1], [82, 14, 1], [94, 14, 1], [88, 28, 1], [92, 40, 1], [66, 66], [30, 80], [32, 50]], pair: true, fill: 'peach' },
    { shape: 'line', points: [[-42, 25], [-20, 19], [0, 16], [20, 19], [42, 25]], width: 5.5, fill: 'mint' },
    { shape: 'oval', at: [28, -30], size: [18, 12], tilt: -8, pair: true, fill: 'peach' },
    { on: 'body', half: [[0, 40], [36, 50], [42, 80], [30, 104], [14, 126], [0, 134]], fill: 'fur' }, // A white belly on golden hips.
    { on: 'body', shape: 'star', at: [0, 117], size: [21, 21], fill: 'gold' },
    { on: 'body', turn: 180, points: [[0, 74, 1], [7, 90], [26, 84, 1], [14, 104], [0, 112], [-14, 104], [-26, 84, 1], [-7, 90]], fill: 'lime' }, // Pineapple leaves over the tail.
    { on: 'arm', shape: 'oval', t: 0.24, turn: 24, size: [10, 9], fill: 'lime' },
    { on: 'arm', shape: 'oval', t: 0.36, turn: 60, size: [8, 8], fill: 'lime' },
    { on: 'leg', shape: 'diamond', t: 0.42, turn: 6, size: [19, 26], fill: 'amber' },
    { on: 'leg', shape: 'diamond', t: 0.42, turn: 90, size: [17, 23], fill: 'amber' },
    { on: 'leg', shape: 'diamond', t: 0.42, turn: 180, size: [17, 23], fill: 'amber' },
  ],
  ears: {
    at: [50, -54], w: 54, face: 14, round: 0.5, fill: 'lime', inner: 'fur', inset: 0.34,
    R: { tip: [82, -144], zones: [{ from: 0.66, fill: 'leaf' }] },
    L: { tip: [84, -126], inner: null, fold: { at: 0.52, drop: 58, out: 18, forward: 20, spread: 1.05, tip: { from: 0.42, fill: 'leaf' } } },
  },
  tufts: [ // The side of the head is lime on his right and white on his left; the lower tufts are the peach cheeks'.
    { path: [[-74, 4, -28], [-92, -2, -26], [-108, 4, -22]], r: [14, 9, 1], fill: 'lime' },
    { path: [[74, 4, -28], [92, -2, -26], [108, 4, -22]], r: [14, 9, 1] },
    { path: [[74, 22, -8], [90, 26, -8], [105, 37, -8]], r: [13, 9, 1], pair: true, fill: 'peach' },
    { path: [[62, 38, -8], [76, 46, -8], [88, 59, -8]], r: [12, 8, 1], pair: true, fill: 'peach' },
  ],
  horns: [ // The red-tipped curl on his crown, the shaggy white of the crown under it, and two locks at the back.
    { path: [[4, -66, 10], [-12, -96, 8], [-4, -126, 8], [16, -140, 8], [40, -136, 8]], r: [16, 10, 9, 7, 1], fill: 'fur', zones: [{ from: 0.5, fill: 'red', teeth: 2 }] },
    { path: [[-2, -70, 20], [-30, -70, 36], [-56, -48, 40]], r: [14, 12, 1], fill: 'fur' },
    { path: [[-2, -66, 30], [-16, -60, 50], [-22, -42, 58]], r: [13, 11, 1], fill: 'fur' },
    { path: [[4, -66, 30], [6, -58, 54], [2, -38, 66]], r: [13, 11, 1], fill: 'fur' },
    { path: [[14, -58, -50], [28, -30, -76], [20, 4, -88]], r: [15, 14, 1], fill: 'fur', pair: true },
  ],
  neck: { fill: 'fur', trim: { fill: 'lime', width: 7 }, hem: { n: 9, front: 99, back: 84, depth: 14 }, r: [42, 20, 35] },
  body: { fill: 'gold' },
  sit: { elbow: [37, 88, 24], hand: [27, 112, 38], foot: { c: [44, 117, 46], r: [17, 16, 14] } },
  arms: { fill: 'fur', zones: [{ from: 0.46, to: 0.58, fill: 'peach', teeth: 3, grow: 1.5 }], hand: 'fur' },
  legs: { fill: 'gold', zones: [{ from: 0.64, to: 0.76, fill: 'peach', teeth: 3, grow: 1.5 }, { from: 0.76, fill: 'fur' }], foot: 'fur' },
  tail: { // Gold, then white, then three lime points.
    fill: 'gold', zones: [{ from: 0.54, fill: 'fur', teeth: 4 }, { from: 0.72, fill: 'lime', teeth: 4 }],
    tufts: [{ t: 0.82, to: [-26, -30, 4], r: 14, fill: 'lime' }, { t: 0.78, to: [30, -34, 0], r: 14, fill: 'lime' }],
  },
});
