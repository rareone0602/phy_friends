/*!
 * phy_friends/orient: a friend's orientation as a unit quaternion, turned into the pose that draws it.
 *
 * A pose turns a friend three ways (turnaround.js): `yaw` about the vertical (degrees; 90 faces the viewer's right),
 * `pitch` about the page's horizontal (+ tips its top toward the viewer) and `roll` in the page (+ clockwise). Taken
 * as angles to interpolate or to add, three angles lock up: near a pitch of 90 degrees, yaw and roll turn about the
 * same axis, and a turn that passes over the top flips both of them half way round at once. So a turn is kept here as
 * a quaternion [w, x, y, z] (x to the viewer's right, y up, z toward the viewer), which slerps along the shortest arc,
 * integrates an angular velocity exactly and follows an arcball, and is read back as the pose's three angles only to
 * be drawn (angles), each angle taken continuous with the last one drawn, and the yaw held near the top, where it
 * means nothing, so that the roll takes the turn there instead.
 *
 * A quaternion q turns the friend from facing the viewer to R(q) = Rz(-roll) Rx(pitch) Ry(yaw): first about its own
 * vertical, then tipped, then turned in the page.
 *
 * Loads as a classic script after phyfriends.js (PhyFriends.orient), or through require().
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./phyfriends.js'));
  else factory(root.PhyFriends);
})(typeof self !== 'undefined' ? self : this, function (PF) {
  'use strict';

  const DEG = Math.PI / 180;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const wrap = a => a - 360 * Math.round(a / 360);  // Degrees, into [-180, 180].
  const smooth = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

  // Where the yaw is held: past `hold` degrees of pitch the roll begins to take the turn from it, and all of it at the
  // top (90). The yaw drawn turns at most `rate` degrees a second, holding back no more than turns the drawing `slack`
  // degrees from the friend's own turn (angles).
  const ORIENT = { hold: 70, rate: 1800, slack: 20 };

  // ------------------------------------------------------------ Quaternions

  const identity = () => [1, 0, 0, 0];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const neg = q => q.map(v => -v);
  const conj = q => [q[0], -q[1], -q[2], -q[3]];
  function normalize(q) {
    const n = Math.hypot(...q);
    return n < 1e-12 ? identity() : q.map(v => v / n);
  }
  // The turn b, then a (a after b): R(mul(a, b)) = R(a) R(b).
  function mul(a, b) {
    const [aw, ax, ay, az] = a, [bw, bx, by, bz] = b;
    return [
      aw * bw - ax * bx - ay * by - az * bz,
      aw * bx + ax * bw + ay * bz - az * by,
      aw * by - ax * bz + ay * bw + az * bx,
      aw * bz + ax * by - ay * bx + az * bw,
    ];
  }
  // A turn of `deg` degrees about an axis (counterclockwise looking down the axis toward the origin).
  function axisAngle(axis, deg) {
    const n = Math.hypot(...axis);
    if (n < 1e-12 || !deg) return identity();
    const h = (deg * DEG) / 2, s = Math.sin(h) / n;
    return [Math.cos(h), axis[0] * s, axis[1] * s, axis[2] * s];
  }
  function toAxisAngle(q) {
    const [w, x, y, z] = q[0] < 0 ? neg(q) : q, s = Math.hypot(x, y, z);
    return s < 1e-12 ? { axis: [0, 1, 0], angle: 0 } : { axis: [x / s, y / s, z / s], angle: (2 * Math.atan2(s, w)) / DEG };
  }
  // A vector turned by q.
  function rotate(q, v) {
    const p = mul(mul(q, [0, v[0], v[1], v[2]]), conj(q));
    return [p[1], p[2], p[3]];
  }
  // The rows of R(q).
  function matrix(q) {
    const [w, x, y, z] = normalize(q);
    return [
      [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
      [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
      [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)],
    ];
  }

  // The pose's three angles as a quaternion: R = Rz(-roll) Rx(pitch) Ry(yaw).
  function fromAngles({ yaw = 0, pitch = 0, roll = 0 } = {}) {
    return mul(axisAngle([0, 0, 1], -roll), mul(axisAngle([1, 0, 0], pitch), axisAngle([0, 1, 0], yaw)));
  }

  // The turn between a and b at u (0 to 1) along the shortest arc, at an even rate.
  function slerp(a, b, u) {
    let d = dot(a, b);
    if (d < 0) { b = neg(b); d = -d; }
    if (d > 0.9995) return normalize(a.map((v, i) => v + (b[i] - v) * u));
    const th = Math.acos(clamp(d, -1, 1)), s = Math.sin(th), ka = Math.sin((1 - u) * th) / s, kb = Math.sin(u * th) / s;
    return a.map((v, i) => ka * v + kb * b[i]);
  }

  // A turn spinning at `omega` (degrees a second about the viewer's x, y and z) for dt seconds: exact for a steady spin.
  function integrate(q, omega, dt) {
    const rate = Math.hypot(...omega);
    return rate < 1e-12 ? q : normalize(mul(axisAngle(omega, rate * dt), q));
  }

  // The log of a unit quaternion: the axis times the angle (degrees), the turn's rotation vector.
  function log(q) {
    const { axis, angle } = toAxisAngle(q), a = angle > 180 ? angle - 360 : angle;
    return axis.map(v => v * a);
  }

  // An arcball (Shoemake's, with Holroyd's sheet outside the ball): the point (x, y) of the page (y down), about a
  // ball at (cx, cy) of radius r, as a unit vector; a drag from one such point to another turns q by the arc between.
  function arcball(x, y, cx, cy, r) {
    const px = (x - cx) / r, py = -(y - cy) / r, d = px * px + py * py;
    const pz = d <= 0.5 ? Math.sqrt(1 - d) : 0.5 / Math.sqrt(d);
    const n = Math.hypot(px, py, pz);
    return [px / n, py / n, pz / n];
  }
  function drag(q, p0, p1) {
    const c = [p0[1] * p1[2] - p0[2] * p1[1], p0[2] * p1[0] - p0[0] * p1[2], p0[0] * p1[1] - p0[1] * p1[0]];
    return normalize(mul(normalize([1 + p0[0] * p1[0] + p0[1] * p1[1] + p0[2] * p1[2], ...c]), q));
  }

  // A turn split into its twist about an axis (the friend's own vertical, by default) and the swing that leaves.
  function swingTwist(q, axis = [0, 1, 0]) {
    const p = q[1] * axis[0] + q[2] * axis[1] + q[3] * axis[2];
    let twist = normalize([q[0], axis[0] * p, axis[1] * p, axis[2] * p]);
    if (Math.abs(q[0]) < 1e-12 && Math.abs(p) < 1e-12) twist = identity();
    const swing = mul(q, conj(twist)), t = toAxisAngle(twist), sign = Math.sign(dot(t.axis, axis)) || 1;
    return { swing, twist, twistAngle: wrap(sign * t.angle), swingAngle: toAxisAngle(swing).angle };
  }

  // ------------------------------------------------------------ The pose

  // The three angles of a turn, read off its matrix, the pitch within +-90. Close to the top or the bottom (pitch
  // +-90), where the yaw and the roll are undefined apart and only roll - yaw (top) or roll + yaw (bottom) is, that is
  // read where it is well defined, and the yaw as well as it can be (0 at the pole itself).
  function rawAngles(q) {
    const m = matrix(q), sp = clamp(m[2][1], -1, 1), pitch = Math.asin(sp) / DEG, cp = Math.sqrt(Math.max(0, 1 - sp * sp));
    if (cp > 1e-3) return { yaw: Math.atan2(-m[2][0], m[2][2]) / DEG, pitch, roll: Math.atan2(m[0][1], m[1][1]) / DEG };
    const s = sp < 0 ? -1 : 1, yaw = cp > 1e-9 ? Math.atan2(-m[2][0], m[2][2]) / DEG : 0;
    return { yaw, pitch, roll: Math.atan2(-m[1][0], m[0][0]) / DEG + s * yaw, pole: true };
  }

  // The pose's angles that draw q: { yaw, pitch, roll } (degrees, the pitch within +-90), and the turn's own angles
  // (ext), whose pitch runs on past +-90 as the turn goes over the top, which `prev` (what angles() gave the frame
  // before) keeps continuous: each angle as many whole turns round as before, and of the turn's two readings, (yaw,
  // pitch, roll) and (yaw + 180, 180 - pitch, roll + 180), the nearer. Past `hold` degrees of pitch, the friend drawn
  // swings round half a turn by the time it is as far down the other side (yaw + 180, and the roll with it, which
  // keeps roll - yaw, all that the turn fixes near the top): over the top it turns round as it goes, and comes down
  // the other side drawn from behind, upside down, rather than flipping half way round at once. `dt` is the time since
  // prev was drawn, in seconds (a step of track's by default), which the yaw's rate is held to.
  function angles(q, prev, dt = 1 / 120) {
    const raw = rawAngles(normalize(q));
    let ext = { yaw: raw.yaw, pitch: raw.pitch, roll: raw.roll };
    if (prev && prev.ext) {
      const p = prev.ext, s = raw.pitch < 0 ? -1 : 1;
      const near = r => ({ yaw: p.yaw + wrap(r.yaw - p.yaw), pitch: p.pitch + wrap(r.pitch - p.pitch), roll: p.roll + wrap(r.roll - p.roll) });
      // At the pole itself, the yaw stays where it was and the roll keeps what the turn fixes.
      const a = near(raw.pole ? { yaw: p.yaw, pitch: raw.pitch, roll: raw.roll - s * raw.yaw + s * p.yaw } : raw);
      const b = near({ yaw: a.yaw + 180, pitch: s * 180 - raw.pitch, roll: a.roll + 180 });
      const far = r => Math.abs(r.pitch - p.pitch) * 4 + Math.abs(r.yaw - p.yaw) + Math.abs(r.roll - p.roll);
      ext = far(b) < far(a) ? b : a;
    }
    const e = wrap(ext.pitch), se = e < 0 ? -1 : 1, hold = ORIENT.hold;
    const beta = smooth((Math.abs(e) - hold) / (180 - 2 * hold));
    const pitch = Math.abs(e) <= 90 ? e : se * 180 - e;
    let yaw = ext.yaw + 180 * beta, roll = ext.roll + se * 180 * beta, held = 0;
    if (prev) {
      const free = prev.free || prev;
      yaw = free.yaw + wrap(yaw - free.yaw); roll = free.roll + wrap(roll - free.roll);
      // Near the top, a little turn of the friend swings the yaw (and the roll with it) a long way round, and the
      // drawing, whose tip is held (turnaround.js), would jump. So the yaw drawn turns at most `rate` degrees a second
      // from the last one drawn, and the roll takes the rest, which keeps roll - yaw (at the top; roll + yaw at the bottom), all
      // that the turn fixes there; what is held back is never more than turns the drawing `slack` degrees from the
      // friend's own turn (about held (1 - |sin pitch|)), and so nothing away from the top, where it catches up.
      const want = yaw - prev.yaw, limit = ORIENT.slack / Math.max(1e-6, 1 - Math.abs(Math.sin(pitch * DEG))), step = ORIENT.rate * Math.max(0, dt);
      held = clamp(prev.yaw + clamp(want, -step, step) - yaw, -limit, limit);
    }
    const sp = pitch < 0 ? -1 : 1;
    return {
      yaw: round(yaw + held), pitch: round(pitch), roll: round(roll + sp * held),
      ext: { yaw: round(ext.yaw), pitch: round(ext.pitch), roll: round(ext.roll) },
      free: { yaw: round(yaw), roll: round(roll) },
    };
  }
  const round = v => Math.round(v * 1e4) / 1e4;

  // The pose fields for q: angles(q) as yaw, pitch and roll alone, for a single drawing (a sequence keeps angles()).
  const pose = q => { const { yaw, pitch, roll } = angles(q); return { yaw, pitch, roll }; };

  // ------------------------------------------------------------ Turns in time

  // A clip (PhyFriends.anim) that turns a friend through quaternion keys: [[t, q or {yaw, pitch, roll}, ease], ...]
  // (ease from PhyFriends.anim.ease, smooth by default), each segment along the shortest arc between its keys (or
  // `spin`, [axis, degrees]: the long way round, a whole turn or more, about that axis of the viewer's). Its angles are
  // read continuously from the start, step by step, so that every frame draws the same pose wherever it is sampled.
  function track(keys, { step = 1 / 120 } = {}) {
    const A = PF.anim, ks = keys.map(([t, v, e, spin]) => [t, Array.isArray(v) ? normalize(v) : fromAngles(v), e, spin]);
    const end = ks[ks.length - 1][0], easing = e => (typeof e === 'function' ? e : (A && A.ease[e || 'smooth']) || smooth);
    const at = t => {
      let i = 0;
      while (i < ks.length - 1 && ks[i + 1][0] <= t) i++;
      const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)];
      if (a === b || t <= a[0]) return a[1];
      const u = easing(b[2])(clamp((t - a[0]) / (b[0] - a[0]), 0, 1));
      if (b[3]) return mul(axisAngle(b[3][0], b[3][1] * u), a[1]);  // A spin: the long way round, from a.
      return slerp(a[1], b[1], u);
    };
    // The angles at each step from the start, each read continuous with the one before it.
    const n = Math.max(1, Math.ceil(end / step)), frames = [];
    let prev = angles(at(0));
    for (let i = 0; i <= n; i++) frames.push(prev = angles(at(Math.min(end, i * step)), prev, step));
    // Between steps the angles are read along straight lines, so a spin keeps turning the long way round.
    const fn = t => {
      const x = clamp(t, 0, end) / step, i = Math.min(n - 1, Math.floor(x)), a = frames[i], b = frames[i + 1];
      // The last interval can be shorter than step. Its end must land exactly on the last key.
      const u = i === n - 1 ? (x - i) / (end / step - i || 1) : x - i;
      return { yaw: round(a.yaw + (b.yaw - a.yaw) * u), pitch: round(a.pitch + (b.pitch - a.pitch) * u), roll: round(a.roll + (b.roll - a.roll) * u) };
    };
    return A ? A.clip(fn, end) : Object.assign(fn, { duration: end, loop: false });
  }

  // A clip of a turn that tumbles at `omega` (degrees a second about the viewer's axes) and is pulled back to stand
  // facing the viewer by a spring (stiffness k, damping c, per second), from turn q0: integrated in small steps. For
  // the first `free` seconds it spins freely, and the spring takes hold over the next `grip`, so that it is carried
  // over and comes round to stand the short way from wherever it is then.
  function settle({ q0 = identity(), omega = [0, 0, 0], k = 30, c = 7, free = 0, grip = 0.1, duration = 2.4, step = 1 / 240 } = {}) {
    const n = Math.ceil(duration / step), qs = [q0];
    let q = q0, w = omega.slice();
    for (let i = 0; i < n; i++) {
      // How far it is turned from standing, as a rotation vector, and how far the spring has taken hold.
      const r = log(q[0] < 0 ? neg(q) : q), on = grip > 0 ? clamp((i * step - free) / grip, 0, 1) : i * step >= free ? 1 : 0;
      w = w.map((v, j) => v + on * (-k * r[j] - c * v) * step);
      q = integrate(q, w, step);
      qs.push(q);
    }
    return track(qs.map((v, i) => [i * step, v, 'linear']), { step });
  }

  PF.orient = {
    ORIENT, identity, dot, neg, conj, normalize, mul, axisAngle, toAxisAngle, rotate, matrix, fromAngles, slerp, integrate,
    log, arcball, drag, swingTwist, rawAngles, angles, pose, track, settle, wrap,
  };
  return PF.orient;
});
