/*
 * cowosus, an australian shepherd with a pineapple in him. Colors from examples/sheet.png; he wears
 * no accessories. The white is deepened a little so that it holds on paper, and the eyes' pale
 * blue a good deal, so that they read. His blush is pale yellow, as his owner asked.
 */
PhyFriends.define('cowosus', {
  palette: {
    fur: '#efeef3', iris: '#45aee0', blush: '#ffec85', lime: '#b4d973', leaf: '#81a34d', peach: '#fbcfa0',
    gold: '#fcc64c', amber: '#f29a1a', orange: '#f7973c', red: '#e8433f', mint: '#7fdcb0',
  },
  eyes: { at: [33, 0], size: [14, 33], L: { low: 'orange', split: 0.1 } },
  blush: { at: [61, 27], size: [24, 13] },
  marks: [
    { points: [[-12, -50, 1], [-8, -20], [-14, 14], [-40, 24], [-70, 16], [-100, 4], [-98, -40], [-60, -84], [-30, -76]], fill: 'lime' }, // Round his right eye only.
    { points: [[26, 22], [52, 14], [78, 4, 1], [82, 14, 1], [94, 14, 1], [88, 28, 1], [92, 40, 1], [66, 66], [30, 80], [32, 50]], pair: true, fill: 'peach' },
    { shape: 'line', points: [[-42, 23], [-20, 16], [0, 13], [20, 16], [42, 23]], width: 5.5, fill: 'mint' },
    { shape: 'oval', at: [28, -30], size: [18, 12], tilt: -8, pair: true, fill: 'peach' },
    { on: 'body', half: [[0, 40], [34, 50], [40, 84], [26, 108], [10, 126], [0, 134]], fill: 'furShade' }, // A white belly on golden hips.
    { on: 'body', shape: 'star', at: [0, 119], size: [19, 19], fill: 'gold' },
    { on: 'body', turn: 180, points: [[0, 78, 1], [6, 92], [22, 88, 1], [12, 104], [0, 110], [-12, 104], [-22, 88, 1], [-6, 92]], fill: 'lime' }, // Pineapple leaves over the tail.
    { on: 'arm', shape: 'oval', t: 0.3, turn: 20, size: [9, 8], fill: 'lime' },
    { on: 'leg', shape: 'diamond', t: 0.46, turn: 6, size: [19, 25], fill: 'amber' },
  ],
  ears: {
    at: [50, -54], w: 52, face: 14, round: 0.5, fill: 'lime', inner: 'fur', inset: 0.3,
    R: { tip: [82, -142], zones: [{ from: 0.68, fill: 'leaf' }] },
    L: { tip: [84, -128], inner: null, fold: { at: 0.54, drop: 54, out: 20, forward: 18, spread: 0.95, tip: { from: 0.52, fill: 'leaf' } } },
  },
  tufts: [
    { path: [[74, 10, -14], [92, 6, -14], [108, 14, -14]], r: [15, 9, 1], pair: true },
    { path: [[66, 32, -14], [82, 38, -14], [97, 52, -14]], r: [14, 9, 1], pair: true },
  ],
  horns: [ // The curl on his crown, a shaggy fringe under it, and two locks at the back.
    { path: [[2, -66, 10], [-10, -98, 8], [4, -126, 8], [34, -126, 8]], r: [17, 11, 8.5, 1], fill: 'fur', zones: [{ from: 0.52, fill: 'red', teeth: 2 }] },
    { path: [[0, -70, 20], [-28, -68, 36], [-54, -42, 40]], r: [13, 12, 1], fill: 'fur' },
    { path: [[-2, -66, 30], [-14, -56, 52], [-22, -36, 60]], r: [13, 11, 1], fill: 'fur' },
    { path: [[4, -66, 30], [14, -58, 52], [12, -38, 64]], r: [13, 11, 1], fill: 'fur' },
    { path: [[4, -70, 20], [32, -68, 36], [54, -46, 42]], r: [13, 12, 1], fill: 'fur' },
    { path: [[14, -58, -50], [28, -30, -76], [20, 4, -88]], r: [15, 14, 1], fill: 'fur', pair: true },
  ],
  neck: { fill: 'fur', trim: { fill: 'lime', width: 5 }, hem: { n: 9, front: 106, back: 92, depth: 13 }, r: [45, 21, 36] },
  body: { fill: 'goldShade' },
  arms: { fill: 'fur', zones: [{ from: 0.48, to: 0.58, fill: 'peach', teeth: 3, grow: 1.5 }], hand: 'fur' },
  legs: { fill: 'gold', zones: [{ from: 0.64, to: 0.76, fill: 'peach', teeth: 3, grow: 1.5 }, { from: 0.76, fill: 'fur' }], foot: 'fur' },
  tail: {
    fill: 'gold', zones: [{ from: 0.56, fill: 'fur', teeth: 4 }, { from: 0.74, fill: 'lime', teeth: 4 }],
    tufts: [{ t: 0.84, to: [-28, -14, 4], r: 13, fill: 'lime' }, { t: 0.8, to: [40, -20, 0], r: 15, fill: 'lime' }],
  },
});
