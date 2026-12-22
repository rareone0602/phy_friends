/*
 * cowosus, an australian shepherd with a pineapple in him. Colors are the bar and the swatches of
 * examples/sheet.png; the white, the peach, the blush and the eyes are deepened, so that they read on paper.
 * He wears no accessories: neither the flower and the glasses nor the cord at his nape. His blush is pale
 * yellow, as his owner asked.
 */
PhyFriends.define('cowosus', {
  palette: {
    fur: '#ecf0f3', iris: '#3fb0e6', blush: '#fff3a6', lime: '#b8dc79', leaf: '#81a34d', peach: '#ffd3a2', gold: '#ffcb4f',
    scale: '#fdab05', amber: '#dc7808', orange: '#ff9d3c', red: '#eb3333', mint: '#8eebbd', yellow: '#ffe342', claw: '#804612',
  },
  eyes: { at: [33, 0], size: [14, 33], L: { low: 'orange', split: 0.18 } }, // The left eye's foot is orange, as his owner asked; the sheet's mint foot in both is lost against the band.
  blush: { at: [54, 32], size: [20, 11] },
  mouth: { at: [0, 39], ink: 'claw', fill: 'claw', tongue: 'yellow' }, // Below the mint band; the sheet's tongue is yellow.
  marks: [
    // Lime round his right eye only, up under the crown and round to the back of his head, where it ends short of the middle.
    { points: [[-10, -62, 1], [-7, -30], [-9, 0], [-20, 22], [-60, 24], [-80, 19], [-105, 29], [-121, 36], [-137, 41], [-150, 30], [-148, 4], [-142, -44], [-114, -79], [-84, -94], [-48, -85], [-30, -79, 1]], fill: 'lime' },
    { half: [[0, 17], [40, 20], [62, 16], [76, 15], [78, 22], [73, 32], [59, 42], [45, 48], [28, 54], [0, 56]], fill: 'peach' }, // The cheeks, from the band to the jaw,
    { half: [[0, 11], [14, 14], [27, 23], [33, 37], [30, 49], [22, 57], [0, 60]], fill: 'fur' }, // and the white muzzle between them.
    { half: [[0, 9.5], [11, 11], [23, 16.5], [38, 18], [55, 17, 1], [54, 21.5, 1], [38, 22.5], [21, 21], [10, 15.5], [0, 14.5]], fill: 'mint' }, // The band arches over the muzzle and ends under the eyes.
    { points: [[38, -37, 1], [32.5, -32, 1], [37.5, -28, 1], [33, -25], [27, -24.5], [20.5, -27.5], [19, -32.5], [22, -37.5], [28.5, -40], [34, -39.5]], pair: true, fill: 'peach' }, // Each brow has the sheet's bite out of its outer side.
    { on: 'body', points: [[8, 137, 1], [17, 122], [27, 106], [39, 94], [54, 87], [72, 84], [84, 104], [78, 126], [40, 140]], pair: true, fill: 'gold' }, // Golden hips round a white belly,
    { on: 'body', turn: 180, half: [[0, 97], [28, 95], [50, 89], [72, 84], [84, 104], [78, 126], [36, 135], [0, 136]], fill: 'gold' }, // and all round behind.
    { on: 'body', shape: 'star', at: [0, 108], size: [19, 19], fill: 'gold' },
    // Pineapple leaves that grow out of the gold over his tail.
    { on: 'body', turn: 180, points: [[0, 70, 1], [5, 82], [5, 95], [0, 106, 1], [-5, 95], [-5, 82]], fill: 'lime' },
    { on: 'body', turn: 180, points: [[2, 106, 1], [5, 94], [13, 84], [23, 79], [33, 80, 1], [25, 86], [16, 93], [9, 101]], pair: true, fill: 'lime' },
    // The pineapple's scales: on each hip a large one with a crown of amber at its heart, and a small one on either side.
    { on: 'body', when: 'sit', shape: 'diamond', at: [50, 90], size: [18, 24], pair: true, fill: 'scale' },
    { on: 'body', when: 'sit', at: [50, 90], points: [[-6.8, 0.5, 1], [-3.4, 3.6, 1], [0, -1, 1], [3.4, 3.6, 1], [6.8, 0.5, 1], [5.2, 5.6], [0, 11.5, 1], [-5.2, 5.6]], pair: true, fill: 'amber' },
    { on: 'body', when: 'sit', shape: 'diamond', at: [67, 98], size: [9, 11], pair: true, fill: 'scale' },
    { on: 'body', when: 'sit', turn: 84, shape: 'diamond', at: [0, 100], size: [10, 13], pair: true, fill: 'scale' },
    { on: 'body', when: 'sit', turn: 128, shape: 'diamond', at: [0, 107], size: [15, 20], pair: true, fill: 'scale' }, // And a crowned one behind.
    { on: 'body', when: 'sit', turn: 128, at: [0, 107], points: [[-5.6, 0.5, 1], [-2.8, 3, 1], [0, -1, 1], [2.8, 3, 1], [5.6, 0.5, 1], [4.3, 4.7], [0, 9.6, 1], [-4.3, 4.7]], pair: true, fill: 'amber' },
    { on: 'body', when: 'stand', shape: 'diamond', at: [29, 113], size: [16, 21], pair: true, fill: 'scale' },
    { on: 'body', when: 'stand', at: [29, 113], points: [[-6, 0.5, 1], [-3, 3.2, 1], [0, -1, 1], [3, 3.2, 1], [6, 0.5, 1], [4.6, 5], [0, 10, 1], [-4.6, 5]], pair: true, fill: 'amber' },
    { on: 'body', when: 'stand', shape: 'diamond', at: [46, 122], size: [8, 10], pair: true, fill: 'scale' },
    { on: 'leg', when: 'stand', shape: 'diamond', t: 0.5, turn: 90, size: [8, 10], fill: 'scale' }, // A small one on the side of each leg, and one with a crown behind.
    { on: 'leg', when: 'stand', shape: 'diamond', t: 0.5, turn: 180, size: [12, 16], fill: 'scale' },
    { on: 'leg', when: 'stand', points: [[-4.5, 0, 1], [-2.2, 2.4, 1], [0, -1, 1], [2.2, 2.4, 1], [4.5, 0, 1], [3.5, 4], [0, 8, 1], [-3.5, 4]], t: 0.5, turn: 180, fill: 'amber' },
    // The lime spots on his upper arms.
    ...[[0.3, 20, 9, 8], [0.2, 62, 10, 9], [0.4, 84, 9, 8], [0.2, 112, 9, 8], [0.38, 134, 10, 9], [0.22, 168, 8, 8]].map(([t, turn, w, h]) => ({ on: 'arm', shape: 'oval', t, turn, size: [w, h], fill: 'lime' })),
    // A pineapple ring on the back of each hand.
    { on: 'hand', when: 'stand', shape: 'ring', at: [57, 109], size: [9, 9], width: 4.5, fill: 'yellow' },
    { on: 'hand', when: 'sit', shape: 'ring', at: [23, 112], size: [9, 9], width: 4.5, fill: 'yellow' },
    // Four brown claws to a paw.
    ...[['sit', 11], ['stand', 13]].flatMap(([when, b]) => [[-8.4, b - 2.6], [-2.9, b], [2.9, b], [8.4, b - 2.6]].map(([x, y]) => ({ on: 'arm', when, t: 1, lift: -3, points: [[x - 2, y], [x + 2, y], [x + 1.6, y + 3.4], [x, y + 5.6, 1], [x - 1.6, y + 3.4]], fill: 'claw' }))), // Along the arm, so that on a raised hand they point away from the wrist.
    ...[[12.5, 178.5], [19, 180.5], [25, 180.5], [31.5, 178.5]].map((at) => ({ on: 'foot', when: 'stand', shape: 'drop', tilt: 180, at, size: [4.5, 6], fill: 'claw' })),
    ...[[41.4, 111.6], [49, 108], [57, 108], [64.6, 111.6]].map((at) => ({ on: 'foot', when: 'sit', shape: 'drop', at, size: [3.6, 5], fill: 'claw' })),
    { on: 'foot', when: 'sit', points: [[53, 120.6], [58.5, 123.2], [61.5, 127.4], [58, 130.6], [53, 129.8], [48, 130.6], [44.5, 127.4], [47.5, 123.2]], fill: 'yellow' }, // The sheet's yellow paw pads.
    ...[[42, 119], [49, 115.6], [57, 115.6], [64, 119]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [5.4, 6], fill: 'yellow' })),
  ],
  ears: {
    at: [50, -52], w: 78, face: 14, round: 0.6, crisp: 0.25, fill: 'lime', inner: 'fur', inset: 0.3,
    R: { tip: [84, -152], zones: [{ from: 0.66, fill: 'leaf' }], fluff: { fill: 'lime', to: 0.16 } },
    L: { at: [57, -58, 6], tip: [71, -135, 2], w: 82, face: 20, inner: null, fold: { at: 0.6, drop: 74, out: 14, forward: 16, spread: 1.08, tip: { from: 0.56, fill: 'leaf' } }, tufts: [{ t: 0.5, x: 1, to: [13, 10, 4], r: 8 }] },
  },
  // A mop of white fur on the crown, whose fringe falls over the top of the lime.
  hair: { fill: 'fur', proud: 4, flare: 0.5, hem: { tips: [[-94, -80, -80], [-66, -56], [-44, -42, -58], [-22, -36, -56], [2, -46, -62], [28, -58, -72], [58, -74, -78], [90, -80]], depth: 1, back: -82 } },
  fur: { hair: false, body: { len: 0.75 }, head: [{ y: -3, n: 3, len: 20, r: 16, from: 100, down: 0.35 }, { y: 24, n: 4, len: 23, r: 15, from: 92, down: 0.6 }] }, // The nape is shaggier than the house's, and white under the lime.
  tufts: [ // The side of the head is lime on his right and white on his left; the lower tufts are the peach cheeks'.
    { path: [[8, -74, 6], [13, -92, 4], [29, -110, 0]], r: [13, 9, 1.5] }, // The lock that stands up between the curl and his folded ear.
    { path: [[-66, -16, -10], [-86, -17, -16], [-104, -11, -22]], r: [17, 11, 1.5], fill: 'lime' },
    { path: [[66, -16, -10], [86, -17, -16], [104, -11, -22]], r: [17, 11, 1.5] },
    { path: [[60, 20, 14], [80, 17, -2], [97, 12, -16]], r: [11, 8, 1.5], pair: true, fill: 'peach' },
    { path: [[58, 29, 14], [80, 31, -4], [98, 34, -18]], r: [11, 8, 1.5], pair: true, fill: 'peach' },
    { path: [[50, 37, 14], [69, 43, -4], [84, 52, -20]], r: [11, 8, 1.5], pair: true, fill: 'peach' },
  ],
  horns: [
    // The red-tipped curl. It falls to his left, a hook from the front and from behind, as on the sheet.
    { path: [[-6, -78, 6], [-20, -102, 6], [-15, -127, 6], [6, -141, 5], [37, -133, 6]], r: [17, 13, 10.5, 8.5, 1.5], fill: 'fur', zones: [{ from: 0.5, fill: 'red', teeth: 3 }] },
  ],
  neck: { fill: 'fur', trim: { fill: 'lime', width: 8 }, flare: 3, spread: 0.12, r: [45, 20, 37], // A ruff from shoulder to shoulder, longest in front, tipped like a pineapple's leaves.
    steep: 0.3, hem: { tips: [[0, 100], [32, 91], [66, 83], [104, 78], [142, 76], [180, 76]], sym: true, depth: 11 } },
  body: { fill: 'fur', build: [1.04, 1, 1.04] },
  // Seated, a foreleg is drawn in under the chest and its shoulder with it, so the shoulder is far out: it ends up at 46, and raised arms start beside the ruff.
  sit: { shoulder: [126, 76, 8], elbow: [34, 94, 26], hand: [23, 116, 41], knee: [42, 117, 20], foot: { c: [53, 119, 40], r: [18, 14.5, 14] } },
  standing: { shoulder: [45, 76, 3], elbow: [53, 93, 7], hand: [57, 113, 13] },
  arms: { fill: 'fur', zones: [{ from: 0.54, to: 0.65, fill: 'peach', teeth: 3, grow: 1.5 }], hand: 'fur' },
  legs: { fill: 'gold', zones: [{ from: 0.64, to: 0.76, fill: 'peach', teeth: 3, grow: 1.5 }, { from: 0.76, fill: 'fur' }], foot: 'fur' },
  tail: { // Gold, then white, then three lime points.
    fill: 'gold', path: [[0, 0, 0], [36, 4, -14], [72, -12, -24], [99, -46, -24], [104, -112, -18]], r: [8, 22, 34, 28, 2],
    zones: [{ from: 0.6, to: 0.8, fill: 'fur', teeth: 4, grow: 1.6 }, { from: 0.74, fill: 'lime', teeth: 4, grow: 2.4 }],
    plume: false, // Its outline is smooth but for the flames, as on the sheet.
    tufts: [{ t: 0.72, to: [-20, -50, 4], r: 15, fill: 'lime' }, { t: 0.76, to: [36, -36, 0], r: 15, fill: 'lime' }, { t: 0.62, to: [36, -16, 0], r: 13, fill: 'fur' }],
  },
});
