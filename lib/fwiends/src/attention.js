/*!
 * phy_friends/attention: a point in front of a live stage, seen from each friend's place on it.
 * Load with turnaround.js, orient.js and orient-motions.js before starting the stage.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const PF = require('./phyfriends.js');
    require('./turnaround.js'); require('./orient-motions.js');
    module.exports = factory(PF);
  } else factory(root.PhyFriends);
})(typeof self !== 'undefined' ? self : this, function (PF) {
  'use strict';

  const CHAIN = Object.freeze({ delay: 0.08, rate: 9, lag: 14, threshold: 0.35, return: 1.2, line: 0.38 });
  const clamp = (x, limit) => Math.min(limit, Math.max(-limit, x));
  const approach = (x, y, rate, dt) => y + (x - y) * Math.exp(-rate * dt);

  function aim(eyes, point, reading = false) {
    const L = PF.turnaround.LOOK;
    const yaw = reading ? L.restYaw : L.yaw, pitch = reading ? L.restPitch : L.pitch;
    const x = point.x - eyes.x, y = point.y - eyes.y, z = eyes.width * (reading ? L.restDepth : L.depth);
    const angle = (d, depth, limit) => limit * Math.tanh(Math.atan2(d, depth) * 180 / Math.PI / limit);
    return { yaw: angle(x, z, yaw), pitch: angle(y, Math.hypot(x, z), pitch) };
  }

  // As the eyes find a point, wait for the first glance before moving the head. Keep the unrounded
  // angles for the next frame. The pose alone goes on the half-degree grid.
  function follow(spec) {
    if (!PF.turnaround.fits(spec)) return null;
    const L = PF.turnaround.LOOK, A = PF.anim, M = PF.orientMotions, O = PF.orient, mass = A.massesOf(spec);
    let yaw = 0, pitch = 0, lastYaw = 0, lastPitch = 0, start = null, near = false, since = null;
    let goal = { yaw: 0, pitch: 0 }, departed = null;
    const snap = x => Math.round(x / L.step) * L.step;

    return function look(pose, { t, dt, eyes, target, reading, feeling, inward, instant, blocked }) {
      if (blocked || !eyes || !eyes.width) {
        start = since = departed = null;
        yaw = pitch = lastYaw = lastPitch = 0;
        goal = { yaw: 0, pitch: 0 };
        near = false;
        return false;
      }
      since ??= t;
      if (target || inward) departed = t;
      const waiting = !target && !inward && !feeling && departed !== null && t - departed < CHAIN.return;
      const point = target || reading;
      const distance = target && Math.hypot(target.x - eyes.x, target.y - eyes.y) / (0.6 * eyes.width);
      const close = !!target && distance <= CHAIN.threshold;
      if (!waiting) {
        const next = inward || close ? { yaw: 0, pitch: 0 } : aim(eyes, point, !target);
        if (target && !close && distance < 1) {
          const gain = A.ease.smooth((distance - CHAIN.threshold) / (1 - CHAIN.threshold));
          next.yaw *= gain;
          next.pitch *= gain;
        }
        if (feeling === 'shy') {
          next.yaw = (pose.turnX < 0 ? -1 : 1) * (L.yaw - 1);
          next.pitch = 5;
          pose.lookX = (pose.lookX || 0) - next.yaw / L.yaw;
        }
        if (feeling === 'asleep') next.pitch = 9;
        if (feeling === 'sleepy') next.pitch = 5 + 18 * (pose.turnY || 0);
        if (feeling === 'curious') next.pitch -= 4;
        if (feeling === 'content') next.pitch = target && target.y > eyes.y ? 6 : -6;
        if (instant || !target || inward || near !== close ||
            Math.hypot(next.yaw - goal.yaw, next.pitch - goal.pitch) >= L.step) goal = next;
        near = close;
      }
      const grown = instant ? 1 : A.ease.smooth(Math.min(1, (t - since) / 0.8));
      const x = goal.yaw * grown, y = clamp(goal.pitch, L.pitch) * grown;
      if (instant) {
        lastYaw = yaw = x;
        lastPitch = pitch = y;
      } else {
        if (Math.hypot(x - yaw, y - pitch) > 0.1) start ??= t;
        else start = null;
        if (start === null) { yaw = x; pitch = y; }
        else if (t >= start + CHAIN.delay) {
          yaw = approach(yaw, x, CHAIN.rate, dt);
          pitch = approach(pitch, y, CHAIN.rate, dt);
        }
        lastYaw = approach(lastYaw, yaw, CHAIN.lag, dt);
        lastPitch = approach(lastPitch, pitch, CHAIN.lag, dt);
        const lag = M.trail([pitch - lastPitch, yaw - lastYaw, 0], mass, 6);
        lag.earL = clamp(lag.earL, 6);
        lag.earR = clamp(lag.earR, 6);
        A.combine(pose, lag);
      }
      // The body comes round under the head on takeoff. Let it finish the turn before looking
      // back. A glance played over a look (notice) starts and ends on the current sight line.
      const weight = 1 - (pose.tailFold || 0);
      let heading = { yaw: yaw * weight, pitch: pitch * weight };
      if (pose.headYaw || pose.headPitch) {
        heading = O.pose(O.mul(O.fromAngles(heading), O.fromAngles({ yaw: pose.headYaw, pitch: pose.headPitch })));
        pose.tilt = (pose.tilt || 0) + heading.roll;
      }
      if (grown || instant) {
        pose.headYaw = clamp(snap(heading.yaw), L.yaw);
        pose.headPitch = clamp(snap(heading.pitch), L.pitch);
      }
      return !!target && !instant && Math.hypot(x - yaw, y - pitch, yaw - lastYaw, pitch - lastPitch) > 0.2;
    };
  }

  // A look moves neither the body nor the tail root. While the whole figure turns in the
  // air both fit inside its box. Reserve the union with its seated outline at either end.
  function reach(rig, clearance = 0) {
    const box = rig.el.getBoundingClientRect(), scale = rig.el.offsetWidth / rig.view.w;
    const out = { left: 0, right: 0 };
    for (const name of ['body', 'tail']) {
      if (!rig.parts[name]) continue;
      const part = rig.parts[name].getBoundingClientRect();
      if (part.left < box.left) out.left = Math.max(out.left, (box.left - part.left) / scale + clearance);
      if (part.right > box.right) out.right = Math.max(out.right, (part.right - box.right) / scale + clearance);
    }
    return out;
  }

  PF.attention = { follow, aim, reach, CHAIN };
  return PF.attention;
});
