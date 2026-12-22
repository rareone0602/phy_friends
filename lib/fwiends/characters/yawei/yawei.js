/*
 * Yawei, a sky-blue dragon in a big spiky white mane. Colors from the color bar on his reference sheet: sky, dark
 * red, teal, yellow, pale gray-blue and white. The white leans to the lavender the sheet shades it with, and is
 * deepened so that it holds on paper; the mane's back layer is its shade. He takes the house figure.
 */
PhyFriends.define('yawei', {
  palette: {
    fur: '#58bfdc', white: '#e7e5f2', iris: '#86101d', blush: '#f29fb1',
    mist: '#c3dbe5', teal: '#17617f', yellow: '#f3cf6c',
  },
  eyes: { at: [35, 5], size: [16, 36] },
  blush: { at: [59, 30], size: [24, 13] },
  marks: [
    { points: [[24, 30], [44, 23], [60, 14, 1], [66, 19, 1], [84, 6, 1], [100, 14], [96, 44], [60, 80], [32, 68]], pair: true, fill: 'mist' }, // Pale cheeks, a blue muzzle between.
    { shape: 'oval', at: [25, -28], size: [12, 19], tilt: 18, pair: true, fill: 'white' }, // The spots over his eyes.
    { on: 'body', half: [[0, 60], [20, 66], [25, 96], [18, 128], [0, 138]], fill: 'mist' },
    // The sheet's white claws, three to a foot.
    { on: 'foot', when: 'sit', shape: 'drop', at: [29, 124], size: [6, 9], fill: 'white' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [37, 126], size: [6, 9], fill: 'white' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [45, 124], size: [6, 9], fill: 'white' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [15, 180], size: [6, 9], fill: 'white' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [22, 182], size: [6, 9], fill: 'white' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [29, 180], size: [6, 9], fill: 'white' },
  ],
  ears: { at: [58, -48], tip: [112, -126], w: 48, face: 20, round: 0.3, fill: 'fur', inner: 'mist', inset: 0.24 },
  hair: {
    fill: 'white', proud: 6, flare: 9, skirt: 0.3,
    hem: { tips: [[0, -48, -62], [21, -44, -62], [43, -32, -54], [64, -14, -36], [82, 8, -14], [100, 34, 10], [118, 52, 28]], sym: true, back: 58, depth: 26 },
  },
  horns: [
    // The mane, rooted behind the face, so that it frames the cheeks: white locks, and longer ones in the shade behind (key).
    { path: [[68, -34, -32], [100, -46, -24], [126, -50, -20]], r: [18, 11, 0.8], fill: 'white', pair: true },
    { path: [[72, -10, -32], [104, -12, -24], [131, -6, -20]], r: [18, 11, 0.8], fill: 'white', pair: true },
    { path: [[70, 12, -34], [101, 20, -24], [125, 35, -20]], r: [18, 11, 0.8], fill: 'white', pair: true },
    { path: [[58, 28, -34], [82, 42, -24], [97, 60, -20]], r: [17, 10, 0.8], fill: 'white', pair: true },
    { path: [[42, -62, -16], [62, -92, -30], [74, -124, -44]], r: [19, 12, 0.8], key: 87, fill: 'whiteShade', pair: true },
    { path: [[74, -24, -18], [108, -28, -28], [138, -26, -38]], r: [18, 11, 0.8], key: 87, fill: 'whiteShade', pair: true },
    { path: [[76, 0, -18], [108, 8, -28], [136, 18, -38]], r: [18, 11, 0.8], key: 87, fill: 'whiteShade', pair: true },
    { path: [[70, 22, -18], [96, 36, -30], [116, 53, -44]], r: [17, 11, 0.8], key: 87, fill: 'whiteShade', pair: true },
    // The crest, a crown of three between the horns.
    { path: [[0, -66, -20], [0, -106, -26], [2, -146, -34]], r: [22, 14, 0.8], key: 87, fill: 'whiteShade' },
    { path: [[0, -68, 8], [-1, -96, 8], [3, -124, 2]], r: [17, 10, 0.8], fill: 'white' },
    { path: [[13, -68, 8], [18, -86, 8], [22, -104, 2]], r: [12, 7, 0.8], fill: 'white', pair: true },
  ],
  neck: { fill: 'white', hem: { tips: [[0, 112, 90], [32, 105, 86], [64, 101, 84], [96, 99, 82], [128, 98, 82], [160, 98, 82]], sym: true, back: 98 }, r: [44, 21, 37] },
  legs: { fill: 'fur' },
  tail: {
    kind: 'dragon', fill: 'fur',
    path: [[0, 0, 0], [30, 8, -28], [64, 10, -44], [97, -2, -48], [111, -40, -42]], r: [17, 15, 12, 11, 15, 13, 1],
    zones: [{ from: 0.36, to: 0.41, fill: 'yellow' }, { from: 0.41, to: 0.48, fill: 'white' }, { from: 0.48, to: 0.53, fill: 'yellow' }, { from: 0.66, fill: 'white', teeth: 3, grow: 2 }],
    tufts: [{ t: 0.76, to: [20, -24, 4], r: 11, fill: 'white' }, { t: 0.78, to: [-22, -30, -4], r: 11, fill: 'white' }, { t: 0.74, to: [2, -28, 28], r: 11, fill: 'white' }, { t: 0.76, to: [2, -30, -26], r: 11, fill: 'white' }],
  },
  extras: [
    { on: 'head', name: 'horn', path: [[32, -60, 18], [47, -104, 12], [48, -156, -4]], r: [16, 11, 1.6], fill: 'white', pair: true }, // The two long horns.
    // The mane goes on round the back: white locks over longer ones in the shade, all swept back and down.
    { on: 'head', name: 'lock', path: [[44, 10, -54], [66, 24, -76], [80, 50, -94]], r: [17, 13, 0.8], fill: 'whiteShade', pair: true },
    { on: 'head', name: 'lock', step: 1, path: [[20, 10, -60], [26, 26, -90], [30, 52, -108]], r: [18, 13, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 2, path: [[0, -14, -64], [0, 2, -98], [0, 38, -120]], r: [19, 14, 0.8], fill: 'whiteShade' },
    { on: 'head', name: 'lock', step: 2, path: [[46, -12, -52], [62, 0, -82], [72, 28, -106]], r: [19, 14, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 3, path: [[24, -40, -54], [32, -38, -90], [38, -8, -120]], r: [21, 15, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 4, path: [[0, -58, -40], [0, -72, -74], [0, -70, -112]], r: [19, 13, 0.8], fill: 'white' },
    // Bat wings: teal webs on sky-blue bones, and a yellow streak with white in it.
    { on: 'body', name: 'wing', at: [24, 80, -28], face: 20, fill: 'teal', points: [[-4, -2], [12, -18], [34, -30, 1], [70, -34], [112, -14, 1], [96, 0], [93, 20, 1], [76, 14], [62, 36, 1], [46, 23], [28, 34, 1], [8, 24]], pair: true, thick: 2 },
    { on: 'body', name: 'streak', step: 1, at: [24, 80, -28], face: 20, fill: 'yellow', points: [[54, -18, 1], [103, -6, 1], [93, 10, 1]], pair: true, thick: 1 },
    { on: 'body', name: 'streak', step: 2, at: [24, 80, -28], face: 20, fill: 'white', points: [[70, -11, 1], [98, -4, 1], [92, 4, 1]], pair: true, thick: 1 },
    { on: 'body', name: 'bone', step: 3, at: [24, 80, -28], face: 20, fill: 'fur', points: [[-6, -4], [12, -22], [34, -35, 1], [72, -40], [114, -15, 1], [72, -28], [40, -22], [18, -10], [0, 8]], pair: true, thick: 2 },
    { on: 'body', name: 'bone', step: 3, at: [24, 80, -28], face: 20, fill: 'fur', points: [[32, -28, 1], [44, -26, 1], [94, 21, 1]], pair: true, thick: 2 },
    { on: 'body', name: 'bone', step: 3, at: [24, 80, -28], face: 20, fill: 'fur', points: [[27, -26, 1], [39, -26, 1], [62, 38, 1]], pair: true, thick: 2 },
  ],
});
