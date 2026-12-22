/*
 * mosing, a black dragon. Colors are the paw prints of examples/33_20240310124429.png as they stand; only the white is a
 * step deeper, so that it holds on paper, and the blush is the pink of his mouth.
 * The owner's decision: the right eye is green and the left is amber.
 */
PhyFriends.define('mosing', {
  palette: { fur: '#383838', white: '#eaf2f5', green: '#00eb3a', amber: '#edb100', blush: '#ffaaa9', cyan: '#00e9ff' },
  // A broad, low face on a round jaw, with a short blunt snout: the sheet has it hardly longer than a cat's.
  head: { c: [0, -18, 0], r: [86, 70, 74], cheeks: 0.06, cheekY: 0.3, jaw: 0.1, taper: 0.04, flat: 0.35, muzzle: { out: 0.3, w: 0.42, h: 0.33, y: 0.5, blunt: 0.7 } },
  // Keen eyes, cut off by the charcoal that comes down over them to the middle; the white of the muzzle beside them does for theirs.
  // The darker middle of each is on the sheet.
  eyes: {
    at: [34, 2], size: [26, 30], shape: 'keen', tilt: 6, lid: 0.06,
    R: { fill: 'green', shine: { fill: 'greenShade', at: [0, 0], size: [0.4, 0.46] } }, L: { fill: 'amber', shine: { fill: 'amberShade', at: [0, 0], size: [0.4, 0.46] } },
  },
  blush: { at: [51, 28], size: [17, 10], tilt: 8 },
  // The smirk of the sheet, up on his left.
  mouth: { at: [0, 34], ink: 'fur', rest: [[-11, -3], [-6, 3], [0, -0.5, 1], [6.5, 4], [14, -5]], tongue: 'blush' },
  fur: { head: { len: 1.15, r: 1.15, from: 70 } },
  marks: [
    // The white muzzle, with a blunt point of charcoal between the eyes. Its upper edge runs along the lids, so that they
    // hang from the charcoal, to a corner beyond each eye; its cheeks end in three points, well inside the coat. It stops
    // at the chin, or a thread of it would show across the back of the head.
    { half: [[0, 21], [8, 18], [16, 8], [24, -1], [34, -8], [45, -13], [56, -16, 1], [57, -7], [69, -6, 1], [66, 3], [77, 10, 1], [69, 18], [70, 25, 1], [58, 32.5], [44, 43.5], [24, 51.5], [0, 54]], fill: 'white' },
    // The brows are drops whose points run down towards the middle.
    { at: [38, -29], points: [[-11, 6, 1], [-6, -3], [2, -7], [9, -5], [10, 0], [4, 5]], pair: true, fill: 'cyan' },
    { shape: 'diamond', at: [0, -34], size: [13, 16], fill: 'white' },
    // The stripe of the belly, ragged at its edges, from the ruff down to a point; seated, it shows between the paws.
    { on: 'body', half: [[0, 60], [17, 70], [17, 92], [20, 96, 1], [15, 99], [15, 110], [17, 114, 1], [11, 117], [6, 126], [0, 134, 1]], fill: 'white' },
    // The scar on the back, with its two stitches.
    { on: 'body', at: [0, 85], points: [[-20, 13, 1], [-5, 5], [8, -4], [17, -16, 1], [11, 0], [-1, 10]], turn: 180, fill: 'cyan' },
    { on: 'body', shape: 'line', at: [-6, 91], points: [[-5, -6], [4, 4]], width: 2.4, turn: 180, fill: 'cyan' },
    { on: 'body', shape: 'line', at: [5, 84], points: [[-5, -6], [5, 4]], width: 2.4, turn: 180, fill: 'cyan' },
    // The stripes of the hips, two blades round each side.
    { on: 'body', points: [[24, 79, 1], [38, 70], [54, 65], [65, 66, 1], [55, 72], [42, 78]], pair: true, fill: 'cyan' },
    { on: 'body', points: [[24, 92, 1], [40, 83], [57, 78], [67, 79, 1], [57, 85], [43, 91]], pair: true, fill: 'cyan' },
    // The ring of the thigh goes round its outer side, a crescent from the front and from behind, with two flames in
    // front. It is one ring for both poses, as the coat takes its colors from the marks only once.
    { on: 'body', shape: 'oval', at: [4, 115], turn: 90, size: [74, 28], pair: true, fill: 'cyan' },
    { on: 'body', shape: 'oval', at: [6, 113], turn: 90, size: [54, 14], pair: true, fill: 'fur' },
    { on: 'body', at: [-34, 109], turn: 90, points: [[10, -6, 1], [-2, -6], [-13, -9, 1], [-7, -1], [-11, 8, 1], [-3, 5], [3, 6]], pair: true, fill: 'cyan' },
    { on: 'leg', when: 'stand', shape: 'stripe', t: 0.5, turn: -48, size: [30, 11], tilt: -6, fill: 'cyan' },
    // A loop on the outer side of each shoulder, and a slanted ring round the forearm, in two halves.
    { on: 'arm', shape: 'oval', t: 0.2, turn: 62, size: [24, 16], fill: 'cyan' },
    { on: 'arm', shape: 'oval', t: 0.2, turn: 66, size: [13, 7], fill: 'fur' },
    { on: 'arm', t: 0.6, points: [[-22, -9], [-10, -7], [0, -2.5], [10, 2], [22, 5], [22, 9], [10, 7], [0, 2.5], [-10, -2], [-22, -5]], fill: 'cyan' },
    { on: 'arm', t: 0.6, turn: 180, points: [[-22, 5], [-10, 2], [0, -2.5], [10, -7], [22, -9], [22, -5], [10, -2], [0, 2.5], [-10, 7], [-22, 9]], fill: 'cyan' },
    // The round pad of each hand.
    { on: 'hand', when: 'stand', shape: 'oval', at: [56, 107], size: [11, 8], fill: 'cyan' },
    // Claws: a row for the seated foot and one for the standing foot.
    ...[[42, 125], [51, 127], [60, 124]].map((at) => ({ on: 'foot', when: 'sit', shape: 'diamond', at, size: [6.5, 10], fill: 'cyan' })),
    ...[[13, 179], [22, 181], [31, 179]].map((at) => ({ on: 'foot', when: 'stand', shape: 'diamond', at, size: [6, 9], fill: 'cyan' })),
    // Two arches, one in the other, under the root of the tail, and a flame along the top of its bend.
    { on: 'tail', shape: 'oval', t: 0.2, turn: -52, size: [34, 28], fill: 'cyan' },
    { on: 'tail', shape: 'oval', t: 0.2, turn: -56, size: [25, 19], fill: 'fur' },
    { on: 'tail', shape: 'oval', t: 0.2, turn: -58, size: [16, 11], fill: 'cyan' },
    { on: 'tail', t: 0.36, turn: -115, points: [[2, -30, 1], [-8, -8], [-15, 8, 1], [-7, 6], [-9, 26, 1], [0, 14], [6, 30, 1], [10, 4]], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.85, turn: -72, size: [11, 40], fill: 'cyan' },
  ],
  // The lowest tuft of the cheek, behind the white.
  tufts: [{ path: [[58, 32, 6], [84, 37, -2], [100, 50, -6]], r: [17, 11, 1], pair: true }],
  // Broad and splayed, with round tips. A cyan tip, and a band below it that shows at both edges in front and across the
  // back: the `inner` is charcoal and covers the rest of the band, and the `fluff` on it is the cyan of the ear.
  ears: {
    at: [56, -46], tip: [112, -126], w: 94, face: 16, round: 0.7, crisp: 0.2, fill: 'fur', inner: 'fur', inset: 0.24,
    fluff: { fill: 'cyan', to: 1, inset: 0.44, teeth: 0 }, zones: [{ from: 0.9, fill: 'cyan' }, { from: 0.5, to: 0.64, fill: 'cyan' }],
    tufts: [{ t: 0.08, x: 0.45, to: [20, 8], r: 13 }],
  },
  // The mop: a short fringe, high at the temples so that the coat alone makes the outline there, and long at the nape.
  hair: {
    fill: 'fur', proud: 6, flare: 0, coat: null,
    hem: { tips: [[-86, -38, -46], [-56, -32, -44], [-28, -44, -55], [-4, -51, -60], [22, -45, -44], [52, -32, -46], [86, -38]], back: 30, depth: 16 },
  },
  horns: [
    // Short spikes along the crown and down the back of the head, and a lock swept over the right ear.
    { path: [[-30, -62, 8], [-38, -82, 8], [-42, -100, 6]], r: [16, 10, 1] },
    { path: [[-4, -66, 8], [-6, -86, 8], [-10, -103, 6]], r: [17, 11, 1] },
    { path: [[36, -60, 4], [44, -78, 4], [50, -95, 2]], r: [15, 9, 1] },
    { path: [[-34, -66, 30], [-52, -78, 26], [-70, -84, 18]], r: [14, 9, 1] },
    { path: [[0, -58, -46], [2, -72, -68], [0, -72, -92]], r: [20, 13, 1] },
    { path: [[22, -24, -60], [28, -22, -82], [34, -10, -100]], r: [22, 14, 1], pair: true },
    { path: [[16, 14, -58], [20, 24, -78], [22, 40, -92]], r: [20, 13, 1], pair: true },
    // Two short locks of the mop lie over the roots of the fluff in each ear.
    { path: [[54, -76, 18], [67, -81, 15], [79, -84, 12]], r: [8, 6, 1], pair: true },
    { path: [[56, -65, 22], [69, -68, 19], [80, -67, 14]], r: [8, 6, 1], pair: true },
    // The two horns stand on the front of the mop, short and broad, each with a step on its outer side.
    { path: [[20, -71, 46], [23, -91, 42], [26, -109, 35], [26, -128, 27]], r: [8, 12, 9, 4.5], fill: 'cyan', pair: true },
    { path: [[24, -84, 44], [32, -96, 40], [36, -110, 35]], r: [10, 7, 1], fill: 'cyan', pair: true },
  ],
  extras: [
    // The white fluff at the root of each ear, over the edge of the mop and under the horns.
    { on: 'head', path: [[65, -74, 18], [74, -86, 10], [82, -98, 2]], r: [4, 7.5, 1], pair: true, step: -3, fill: 'white' },
    { on: 'head', path: [[66, -69, 18], [80, -77, 10], [94, -84, 3]], r: [4, 7.5, 1], pair: true, step: -3, fill: 'white' },
    { on: 'head', path: [[67, -64, 18], [79, -66, 12], [92, -65, 5]], r: [4, 7, 1], pair: true, step: -3, fill: 'white' },
  ],
  // The ruff stands out in long points over the shoulders. No lock grows on its front, whose far side would show over the back.
  neck: {
    fill: 'white', hem: { n: 11, front: 100, back: 67, depth: 14 }, r: [51, 22, 35], flare: 3,
    coat: [{ y: 54, n: 3, len: 14, r: 11, from: 72, down: 0.4, back: 0 }, { y: 66, n: 3, len: 13, r: 10, from: 72, down: 0.6, back: 0 }],
  },
  body: { fill: 'fur' },
  arms: { hand: 'fur' },
  // Standing, he holds his hands a little out, clear of the marks of his thighs.
  standing: { elbow: [49, 85, 4], hand: [56, 104, 12] },
  // His paws and feet are one color, so the feet sit further out, clear of the paws.
  sit: { hand: [15, 117, 42], knee: [42, 110, 22], ankle: [48, 114, 36], foot: { c: [51, 116, 42], r: [18, 16, 14] } },
  // As on the sheet, it swings out on his left, turns behind him and rises on his right to a dark tip, with cyan flames
  // on its bend and along the outer edge of the tip.
  tail: {
    kind: 'dragon', path: [[0, 0, 0], [50, 8, -8], [82, -3, -30], [40, 3, -62], [-36, 10, -56], [-90, 3, -36], [-114, -34, -26], [-92, -64, -24]], r: [14, 17, 20, 17, 14, 16, 12, 2],
    tufts: [
      { t: 0.78, to: [-34, -8, 0], r: 12, fill: 'cyan' }, { t: 0.86, to: [-24, -26, 0], r: 11, fill: 'cyan' }, { t: 0.93, to: [2, -24, 0], r: 9, fill: 'cyan' },
    ],
  },
});
