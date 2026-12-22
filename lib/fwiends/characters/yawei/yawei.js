/*
 * Yawei, a sky-blue dragon in a big spiky white mane. Colors from the color bar on his reference sheet: sky, dark
 * red, teal, yellow, pale gray-blue and white. The white leans to the lavender the sheet shades it with, and is
 * deepened so that it holds on paper; the mane's back layer is its shade. He takes the house figure.
 */
PhyFriends.define('yawei', {
  palette: {
    fur: '#58bfdc', white: '#e7e5f1', iris: '#86101d', blush: '#f0a3b2',
    mist: '#c3dbe5', teal: '#17617f', yellow: '#f3cf6c',
  },
  eyes: { at: [33, 3], size: [14, 33] },
  blush: { at: [57, 29], size: [24, 13] },
  marks: [
    { points: [[22, 26], [44, 20], [70, 6, 1], [98, 10], [96, 40], [60, 78], [30, 66]], pair: true, fill: 'mist' }, // Pale cheeks, a blue muzzle between.
    { shape: 'oval', at: [23, -27], size: [12, 20], tilt: 22, pair: true, fill: 'white' }, // The spots over his eyes.
    { on: 'body', half: [[0, 60], [20, 66], [25, 96], [18, 128], [0, 138]], fill: 'mist' },
  ],
  ears: { at: [60, -46], tip: [112, -116], w: 44, face: 20, round: 0.35, fill: 'fur', inner: 'mist', inset: 0.24 },
  hair: {
    fill: 'white', proud: 7, flare: 9, skirt: 0.3,
    hem: { tips: [[-106, 50, 14], [-86, 26, -12], [-66, -4, -34], [-46, -26, -52], [-26, -40, -68], [26, -40, -52], [46, -26, -34], [66, -4, -12], [86, 26, 14], [106, 50, 20]], back: 54, depth: 26 },
  },
  horns: [
    // The mane: white locks at the front, and longer ones in the shade that lie behind the head from every side (key).
    { path: [[68, -48, 6], [90, -58, 2], [110, -62, -4]], r: [14, 9, 1], fill: 'white', pair: true },
    { path: [[84, -20, 6], [104, -22, 2], [124, -18, -4]], r: [14, 9, 1], fill: 'white', pair: true },
    { path: [[86, 10, 6], [106, 16, 2], [123, 28, -4]], r: [13, 9, 1], fill: 'white', pair: true },
    { path: [[76, 34, 2], [89, 44, -2], [100, 57, -6]], r: [12, 8, 1], fill: 'white', pair: true },
    { path: [[44, -66, -16], [62, -94, -30], [70, -116, -44]], r: [16, 11, 1], key: 89, fill: 'whiteShade', pair: true },
    { path: [[76, -34, -18], [104, -44, -34], [130, -42, -50]], r: [16, 11, 1], key: 89, fill: 'whiteShade', pair: true },
    { path: [[80, -4, -18], [108, 2, -34], [132, 10, -50]], r: [16, 11, 1], key: 89, fill: 'whiteShade', pair: true },
    { path: [[74, 24, -18], [96, 36, -32], [115, 48, -44]], r: [15, 10, 1], key: 89, fill: 'whiteShade', pair: true },
    { path: [[0, -70, -20], [0, -104, -26], [2, -138, -34]], r: [20, 15, 1], key: 89, fill: 'whiteShade' }, // The crest, between the horns.
    { path: [[0, -70, 6], [-2, -94, 6], [2, -116, 0]], r: [15, 10, 1], fill: 'white' },
  ],
  neck: { fill: 'white', hem: { n: 9, front: 101, back: 96, depth: 16 }, r: [44, 21, 37] },
  legs: { fill: 'fur' },
  tail: {
    kind: 'dragon', fill: 'fur',
    path: [[0, 0, 0], [28, 8, -28], [62, 10, -50], [92, -4, -58], [102, -40, -52]], r: [17, 15, 12, 11, 15, 13, 1],
    zones: [{ from: 0.36, to: 0.41, fill: 'yellow' }, { from: 0.41, to: 0.48, fill: 'white' }, { from: 0.48, to: 0.53, fill: 'yellow' }, { from: 0.66, fill: 'white', teeth: 3, grow: 2 }],
    tufts: [{ t: 0.82, to: [22, -20, 0], r: 11, fill: 'white' }, { t: 0.82, to: [-20, -24, 0], r: 11, fill: 'white' }],
  },
  extras: [
    // The two long horns, and locks of the mane down the back of the head.
    { on: 'head', name: 'horn', path: [[30, -62, 18], [44, -102, 12], [40, -148, -4]], r: [13, 9, 1], fill: 'white', pair: true },
    { on: 'head', name: 'lock', path: [[36, -50, -48], [54, -22, -74], [50, 12, -88]], r: [16, 15, 1], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 1, path: [[0, -58, -48], [0, -22, -84], [0, 24, -98]], r: [17, 18, 1], fill: 'white' },
    // Bat wings: sky-blue bones, teal webs and a yellow streak with white in it.
    { on: 'body', name: 'wing', at: [22, 74, -28], face: 22, fill: 'fur', points: [[-4, -4], [12, -22], [34, -34, 1], [74, -38], [114, -22, 1], [101, -4], [102, 22, 1], [80, 18], [66, 46, 1], [48, 32], [26, 42, 1], [6, 30]], pair: true, thick: 2 },
    { on: 'body', name: 'web', step: 1, at: [22, 74, -28], face: 22, fill: 'teal', points: [[44, -29, 1], [76, -31], [104, -19, 1], [94, -4], [94, 11, 1]], pair: true, thick: 1 },
    { on: 'body', name: 'web', step: 1, at: [22, 74, -28], face: 22, fill: 'teal', points: [[39, -22, 1], [88, 15, 1], [73, 13], [63, 34, 1]], pair: true, thick: 1 },
    { on: 'body', name: 'web', step: 1, at: [22, 74, -28], face: 22, fill: 'teal', points: [[31, -24, 1], [56, 35, 1], [45, 24], [28, 33, 1], [10, 20], [8, -6]], pair: true, thick: 1 },
    { on: 'body', name: 'streak', step: 2, at: [22, 74, -28], face: 22, fill: 'yellow', points: [[58, -26, 1], [99, -14, 1], [94, 6, 1]], pair: true, thick: 1 },
    { on: 'body', name: 'streak', step: 3, at: [22, 74, -28], face: 22, fill: 'white', points: [[74, -19, 1], [96, -11, 1], [93, -1, 1]], pair: true, thick: 1 },
  ],
});
