/*
 * Teni, a glaceon with a cyan bob. Color standard: examples/keychain.jpg; the ruff from headshot.jpeg and the tail
 * also from skeb.png. Teni stays bare: the hoodie of the keychain is left out.
 * The diamonds (side locks, tail) and the socks all take the one dark teal of the standard's lit side.
 */
PhyFriends.define('teni', {
  palette: {
    fur: '#b9e4e3', hair: '#34b2ce', iris: '#0f6076', blush: '#f8b8bb',
    glow: '#2fc2b8', teal: '#0f7090', deep: '#3a7db2',
  },
  eyes: { at: [33, 6], size: [14, 32], low: 'glow', split: 0.14 },
  blush: { at: [54, 30], size: [24, 12] },
  marks: [
    // The partings either side of the long middle lock, a glaceon's cap.
    { on: 'hair', shape: 'pill', at: [17, -48], size: [2.6, 36], tilt: -8, fill: 'hairShade', pair: true },
  ],
  // Tall leaves, with a slim cyan leaf inside that stops short of the hair.
  ears: {
    at: [47, -54], tip: [88, -157], w: 64, face: 16, round: 0.5, waist: 0.35,
    fill: 'fur', inner: 'hair', inset: 0.4, fluff: { fill: 'fur', inset: 0.3, to: 0.2 },
  },
  hair: {
    fill: 'hair', proud: 7, flare: 4, skirt: 0.7,
    hem: { sym: true, tips: [[0, -2, -40], [40, -18, -26], [73, 30, 16], [106, 46]], depth: 14, back: 50 },
  },
  horns: [
    // The long side locks, each ending in a diamond.
    { path: [[76, -20, 24], [87, 18, 26], [87, 50, 28], [80, 88, 30]], r: [11, 11, 11, 11, 13, 18, 12, 6, 1], fill: 'hair', pair: true, zones: [{ from: 0.56, fill: 'teal', teeth: 1, bite: 1.1 }] },
    // The bob turns out below the cheeks.
    { path: [[74, 14, -26], [92, 30, -30], [107, 37, -32]], r: [15, 10, 1.5], fill: 'hair', pair: true },
    // The curl on the crown, dark on the inside of its end.
    { path: [[-6, -74, 2], [-22, -102, 2], [-6, -131, 4], [22, -134, 8], [33, -114, 10], [15, -105, 10]], r: [9, 11, 12, 11, 8, 1.5], fill: 'hair', zones: [{ from: 0.76, fill: 'deep' }] },
  ],
  neck: { fill: 'fur', hem: { n: 9, front: 98, back: 82, depth: 11 }, r: [41, 20, 34] },
  legs: { zones: [{ from: 0.6, fill: 'teal', teeth: 1, bite: 0.8, grow: 1 }] },
  sit: { hand: [15, 113, 41], ankle: [44, 116, 34], foot: { c: [48, 116, 42], r: [19, 17, 15] } },
  tail: {
    path: [[0, 0, 0], [42, 10, -18], [84, 4, -26], [112, -18, -24], [122, -48, -22], [130, -86, -18]],
    r: [7, 8, 9, 10, 10, 10, 18, 11, 1], zones: [{ from: 0.66, fill: 'teal', teeth: 1, bite: 1.1 }],
  },
});
