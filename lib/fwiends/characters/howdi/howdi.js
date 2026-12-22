/*
 * Howdi, a sky-blue wolf with a navy mop. Colors from the color bar of examples/IMG_3308.png; hair and eyes also from
 * IMG_9372.png and the crayon drawing, which all replace the older ref.jpg. The navy is that of the hair as drawn.
 * The ice blue and the white are a step deeper than on the bar, so that both hold on paper.
 */
PhyFriends.define('howdi', {
  palette: {
    fur: '#6ec7ff', ice: '#d0edfe', white: '#eceff3', iris: '#1447b8', blush: '#ffc0c3',
    navy: '#223b7c', belly: '#a7deff', glow: '#55a2fe', pad: '#ff9ea4',
  },
  // The dark blue of the irises over their bright blue, without the pupil and the mint crescent.
  eyes: { at: [33, 4], size: [16, 35], low: 'glow', split: 0.14 },
  mouth: { at: [0, 28], ink: 'navyShade' },
  blush: { at: [51, 27], size: [19, 12] }, // The pink of the bar, lightened, as in phy's approved drawing.
  marks: [
    // The pale starts beside the eyes, not over them, and the sky blue comes down between them, as in the three newer pictures.
    { half: [[0, 8], [13, 6], [26, 1], [44, 0], [66, -2, 1], [72, 4], [87, 6], [95, 12, 1], [87, 18], [93, 28, 1], [82, 33], [76, 43, 1], [62, 47], [34, 51], [0, 54]], fill: 'ice' },
    // The short dark brows of IMG_3308.png and the crayon drawing, just under the fringe.
    { shape: 'oval', at: [32, -23.5], size: [19, 6.5], tilt: 8, fill: 'navyShade', pair: true },
    { on: 'body', half: [[0, 50], [22, 60], [27, 92], [20, 122], [0, 138]], fill: 'belly' },
    // The paw pads of IMG_9372.png, four toes and all, on the soles, in the pink of the bar.
    { on: 'foot', when: 'sit', shape: 'oval', at: [53, 123.5], size: [14, 9], fill: 'pad' },
    ...[[42.5, 117], [49, 111.5], [56.5, 111], [63, 116]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [5.4, 6.4], fill: 'pad' })),
  ],
  // The owner asked for the navy band to run from edge to edge, with a sky-blue tip above it. It crosses the middle of
  // the ear, as in every picture. The white inside is one point that ends within it, so that it stays whole above that.
  ears: {
    at: [57, -46], tip: [94, -146], w: 72, face: 14, round: 0.66, fill: 'fur',
    zones: [{ from: 0.5, to: 0.67, fill: 'navy' }],
    inner: 'white', inset: 0.58,
  },
  // The mop: a tall lock on the crown, one either side of it, a spike out over each ear, one down each temple and a long
  // one between the eyes, which sweeps to his left as in IMG_3308.png and IMG_9372.png. Its gaps are high, so that
  // the forehead shows. The last tips go round the back.
  hair: {
    fill: 'navy', proud: 6, flare: 3,
    hem: { tips: [[-98, -20, -34], [-70, -7, -38], [-44, -15, -48], [-19, -29, -48], [5, 3, -48], [27, -27, -48], [45, -15, -38], [70, -7, -34], [98, -20, -30], [126, 0, -18], [150, 14, -4], [178, 21, 4], [206, 14, -4], [234, 0, -26]], depth: 20 },
  },
  horns: [
    { path: [[6, -62, 4], [2, -102, 8], [-16, -138, 10]], r: [32, 20, 1.5], fill: 'navy' },
    { path: [[32, -62, 6], [44, -88, 8], [52, -112, 8]], r: [24, 15, 1.5], fill: 'navy' },
    { path: [[-30, -62, 10], [-48, -84, 12], [-64, -98, 14]], r: [24, 15, 1.5], fill: 'navy' },
    { path: [[-58, -48, 14], [-84, -48, 14], [-108, -60, 14]], r: [24, 15, 1.5], fill: 'navy' },
    { path: [[58, -48, 14], [84, -47, 14], [108, -57, 14]], r: [24, 15, 1.5], fill: 'navy' },
  ],
  // The cheeks, as in every picture: a bold lock of the sky blue beside the eye, and two of the pale under it.
  tufts: [
    { path: [[62, -8, -16], [85, -5, -20], [105, 5, -26]], r: [19, 12, 1], pair: true },
    { path: [[62, 12, -22], [85, 18, -28], [105, 29, -34]], r: [18, 11, 1], pair: true },
    { path: [[50, 24, -18], [70, 34, -22], [87, 46, -28]], r: [17, 10, 1], pair: true },
    { path: [[60, 12, 10], [79, 13, -2], [95, 19, -16]], r: [15, 9.5, 1], pair: true, fill: 'ice' },
    { path: [[52, 26, 16], [67, 32, 4], [80, 40, -8]], r: [14, 9, 1], pair: true, fill: 'ice' },
  ],
  fur: { head: { from: 122 }, hair: { from: 125, n: 3 } }, // The mop's own locks grow only behind, so that none breaks up its hem at the temples.
  neck: { fill: 'ice', hem: { n: 9, front: 99, back: 84, depth: 16 }, r: [36, 20, 33] },
  sit: { elbow: [38, 90, 20], hand: [16, 119, 38], knee: [44, 111, 18], ankle: [50, 118, 32], foot: { c: [51, 121, 36], r: [18, 12.5, 16] } },
  arms: { r: [9.5, 11], paw: [11.8, 10.4, 12.4], zones: [{ from: 0.75, fill: 'ice', teeth: 3 }] },
  legs: { zones: [{ from: 0.6, fill: 'ice', teeth: 3 }] },
  // On his left, as in IMG_3308.png and IMG_9372.png, with a broad pale brush of an end. It rises clear of the cheek, and
  // rests on the ground.
  tail: {
    path: [[0, -2, 0], [38, -2, -20], [78, -8, -30], [106, -32, -26], [116, -68, -20], [106, -108, -12]], r: [8, 20, 30, 29, 20, 1],
    zones: [{ from: 0.58, fill: 'ice', teeth: 3 }],
  },
});
