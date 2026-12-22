/*
 * Yawei, a sky-blue dragon in a big spiky white mane. Colors from the color bar on his reference sheet: sky, dark
 * red, teal, yellow, pale gray-blue and white, the last a little deeper than the bar's so that it holds on paper.
 * The mane's back layer is its shade. He takes the house figure.
 */
PhyFriends.define('yawei', {
  palette: {
    fur: '#5bc2e0', white: '#edecf5', iris: '#7f0917', blush: '#f29fb1',
    mist: '#c9dfe5', teal: '#145f7f', yellow: '#f3d37c',
  },
  eyes: { at: [34, 4], size: [14, 34] },
  blush: { at: [60, 29], size: [23, 12] },
  marks: [
    { points: [[12, 58, 1], [24, 47], [41, 36], [59, 22, 1], [66, 24, 1], [77, 8], [92, 0], [114, -14], [150, -4], [150, 60], [64, 84], [20, 84]], pair: true, fill: 'mist' }, // Pale cheeks, a blue muzzle between.
    { shape: 'oval', at: [26, -28], size: [11, 17], tilt: 14, pair: true, fill: 'white' }, // The spots over his eyes.
    { on: 'body', half: [[0, 60], [20, 66], [25, 96], [18, 128], [0, 138]], fill: 'mist' },
    // The sheet's white claws, three to a paw.
    { on: 'hand', when: 'sit', shape: 'drop', at: [10, 122], size: [5, 8], fill: 'white' },
    { on: 'hand', when: 'sit', shape: 'drop', at: [16, 124], size: [5, 8], fill: 'white' },
    { on: 'hand', when: 'sit', shape: 'drop', at: [22, 122], size: [5, 8], fill: 'white' },
    { on: 'hand', when: 'stand', shape: 'drop', at: [40, 113], size: [5, 8], fill: 'white' },
    { on: 'hand', when: 'stand', shape: 'drop', at: [46, 115], size: [5, 8], fill: 'white' },
    { on: 'hand', when: 'stand', shape: 'drop', at: [52, 113], size: [5, 8], fill: 'white' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [39, 125], size: [6, 9], fill: 'white' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [47, 127], size: [6, 9], fill: 'white' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [55, 125], size: [6, 9], fill: 'white' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [15, 180], size: [6, 9], fill: 'white' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [22, 182], size: [6, 9], fill: 'white' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [29, 180], size: [6, 9], fill: 'white' },
  ],
  ears: { at: [61, -50], tip: [112, -128], w: 42, face: 20, round: 0.3, fill: 'fur', inner: 'mist', inset: 0.16 },
  // The mane grows from behind the ears, so his forehead is bare and blue between the horns. Its locks are those below,
  // so it has no coat, whose far side would show across the bare temples.
  hair: {
    fill: 'white', proud: 6, flare: 6, skirt: 0.3, coat: null,
    hem: { tips: [[0, -66, -74], [15, -62, -74], [34, -68, -76], [58, -60, -68], [78, -46, -52], [102, -16, -28], [118, 16, -2], [134, 42, 22]], sym: true, back: 54, depth: 16 },
  },
  tufts: [{ path: [[79, 0, 20], [90, 3, 2], [99, 8, -18]], r: [9, 6, 1], pair: true }], // Swept back, so that at 45 degrees no lock stands out beside the far eye like a beak.
  horns: [
    // The mane from the front, rooted behind the face: white locks, and longer ones in the shade behind them (key).
    { path: [[67, -41, -30], [92, -55, -36], [113, -63, -52]], r: [19, 10, 0.8], fill: 'white', pair: true },
    { path: [[73, -19, -30], [102, -24, -36], [126, -25, -52]], r: [19, 10, 0.8], fill: 'white', pair: true },
    { path: [[73, 4, -30], [100, 7, -36], [123, 14, -52]], r: [19, 10, 0.8], fill: 'white', pair: true },
    { path: [[65, 25, -30], [87, 34, -36], [104, 45, -52]], r: [19, 10, 0.8], fill: 'white', pair: true },
    { path: [[64, -55, -24], [90, -75, -30], [113, -89, -46]], r: [19, 10, 0.8], key: 87, fill: 'whiteShade', pair: true },
    { path: [[75, -31, -24], [108, -43, -30], [136, -49, -46]], r: [19, 10, 0.8], key: 87, fill: 'whiteShade', pair: true },
    { path: [[78, -7, -24], [111, -8, -30], [141, -5, -46]], r: [19, 10, 0.8], key: 87, fill: 'whiteShade', pair: true },
    { path: [[73, 17, -24], [102, 25, -30], [128, 37, -46]], r: [19, 10, 0.8], key: 87, fill: 'whiteShade', pair: true },
    { path: [[62, 37, -24], [83, 51, -30], [101, 66, -46]], r: [19, 10, 0.8], key: 87, fill: 'whiteShade', pair: true },
    // The crest, a crown of three between the horns.
    { path: [[0, -66, -20], [0, -106, -26], [2, -146, -34]], r: [22, 14, 0.8], key: 87, fill: 'whiteShade' },
    { path: [[0, -76, 2], [-1, -98, 4], [3, -126, 0]], r: [14, 9, 0.8], fill: 'white' },
    { path: [[13, -72, 6], [18, -88, 6], [22, -106, 0]], r: [11, 6, 0.8], fill: 'white', pair: true },
  ],
  neck: { fill: 'white', hem: { n: 9, front: 99, back: 84, depth: 15 }, r: [56, 21, 40], flare: 7 },
  tail: {
    kind: 'dragon', fill: 'fur',
    path: [[0, 0, 0], [44, 10, -12], [86, 12, -20], [118, 0, -26], [134, -34, -26]], r: [17, 15, 12, 12, 15, 11, 1],
    zones: [{ from: 0.42, to: 0.47, fill: 'yellow' }, { from: 0.47, to: 0.54, fill: 'white' }, { from: 0.54, to: 0.59, fill: 'yellow' }, { from: 0.7, fill: 'white', teeth: 3, grow: 2 }],
    tufts: [{ t: 0.8, to: [-16, -30, 0], r: 9, fill: 'white' }, { t: 0.78, to: [16, -28, 8], r: 9, fill: 'white' }],
  },
  extras: [
    { on: 'body', wrap: 'neck', fill: 'whiteShade', proud: 0, skirt: 1, flare: 3, spread: 0.2, hem: { n: 11, front: 112, back: 94, depth: 15 } }, // The mane's under layer.
    { on: 'head', name: 'horn', path: [[25, -48, 52], [33, -74, 38], [46, -112, 22], [50, -160, -2]], r: [1, 15, 12, 1.6], fill: 'white', pair: true }, // The two long horns.
    // The mane goes on round the back in rows, each over the one below it.
    { on: 'head', name: 'lock', step: 5, path: [[0, -54, -55], [0, -45, -74], [0, -32, -88]], r: [18, 11, 0.8], fill: 'white' },
    { on: 'head', name: 'lock', step: 5, path: [[47, -46, -45], [59, -37, -58], [69, -24, -69]], r: [18, 11, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 4, path: [[27, -28, -63], [33, -15, -81], [38, 1, -95]], r: [19, 12, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 4, path: [[68, -22, -34], [83, -10, -43], [96, 6, -50]], r: [18, 11, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 3, path: [[0, 0, -66], [0, 16, -85], [0, 35, -99]], r: [18, 11, 0.8], fill: 'white' },
    { on: 'head', name: 'lock', step: 3, path: [[49, 2, -50], [61, 18, -64], [70, 37, -76]], r: [19, 12, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 2, path: [[21, 24, -52], [26, 41, -67], [30, 61, -78]], r: [18, 11, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 2, path: [[52, 24, -33], [64, 40, -41], [73, 59, -48]], r: [17, 11, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 1, path: [[0, 34, -46], [0, 51, -59], [0, 71, -69]], r: [16, 10, 0.8], fill: 'whiteShade' },
    { on: 'head', name: 'lock', step: 1, path: [[32, 34, -38], [40, 51, -49], [47, 71, -58]], r: [16, 10, 0.8], fill: 'whiteShade', pair: true },
    // Bat wings: teal webs on sky-blue bones, and a yellow streak with white in it.
    { on: 'body', name: 'wing', at: [24, 76, -28], face: 20, fill: 'teal', points: [[-4, -2], [12, -18], [34, -30, 1], [70, -34], [106, -16, 1], [92, -2], [89, 17, 1], [73, 11], [60, 31, 1], [45, 17], [29, 23, 1], [8, 16]], pair: true, thick: 2 },
    { on: 'body', name: 'streak', step: 1, at: [24, 76, -28], face: 20, fill: 'yellow', points: [[52, -19, 1], [98, -8, 1], [89, 8, 1]], pair: true, thick: 1 },
    { on: 'body', name: 'streak', step: 2, at: [24, 76, -28], face: 20, fill: 'white', points: [[67, -12, 1], [94, -6, 1], [88, 3, 1]], pair: true, thick: 1 },
    { on: 'body', name: 'bone', step: 3, at: [24, 76, -28], face: 20, fill: 'fur', points: [[-6, -4], [12, -22], [34, -35, 1], [70, -40], [108, -17, 1], [70, -28], [40, -22], [18, -10], [0, 8]], pair: true, thick: 2 },
    { on: 'body', name: 'bone', step: 3, at: [24, 76, -28], face: 20, fill: 'fur', points: [[32, -28, 1], [44, -26, 1], [90, 18, 1]], pair: true, thick: 2 },
    { on: 'body', name: 'bone', step: 3, at: [24, 76, -28], face: 20, fill: 'fur', points: [[27, -26, 1], [39, -26, 1], [60, 33, 1]], pair: true, thick: 2 },
  ],
});
