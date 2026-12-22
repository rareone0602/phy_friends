/*
 * cowosus, an australian shepherd with a pineapple in him. Colors are the bar and the swatches of
 * examples/sheet.png; the white, the peach, the blush and the eyes are deepened, so that they read on paper.
 * He wears no accessories: neither the flower and the glasses nor the cord at his nape. His blush is pale
 * yellow, as his owner asked.
 */
PhyFriends.define('cowosus', {
  palette: {
    fur: '#ecf0f3', iris: '#3fb0e6', blush: '#fff3a6', lime: '#b8dc79', leaf: '#81a34d', peach: '#ffd3a2', gold: '#ffcb4f',
    scale: '#fdab05', amber: '#dc7808', ink: '#24404d', red: '#eb3333', mint: '#8eebbd', yellow: '#ffe342', claw: '#804612',
  },
  // A herding dog's head: broad and round at the crown, full at the cheeks, with a short soft snout. The snout is set so
  // low that little of its `out` shows; it gives the sheet's profile, a step under the band, then a blunt end to the chin.
  head: {
    r: [86, 67, 74], cheeks: 0.06, cheekY: 0.36, jaw: 0.1, taper: 0.02, flat: 0.42,
    muzzle: { out: 1, w: 0.4, h: 0.36, y: 0.9, blunt: 0.25 },
  },
  // Round eyes under a dark lash, with the sheet's pupil, an upright ring of white. The left eye's foot is orange, as his
  // owner asked; the sheet's mint foot in both is lost against the band. No wider than 0.8 of its height, or a shy eye
  // would lose that foot.
  eyes: {
    at: [35, -3], size: [26.5, 35], shape: 'round', lid: 0.04, stroke: 'ink',
    brow: { fill: 'ink', lift: -2.8, long: 31, tilt: -2, width: 4.5 },
    shine: { fill: 'fur', at: [0, 0.06], size: [0.3, 0.34] },
    L: { low: 'scale', split: 0.2 },
  },
  nose: { at: [0, 25], shape: 'triangle', size: [17, 11.5], fill: 'claw' },
  fur: { head: { len: 1.2, r: 1.1 } }, // Shaggy from the cheeks to the nape.
  blush: { at: [54, 33], size: [22, 12] },
  mouth: { at: [0, 39], ink: 'claw', fill: 'claw', tongue: 'yellow', rest: [[-11, -3], [-5.5, 1.5], [0, -0.5, 1], [5.5, 1.5], [11, -3]] }, // Below the mint band; the sheet's tongue is yellow.
  marks: [
    { points: [[-12, -50, 1], [-8, -20], [-12, 10], [-26, 26], [-70, 24], [-100, 34], [-124, 34], [-140, -10], [-128, -56], [-78, -98], [-30, -80]], fill: 'lime' }, // Round his right eye only, and on to the back of his head.
    { half: [[0, 17], [40, 20], [70, 14], [100, 10], [114, 18], [112, 34], [96, 50], [74, 62], [50, 63], [32, 57], [0, 56]], fill: 'peach' }, // The cheeks, from the band to the jaw,
    { half: [[0, 11], [14, 14], [27, 23], [33, 37], [30, 49], [22, 57], [0, 60]], fill: 'fur' }, // and the white muzzle between them.
    { half: [[0, 9.5], [11, 11], [23, 16.5], [38, 18], [55, 17, 1], [54, 21.5, 1], [38, 22.5], [21, 21], [10, 15.5], [0, 14.5]], fill: 'mint' }, // The band arches over the muzzle and ends under the eyes.
    { points: [[38, -37, 1], [32.5, -32, 1], [37.5, -28, 1], [33, -25], [27, -24.5], [20.5, -27.5], [19, -32.5], [22, -37.5], [28.5, -40], [34, -39.5]], pair: true, fill: 'peach' }, // Each brow has the sheet's bite out of its outer side.
    { on: 'body', points: [[6, 137, 1], [15, 124], [27, 106], [42, 93], [62, 88], [88, 90], [100, 104], [84, 126], [40, 140]], pair: true, fill: 'gold' }, // Golden hips round a white belly,
    { on: 'body', turn: 180, half: [[0, 102], [30, 99], [62, 93], [84, 91], [92, 104], [74, 126], [36, 135], [0, 136]], fill: 'gold' }, // and all round behind.
    { on: 'body', shape: 'star', at: [0, 111], size: [19, 19], fill: 'gold' },
    // Pineapple leaves over the tail.
    { on: 'body', turn: 180, points: [[0, 80, 1], [5.5, 91], [5.5, 101], [0, 112, 1], [-5.5, 101], [-5.5, 91]], fill: 'lime' },
    { on: 'body', turn: 180, points: [[3, 112, 1], [6, 101], [13, 93], [22, 90], [30, 94], [35, 103, 1], [27, 98], [19, 98], [11, 103]], pair: true, fill: 'lime' },
    // The pineapple's scales: on each hip a large one with a crown of amber at its heart, and a small one on either side.
    { on: 'body', when: 'sit', shape: 'diamond', at: [50, 95], size: [16, 21], pair: true, fill: 'scale' },
    { on: 'body', when: 'sit', at: [50, 95], points: [[-6, 0.5, 1], [-3, 3, 1], [0, -1, 1], [3, 3, 1], [6, 0.5, 1], [4.5, 5], [0, 10, 1], [-4.5, 5]], pair: true, fill: 'amber' },
    { on: 'body', when: 'stand', shape: 'diamond', at: [32, 112], size: [20, 25], pair: true, fill: 'scale' },
    { on: 'body', when: 'stand', at: [32, 112], points: [[-7, 0.5, 1], [-3.5, 4, 1], [0, -1, 1], [3.5, 4, 1], [7, 0.5, 1], [5.5, 6], [0, 12, 1], [-5.5, 6]], pair: true, fill: 'amber' },
    ...[[20, 126], [48, 123]].map((at) => ({ on: 'body', when: 'stand', shape: 'diamond', at, size: [8, 10], pair: true, fill: 'scale' })),
    { on: 'leg', when: 'stand', shape: 'diamond', t: 0.54, turn: 90, size: [8, 10], fill: 'scale' }, // A small one on the side of each leg, and one with a crown behind.
    { on: 'leg', when: 'stand', shape: 'diamond', t: 0.54, turn: 180, size: [12, 16], fill: 'scale' },
    { on: 'leg', when: 'stand', points: [[-4.5, 0, 1], [-2.2, 2.4, 1], [0, -1, 1], [2.2, 2.4, 1], [4.5, 0, 1], [3.5, 4], [0, 8, 1], [-3.5, 4]], t: 0.54, turn: 180, fill: 'amber' },
    // The lime spots on his upper arms.
    ...[[0.2, 12, 9, 8], [0.41, 38, 11, 9], [0.2, 65, 8, 8], [0.42, 95, 9, 8], [0.22, 125, 10, 9], [0.41, 160, 9, 8]].map(([t, turn, w, h]) => ({ on: 'arm', shape: 'oval', t, turn, size: [w, h], fill: 'lime' })),
    // A pineapple ring on the back of each hand.
    { on: 'hand', when: 'stand', shape: 'ring', at: [50, 105], size: [9, 9], width: 4.5, fill: 'yellow' },
    { on: 'hand', when: 'sit', shape: 'ring', at: [22, 110], size: [8, 8], width: 4, fill: 'yellow' },
    // Four brown claws to a paw.
    ...[['sit', 11], ['stand', 13]].flatMap(([when, b]) => [[-8.4, b - 2.6], [-2.9, b], [2.9, b], [8.4, b - 2.6]].map(([x, y]) => ({ on: 'arm', when, t: 1, lift: -3, points: [[x - 2, y], [x + 2, y], [x + 1.6, y + 3.4], [x, y + 5.6, 1], [x - 1.6, y + 3.4]], fill: 'claw' }))), // Along the arm, so that on a raised hand they point away from the wrist.
    ...[[12.5, 178.5], [19, 180.5], [25, 180.5], [31.5, 178.5]].map((at) => ({ on: 'foot', when: 'stand', shape: 'drop', tilt: 180, at, size: [4.5, 6], fill: 'claw' })),
    ...[[40.6, 110.2], [48, 107], [56, 107], [63.4, 110.2]].map((at) => ({ on: 'foot', when: 'sit', shape: 'drop', at, size: [3.6, 4.2], fill: 'claw' })),
    { on: 'foot', when: 'sit', points: [[52, 119], [58, 122], [61, 126.5], [57, 130], [52, 129], [47, 130], [43, 126.5], [46, 122]], fill: 'yellow' }, // The sheet's yellow paw pads.
    ...[[41, 117.4], [48, 114], [56, 114], [63, 117.4]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [5.6, 6.2], fill: 'yellow' })),
  ],
  ears: {
    at: [50, -52], w: 68, face: 14, round: 0.6, fill: 'lime', inner: 'fur', inset: 0.36,
    R: { tip: [80, -142], zones: [{ from: 0.64, fill: 'leaf' }], fluff: { fill: 'lime', to: 0.16 } },
    L: { at: [54, -56, 6], tip: [84, -124, -2], w: 74, face: 20, inner: null, fold: { at: 0.46, drop: 62, out: 12, forward: 22, spread: 1.12, tip: { from: 0.48, fill: 'leaf' } }, tufts: [{ t: 0.44, x: 1, to: [12, 13, 4], r: 8 }] },
  },
  tufts: [ // The side of the head is lime on his right and white on his left; the lower tufts are the peach cheeks'.
    { path: [[-72, -14, -20], [-86, -10, -18], [-97, 0, -16]], r: [14, 9, 1.5], fill: 'lime' },
    { path: [[72, -14, -20], [86, -10, -18], [97, 0, -16]], r: [14, 9, 1.5] },
    ...[[[64, 28], [82, 22], [97, 24]], [[58, 34], [75, 36], [87, 41]], [[46, 43], [60, 46], [70, 51]]].map((path) => ({ path: path.map(([x, y], i) => [x, y, 2 - 3 * i]), r: [12, 8, 1.5], pair: true, fill: 'peach' })),
  ],
  horns: [ // The red-tipped curl on his crown, and the shaggy white under it that falls over the top of the lime.
    { path: [[-2, -66, 18], [-14, -94, 14], [-9, -119, 14], [8, -133, 20], [33, -135, 26]], r: [17, 12, 10.5, 8.5, 1.5], fill: 'fur', zones: [{ from: 0.52, fill: 'red', teeth: 2 }] },
    { path: [[10, -66, 18], [24, -84, 14], [42, -100, 10]], r: [16, 11, 1.5], fill: 'fur' },
    { path: [[50, -74, 20], [36, -68, 34], [21, -57, 42]], r: [13, 9, 1.5], fill: 'lime' }, // The fur at the root of his folded ear.
    { path: [[-8, -70, 14], [-34, -76, 26], [-60, -62, 34]], r: [13, 10, 1.5], fill: 'fur' },
    { path: [[-6, -68, 28], [-30, -64, 42], [-46, -44, 50]], r: [13, 10, 1.5], fill: 'fur' },
    { path: [[0, -66, 32], [-16, -58, 52], [-24, -38, 60]], r: [13, 10, 1.5], fill: 'fur' },
  ],
  neck: { fill: 'fur', trim: { fill: 'lime', width: 8 }, flare: 2, spread: 0.08, r: [37, 20, 32], // A bib of fur, longest in front, tipped like a pineapple's leaves.
    hem: { tips: [[0, 101], [24, 91], [50, 80], [78, 73], [106, 72], [132, 74], [156, 76], [180, 80]], sym: true, depth: 11 } },
  body: { fill: 'fur', build: [1.04, 1, 1.04] },
  sit: { hand: [22, 114, 42], knee: [42, 117, 20], foot: { c: [52, 119, 40], r: [18, 14.5, 14] } },
  arms: { fill: 'fur', zones: [{ from: 0.54, to: 0.65, fill: 'peach', teeth: 3, grow: 1.5 }], hand: 'fur' },
  legs: { fill: 'gold', zones: [{ from: 0.76, to: 0.87, fill: 'peach', teeth: 3, grow: 1.5 }, { from: 0.87, fill: 'fur' }], foot: 'fur' },
  tail: { // Gold, then white, then three lime points.
    fill: 'gold', path: [[0, 0, 0], [34, 4, -14], [68, -12, -24], [92, -44, -24], [98, -106, -18]], r: [8, 20, 31, 27, 2],
    zones: [{ from: 0.61, to: 0.86, fill: 'fur', teeth: 4, grow: 1.6 }, { from: 0.81, fill: 'lime', teeth: 4, grow: 2.4 }],
    tufts: [{ t: 0.8, to: [-15, -46, 4], r: 17, fill: 'lime' }, { t: 0.8, to: [26, -42, 0], r: 17, fill: 'lime' }],
  },
});
