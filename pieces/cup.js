/*
 * One friend and a cup of tea. It gets up, goes over to the stool, takes the cup in both hands, carries it back and sits down with it. `motion.walk`
 * has all of that from the keys below: where the friend is to be, and when. It places the feet first and the body over them, so that no foot slides.
 * `physics.loosen` is how the ears and the tail follow; the script says only what the friend makes of it. The workings are the footprints, pressed
 * harder while a foot is on them, and the way of the middle of the weight.
 */
Pieces.define('cup', { verb: 'fetch it', who: Pieces.FIVE, marks: 'the workings', fit: { across: 660, over: 400, under: 2, shape: 0.6 } }, ({ host, wide, tall, rule, unit, marks, filmed }) => {
  const { walk, layer, blinks, moods, during } = PhyFriends.motion, { loosen } = PhyFriends.physics, { smooth } = PhyFriends.space, { friends } = PhyFriends.cast, { element, line, ring } = Pieces;
  const SEAT = -186, STOOL = 92, TAKES = 4.15, END = 8.8; // Where the friend sits and where it stops at the stool, when its hands close on the cup, and when it is over.
  const KEYS = [[0, { x: SEAT, yaw: 32, sits: true }], [0.55, {}], [1.6, { sits: false }], [3.45, { x: STOOL, yaw: 66 }], [4.85, {}], [7, { x: SEAT - 8, yaw: -26 }], [8.05, { sits: true }]];
  const CUP = { up: 67, wide: 33 }, ABOVE = -13; // The middle of the cup on the stool, how wide it is, and how far from above the two are seen, so that there is tea to see.

  /** The cup, with two wisps over it for as long as it stands on the stool. */
  const steaming = (t) => PhyFriends.steaming(PhyFriends.specs.cup, t, 34 * (1 - smooth(TAKES - 0.5, TAKES + 0.1, t)));

  /** All that happens to a friend: `take(t)` is where it is and how, `cup(t)` and `stool` are actors, and `mass(t)` is the middle of its weight. */
  function storyOf(id) {
    const act = (t) => { // It looks at the reader, at the cup, and where it is going; and down at what it carries.
      const sees = during(t, 0.3, TAKES + 0.5, 0.25), back = smooth(5, 5.5, t);
      return { head: { yaw: 14 * during(t, 0.3, 1.5, 0.3) - 16 * during(t, 1.9, 3.4, 0.4) + 14 * during(t, 5.4, 6.8, 0.4), pitch: -7 * during(t, 3.4, TAKES + 0.4, 0.3) - 5 * during(t, 7.6, 8.7, 0.3) }, look: [0.5 * sees - 0.4 * back * (1 - smooth(6.6, 7, t)), 0.35 * during(t, 3.3, 4.7, 0.2)] };
    };
    const way = walk(id, KEYS, { act, takes: { at: TAKES, ...CUP } }), loose = loosen(id, way), felt = (t) => moods(t, [[-1, 'plain'], [0.3, 'curious'], [1.2, 'plain'], [8.05, 'pleased']], -1);
    const take = (t) => { const actor = way(t), { arms: _, ...feels } = felt(t); return { ...actor, pose: layer(actor.pose, loose(t), feels, { blink: blinks(t, 0.2, 1.75, 4.95, 7.1) }) }; };
    const spot = way.thing(0);
    const cup = (t) => { const { yaw, ...at } = way.thing(t); return { friend: steaming(t), ...at, pin: 'mass', on: ['friend'], floor: null, pose: { yaw: yaw - 80, pitch: ABOVE } }; };
    const mass = (t) => { const { x, up, pose } = way(t), { mass: [mx, my], ground } = PhyFriends.stance(id, pose); return [x + mx, up + ground - my]; };
    return { id, way, take, cup, mass, stool: { friend: 'stool', x: spot.x + 4, z: spot.z, on: ['friend'], pose: { pitch: ABOVE } } };
  }

  const scene = new PhyFriends.Scene(host, { width: wide, height: tall, rule, unit, label: 'a friend fetching a cup of tea' }), blue = element(scene.svg, 'g', 'blue');
  if (filmed) scene.camera = { x: -34 };
  let now;

  /** The footprints so far, and the way of the middle of the weight. */
  function workings({ way: { steps }, mass }, t) {
    const put = ([x, up]) => { const p = scene.at({ x, up }); return [p.x, p.y]; };
    let out = line(Array.from({ length: 121 }, (_, i) => put(mass((END * i) / 120))), 'faint');
    steps.forEach(({ side, lands, at: [x] }, i) => {
      if (t < lands) return;
      const next = steps.slice(i + 1).find((step) => step.side === side), down = !next || t < next.lifts, low = -9 - (side > 0 ? 0 : 7);
      out += line([put([x - 15, low]), put([x + 15, low])], down ? 'pressed' : '');
    });
    return out + ring(put(mass(t)), 6 * unit);
  }
  function seek(t) {
    scene.draw({ friend: { friend: now.id, ...now.take(t) }, stool: now.stool, cup: now.cup(t) });
    blue.innerHTML = marks() ? workings(now, t) : '';
  }

  /** How far any one foot slides between coming down and going up again: the way of the spot of its sole that is on the ground, a sixtieth of a second at a time. */
  function slid({ id, way }) {
    const { steps } = way, BY = 1 / 60, stood = (t) => { const { x, pose } = way(t); return { x, z: way.deep(t), ...PhyFriends.stance(id, pose) }; };
    return Math.max(...steps.map(({ side, lands }, i) => {
      const name = side > 0 ? 'L' : 'R', until = steps.slice(i + 1).find((step) => step.side === side)?.lifts ?? lands + 1;
      let far = 0;
      for (let t = lands, a = stood(t); t + BY < until; t += BY) {
        const b = stood(t + BY), { frame, r } = a.soles[name], low = r.map((v, k) => v * v * frame.m[1][k]), size = Math.hypot(...r.map((v, k) => v * frame.m[1][k]));
        const [p, q] = [a, b].map(({ x, z, soles }) => { const { frame, c } = soles[name], at = frame.at(c.map((v, k) => v + low[k] / size)); return [x + at[0], z + at[2]]; });
        far += Math.hypot(q[0] - p[0], q[1] - p[1]); a = b;
      }
      return far;
    }));
  }

  function choose(id) {
    now = storyOf(id);
    const story = now;
    return {
      duration: END, rest: 5.3,
      found: () => `${friends[id].name} takes ${story.way.steps.length} steps, there and back, and a foot that is down slides by ${Math.max(0.1, slid(story)).toFixed(1)} units at the most.`,
      keys: [[0.2, 'sits'], [0.92, 'leans'], [1.1, 'pushes'], [1.42, 'stands'], [2.45, 'walks'], [4, 'bends'], [4.5, 'lifts'], [5.3, 'turns'], [6, 'carries'], [7.4, 'lowers'], [7.7, 'sits'], [8.7, 'rests']],
    };
  }
  return { scene, seek, choose };
});
