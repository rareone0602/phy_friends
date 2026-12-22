/*
 * Fruit, a navy-blue wolf with cyan horns and small wings. The design is that of examples/sitting.png, the
 * color standard; the navy, the dark red, the light blue of the tail and the open red eyes take the lighter tints of
 * moon.png, so that they stay legible on paper. The reds are lighter still, to show against the navy.
 */
PhyFriends.define('fruit', {
  palette: {
    fur: '#2b427c', mask: '#9bb5bd', iris: '#a02a2c', blush: '#dc9aa8',
    hair: '#4c62e6', horn: '#4be4ea', inner: '#36b3c4', red: '#a63431', stripe: '#46a8ea',
    paw: '#2f769f', tip: '#4270b0', gold: '#ddd24c', wing: '#1fa0c3',
  },
  eyes: { at: [33, 3], size: [15, 33], low: 'gold', split: 0.36 },
  blush: { at: [57, 28], size: [23, 12] },
  // The owner asked to leave out the small dark-red marks under the eyes.
  marks: [
    { half: [[0, 16], [12, 13], [20, -8], [34, -18], [50, -12], [76, -4, 1], [70, 12], [94, 18, 1], [80, 32], [90, 46, 1], [57, 60], [0, 70]], fill: 'mask' },
    { shape: 'leaf', at: [45, -8], size: [8, 17], tilt: -34, fill: 'gold', pair: true }, // At the outer corner of each eye.
    { shape: 'oval', at: [25, -35], size: [16, 14], fill: 'hair', pair: true },
    // The chest, a lightning bolt down each side, edged in dark red as the owner asked.
    { on: 'body', half: [[0, 40], [30, 50, 1], [19, 70, 1], [30, 81, 1], [17, 94, 1], [25, 104, 1], [7, 142, 1], [0, 142]], fill: 'red' },
    { on: 'body', half: [[0, 40], [23, 50, 1], [12, 71, 1], [23, 82, 1], [10, 95, 1], [18, 105, 1], [2, 136, 1], [0, 136]], fill: 'mask' },
    { on: 'arm', shape: 'diamond', t: 0.3, turn: 20, size: [17, 20], fill: 'stripe' },
    { on: 'arm', shape: 'diamond', t: 0.3, turn: 20, size: [8, 10], fill: 'red' },
    { on: 'body', shape: 'diamond', at: [0, 96], size: [15, 19], turn: 115, fill: 'stripe' },
    { on: 'body', shape: 'diamond', at: [0, 96], size: [15, 19], turn: -115, fill: 'stripe' },
  ],
  ears: {
    at: [64, -38], tip: [118, -108], w: 66, face: 14, round: 0.55, fill: 'fur',
    zones: [{ from: 0.62, to: 0.75, fill: 'red' }, { from: 0.75, fill: 'mask' }],
    fluff: { fill: 'inner', inset: 0.4, to: 0.54, teeth: 1 }, // It ends under the band.
  },
  hair: { fill: 'hair', proud: 5, flare: 0, hem: { tips: [[-44, -58], [-18, -48], [8, -36], [34, -54]], depth: 11, back: -66 } },
  horns: [
    { path: [[4, -76, 4], [4, -102, 6], [-18, -122, 10]], r: [20, 14, 1.5], fill: 'hair' },
    { path: [[-14, -74, 8], [-32, -90, 12], [-48, -88, 16]], r: [15, 10, 1.5], fill: 'hair' },
    { path: [[18, -74, 6], [32, -92, 8], [30, -106, 8]], r: [14, 9, 1.5], fill: 'hair' },
    { path: [[43, -58, 20], [48, -78, 20], [51, -98, 18], [47, -118, 16]], r: [12, 13, 9, 1.5], fill: 'horn', pair: true },
  ],
  tufts: [
    { path: [[72, 6, -8], [94, 4, -8], [110, 12, -8]], r: [16, 10, 1.5], pair: true },
    { path: [[68, 26, -8], [88, 32, -8], [100, 44, -8]], r: [15, 9, 1.5], pair: true },
  ],
  // The arms hang at the sides and the shins stand up, as in sitting.png, so that the chest and the ankles show.
  sit: {
    shoulder: [36, 68, 6], elbow: [50, 84, 6], hand: [54, 105, 14], knee: [37, 94, 26], ankle: [39, 114, 36], foot: { c: [40, 122, 43], r: [17, 11, 15] },
  },
  standing: { shoulder: [34, 67, 2], elbow: [47, 87, 6], hand: [50, 108, 12] },
  arms: { zones: [{ from: 0.52, to: 0.7, fill: 'stripe', teeth: 3 }, { from: 0.66, fill: 'paw', teeth: 3 }] },
  // Two stripes round each ankle, as the owner asked.
  legs: { zones: [{ from: 0.41, to: 0.5, fill: 'stripe' }, { from: 0.63, to: 0.72, fill: 'stripe' }, { from: 0.72, fill: 'paw' }] },
  tail: {
    zones: [{ from: 0.52, fill: 'tip', teeth: 4 }],
    tufts: [{ t: 0.84, to: [-30, -14, 4], r: 13, fill: 'tip' }, { t: 0.6, to: [33, -26, 0], r: 16, fill: 'tip' }],
  },
  extras: [
    { on: 'body', name: 'wing', at: [12, 80, -36], face: 24, points: [[0, 0, 1], [26, -24], [66, -40, 1], [58, -20], [66, 0, 1], [48, -2], [42, 16, 1], [26, 8], [10, 18, 1]], fill: 'wing', pair: true, thick: 5 },
    { on: 'body', name: 'arch', path: [[8, 80, -37], [32, 62, -47], [73, 40, -64]], r: [4, 4.5, 2.5], fill: 'red', pair: true, step: 1 },
  ],
});
