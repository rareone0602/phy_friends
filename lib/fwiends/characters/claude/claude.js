/*
 * Claude, the block mascot of Claude Code, as it stands on the welcome screen: one unit of the glyphs is 16 here and
 * two of them tall. A body of 13 by 8, two tall eyes, a stub of an arm on either side that it raises, four short legs.
 */
PhyFriends.define('claude', {
  kind: 'block',
  ground: 133,
  palette: { fur: '#d77757', iris: '#29231c', blush: '#ee8e8e' },
  boxes: [
    // The body is four boxes in one: two at the full width, the low one with square corners, so that the sides run
    // straight down into the outer legs as in the glyphs, and two taller and narrower, which together round the top
    // corners by 24. The narrower the deeper, so that a turn shows one edge and not three.
    { at: [0, 38.8, 0], size: [205, 124.5, 92] },
    { at: [0, 82, 0], size: [205, 38, 92] },
    { at: [0, 36.7, 0], size: [200.3, 128.6, 95] },
    { at: [0, 35.3, 0], size: [192.5, 131.5, 98] },
    // An arm is two boxes, for the same soft corners. It turns about its inner end, which lies well inside the body, so
    // that a greeting raises the hand most of its own height.
    ...[-108, 108].flatMap((x) => [[61, 25, 36], [55, 31, 40]].map((size) => ({ at: [x, 53, 0], size, arm: true }))),
    // The outer legs stand behind and the inner ones before, almost as far apart as the body is deep: all four show at
    // 45 degrees, and from the side one stands under each edge.
    ...[[-95, -38], [-63, 38], [63, 38], [95, -38]].map(([x, z]) => ({ at: [x, 115, z], size: [15, 34, 18] })),
  ],
  eyes: { at: [64, 21], size: [16, 31] },
  blush: { at: [83, 53], size: [23, 14] },
});
