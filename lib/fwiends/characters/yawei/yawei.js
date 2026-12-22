/*
 * Yawei, a sky-blue dragon in a big spiky white mane. Every color is the color bar's on his reference sheet: sky, dark
 * red, teal, yellow, pale gray-blue and white, the last alone a step deeper so that it holds on paper.
 * The mane's back layer is its shade. The face is that of the sheet's head seen from the front: a wedge, with slanted eyes
 * and a blue blaze down a blunt snout. The body is the house's.
 */
PhyFriends.define('yawei', {
  palette: {
    fur: '#5abed8', white: '#ebedf5', iris: '#7f0917', blush: '#f29fb1',
    mist: '#d2e4e8', teal: '#145f7f', yellow: '#f3d37c',
  },
  // A dragon's wedge of a face: broad and flat at the temples, drawn in from the eyes to a blunt snout that is pale below.
  head: { r: [86, 67, 76], cheeks: 0.05, cheekY: 0.1, jaw: 0.42, flat: 0.1, muzzle: { out: 0.42, w: 0.36, h: 0.46, y: 0.6, blunt: 0.7 } },
  // Red and slanted under a heavy brow, each with the sheet's upright white slit, nearer the nose.
  eyes: {
    at: [35, 0], size: [23, 31], shape: 'keen', tilt: 6,
    L: { shine: { fill: 'white', at: [-0.14, 0.08], size: [0.2, 0.46] } }, R: { shine: { fill: 'white', at: [0.14, 0.08], size: [0.2, 0.46] } },
  },
  blush: { at: [43, 22], size: [14, 10] },
  nose: { at: [8, 29], shape: 'dot', size: [4.5, 3.4], fill: 'teal', pair: true },
  mouth: { at: [0, 42], ink: 'teal', rest: [[-10, -3], [-6, 0.5], [0, 2], [6, 0.5], [10, -3]], fill: 'teal', tongue: 'furShade' }, // Blue inside, as on the sheet.
  fur: { head: false }, // His cheeks end in fins and blades, not in a coat.
  marks: [
    // Pale from the root of the ear down past the eye to the jaw, which leaves a blue blaze that runs between the eyes and ends round at the nostrils.
    { points: [[0, 38, 1], [9, 37.5], [17, 33], [19.5, 25], [18, 16], [23, 9], [36, 5], [50, -6], [60, -20], [66, -30, 1], [72, -23], [80, -36, 1], [88, -32], [114, -42], [150, -20], [150, 60], [64, 84], [0, 84, 1]], pair: true, fill: 'mist' },
    { shape: 'oval', at: [19, -27], size: [11, 22], tilt: 20, pair: true, fill: 'white' }, // The spots over his eyes.
    { on: 'body', half: [[0, 60], [20, 66], [25, 96], [18, 128], [0, 138]], fill: 'mist' },
    // The band over his back, white before yellow, that comes forward round each flank and ends in a hook. The yellow keeps below the coat's lowest row, or a lock of it would stand out alone.
    { on: 'body', turn: 180, half: [[0, 104], [30, 105], [60, 106], [84, 109], [98, 118], [100, 132, 1], [91, 123], [78, 119], [58, 118], [30, 116], [0, 116]], fill: 'white' },
    { on: 'body', turn: 180, half: [[0, 115], [28, 115], [48, 116], [66, 119, 1], [46, 123], [26, 123], [0, 122]], fill: 'yellow' },
    // A white bolt across each limb.
    { on: 'arm', t: 0.56, turn: 20, points: [[-13, 2, 1], [-2, -4, 1], [1, 0, 1], [13, -4, 1], [1, 4, 1], [-2, 0, 1]], fill: 'white' },
    { on: 'leg', t: 0.6, turn: 25, points: [[-5, -13, 1], [4, -3, 1], [0, -1, 1], [6, 12, 1], [-5, 1, 1], [-1, -1, 1]], fill: 'white' },
    // The sheet's white claws, four to a paw, their points down.
    { on: 'hand', when: 'sit', shape: 'drop', at: [7.6, 118.5], size: [4.8, 9], tilt: 194, fill: 'white' },
    { on: 'hand', when: 'sit', shape: 'drop', at: [13.2, 121], size: [4.8, 9], tilt: 184, fill: 'white' },
    { on: 'hand', when: 'sit', shape: 'drop', at: [18.8, 121], size: [4.8, 9], tilt: 176, fill: 'white' },
    { on: 'hand', when: 'sit', shape: 'drop', at: [24.4, 118.5], size: [4.8, 9], tilt: 166, fill: 'white' },
    { on: 'hand', when: 'stand', shape: 'drop', at: [37.6, 110], size: [5, 10], tilt: 194, fill: 'white' },
    { on: 'hand', when: 'stand', shape: 'drop', at: [43.2, 112.5], size: [5, 10], tilt: 184, fill: 'white' },
    { on: 'hand', when: 'stand', shape: 'drop', at: [48.8, 112.5], size: [5, 10], tilt: 176, fill: 'white' },
    { on: 'hand', when: 'stand', shape: 'drop', at: [54.4, 110], size: [5, 10], tilt: 166, fill: 'white' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [37.1, 120], size: [5.6, 10], tilt: 194, fill: 'white' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [43.7, 122.5], size: [5.6, 10], tilt: 184, fill: 'white' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [50.3, 122.5], size: [5.6, 10], tilt: 176, fill: 'white' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [56.9, 120], size: [5.6, 10], tilt: 166, fill: 'white' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [12.7, 176], size: [5.6, 10], tilt: 194, fill: 'white' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [18.9, 178.5], size: [5.6, 10], tilt: 184, fill: 'white' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [25.1, 178.5], size: [5.6, 10], tilt: 176, fill: 'white' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [31.3, 176], size: [5.6, 10], tilt: 166, fill: 'white' },
  ],
  // Pale inside with a white rim, and turned outward, so that the blue back shows beside the horns.
  // They stand well back (z), so that in a turn the mane, and not the temple, covers their roots.
  ears: { at: [61, -50, -38], tip: [110, -134, -36], w: 44, face: 52, cup: 0.66, round: 0.42, back: 'fur', fill: 'white', inner: 'mist', inset: 0.13, fluff: { fill: 'white', to: 0.12, inset: 0.13 } },
  // The mane grows from behind the ears, so his forehead is bare and blue between the horns. Its locks are those below,
  // so it has no coat, whose far side would show across the bare temples.
  hair: {
    fill: 'white', proud: 6, flare: 6, skirt: 0.3, coat: null,
    hem: { tips: [[12, -62, -74], [34, -68, -79], [57, -66, -73], [79, -44, -50], [102, -16, -28], [118, 16, -2], [134, 42, 22]], sym: true, back: 54, depth: 15 },
  },
  // The points of fur down his jaw.
  tufts: [
    { path: [[66, 6, 20], [84, 8, 4], [100, 6, -14]], r: [11, 8, 1], fill: 'mist', pair: true },
    { path: [[60, 20, 24], [76, 27, 8], [92, 31, -10]], r: [11, 8, 1], fill: 'mist', pair: true },
  ],
  horns: [
    // The mane from the front, rooted behind the face: white locks, and longer ones in the shade behind them (key).
    { path: [[67, -41, -30], [92, -55, -36], [113, -63, -52]], r: [21, 11, 0.6], fill: 'white', pair: true },
    { path: [[73, -19, -30], [102, -24, -36], [126, -25, -52]], r: [21, 11, 0.6], fill: 'white', pair: true },
    { path: [[73, 4, -30], [100, 7, -36], [123, 14, -52]], r: [21, 11, 0.6], fill: 'white', pair: true },
    { path: [[65, 25, -30], [87, 34, -36], [104, 45, -52]], r: [21, 11, 0.6], fill: 'white', pair: true },
    { path: [[64, -55, -24], [90, -75, -30], [113, -89, -46]], r: [20, 10, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[75, -31, -24], [108, -43, -30], [136, -49, -46]], r: [20, 10, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[78, -7, -24], [111, -8, -30], [141, -5, -46]], r: [20, 10, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[73, 17, -24], [102, 25, -30], [128, 37, -46]], r: [20, 10, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[62, 37, -24], [83, 51, -30], [101, 66, -46]], r: [20, 10, 0.6], key: 87, fill: 'whiteShade', pair: true },
    // The crest: one broad leaf between the horns, a small crown at its foot, and thin spikes on either side of each horn.
    { path: [[0, -78, -18], [0, -98, -22], [0, -124, -28], [0, -152, -34]], r: [15, 20, 13, 0.8], key: 88, fill: 'white' },
    { path: [[0, -78, -20], [0, -98, -24], [0, -126, -30], [0, -157, -36]], r: [18, 23, 15, 0.8], key: 87.5, fill: 'whiteShade' }, // Its edge.
    { path: [[17, -76, -22], [24, -104, -28], [27, -134, -36]], r: [13, 7, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[54, -62, -28], [69, -94, -34], [78, -122, -48]], r: [16, 8, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[0, -88, 0], [0, -100, 2], [0, -114, 0]], r: [8, 5, 0.6], fill: 'white' },
    { path: [[9, -86, 2], [14, -96, 2], [18, -108, 0]], r: [8, 5, 0.6], fill: 'white', pair: true },
  ],
  neck: { fill: 'white', hem: { n: 9, front: 99, back: 84, depth: 15 }, r: [56, 21, 40], flare: 7 },
  tail: {
    kind: 'dragon', fill: 'fur',
    path: [[0, 0, 0], [44, 10, -12], [86, 12, -20], [118, 0, -26], [134, -34, -26]], r: [17, 15, 12, 12, 15, 11, 1],
    zones: [{ from: 0.42, to: 0.46, fill: 'white' }, { from: 0.46, to: 0.54, fill: 'yellow' }, { from: 0.54, to: 0.58, fill: 'white' }, { from: 0.7, fill: 'white', teeth: 3, grow: 2 }],
    tufts: [{ t: 0.74, to: [20, -10, 6], r: 9, fill: 'white' }, { t: 0.76, to: [-18, -18, 0], r: 9, fill: 'white' }, { t: 0.86, to: [15, -24, 6], r: 8, fill: 'white' }, { t: 0.86, to: [-14, -27, 0], r: 8, fill: 'white' }],
  },
  extras: [
    { on: 'body', wrap: 'neck', fill: 'whiteShade', proud: 0, skirt: 1, flare: 3, spread: 0.2, hem: { n: 11, front: 112, back: 94, depth: 15 } }, // The mane's under layer.
    { on: 'head', name: 'edge', step: -0.5, path: [[25, -48, 52], [34, -76, 37], [43, -104, 24], [48, -132, 10], [57, -164, -4]], r: [0.6, 13, 15.4, 8, 1], fill: 'whiteShade', pair: true }, // The edge of his long horns against the mane, from the same root, so that the two go behind together.
    { on: 'head', name: 'horn', path: [[25, -48, 52], [34, -76, 38], [43, -104, 26], [48, -132, 12], [57, -163, -2]], r: [1, 15, 13, 6, 0.8], fill: 'white', pair: true }, // The two long horns.
    // The blades of his cheeks: long pale leaves that lie over the mane, swept up and back under the ears.
    { on: 'head', name: 'blade', step: 6, path: [[73, 9, 15], [88, 2, -4], [109, -12, -26]], r: [6, 9.5, 1], fill: 'mist', pair: true },
    { on: 'head', name: 'blade', step: 6, path: [[72, -7, 14], [83, -22, -1], [101, -49, -18]], r: [6, 10.5, 1], fill: 'mist', pair: true },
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
    // Bat wings: teal webs on sky-blue bones with a white claw to each, and in each of the three webs a yellow wedge with white in it. They hang below the mane's lowest row, so that the webs show whole beside it.
    { on: 'body', name: 'wing', step: 0, at: [27, 90, -28], face: 12, fill: 'teal', points: [[-4, -2], [16, -24], [43, -38, 1], [80, -42], [115, -32, 1], [98, -10], [108, 15, 1], [82, 12], [70, 36, 1], [46, 22], [16, 28, 1]], pair: true, thick: 2 },
    { on: 'body', name: 'streak', step: 1, at: [27, 90, -28], face: 12, fill: 'yellow', points: [[70, -14, 1], [104, -17, 1], [100, -9], [102, -1, 1]], pair: true, thick: 1 },
    { on: 'body', name: 'streak', step: 2, at: [27, 90, -28], face: 12, fill: 'white', points: [[80, -12, 1], [103, -13, 1], [101, -9], [102, -5, 1]], pair: true, thick: 1 },
    { on: 'body', name: 'streak', step: 1, at: [27, 90, -28], face: 12, fill: 'yellow', points: [[64, -5, 1], [94, 14, 1], [86, 14], [80, 21, 1]], pair: true, thick: 1 },
    { on: 'body', name: 'streak', step: 2, at: [27, 90, -28], face: 12, fill: 'white', points: [[73, 5, 1], [90, 15, 1], [86, 15.5], [82, 19, 1]], pair: true, thick: 1 },
    { on: 'body', name: 'streak', step: 1, at: [27, 90, -28], face: 12, fill: 'yellow', points: [[45, 0, 1], [55, 28, 1], [48, 24], [41, 24, 1]], pair: true, thick: 1 },
    { on: 'body', name: 'streak', step: 2, at: [27, 90, -28], face: 12, fill: 'white', points: [[46, 11, 1], [52, 26, 1], [48, 24.5], [44, 24.5, 1]], pair: true, thick: 1 },
    { on: 'body', name: 'bone', step: 3, at: [27, 90, -28], face: 12, fill: 'fur', points: [[-6, -4], [16, -28], [43, -43, 1], [80, -47], [112, -34, 1], [80, -37], [48, -31], [20, -16], [0, 8]], pair: true, thick: 2 },
    { on: 'body', name: 'bone', step: 3, at: [27, 90, -28], face: 12, fill: 'fur', points: [[42, -38, 1], [52, -36, 1], [84, -18], [107, 13, 1], [78, -11]], pair: true, thick: 2 },
    { on: 'body', name: 'bone', step: 3, at: [27, 90, -28], face: 12, fill: 'fur', points: [[38, -38, 1], [49, -36, 1], [64, -6], [70, 33, 1], [56, -4]], pair: true, thick: 2 },
    { on: 'body', name: 'claw', step: 4, at: [27, 90, -28], face: 12, fill: 'white', points: [[107, -38, 1], [105, -29, 1], [118, -22, 1]], pair: true, thick: 2 },
    { on: 'body', name: 'claw', step: 4, at: [27, 90, -28], face: 12, fill: 'white', points: [[107, 6, 1], [100, 10, 1], [109, 25, 1]], pair: true, thick: 2 },
    { on: 'body', name: 'claw', step: 4, at: [27, 90, -28], face: 12, fill: 'white', points: [[72, 27, 1], [65, 28, 1], [68, 44, 1]], pair: true, thick: 2 },
  ],
});
