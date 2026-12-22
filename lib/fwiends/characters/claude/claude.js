/*
 * Claude, the block mascot of Claude Code. Color and proportions from examples/claude-claude-code.gif,
 * whose pixel is 16 units here: a body of 8 by 6, arms of 2 by 2, four legs and two square eyes.
 */
PhyFriends.define('claude', {
  kind: 'block',
  ground: 133,
  palette: { fur: '#d9714f', iris: '#33251f' },
  boxes: [
    { at: [0, 53, 0], size: [128, 96, 56] },
    { at: [-79, 53, 0], size: [32, 32, 32] },
    { at: [79, 53, 0], size: [32, 32, 32] },
    { at: [-56, 116, 0], size: [16, 34, 24] },
    { at: [-24, 116, 0], size: [16, 34, 24] },
    { at: [24, 116, 0], size: [16, 34, 24] },
    { at: [56, 116, 0], size: [16, 34, 24] },
  ],
  eyes: { at: [40, 29], size: [16, 16] },
});
