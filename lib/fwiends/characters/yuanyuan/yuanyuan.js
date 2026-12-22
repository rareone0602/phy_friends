/*
 * YuanYuan, a white cat with a mop of lavender hair and a thick curl on the crown. Head and hair from
 * examples/icon.png, the color standard; the body, the soles, the tail and the ankle cord from 2507.png, and the
 * yukata, which has no sleeves, from 2508.png.
 * The white is the icon's, deepened and cooled a little so that it still reads as white on cream paper, and the lavender
 * is the icon's with a little of the chroma that the hair has in 2507.png.
 */
PhyFriends.define('yuanyuan', {
  palette: {
    fur: '#f3edef', hair: '#a3a4cb', iris: '#97423a', blush: '#ffb6a7',
    glow: '#ebada8', pink: '#fcd6d0', flush: '#f8998b', navy: '#575a7e', pale: '#bfceef', red: '#b8514a',
  },
  // The icon's own measure: 172 wide with the hair and 146 high, on a broad, low jaw.
  head: { c: [0, -24, 0], r: [80, 70, 70], cheeks: 0.05, cheekY: 0.5, flat: 0.25, lower: { out: 1.1, w: 0.94, h: 0.3, y: 0.62, k: 0.12, tuck: 0.1, chin: 2.3 } },
  eyes: { at: [33.5, 4], size: [14, 33], low: 'glow', split: 0.3 }, // The icon's pink glow below.
  blush: { at: [53.5, 23.5], size: [21.5, 13.5] },
  marks: [
    // The two dots where eyebrows would be, in the color of the hair, as 2604.png and 2604(2).png fill them.
    { shape: 'oval', at: [28.5, -33], size: [15, 14], fill: 'hair', pair: true },
    // The three strokes across each blush. They all lean to the viewer's right, as a hand draws them, so they are no pair.
    ...[[49.4, 24, 6], [53.5, 23.5, 8.5], [57.6, 23, 6]].flatMap(([x, y, long]) => [['cheekL', x], ['cheekR', -x]].map(([on, at]) => ({ on, shape: 'pill', at: [at, y], size: [2, long], tilt: 18, fill: 'flush' }))),
    // Locks that lie over one another down the back of his head, as in 2507.png: the shade under the point of each. The
    // first two lie under a lock of `horns` that stands off the hair.
    { on: 'hair', turn: 180, points: [[-42, -26, 1], [-46, -8], [-41, 7, 1], [-30, 1], [-10, -16, 1]], fill: 'hairShade' },
    { on: 'hair', turn: 180, points: [[36, -4, 1], [37, 14], [32, 27, 1], [22, 19], [11, 7, 1]], fill: 'hairShade' },
    ...[[5, -46, 1], [33, -60, -1], [-12, 14, 1]].map(([x, y, k]) => (
      { on: 'hair', turn: 180, points: [[x + 15 * k, y - 18, 1], [x + 8 * k, y - 2], [x - 6 * k, y + 13, 1], [x - 9 * k, y + 2], [x - 13 * k, y - 10, 1], [x - 5 * k, y + 2], [x + 5 * k, y - 5]], fill: 'hairShade' })),
    // The yukata is crossed left over right, so the edge of the top panel runs on from the collar down to the hem on
    // his right, and the collar of the other panel passes under it, in shade. Never the other way: right over left is
    // how the dead are dressed. The white chest shows in the V, and the collar goes on round the back of his neck.
    { on: 'coat', points: [[-60, 26, 1], [0, 26], [60, 26, 1], [24, 50], [2, 74, 1], [-24, 52], [-60, 40, 1]], fill: 'furShade' },
    { on: 'coat', points: [[-60, 33, 1], [-22, 45], [8, 74, 1], [2, 84, 1], [-14, 76], [-32, 61], [-60, 56, 1]], fill: 'paleShade' },
    { on: 'coat', points: [[60, 33, 1], [22, 45], [5, 62], [-3, 74], [-13, 98], [-23, 130, 1], [-9, 130, 1], [1, 102], [10, 81], [19, 70], [33, 61], [60, 56, 1]], fill: 'pale' },
    { on: 'coat', turn: 180, points: [[-60, 33, 1], [-20, 33], [20, 33], [60, 33, 1], [60, 57, 1], [20, 57], [-20, 57], [-60, 57, 1]], fill: 'pale' },
    // Its print of pale dots, all the way round.
    ...[[-30, 107], [-46, 122], [4, 118], [18, 104], [32, 118], [64, 106], [70, 124], [104, 112], [140, 126], [164, 106], [-164, 124], [-138, 108], [-104, 122], [-72, 110], [41, 67], [-43, 68], [84, 66], [128, 67], [-84, 66], [-128, 67]]
      .map(([turn, y]) => ({ on: 'coat', shape: 'oval', at: [0, y], turn, size: [8, 8], fill: 'pale' })),
    // The hollow of each loop of the bow.
    { on: 'bowR', shape: 'oval', at: [-54, 71], turn: 180, size: [28, 9], fill: 'paleShade' },
    { on: 'bowL', shape: 'oval', at: [15, 76], turn: 180, size: [26, 10], fill: 'paleShade' },
    // The white strand of the cord, which is as wide sitting as standing.
    ...[-157, -112, -67, -22, 23, 68, 113, 158].flatMap((turn) => [['sit', 3.2], ['stand', 4]].map(([when, y]) => (
      { on: 'legR', when, t: 0.715, turn, points: [[0, -y, 1], [5, -y, 1], [1, y, 1], [-4, y, 1]], lift: 3, fill: 'fur' }))),
    // Pink pads under his feet.
    { on: 'foot', when: 'sit', shape: 'oval', at: [48, 122], size: [17, 12], fill: 'blush' },
    ...[[37.5, 112], [48, 108], [58.5, 112]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [7, 7.5], fill: 'blush' })),
  ],
  // Broad at the root and as far apart as the icon's, whose tips stand out past the head.
  ears: {
    at: [58, -64], tip: [104, -128], w: 100, face: 34, round: 0.5, crisp: 0.6, fill: 'hair', inner: 'pink', inset: 0.23,
    fluff: { fill: 'fur', inset: 0.42, to: 0.42 },
  },
  // The icon's fringe: a broad middle lock, a short one over each brow and a long one down past each eye, all cut to
  // points, then ragged from the cheeks to the nape. A line with corners gives them straighter sides than `tips` would.
  hair: {
    fill: 'hair', proud: 7, skirt: 0.12,
    hem: { sym: true, line: [[0, -27, 1], [8.5, -37], [16.5, -53], [28, -76, 1], [28.5, -52], [29, -29, 1], [36, -38], [43, -52, 1], [46, -20], [51, 5, 1], [59, -6, 1],
      [68, 9, 1], [76, -2, 1], [85, 14, 1], [97, 3, 1], [110, 25, 1], [122, 15, 1], [136, 38, 1], [148, 28, 1], [160, 43, 1], [170, 33, 1], [180, 44, 1]] },
  },
  fur: { head: false, hair: false }, // The tufts at his cheeks are the only fur the icon draws on his head, and the mop has locks of its own below.
  mouth: { at: [0, 23], ink: 'iris', tongue: 'glow' },
  horns: [
    // The curl: narrow where it grows, thick over the top, and back in to a point, open low on his right. It leans back.
    // Three tubes that overlap, for one alone is too coarse to look round.
    { path: [[0, -90, -5], [4, -106, -4], [6.5, -122, -4], [4, -137, -5], [-5, -147.5, -9]], r: [7, 8.5, 11, 13, 14.3], fill: 'hair' },
    { path: [[4, -137, -5], [-5, -147.5, -9], [-17, -151, -14], [-28, -146.5, -18]], r: [13, 14.3, 14, 11.5], fill: 'hair' },
    { path: [[-17, -151, -14], [-28, -146.5, -18], [-34.5, -136, -18], [-34, -126, -14], [-29, -118, -8]], r: [14, 11.5, 8, 4.5, 0.8], fill: 'hair' },
    // A jagged lock out at each side.
    { path: [[74, -26, -10], [86, -19, -10], [98, -8, -13]], r: [12, 9, 1], fill: 'hair', pair: true },
    { path: [[62, -8, -28], [82, 2, -36], [98, 13, -44]], r: [15, 10, 1], fill: 'hair', pair: true },
    // More of them round the back, as in 2507.png and 2601(2).png.
    { path: [[50, -34, -48], [62, -28, -64], [70, -16, -80]], r: [14, 10, 1], fill: 'hair', pair: true },
    { path: [[26, -26, -58], [32, -18, -75], [37, -5, -91]], r: [15, 11, 1], fill: 'hair' },
    { path: [[-20, -4, -62], [-25, 5, -78], [-29, 18, -93]], r: [15, 11, 1], fill: 'hair' },
    { path: [[48, 2, -48], [56, 9, -64], [61, 21, -77]], r: [14, 10, 1], fill: 'hair', pair: true },
  ],
  tufts: [
    { path: [[62, 12, -2], [84, 15, -5], [103, 23, -10]], r: [15, 10, 1], pair: true },
    { path: [[48, 28, 0], [63, 35, -3], [75, 45, -8]], r: [13, 8, 1], pair: true },
  ],
  body: { fill: 'navyShade' },
  coat: { fill: 'navy', hem: 131, proud: 4, skirt: 0.85 },
  arms: { fill: 'navy', r: [10, 10.5], zones: [{ from: 0.16, fill: 'fur' }] },
  // The robe lies over his thighs. A red and white cord is tied round his right ankle.
  legs: {
    fill: 'navyShade', zones: [{ from: 0.42, fill: 'fur' }], foot: 'fur', r: [15, 13.5],
    R: { zones: [{ from: 0.42, fill: 'fur' }, { from: 0.66, to: 0.82, fill: 'red', grow: 3 }] },
  },
  // The forelegs are short, so that the sash shows whole above them.
  sit: { shoulder: [22, 99, 20], elbow: [20, 108, 34], hand: [17, 119, 42], knee: [46, 90, 29], ankle: [47, 110, 31], foot: { c: [48, 118, 38], r: [19, 15.5, 15] } },
  standing: { elbow: [43, 87, 18], hand: [45, 107, 30] },
  // White to its tip, as in 2507.png and 2601(2).png, with a few points of fur along it; the end turns up as in seal.png.
  // It comes forward beside him, clear of his cheek in a turn. 2604.png and 2604(2).png give it a blue striped end.
  tail: { path: [[0, 0, 0], [42, 6, -12], [84, 1, -8], [107, -22, 4], [108, -50, 14], [122, -66, 20]], r: [8.5, 12, 14.5, 15, 13.5, 10.5], plume: { from: 0.36, to: 0.78, rings: 3, n: 5, len: 1.15, r: 1 } },
  extras: [
    // What the strokes of the blush are drawn on: a ball that touches the cheek there and leans further out than it, so
    // that the far strokes go with the far blush.
    { on: 'head', name: 'cheek', at: [-10.7, 7.5, 11.0], r: [80, 80, 80], key: 105.5, pair: true },
    // Its key puts it over his knees and under his arms, which hang a little forward for it when he stands.
    { on: 'body', name: 'sash', key: 14, wrap: 'body', top: 75, hem: 90, proud: 6, skirt: 0.85, fill: 'pale' },
    // The bow sits a little to his right, so that a loop of it shows beside him from the front.
    { on: 'body', name: 'bowR', at: [-52, 72, -40], r: [29, 12, 8], tilt: 24, fill: 'pale' },
    { on: 'body', name: 'bowL', at: [12, 76, -46], r: [26, 13, 8], tilt: -20, fill: 'pale' },
    { on: 'body', name: 'bowTailR', path: [[-22, 86, -46], [-53, 91, -47], [-82, 100, -40]], r: [5, 8, 8], fill: 'pale' },
    { on: 'body', name: 'bowTailL', path: [[-14, 86, -46], [-6, 102, -49], [-2, 116, -47]], r: [5, 7, 7], fill: 'pale' },
    { on: 'body', name: 'knot', at: [-18, 82, -51], r: [9, 9, 5], fill: 'pale', step: 1 },
  ],
});
