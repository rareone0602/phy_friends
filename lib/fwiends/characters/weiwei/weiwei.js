/*
 * WeiWei, an orange fox. Head and colors from examples/IMG_7740.jpg, which wins wherever it differs from
 * 148.png; the body, limbs, paws and tail from 148.png. The owner's decisions: white hair and white brows,
 * and each eye has two colors, the right blue over mint and the left brown over yellow.
 */
PhyFriends.define('weiwei', {
  palette: {
    fur: '#f08648', white: '#efeef3', blush: '#f9b4a8', pink: '#ee8a84', peach: '#fbcda8',
    blue: '#2348dc', mint: '#86e0a2', brown: '#a5561a', yellow: '#f5dc2c',
  },
  eyes: { size: [14, 33], split: 0.02, R: { fill: 'blue', low: 'mint' }, L: { fill: 'brown', low: 'yellow' } },
  blush: { at: [56, 28] },
  marks: [
    { half: [[0, 14], [20, 16], [46, 14], [70, 8], [92, 12], [96, 36], [60, 66], [0, 80]], fill: 'white' },
    { shape: 'oval', at: [31, -26], size: [19, 11], tilt: -12, fill: 'white', pair: true },
  ],
  ears: { at: [48, -54], tip: [74, -148], w: 64, face: 16, round: 0.5, fill: 'fur', inner: 'pink', inset: 0.28 },
  hair: {
    fill: 'white', proud: 8, flare: 6,
    hem: { tips: [[-82, 38], [-60, 22, -24], [-44, -14, -48], [-3, 1, -28], [9, -12, -50], [42, -12, -36], [62, 24, -18], [84, 34]], back: 36 },
  },
  tufts: [
    { path: [[74, 4, -8], [94, 2, -8], [106, 10, -8]], r: [13, 9, 1.5], pair: true },
    { path: [[72, 23, -8], [91, 29, -8], [105, 42, -8]], r: [17, 12, 1.5], pair: true, fill: 'white' },
  ],
  horns: [
    { path: [[38, -62, 6], [58, -78, 8], [77, -88, 8]], r: [15, 10, 1.5], fill: 'white' },
    { path: [[-40, -60, 8], [-62, -72, 10], [-82, -68, 12]], r: [15, 10, 1.5], fill: 'white' },
    { path: [[10, -72, 4], [2, -100, 6], [-28, -110, 8]], r: [21, 16, 1.5], fill: 'white' },
  ],
  neck: { fill: 'white', hem: { n: 11, front: 106, back: 96, depth: 20 }, r: [42, 22, 36], flare: 7 },
  arms: { zones: [{ from: 0.46, fill: 'peach', teeth: 3 }] },
  legs: { zones: [{ from: 0.6, fill: 'peach', teeth: 3 }] },
  tail: {
    zones: [{ from: 0.62, fill: 'peach', teeth: 4 }],
    tufts: [{ t: 0.84, to: [-28, -14, 4], r: 13, fill: 'peach' }, { t: 0.52, to: [38, 4, 0], r: 13 }],
  },
});
