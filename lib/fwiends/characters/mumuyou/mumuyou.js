/*
 * mumuyou, a white fox with a messy cream mop. Colors from the color bar of examples/sheet.png; the white is the
 * house's white for paper, and no bluer. The owner's decisions: the right eye is blue and the left is
 * yellow, plain, with no ring round the yellow one.
 */
PhyFriends.define('mumuyou', {
  palette: {
    fur: '#efeef3', iris: '#4690e0', gold: '#e3a81a', blush: '#fcbcc2',
    hair: '#faedc9', straw: '#f0d290', wheat: '#eac67c', sky: '#93d1f8', pink: '#fcacb0', salmon: '#fc9494', yellow: '#fadc62',
  },
  eyes: { at: [34, 4], size: [14.5, 34], R: { fill: 'iris' }, L: { fill: 'gold' } },
  blush: { at: [56, 28], size: [25, 14], tilt: -8 },
  marks: [
    { shape: 'diamond', at: [-34, -30], size: [15, 21], tilt: 8, fill: 'sky' }, // Over the right eye, in the parting of the locks.
    // Partings in the mop, from the crown out.
    { on: 'hair', points: [[-24, -76, 1], [-48, -52], [-62, -16, 1], [-52, -34], [-40, -54]], fill: 'wheat' },
    { on: 'hair', points: [[20, -76, 1], [34, -54], [41, -20, 1], [43, -40], [40, -58]], fill: 'wheat' },
    { on: 'hair', shape: 'leaf', at: [0, -30], size: [8, 60], tilt: 8, turn: 108, fill: 'wheat' },
    { on: 'hair', shape: 'leaf', at: [0, -30], size: [8, 60], tilt: -8, turn: -108, fill: 'wheat' },
    { on: 'hair', shape: 'leaf', at: [-24, -18], size: [8, 66], tilt: 12, turn: 180, fill: 'wheat' },
    { on: 'hair', shape: 'leaf', at: [26, -18], size: [8, 66], tilt: -12, turn: 180, fill: 'wheat' },
    // The mark on the left foreleg: a blue ring between two yellow arcs.
    { on: 'armL', shape: 'oval', t: 0.53, turn: 0, size: [16, 26], fill: 'yellow' },
    { on: 'armL', shape: 'oval', t: 0.53, turn: 0, size: [26, 19], fill: 'fur' },
    { on: 'armL', shape: 'oval', t: 0.53, turn: 0, size: [15, 15], fill: 'sky' },
    { on: 'armL', shape: 'oval', t: 0.53, turn: 0, size: [7.5, 7.5], fill: 'fur' },
    { on: 'armR', shape: 'oval', t: 0.5, turn: -50, size: [20, 17], fill: 'sky' }, // At the right elbow.
    // The moon on the tail, open towards the tip, yellow and then pink, with a blue dot and a salmon speck in the opening.
    { on: 'tail', shape: 'oval', t: 0.52, turn: 0, size: [35, 35], fill: 'yellow' },
    { on: 'tail', t: 0.52, turn: 0, points: [[0, 0, 1], [6, -16.5, 1], [13.5, -11], [17.5, 0], [14.5, 10], [8, 15.6, 1]], fill: 'pink' },
    { on: 'tail', shape: 'oval', t: 0.545, turn: 3, size: [24, 24], fill: 'fur' },
    { on: 'tail', shape: 'oval', t: 0.605, turn: 4, size: [8, 8], fill: 'sky' },
    { on: 'tail', shape: 'oval', t: 0.65, turn: 14, size: [4, 4], fill: 'salmon' },
    // The white fur round the top of each sock.
    { on: 'foot', when: 'sit', points: [[26, 96], [70, 96], [70, 107, 1], [62, 104], [57, 111, 1], [51, 106], [46, 112, 1], [40, 105], [32, 110, 1]], fill: 'fur' },
    { on: 'foot', when: 'sit', turn: 180, points: [[33, 114, 1], [36, 108], [43, 105], [50, 104], [57, 105], [64, 108], [67, 114, 1], [61, 109], [56, 113, 1], [50, 108], [44, 113, 1], [39, 109]], fill: 'fur' },
  ],
  ears: {
    at: [54, -55], tip: [84, -130], w: 70, face: 16, round: 0.5, fill: 'sky', inner: 'pink', inset: 0.32,
    fluff: { fill: 'fur', to: 0.42 },
  },
  hair: {
    fill: 'hair', proud: 12, flare: 8,
    hem: { tips: [[-168, 40, -4], [-146, 25, -2], [-121, 35, -10], [-88, 8, -14], [-66, 4, -26], [-47, -9, -68], [5, 0, -36], [20, -13, -46], [46, -9, -28], [67, 4, -14], [88, 8, -12], [108, 28, -4], [131, 36, -4], [155, 24, -2], [174, 32, -4]] },
  },
  horns: [ // The curl on the crown and the loose ends of the mop.
    { path: [[4, -78, 4], [-8, -100, 6], [0, -124, 6], [24, -138, 6]], r: [11, 9, 6, 1], fill: 'hair' },
    { path: [[78, -36, -4], [94, -26, -6], [107, -20, -8]], r: [13, 9, 1], fill: 'hair', pair: true },
    // Its under-locks beside the eyes, which stay behind the face from every side.
    { key: 99, path: [[78, -24, -12], [98, -8, -14], [114, 4, -14]], r: [16, 12, 1], fill: 'straw', pair: true },
    { key: 99, path: [[76, 0, -14], [93, 13, -16], [105, 27, -16]], r: [14, 11, 1], fill: 'straw', pair: true },
  ],
  tufts: [
    { path: [[72, 18, -2], [92, 23, -2], [109, 34, -2]], r: [15, 11, 1.5], pair: true },
    { path: [[62, 34, 2], [78, 42, 2], [90, 55, 2]], r: [14, 10, 1.5], pair: true },
  ],
  // The chest comes to a point between the forelegs, so that the mark on the left one shows.
  neck: { fill: 'fur', hem: { tips: [[0, 103, 87], [12, 95, 72], [48, 80, 66], [80, 78, 66], [112, 80]], sym: true, back: 80, depth: 12 }, r: [35, 19, 32], flare: 3, spread: 0.18 },
  arms: { L: { zones: [{ from: 0.72, fill: 'pink', teeth: 3 }] } },
  legs: { r: [16, 13], zones: [{ from: 0.62, fill: 'sky', teeth: 3 }] },
  // The forepaws rest between the hind feet, whose socks point at us at either side, as in examples/sitting.png.
  sit: { shoulder: [38, 70, 8], elbow: [46, 92, 28], hand: [17, 119, 46], knee: [49, 115, 24], ankle: [50, 118, 34], foot: { c: [50, 118, 38], r: [18, 15, 14] } },
  tail: { // On his right, clear of the ponytail.
    path: [[0, 0, 0], [-44, 0, -18], [-84, -10, -26], [-109, -52, -22], [-106, -124, -14]], r: [9, 22, 33, 30, 2],
    zones: [{ from: 0.75, fill: 'salmon', teeth: 4 }],
    tufts: [{ t: 0.82, to: [-24, -22, 0], r: 12, fill: 'salmon' }],
  },
  extras: [
    // The under-locks of the mop, which show below its hem at the sides and the back.
    { on: 'head', name: 'locks', wrap: 'head', key: 109, fill: 'straw', proud: 8, flare: 9,
      hem: { tips: [[-157, 49, 10], [-133, 44, 10], [-110, 30, -46], [-60, -70, -74], [0, -76, -78], [60, -70, -46], [112, 34, 10], [120, 42, 10], [143, 48, 10], [165, 43, 10], [183, 49, 10]] } },
    // The long tail of hair at the nape, with its red tie, falling behind the left shoulder.
    { on: 'body', name: 'ponytail', step: 12, path: [[12, 44, -38], [46, 56, -46], [72, 78, -46], [80, 114, -38]], r: [8, 12, 12, 1],
      fill: 'straw', zones: [{ from: 0.36, to: 0.47, fill: 'salmon', grow: 1.5 }] },
  ],
});
