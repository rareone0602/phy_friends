/*
 * Teni, a cyan-haired glaceon. Color standard: examples/keychain.jpg, with its pink hoodie.
 * The diamonds (side locks, tail, socks) all take the one dark teal of the standard's lit side.
 */
PhyFriends.define('teni', {
  palette: {
    fur: '#bfe3e3', hair: '#34b0cc', iris: '#0f6076', blush: '#f7b3ae',
    glow: '#2fc2b8', teal: '#0f7090', deep: '#3a7db2', hoodie: '#f8a09a',
  },
  eyes: { at: [33, 6], size: [14, 32], fill: 'iris', low: 'glow', split: 0.14 },
  blush: { at: [54, 29], size: [24, 12] },
  marks: [
    // The hoodie's strings and its pocket.
    { on: 'coat', shape: 'pill', at: [8, 85], size: [4.5, 17], fill: 'fur', pair: true },
    { on: 'coat', half: [[0, 99], [17, 99], [25, 115], [0, 116]], fill: 'hoodieShade' },
  ],
  ears: {
    at: [48, -56], tip: [92, -156], w: 66, face: 16, round: 0.4, waist: 0.4,
    fill: 'fur', inner: 'hair', inset: 0.36,
  },
  hair: {
    fill: 'hair', proud: 7, flare: 5, skirt: 0.7,
    hem: { tips: [[-106, 46], [-76, 30, 4], [-52, 2, -30], [0, -10, -30], [52, 2, 4], [76, 30, 26], [106, 46]], depth: 14, back: 52 },
  },
  horns: [
    // The long side locks, each ending in a diamond.
    { path: [[72, -20, 26], [84, 22, 28], [83, 54, 30], [78, 84, 32]], r: [12, 12, 17, 1.5], fill: 'hair', pair: true, zones: [{ from: 0.54, fill: 'teal', teeth: 1 }] },
    { path: [[72, 16, -30], [94, 36, -34], [112, 42, -34]], r: [15, 10, 1.5], fill: 'hair', pair: true },
    // The curl on the crown.
    { path: [[-4, -76, 2], [-20, -104, 2], [-2, -132, 2], [26, -130, 2], [32, -110, 2], [14, -104, 2]], r: [9, 10, 10, 10, 7, 1.5], fill: 'hair', zones: [{ from: 0.74, fill: 'deep' }] },
  ],
  neck: { kind: 'roll', fill: 'hoodie', r: 11 },
  body: { fill: 'fur' },
  coat: { fill: 'hoodie', hem: 124, proud: 4, skirt: 0.8 },
  arms: { fill: 'hoodie', r: [12, 12.5], hand: 'teal' },
  legs: { zones: [{ from: 0.62, fill: 'teal', teeth: 1, grow: 1 }] },
  tail: {
    fill: 'fur', path: [[0, 0, 0], [42, 10, -18], [86, 2, -26], [112, -24, -24], [120, -54, -22], [130, -96, -18]],
    r: [7, 9, 11, 11, 17, 1.5], zones: [{ from: 0.66, fill: 'teal', teeth: 1 }],
  },
  extras: [
    // The diamond lock down the middle of the fringe, rooted forward so that it hides from behind.
    { on: 'head', path: [[0, -76, 40], [0, -54, 44], [0, -28, 60], [0, 5, 80]], r: [2, 20, 22, 1.5], fill: 'hair' },
  ],
});
