/*
 * Claude, the block mascot of Claude Code, as it stands on the welcome screen: one unit of the glyphs is 16 here and
 * two of them tall. A body of 13 by 8, two tall eyes, a stub of an arm on either side that it raises, four short legs.
 */
PhyFriends.define('claude', {
  kind: 'block',
  ground: 133,
  palette: { fur: '#d77757', iris: '#29231c', blush: '#ee8e8e' },
  boxes: [
    // With the pencil's line round it the body is 13 units wide and a little over 8 tall. A box's own corner is as round
    // as the top ones need; the low box behind it has square ones, so that the sides run straight down into the outer
    // legs, as in the glyphs.
    { at: [0, 89, 0], size: [205, 24, 88] },
    { at: [0, 35.3, 0], size: [205, 131.5, 88] },
    // An arm is two boxes, for a hand with soft corners. It turns about its inner end, which lies inside the body, far
    // enough that a greeting raises the hand over half its own height, and near enough to the side that a turn shows
    // the arm coming out of it.
    ...[-1, 1].flatMap((side) => [[44.5, 25, 40], [42.5, 29, 44]].map((size) => ({ at: [side * (90 + size[0] / 2), 53, 0], size, arm: true }))),
    // The outer legs stand behind and the inner ones before, almost as far apart as the body is deep: all four show at
    // 45 degrees, and from the side one stands under each edge.
    ...[[-96, -36], [-64, 36], [64, 36], [96, -36]].map(([x, z]) => ({ at: [x, 115, z], size: [13, 33, 16] })),
  ],
  // With the line round them the eyes are one unit by two, and stand four units from the middle.
  eyes: { at: [64, 21], size: [13.5, 30] },
  blush: { at: [85, 53], size: [22, 12] },
});
