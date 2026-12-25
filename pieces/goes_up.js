/*
 * Fifteen seconds for Yuda, YuanYuan, phy, Howdi and Terry, on a sheet of paper on the floor. A balloon drifts across it, and
 * the camera goes with the balloon: Yuda turns over in the air beside the string, YuanYuan bats it on, and phy takes hold of it.
 * phy goes up. Howdi hops after them, Yuda walks along below, YuanYuan can hardly look. phy lets go and comes down on their feet;
 * Terry gets up to wave the balloon off, and another one takes that paw along.
 * Whatever is in the air is on a `flight` or a `hold`, whoever is on foot is on a `walk`, and one camera sees floor and friends.
 */
Pieces.define('goes_up', { verb: 'play', cast: ['yuda', 'yuanyuan', 'phy', 'howdi', 'terry'] }, ({ host, filmed }) => {
  const { track, steady, during, layer, moods, blinks, walk, flight, hold, relay, gaze, EASE } = PhyFriends.motion, { loosen } = PhyFriends.physics, { quat, clamp, mix, smooth, add } = PhyFriends.space;
  const DURATION = 14.8;
  const LEAPS = 2.35, BATS = 3.95, GRABS = 5.5, LETS = 8.9, TAKEN = 11.35; // Yuda leaps, YuanYuan bats at the string, phy has it, phy no longer has it, and Terry has another.

  const CHIN = 6; // Degrees that everybody holds the head up, since the camera looks down on them.
  const both = (arm) => ({ L: arm, R: arm });
  /** The turn of the head of somebody at `me`, whose body faces `yaw`, from [time, whom, share] keys: the look goes from each to the next. */
  const watch = (t, me, yaw, ...list) => {
    let now = { yaw: 0, pitch: CHIN };
    for (const [from, whom, share = 1] of list) {
      const k = smooth(from, from + 0.3, t);
      if (!k) break;
      const look = whom ? gaze(me, whom(t - 0.1), yaw, { most: 33 }) : { yaw: 0, pitch: 0 };
      now = { yaw: mix(now.yaw, look.yaw * share, k), pitch: mix(now.pitch, CHIN + look.pitch * share, k) };
    }
    return now;
  };

  /** All that somebody does of their own accord: what the hands and the eyes are at, what they feel, and their blinks. A movement has to know, for a face weighs something too. */
  const lives = (one) => (t) => layer(one.act(t), one.feels(t), { blink: blinks(t, ...one.blinks) });

  // ---- The balloon, and where everybody is for those who look at them

  /** The way of the end of its string, from which the place it is taken at is taken off: it comes in from the left, down to YuanYuan, and is batted on to phy; and then it has phy. */
  const drifts = steady(track([-0.5, [-980, 420, 30]], [1.1, [-740, 366, 40], 'line'], [2.3, [-590, 350, 60], 'line'], [2.9, [-480, 300, 60], 'line'], [3.45, [-420, 206, 60], 'line'], [BATS, [-384, 160, 62], 'line'], [BATS + 0.35, [-262, 170, 110], 'line'], [4.6, [-226, 184, 150], 'line'], [5, [-186, 206, 190], 'line'],
    [GRABS, [-123, 192, 214], 'line'], [6, [-119, 214, 214], 'line'], [7.1, [-60, 380, 214], 'line'], [8, [-40, 462, 214], 'line'], [9.4, [-120, 480, 214], 'line'], [12, [-120, 480, 214], 'line']), 0.2);
  const gone = (s) => [-46 * s, 420 * (s - 0.35 * (1 - Math.exp(-s / 0.35))), 0]; // Without phy, up it goes.
  /** Where it is, to within a hand's breadth: near enough to look at. */
  const balloon = (t) => add(drifts(Math.min(t, LETS)), gone(Math.max(0, t - LETS)));
  const comes = steady(track([8.6, [420, 560, -40]], [10.2, [250, 350, -20], 'line'], [TAKEN, [0, 0, 0], 'line'], [TAKEN + 0.6, [2, 20, 0], 'line'], [13, [-14, 116, 0], 'line'], [15.4, [-50, 286, 0], 'line'], [17, [-50, 330, 0], 'line']), 0.35), other = (t) => add(comes(t), comes(TAKEN), -1); // The second one, from where Terry takes it.

  const seenAt = ([x, up, z]) => ({ x, up, z }), theBalloon = (t) => seenAt(add(balloon(t), [0, 130, 0])), theString = (t) => seenAt(balloon(t));
  const add2 = (p, up) => ({ ...p, up: p.up + up });
  const yudaAt = (t) => ({ x: track([LEAPS, -650], [LEAPS + 0.8, -588, 'line'])(t), up: 190 + 180 * during(t, LEAPS, LEAPS + 0.8, 0.35), z: 30 });
  const phyAt = (t) => (t < GRABS ? { x: 10, up: 150, z: 150 } : t < LETS ? seenAt(add(balloon(t), [100, 0, 0])) : { x: 0, up: mix(480, 190, EASE.in(clamp((t - LETS) / 0.5, 0, 1))), z: 190 });
  const terryAt = (t) => ({ x: 634, up: 170 + Math.max(0, other(t)[1]) * smooth(TAKEN, TAKEN + 0.1, t), z: 10 });
  const the = (x, up, z) => () => ({ x, up, z }), reader = the(0, 170, 900);

  // ---- Yuda: up, over, and past it

  const yuda = {
    act(t) {
      const look = watch(t, { x: -640, up: 190, z: 20 }, 20, [0.25, theBalloon], [LEAPS - 0.2, theBalloon, 0.6], [LEAPS + 0.05, null], [3.5, theBalloon], [4.6, phyAt], [11.7, theBalloon], [13, terryAt]);
      return { head: look, arms: { L: { to: [96, 26, 30], k: during(t, LEAPS - 0.02, LEAPS + 1, 0.18) }, R: { to: [98, 20, 24], k: during(t, LEAPS - 0.1, LEAPS + 1.05, 0.16) } } };
    },
    feels: (t) => moods(t, [[-1, 'plain'], [0.45, 'curious'], [1.5, 'plain'], [LEAPS + 0.95, 'pleased'], [4.7, 'plain'], [6.5, 'surprised'], [7.6, 'plain'], [9.7, 'happy'], [11, 'plain'], [13.05, 'surprised']], -1),
    blinks: [0.2, 1.9, 4.4, 6.1, 8.4, 11.6],
  };
  yuda.moves = relay(
    [-1, walk('yuda', [[0, { x: -705, z: -20, yaw: 22, sits: true }], [0.45, {}], [1.3, { sits: false }], [1.95, { x: -650, z: 30, yaw: 16 }]], { act: lives(yuda) })],
    [1.95, flight('yuda', { at: LEAPS, from: [-650, 30], to: [-588, 30], rise: 190, yaw: 16, spin: [[0.12, 0.2, 1], 360], shape: { legs: { L: [10, -14, 14, -6], R: [14, -8, 6, -14] } }, act: lives(yuda) })],
    [4.4, walk('yuda', [[0, { x: -588, z: 30, yaw: 16 }], [6.9, {}], [7.8, { x: -586, z: 80, yaw: 22 }]], { act: lives(yuda) })],
  );

  // ---- YuanYuan: a paw is enough

  const yuanyuan = {
    act(t) {
      const look = watch(t, { x: -285, up: 150, z: -30 }, 10, [0.7, theBalloon], [1.2, yudaAt], [3.3, theString], [GRABS, phyAt], [10.8, theBalloon], [12.7, terryAt]);
      const bat = during(t, BATS - 0.62, BATS + 0.42, 0.2), hit = smooth(BATS - 0.14, BATS, t), hides = during(t, 6.5, 8.7, 0.24), [x, up, z] = drifts(t);
      const string = [clamp(-282 - x, 16, 102), 186 - up - 16, clamp(z + 10, 40, 100)]; // As near to it as a paw goes.
      return { head: look, lean: { yaw: 16 * bat * (smooth(BATS, BATS + 0.3, t) - 0.4), pitch: -5 * bat }, arms: { R: { to: [100, -14, 34].map((v, i) => mix(v, string[i], hit)), k: bat }, L: { to: 'cheeks', k: hides } } };
    },
    feels: (t) => moods(t, [[-1, 'plain'], [LEAPS + 0.35, 'surprised'], [3.2, 'plain'], [BATS + 0.1, 'pleased'], [5.4, 'plain'], [6.4, 'surprised'], [9.55, 'laugh'], [10.6, 'plain'], [12.8, 'curious']], 1),
    blinks: [0.9, 3.35, 5.2, 7.9, 11.5],
  };
  yuanyuan.moves = walk('yuanyuan', [[0, { x: -285, z: -30, yaw: 10, sits: true }], [2.7, {}], [3.5, { sits: false }]], { act: lives(yuanyuan) });

  // ---- Howdi: after them, twice, and then he has to sit down

  const howdi = {
    act(t) {
      const look = watch(t, { x: 305, up: 170, z: -20 }, -16, [0.9, yudaAt], [3.5, theString], [4.7, phyAt], [10.9, theBalloon], [12.9, terryAt]);
      const up = Math.max(during(t, 7.5, 7.98, 0.12), during(t, 8.3, 8.98, 0.12));
      return { head: look, arms: both({ to: [90, 26, 30], k: up }) };
    },
    feels: (t) => moods(t, [[-1, 'plain'], [LEAPS + 0.5, 'surprised'], [3.3, 'plain'], [4.4, 'curious'], [5.4, 'plain'], [6.05, 'surprised'], [6.9, 'plain'], [9.4, 'surprised'], [10.5, 'pleased'], [11.6, 'plain'], [13, 'happy']], 1),
    blinks: [0.5, 1.7, 3.8, 5.7, 7, 10.3, 12.4],
  };
  howdi.moves = relay(
    [-1, walk('howdi', [[0, { x: 305, z: -30, yaw: -16, sits: true }], [6.2, {}], [7.05, { sits: false }]], { act: lives(howdi) })],
    [7.08, flight('howdi', { at: 7.5, from: [299, -11], to: [299, -11], rise: 44, yaw: -16, act: lives(howdi) })],
    [7.94, flight('howdi', { at: 8.34, from: [299, -11], to: [299, -11], rise: 96, yaw: -16, act: lives(howdi) })],
    [9.3, walk('howdi', [[0, { x: 299, z: -11, yaw: -16 }], [9.42, {}], [10.12, { sits: true }]], { act: lives(howdi) })],
  );

  // ---- Terry: gets up last, to wave

  const terry = {
    act(t) {
      const look = watch(t, { x: 634, up: 150, z: 0 }, -22, [1.3, yudaAt], [3.6, theString], [4.9, phyAt], [10.1, theBalloon], [TAKEN + 0.2, (t) => ({ x: 750, up: 420 + other(t)[1], z: 80 })], [TAKEN + 1.3, the(634, -200, 500)], [TAKEN + 2.2, reader]);
      const waves = during(t, 9.75, TAKEN + 0.3, 0.25);
      return { head: look, arms: { L: { to: [102 + 8 * Math.sin(t * 13), -2 + 4 * Math.cos(t * 13), 28], k: waves }, R: { to: [84, 88, 14], k: smooth(TAKEN + 0.2, TAKEN + 0.5, t) } } };
    },
    feels: (t) => moods(t, [[-1, 'plain'], [LEAPS + 0.6, 'surprised'], [3.5, 'plain'], [6.6, 'surprised'], [7.5, 'plain'], [9.7, 'happy'], [11, 'plain'], [TAKEN + 0.3, 'surprised'], [TAKEN + 2.1, 'pleased']], 1),
    blinks: [1.1, 3.3, 5, 7.7, 9.2, 11.1],
  };
  terry.held = hold('terry', { hand: 'L', at: TAKEN, lets: Infinity, x: 634, z: 24, yaw: 6, drift: other, act: lives(terry) });
  terry.moves = relay([-1, walk('terry', [[0, { x: 634, z: 0, yaw: -22, sits: true }], [8.3, {}], [9.2, { sits: false }], [9.9, { x: 634, z: 24, yaw: 6 }]], { act: lives(terry) })], [TAKEN - 0.4, terry.held, 0.34]);

  // ---- phy: takes hold of it

  const phy = {
    act(t) {
      const look = watch(t, { x: 0, up: 180, z: 170 }, -8, [1.5, yudaAt], [3.1, theString], [LETS - 2.9, (t) => add2(theString(t), 200), 0.7], [6.8, the(0, -320, 500)], [7.7, (t) => add2(theString(t), 180), 0.8], [LETS + 0.05, the(0, -200, 500)], [9.9, reader], [10.7, theBalloon], [12.05, terryAt, 0.6]);
      return { head: look, arms: { L: { to: [90, 84, 14], k: during(t, 6, LETS + 0.1, 0.3) } } };
    },
    feels: (t) => moods(t, [[-1, 'plain'], [LEAPS + 0.42, 'surprised'], [3.2, 'curious'], [4.3, 'plain'], [6.02, 'surprised'], [7.3, 'pleased'], [LETS + 0.02, 'surprised'], [9.8, 'laugh'], [10.8, 'plain'], [12.1, 'curious'], [13, 'surprised']], 1),
    blinks: [1.3, 3.9, 5.05, 7.6, 10.75, 11.9],
  };
  phy.held = hold('phy', { hand: 'R', at: GRABS, lets: LETS, x: -15, z: 190, yaw: -8, drift: (t) => add(drifts(t), drifts(GRABS), -1), act: (t) => (t > GRABS ? lives(phy)(t) : { ...lives(phy)(t), head: { yaw: -14, pitch: 10 } }) });
  phy.moves = relay(
    [-1, walk('phy', [[0, { x: 45, z: 40, yaw: -12, sits: true }], [3.1, {}], [3.95, { sits: false }], [4.95, { x: -15, z: 190, yaw: -8 }]], { act: lives(phy) })],
    [4.98, phy.held],
    [10.6, walk('phy', [[0, { x: phy.held.to[0], z: phy.held.to[1], yaw: -8 }], [12.1, {}], [12.8, { yaw: 24 }]], { act: lives(phy) })],
  );

  // ---- The set

  const cast = { yuda, yuanyuan, phy, howdi, terry };
  for (const [id, one] of Object.entries(cast)) one.loose = loosen(id, one.moves, id === 'terry' ? { give: 1.15 } : {});
  /** Somebody at a time, as an actor. */
  const taken = (one, t) => { const actor = one.moves(t); return { ...actor, pose: layer(actor.pose, one.loose(t)) }; };
  /** A balloon as an actor, from where its string ends, whom it has between two moments, and its colour. */
  function aloft(t, end, id, hand, from, to, fill) {
    const s = Math.max(0, t - to), taut = smooth(from, from + 0.25, t) * (1 - smooth(0, 0.2, s)), friend = PhyFriends.balloon({ fill, long: 112, slack: (1 - taut) * (5 + 3 * Math.sin(t * 5)) }), pose = { roll: (1 - taut) * 6 * Math.sin(t * 2.6) };
    return t >= from && t <= to ? { friend, pose, on: [id, hand] } : { friend, pose, ...seenAt(end), over: 1, floor: null };
  }

  /** The camera goes with the balloon: [x, up, z] of what it looks at, how close, and from where. */
  const shots = steady(track([0, [-14, 262, 0, 0.77, 11, 15]], [0.6, [-24, 262, 0, 0.78, 10, 15]], [2, [-590, 268, 0, 1.12, 6, 14]], [3.1, [-540, 268, 0, 1.14, 2, 14]], [4, [-250, 190, 60, 1.6, -4, 15]], [5.1, [-44, 200, 190, 1.54, -8, 14]], [5.95, [-36, 206, 190, 1.54, -10, 13]],
    [7.3, [46, 330, 0, 0.84, -6, 12]], [8.8, [48, 330, 0, 0.86, 2, 12]], [9.7, [100, 206, 100, 1.4, 6, 15]], [10.6, [130, 206, 100, 1.4, 8, 15]], [11.7, [420, 232, 60, 1.34, 10, 14]], [12.2, [420, 240, 60, 1.34, 10, 14]], [13.3, [34, 272, 0, 0.85, 2, 13]], [16, [34, 272, 0, 0.85, 0, 13]]), 0.5);

  const scene = new PhyFriends.Scene(host, { width: 1280, height: 720, rule: 360, unit: 1, label: 'A balloon drifts over five friends. Yuda turns over in the air beside it, YuanYuan bats at it, and phy takes hold of it and is carried off. Howdi hops after them. phy lets go, and another balloon carries Terry off' });
  scene.paper = { x: [-880, 860], z: [-230, 400], every: 54, margin: -790 };

  const [said, roll] = ['said hand', 'roll'].map((className) => host.appendChild(Object.assign(document.createElement('div'), { className })));
  const look = (t) => { const [x, up, z, zoom, yaw, pitch] = shots(t); scene.camera = { x, up, z, zoom, yaw, pitch }; };
  function seek(t) {
    look(t);
    const actors = Object.fromEntries(Object.entries(cast).map(([id, one]) => [id, taken(one, t)]));
    actors.balloon = aloft(t, add(phy.held.held(Math.min(t, phy.held.lets)), gone(Math.max(0, t - phy.held.lets))), 'phy', 'handR', GRABS, phy.held.lets, '#e58a72');
    if (t > 9) actors.other = aloft(t, add(terry.held.held(TAKEN), other(t)), 'terry', 'handL', TAKEN, 99, '#8fb0a0');
    scene.draw(actors);
    roll.style.opacity = smooth(13.45, 13.85, t).toFixed(2);
    const words = t < 3 ? (filmed ? ['phy goes up', 1 - smooth(1.1, 1.6, t)] : ['', 0]) : ['so does Terry', smooth(13, 13.4, t)]; // The page has the first line as its title.
    if (said.textContent !== words[0]) said.textContent = words[0];
    said.style.opacity = words[1].toFixed(2);
  }

  look(DURATION); // The names go under the friends as they are at the end.
  roll.innerHTML = Object.entries(cast).map(([id, one]) => { const { x, z } = one.moves(DURATION), at = scene.at({ x: id === 'terry' ? 634 : x, z: 0 }); return `<span style="left: ${(at.x / 12.8).toFixed(2)}%; top: 90.5%"><b class="hand">${PhyFriends.cast.friends[id].name}</b>${Pieces.handle(id)}</span>`; }).join('');

  return {
    scene, seek, cast, taken, duration: DURATION, rest: 7.6,
    keys: [[0.1, 'five on a sheet'], [2.7, 'Yuda goes over'], [BATS, 'YuanYuan bats at it'], [5.7, 'phy has it'], [7.2, 'phy goes up'], [8.6, 'Howdi hops'], [9.4, 'phy comes down'], [12, 'Terry has another'], [14.4, 'and so does Terry']],
  };
});
