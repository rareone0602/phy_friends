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
  // A deer's head: broad across high cheeks, drawn in to a small soft chin, with a short, low, narrow snout.
  head: { r: [85, 67, 74], cheeks: 0.05, cheekY: 0.3, jaw: 0.13, flat: 0.4, muzzle: { out: 0.2, w: 0.33, h: 0.29, y: 0.55, blunt: 0.3 } },
  // Tall ovals in two blues with the upright white light of his picture. The brow is his upper lash: it lies along the lid.
  eyes: {
    at: [34, 3], size: [26, 41], shape: 'oval', lid: 0.17, fill: 'iris', low: 'glow', split: 0.12,
    shine: { fill: 'white', at: [0.06, 0.08], size: [0.28, 0.33] },
    brow: { fill: 'navy', lift: -8.6, long: 25, tilt: -7, width: 5 },
  },
  blush: { at: [51, 27], size: [21, 12], tilt: 6 },
  // The blaze runs down into a small nose of a deeper blue, and he smiles like a cat under it.
  nose: { at: [0, 17], shape: 'triangle', size: [14, 9], fill: 'inner' },
  mouth: { at: [0, 33], rest: [[-9.5, -2.5], [-5, 1.8], [0, -1, 1], [5, 1.8], [9.5, -2.5]], ink: 'navy' },
  // Short and close: what stands out at each cheek is his two leaves of fur, and the rest of his head is nearly smooth.
  fur: { head: { len: 0.6, r: 0.9, from: 84 } },
  marks: [
    // The white face, parted by a blaze of fur that narrows to the nose, with two points of fur at each cheek. Its chin runs under the head.
    { half: [[0, 18], [5, 16], [8, 4], [14, -20], [27, -40], [48, -37], [62, -18], [66, -5], [78, 4, 1], [63, 14], [70, 28, 1], [55, 33], [54, 60], [0, 62]], fill: 'white' },
    // The spots of his brows; the fringe leaves only a corner of the right one.
    { shape: 'oval', at: [38, -39], size: [31, 18], tilt: -14, fill: 'spot', pair: true },
    // The fringe's outer lock, which hangs beside his right eye. Its inner one is among the horns.
    { points: [[-96, -80], [0, -80], [0, -46], [-30, -44], [-47, -40, 1], [-58, -31], [-73, -8, 1], [-84, -20], [-96, -32]], fill: 'fur' },
    // The pink pads of his palms, the thumb's on the inside, and the gray cleft towards the outside of each hoof.
    { on: 'hand', when: 'sit', shape: 'oval', at: [25, 119.5], size: [11.5, 8.5], fill: 'pad' },
    { on: 'hand', when: 'sit', shape: 'oval', at: [15.6, 116.5], size: [4.2, 5.5], tilt: 14, fill: 'pad' },
    { on: 'hand', when: 'sit', shape: 'oval', at: [18.6, 109.8], size: [4.8, 5.6], fill: 'pad' },
    { on: 'hand', when: 'sit', shape: 'oval', at: [25.6, 108.4], size: [4.8, 5.6], fill: 'pad' },
    { on: 'hand', when: 'sit', shape: 'oval', at: [32.4, 111], size: [4.6, 5.6], fill: 'pad' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [60, 124], size: [6.5, 16], fill: 'cleft' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [27, 179], size: [6.5, 14], fill: 'cleft' },
    // Seated, his foot below the hem of the shirt is in the navy too.
    { on: 'body', when: 'sit', half: [[0, 112], [66, 110], [66, 146], [0, 156]], fill: 'navy' },
    // The hat's ribbon: two long, narrow ends that fall from its left past his cheek and are forked, as seen from that side.
    { on: 'side', turn: 68, points: [[-15.4, -64, 1], [-17.9, -34], [-11.3, 0], [-1, 24], [7.5, 45, 1], [-3.8, 35.6, 1], [-10.5, 49, 1], [-12, 24], [-19.3, 0], [-25.1, -34], [-23, -64, 1]], fill: 'scarf' },
    { on: 'side', turn: 68, points: [[-8.1, -64, 1], [4, -38], [16.5, -8], [25.6, 20], [27.8, 43, 1], [19.4, 32.7, 1], [10.8, 47, 1], [13.6, 20], [7.3, -8], [-4, -38], [-15.7, -64, 1]], fill: 'scarf' },
    // The white of his chest, low in the V of the collar.
    { on: 'neck', points: [[-16, 65, 1], [0, 62], [16, 65, 1], [0, 79, 1]], fill: 'white' },
    // The anchor, small and to his right on the hat.
    { on: 'badge', shape: 'ring', at: [-31, -92], size: [6, 6], width: 2.6, fill: 'gold' },
    { on: 'badge', shape: 'line', at: [-31, -82], points: [[0, -6.5], [0, 9]], width: 3, fill: 'gold' },
    { on: 'badge', shape: 'line', at: [-31, -82], points: [[-4.5, -2.5], [4.5, -2.5]], width: 2.8, fill: 'gold' },
    { on: 'badge', shape: 'line', at: [-31, -82], points: [[-9, 2], [-6, 7.6], [0, 9.8], [6, 7.6], [9, 2]], width: 3, fill: 'gold' },
  ],
  // Broad leaves, narrow at the root, whose points turn up, with two small locks at the root of his left one.
  ears: {
    at: [62, -44], tip: [132, -86], w: 92, face: 10, round: 0.5, waist: 0.58, crisp: 0.5, bend: -0.2, fill: 'fur', inner: 'inner', inset: 0.26,
    L: { tufts: [{ t: 0.4, x: -0.55, to: [20, 1], r: 7 }, { t: 0.28, x: -0.45, to: [20, 5], r: 7 }] },
  },
  // Two broad leaves of fur at each cheek.
  tufts: [
    { path: [[66, 1, -8], [84, 0, -9], [98, -3, -11], [112, -9, -13]], r: [16, 15, 11, 1.5], pair: true },
    { path: [[62, 25, -8], [79, 29, -9], [93, 34, -11], [107, 41, -13]], r: [15, 14, 10, 1.5], pair: true },
  ],
  horns: [
    // Each antler is a stout beam that leans out and up, with a tine low on its outside and a fork on its inside at the top.
    // Their keys, and the hat's, place them under the ears (107), so that the near ear stands before the hat in profile.
    { path: [[46, -92, -10], [58, -116, -10], [60, -151, -12]], r: [11, 11.5, 10], fill: 'antler', pair: true, key: 106.1 },
    { path: [[54, -98, -10], [74, -110, -12], [89, -130, -15]], r: [9.5, 9.5, 8], fill: 'antler', pair: true, key: 106.1 },
    { path: [[59, -120, -10], [45, -131, -6], [33, -144, -4]], r: [9.5, 9.5, 8], fill: 'antler', pair: true, key: 106.1 },
    // The fringe's inner lock, which sweeps from the hat over the top of the blaze.
    { path: [[-28, -39, 52], [-15, -28, 60], [5, -17, 63]], r: [7, 11, 7], fill: 'fur' },
  ],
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
  // A tucked foreleg draws its shoulder in by four fifths, so it is set far out, and low, to leave the collar clear when he waves.
  sit: { shoulder: [62, 82, 6], elbow: [29, 90, 30], hand: [24, 114, 46], knee: [44, 110, 22], ankle: [51, 114, 36], foot: { c: [55, 116, 42], r: [18, 16, 14] } },
  legs: { zones: [{ from: 0.72, fill: 'paw' }] },
  // A deer's short flag, clear of his left hip: pale blue along the top to its tip, and shaggy white below and round the outside.
  tail: {
    fill: 'white', path: [[0, 0, 0], [30, 4, -12], [56, -8, -16], [66, -52, -12]], r: [9, 17, 18, 2],
    tufts: [{ t: 0.05, to: [46, -34, 6], r: 11, fill: 'fur', over: true }, { t: 0.45, to: [27, -60, 6], r: 11, fill: 'fur', over: true },
      { t: 0.28, to: [36, -26, 6], r: 10, fill: 'fur', over: true }],
  },
  extras: [
    // The hat: a wide, low dome of cloth laid over a ball that is not drawn, with a ribbon round its foot; the anchor is on the ball.
    { on: 'head', name: 'dome', at: [-2, -62, 0], r: [75, 45, 70], tilt: -9 },
    { on: 'head', name: 'hat', wrap: 'dome', hem: { line: [[-90, -47], [0, -57], [90, -52], [180, -48]] }, proud: 0, key: 106.4, fill: 'white', bands: [{ from: { line: [[-90, -54], [0, -64], [90, -59], [180, -55]] }, to: { line: [[-90, -47], [0, -57], [90, -52], [180, -48]] }, fill: 'scarf' }] },
    { on: 'head', name: 'badge', at: [-2, -62, 0], r: [75, 45, 70], tilt: -9, key: 106.5 },
    // What the ribbon's ends lie on: a ball just round the head, not drawn, so that they follow its side in a turn.
    { on: 'head', name: 'side', at: [0, -10, 0], r: [88, 108, 72], key: 106.6 },
    // The neckerchief: a knot at the collar's point, and a short and a long end, which the forepaws cover when he sits.
    { on: 'body', path: [[0, 95, 43], [-5, 108, 47], [0, 123, 45]], r: [4, 8, 1.2], fill: 'scarf', step: -13 },
    { on: 'body', path: [[0, 95, 43], [12, 107, 46], [29, 115, 42]], r: [4, 8, 1.2], fill: 'scarf', step: -13 },
    { on: 'body', at: [0, 94, 44], r: [7, 6, 5], fill: 'scarf', step: -12 },
  ],
});
