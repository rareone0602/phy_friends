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
  eyes: { at: [33, 4], size: [16, 35], low: 'gold', split: 0.34 },
  blush: { at: [57, 28], size: [23, 12] },
  mouth: { at: [0, 28], ink: 'furShade', fill: 'furShade', tongue: 'horn' }, // The cyan tongue of icon.png and sitting.png.
  // The owner asked to leave out the small dark-red marks under the eyes.
  marks: [
    { half: [[0, 16], [12, 13], [20, -8], [34, -18], [50, -12], [76, -4, 1], [70, 12], [94, 18, 1], [80, 32], [90, 46, 1], [57, 60], [0, 70]], fill: 'mask' },
    { shape: 'oval', at: [43, -4], size: [9, 13], tilt: -16, fill: 'gold', pair: true }, // Peeps out at the outer corner of each eye, round, so that it is no eyebrow.
    { shape: 'oval', at: [25, -35], size: [16, 14], fill: 'hair', pair: true },
    // The chest, a lightning bolt down each side, edged in dark red as the owner asked.
    { on: 'body', half: [[0, 40], [30, 50, 1], [19, 70, 1], [30, 81, 1], [17, 94, 1], [25, 104, 1], [7, 142, 1], [0, 142]], fill: 'red' },
    { on: 'body', half: [[0, 40], [23, 50, 1], [12, 71, 1], [23, 82, 1], [10, 95, 1], [18, 105, 1], [2, 136, 1], [0, 136]], fill: 'mask' },
    { on: 'arm', shape: 'diamond', t: 0.29, turn: 16, size: [15, 18], fill: 'stripe' },
    { on: 'arm', shape: 'diamond', t: 0.29, turn: 16, size: [7, 9], fill: 'red' },
    { on: 'body', shape: 'diamond', at: [0, 96], size: [15, 19], turn: 115, fill: 'stripe' },
    { on: 'body', shape: 'diamond', at: [0, 96], size: [15, 19], turn: -115, fill: 'stripe' },
  ],
  ears: {
    at: [60, -42], tip: [108, -126], w: 66, face: 14, round: 0.5, fill: 'fur',
    zones: [{ from: 0.62, to: 0.75, fill: 'red' }, { from: 0.75, fill: 'mask' }],
    fluff: { fill: 'inner', inset: 0.4, to: 0.54, teeth: 1 }, // It ends under the band.
  },
  hair: { fill: 'hair', proud: 5, flare: 0, hem: { tips: [[-44, -58], [-18, -48], [5, -39], [34, -54]], depth: 11, back: -66 } },
  horns: [
    { path: [[4, -76, 4], [4, -102, 6], [-18, -122, 10]], r: [20, 14, 1.5], fill: 'hair' },
    { path: [[-14, -74, 8], [-32, -90, 12], [-48, -88, 16]], r: [15, 10, 1.5], fill: 'hair' },
    { path: [[17, -74, 6], [28, -91, 8], [32, -109, 8]], r: [14, 9.5, 2], fill: 'hair' },
    { path: [[42, -65, 22], [47, -83, 20], [52, -105, 16]], r: [14, 13, 10.5, 6.5, 1.5], fill: 'horn', pair: true },
  ],
  tufts: [
    { path: [[72, 6, -8], [94, 4, -8], [110, 12, -8]], r: [16, 10, 1.5], pair: true },
    { path: [[68, 26, -8], [88, 32, -8], [100, 44, -8]], r: [15, 9, 1.5], pair: true },
  ],
  // The arms hang at the sides and the feet lie apart, as in sitting.png, so that the chest and the ankles show.
  sit: {
    shoulder: [38, 68, 4], elbow: [57, 80, 0], hand: [68, 97, 2], hip: [29, 113, 2], knee: [43, 101, 19], ankle: [45, 120, 37], foot: { c: [45, 123, 43], r: [18, 10.5, 16] },
  },
  standing: { shoulder: [34, 67, 2], elbow: [49, 86, 4], hand: [54, 107, 10], knee: [20, 138, 3] },
  arms: { zones: [{ from: 0.64, to: 0.86, fill: 'stripe', teeth: 3 }, { from: 0.79, fill: 'paw', teeth: 3 }] },
  // Two stripes round each ankle, as the owner asked, both below the knee (0.5), where the shin is straight.
  legs: { zones: [{ from: 0.52, to: 0.62, fill: 'stripe' }, { from: 0.74, to: 0.85, fill: 'stripe' }, { from: 0.85, fill: 'paw' }] },
  tail: {
    path: [[0, 0, 0], [36, 6, -20], [74, -2, -30], [101, -34, -26], [109, -76, -20], [119, -116, -14]], r: [8, 20, 28, 28, 20, 1.5],
    zones: [{ from: 0.54, fill: 'tip', teeth: 4 }],
    tufts: [{ t: 0.68, to: [33, -30, 0], r: 15, fill: 'tip' }],
  },
  extras: [
    { on: 'body', name: 'wing', at: [14, 76, -36], face: 14, points: [[0, 0, 1], [40, -10], [90, -22, 1], [85, -8], [89, 8, 1], [74, 3], [67, 18, 1], [52, 9], [40, 16, 1], [14, 10, 1]], fill: 'wing', pair: true, thick: 5 },
    { on: 'body', name: 'arch', path: [[14, 76, -37], [53, 66, -46], [101, 54, -58]], r: [3.5, 3.5, 2], fill: 'red', pair: true, step: 1 },
  ],
});
