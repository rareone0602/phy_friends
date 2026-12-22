/*
 * Claude, the block mascot of Claude Code, as its animated picture draws it. That picture lies on a grid, and one unit
 * of it is 21 here: a body of 8 by 6, two square eyes, an arm of 2 by 2 on either side, four legs of 1 by 2, square
 * corners, one color and no blush. The pencil's line adds 3 to the width and the height of every size below.
 */
PhyFriends.define('claude', {
  kind: 'block',
  ground: 133,
  palette: { fur: '#d87050', iris: '#000000' },
  boxes: [
    // A box's own corners are as round as it is large, so a low box at the top and the bottom of the body squares them.
    // Turned halfway to its side, the picture shows 2 units of side to 6 of face, which makes the body 3 deep.
    ...[[-18.5, 30], [74.5, 30], [28, 123]].map(([y, h]) => ({ at: [0, y, 0], size: [165, h, 63] })),
    // An arm starts 2 units below the top. It turns about its inner end, which lies far enough inside the body to stay
    // hidden, and a greeting raises the hand by about the unit that the picture raises it.
    ...[-1, 1].map((side) => ({ at: [side * 98.5, 28, 0], size: [52, 39, 18], arm: true })),
    // The two legs on its right stand a little behind the two on its left, so that all four show at 45 degrees
    // either way, as in the picture, and two from the side.
    ...[[-73.5, -12], [-31.5, -12], [31.5, 12], [73.5, 12]].map(([x, z]) => ({ at: [x, 108.5, z], size: [18, 46, 14] })),
  ],
  // One unit square, a unit below the top and a unit in from the sides.
  eyes: { at: [52.5, -3.5], size: [18, 18] },
});
