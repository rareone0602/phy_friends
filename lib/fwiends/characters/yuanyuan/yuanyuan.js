/*
 * YuanYuan, a white cat with a mop of lavender hair and a thick curl on the crown. Head and hair from
 * examples/icon.png, the color standard; the body, the soles, the tail and the ankle cord from 2507.png, and the
 * yukata, which has no sleeves, from 2508.png.
 * The white is deepened a little so that it holds on paper.
 */
PhyFriends.define('yuanyuan', {
  palette: {
    fur: '#f5e7e1', hair: '#a3a4cb', iris: '#97423a', blush: '#ffb3a4',
    glow: '#dd8f88', pink: '#f9c9c1', navy: '#575a7e', pale: '#bfceef', red: '#b8514a',
  },
  eyes: { at: [33, 5], size: [15, 33], low: 'glow', split: 0.3 },
  blush: { at: [57, 28], size: [25, 14] },
  marks: [
    // The two dots where eyebrows would be, in the hair's color: the icon's are pale, and only its outlines show them.
    { shape: 'oval', at: [28, -27], size: [15, 14], fill: 'hair', pair: true },
    // The yukata is crossed left over right, so the edge of the top panel runs on from the collar down to the hem on
    // his right. Never the other way: right over left is how the dead are dressed.
    { on: 'coat', points: [[-7, 78, 1], [9, 78, 1], [-9, 134, 1], [-23, 134, 1]], fill: 'pale' },
    // Its print of pale dots, all the way round.
    ...[[-34, 124], [28, 121], [66, 126], [104, 119], [140, 126], [180, 119], [-140, 124], [-104, 119], [-66, 126], [38, 80], [82, 72], [98, 88], [138, 72], [-38, 80], [-82, 86], [-98, 70], [-138, 72], [180, 72]]
      .map(([turn, y]) => ({ on: 'coat', shape: 'oval', at: [0, y], turn, size: [8, 8], fill: 'pale' })),
    // The strands of the cord.
    ...[-150, -90, -30, 30, 90, 150].map((turn) => ({ on: 'legR', shape: 'pill', t: 0.73, turn, size: [4, 13], tilt: 42, lift: 3, fill: 'fur' })),
    // Pink pads under his feet.
    { on: 'foot', when: 'sit', shape: 'oval', at: [51, 122], size: [17, 12], fill: 'blush' },
    ...[[41, 109], [51, 105], [61, 109]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [7, 7.5], fill: 'blush' })),
  ],
  ears: {
    at: [51, -42], tip: [98, -120], w: 76, face: 20, round: 0.55, fill: 'hair', inner: 'pink', inset: 0.24,
    fluff: { fill: 'fur', inset: 0.42, to: 0.5 },
  },
  hair: {
    fill: 'hair', proud: 7, flare: 4,
    hem: { sym: true, tips: [[0, -21, -62], [36, -30, -44], [71, 21, 2], [104, 29]], depth: 15, back: 30 },
  },
  horns: [
    // The curl, which leans forward as it comes round.
    { path: [[8, -74, 0], [25, -96, 0], [22, -127, 4], [-6, -141, 12], [-28, -123, 18], [-17, -106, 16]], r: [8, 10, 14, 14, 9, 2], fill: 'hair' },
    // A jagged lock out at each side.
    { path: [[72, -28, 0], [90, -28, 0], [107, -14, 0]], r: [18, 13, 1.5], fill: 'hair', pair: true },
  ],
  tufts: [
    { path: [[80, 19, -4], [93, 20, -4], [108, 29, -4]], r: [13, 10, 1.5], pair: true },
    { path: [[66, 38, -4], [80, 43, -4], [90, 55, -4]], r: [12, 8, 1.5], pair: true },
  ],
  // The collar goes all the way round his neck, and the white chest shows within it.
  neck: { fill: 'fur', trim: { fill: 'pale', width: 11 }, hem: { line: [[0, 92, 1], [38, 72], [90, 64], [180, 62]], sym: true }, r: [40, 20, 34], spread: 0.12, flare: 0 },
  body: { fill: 'navyShade' },
  coat: { fill: 'navy', hem: 131, proud: 4, skirt: 0.85 },
  arms: { zones: [{ from: 0, to: 0.4, fill: 'navy', grow: 3.5 }], hand: 'fur' },
  // A red and white cord round his right ankle.
  legs: { R: { foot: 'fur', zones: [{ from: 0.6, to: 0.86, fill: 'red', grow: 3 }] } },
  sit: { hand: [14, 115, 41], ankle: [46, 116, 32], foot: { c: [51, 115, 40], r: [20, 18, 15] } },
  tail: { path: [[0, 0, 0], [38, 10, -18], [78, 4, -28], [104, -22, -26], [102, -54, -18]], r: [9, 11, 13, 14, 8] },
  extras: [
    { on: 'body', name: 'sash', wrap: 'body', top: 91, hem: 107, proud: 6, skirt: 0.85, fill: 'pale' },
    { on: 'body', name: 'bow', at: [19, 86, -46], r: [19, 13, 8], tilt: -20, fill: 'pale', pair: true },
    { on: 'body', name: 'bowTail', path: [[4, 96, -46], [14, 108, -48], [21, 118, -46]], r: [5, 7, 7], fill: 'pale', pair: true },
    { on: 'body', name: 'knot', at: [0, 90, -53], r: [8, 8, 5], fill: 'pale', step: 1 },
  ],
});
