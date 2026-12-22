/*
 * Teni, a glaceon with a cyan bob. Color standard: examples/keychain.jpg; the ruff and the cheek fur from
 * headshot.jpeg and the tail also from skeb.png. Teni stays bare: the hoodie of the keychain is left out.
 * The diamonds (side locks, tail) and the socks all take the one dark teal of the standard's lit side.
 */
PhyFriends.define('teni', {
  palette: {
    fur: '#b9e4e3', hair: '#2aaac9', iris: '#0f6076', blush: '#f8b3b9',
    glow: '#2fc2b8', teal: '#057291', deep: '#3374aa',
  },
  eyes: { at: [33, 7], size: [14.5, 33], low: 'glow', split: 0.2 },
  blush: { at: [54, 31], size: [24, 12] },
  marks: [
    // The partings from the notches of the fringe to the crown, which make the middle lock a glaceon's cap.
    { on: 'hair', points: [[37, -44, 1], [36, -58], [12, -78, 1], [31, -59]], fill: 'hairShade', pair: true },
  ],
  // Tall leaves, with a slim cyan leaf inside that stops short of the hair.
  ears: {
    at: [48, -54], tip: [84, -158], w: 70, face: 16, round: 0.5, waist: 0.42,
    fill: 'fur', inner: 'hair', inset: 0.4, fluff: { fill: 'fur', inset: 0.3, to: 0.1, teeth: 1 },
  },
  tufts: [
    { path: [[64, 25, 16], [76, 37, 12], [86, 47, 10]], r: [15, 9, 1.5], pair: true },
  ],
  // The fringe comes to a point between the eyes and sweeps out over the cheeks from a notch above each eye.
  hair: {
    fill: 'hair', proud: 7, skirt: 0.6,
    hem: { sym: true, line: [[0, -2, 1], [15, -19], [26, -46, 1], [44, -26], [60, 2], [84, 20, 1], [90, 38, 1], [104, 53], [124, 57, 1], [139, 53], [153, 60, 1], [167, 53], [180, 58, 1]] },
  },
  horns: [
    // The side locks, as wide as the diamonds they end in. They hang clear of the body.
    { path: [[80, -16, 20], [90, 14, 22], [92, 42, 22], [94, 76, 22]], r: [10, 10.4, 10.8, 11.2, 11.6, 12, 12.5, 13, 13.6, 14.2, 11.4, 8.6, 5.8, 3, 0.6], fill: 'hair', pair: true, zones: [{ from: 0.66, fill: 'teal', teeth: 1, bite: 1.25 }] },
    // The bob turns out below the cheeks.
    { path: [[78, -32, -22], [91, -3, -26], [103, 18, -29], [117, 30, -30]], r: [10, 11.5, 9.5, 1.5], fill: 'hair', pair: true },
    // The curl on the crown, dark on the inside of its end.
    { path: [[-6, -74, 2], [-17, -100, 2], [-5, -125, 4], [19, -129, 8], [31, -111, 10], [14, -101, 10]], r: [8, 9.5, 10, 9.5, 8, 5, 0.8], fill: 'hair', zones: [{ from: 0.78, fill: 'deep' }] },
  ],
  neck: { fill: 'fur', flare: 6, hem: { n: 9, front: 96, back: 77, depth: 13 }, r: [37, 20, 33] },
  legs: { zones: [{ from: 0.6, fill: 'teal', teeth: 1, bite: 0.8, grow: 1 }] },
  sit: { hand: [15, 118, 42], ankle: [44, 116, 34], foot: { c: [48, 117, 42], r: [19, 16, 15] } },
  tail: {
    path: [[0, 0, 0], [44, 13, -16], [87, 11, -20], [116, -6, -16], [130, -32, -10], [137, -66, -6]],
    r: [7, 7.4, 7.8, 8.4, 9.2, 10, 11, 12, 13, 14, 15, 11.4, 7.8, 4.2, 0.6], zones: [{ from: 0.72, fill: 'teal', teeth: 1, bite: 1.25 }],
  },
});
