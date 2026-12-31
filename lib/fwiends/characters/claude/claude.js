/*
 * Claude, the block mascot of Claude Code, as it stands on the welcome screen: one unit of the glyphs is 16 here and
 * two of them tall. A body of 13 by 8, two tall eyes, a stub of an arm on either side that it raises, four short legs.
 * The legs stand two before and two behind, so that it has something to stand on from the side. On its third hi, where
 * the others go shy, it gets out its laptop and types.
 */
PhyFriends.define('claude', {
  kind: 'block',
  ground: 133,
  palette: { fur: '#d77757', iris: '#29231c', blush: '#ee8e8e', laptop: '#888888' },
  boxes: [
    { at: [0, 37, 0], size: [208, 128, 104] },
    ...[-1, 1].map((side) => ({ at: [side * 116, 53, 0], size: [40, 32, 36], arm: true })),
    ...[[-94, -28], [-62, 28], [62, 28], [94, -28]].map(([x, z]) => ({ at: [x, 114, z], size: [17, 38, 24], joint: 'legs', pivot: [x, 95, z] })),
  ],
  eyes: { at: [64, 21], size: [16, 32] },
  blush: { at: [86, 53], size: [24, 14] },
  laptop: { width: 84, near: 60, far: 108, fill: 'laptop' }, // Clear of the belly, whose front is at 52.
});
