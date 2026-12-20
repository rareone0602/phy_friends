// Tests of lib/fwiends/src/orient.js, turnaround.js and orient-motions.js: a turn kept as a quaternion is read back as
// the pose that draws it without locking or flipping, a friend turned freely draws at every angle and meets the
// house's quarter turns, and the six movements stay smooth and come back to stand.
(function () {
  'use strict';

  const O = PhyFriends.orient, A = PhyFriends.anim, M = PhyFriends.orientMotions;
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  const close = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;
  const near = (p, q, eps = 1e-9) => Math.abs(Math.abs(O.dot(p, q)) - 1) <= eps;  // The same turn: q and -q are one.
  const wrap = a => a - 360 * Math.round(a / 360);
  const finite = pose => ['yaw', 'pitch', 'roll'].every(k => Number.isFinite(pose[k]));

  test('a quaternion turns a vector as its axis and angle say', () => {
    const v = O.rotate(O.axisAngle(Y, 90), [0, 0, 1]);
    assert(close(v[0], 1) && close(v[1], 0) && close(v[2], 0), `a quarter about the vertical takes forward to the right, got ${v}`);
    const q = O.mul(O.axisAngle(X, 30), O.axisAngle(Z, -50)), { axis, angle } = O.toAxisAngle(q);
    assert(near(O.axisAngle(axis, angle), q), 'axis and angle give the turn back');
    assert(close(Math.hypot(...O.normalize([2, 0, 0, 0])), 1), 'normalize gives a unit quaternion');
  });

  test('the angles read from a turn give that turn back, away from the top', () => {
    for (let yaw = -180; yaw < 180; yaw += 37) {
      for (let pitch = -65; pitch <= 65; pitch += 26) {
        for (let roll = -170; roll <= 170; roll += 68) {
          const q = O.fromAngles({ yaw, pitch, roll }), read = O.angles(q);
          assert(near(O.fromAngles(read), q, 1e-12), `yaw ${yaw}, pitch ${pitch}, roll ${roll} read back as ${JSON.stringify(read)}`);
        }
      }
    }
  });

  test('a turn over the top keeps every drawn angle continuous: no lock and no flip', () => {
    for (const axis of [X, [1, 0, 0.3], [0.2, 0.1, 1], [1, 1, 0], [-0.4, 0.3, 1]]) {
      const base = O.fromAngles({ yaw: 25, pitch: 0, roll: 0 });
      let prev = null, worst = 0;
      for (let d = 0; d <= 720; d += 0.5) {
        const read = O.angles(O.mul(O.axisAngle(axis, d), base), prev);
        assert(finite(read), `a reading of ${JSON.stringify(read)} at ${d} degrees about ${axis}`);
        if (prev) worst = Math.max(worst, ...['yaw', 'pitch', 'roll'].map(k => Math.abs(read[k] - prev[k])));
        prev = read;
      }
      assert(worst < 8, `a half-degree step about ${axis} moved a drawn angle by ${worst.toFixed(2)} degrees`);
    }
  });

  test('slerp takes the shortest arc at a steady rate', () => {
    const a = O.axisAngle(Y, 10), b = O.neg(O.axisAngle(Y, 70));  // -b is the same turn: the short way is still 60 degrees.
    assert(near(O.slerp(a, b, 0), a) && near(O.slerp(a, b, 1), b), 'its ends are the two turns');
    for (const u of [0.25, 0.5, 0.75]) assert(near(O.slerp(a, b, u), O.axisAngle(Y, 10 + 60 * u), 1e-12), `at ${u}`);
  });

  test('integrating a steady angular velocity turns about its axis by its rate', () => {
    let q = O.identity();
    for (let i = 0; i < 120; i++) q = O.integrate(q, [0, 0, 90], 1 / 120);
    assert(near(q, O.axisAngle(Z, 90), 1e-9), `a second at 90 degrees a second about the view axis, got ${q}`);
  });

  test('an arcball drag turns the way the pointer moves, and dragging back undoes it', () => {
    const ball = (x, y) => O.arcball(x, y, 100, 100, 50), start = O.identity();
    const right = O.angles(O.drag(start, ball(100, 100), ball(120, 100)));
    assert(right.yaw > 0 && close(right.pitch, 0) && close(right.roll, 0), `dragging right turns to the right, got ${JSON.stringify(right)}`);
    const up = O.angles(O.drag(start, ball(100, 100), ball(100, 80)));
    assert(up.pitch < 0 && close(up.yaw, 0), `dragging up tips the top away, got ${JSON.stringify(up)}`);
    const there = O.drag(start, ball(90, 110), ball(130, 70));
    assert(near(O.drag(there, ball(130, 70), ball(90, 110)), start, 1e-12), 'and back again');
  });

  test('swing and twist split a turn about the vertical, and multiply back to it', () => {
    const q = O.fromAngles({ yaw: 30, pitch: 20, roll: 10 }), { swing, twist, twistAngle } = O.swingTwist(q, Y);
    assert(near(O.mul(swing, twist), q, 1e-12), 'swing after twist is the turn');
    assert(close(twist[1], 0) && close(twist[3], 0), `the twist turns about the vertical only, got ${twist}`);
    assert(close(O.swingTwist(O.axisAngle(Y, 40), Y).twistAngle, 40, 1e-9) && twistAngle > 0, 'a pure yaw is all twist');
  });

  test('a friend turned freely draws at every angle without a number gone wrong', () => {
    for (const name of support.houseFriends()) {
      for (const [yaw, extra] of [[20, {}], [45, { pitch: 30 }], [110, {}], [135, { pitch: -40, roll: 25 }], [200, {}], [300, { pitch: 15 }]]) {
        {
          const svg = PhyFriends.render(name, { pose: { stance: 'stand', yaw, ...extra } });
          assert(!/NaN|undefined|Infinity/.test(svg), `${name} at yaw ${yaw} ${JSON.stringify(extra)} drew ${svg.match(/.{40}(NaN|undefined|Infinity).{20}/)}`);
        }
      }
    }
  });

  test('an ear, a horn and a tail turned edge-on stay plush, never a sliver', () => {
    // The area a part is drawn with, as a share of its own: the determinant of its matrix (and of its scale).
    const area = place => {
      const m = place.match(/matrix\(([^)]*)\)/), [a, b, c, d] = m ? m[1].split(' ').map(Number) : [1, 0, 0, 1];
      const k = (place.match(/scale\(1 ([-\d.]+)\)/) || [0, 1])[1];
      return Math.abs(a * d - b * c) * Math.abs(+k);
    };
    for (const name of support.houseFriends()) {
      const spec = PhyFriends.get(name), ears = spec.ears, tail = PhyFriends.free.core.tailFor(spec);
      for (let yaw = 2.5; yaw < 360; yaw += 5) {
        const turn = PhyFriends.turnaround.make(spec, yaw);
        if (ears) for (const S of ['L', 'R']) {
          const ear = S === 'R' ? { ...ears, ...(ears.right || {}) } : ears, drawn = area(turn.ear(S, ear).place(0));
          assert(drawn > 0.45, `${name}'s ${S} ear at yaw ${yaw} is drawn ${drawn.toFixed(2)} as wide as itself`);
        }
        if (spec.tail) {
          const t = turn.tail(tail), drawn = t.place ? area(t.place(0)) : 1;
          assert(drawn > 0.24, `${name}'s tail at yaw ${yaw} is drawn with ${drawn.toFixed(2)} of its area`);
        }
      }
    }
  });

  test('a movement started tipped near the top turns smoothly: the yaw is held there, and never jumps', () => {
    for (const start of [{ pitch: 85 }, { pitch: 85, yaw: 30 }, { pitch: 88, yaw: -40 }, { pitch: -86, yaw: 20 }, { pitch: 89.5 }, { pitch: 80, roll: 40 }]) {
      const tipped = O.fromAngles(start);
      for (const name of M.NAMES) {
        const clip = M.clips[name];
        let prev = null, worst = 0;
        for (let f = 0; f <= Math.ceil(clip.duration * 60); f++) {
          const pose = A.sample(clip, f / 60), q = O.normalize(O.mul(tipped, O.fromAngles(pose))), read = O.angles(q, prev);
          assert(finite(read), `${name} from ${JSON.stringify(start)} at frame ${f}`);
          if (prev) worst = Math.max(worst, ...['yaw', 'pitch', 'roll'].map(k => Math.abs(read[k] - prev[k])));
          prev = read;
        }
        assert(worst <= 45, `${name} from ${JSON.stringify(start)} turns a drawn angle ${worst.toFixed(1)} degrees in one frame`);
      }
    }
    // Whatever it holds back near the top, it draws the friend's own turn again once it has come away from there.
    const tipped = O.fromAngles({ pitch: 85, yaw: 30 }), clip = M.clips.rolyPoly;
    let prev = null, q;
    for (let f = 0; f <= Math.ceil(clip.duration * 60); f++) prev = O.angles(q = O.normalize(O.mul(tipped, O.fromAngles(A.sample(clip, f / 60)))), prev);
    const end = O.fromAngles({ yaw: 40, pitch: 10, roll: -20 });
    for (let f = 1; f <= 60; f++) prev = O.angles(O.slerp(q, end, f / 60), prev);
    assert(near(O.fromAngles(prev), end, 1e-6), `come down to ${JSON.stringify(O.angles(end))}, read as ${JSON.stringify(prev)}`);
  });

  test('a turn of whole quarters draws the house quarter turn exactly', () => {
    // Each drawing has an id of its own, which its parts' ids begin with.
    const draw = (name, pose) => {
      const svg = PhyFriends.render(name, { pose: { stance: 'stand', ...pose } }), uid = svg.match(/data-pf-uid="([^"]+)"/)[1];
      return svg.split(uid).join('uid');
    };
    for (const name of support.houseFriends()) {
      for (const [yaw, facing] of [[0, 0], [90, 90], [-90, 270], [180, 180], [360, 0]]) {
        const turned = draw(name, { yaw }), house = draw(name, { facing });
        assert(turned === house, `${name} at yaw ${yaw} differs from its house turn`);
      }
    }
  });

  test('every movement starts and ends standing, facing the viewer, and turns smoothly at 30 frames a second', () => {
    assertEqual(M.NAMES.length, 6);
    for (const name of M.NAMES) {
      const clip = M.clips[name], end = A.sample(clip, clip.duration), start = A.sample(clip, 0);
      assert(clip.duration > 0 && !clip.loop, `${name} is a one-shot`);
      for (const k of ['yaw', 'pitch', 'roll']) {
        assert(Math.abs(wrap(start[k])) < 0.05 && Math.abs(wrap(end[k])) < 0.05, `${name} begins at ${k} ${start[k]} and ends at ${end[k]}`);
      }
      let prev = start, worst = 0;
      for (let f = 1; f <= Math.ceil(clip.duration * 30); f++) {
        const pose = A.sample(clip, f / 30);
        assert(finite(pose), `${name} at frame ${f}`);
        worst = Math.max(worst, ...['yaw', 'pitch', 'roll'].map(k => Math.abs(pose[k] - prev[k])));
        prev = pose;
      }
      assert(worst < 30, `${name} turns ${worst.toFixed(1)} degrees in one frame`);
    }
  });
})();
