/*
 * One friend and a balloon. It drifts by, the friend looks up and takes the end of its string, goes up on its toes and off the ground, swings from
 * that hand, and lets go. `motion.hold` says where the friend is, from where the hand has to be, and `physics.loosen` how the ears and the tail
 * follow; the script says only where the balloon goes and what the friend makes of it. The workings are the way of the hand, and that of the middle
 * of the weight, which falls freely once the hand has let go.
 */
Pieces.define('balloon', { verb: 'fly', who: Pieces.FIVE, marks: 'the workings', fit: { across: 620, over: 512, under: 1, shape: 1 } }, ({ host, wide, tall, rule, unit, marks }) => {
  const { hold, layer, blinks, moods, gaze, during, EASE } = PhyFriends.motion, { loosen } = PhyFriends.physics, { smooth, clamp } = PhyFriends.space, { friends } = PhyFriends.cast, { element, line, ring } = Pieces;
  const AT = 1.6, LETS = 3.9, END = 6.2, X = -28, STRING = 94; // When the hand closes, about when it opens, when it is over, where the friend stands, and how long the string is.

  /** How far the end of the string is from where it is taken, [across, up]: it drifts in, lifts what it has, and `s` seconds after it has lost it is off. */
  const drift = (t, s = 0) => {
    const far = 1 - EASE.out(clamp(t / AT, 0, 1));
    return [-350 * far + 105 * smooth(AT + 0.3, LETS + 1.4, t) + 40 * s, 64 * far + 7 * Math.sin(far * 9) + 118 * smooth(AT, AT + 1.9, t) + 430 * (s - 0.3 * (1 - Math.exp(-s / 0.3)))];
  };

  /** All that happens to a friend: `take(t)` is where it is and how, `string(t)` the balloon as an actor, and `mass(t)` the middle of its weight. */
  function storyOf(id) {
    const lifts = AT + 0.5, falls = LETS + 0.05;
    /** What it does of its own accord: it looks at the balloon, down at its feet, up again and after it, and holds the free arm out. */
    const act = (t) => {
      const [x, high] = drift(t, Math.max(0, t - falls)), look = gaze({ x: 90, up: 160 }, { x, up: high + 240 }), down = during(t, 3, 3.6, 0.2), gone = during(t, falls + 0.02, falls + 0.55, 0.12), k = smooth(0.3, 0.62, t);
      return { head: { yaw: 0.7 * k * look.yaw * (1 - gone), pitch: k * (0.8 * look.pitch * (1 - gone) - 24 * down) }, look: [0, -0.5 * k * (1 - down) + 0.5 * down], arms: { L: { to: [84, 92, 8], k: during(t, lifts - 0.1, falls + 0.2, 0.3) } } };
    };
    const way = hold(id, { hand: 'R', at: AT, lets: LETS, x: X, drift, act }), loose = loosen(id, way), { lets, lands } = way;
    const felt = (t) => moods(t, [[-1, 'plain'], [0.42, 'curious'], [1.25, 'plain'], [way.lifts, 'surprised'], [way.lifts + 0.75, 'pleased'], [lets + 0.02, 'surprised'], [lands + 0.4, 'pleased'], [lands + 1.7, 'plain']]);
    const take = (t) => {
      const actor = way(t), { arms: _, ...feels } = felt(t);
      return { ...actor, pose: layer(actor.pose, loose(t), feels, { blink: blinks(t, 0.3, 1.2) }) };
    };
    const string = (t) => {
      const s = Math.max(0, t - lets), taut = smooth(AT, AT + 0.25, t) * (1 - smooth(0, 0.2, s)), pose = { roll: (1 - taut) * 5 * Math.sin(t * 2.6) }, friend = PhyFriends.balloon({ long: STRING, slack: (1 - taut) * (4 + 5 * smooth(0, 0.4, s) * Math.sin(t * 9)) });
      const [x, high] = drift(t, s), [x0, high0] = drift(AT), [hx, hy] = way.held(AT);
      return t >= AT && t <= lets ? { friend, pose, on: ['friend', 'handR'] } : { friend, pose, x: hx + x - x0, up: hy + high - high0, over: 1, floor: null };
    };
    const mass = (t) => { const { x, up, pose } = way(t), { mass: [mx, my], ground } = PhyFriends.stance(id, pose); return [x + mx, up + ground - my]; };
    return { ...way, id, take, string, mass };
  }

  const scene = new PhyFriends.Scene(host, { width: wide, height: tall, rule, unit, label: 'a friend carried off by a balloon, and let down again' }), blue = element(scene.svg, 'g', 'blue');
  let now;

  /** The way of the hand while it holds, and that of the middle of the weight from then until it has landed. */
  function workings({ at, lets, lands, held, mass }, t) {
    const put = ([x, up]) => { const p = scene.at({ x, up }); return [p.x, p.y]; }, along = (from, to, f) => Array.from({ length: 41 }, (_, i) => put(f(from + ((to - from) * i) / 40)));
    return line(along(at, lets, held), 'faint') + line(along(at, lands, mass), 'faint') + ring(put(mass(t)), 6 * unit) + (t >= at && t <= lets ? ring(put(held(t)), 4 * unit) : '');
  }
  function seek(t) {
    scene.draw({ friend: { friend: now.id, ...now.take(t) }, balloon: now.string(t) });
    blue.innerHTML = marks() ? workings(now, t) : '';
  }

  function choose(id) {
    now = storyOf(id);
    return {
      duration: END, rest: now.lifts + 0.8,
      found: () => {
        const arm = (pose) => { const { spine } = PhyFriends.figure(id, pose).parts.armR.tube; return spine.slice(1).reduce((sum, p, i) => sum + Math.hypot(...p.map((v, k) => v - spine[i][k])), 0); };
        const times = Array.from({ length: 24 }, (_, i) => now.at + ((now.lets - now.at) * i) / 23), off = Math.max(...times.map((t) => { const { x, up, pose } = now.take(t), { handR, ground } = PhyFriends.stance(id, { ...pose, feel: 'plain' }), [hx, hy] = now.held(t); return Math.hypot(x + handR[0] - hx, up + ground - handR[1] - hy); }));
        return `${friends[id].name}'s hand is never more than ${Math.max(0.1, off).toFixed(1)} units from the end of the string, and the arm stretches to ${(Math.max(...times.map((t) => arm(now.take(t).pose))) / arm({ stand: 1 })).toFixed(1)} times its length.`;
      },
      keys: [[0.2, 'stands'], [1, 'looks up'], [now.at - 0.12, 'reaches'], [now.at + 0.1, 'grips'], [now.lifts, 'on its toes'], [now.lifts + 0.5, 'swings out'], [now.lifts + 1.1, 'swings back'], [now.lets, 'lets go'], [now.lets + 0.18, 'falls'], [now.lands + 0.1, 'lands'], [now.lands + 0.5, 'springs back'], [END - 0.1, 'rests']],
    };
  }
  return { scene, seek, choose };
});
