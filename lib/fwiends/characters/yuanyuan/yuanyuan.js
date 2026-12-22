/*
 * YuanYuan, a white cat with a mop of lavender hair and a thick curl on the crown. Head and hair from
 * examples/icon.png, the color standard; the body, the soles, the tail and the ankle cord from 2507.png, and the
 * yukata, which has no sleeves, from 2508.png.
 * The white is deepened a little so that it holds on paper.
 */
PhyFriends.define('yuanyuan', {
  palette: {
    fur: '#f1eaee', hair: '#a3a4cb', iris: '#97423a', blush: '#ffb3a4',
    glow: '#dd8f88', pink: '#fbccc5', navy: '#575a7e', pale: '#bfceef', red: '#b8514a',
  },
  eyes: { at: [33, 5], size: [15, 33], low: 'glow', split: 0.3 },
  blush: { at: [56, 27], size: [24, 14] },
  marks: [
    // The two dots where eyebrows would be, in the hair's color: the icon's are pale, and only its outlines show them.
    { shape: 'oval', at: [28, -27], size: [15, 14], fill: 'hair', pair: true },
    // The yukata is crossed left over right, so the edge of the top panel runs on from the collar down to the hem on
    // his right. Never the other way: right over left is how the dead are dressed.
    { on: 'coat', points: [[-7, 78, 1], [9, 78, 1], [-9, 134, 1], [-23, 134, 1]], fill: 'pale' },
    // Its print of pale dots, all the way round.
    ...[[-34, 124], [28, 121], [66, 126], [104, 119], [140, 126], [180, 119], [-140, 124], [-104, 119], [-66, 126], [32, 84], [5, 117], [82, 72], [98, 88], [138, 72], [-32, 84], [-82, 86], [-98, 70], [-138, 72], [180, 72]]
      .map(([turn, y]) => ({ on: 'coat', shape: 'oval', at: [0, y], turn, size: [8, 8], fill: 'pale' })),
    // The hollow of each loop of the bow.
    { on: 'bow', shape: 'oval', at: [37, 84], turn: 180, size: [30, 13], fill: 'paleShade', pair: true },
    // The strands of the cord.
    ...[-158, -113, -68, -23, 22, 67, 112, 157].map((turn) => ({ on: 'legR', shape: 'pill', t: 0.745, turn, size: [4.5, 12], tilt: 38, lift: 3, fill: 'fur' })),
    // Pink pads under his feet.
    { on: 'foot', when: 'sit', shape: 'oval', at: [58, 122], size: [17, 12], fill: 'blush' },
    ...[[48, 110], [58, 106], [68, 110]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [7, 7.5], fill: 'blush' })),
  ],
  ears: {
    at: [52, -44], tip: [104, -122], w: 78, face: 20, round: 0.38, fill: 'hair', inner: 'pink', inset: 0.22,
    fluff: { fill: 'fur', inset: 0.4, to: 0.5 },
  },
  // The icon's fringe: a broad middle lock, a short one over each brow and a long one down past each eye, all cut to
  // points. A line with corners gives them straighter sides than `tips` would.
  hair: {
    fill: 'hair', proud: 8, skirt: 0.3,
    hem: { sym: true, line: [[0, -18, 1], [11, -36], [20, -65, 1], [30, -46], [37, -22, 1], [42, -48, 1], [47, -20], [52, 9, 1], [57, -14, 1],
      [66, 4], [77, 18, 1], [91, -4, 1], [107, 16], [119, 31, 1], [133, 9, 1], [144, 28], [154, 41, 1], [167, 21, 1], [180, 45, 1]] },
  },
  horns: [
    // The curl, which leans forward as it comes round.
    { path: [[2, -76, 0], [11, -98, 0], [9, -123, 3], [-9, -139, 9], [-29, -130, 14], [-35, -113, 16], [-25, -102, 16]], r: [9, 11, 14.5, 14, 10, 6, 0.8], fill: 'hair' },
    // Jagged locks out at each side.
    { path: [[72, -26, -4], [90, -22, -6], [108, -8, -8]], r: [16, 10, 1], fill: 'hair', pair: true },
    { path: [[72, -10, -10], [87, -4, -12], [102, 6, -14]], r: [14, 9, 1], fill: 'hair', pair: true },
  ],
  tufts: [
    { path: [[78, 18, -4], [92, 21, -4], [107, 29, -4]], r: [13, 9, 1], pair: true },
    { path: [[64, 37, -4], [77, 43, -4], [87, 55, -4]], r: [12, 7, 1], pair: true },
  ],
  // The collar goes all the way round his neck, and the white chest shows within it.
  neck: { fill: 'fur', trim: { fill: 'pale', width: 11 }, hem: { line: [[0, 92, 1], [38, 72], [90, 64], [180, 62]], sym: true }, r: [40, 20, 34], spread: 0.12, flare: 0 },
  body: { fill: 'navyShade' },
  coat: { fill: 'navy', hem: 131, proud: 4, skirt: 0.85 },
  arms: { fill: 'navy', r: [10, 10.5], zones: [{ from: 0.3, fill: 'fur' }, { from: 0, to: 0.36, fill: 'navy', grow: 3 }], hand: 'fur' },
  // The robe lies over his thighs. A red and white cord is tied round his right ankle.
  legs: {
    fill: 'navy', zones: [{ from: 0.22, fill: 'fur' }], foot: 'fur',
    R: { zones: [{ from: 0.22, fill: 'fur' }, { from: 0.64, to: 0.88, fill: 'red', grow: 3 }] },
  },
  sit: { elbow: [33, 95, 22], hand: [22, 121, 41], knee: [54, 92, 14], ankle: [56, 105, 34], foot: { c: [58, 116, 40], r: [20, 18, 15] } },
  tail: { path: [[0, 0, 0], [38, 10, -18], [78, 4, -28], [104, -22, -26], [102, -54, -18]], r: [9, 11, 13, 14, 8] },
  extras: [
    { on: 'body', name: 'sash', wrap: 'body', top: 91, hem: 107, proud: 6, skirt: 0.85, fill: 'pale' },
    { on: 'body', name: 'bow', at: [31, 85, -46], r: [27, 15, 8], tilt: -20, fill: 'pale', pair: true },
    { on: 'body', name: 'bowTail', path: [[4, 96, -46], [15, 110, -49], [22, 124, -47]], r: [5, 7, 7], fill: 'pale', pair: true },
    { on: 'body', name: 'knot', at: [0, 90, -53], r: [9, 9, 5], fill: 'pale', step: 1 },
  ],
});
