/*
 * Fruit, a navy-blue wolf with cyan horns and small wings. The design is that of examples/sitting.png, the
 * color standard; the navy, the dark red, the light blue of the tail and the open red eyes take the lighter tints of
 * moon.png, so that they stay legible on paper. The reds are lighter still, to show against the navy.
 */
PhyFriends.define('fruit', {
  palette: {
    fur: '#2b427c', mask: '#9bb5bd', iris: '#8f2326', blush: '#dc9aa8',
    hair: '#4c62e6', horn: '#4be4ea', inner: '#3cc6cf', red: '#96302d', stripe: '#46a8ea',
    paw: '#2f769f', tip: '#4270b0', gold: '#ddd24c', wing: '#1fa0c3',
  },
  eyes: { at: [33, 4], size: [16, 35], low: 'gold', split: 0.34 },
  blush: { at: [57, 28], size: [23, 12] },
  mouth: { at: [0, 28], ink: 'furShade', fill: 'furShade', tongue: 'horn' }, // The cyan tongue of icon.png and sitting.png.
  // The owner asked to leave out the small dark-red marks under the eyes.
  marks: [
    { half: [[0, 16], [12, 13], [20, -8], [34, -18], [50, -14], [83, 5, 1], [80, 11], [98, 18, 1], [80, 28], [88, 40, 1], [58, 42], [0, 52.4]], fill: 'mask' },
    { shape: 'oval', at: [43, -4], size: [9, 13], tilt: -16, fill: 'gold', pair: true }, // Peeps out at the outer corner of each eye, round, so that it is no eyebrow.
    { shape: 'oval', at: [25, -35], size: [16, 14], fill: 'hair', pair: true },
    // The chest, a lightning bolt down each side, edged in dark red as the owner asked.
    { on: 'body', half: [[0, 40], [30, 50, 1], [19, 70, 1], [30, 81, 1], [17, 94, 1], [25, 104, 1], [5, 136, 1], [0, 136]], fill: 'red' },
    { on: 'body', half: [[0, 40], [23, 50, 1], [12, 71, 1], [23, 82, 1], [10, 95, 1], [18, 105, 1], [2, 130, 1], [0, 130]], fill: 'mask' },
    { on: 'arm', shape: 'diamond', t: 0.29, turn: 16, size: [15, 18], fill: 'stripe' },
    { on: 'arm', shape: 'diamond', t: 0.29, turn: 16, size: [7, 9], fill: 'red' },
    // The cyan claws, on the feet only: on a raised hand they would point at the wrist.
    { on: 'foot', when: 'sit', shape: 'pill', at: [47, 126], size: [4, 7], fill: 'horn' },
    { on: 'foot', when: 'sit', shape: 'pill', at: [56, 127], size: [4, 7], fill: 'horn' },
    { on: 'foot', when: 'sit', shape: 'pill', at: [65, 126], size: [4, 7], fill: 'horn' },
    { on: 'foot', when: 'stand', shape: 'pill', at: [13, 181], size: [4, 7], fill: 'horn' },
    { on: 'foot', when: 'stand', shape: 'pill', at: [22, 182], size: [4, 7], fill: 'horn' },
    { on: 'foot', when: 'stand', shape: 'pill', at: [31, 181], size: [4, 7], fill: 'horn' },
    { on: 'body', shape: 'diamond', at: [0, 104], size: [14, 17], turn: 115, fill: 'stripe' },
    { on: 'body', shape: 'diamond', at: [0, 104], size: [14, 17], turn: -115, fill: 'stripe' },
  ],
  ears: {
    at: [56, -52], tip: [86, -136], w: 62, face: 16, round: 0.4, fill: 'fur',
    zones: [{ from: 0.6, to: 0.7, fill: 'red' }, { from: 0.7, fill: 'mask' }],
    fluff: { fill: 'inner', inset: 0.42, to: 0.5, teeth: 1 }, // It ends under the band.
  },
  hair: { fill: 'hair', proud: 5, flare: 0, hem: { tips: [[-44, -58], [-18, -48], [5, -39], [34, -54]], depth: 11, back: -82 } },
  horns: [
    { path: [[4, -76, 4], [4, -102, 6], [-18, -122, 10]], r: [20, 14, 1.5], fill: 'hair' },
    { path: [[-14, -74, 8], [-25, -93, 13], [-38, -108, 15]], r: [15, 10, 1.5], fill: 'hair' },
    { path: [[17, -74, 6], [28, -91, 8], [32, -109, 8]], r: [14, 9.5, 2], fill: 'hair' },
    { path: [[38, -65, 24], [43, -86, 20], [49, -115, 14]], r: [13, 11.5, 8, 1.5], fill: 'horn', pair: true },
  ],
  tufts: [ // The navy of the jaw, behind the pale cheeks.
    { path: [[62, 20, -16], [82, 33, -18], [99, 45, -20]], r: [16, 10, 1.5], pair: true },
    { path: [[46, 36, -14], [60, 50, -16], [71, 62, -18]], r: [15, 9, 1.5], pair: true },
  ],
  // The forelegs stand apart and the feet lie outside them, so that the red edge of the chest and the ankles show, as in sitting.png.
  sit: {
    shoulder: [36, 68, 8], elbow: [37, 90, 20], hand: [32, 117, 38], hip: [34, 112, 2], knee: [50, 94, 14], ankle: [55, 117, 31], foot: { c: [56, 121, 36], r: [18, 12, 15] },
  },
  standing: { shoulder: [34, 67, 2], elbow: [49, 86, 4], hand: [54, 107, 10], knee: [20, 138, 3] },
  arms: { zones: [{ from: 0.64, to: 0.86, fill: 'stripe', teeth: 3 }, { from: 0.79, fill: 'paw', teeth: 3 }] },
  // Two stripes round each ankle, as the owner asked, both below the knee (0.5), where the shin is straight.
  legs: { zones: [{ from: 0.53, to: 0.62, fill: 'stripe' }, { from: 0.71, to: 0.8, fill: 'stripe' }, { from: 0.8, fill: 'paw' }] },
  tail: {
    path: [[0, 0, 0], [36, 6, -20], [74, -2, -30], [102, -34, -26], [112, -76, -20], [103, -120, -14]], r: [8, 21, 29, 28, 19, 1.5],
    zones: [{ from: 0.54, fill: 'tip', teeth: 4 }],
    tufts: [{ t: 0.68, to: [33, -30, 0], r: 15, fill: 'tip' }],
  },
  extras: [
    { on: 'body', name: 'wing', at: [14, 76, -36], face: 14, points: [[0, 0, 1], [44, -18], [92, -40, 1], [89, -24], [93, -8, 1], [77, -9], [70, 8, 1], [55, 2], [44, 14, 1], [14, 12, 1]], fill: 'wing', pair: true, thick: 5 },
    { on: 'body', name: 'arch', path: [[14, 76, -37], [56, 58, -46], [104, 36, -58]], r: [3.5, 3.5, 2], fill: 'red', pair: true, step: 1 },
  ],
});
