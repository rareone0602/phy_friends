/*
 * mosing, a black dragon. Colors are the paw prints of examples/33_20240310124429.png as they stand; only the white is a
 * step deeper, so that it holds on paper, and the blush is the pink of his mouth.
 * The owner's decision: the right eye is green and the left is amber.
 */
PhyFriends.define('mosing', {
  palette: { fur: '#383838', mop: '#383838', white: '#eaf2f5', green: '#00eb3a', amber: '#edb100', blush: '#ffaaa9', cyan: '#00e9ff' },
  eyes: { at: [33, 3], size: [15, 34], R: { fill: 'green' }, L: { fill: 'amber' } },
  blush: { at: [49, 29.5], size: [18, 10], tilt: 8 },
  mouth: { at: [0, 30], ink: 'fur', tongue: 'blush' },
  marks: [
    // The white muzzle, with a blunt point of charcoal between the eyes. Its upper edge runs just below the
    // tops of the eyes to a corner beyond each; its cheeks end in three points, well inside the coat. It stops
    // at the chin, or a thread of it would show across the back of the head.
    { half: [[0, 14], [7, 12], [14, 5], [21, -3], [31, -9], [43, -13], [57, -16, 1], [58, -7], [71, -5, 1], [67, 4], [79, 11, 1], [70, 18], [72, 26, 1], [59, 33], [44, 43.5], [24, 51.5], [0, 54]], fill: 'white' },
    // The brows are plump drops whose points run down towards the middle.
    { at: [38, -30], points: [[-13, 7, 1], [-9, -2], [-1, -7.5], [8, -6.5], [12, 0], [6, 5.5], [-3, 6]], pair: true, fill: 'cyan' },
    { shape: 'diamond', at: [0, -34], size: [13, 16], fill: 'white' },
    // The stripe of the belly, ragged at its edges, from the ruff down to a point; seated, it shows between the paws.
    { on: 'body', half: [[0, 60], [17, 70], [17, 92], [20, 96, 1], [15, 99], [15, 108], [17, 112, 1], [11, 115], [6, 122], [0, 128, 1]], fill: 'white' },
    // The scar on the back, with its two stitches.
    { on: 'body', at: [0, 85], points: [[-20, 13, 1], [-5, 5], [8, -4], [17, -16, 1], [11, 0], [-1, 10]], turn: 180, fill: 'cyan' },
    { on: 'body', shape: 'line', at: [-6, 91], points: [[-5, -6], [4, 4]], width: 2.4, turn: 180, fill: 'cyan' },
    { on: 'body', shape: 'line', at: [5, 84], points: [[-5, -6], [5, 4]], width: 2.4, turn: 180, fill: 'cyan' },
    // The stripes of the hips, two blades a side whose points run in towards the belly.
    { on: 'body', when: 'sit', points: [[76, 78, 1], [57, 76], [37, 87, 1], [57, 84]], pair: true, fill: 'cyan' },
    { on: 'body', when: 'sit', points: [[80, 91, 1], [61, 88.5], [40, 98, 1], [61, 95.5]], pair: true, fill: 'cyan' },
    { on: 'body', when: 'stand', points: [[60, 76, 1], [40, 72], [20, 82, 1], [40, 81]], pair: true, fill: 'cyan' },
    { on: 'body', when: 'stand', points: [[64, 92, 1], [43, 88], [22, 97, 1], [43, 97]], pair: true, fill: 'cyan' },
    // The ring of the thigh goes round its outer side, a crescent from the front and from behind, with two flames in
    // front.
    { on: 'body', shape: 'oval', at: [4, 115], turn: 90, size: [74, 28], pair: true, fill: 'cyan' },
    { on: 'body', shape: 'oval', at: [6, 113], turn: 90, size: [54, 14], pair: true, fill: 'fur' },
    { on: 'body', at: [-34, 109], turn: 90, points: [[10, -6, 1], [-2, -6], [-13, -9, 1], [-7, -1], [-11, 8, 1], [-3, 5], [3, 6]], pair: true, fill: 'cyan' },
    { on: 'leg', when: 'stand', shape: 'stripe', t: 0.5, turn: -48, size: [30, 11], tilt: -6, fill: 'cyan' },
    // Claws: a row for the seated foot and one for the standing foot.
    ...[[42, 125], [51, 127], [60, 124]].map((at) => ({ on: 'foot', when: 'sit', shape: 'diamond', at, size: [6.5, 10], fill: 'cyan' })),
    ...[[13, 179], [22, 181], [31, 179]].map((at) => ({ on: 'foot', when: 'stand', shape: 'diamond', at, size: [6, 9], fill: 'cyan' })),
    // Two arches, one in the other, under the root of the tail, and a flame along the top of its bend.
    { on: 'tail', shape: 'oval', t: 0.2, turn: 74, size: [50, 32], fill: 'cyan' },
    { on: 'tail', shape: 'oval', t: 0.2, turn: 78, size: [40, 22], fill: 'fur' },
    { on: 'tail', shape: 'oval', t: 0.2, turn: 80, size: [28, 12], fill: 'cyan' },
    { on: 'tail', t: 0.31, turn: -115, points: [[2, -30, 1], [-8, -8], [-15, 8, 1], [-7, 6], [-9, 26, 1], [0, 14], [6, 30, 1], [10, 4]], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.81, turn: -58, size: [13, 40], fill: 'cyan' },
  ],
  // The cheeks bristle from the ears down to the chin, the longest lock at the height of the mouth.
  tufts: [
    { path: [[64, -32, -12], [82, -32, -16], [98, -26, -20]], r: [15, 10, 1], pair: true },
    { path: [[64, -12, -14], [86, -8, -18], [106, 3, -24]], r: [18, 11, 1], pair: true },
    { path: [[62, 8, -18], [85, 15, -24], [108, 29, -32]], r: [18, 11, 1], pair: true },
    { path: [[50, 24, -18], [70, 35, -24], [89, 49, -30]], r: [16, 10, 1], pair: true },
  ],
  fur: { head: [{ y: -8, n: 3, len: 20, r: 16, from: 116, down: 0.45 }, { y: 18, n: 3, len: 22, r: 17, from: 108, down: 0.65 }] },
  // Tall and broad, with round tips. A cyan tip, and a band below it that shows at both edges in front and across the
  // back: the `inner` is charcoal and covers the rest of the band, and the `fluff` on it is the cyan of the ear.
  ears: {
    at: [54, -50], tip: [90, -146], w: 92, face: 16, round: 0.72, crisp: 0.3, fill: 'fur', inner: 'fur', inset: 0.2,
    fluff: { fill: 'cyan', to: 0.92, inset: 0.4, teeth: 0 }, zones: [{ from: 0.91, fill: 'cyan' }, { from: 0.52, to: 0.65, fill: 'cyan' }],
    tufts: [{ t: 0.1, x: -0.55, to: [14, -9], r: 11 }, { t: 0.04, x: 0.5, to: [12, -10], r: 10 }],
  },
  // The mop, in a color name of its own, so that no edge is drawn where it ends on the coat: on the sheet the two are one.
  hair: {
    fill: 'mop', proud: 2, flare: 1, coat: null,
    hem: { sym: true, tips: [[0, -80, -82], [28, -66, -67], [52, -36, -40], [78, -22, -26], [104, -10, -14], [128, 18, 4], [152, 27, 12]], back: 30, depth: 14 },
  },
  horns: [
    // The crown: locks tossed up and over to his right, one of them over the root of the right ear.
    { path: [[4, -72, 0], [0, -96, 2], [-12, -121, 0]], r: [21, 15, 1], fill: 'mop' },
    { path: [[-26, -70, 4], [-38, -89, 5], [-56, -107, 2]], r: [18, 12.5, 1], fill: 'mop' },
    { path: [[32, -68, 0], [36, -90, 0], [34, -111, -4]], r: [18, 12.5, 1], fill: 'mop' },
    { path: [[-36, -62, 24], [-60, -71, 18], [-88, -72, 10]], r: [15, 11, 1], fill: 'mop' },
    // Short ones cover the roots of the fluff in the ears.
    { path: [[48, -58, 24], [60, -66, 19], [76, -70, 12]], r: [13.5, 9.5, 1], pair: true, fill: 'mop' },
    // The back of the head, in shingles down to the nape.
    { path: [[0, -58, -46], [0, -70, -68], [-4, -70, -90]], r: [22, 14, 1], fill: 'mop' },
    { path: [[30, -34, -52], [38, -34, -74], [44, -24, -92]], r: [20, 13, 1], pair: true, fill: 'mop' },
    { path: [[28, -2, -54], [36, 8, -72], [42, 24, -86]], r: [20, 13, 1], pair: true, fill: 'mop' },
    // The two horns stand on the front of the mop, each a blade with a step on its outer side.
    { path: [[20, -74, 38], [22, -93, 37], [23, -114, 30], [19, -140, 20]], r: [6, 9.5, 7.5, 2], fill: 'cyan', pair: true },
    { path: [[24, -84, 38], [31, -96, 36], [34, -110, 32]], r: [8, 5.5, 1], fill: 'cyan', pair: true },
  ],
  extras: [
    // The white fluff of each ear, three locks fanned out over the cyan from under the edge of the mop. `at` says only
    // which way they face: as the ear does, so that none lies over the back of it.
    ...[[[58, -68, 8], [69, -87, 2], [78, -107, -4], 8.5], [[61, -65, 8], [75, -78, 2], [89, -94, -3], 8.5], [[62, -60, 8], [77, -68, 3], [92, -78, -2], 7.5]]
      .map(([a, b, c, r]) => ({ on: 'head', at: [0, -55, 50], path: [a, b, c], r: [4, r, 1], pair: true, step: -3, fill: 'white' })),
  ],
  // The ruff stands out in long points over the shoulders, longest in front.
  neck: {
    fill: 'white', r: [48, 22, 34], flare: 3,
    hem: { line: [[0, 101, 1], [12, 87], [22, 96, 1], [32, 82], [43, 88, 1], [56, 74], [70, 80, 1], [88, 68], [107, 76, 1], [124, 66], [140, 74, 1], [160, 66], [180, 74, 1]], sym: true },
    coat: [{ y: 53, n: 3, len: 15, r: 11, from: 74, down: 0.4, back: 0 }, { y: 65, n: 3, len: 14, r: 10, from: 74, down: 0.6, back: 0 }],
  },
  body: { fill: 'fur' },
  arms: { hand: 'fur', zones: [{ from: 0.68, to: 0.77, fill: 'cyan' }] }, // A ring round the forearm.
  // Standing, he holds his hands a little out, clear of the marks of his thighs.
  standing: { elbow: [51, 84, 2], hand: [61, 102, 13] },
  // His paws and feet are one color, so the feet sit further out, clear of the paws.
  sit: { hand: [15, 117, 42], knee: [42, 110, 22], ankle: [48, 114, 36], foot: { c: [51, 116, 42], r: [18, 16, 14] } },
  // As on the sheet, it swings out on his left, turns behind him and rises on his right, where it bends in to a cyan
  // tip with two flames on its outer edge.
  tail: {
    kind: 'dragon', path: [[0, 0, 0], [50, 4, -10], [82, -6, -30], [30, 4, -62], [-58, 6, -54], [-92, 0, -40], [-109, -20, -32], [-114, -48, -26], [-90, -84, -22]], r: [14, 22, 26, 21, 19, 19, 18, 15, 1],
    zones: [{ from: 0.84, fill: 'cyan', teeth: 3 }], plume: false,
    tufts: [{ t: 0.8, to: [-14, -20, 0], r: 10, fill: 'cyan' }, { t: 0.89, to: [-13, -20, 0], r: 9, fill: 'cyan' }],
  },
});
