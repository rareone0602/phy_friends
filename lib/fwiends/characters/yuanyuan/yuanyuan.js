/*
 * YuanYuan, a white cat with a mop of lavender hair and a thick curl on the crown. Head and hair from
 * examples/icon.png, the color standard; the body, the soles, the tail and the ankle cord from 2507.png, and the
 * yukata, which has no sleeves, from 2508.png.
 * The white is the icon's warm one, deepened a little so that it holds on paper.
 */
PhyFriends.define('yuanyuan', {
  palette: {
    fur: '#f5e5e0', hair: '#a6a4c2', iris: '#97423a', blush: '#ffb6a7',
    glow: '#ebada8', pink: '#fcd6d0', rose: '#dd8b82', flush: '#f69082', navy: '#575a7e', pale: '#bfceef', red: '#b8514a',
  },
  // A higher crown than the house's, as the icon's is, so that the ears rise from it and do not stand on a low dome. The
  // cheeks are fullest beside the nose and the chin is broad and shallow; the snout is a cat's, short, under a small nose.
  head: { c: [0, -18, 0], r: [86, 70, 74], cheeks: 0.06, cheekY: 0.36, flat: 0.45, muzzle: { out: 0.18, w: 0.34, h: 0.26, y: 0.48, blunt: 0.3 } },
  // Big and round, with the icon's pink glow below and its one catchlight, on the same side of both. The catchlight is the
  // color of his face and sits high, so that it is lost in the lid of a sad eye and does not bite into it.
  eyes: { at: [36, 3], size: [26, 31], shape: 'round', low: 'glow', split: 0.2, shine: { fill: 'fur', at: [0.17, -0.27], size: [0.28, 0.22] } },
  blush: { at: [60, 23], size: [23, 15] },
  nose: { at: [0, 10], shape: 'triangle', size: [14, 9], fill: 'rose' },
  marks: [
    // The two dots where eyebrows would be are as white as his face, each in a rose ring, as the icon draws them.
    { shape: 'ring', at: [29, -28], size: [17, 16], width: 2.2, fill: 'rose', pair: true },
    // The three strokes across each blush. They all lean to the viewer's right, as a hand draws them, so they are no pair.
    ...[[55, 22.5, 7], [60, 23, 9.5], [65, 22.5, 6.5]].flatMap(([x, y, long]) => [x, -x].map((at) => ({ on: 'cheeks', shape: 'pill', at: [at, y], size: [2.8, long], tilt: 18, fill: 'flush' }))),
    // The tip of his tongue, out under the smile as in the icon. The mouth of a feeling lies over it.
    { points: [[-6.5, 25, 1], [0, 23], [6.5, 25, 1], [5.6, 31], [0, 34], [-5.6, 31]], fill: 'glow' },
    // Locks that lie over one another down the back of his head, as in 2507.png.
    ...[[-34, -28, 1], [34, -28, -1], [-4, -4, 1], [-62, 2, 1], [62, 2, -1]].map(([x, y, k]) => ({ on: 'hair', turn: 180, points: [[x - 16 * k, y - 16, 1], [x - 9 * k, y + 6], [x + 6 * k, y + 22, 1], [x - 4 * k, y + 4]], fill: 'hairShade' })),
    // The yukata is crossed left over right, so the edge of the top panel runs on from the collar down to the hem on
    // his right, and the collar of the other panel passes under it, in shade. Never the other way: right over left is
    // how the dead are dressed.
    { on: 'neck', points: [[-3, 80, 1], [-10, 73, 1], [-60, 42, 1], [-60, 64, 1], [-24, 73, 1], [-6, 88, 1]], fill: 'paleShade' },
    { on: 'coat', points: [[-6, 76, 1], [10, 76, 1], [-10, 134, 1], [-25, 134, 1]], fill: 'pale' },
    // Its print of pale dots, all the way round.
    ...[[-30, 107], [-46, 122], [4, 120], [18, 104], [32, 118], [58, 123], [104, 119], [140, 126], [180, 119], [-140, 124], [-104, 119], [-72, 126], [54, 68], [-54, 68], [92, 68], [138, 70], [-92, 68], [-138, 70], [180, 66]]
      .map(([turn, y]) => ({ on: 'coat', shape: 'oval', at: [0, y], turn, size: [8, 8], fill: 'pale' })),
    // The hollow of each loop of the bow.
    { on: 'bowR', shape: 'oval', at: [-48, 80], turn: 180, size: [26, 11], fill: 'paleShade' },
    { on: 'bowL', shape: 'oval', at: [14, 80], turn: 180, size: [26, 11], fill: 'paleShade' },
    // The strands of the cord.
    ...[-157, -112, -67, -22, 23, 68, 113, 158].map((turn) => ({ on: 'legR', shape: 'pill', t: 0.71, turn, size: [4, 17], tilt: 28, lift: 2.5, fill: 'fur' })),
    // Pink pads under his feet.
    { on: 'foot', when: 'sit', shape: 'oval', at: [48, 122], size: [17, 12], fill: 'blush' },
    ...[[37.5, 112], [48, 108], [58.5, 112]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [7, 7.5], fill: 'blush' })),
  ],
  ears: {
    at: [60, -56], tip: [108, -126], w: 92, face: 46, round: 0.46, fill: 'hair', inner: 'pink', inset: 0.18,
    fluff: { fill: 'fur', inset: 0.4, to: 0.5 },
  },
  // The icon's fringe: a broad middle lock, a short one over each brow and a long one down past each eye, all cut to
  // points. A line with corners gives them straighter sides than `tips` would.
  hair: {
    fill: 'hair', proud: 8, skirt: 0.12,
    hem: { sym: true, line: [[0, -19, 1], [9, -29], [16, -44], [24, -71, 1], [26, -46], [28, -22, 1], [36, -32], [44, -54, 1], [44, -24], [45, 5, 1], [52, -2], [58, -12, 1],
      [66, 4], [77, 16, 1], [91, 0, 1], [104, 10], [115, 23, 1], [127, 19, 1], [138, 36], [150, 47, 1], [165, 39, 1], [180, 48, 1]] },
  },
  fur: { head: { len: 0.75, r: 0.9 } }, // A cat's short coat, so that the long tufts at his cheeks are the ones seen.
  // A cat's smile, two round bows that meet under the nose.
  mouth: { at: [0, 23], ink: 'iris', tongue: 'glow', rest: [[-13, -3], [-10.5, 1], [-6.5, 2.8], [-2.5, 1.4], [0, -2, 1], [2.5, 1.4], [6.5, 2.8], [10.5, 1], [13, -3]] },
  horns: [
    // The curl: narrow where it grows, thick over the top, and back in to a point, open low on his right. It leans back.
    // Two tubes that overlap, for one alone is too coarse to look round.
    { path: [[2, -88, 0], [8, -108, -2], [10, -126, -5], [1, -141, -8], [-14, -146, -11]], r: [6, 8, 11, 12.5, 12], fill: 'hair' },
    { path: [[1, -141, -8], [-14, -146, -11], [-28, -139, -14], [-33, -126, -16], [-27, -113, -16]], r: [12.5, 12, 9.5, 5.5, 0.8], fill: 'hair' },
    // A jagged lock out at each side.
    { path: [[72, -22, -6], [88, -17, -6], [104, -6, -8]], r: [15, 10, 1], fill: 'hair', pair: true },
  ],
  tufts: [
    { path: [[74, 12, -4], [89, 15, -4], [105, 22, -4]], r: [13, 9, 1], pair: true },
    { path: [[54, 34, -4], [66, 40, -4], [76, 48, -4]], r: [12, 7, 1], pair: true },
  ],
  // The collar goes all the way round his neck, and the white chest shows within it.
  neck: { fill: 'furShade', trim: { fill: 'pale', width: 11 }, hem: { line: [[0, 80, 1], [38, 66], [90, 59], [180, 57]], sym: true }, r: [40, 20, 34], spread: 0.12, flare: 0 },
  body: { fill: 'navyShade' },
  coat: { fill: 'navy', hem: 131, proud: 4, skirt: 0.85 },
  arms: { fill: 'navy', r: [10, 10.5], zones: [{ from: 0.12, fill: 'fur' }] },
  // The robe lies over his thighs. A red and white cord is tied round his right ankle.
  legs: {
    fill: 'navy', zones: [{ from: 0.42, fill: 'fur' }], foot: 'fur', r: [15, 13.5],
    R: { zones: [{ from: 0.42, fill: 'fur' }, { from: 0.58, to: 0.84, fill: 'red', grow: 2.5 }] },
  },
  // The forelegs are short, so that the sash shows whole above them.
  sit: { shoulder: [22, 99, 20], elbow: [20, 108, 34], hand: [17, 119, 42], knee: [46, 94, 30], ankle: [47, 108, 31], foot: { c: [48, 118, 38], r: [19, 15.5, 15] } },
  standing: { elbow: [43, 87, 18], hand: [45, 107, 30] },
  tail: { path: [[0, 0, 0], [38, 8, -18], [76, 0, -28], [98, -26, -26], [92, -58, -18]], r: [9, 13, 16, 16.5, 3] },
  extras: [
    // The head's own surface again, over the blush, to carry its strokes; it is as wide as the head is at their height.
    { on: 'head', name: 'cheeks', at: [0, -18, 0], r: [97.5, 70, 74], key: 105.5 },
    // Its key puts it over his knees and under his arms, which hang a little forward for it when he stands.
    { on: 'body', name: 'sash', key: 14, wrap: 'body', top: 75, hem: 90, proud: 6, skirt: 0.85, fill: 'pale' },
    // The bow sits a little to his right, so that a loop of it shows beside him from the front.
    { on: 'body', name: 'bowR', at: [-44, 80, -42], r: [27, 14, 8], tilt: 18, fill: 'pale' },
    { on: 'body', name: 'bowL', at: [10, 80, -46], r: [26, 14, 8], tilt: -18, fill: 'pale' },
    { on: 'body', name: 'bowTailR', path: [[-22, 86, -46], [-36, 102, -48], [-46, 116, -44]], r: [5, 7, 7], fill: 'pale' },
    { on: 'body', name: 'bowTailL', path: [[-14, 86, -46], [-6, 102, -49], [-2, 116, -47]], r: [5, 7, 7], fill: 'pale' },
    { on: 'body', name: 'knot', at: [-18, 82, -51], r: [9, 9, 5], fill: 'pale', step: 1 },
  ],
});
