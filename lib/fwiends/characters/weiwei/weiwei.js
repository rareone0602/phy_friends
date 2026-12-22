/*
 * WeiWei, an orange fox. Head and colors from examples/IMG_7740.jpg, which wins wherever it differs from
 * 148.png; the body, limbs, paws, pads and tail from 148.png. The owner's decisions: white hair and white brows,
 * and each eye has two colors, the right blue over mint and the left brown over yellow.
 * The close-up's hair is a cool gray white over a pure white muzzle, so there are two whites here, a step apart: a
 * warm one for the muzzle and brows, and a cool one for the hair and the ruff.
 */
PhyFriends.define('weiwei', {
  palette: {
    fur: '#f28a48', white: '#f6eeea', hair: '#e5e3eb', blush: '#f2a99c', pink: '#ee8a84', peach: '#fbcda8',
    blue: '#2348dc', mint: '#86e0a2', brown: '#8a4508', yellow: '#f5dc2c',
  },
  eyes: { size: [15, 34], split: 0.02, R: { fill: 'blue', low: 'mint' }, L: { fill: 'brown', low: 'yellow' } },
  blush: { at: [51, 31], size: [23, 12] },
  marks: [
    { half: [[0, 14], [20, 17], [46, 16], [68, 10], [92, 8, 1], [84, 20], [98, 30, 1], [84, 40], [92, 52, 1], [60, 66], [0, 80]], fill: 'white' },
    { shape: 'oval', at: [34, -27], size: [20, 12], tilt: -12, fill: 'white', pair: true },
    // Partings that sweep down from the crown, so that the mop reads as locks and not as a cap.
    { on: 'hair', points: [[-22, -80, 1], [-50, -52], [-64, -12, 1], [-60, -56]], fill: 'hairShade' },
    { on: 'hair', points: [[28, -64, 1], [44, -50], [57, -24, 1], [38, -44]], fill: 'hairShade' },
    { on: 'hair', points: [[2, -66, 1], [8, -46], [4, -22, 1], [-2, -46]], fill: 'hairShade' },
    // The soles: a pad and three toe beans.
    { on: 'foot', when: 'sit', shape: 'oval', at: [51, 122], size: [17, 13], fill: 'pink' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [40, 111], size: [7, 8], tilt: -20, fill: 'pink' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [51, 107], size: [7, 8], fill: 'pink' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [62, 111], size: [7, 8], tilt: 20, fill: 'pink' },
  ],
  ears: { at: [48, -54], tip: [76, -148], w: 66, face: 16, round: 0.5, fill: 'fur', inner: 'pink', inset: 0.28 },
  hair: {
    fill: 'hair', proud: 8, flare: 6,
    hem: { tips: [[-82, 38], [-60, 22, -26], [-46, -12, -50], [-4, 2, -28], [9, -12, -52], [46, -12, -36], [62, 24, -18], [84, 34]], depth: 18, back: 40 },
  },
  tufts: [
    { path: [[74, 4, -8], [94, 2, -8], [108, 10, -8]], r: [13, 9, 1.5], pair: true },
    { path: [[72, 20, -6], [92, 23, -6], [110, 32, -6]], r: [14, 9, 1.5], pair: true, fill: 'white' },
    { path: [[64, 34, -6], [82, 43, -6], [96, 57, -6]], r: [14, 9, 1.5], pair: true, fill: 'white' },
  ],
  horns: [
    { path: [[34, -62, 8], [58, -80, 8], [80, -86, 6]], r: [16, 10, 1.5], fill: 'hair' },
    { path: [[-38, -60, 8], [-64, -74, 10], [-86, -70, 12]], r: [16, 10, 1.5], fill: 'hair' },
    { path: [[-16, -70, 4], [-28, -94, 6], [-52, -106, 6]], r: [18, 11, 1.5], fill: 'hair' },
    { path: [[4, -72, 0], [4, -100, 2], [-12, -122, 6]], r: [19, 13, 1.5], fill: 'hair' },
    { path: [[20, -70, 0], [34, -92, 0], [36, -108, 0]], r: [15, 9, 1.5], fill: 'hair' },
  ],
  extras: [ // Locks down the back of the head.
    { on: 'head', name: 'lock', path: [[40, -52, -46], [58, -18, -66], [54, 22, -78]], r: [16, 16, 1], fill: 'hair', pair: true },
    { on: 'head', name: 'lock', step: 1, path: [[4, -60, -48], [-2, -20, -86], [4, 32, -92]], r: [17, 19, 1], fill: 'hair' },
  ],
  neck: { fill: 'hair', hem: { n: 11, front: 106, back: 98, depth: 20 }, r: [43, 22, 37], flare: 7 },
  body: { fill: 'fur' },
  sit: { elbow: [30, 92, 28], hand: [16, 118, 40], knee: [42, 112, 20], ankle: [48, 116, 34], foot: { c: [51, 117, 38], r: [19, 16, 15] } },
  arms: { zones: [{ from: 0.46, fill: 'peach', teeth: 3 }] },
  legs: { zones: [{ from: 0.5, fill: 'peach', teeth: 3 }] },
  tail: {
    zones: [{ from: 0.52, fill: 'peach', teeth: 4 }],
    tufts: [{ t: 0.84, to: [-30, -16, 4], r: 13, fill: 'peach' }, { t: 0.46, to: [40, 6, 0], r: 14 }, { t: 0.7, to: [32, -20, 0], r: 13, fill: 'peach' }],
  },
});
