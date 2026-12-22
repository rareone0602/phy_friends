/*
 * Fruit, a navy-blue wolf with horns and small wings. The design is that of examples/sitting.png, the
 * color standard; the navy, the dark red, the light blue of the tail and the open red eyes take the
 * lighter tints of moon.png, so that they stay legible on paper. The two reds are a step lighter still, to
 * show against the navy.
 */
PhyFriends.define('fruit', {
  palette: {
    fur: '#283e74', mask: '#9bb5bd', iris: '#a02a2c', blush: '#cf98a2',
    hair: '#536ae4', horn: '#3fdbe2', red: '#7c2422', stripe: '#409ee0',
    paw: '#327aa4', tip: '#3965a2', gold: '#ddd24c', wing: '#1fa0c3',
  },
  eyes: { at: [33, 3], size: [15, 32], low: 'gold', split: 0.34 },
  blush: { at: [57, 27] },
  // The owner asked to leave out the small dark-red marks under the eyes.
  marks: [
    { shape: 'oval', at: [47, -13], size: [18, 14], tilt: 24, fill: 'gold', pair: true },
    { half: [[0, 16], [12, 13], [20, -8], [34, -17], [50, -10], [76, -4, 1], [70, 12], [94, 18, 1], [80, 32], [88, 46, 1], [57, 60], [0, 70]], fill: 'mask' },
    { shape: 'oval', at: [24, -34], size: [15, 13], fill: 'hair', pair: true },
    // The chest, edged in dark red as the owner asked.
    { on: 'body', half: [[0, 46], [20, 60, 1], [15, 72], [28, 86, 1], [17, 98], [27, 110, 1], [8, 138], [0, 140]], fill: 'red' },
    { on: 'body', half: [[0, 46], [14, 60, 1], [9, 72], [21, 86, 1], [11, 98], [20, 110, 1], [4, 134], [0, 138]], fill: 'mask' },
    { on: 'arm', shape: 'diamond', t: 0.22, turn: 40, size: [17, 20], fill: 'stripe' },
    { on: 'arm', shape: 'diamond', t: 0.22, turn: 40, size: [8, 10], fill: 'red' },
    { on: 'body', shape: 'diamond', at: [2, 100], size: [15, 19], turn: 100, fill: 'stripe', pair: true },
  ],
  ears: {
    at: [64, -38], tip: [118, -106], w: 64, face: 14, round: 0.55, fill: 'fur', inner: 'horn', inset: 0.32,
    zones: [{ from: 0.62, to: 0.74, fill: 'red' }, { from: 0.74, fill: 'mask' }],
  },
  hair: { fill: 'hair', proud: 5, flare: 0, hem: { tips: [[-44, -58], [-18, -48], [8, -36], [34, -54]], depth: 11, back: -66 } },
  horns: [
    { path: [[4, -76, 4], [2, -100, 6], [-18, -118, 10]], r: [20, 14, 1.5], fill: 'hair' },
    { path: [[-14, -74, 8], [-32, -90, 12], [-48, -88, 16]], r: [15, 10, 1.5], fill: 'hair' },
    { path: [[41, -58, 20], [46, -78, 20], [48, -96, 18], [44, -116, 16]], r: [12, 13, 9, 1.5], fill: 'horn', pair: true },
  ],
  tufts: [
    { path: [[72, 6, -8], [94, 4, -8], [110, 12, -8]], r: [16, 10, 1.5], pair: true },
    { path: [[68, 26, -8], [88, 32, -8], [100, 44, -8]], r: [15, 9, 1.5], pair: true },
  ],
  arms: { zones: [{ from: 0.5, to: 0.66, fill: 'stripe', teeth: 3 }, { from: 0.62, fill: 'paw', teeth: 3 }] },
  // Two stripes round each ankle, as the owner asked.
  legs: { zones: [{ from: 0.36, to: 0.48, fill: 'stripe' }, { from: 0.6, to: 0.74, fill: 'stripe' }, { from: 0.74, fill: 'paw' }] },
  tail: {
    zones: [{ from: 0.52, fill: 'tip', teeth: 4 }],
    tufts: [{ t: 0.84, to: [-30, -14, 4], r: 13, fill: 'tip' }, { t: 0.6, to: [33, -26, 0], r: 16, fill: 'tip' }],
  },
  extras: [
    { on: 'body', name: 'wing', at: [12, 80, -36], face: 24, points: [[0, 0, 1], [26, -24], [66, -40, 1], [58, -20], [66, 0, 1], [48, -2], [42, 16, 1], [26, 8], [10, 18, 1]], fill: 'wing', pair: true, thick: 5 },
    { on: 'body', name: 'arch', path: [[8, 80, -37], [32, 62, -47], [73, 40, -64]], r: [4, 4.5, 2.5], fill: 'red', pair: true, step: 1 },
  ],
});
