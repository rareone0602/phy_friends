/*
 * Howdi, a sky-blue wolf with a navy mop. Colors from the color bar of examples/IMG_3308.png; hair and eyes also from
 * IMG_9372.png and the crayon drawing, which all replace the older ref.jpg. The navy is that of the hair as drawn.
 * The ice blue and the white are a step deeper than on the bar, so that both hold on paper.
 */
PhyFriends.define('howdi', {
  palette: {
    fur: '#6ec7ff', ice: '#d0edfe', white: '#eceff3', iris: '#1447b8', blush: '#ffc0c3',
    navy: '#223b7c', belly: '#a7deff', glow: '#55a2fe', pad: '#ff9ea4', mint: '#9ff3ec',
  },
  // A wolf's face: high, broad cheeks, a jaw that runs in to a small chin, and a short snout with a soft end.
  head: {
    r: [86, 67, 74], cheeks: 0.07, cheekY: 0.24, jaw: 0.2, taper: 0.06, flat: 0.34,
    muzzle: { out: 0.4, w: 0.32, h: 0.32, y: 0.48, blunt: 0.2 },
  },
  // His level, unimpressed look: big round eyes under a flat upper lid, which is a heavy dark line. The dark blue of the
  // irises lies over their bright blue, with the mint crescent of IMG_3308.png and IMG_9372.png at the foot.
  eyes: {
    at: [36, 3], size: [27, 32], shape: 'round', lid: 0.26, low: 'glow', split: 0.12,
    brow: { fill: 'navyShade', lift: -7.6, long: 32, tilt: 1.5, width: 4.8 },
    shine: { fill: 'mint', at: [0, 0.35], size: [0.42, 0.16] },
  },
  // The small navy nose of the three newer pictures, and the level mouth of IMG_9372.png, which goes up only at his left.
  nose: { at: [0, 16], shape: 'triangle', size: [12.5, 9], fill: 'navyShade' },
  mouth: { at: [0, 28], ink: 'navyShade', rest: [[-8, -0.2], [-4, 1.1], [2, 1.1], [7, 0.3], [12, -1.8]] },
  blush: { at: [52, 27], size: [17, 9.5] }, // The pink of the bar, lightened, as in phy's approved drawing.
  marks: [
    // The pale starts beside the eyes, not over them, and the sky blue comes down between them, as in the three newer pictures.
    { half: [[0, 17], [14, 14], [26, 4], [44, 0], [72, -4, 1], [71, 7], [96, 13, 1], [82, 25], [91, 39, 1], [57, 52], [0, 57]], fill: 'ice' },
    // The short dark brows of IMG_3308.png and the crayon drawing, just under the fringe.
    { shape: 'oval', at: [32, -23.5], size: [19, 6.5], tilt: 4, fill: 'navyShade', pair: true },
    { on: 'body', half: [[0, 50], [22, 60], [27, 92], [20, 122], [0, 138]], fill: 'belly' },
    // The paw pads of IMG_9372.png, four toes and all, on the soles, in the pink of the bar.
    { on: 'foot', when: 'sit', shape: 'oval', at: [53, 123.5], size: [14, 9], fill: 'pad' },
    ...[[42.5, 117], [49, 111.5], [56.5, 111], [63, 116]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [5.4, 6.4], fill: 'pad' })),
  ],
  // The owner asked for the navy band to run from edge to edge, with a sky-blue tip above it. It crosses the middle of
  // the ear, as in every picture. The white inside is one point that ends within it, so that it stays whole above that.
  ears: {
    at: [60, -46], tip: [98, -148], w: 80, face: 14, round: 0.66, fill: 'fur',
    zones: [{ from: 0.5, to: 0.67, fill: 'navy' }],
    inner: 'white', inset: 0.58,
  },
  // The mop: a tall lock on the crown, one either side of it, a spike out over each ear, one down each temple and a long
  // one between the eyes, which sweeps to his left as in IMG_3308.png and IMG_9372.png. Its gaps are high, so that
  // the forehead shows. The last tips go round the back.
  hair: {
    fill: 'navy', proud: 6, flare: 3,
    hem: { tips: [[-98, -20, -34], [-70, -7, -38], [-44, -15, -48], [-19, -29, -48], [9, 5, -48], [27, -27, -48], [45, -15, -38], [70, -7, -34], [98, -20, -30], [126, 0, -18], [150, 14, -4], [178, 21, 4], [206, 14, -4], [234, 0, -26]], depth: 20 },
  },
  horns: [
    { path: [[6, -62, 4], [2, -102, 8], [-16, -138, 10]], r: [32, 20, 1.5], fill: 'navy' },
    { path: [[32, -62, 6], [44, -88, 8], [52, -112, 8]], r: [24, 15, 1.5], fill: 'navy' },
    { path: [[-30, -62, 10], [-48, -84, 12], [-64, -98, 14]], r: [24, 15, 1.5], fill: 'navy' },
    { path: [[-58, -48, 14], [-84, -48, 14], [-108, -60, 14]], r: [24, 15, 1.5], fill: 'navy' },
    { path: [[58, -48, 14], [84, -47, 14], [108, -57, 14]], r: [24, 15, 1.5], fill: 'navy' },
  ],
  // Shaggy at the cheeks, as in every picture. The mop's own locks grow only behind, so that none breaks up its hem at the temples.
  fur: { head: { len: 1.15 }, hair: { from: 125, n: 3 } },
  neck: { fill: 'ice', hem: { n: 9, front: 99, back: 84, depth: 16 }, r: [36, 20, 33] },
  sit: { elbow: [38, 90, 20], hand: [16, 119, 38], knee: [44, 111, 18], ankle: [50, 118, 32], foot: { c: [52, 120, 36], r: [18, 13, 16] } },
  arms: { zones: [{ from: 0.75, fill: 'ice', teeth: 3 }] },
  legs: { zones: [{ from: 0.6, fill: 'ice', teeth: 3 }] },
  // On his left, as in IMG_3308.png and IMG_9372.png, with a broad pale brush of an end. It rises clear of the cheek, and
  // rests on the ground.
  tail: {
    path: [[0, 0, 0], [40, -4, -20], [80, -8, -30], [108, -30, -26], [120, -66, -20], [130, -102, -12]], r: [8, 20, 28, 27, 20, 4],
    zones: [{ from: 0.58, fill: 'ice', teeth: 3 }],
  },
});
