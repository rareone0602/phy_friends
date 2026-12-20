// Tests of lib/fwiends/src/orient.js, turnaround.js and orient-motions.js: a turn kept as a quaternion is read back as
// the pose that draws it without locking or flipping, a friend turned freely draws at every angle and meets the
// house's quarter turns, and the seven movements stay smooth and come back to stand.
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
    // The area a part is drawn with, as a share of its own: the determinant of its matrix (and of its scale); and a
    // tail's width and length apart, since one drawn in to a tuft is short but no sliver.
    const across = place => {
      const m = place.match(/matrix\(([^)]*)\)/), [a, b, c, d] = m ? m[1].split(' ').map(Number) : [1, 0, 0, 1];
      return Math.abs(a * d - b * c);
    };
    const along = place => Math.abs(+(place.match(/scale\(1 ([-\d.]+)\)/) || [0, 1])[1]);
    const area = place => across(place) * along(place);
    for (const name of support.houseFriends()) {
      const spec = PhyFriends.get(name), ears = spec.ears, tail = PhyFriends.free.core.tailFor(spec);
      for (let yaw = 2.5; yaw < 360; yaw += 5) {
        const turn = PhyFriends.turnaround.make(spec, yaw);
        if (ears) for (const S of ['L', 'R']) {
          const ear = S === 'R' ? { ...ears, ...(ears.right || {}) } : ears, drawn = area(turn.ear(S, ear).place(0));
          assert(drawn > 0.45, `${name}'s ${S} ear at yaw ${yaw} is drawn ${drawn.toFixed(2)} as wide as itself`);
        }
        if (spec.tail) {
          const t = turn.tail(tail), wide = t.place ? across(t.place(0)) : 1, long = t.place ? along(t.place(0)) : 1;
          assert(wide > 0.55 && long >= 0.25, `${name}'s tail at yaw ${yaw} is drawn ${wide.toFixed(2)} as wide and ${long.toFixed(2)} as long as itself`);
        }
      }
    }
  });

  test('glasses ring the eyes as the head turns and leave with the far one, never at once', () => {
    const turnGroupOf = PhyFriends.free.core.turnGroupOf, width = move => {
      const m = move.match(/matrix\(([-\d.]+)/);
      return m ? Math.abs(+m[1]) : 1;
    };
    let seen = 0;
    for (const name of support.houseFriends()) {
      const spec = PhyFriends.get(name), frontal = (spec.extras || []).filter(x => turnGroupOf(x) === 'frontal' && x.on === 'face');
      for (const x of frontal) {
        seen++;
        const last = { 1: 1, '-1': 1 };
        for (let a = 0.5; a <= 90; a += 0.5) {
          for (const d of [1, -1]) {
            const yaw = d * a, drawn = PhyFriends.turnaround.make(spec, yaw).extra(x, 'face', 'frontal'), k = drawn.show ? width(drawn.move) : 0;
            if (!drawn.show) assert(last[d] < 0.12 || a > 89, `${name}'s glasses vanish at yaw ${yaw} while ${last[d].toFixed(2)} wide`);
            last[d] = k;
          }
        }
        // A lens or the bridge (not an arm, which goes round behind the head) still shows three quarters round.
        const e = PhyFriends.free.core.extentOf(x), eye = PhyFriends.free.core.eyesOf(spec), arm = Math.abs(e.x0 + e.x1) / 2 > eye.x + eye.w;
        if (!arm) for (const yaw of [45, -45]) assert(PhyFriends.turnaround.make(spec, yaw).extra(x, 'face', 'frontal').show, `${name}'s glasses still show at yaw ${yaw}`);
      }
    }
    assert(seen > 0, 'some friend wears glasses');
  });

  test('a tail turned edge-on over the friend draws in to a tuft', () => {
    for (const name of support.houseFriends()) {
      const spec = PhyFriends.get(name), tail = PhyFriends.free.core.tailFor(spec);
      if (!spec.tail) continue;
      const tuft = Math.min(1, Math.max(0.25, 0.6 * (tail.width || 0) / Math.max(1, tail.length || 0)));
      for (let yaw = 95; yaw <= 265; yaw += 2.5) {
        const t = PhyFriends.turnaround.make(spec, yaw).tail(tail);
        if (!t.place || Math.abs(t.flip) > 0.605) continue;  // Within a tenth of edge-on.
        const k = +((t.place(0).match(/scale\(1 ([-\d.]+)\)/) || [0, 1])[1]);
        assert(k <= tuft + 0.05, `${name}'s tail over its back at yaw ${yaw} is drawn ${k.toFixed(2)} of its length`);
      }
    }
  });

  test('a clipped side patch keeps its drawn edge on both sides of the back view', () => {
    const PF = PhyFriends, C = PF.free.core;
    let checked = 0;
    for (const name of support.houseFriends()) {
      const spec = PF.get(name);
      for (const x of spec.extras || []) {
        if (x.on !== 'base' || !x.clip || !x.nodes || C.turnGroupOf(x) !== 'sides') continue;
        const e = C.extentOf(x);
        if (!e.side || e.w <= spec.head.rx) continue;
        checked++;
        const at = yaw => PF.turnaround.make(spec, yaw).extra(x, x.on, 'sides');
        for (const yaw of [135, 225]) {
          const patch = at(yaw);
          assert(patch.show && patch.as.symBy === 0, `${name} mirrors its patch independently of the head at ${yaw}`);
          const nodes = patch.as.nodes || PF.shapes.shapeNodes(x);
          for (let i = 0; i < nodes.length; i++) {
            const p = nodes[i], q = nodes[(i + 1) % nodes.length];
            if (p.x === q.x && Math.abs(p.y - q.y) > spec.head.ry) {
              // The closing edge may remain only if it stays wholly outside the head's clip.
              const [scale, , , , shift] = patch.move.slice(7, -1).split(' ').map(Number);
              assert(Math.abs(p.x * scale + shift) > spec.head.rx, `${name} exposes a straight cut at ${yaw}`);
            }
          }
        }
        for (let a = 91; a < 180; a++) {
          const patch = at(-e.side * a);
          assert(patch.show, `${name} loses its near patch at ${a}`);
        }
      }
    }
    assert(checked > 0, 'a friend wears a clipped patch');
  });

  test('front features leave with the face, even above the crown', () => {
    const PF = PhyFriends, C = PF.free.core;
    for (const name of support.houseFriends()) {
      const spec = PF.get(name);
      for (const yaw of [120, 135, 165, 195, 225, 240]) {
        const turn = PF.turnaround.make(spec, yaw);
        for (const side of ['L', 'R']) {
          assert(!turn.cheekShows(side) && !turn.eyeShows(side), `${name} shows its ${side} cheek or eye from behind at ${yaw}`);
        }
        for (const x of spec.extras || []) {
          if (x.on === 'hair' && C.turnGroupOf(x) === 'forward') {
            assert(!turn.extra(x, x.on, 'forward').show, `${name} shows ${x.feature} at ${yaw}`);
          }
        }
      }
    }
  });

  test('a roll unrolls the outline without sliding, with the same contact on every seek', () => {
    const PF = PhyFriends, lengths = [];
    for (const name of support.houseFriends()) {
      const spec = PF.get(name), roll = M.make.rolyPoly(spec);
      assert(A.weighed(roll, { spec }) === roll, 'the player preserves the contact pose');
      let prev = roll(0), bounce = 0;
      assert(prev.x === 0 && prev.y === 0, `${name} starts on the rule`);
      for (let i = 1; i <= 120 * roll.duration; i++) {
        const p = roll(i / 120), radians = (p.roll - prev.roll) * Math.PI / 180;
        const center = PF.free.core.spinCentre(spec, PF.standLift(spec) - p.crouch);
        const arc = (PF.groundOf(spec) - center - (p.y + prev.y) / 2) * radians;
        assert(p.x >= prev.x && close(p.x - prev.x, arc, 0.12), `${name} slides at ${p.roll} degrees`);
        bounce = Math.max(bounce, Math.abs(p.y));
        prev = p;
      }
      assert(prev.y === 0 && prev.x > 500 && bounce > 10, `${name} travels over its ears and lands on the rule`);
      lengths.push(prev.x);
      const mid = roll(1.12);
      roll(0.8);
      assertEqual(roll(1.12), mid, 'a seek gives the same contact');
    }
    assert(Math.max(...lengths) - Math.min(...lengths) > 100, 'a longer outline rolls further');
  });

  // Use the browser's independent measurement when the raster harness is loaded.
  if (typeof raster !== 'undefined') test('the drawn roll meets the rule on the side, tips and back', async () => {
    for (const name of support.houseFriends()) {
      const roll = M.make.rolyPoly(name);
      for (const t of [0.97, 1.13, 1.25, 1.43, 1.57]) {
        const pose = { ...A.sample(roll, t), x: 0 };
        const gap = await raster.lowest(name, pose, { view: { w: 400, h: 400, x: 200, y: 242, scale: 1, rotate: 0 } });
        assert(Math.abs(gap) < 3, `${name} at ${pose.roll} degrees ends ${gap} units below the rule`);
      }
    }
  });

  test('the double take looks twice and the ears catch up after the turn', () => {
    const c = M.clips.doubleTake;
    assert(c(0.46).yaw > 25 && c(0.8).yaw < 0 && c(1.21).yaw > 40, 'a second, further look');
    assert(c(0.71).blink === 1 && c(1.14).widen > 0.25, 'a blink, then wide eyes');
    const spin = M.clips.pirouette, lag = t => spin(t).earL - spin(t).earR;
    assert(lag(1) > 4 && lag(1.64) < 0, 'the ears lag the spin and rebound');
  });

  test('the tumble turns over, and lands as it comes upright', () => {
    const clip = M.clips.tumble, from = pose => O.toAxisAngle(O.fromAngles(pose)).angle;
    let most = 0, landed = null;
    for (let f = 0; f <= Math.ceil(clip.duration * 60); f++) {
      const t = f / 60, pose = A.sample(clip, t);
      most = Math.max(most, from(pose));
      if (landed === null && t > 0.5 && Math.abs(pose.y) < 1e-6) landed = pose;
    }
    assert(most > 150, `the tumble turns at most ${most.toFixed(0)} degrees from standing`);
    assert(landed && from(landed) < 12, `it lands turned ${landed && from(landed).toFixed(0)} degrees from standing`);
  });

  test('a movement started tipped near the top turns smoothly: the yaw is held there, and never jumps', () => {
    for (const start of [{ pitch: 85 }, { pitch: 85, yaw: 30 }, { pitch: 88, yaw: -40 }, { pitch: -86, yaw: 20 }, { pitch: 89.5 }, { pitch: 80, roll: 40 }]) {
      const tipped = O.fromAngles(start);
      for (const name of M.NAMES) {
        const clip = M.clips[name];
        let prev = null, worst = 0;
        for (let f = 0; f <= Math.ceil(clip.duration * 60); f++) {
          const pose = A.sample(clip, f / 60), q = O.normalize(O.mul(tipped, O.fromAngles(pose))), read = O.angles(q, prev, 1 / 60);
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

  test('seated friends meet every quarter exactly and keep their front paws in a look', () => {
    const PF = PhyFriends, { yaw, pitch } = PF.turnaround.LOOK;
    for (const name of support.houseFriends()) {
      const spec = PF.get(name), draw = pose => PF.render(spec, { pose, uid: 'check', pencil: false });
      for (const facing of [0, 90, 180, 270]) assert(draw({ facing }) === draw({ yaw: facing }), `${name} at ${facing}`);
      const feet = p => ['pawL', 'pawR', 'footL', 'footR'].map(k => PF.poseState(spec, p).transform[k]);
      const rest = feet({});
      for (const a of [-yaw, -13, -12, 0, 12, 13, yaw]) {
        const pose = { headYaw: a, headPitch: a * pitch / yaw };
        assertEqual(feet(pose), rest, `${name} moves its paws at ${a}`);
        assert(!/NaN|Infinity|undefined/.test(draw(pose) + draw({ yaw: a, pitch: pose.headPitch })), `${name} at ${a}`);
      }
    }
  });

  test('a twirl leaves the ground for one turn and a double take leaves the stance alone', () => {
    for (const name of PhyFriends.list()) {
      for (const dir of [-1, 1]) {
        const spin = M.twirl(name, dir), look = M.notice(name, dir);
        if (!PhyFriends.turnaround.fits(name)) {
          assertEqual([spin(0.3), look(0.4)], [{}, {}]);
          continue;
        }
        assert(close(spin(0).yaw, 0) && close(spin(spin.duration).yaw, 360 * dir), `${name} turns once`);
        assert(Math.abs(spin(0.47).yaw - 180 * dir) < 1 && spin(0.47).y < -24, `${name} turns in the air`);
        assert(look(0.17).headYaw * dir > 0 && look(0.34).headYaw * dir < 0 && look(0.58).headYaw * dir > 0);
        for (const clip of [spin, look]) {
          for (let i = 0; i <= 32; i++) {
            const pose = clip(i / 30);
            assert(!('stance' in pose) && Object.values(pose).every(v => typeof v !== 'number' || Number.isFinite(v)));
          }
        }
      }
    }
  });

  test('every movement starts and ends standing, facing the viewer, and turns smoothly at 30 frames a second', () => {
    assertEqual(M.NAMES.length, 7);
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
