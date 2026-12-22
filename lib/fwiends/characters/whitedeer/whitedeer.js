/*
 * WhiteDeer, an ocean deer. Color standard: the flat fills of examples/IMG_8961.PNG, with the pale blues
 * deepened by one small step together so that they hold on paper.
 * Owner's wish: he wears the white sailor suit and the sailor hat with its gold anchor; no paintbrush.
 */
PhyFriends.define('whitedeer', {
  palette: {
    fur: '#c0e2f8', white: '#edf0f5', iris: '#48b5f6', blush: '#f9c2c8', pad: '#f4bcbb',
    glow: '#7ee3fb', antler: '#3d8af7', inner: '#88cef8', paw: '#82c4f5', spot: '#9fd0f8', cleft: '#6390ba',
    navy: '#345baa', scarf: '#122d6c', gold: '#e3c043',
  },
  eyes: { at: [34, 6], size: [15, 34], fill: 'iris', low: 'glow', split: 0.1 },
  blush: { at: [52, 28], size: [21, 12], tilt: 6 },
  mouth: { at: [0, 33], ink: 'navy' },
  // His outline is smooth, as on the sheet, even at the nape; only the two leaves of fur at each cheek stand out from it.
  fur: { head: false },
  marks: [
    // The white face, parted by a blaze of fur that narrows to a blunt end over the snout, with two points of fur at each cheek.
    { half: [[0, 17], [5, 15], [8.5, 3], [14, -20], [26, -40], [46, -38], [61, -20], [66, -5], [78, 3, 1], [64, 13], [74, 27, 1], [63, 33], [50, 47], [0, 55]], fill: 'white' },
    { shape: 'oval', at: [38, -40], size: [30, 17], tilt: -14, fill: 'spot' }, // The spot of his left brow; the fringe hides the right one's place.
    // The pink pads of his palms, the thumb's on the inside, and the gray cleft towards the outside of each hoof.
    ...[['sit', 24, 114], ['stand', 46, 108]].flatMap(([when, x, y]) => [
      { at: [x + 1, y + 5.5], size: [11.5, 8.5] }, { at: [x - 8.4, y + 2.5], size: [4.2, 5.5], tilt: 14 },
      { at: [x - 5.4, y - 4.2], size: [4.8, 5.6] }, { at: [x + 1.6, y - 5.6], size: [4.8, 5.6] }, { at: [x + 8.4, y - 3], size: [4.6, 5.6] },
    ].map((pad) => ({ on: 'hand', when, shape: 'oval', fill: 'pad', ...pad }))),
    { on: 'foot', when: 'sit', shape: 'drop', at: [60, 124], size: [6.5, 16], fill: 'cleft' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [27, 179], size: [6.5, 14], fill: 'cleft' },
    // Seated, his foot below the hem of the shirt is in the navy too.
    { on: 'body', when: 'sit', half: [[0, 112], [66, 110], [66, 146], [0, 156]], fill: 'navy' },
    // The hat's ribbon: two long, narrow, forked ends that fall from its left past his cheek.
    { on: 'side', turn: 64, points: [[-12, -66, 1], [-14.5, -34], [-11, 0], [-3, 26], [3, 46, 1], [-6, 37.5, 1], [-13.5, 48, 1], [-12.5, 26], [-19, 0], [-22, -34], [-19, -66, 1]], fill: 'scarf' },
    { on: 'side', turn: 64, points: [[-8, -66, 1], [5, -38], [16, -8], [23, 16], [27, 36, 1], [18, 28.5, 1], [10.5, 40, 1], [13.5, 17], [7.5, -8], [-3, -38], [-15, -66, 1]], fill: 'scarf' },
    // The white of his chest, low in the V of the collar.
    { on: 'neck', points: [[-16, 65, 1], [0, 62], [16, 65, 1], [0, 79, 1]], fill: 'white' },
    // The anchor, small and to his right on the hat.
    { on: 'badge', shape: 'oval', at: [-27, -99], size: [7.6, 7.6], fill: 'gold' },
    { on: 'badge', shape: 'oval', at: [-27, -99], size: [3.2, 3.2], fill: 'white' },
    { on: 'badge', at: [-27, -87.5], half: [[0, -8], [1.5, -7.6, 1], [1.5, -4.8, 1], [5.4, -4.8, 1], [5.4, -2, 1], [1.5, -2, 1], [1.5, 7, 1], [5.4, 5.2], [7, 1.2, 1], [10.6, 3.2, 1], [8.4, 7.6], [4.6, 10.2], [0, 11]], fill: 'gold' },
  ],
  // Broad leaves, narrow at the root, whose points turn up, with two small locks at the root of his left one.
  ears: {
    at: [64, -42], tip: [121, -112], w: 82, face: 10, round: 0.7, waist: 0.5, crisp: 0.3, bend: -0.06, fill: 'fur', inner: 'inner', inset: 0.28,
    L: { tufts: [{ t: 0.38, x: -0.5, to: [21, -1, -6], r: 5.5 }, { t: 0.26, x: -0.4, to: [20, 4, -6], r: 5.5 }] },
  },
  // Two broad leaves of fur at each cheek.
  tufts: [
    { path: [[66, 1, -8], [84, 0, -9], [98, -3, -11], [112, -9, -13]], r: [16, 15, 11, 1.5], pair: true },
    { path: [[62, 25, -8], [79, 29, -9], [93, 34, -11], [107, 41, -13]], r: [15, 14, 10, 1.5], pair: true },
  ],
  // Each antler is a stout beam with a tine low on its outside and a fork on its inside at the top, all from one root. The root stands on the
  // cloth of the hat, which is tipped, so that nothing jumps when the antler passes from behind the hat to before it.
  horns: [[1, -112], [-1, -102]].flatMap(([side, y]) => [
    { path: [[34, y, -6], [43, -121, -6], [52, -137, -7], [48, -157, -7]], r: [8, 11, 10, 9] },
    { path: [[34, y, -6], [47, -119, -7], [65, -126, -10], [77, -141, -13]], r: [8, 10.5, 9, 7.5] },
    { path: [[34, y, -6], [43, -121, -6], [36, -133, -1], [23, -143, 4]], r: [8, 10.5, 9, 7.5] },
  ].map(({ path, r }) => ({ path: path.map(([x, ...rest]) => [x * side, ...rest]), r, fill: 'antler' }))),
  // The sailor collar, open in a V over his chest and square on his back.
  // Its ball is as tall as the collar is long, or the stripe would break where it goes round the side.
  neck: {
    fill: 'navy', r: [40, 40, 34], top: 36,
    hem: { line: [[0, 95, 1], [42, 77], [95, 73], [130, 92, 1], [180, 94]], sym: true },
    bands: [
      { from: 36, to: { line: [[0, 80, 1], [34, 58], [90, 40], [180, 40]], sym: true }, fill: 'fur' }, // The neck, bare in the V.
      { from: { line: [[0, 86, 1], [42, 69], [95, 65], [128, 84, 1], [180, 86]], sym: true }, to: { line: [[0, 89.5, 1], [42, 72], [95, 68], [129, 88, 1], [180, 90]], sym: true }, fill: 'white' },
    ],
  },
  body: { fill: 'fur' },
  // The long shirt, with a navy stripe over its navy hem. The hem ends above the foot of the body (131.5), or its edge is
  // lost from the side; the body's own navy goes on below it.
  coat: {
    fill: 'white', proud: 5, skirt: 0.62, hem: 131,
    bands: [{ from: 114.5, to: 117.5, fill: 'navy' }, { from: 121, to: 131, fill: 'navy' }],
  },
  arms: { fill: 'white', r: [12.5, 13, 12.5], zones: [{ from: 0.4, to: 0.6, fill: 'navy', grow: 1.5 }, { from: 0.46, to: 0.51, fill: 'white', grow: 1.7 }, { from: 0.6, fill: 'fur' }, { from: 0.86, fill: 'paw' }] },
  // A tucked foreleg draws its shoulder in by four fifths, so it is set far out, to leave the collar clear when he waves.
  sit: { shoulder: [62, 75, 6], elbow: [29, 90, 30], hand: [24, 114, 46], knee: [44, 110, 22], ankle: [51, 114, 36], foot: { c: [55, 116, 42], r: [18, 16, 14] } },
  legs: { zones: [{ from: 0.72, fill: 'paw' }] },
  // A deer's short flag, which curls up clear of his left hip: pale blue along the top to its point, and white below, in locks that reach up into the blue.
  tail: {
    fill: 'fur', plume: false, path: [[0, 0, 0], [24, 6, -12], [48, 0, -16], [62, -26, -14], [56, -62, -8]], r: [9, 17, 19, 14, 2],
    tufts: [{ t: 0.2, to: [38, 6, 2], r: 13 }, { t: 0.38, to: [37, -14, 3], r: 14 }, { t: 0.6, to: [21, -34, 3], r: 11.5 }].map((lock) => ({ ...lock, fill: 'white', over: true })),
  },
  extras: [
    // The fringe: one broad lock that sweeps from the hat over his right brow to the top of the blaze, and one beside his right eye.
    { on: 'head', name: 'fringe', wrap: 'head', key: 106.2, proud: 2.5, skirt: 0, fill: 'fur',
      hem: { line: [[-92, -74, 1], [-76, -40], [-59, -10, 1], [-47, -27], [-36, -35, 1], [-22, -23], [-9, -15], [5, -12, 1], [3, -27], [-5, -46], [-21, -74, 1], [90, -74], [180, -74]] } },
    // The hat: a dome of cloth laid over a ball that is not drawn, with a ribbon round its foot; the anchor is on the ball. Its foot is at
    // the ball's widest, so that seen from below no far side of it shows round his face.
    { on: 'head', name: 'dome', at: [-2, -57, -2], r: [74, 59, 69], tilt: -10 },
    { on: 'head', name: 'hat', wrap: 'dome', proud: 0, key: 106.4, fill: 'white', hem: { line: [[-90, -55], [0, -63], [90, -51], [180, -56]] },
      bands: [{ from: { line: [[-90, -62], [0, -70], [90, -58], [180, -63]] }, to: { line: [[-90, -55], [0, -63], [90, -51], [180, -56]] }, fill: 'scarf' }] },
    { on: 'head', shape: 'oval', at: [-2, -64, -2], size: [146, 136], face: -10, lean: 90, thick: 1, key: 93, fill: 'whiteShade' }, // Its hollow, seen from below, which hides the antlers' roots.
    { on: 'head', name: 'badge', at: [-2, -57, -2], r: [74, 59, 69], tilt: -10, key: 106.5 },
    // What the ribbon's ends lie on: a ball just round the head, not drawn, so that they follow its side in a turn.
    { on: 'head', name: 'side', at: [0, -12, 0], r: [89, 100, 74], key: 106.6 },
    // The neckerchief: a knot at the collar's point, and a short and a long end, which the forepaws cover when he sits.
    { on: 'body', path: [[0, 94, 43], [-6, 107, 47], [-9, 123, 45]], r: [4, 7.5, 0.8], fill: 'scarf', step: -13 },
    { on: 'body', path: [[0, 94, 43], [13, 104, 47], [31, 117, 42]], r: [4, 7.5, 0.8], fill: 'scarf', step: -13 },
    { on: 'body', at: [0, 93, 44], r: [6.5, 6.5, 5], fill: 'scarf', step: -12 },
  ],
});
