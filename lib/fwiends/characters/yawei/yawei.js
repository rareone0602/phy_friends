/*
 * Yawei, a sky-blue dragon in a big spiky white mane. Every color is the color bar's on his reference sheet: sky, dark
 * red, teal, yellow, pale gray-blue and white, the last alone a step deeper so that it holds on paper.
 * The mane's back layer is its shade. The face is that of the sheet's head seen from the front: a wedge, with a blue
 * blaze down a blunt snout. The body is the house's.
 */
PhyFriends.define('yawei', {
  palette: {
    fur: '#5abed8', white: '#ebedf5', iris: '#7f0917', blush: '#f29fb1',
    mist: '#d2e4e8', teal: '#145f7f', yellow: '#f3d37c',
  },
  // A dragon's wedge of a face: broad and flat at the temples, drawn in from the eyes to a blunt snout that is pale below.
  head: { r: [88, 67, 76], cheeks: 0.05, cheekY: 0.16, jaw: 0.28, flat: 0.15, muzzle: { out: 0.46, w: 0.36, h: 0.42, y: 0.56, blunt: 0.6 } },
  eyes: { at: [34, 3], size: [14, 34] },
  blush: { at: [48, 27], size: [17, 9] },
  mouth: { at: [0, 27], ink: 'teal', fill: 'teal', tongue: 'furShade' }, // Blue inside, as on the sheet.
  fur: { head: false }, // His cheeks end in fins and blades, not in a coat.
  marks: [
    // Pale from under the ear down the cheek to the jaw. What is left is the blue of his brow, with the eyes whole in it, and a blaze that ends round at the snout's tip.
    { points: [[0, 32, 1], [11, 31.5], [20, 28], [29, 24], [40, 23], [50, 17], [54, 6], [57, -5], [64, -13, 1], [68, -8], [75, -21, 1], [84, -17], [110, -30], [150, -14], [150, 60], [64, 84], [0, 84, 1]], pair: true, fill: 'mist' },
    { shape: 'oval', at: [23, -28], size: [11, 19], tilt: 16, pair: true, fill: 'white' }, // The spots over his eyes.
    { on: 'body', half: [[0, 60], [24, 66], [30, 96], [22, 128], [0, 138]], fill: 'mist' },
    // The band over his back, white before yellow, that comes forward round each flank and ends in a hook. The yellow keeps below the coat's lowest row, or a lock of it would stand out alone.
    { on: 'body', turn: 180, half: [[0, 104], [30, 105], [60, 106], [84, 109], [98, 118], [100, 132, 1], [91, 123], [78, 119], [58, 118], [30, 116], [0, 116]], fill: 'white' },
    { on: 'body', turn: 180, half: [[0, 115], [28, 115], [48, 116], [66, 119, 1], [46, 123], [26, 123], [0, 122]], fill: 'yellow' },
    // A white bolt across each limb.
    { on: 'arm', t: 0.56, turn: 20, points: [[-13, 2, 1], [-2, -4, 1], [1, 0, 1], [13, -4, 1], [1, 4, 1], [-2, 0, 1]], fill: 'white' },
    { on: 'leg', t: 0.6, turn: 25, points: [[-5, -13, 1], [4, -3, 1], [0, -1, 1], [6, 12, 1], [-5, 1, 1], [-1, -1, 1]], fill: 'white' },
    // The sheet's white claws, their points down: three to a paw, since more read as teeth at this size.
    { on: 'hand', when: 'sit', shape: 'drop', at: [9, 119], size: [5.6, 9.5], tilt: 189, fill: 'white' },
    { on: 'hand', when: 'sit', shape: 'drop', at: [16, 121], size: [5.6, 9.5], tilt: 180, fill: 'white' },
    { on: 'hand', when: 'sit', shape: 'drop', at: [23, 119], size: [5.6, 9.5], tilt: 171, fill: 'white' },
    { on: 'hand', when: 'stand', shape: 'drop', at: [39, 110.5], size: [5.8, 10.5], tilt: 189, fill: 'white' },
    { on: 'hand', when: 'stand', shape: 'drop', at: [46, 112.5], size: [5.8, 10.5], tilt: 180, fill: 'white' },
    { on: 'hand', when: 'stand', shape: 'drop', at: [53, 110.5], size: [5.8, 10.5], tilt: 171, fill: 'white' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [38.6, 120.5], size: [6.6, 11], tilt: 189, fill: 'white' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [47, 122.5], size: [6.6, 11], tilt: 180, fill: 'white' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [55.4, 120.5], size: [6.6, 11], tilt: 171, fill: 'white' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [14, 176.5], size: [6.4, 10.5], tilt: 189, fill: 'white' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [22, 178.5], size: [6.4, 10.5], tilt: 180, fill: 'white' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [30, 176.5], size: [6.4, 10.5], tilt: 171, fill: 'white' },
  ],
  // Long leaves, pale inside with a white rim, and turned outward, so that the blue back shows beside the horns.
  // They stand well back (z), so that in a turn the mane, and not the temple, covers their roots.
  ears: { at: [66, -53, -34], tip: [104, -140, -34], w: 46, face: 46, cup: 0.6, round: 0.5, waist: 0.3, crisp: 0.55, back: 'fur', fill: 'white', inner: 'mist', inset: 0.14 },
  // The mane grows from behind the ears, so his forehead is bare and blue between the horns. Its locks are those below,
  // so it has no coat, whose far side would show across the bare temples.
  hair: {
    fill: 'white', proud: 5, flare: 5, skirt: 0.3, coat: null,
    hem: { tips: [[12, -76, -82], [34, -76, -82], [57, -69, -75], [79, -48, -54], [102, -18, -30], [118, 14, -4], [134, 40, 20]], sym: true, back: 52, depth: 15 },
  },
  // The points of fur down his jaw.
  tufts: [
    { path: [[68, 6, 16], [83, 12, 2], [98, 17, -10]], r: [11, 8, 1], fill: 'mist', pair: true },
    { path: [[61, 19, 20], [75, 29, 4], [88, 39, -12]], r: [11, 8, 1], fill: 'mist', pair: true },
  ],
  horns: [
    // The mane from the front, rooted behind the face and swept up at the top: white locks, and longer ones in the shade behind them (key).
    { path: [[64, -44, -39], [84, -62, -36], [99, -80, -50]], r: [20, 11, 0.6], fill: 'white', pair: true },
    { path: [[72, -24, -39], [97, -36, -36], [115, -50, -50]], r: [20, 11, 0.6], fill: 'white', pair: true },
    { path: [[74, -2, -39], [99, -6, -36], [119, -13, -50]], r: [20, 11, 0.6], fill: 'white', pair: true },
    { path: [[70, 17, -39], [92, 22, -36], [111, 24, -50]], r: [20, 11, 0.6], fill: 'white', pair: true },
    { path: [[60, 32, -39], [78, 41, -36], [92, 52, -48]], r: [19, 11, 0.6], fill: 'white', pair: true },
    { path: [[74, -34, -24], [102, -52, -30], [122, -72, -44]], r: [19, 10, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[77, -12, -24], [107, -20, -30], [131, -32, -44]], r: [19, 10, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[76, 8, -24], [105, 9, -30], [129, 7, -44]], r: [19, 10, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[68, 25, -24], [92, 33, -30], [112, 41, -44]], r: [19, 10, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[54, 38, -24], [71, 51, -30], [84, 66, -42]], r: [18, 10, 0.6], key: 87, fill: 'whiteShade', pair: true },
    // The crest: one broad leaf between the horns, a small crown at its foot, and thin spikes on either side of each horn.
    { path: [[0, -78, -18], [0, -98, -22], [0, -122, -28], [0, -148, -34]], r: [14, 18, 12, 0.8], key: 88, fill: 'white' },
    { path: [[0, -78, -20], [0, -98, -24], [0, -124, -30], [0, -153, -36]], r: [17, 21, 14, 0.8], key: 87.5, fill: 'whiteShade' }, // Its edge.
    { path: [[17, -76, -22], [22, -104, -28], [24, -130, -36]], r: [13, 7, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[54, -62, -28], [66, -92, -34], [73, -118, -48]], r: [16, 8, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[0, -76, 16], [0, -93, 12], [0, -109, 6]], r: [3, 8.5, 0.6], fill: 'white' },
    { path: [[8, -76, 15], [13, -89, 12], [18, -102, 6]], r: [3, 7, 0.6], fill: 'white', pair: true },
  ],
  neck: { fill: 'white', hem: { n: 9, front: 91, back: 82, depth: 14 }, r: [53, 20, 39], flare: 6 },
  tail: {
    kind: 'dragon', fill: 'fur',
    path: [[0, 0, 0], [42, 8, -14], [84, 10, -24], [117, -10, -28], [130, -54, -22]], r: [17, 15, 12, 11, 14, 11, 1],
    zones: [{ from: 0.42, to: 0.46, fill: 'white' }, { from: 0.46, to: 0.54, fill: 'yellow' }, { from: 0.54, to: 0.58, fill: 'white' }, { from: 0.7, fill: 'white', teeth: 3, grow: 2 }],
    tufts: [{ t: 0.74, to: [20, -14, 6], r: 9, fill: 'white' }, { t: 0.76, to: [-16, -22, 0], r: 9, fill: 'white' }, { t: 0.86, to: [14, -26, 6], r: 8, fill: 'white' }, { t: 0.86, to: [-13, -27, 0], r: 8, fill: 'white' }],
  },
  extras: [
    { on: 'body', wrap: 'neck', fill: 'whiteShade', proud: 0, skirt: 1, flare: 3, spread: 0.2, hem: { n: 11, front: 102, back: 91, depth: 14 } }, // The mane's under layer.
    { on: 'head', name: 'edge', step: -0.5, path: [[29, -62, 40], [33, -82, 30], [41, -107, 18], [46, -134, 6], [56, -165, -8]], r: [10.5, 13.4, 12, 7.6, 1], fill: 'whiteShade', pair: true }, // The edge of his long horns against the mane, from the same root, so that the two go behind together.
    { on: 'head', name: 'horn', path: [[29, -62, 40], [33, -82, 31], [41, -107, 20], [46, -134, 8], [56, -163, -6]], r: [8.4, 11.2, 9.8, 5.6, 0.8], fill: 'white', pair: true }, // The two long horns, round at the root, with the blue of his brow between them.
    // The blades of his cheeks: long pale leaves, each laid along a white lock of the mane, so that none shows past it from behind.
    { on: 'head', name: 'blade', step: 6, path: [[82, 2, 14], [94, -4, -6], [109, -11, -26]], r: [6, 9, 1], fill: 'mist', pair: true },
    { on: 'head', name: 'blade', step: 6, path: [[78, -15, 15], [90, -27, -5], [104, -44, -24]], r: [6, 9.5, 1], fill: 'mist', pair: true },
    // The mane goes on round the back in rows, each over the one below it.
    { on: 'head', name: 'lock', step: 5, path: [[0, -54, -55], [0, -45, -74], [0, -32, -88]], r: [18, 11, 0.8], fill: 'white' },
    { on: 'head', name: 'lock', step: 5, path: [[47, -46, -45], [59, -37, -58], [69, -24, -69]], r: [18, 11, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 4, path: [[27, -28, -63], [33, -15, -81], [38, 1, -95]], r: [19, 12, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 4, path: [[68, -22, -46], [83, -10, -46], [96, 6, -50]], r: [18, 11, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 3, path: [[0, 0, -66], [0, 16, -85], [0, 35, -99]], r: [18, 11, 0.8], fill: 'white' },
    { on: 'head', name: 'lock', step: 3, path: [[49, 2, -50], [61, 18, -64], [70, 37, -76]], r: [19, 12, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 2, path: [[21, 24, -52], [26, 41, -67], [30, 61, -78]], r: [18, 11, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 2, path: [[52, 24, -44], [64, 40, -45], [73, 59, -48]], r: [17, 11, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 1, path: [[0, 34, -46], [0, 51, -59], [0, 71, -69]], r: [16, 10, 0.8], fill: 'whiteShade' },
    { on: 'head', name: 'lock', step: 1, path: [[32, 34, -38], [40, 51, -49], [47, 71, -58]], r: [16, 10, 0.8], fill: 'whiteShade', pair: true },
    // Bat wings, swept back so that they show from the side: teal webs on sky-blue bones with a white claw to each, and in each of the three webs a yellow wedge with white in it. The wedges stop short of the web's edge, or their white would read as holes in it on paper. The bones are deeper than the web, so that side on they stand out of it.
    { on: 'body', name: 'wing', step: 0, at: [22, 74, -30], face: 24, fill: 'teal', points: [[-4, 6], [24, -20], [50, -34, 1], [82, -48], [111, -38, 1], [98, -9], [106, 22, 1], [80, 22], [62, 44, 1], [40, 27], [8, 38, 1]], pair: true, thick: 2, deep: 4 },
    { on: 'body', name: 'streak', step: 1, at: [22, 74, -30], face: 24, fill: 'yellow', points: [[69, -22, 1], [99, -27, 1], [92.5, -13], [94, -3, 1]], pair: true, thick: 1, lift: 2 },
    { on: 'body', name: 'streak', step: 2, at: [22, 74, -30], face: 24, fill: 'white', points: [[80, -19.5, 1], [96, -22.5, 1], [91.5, -13.5], [92, -7, 1]], pair: true, thick: 1, lift: 2 },
    { on: 'body', name: 'streak', step: 1, at: [22, 74, -30], face: 24, fill: 'yellow', points: [[63, -7, 1], [87, 15.5, 1], [77, 17], [69, 25, 1]], pair: true, thick: 1, lift: 2 },
    { on: 'body', name: 'streak', step: 2, at: [22, 74, -30], face: 24, fill: 'white', points: [[68.5, 3, 1], [82, 14, 1], [75.5, 15.5], [70.5, 20.5, 1]], pair: true, thick: 1, lift: 2 },
    { on: 'body', name: 'streak', step: 1, at: [22, 74, -30], face: 24, fill: 'yellow', points: [[38, 2, 1], [48, 25.5, 1], [39, 21.5], [30, 24.5, 1]], pair: true, thick: 1, lift: 2 },
    { on: 'body', name: 'streak', step: 2, at: [22, 74, -30], face: 24, fill: 'white', points: [[38.5, 10, 1], [44.5, 22, 1], [39, 19.5], [33.5, 21.5, 1]], pair: true, thick: 1, lift: 2 },
    { on: 'body', name: 'bone', step: 3, at: [22, 74, -30], face: 24, fill: 'fur', points: [[-6, 4], [22, -27], [49, -40, 1], [82, -54], [113, -39, 1], [84, -46], [52, -34], [26, -18], [4, 10]], pair: true, thick: 2, deep: 7 },
    { on: 'body', name: 'bone', step: 3, at: [22, 74, -30], face: 24, fill: 'fur', points: [[48, -38, 1], [54, -36, 1], [84, -7], [108, 24, 1], [78, -3]], pair: true, thick: 2, deep: 7 },
    { on: 'body', name: 'bone', step: 3, at: [22, 74, -30], face: 24, fill: 'fur', points: [[47, -37, 1], [54, -35, 1], [62, 4], [63, 46, 1], [55, 5]], pair: true, thick: 2, deep: 7 },
    { on: 'body', name: 'claw', step: 4, at: [22, 74, -30], face: 24, fill: 'white', points: [[112, -42, 1], [104, -35, 1], [109, -27], [112, -17, 1], [115, -29]], pair: true, thick: 2, deep: 3.5 },
    { on: 'body', name: 'claw', step: 4, at: [22, 74, -30], face: 24, fill: 'white', points: [[106, 15, 1], [98, 21, 1], [103, 29], [107, 39, 1], [109, 27]], pair: true, thick: 2, deep: 3.5 },
    { on: 'body', name: 'claw', step: 4, at: [22, 74, -30], face: 24, fill: 'white', points: [[67, 38, 1], [58, 39, 1], [60, 47], [63, 57, 1], [67, 48]], pair: true, thick: 2, deep: 3.5 },
  ],
});
