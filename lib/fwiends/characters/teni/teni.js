/*
 * Teni, a glaceon with a cyan bob. Color standard: examples/keychain.jpg; the ruff and the cheek fur from
 * headshot.jpeg and the tail also from skeb.png. Teni stays bare: the hoodie of the keychain is left out.
 * The diamonds (side locks, tail), the hands and the socks all take the one dark teal of the standard's lit side.
 */
PhyFriends.define('teni', {
  palette: {
    fur: '#c3e5e4', hair: '#34b6d0', iris: '#0f6076', blush: '#f8b3b9',
    glow: '#08ebc9', teal: '#057291', deep: '#3374aa',
  },
  eyes: { at: [33, 6], size: [14.5, 33], low: 'glow', split: 0.24 },
  blush: { at: [51, 31], size: [24, 12] },
  marks: [
    // The partings from the notches of the fringe to the crown, which make the middle lock a glaceon's cap.
    { on: 'hair', points: [[37, -42, 1], [36, -57], [6, -80, 1], [32, -58]], fill: 'hairShade', pair: true },
    // The round brows of the keychain: dots of the hair's own cyan in a blue line, half on the fringe and half past its edge.
    { on: 'hair', shape: 'oval', at: [25, -31], size: [18, 17], fill: 'deep', pair: true },
    { on: 'hair', shape: 'oval', at: [25, -31], size: [13.6, 12.6], fill: 'hair', pair: true },
  ],
  // Tall kites with straight sides, and a cyan one inside that stops short of the hair.
  ears: {
    at: [50, -54], tip: [86, -160], w: 78, face: 14, round: 0.28, waist: 0.32,
    fill: 'fur', inner: 'hair', inset: 0.32, fluff: { fill: 'fur', inset: 0, to: 0.07, teeth: 3 },
  },
  // The fur at the corners of the jaw, in front of the bob.
  tufts: [
    { path: [[56, 30, 36], [64, 42, 36], [68, 53, 34]], r: [12, 8, 1.5], pair: true },
    { path: [[42, 38, 42], [49, 48, 42], [53, 59, 40]], r: [10, 6, 1.5], pair: true },
  ],
  // The fringe comes to a point between the eyes, rises to a notch above each and ends in two more beside it, over
  // the side lock. Those stop at the eyes' height, so that the far eye stays whole in a turn.
  hair: {
    fill: 'hair', proud: 7, skirt: 0.6,
    coat: [{ y: -14, n: 3, len: 13, r: 13, from: 98, down: 1 }, { y: 14, n: 2, len: 13, r: 13, from: 118, down: 1 }],
    hem: { sym: true, line: [[0, -4, 1], [14, -21], [27, -42, 1], [40, -22], [55, 8, 1], [62, -11, 1], [80, 12, 1], [86, 22], [93, 42], [103, 56], [116, 62, 1], [134, 52], [149, 54, 1], [165, 48], [180, 52, 1]] },
  },
  horns: [
    // The middle lock comes to a peak on the crown, before the curl.
    { path: [[4, -64, 10], [4, -80, 10], [4, -98, 10]], r: [26, 16, 1.2], fill: 'hair', key: 109 },
    // The bob turns out below the cheeks.
    { path: [[80, -32, -20], [94, -6, -24], [104, 14, -26], [118, 29, -26]], r: [12, 12, 8, 1.2], fill: 'hair', pair: true },
    // The curl on the crown, in two lengths so that it is round, and dark on the inside of its end.
    { path: [[-9, -72, 2], [-19, -98, 2], [-14, -125, 3], [5, -140, 5], [24, -133, 7]], r: [8, 9, 9.8, 10, 9], fill: 'hair' },
    { path: [[-14, -125, 3], [5, -140, 5], [24, -133, 7], [31, -117, 8], [20, -106, 8], [3, -111, 8]], r: [9, 10, 9.8, 9, 6.4, 0.8], fill: 'hair', zones: [{ from: 0.7, fill: 'deep' }] },
  ],
  extras: [
    // The bob's inner side, which is blue and shows between it and the side locks.
    { on: 'head', path: [[76, -24, 6], [87, 6, 6], [94, 34, 2], [99, 62, -6]], r: [12, 17, 15, 1.2], fill: 'deep', pair: true, step: -12 },
    // The side locks, which come out from under the fringe beside the eyes and widen into the diamonds they end in.
    { on: 'head', path: [[74, -30, 14], [79, 13, 31], [82, 64, 36], [84, 104, 34]], r: [7, 8.6, 10, 11.2, 12.4, 13.6, 14.8, 16, 17.4, 18.8, 15.4, 11.6, 7.8, 4, 0.6], fill: 'hair', pair: true, step: -7, zones: [{ from: 0.643, fill: 'teal', teeth: 1, bite: 1.3 }] },
  ],
  neck: { fill: 'fur', flare: 6, hem: { n: 9, front: 89, back: 77, depth: 13 }, r: [37, 20, 33] },
  arms: { zones: [{ from: 0.7, fill: 'teal', teeth: 1, bite: 0.8, grow: 1 }] },
  legs: { zones: [{ from: 0.6, fill: 'teal', teeth: 1, bite: 0.8, grow: 1 }] },
  sit: { hand: [15, 118, 42], ankle: [47, 116, 34], foot: { c: [51, 117, 40], r: [19, 16, 15] } },
  tail: {
    path: [[0, 0, 0], [46, 14, -16], [96, 10, -20], [121, -14, -16], [126, -45, -10], [125, -82, -6]],
    r: [8.4, 8.6, 8.8, 9.2, 9.8, 10.6, 11.6, 12.8, 14, 15, 15.9, 13.4, 9.6, 5, 0.6], zones: [{ from: 0.714, fill: 'teal', teeth: 1, bite: 1.3, grow: 3 }],
  },
});
