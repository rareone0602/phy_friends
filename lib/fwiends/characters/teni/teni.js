/*
 * Teni, a glaceon with a cyan bob. Color standard: examples/keychain.jpg; the ruff and the cheek fur from
 * headshot.jpeg and the tail also from skeb.png. Teni stays bare: the hoodie of the keychain is left out.
 * The fur is a step richer than the keychain's, to hold on paper. As there, the diamonds (side locks, tail) and the
 * socks are the dark teal of its lit side, the hands are navy, and the bob is blue on its inner side.
 */
PhyFriends.define('teni', {
  palette: {
    fur: '#b9e3e2', hair: '#34b6d0', iris: '#0f6076', blush: '#f8b3b9',
    glow: '#08ebc9', teal: '#057291', navy: '#1f5f86', under: '#5b8fbb',
  },
  fur: { head: false, hair: false, body: false }, // A smooth coat: what stands out is the locks of his bob, the ruff and the points of his cheeks.
  eyes: { at: [33, 5], size: [15, 33], low: 'glow', split: 0.24 },
  blush: { at: [50, 29], size: [21, 12] },
  marks: [
    // The partings from the notches of the fringe to the crown, which make the middle lock a glaceon's cap.
    { on: 'hair', points: [[43, -46, 1], [47.5, -58], [37, -71], [8, -83, 1], [34.5, -69.5], [45, -57]], fill: 'hairShade', pair: true },
    // The round brows of the keychain, half on the fringe and half past its edge: dots of the blue that it draws them in.
    { on: 'hair', shape: 'oval', at: [27, -32], size: [15, 12.5], fill: 'underShade', pair: true },
    // Behind, where the locks of the bob part, up from the gaps of its hem.
    ...[[108, 24, 40, 5], [134, 22, 48, 4], [158, 20, 44, 2], [202, 20, 44, -2], [226, 22, 48, -4], [252, 24, 40, -5]].map(([turn, y, long, tilt]) => ({ on: 'hair', shape: 'leaf', turn, at: [0, y], size: [3.4, long], tilt, fill: 'hairShade' })),
  ],
  // Tall kites with straight sides, and a cyan one inside that stops short of the hair.
  ears: {
    at: [52, -54], tip: [95, -157], w: 104, face: 14, crisp: 1, round: 0.2, waist: 0.55,
    fill: 'fur', inner: 'hair', inset: 0.32, fluff: { fill: 'fur', inset: 0.2, to: 0.14, teeth: 2 },
  },
  // The fur at the corners of the jaw, in front of the bob.
  tufts: [
    { path: [[56, 12, 26], [66, 19, 18], [77, 27, 9]], r: [12, 8, 1.2], pair: true },
    { path: [[52, 24, 24], [62, 32, 16], [72, 42, 7]], r: [12, 8, 1.2], pair: true },
    { path: [[42, 31, 20], [51, 40, 12], [57, 49, 4]], r: [11, 7, 1.2], pair: true },
  ],
  // The fringe comes to a point between the eyes, rises to a notch above each and falls to one more beside it, over
  // the side lock. Behind, the bob reaches the nape; its inner side is blue (the shade of its trim, which has no width).
  hair: {
    fill: 'hair', trim: { fill: 'under', width: 0 }, proud: 7, skirt: 0.7, spread: 0.16,
    hem: { sym: true, line: [[0, -3, 1], [15, -22], [31, -47, 1], [44, -26], [54, -4], [64, 15, 1], [75, 6, 1], [83, 18], [89, 33], [95, 46], [103, 56, 1], [114, 52, 1], [126, 55, 1], [137, 49, 1], [148, 53, 1], [159, 46, 1], [170, 50, 1], [180, 45, 1]] },
  },
  horns: [
    // The bob turns out at the sides, just below the height of the eyes.
    { path: [[80, -32, -10], [88, -9, -11], [98, 8, -12], [113, 25, -13]], r: [12, 10, 7, 1], fill: 'hair', pair: true },
    // The middle lock comes to a peak on the crown, before the curl.
    { path: [[3, -64, 10], [3, -80, 10], [3, -98, 10]], r: [26, 16, 1.2], fill: 'hair', key: 109 },
    // The curl on the crown, in two lengths so that it is round, and dark on the inside of its end.
    { path: [[-9, -72, 2], [-19, -98, 2], [-14, -125, 3], [5, -140, 5], [24, -133, 7]], r: [8, 9, 9.8, 10, 9], fill: 'hair' },
    { path: [[-14, -125, 3], [5, -140, 5], [24, -133, 7], [31, -117, 8], [20, -106, 8], [3, -111, 8]], r: [9, 10, 9.8, 9, 6.4, 0.8], fill: 'hair', zones: [{ from: 0.7, fill: 'underShade' }] },
  ],
  extras: [
    // The side locks, which come out from under the fringe beside the eyes and widen into the diamonds they end in.
    { on: 'head', path: [[75, -28, 10], [84, 8, 15], [89, 48, 17], [89, 94, 16]], r: [7, 8.4, 9.4, 10.2, 11, 12, 13.2, 14.6, 16, 17.2, 14.2, 10.6, 7, 3.6, 0.6], fill: 'hair', pair: true, step: -7, zones: [{ from: 0.643, fill: 'teal', teeth: 1, bite: 1.3 }] },
  ],
  neck: {
    fill: 'fur', r: [38, 20, 33], flare: 0, spread: 0.16,
    hem: { sym: true, line: [[0, 98, 1], [12, 85], [25, 89, 1], [37, 78], [49, 85, 1], [62, 74], [76, 82, 1], [91, 72], [106, 81, 1], [122, 72], [137, 81, 1], [152, 73], [166, 82, 1], [180, 75]] },
    coat: [{ y: 60, n: 4, len: 13, r: 9, from: 52, down: 0.6, back: 0 }, { y: 71, n: 4, len: 12, r: 9, from: 62, down: 0.9, back: 0 }],
  },
  arms: { zones: [{ from: 0.7, fill: 'navy', teeth: 1, bite: 0.8, grow: 1 }] },
  legs: { zones: [{ from: 0.6, fill: 'teal', teeth: 1, bite: 0.8, grow: 1 }] },
  sit: { hand: [15, 118, 42], hip: [38, 110, 4], knee: [47, 106, 21], ankle: [51, 117, 32], foot: { c: [52, 117, 40], r: [19, 16, 15] } },
  tail: {
    path: [[0, 0, 0], [46, 10, -12], [96, 4, -10], [123, -26, -2], [130, -64, 4], [126, -106, 8]],
    r: [9, 9.4, 9.8, 10.4, 11, 11.8, 12.6, 13.4, 14.2, 15, 15.9, 13.4, 9.6, 5, 0.6], zones: [{ from: 0.714, fill: 'teal', teeth: 1, bite: 1.3, grow: 3 }],
  },
});
