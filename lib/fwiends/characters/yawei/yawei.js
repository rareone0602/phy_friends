/*
 * Yawei, a sky-blue dragon. Colors from the color bar on his reference sheet: sky, dark red, teal, yellow,
 * pale gray-blue and white. He takes the house figure, seated and standing. The white is deepened a little
 * so that it holds on paper.
 */
PhyFriends.define('yawei', {
  palette: {
    fur: '#5abed8', white: '#efeef3', iris: '#8a1420', blush: '#f2b3b4',
    mist: '#cfe1e8', teal: '#1c6c8e', yellow: '#f3d37c',
  },
  eyes: { at: [33, 3], size: [14, 32] },
  blush: { at: [56, 28], size: [23, 12] },
  marks: [
    { points: [[22, 26], [44, 20], [70, 6, 1], [98, 10], [96, 40], [60, 78], [30, 66]], pair: true, fill: 'mist' }, // Pale cheeks, a blue muzzle between.
    { shape: 'oval', at: [24, -26], size: [12, 19], tilt: 22, pair: true, fill: 'white' }, // The spots over his eyes.
    { on: 'body', half: [[0, 60], [20, 66], [25, 96], [18, 128], [0, 138]], fill: 'mist' },
  ],
  ears: { at: [54, -50], tip: [106, -128], w: 40, face: 16, round: 0.3, fill: 'mist', back: 'fur' },
  hair: {
    fill: 'white', proud: 7, flare: 10, skirt: 0.3,
    hem: { tips: [[-110, 50, 16], [-88, 28, -10], [-68, 0, -32], [-48, -22, -50], [-28, -38, -60], [-11, -46, -70], [11, -46, -60], [28, -38, -50], [48, -22, -32], [68, 0, -10], [88, 28, 16], [110, 50, 20]], back: 58, depth: 26 },
  },
  horns: [
    { path: [[0, -72, 4], [-3, -100, 4], [8, -128, -4]], r: [17, 11, 1], fill: 'white' },
    { path: [[66, -50, 4], [86, -68, 0], [106, -76, -4]], r: [14, 9, 1], fill: 'white', pair: true },
    { path: [[86, -16, 4], [104, -26, 0], [124, -26, -6]], r: [12, 9, 1], fill: 'white', pair: true },
    { path: [[89, 12, 4], [106, 14, -2], [122, 26, -8]], r: [11, 9, 1], fill: 'white', pair: true },
    { path: [[80, 36, -2], [92, 46, -6], [104, 60, -10]], r: [10, 8, 1], fill: 'white', pair: true },
  ],
  neck: { fill: 'white', hem: { n: 9, front: 104, back: 100, depth: 15 }, r: [46, 21, 38] },
  legs: { fill: 'fur' },
  tail: {
    kind: 'dragon', fill: 'fur',
    path: [[0, 0, 0], [30, 6, -20], [66, 6, -30], [94, -16, -28], [100, -52, -22]], r: [17, 15, 12, 12, 3],
    zones: [{ from: 0.34, to: 0.42, fill: 'yellow' }, { from: 0.42, to: 0.52, fill: 'white' }, { from: 0.66, fill: 'white', teeth: 2, grow: 3 }],
    tufts: [{ t: 0.84, to: [20, -22, 0], r: 11, fill: 'white' }, { t: 0.8, to: [-22, -24, 0], r: 10, fill: 'white' }],
  },
  extras: [
    // Locks of the mane down the back of the head.
    { on: 'head', name: 'lock', path: [[34, -56, -46], [50, -26, -72], [44, 8, -88]], r: [16, 15, 1], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 1, path: [[0, -62, -48], [0, -24, -84], [0, 20, -98]], r: [17, 18, 1], fill: 'white' },
    { on: 'head', name: 'horn', path: [[26, -66, 14], [40, -104, 10], [36, -142, -4]], r: [11, 8, 1.5], fill: 'white', pair: true },
    { on: 'body', name: 'wing', at: [30, 78, -34], face: 20, fill: 'fur', points: [[-4, 2], [26, -34], [76, -58, 1], [110, -14, 1], [92, -16], [86, 14, 1], [68, 6], [52, 32, 1], [32, 18], [2, 26]], pair: true },
    { on: 'body', name: 'web', step: 1, at: [30, 78, -34], face: 20, fill: 'teal', points: [[77, -45, 1], [98, -19, 1], [86, -22], [82, -4, 1]], pair: true, thick: 2 },
    { on: 'body', name: 'web', step: 1, at: [30, 78, -34], face: 20, fill: 'teal', points: [[70, -44, 1], [76, -2, 1], [62, -2], [52, 18, 1], [36, 6], [12, 12, 1], [34, -26]], pair: true, thick: 2 },
    { on: 'body', name: 'streak', step: 2, at: [30, 78, -34], face: 20, fill: 'yellow', points: [[38, -20, 1], [72, -13, 1], [73, -1, 1], [64, -2, 1]], pair: true, thick: 1 },
  ],
});
