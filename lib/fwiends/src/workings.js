/*
 * Workings: the solids a friend is drawn from, in the blue pencil an illustrator lays a drawing out in.
 *
 *   PhyFriends.construction(PhyFriends.figure('phy', { yaw: 30 }).parts)   SVG paths in head space
 *
 * Each ball has its outline and two circles round it, each limb its spine, each ear its cup and each
 * box its two faces; what lies behind is dashed. They come from the pose, so they turn as the friend does.
 */
(function (PF) {
  'use strict';
  const { openPath, pt } = PF.contour;
  const STEPS = 48, LARGE = 30; // A ball smaller than this has its outline alone.

  /** A closed line on a ball, `on(angle)` of the unit sphere, cut into what faces us and what does not. */
  function round(ball, on) {
    const near = [], far = [];
    let run = null, side = null;
    for (let i = 0; i <= STEPS; i++) {
      const s = on((i / STEPS) * 2 * Math.PI), p = ball.frame.at(ball.place(s)), ahead = ball.facing(s) >= 0;
      run?.push(p);
      if (ahead !== side) (ahead ? near : far).push(run = [p]);
      side = ahead;
    }
    return [near, far];
  }

  const loop = (points) => `M${points.map(pt).join('L')}Z`;
  const path = (d, faint) => (d ? `<path fill="none" stroke="var(--blue-pencil, #1c77ad)" stroke-width="1.4" stroke-linecap="round" vector-effect="non-scaling-stroke"${faint ? ' class="pf-faint" stroke-opacity=".6" stroke-dasharray="3 4"' : ''} d="${d}"/>` : '');

  function construction(parts) {
    const near = [], far = [], seen = new Set();
    for (const [name, { ball, tube, ear, box }] of Object.entries(parts)) {
      if (ball && !seen.has(ball)) {
        seen.add(ball);
        near.push(loop(ball.silhouette()));
        if (Math.min(ball.r[0], ball.r[1]) > LARGE) {
          for (const on of [(a) => [Math.cos(a), 0, Math.sin(a)], (a) => [0, Math.sin(a), Math.cos(a)]]) {
            const [ahead, behind] = round(ball, on);
            near.push(...ahead.map(openPath));
            far.push(...behind.map(openPath));
          }
        }
      }
      if (tube && name !== 'sprout') near.push(openPath(tube.spine)); // Tufts and locks would only crowd it.
      if (ear) near.push(openPath([-ear.width(0), 0, ear.width(0)].map((x) => ear.point(x ? 0 : 1, x))));
      if (box) { near.push(loop(box.near)); far.push(loop(box.far)); }
    }
    return path(far.join(''), true) + path(near.join(''));
  }

  PF.construction = construction;
})(globalThis.PhyFriends);
