/*
 * Teni, a glaceon with a cyan bob. Color standard: examples/keychain.jpg; the ruff and the cheek fur from
 * headshot.jpeg and the tail also from skeb.png. Teni stays bare: the hoodie of the keychain is left out.
 * The diamonds (side locks, tail) and the socks all take the one dark teal of the standard's lit side.
 */
PhyFriends.define('teni', {
  palette: {
    fur: '#b4e3e2', hair: '#34b6d0', iris: '#0f6076', blush: '#f8b3b9',
    glow: '#2fc2b8', teal: '#057291', deep: '#3374aa',
  },
  eyes: { at: [33, 6], size: [14.5, 33], low: 'glow', split: 0.2 },
  blush: { at: [54, 31], size: [24, 12] },
  marks: [
    // The partings from the notches of the fringe to the crown, which make the middle lock a glaceon's cap.
    { on: 'hair', points: [[37, -42, 1], [36, -57], [10, -79, 1], [32, -58]], fill: 'hairShade', pair: true },
  ],
  // Tall kites with straight sides, and a cyan one inside that stops short of the hair.
  ears: {
    at: [50, -54], tip: [86, -160], w: 78, face: 14, round: 0.28, waist: 0.32,
    fill: 'fur', inner: 'hair', inset: 0.32, fluff: { fill: 'fur', inset: 0, to: 0.16, teeth: 2 },
  },
  // The fur at the corners of the jaw, in front of the bob.
  tufts: [
    { path: [[62, 26, 32], [73, 38, 30], [79, 47, 28]], r: [12, 8, 1.5], pair: true },
    { path: [[48, 36, 38], [57, 47, 36], [63, 58, 34]], r: [10, 6, 1.5], pair: true },
  ],
  // The fringe comes to a point between the eyes, and from a notch above each eye falls straight to the cheek.
  hair: {
    fill: 'hair', proud: 7, skirt: 0.6,
    coat: [{ y: -14, n: 3, len: 13, r: 13, from: 98, down: 1 }, { y: 14, n: 2, len: 13, r: 13, from: 118, down: 1 }],
    hem: { sym: true, line: [[0, -4, 1], [14, -21], [27, -42, 1], [42, -26], [56, -4], [70, 24, 1], [84, 34], [100, 55], [116, 62, 1], [134, 52], [149, 54, 1], [165, 48], [180, 52, 1]] },
  },
  horns: [
    // The side locks, which widen into the diamonds they end in. They hang clear of the body.
    { path: [[80, -28, 16], [89, 6, 21], [92, 36, 22], [95, 80, 22]], r: [7, 8.4, 9.6, 10.6, 11.6, 12.6, 13.6, 14.8, 16.2, 17.6, 14.6, 11, 7.4, 3.8, 0.6], fill: 'hair', pair: true, zones: [{ from: 0.643, fill: 'teal', teeth: 1, bite: 1.3 }] },
    // The bob turns out below the cheeks.
    { path: [[78, -32, -20], [91, -5, -24], [101, 15, -27], [112, 32, -28]], r: [11, 11.5, 8, 1.2], fill: 'hair', pair: true },
    // The curl on the crown, in two lengths so that it is round, and dark on the inside of its end.
    { path: [[-9, -72, 2], [-19, -98, 2], [-14, -125, 3], [5, -140, 5], [24, -133, 7]], r: [8, 9, 9.8, 10, 9], fill: 'hair' },
    { path: [[-14, -125, 3], [5, -140, 5], [24, -133, 7], [31, -117, 8], [20, -106, 8], [3, -111, 8]], r: [9, 10, 9.8, 9, 6.4, 0.8], fill: 'hair', zones: [{ from: 0.7, fill: 'deep' }] },
  ],
  neck: { fill: 'fur', flare: 6, hem: { n: 9, front: 96, back: 77, depth: 13 }, r: [37, 20, 33] },
  legs: { zones: [{ from: 0.6, fill: 'teal', teeth: 1, bite: 0.8, grow: 1 }] },
  sit: { hand: [15, 118, 42], ankle: [44, 116, 34], foot: { c: [48, 117, 42], r: [19, 16, 15] } },
  tail: {
    path: [[0, 0, 0], [44, 13, -16], [86, 10, -20], [115, -10, -16], [129, -42, -10], [132, -84, -6]],
    r: [8.4, 8.6, 8.8, 9.2, 9.8, 10.6, 11.6, 12.8, 14, 15, 15.9, 13, 9, 4.8, 0.6], zones: [{ from: 0.714, fill: 'teal', teeth: 1, bite: 1.3, grow: 3 }],
  },
});
