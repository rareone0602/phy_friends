/*
 * One friend jumps and turns once in the air, and the sheet keeps it at even times, as a photograph by flashes does. The blue line is where a thrown
 * ball would go; the rings are where the middle of the friend's mass is, and the hand on each shows how far it has turned. The strokes by the tail
 * and the ears are where those swing to after the landing. "The old way" is how a jump was made before `motion.flight`: turned about the belt, by an
 * eased turn, along a curve that the belt followed.
 */
Pieces.define('jump', { verb: 'jump', who: [...Pieces.FIVE, ...PhyFriends.cast.order.filter((id) => !Pieces.FIVE.includes(id))], marks: 'the old way', fit: { across: 960, over: 505, under: 1, shape: 0.56 }, from: 0.45 }, ({ host, wide, tall, rule, unit, marks }) => {
  const { flight, arc, layer, poses, blinks, moods, G } = PhyFriends.motion, { loosen } = PhyFriends.physics, { quat, smooth, clamp, mix } = PhyFriends.space, { friends } = PhyFriends.cast, { element, line, ring } = Pieces;
  const both = (p) => ({ L: p, R: p });
  const TUCK = { arms: both([40, 104, 44]), legs: { L: [-2, -30, 26, 10], R: [2, -26, 22, 10] }, head: { pitch: -14 } };
  const AT = 0.95, WAY = 680, RISE = 132, YAW = 52, SPIN = [[-1, 0, 0.55], 360], FLASHES = 4; // FLASHES: how many even steps of the time in the air.

  /** The jump of a friend: where it is and how it holds itself at a time, and where the middle of its mass is. */
  function jumpOf(id, old) {
    const jump = flight(id, { at: AT, from: -WAY / 2, to: WAY / 2, rise: RISE, yaw: YAW, spin: SPIN, shape: TUCK }), { at, lands } = jump;
    const mass = ({ x, up, pose }) => { const { mass: [mx, my], ground } = PhyFriends.stance(id, pose); return [x + mx, up + ground - my]; };
    const from = mass(jump(at)), to = mass(jump(lands)), long = lands - at;
    /** Where a ball thrown from the first of the two places to the second is, `s` seconds after. */
    const ball = (s) => [mix(from[0], to[0], s / long), mix(from[1], to[1], s / long) + (G * s * (long - s)) / 2];
    let take = jump;
    if (old) {
      const BELT = [0, 60, 0], shape = poses([at, {}], [at + long * 0.3, TUCK], [at + long * 0.7, TUCK], [lands, {}]);
      take = (t) => {
        const s = clamp((t - at) / long, 0, 1), pose = { ...jump(t).pose, ...(s > 0 && s < 1 ? { stand: 1, crouch: 0, lean: {}, ...shape(t) } : {}), q: quat.mul(quat.from({ yaw: YAW }), quat.about(SPIN[0], SPIN[1] * smooth(0, 1, s))) };
        if (s === 0 || s === 1) return { ...jump(t), pose: { ...jump(t).pose, q: pose.q } };
        const { ground, stage, mass: middle } = PhyFriends.stance(id, pose), [px, py] = stage ? stage.at(BELT) : middle;
        return { x: mix(-WAY / 2, WAY / 2, s) - px, up: arc(t, at, lands, RISE) + PhyFriends.GROUND.stand - BELT[1] - ground + py, pose };
      };
    }
    const loose = old ? () => ({}) : loosen(id, take);
    return { id, at, lands, long, ball, take: (t) => layer(take(t), { pose: loose(t) }), mass: (t) => mass(take(t)) };
  }

  /** The middle of an ear, from its root to its tip; an ear that is a lobe hangs from its top. */
  const spineOf = ({ ear, ball }) => (ear ? [0.6, 1.08].map((b) => ear.point(b, 0)) : [0.4, 1.08].map((end) => ball.frame.at([ball.c[0], ball.c[1] + end * ball.r[1], ball.c[2]])));

  /** What the workings of a jump are drawn from: its flashes, and where the tail and the ears swing to once it has landed. */
  function plateOf(id, old) {
    const jump = jumpOf(id, old), { at, lands, long } = jump, end = lands + 2.6, rest = jump.take(end);
    const flashes = Array.from({ length: FLASHES + 1 }, (_, i) => at + (long * i) / FLASHES).map((t) => ({ t, actor: jump.take(t), mass: jump.mass(t) }));
    /** The middles of the tail and the ears of the friend at rest, held as they are at a time. */
    const loose = (t) => {
      const { tail, ears } = jump.take(t).pose, { parts, ground } = PhyFriends.figure(id, { ...rest.pose, tail, ears }), place = ([x, y]) => [rest.x + x, ground - y];
      return [parts.tail && parts.tail.tube.spine.slice(-Math.ceil(parts.tail.tube.spine.length * 0.35)), ...['earL', 'earR'].map((name) => parts[name] && spineOf(parts[name]))].map((line) => line && line.map(place));
    };
    const frames = old ? [] : Array.from({ length: 130 }, (_, i) => ({ t: lands + i / 60, lines: loose(lands + i / 60) })), swings = [];
    // A swing ends where the tip turns back; those too small to see are left out.
    frames[0]?.lines.forEach((line, part) => {
      if (!line) return;
      const tip = (i) => frames[i].lines[part].at(-1), still = tip(frames.length - 1), off = frames.map((_, i) => Math.hypot(tip(i)[0] - still[0], tip(i)[1] - still[1]));
      off.forEach((far, i) => { if (i && i < off.length - 1 && far > 6 && far >= off[i - 1] && far > off[i + 1]) swings.push({ t: frames[i].t, line: frames[i].lines[part] }); });
    });
    return { ...jump, end, flashes, swings };
  }

  // Two sheets, one over the other: what the flashes have kept, and the friend, who moves without the flashes being drawn again.
  host.innerHTML = '<div class="kept"></div><div></div>';
  const size = { width: wide, height: tall, rule, unit }, kept = new PhyFriends.Scene(host.firstChild, size), scene = new PhyFriends.Scene(host.lastChild, { ...size, label: 'a friend turning once in the air, kept at even times, with the path of the middle of its weight' });
  const under = element(kept.svg, 'g', 'blue'), blue = element(scene.svg, 'g', 'blue');
  const put = ([x, up]) => { const p = scene.at({ x, up }); return [p.x, p.y]; };
  let now;

  /** The blue pencil as far as `t`. */
  function workings({ at, lands, long, ball, mass, take, flashes }, t) {
    const along = (upto) => Array.from({ length: 41 }, (_, i) => (long * i) / 40).filter((s) => s < upto).concat(upto), gone = clamp(t - at, 0, long);
    const dial = ([x, y], q) => { const m = quat.rows(q), r = 6 * unit, hand = 32 * unit; return ring([x, y], r) + line([[x - m[0][1] * r, y - m[1][1] * r], [x - m[0][1] * (r + hand), y - m[1][1] * (r + hand)]]); };
    let out = line(along(long).map((s) => put(ball(s))));
    if (marks() && gone) out += line(along(gone).map((s) => put(mass(at + s))), 'strayed');
    for (const flash of flashes) if (flash.t <= t) out += dial(put(flash.mass), flash.actor.pose.q);
    if (t > at && t < lands) out += dial(put(mass(t)), take(t).pose.q);
    return out;
  }

  /** The jump at a moment: the flashes that have gone off, and the friend. */
  function seek(t) {
    kept.draw(Object.fromEntries(now.flashes.slice(0, -1).flatMap(({ t: when, actor }, i) => (when <= t ? [[`flash${i}`, { friend: now.id, ...actor, over: i }]] : []))));
    const actor = now.take(t);
    scene.draw({ now: { friend: now.id, ...actor, pose: layer(actor.pose, { blink: blinks(t, 0.3, now.lands + 0.9) }, now.id === 'claude' ? {} : moods(t, [[-1, 'plain'], [now.lands + 0.3, 'happy'], [now.lands + 1.7, 'plain']])) } });
    const swung = now.swings.map(({ t: when, line: points }) => (when <= t ? line(points.map(put), 'faint') : '')).join(''); // It goes under the friend, who hides what is behind them.
    if (swung !== under.was) under.innerHTML = under.was = swung; // Else the flashes would be drawn again for nothing.
    blue.innerHTML = workings(now, t);
  }

  function choose(id) {
    now = plateOf(id, marks());
    const stray = Math.max(...Array.from({ length: 61 }, (_, i) => { const s = (now.long * i) / 60, [a, b] = [now.ball(s), now.mass(now.at + s)]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }));
    const [, top, , foot] = PhyFriends.figure(id, id === 'claude' ? {} : { stand: 1 }).box, { name } = friends[id];
    return {
      duration: now.end, rest: now.end,
      found: () => (marks() ? `The old way, ${name} turned about the belt, and the middle strayed up to ${stray.toFixed(0)} units from the line.` : `${name}'s middle is never more than ${Math.max(0.1, stray).toFixed(1)} units from the line. ${name} is ${Math.round(foot - top)} tall.`),
      keys: [[0.2, 'stands'], [now.at - 0.16, 'crouches'], ...now.flashes.map(({ t }, i) => [t, `flash ${i + 1}`]), [now.lands + 0.12, 'gives'], [now.lands + 0.5, 'swings on'], [now.end, 'rests']],
    };
  }
  return { scene, under: [kept], seek, choose };
});
