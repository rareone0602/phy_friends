/*
 * "phy has friends round": eighteen seconds, one sheet of paper, one camera over it, no cuts.
 *
 * The one idea: the rule everybody stands on is a string. Whoever plucks it or lands on it sets it going, and it
 * carries everybody else. The one prop is the pencil the sheet is drawn with, and it changes hands twice.
 *
 *   act 1   0.0 to 4.0   The title, whole. phy trots by under it, pencil in hand, and Howdi bounds after. Terry, Yuda and
 *                        YuanYuan come in from the right, and all say hello. Howdi's landing hums: he looks down.
 *   act 2   4.0 to 9.1   Howdi pinches the rule, draws it up and lets go. The wave runs along and lifts everybody in turn. So
 *                        he makes a trampoline of it: a jump, a somersault, and his landing throws all of them into the
 *                        air, each with a turn of its own. phy's pencil flies off, and Howdi catches it.
 *   act 3   9.1 to 12.9  He shades the night in with it, and leaves out a moon. Claude hops in from the dark beside him, and raises
 *                        its arms in greeting; he waves back, and phy is fond of the pair.
 *   act 4  12.9 to 18.0  He turns the pencil round and rubs the night out, and tosses it back to phy, who writes the names.
 *                        All six land a hop together, are bounced once more, and wave.
 *
 * Who may do what (characters/cast.js, FWIENDS.md): Howdi, Terry, Yuda, YuanYuan and Claude are strangers to one another, so
 * they keep a strip of paper between them and never pass; phy, who knows everybody, stands between Howdi and Terry.
 * Nobody touches, nobody is laughed at and nobody is frightened: the string is fun. The pencil goes only between Howdi and
 * phy, through the air. Only phy looks fond. Claude smiles only to greet. Only phy writes: the title and the names.
 * `tools/render.py` measures the strip between strangers in every frame, through `film.scene`.
 *
 * Everything is measured in the friends' units: x to the right, up from the rule.
 */
Pieces.define('friends_round', { verb: 'play', cast: ['phy', 'howdi', 'terry', 'yuda', 'yuanyuan', 'claude'], light: 'own' }, ({ host }) => {
  const { quat, clamp, mix, smooth, Frame } = PhyFriends.space;
  const { track, poses, during, layer, gait, gaze, moods, blinks, arc } = PhyFriends.motion, { loosen } = PhyFriends.physics;
  const { MIDDLE, WAIST } = PhyFriends.PIVOTS;
  const DURATION = 18, WIDE = 1280, HIGH = 720, RULE = 575, L = 54; // Units between two rules.
  const DAY = { paper: '#fbf9f3', rule: '#cfdbe8', margin: '#e6aaa3', ink: '#3d3c39' }, NIGHT = { paper: '#3d3c39', rule: '#56636f', ink: '#d8d2c4' };
  const AT = { claude: -1045, howdi: -680, phy: -340, terry: 0, yuda: 350, yuanyuan: 712 }; // Where each has its place.

  PhyFriends.define('long pencil', { // Its rubber is at the origin and its point straight above.
    ground: 0, body: null, eyes: null, blush: null,
    palette: { fur: '#f2bd45', rubber: '#ec9a9f', band: '#a9afba', wood: '#ecd5b0', lead: '#4a4550' },
    head: { c: [0, -5, 0], r: [10, 9, 10], cheeks: 0, muzzle: 0, fill: 'rubber' },
    extras: [{ on: 'head', path: [[0, -12, 0], [0, -60, 0], [0, -138, 0], [0, -176, 0]], r: [10, 10, 10, 1.5], fill: 'fur', key: 120, zones: [{ from: 0, to: 0.1, fill: 'band' }, { from: 0.77, to: 1, fill: 'wood' }, { from: 0.93, to: 1, fill: 'lead' }] }],
  });
  const GRIP = [0, -88, 0]; // It is held by the middle, so either end is as good.
  const THROW = { first: 7.9, second: 14.16 }, CATCH = { first: 8.72, second: 14.68 }; // The string flings it from phy to Howdi, and he tosses it back.

  // ---- The string: how far the rule is from straight, up being more than 0

  const PLUCK = { at: 5, x: AT.howdi + 82, high: 80 }; // Howdi's own.
  const PLUCKS = [ // When, where and how far it is struck, how fast that runs along it, how far it carries, and whether all of it is struck at once.
    { at: 3.2, x: AT.howdi, by: 13 }, { at: PLUCK.at, x: PLUCK.x, by: 38, speed: 1500, reach: 2600 },
    { at: 6.5, x: AT.howdi, by: 26, reach: 1500 }, { at: 7.62, x: AT.howdi, by: 50, reach: 2200 },
    { at: 11.02, x: -1412, by: 11 }, { at: 11.34, x: -1237, by: 11 }, { at: 11.66, x: AT.claude, by: 14 },
    { at: 16.1, x: -170, by: 30, whole: true, reach: 2600 },
  ];
  const [HELLO, WAVE, JUMP, BOOM, , , , LAST] = PLUCKS;
  /** How long a pluck takes to come to x. */
  const delay = (x, { x: from, speed = 2600, whole }) => (whole ? 0 : Math.abs(x - from) / speed);
  /** Drawn up between finger and thumb: tight from Howdi's own foot, and away to phy's. */
  const pinched = (t) => (t < PLUCK.at ? PLUCK.high * smooth(4.56, 4.92, t) : 0);
  function string(x, t) {
    let y = pinched(t) * clamp(1 - (x < PLUCK.x ? (PLUCK.x - x) / 46 : (x - PLUCK.x) / 220), 0, 1);
    for (const pluck of PLUCKS) {
      const s = t - pluck.at - delay(x, pluck);
      if (s > 0 && s < 3) y -= pluck.by * Math.sin(s * 2 * Math.PI * 4.4) * Math.exp(-s / 0.4) * Math.exp(-Math.abs(x - pluck.x) / (pluck.reach || 900));
    }
    return y;
  }
  /** How hard it is singing, from 0 to 1: it is drawn thicker and bluer for it, a small pluck too. */
  const singing = (t) => clamp(PLUCKS.reduce((sum, { at, by }) => sum + (0.4 + by / 50) * smooth(at, at + 0.06, t) * Math.exp(-Math.max(0, t - at) / 0.6), 0.6 * pinched(t) / PLUCK.high), 0, 1);
  /** How high somebody is who is `up` off the string: it carries whoever stands on it, and lets go within 20 units. */
  const onRule = (x, up, t) => up + string(x, t) * (1 - clamp(up / 20, 0, 1));
  /** When a pluck throws whoever is at x into the air, and for how long. */
  const thrown = (x, pluck, long, late = 0.08) => { const a = pluck.at + delay(x, pluck) + late; return [a, a + long]; };
  /** Everybody falls alike, so how high one goes is how long one is up. */
  const height = (t, [a, b]) => arc(t, a, b, 300 * (b - a) ** 2);

  // ---- Pieces of acting

  const both = (p) => ({ L: p, R: p });
  const STAR = { arms: both([98, 20, 10]), legs: { L: [22, -6, 0, -26], R: [22, -6, 0, -26] }, head: { pitch: 8 }, crouch: -5 };
  const TUCK = { arms: both([40, 104, 44]), legs: { L: [-2, -30, 26, 10], R: [2, -26, 22, 10] }, head: { pitch: -14 } };
  const TWIRL = { arms: { L: [34, 74, 44], R: [94, 14, 14] }, legs: { L: [-2, -26, 20, -8], R: [0, 4, -8, -30] }, head: { pitch: 4 } };
  const READY = { crouch: 26, lean: { pitch: -19 }, arms: both([54, 98, -36]), head: { pitch: 17 } };
  const LAUNCH = { crouch: -9, lean: { pitch: 5 }, arms: both([72, 20, 26]), legs: { L: [0, 8, -10, -30], R: [0, 8, -4, -30] }, head: { pitch: 8 } };
  const REACH = { arms: both([86, 62, 10]), legs: { L: [2, 5, 9, 8], R: [2, 5, 0, 8] } };
  const LANDING = { crouch: 28, lean: { pitch: -13 }, arms: both([86, 84, 10]), legs: both([7, 0, 0]), head: { pitch: 7 } };
  /** Somebody thrown up by the string: no run-up, and `shape` in the air. */
  const tossed = ([a, b], shape) => poses([a - 0.14, {}], [a - 0.03, { crouch: 16 }], [a + 0.07, LAUNCH], [a + 0.25, shape], [b - 0.25, shape], [b - 0.04, REACH], [b + 0.08, LANDING], [b + 0.42, {}]);
  /** A small lift: feet dangling and hands up, as far as it goes. */
  const lifted = (up) => { const k = smooth(4, 34, up); return k > 0 ? { arms: both({ to: [90, 46, 8], k }), legs: both([7 * k, 0, 0, -22 * k]), crouch: -4 * k } : {}; };
  /** A raised hand that waves, `k` of the way up. */
  const wave = (t, k, late = 0) => ({ to: [98 + 9 * Math.sin(t * 16 + late), 12 - 5 * Math.cos(t * 16 + late), 16], k });
  const breathing = (t, late) => ({ breath: Math.round(Math.sin(t * 2.6 + late) * 4) / 4 }); // In steps too small to see, so that whoever is still is not drawn again.
  /** What moves less than can be seen stands still. */
  const steady = (v) => (typeof v === 'number' ? Math.round(v * 4) / 4 : Array.isArray(v) ? v.map(steady) : Object.fromEntries(Object.entries(v).map(([key, part]) => [key, steady(part)])));
  const LATE = 0.11; // Seconds by which a look follows what it follows.
  /** The head's turn towards the first of [until, whom] that is still to end. Each look crosses into the next over a quarter of a second. */
  const attend = (from, t, yaw, list, k = 1) => list.reduce((head, [until, whom], i) => {
    const share = k * (i ? smooth(list[i - 1][0] - 0.13, list[i - 1][0] + 0.13, t) : 1) * (1 - smooth(until - 0.13, until + 0.13, t));
    if (!whom || !share) return head;
    const look = gaze(from, whom(t - LATE), yaw, { most: 36, open: 330 });
    return { yaw: head.yaw + share * look.yaw, pitch: head.pitch + share * look.pitch };
  }, { yaw: 0, pitch: 0 });
  /** The trunk of somebody in a pose: `at` puts a point of their own in the picture, and `of` takes one back. */
  const trunk = ({ q, lean = {}, crouch = 0 }) => new Frame().child(q, MIDDLE).child(lean, WAIST, [0, crouch, 0]);

  // What there is to look at.
  const MOON = { x: -512, up: 478 };
  const to = (id) => (t) => CAST[id].way(t);
  const moon = () => ({ ...MOON, z: -160 });
  const down = (x) => () => ({ x: x + 50, up: -260, z: 60 }); // The string, for somebody at x.
  const ripple = (t) => ({ x: Math.min(900, PLUCK.x + Math.max(0, t - PLUCK.at) * 1500), up: -40, z: 60 }); // Howdi's wave, on its way.
  const flying = (t) => { const { x, up } = pencilAt(t); return { x, up: up - 100, z: 40 }; };

  /**
   * A friend, from what is its own: `x`, `yaw`, `airs` ([from, to] of each time it is off the string), a `spin` of [from, to,
   * axis, degrees] about an axis of its own, `steps(t)` for how it comes in, `looks`, `moods`, `blinks`, and `acts(t)`, the poses laid on top.
   */
  function friend(id, { x, yaw, airs, spin, steps = () => ({ up: 0 }), stand = () => 1, looks, feels, side = () => 1, shuts, late = 0, acts, loose }) {
    const turning = spin && track([spin[0], 0], [spin[1], spin[3]]), hung = loosen(id, (t) => self.way(t), loose);
    const self = {
      way(t) {
        const at = x(t), up = airs.reduce((sum, air) => sum + height(t, air), steps(t).up), q = quat.from({ yaw: yaw(t) });
        return { x: at, z: 0, up: onRule(at, up, t), floor: string(at, t), q: spin ? quat.mul(q, quat.about(spin[2], turning(t))) : q };
      },
      /** The pose but for the face, and for what hangs loose. */
      body(t, { q } = self.way(t)) { const { up, ...walk } = steps(t); return layer({ stand: stand(t), ...breathing(t, late * 20) }, walk, ...acts(t), { q }); },
      pose(t) {
        const way = self.way(t), still = spin ? 1 - during(t, spin[0] - 0.1, spin[1] + 0.1, 0.16) : 1;
        return layer(self.body(t, way), steady(hung(t)), { head: steady(attend(way, t, yaw(t), looks, still)), blink: blinks(t, ...shuts) }, moods(t, feels, side(t)));
      },
    };
    return self;
  }

  // ---- The finale, which all six do alike: down, up, each a little `late`, down together, bounced once more, and a wave

  const hop = (late) => [15.56 + late, LAST.at], again = [LAST.at + 0.1, LAST.at + 0.42];
  const bow = (late) => poses([15.16 + late, {}], [15.44 + late, READY], [15.6 + late, LAUNCH], [15.76 + late, STAR], [15.92, STAR], [16.07, REACH], [16.18, LANDING], [16.34, STAR], [16.6, {}]);

  // ---- Howdi, whose string it is

  const howdi = (() => {
    const x = track([0, -1625], [2.28, -770, 'line'], [2.76, AT.howdi, 'out']);
    const yaw = track([2.2, 74], [2.68, 6], [4.15, 6], [4.5, 20], [5.05, 18], [5.45, 24], [5.8, 0], [8.7, 0], [9.0, 16], [10.95, 16], [11.32, -26], [12.78, -22], [13.05, 16], [14.7, 14], [15.1, 0]);
    const bound = [1.04, 1.5], arrive = [2.86, 3.2], jump = [5.96, 6.5], high = [6.6, 7.62], caught = [7.74, 8.64];
    const airs = [bound, arrive, jump, high, caught, hop(0.03), again];
    const steps = (t) => gait(x(t), { stride: 205, down: 0.34, bounce: 32, lift: 24, share: during(t, -1, 2.6, 0.3) * (1 - during(t, bound[0] - 0.08, bound[1] + 0.12, 0.12)) });
    const leaps = poses([0.9, {}], [1.06, LAUNCH], [1.2, STAR], [1.38, STAR], [1.5, REACH], [1.6, { crouch: 14 }], [1.84, {}], [2.62, {}], [2.8, { crouch: 20 }], [2.92, LAUNCH], [3.02, STAR], [3.14, REACH], [3.27, LANDING], [3.56, {}],
      [5.56, {}], [5.84, READY], [5.99, LAUNCH], [6.16, STAR], [6.34, STAR], [6.47, REACH], [6.55, LANDING], [6.64, LAUNCH], [6.86, TUCK], [7.3, TUCK], [7.58, REACH], [7.68, LANDING], [7.78, LAUNCH], [7.98, STAR], [8.42, STAR], [8.61, REACH], [8.72, LANDING], [9.1, {}]);
    const skid = poses([2.2, {}], [2.42, { lean: { pitch: 15 }, crouch: 9 }], [2.62, { lean: { pitch: 9 }, crouch: 9 }], [2.8, {}]);
    const stoop = poses([4.1, {}], [4.5, { crouch: 34, lean: { pitch: -15, roll: 13 }, head: { pitch: 6, roll: -6 } }], [4.94, { crouch: 24, lean: { pitch: -8, roll: 9 }, head: { pitch: 8, roll: -4 } }], [5.14, { crouch: -6, lean: { pitch: 3, roll: -4 } }], [5.5, {}]);
    /** The hand with the pencil, from the catch to the toss: held out to be looked at, going to and fro over the sky, at rest, waving. */
    const scribbling = (t) => during(t, 9.46, 10.72, 0.16) + during(t, 13.02, 13.98, 0.14);
    const hand = track([8.2, [70, 40, 20]], [CATCH.first, [102, -8, 14]], [8.9, [100, 4, 22]], [9.18, [106, 14, 24]], [9.46, [102, -16, 12]], [10.74, [102, -14, 12]], [11.02, [106, 20, 20]], [12.78, [106, 20, 20]], [13.04, [102, -14, 12]], [13.94, [100, -10, 12]], [14.06, [86, 44, 26], 'in'], [THROW.second, [102, -14, 12], 'in'], [14.5, [92, 30, 16]]);
    const self = friend('howdi', {
      x, yaw, airs, spin: [6.68, 7.5, [1, 0.06, 0.05], -360], steps, late: 0.32, side: (t) => (t < 8.7 ? 1 : -1), loose: { give: 0.9 },
      looks: [[2.5, to('phy')], [3.38, null], [4.0, down(AT.howdi)], [5.02, down(PLUCK.x - 30)], [5.62, ripple], [8.05, null], [9.5, flying], [10.7, flying], [11.05, moon], [12.86, to('claude')], [14.1, flying], [14.72, to('phy')], [99, null]],
      feels: [[-1, 'happy'], [3.36, 'curious'], [4.24, 'plain'], [5.03, 'happy'], [8.8, 'curious'], [9.38, 'happy'], [11.06, 'surprised'], [11.56, 'happy'], [12.86, 'plain'], [13.12, 'happy']],
      shuts: [4.3, 8.86, 10.86, 14.8, 17.62],
      acts(t) {
        const list = [leaps(t), skid(t), stoop(t), bow(0.03)(t)], base = { q: self.way(t).q, lean: stoop(t).lean, crouch: stoop(t).crouch };
        const pinch = smooth(4.3, 4.54, t) * (1 - smooth(PLUCK.at, PLUCK.at + 0.07, t));
        if (pinch > 0) list.push({ arms: { L: { to: trunk(base).of([PLUCK.x - x(t), 180 - pinched(t), 36]), k: pinch } } });
        const hold = smooth(8.34, CATCH.first - 0.05, t) * (1 - smooth(THROW.second + 0.04, 14.6, t)), s = scribbling(t), go = 26 * s * Math.sin((t - 9.46) * 2 * Math.PI * 4.6), greet = during(t, 11.62, 12.8, 0.18);
        if (hold > 0) list.push({ arms: { L: { to: [hand(t)[0] + 0.766 * go, hand(t)[1] - 0.643 * go, hand(t)[2]], k: hold } }, lean: { roll: 0.12 * go }, head: { roll: 0.1 * go } });
        if (s > 0 || greet > 0) list.push({ arms: { R: greet > 0 ? wave(t, greet) : { to: [66, 82, 24], k: s } } });
        const bye = smooth(16.52, 16.7, t);
        if (bye > 0) list.push({ arms: { L: wave(t, bye), R: wave(t, bye, 2.4) } });
        return list;
      },
    });
    return self;
  })();

  // ---- phy, whose pencil it is

  const phy = (() => {
    const x = track([0, -1262], [2.1, -430, 'line'], [2.56, AT.phy, 'out']);
    const yaw = track([2.0, 74], [2.44, -4], [4.0, -4], [4.4, -22], [5.1, -18], [5.5, 0], [6.0, -14], [7.5, -10], [7.8, 0], [8.8, 0], [9.2, -20], [10.6, -18], [11.3, -26], [12.9, -24], [14.0, -20], [14.8, -8], [15.1, 0]);
    const airs = [thrown(AT.phy, WAVE, 0.42), thrown(AT.phy, JUMP, 0.38), thrown(AT.phy, BOOM, 0.95), hop(0), again];
    const steps = (t) => gait(x(t), { stride: 176, down: 0.38, bounce: 24, lift: 20, share: during(t, -1, 2.5, 0.28) });
    const twirl = tossed(airs[2], TWIRL);
    const write = (t) => during(t, 14.92, 15.42, 0.12);
    /** The hand with the pencil: carried, flung off by the string; and held out for it, writing, up for the hop. */
    const hand = track([2.1, [62, 78, 34]], [2.5, [88, 58, 26]], [7.7, [88, 58, 26]], [THROW.first, [102, -4, 14], 'in'], [8.3, [60, 80, 20]], [14.3, [70, 60, 20]], [CATCH.second, [104, -8, 14]], [14.94, [92, 96, 40]], [15.42, [92, 96, 40]], [15.7, [102, 6, 14]]);
    return friend('phy', {
      x, yaw, airs, spin: [airs[2][0] + 0.02, airs[2][1] - 0.06, [0.3, 1, 0.12], 360], steps, late: 0, side: (t) => (t < 8 ? 1 : -1), // Clear of the pencil.
      looks: [[2.45, null], [3.0, to('yuda')], [3.9, null], [5.1, to('howdi')], [5.7, down(AT.phy)], [7.7, to('howdi')], [8.75, null], [9.6, to('howdi')], [10.62, moon], [11.3, to('howdi')], [12.92, to('claude')], [14.0, to('howdi')], [14.8, flying], [15.36, down(AT.phy - 160)], [99, null]],
      feels: [[-1, 'happy'], [3.95, 'plain'], [4.62, 'curious'], [5.16, 'surprised'], [5.72, 'happy'], [6.1, 'plain'], [6.72, 'happy'], [9.2, 'plain'], [10.2, 'curious'], [10.7, 'happy'], [11.3, 'plain'], [12.0, 'fond'], [12.9, 'plain'], [14.62, 'happy'], [14.98, 'plain'], [15.5, 'happy']],
      shuts: [1.7, 4.2, 6.2, 9.3, 11.4, 13.2, 15.0, 17.7],
      acts(t) {
        const up = airs.slice(0, 2).reduce((sum, air) => sum + height(t, air), 0), list = [{ lean: { pitch: 12 * during(t, 2.08, 2.66, 0.2) } }, lifted(up), twirl(t), bow(0)(t)];
        const hold = (1 - smooth(THROW.first, THROW.first + 0.2, t)) + smooth(14.24, CATCH.second - 0.03, t), hello = during(t, 2.72, 3.82, 0.16) + smooth(16.52, 16.7, t), s = write(t), go = 13 * s * Math.sin((t - 14.92) * 2 * Math.PI * 5);
        if (hold > 0) list.push({ arms: { R: { to: [hand(t)[0] + go, hand(t)[1] - 0.3 * go, hand(t)[2]], k: hold } } });
        if (hello > 0) list.push({ arms: { L: wave(t, hello) } });
        return list;
      },
    });
  })();

  // ---- Those who come in from the right

  /** Hops along the rule on its seat: how far along, how high, and how far the landings press the body down. */
  const hops = (t, from, to, a, b, count, high) => {
    const u = clamp((t - from) / (to - from), 0, 1) * count, i = Math.min(count - 1, Math.floor(u)), f = u - i, g = clamp(f / 0.82, 0, 1);
    return { x: mix(a, b, (i + g) / count), up: 4 * g * (1 - g) * high, press: t > from && t < to ? Math.sin(clamp((f - 0.82) / 0.18, 0, 1) * Math.PI) : 0 };
  };
  /** They are carried by Howdi's wave, tried by his jump and thrown by his landing, each a little after the last, and do a trick of their own in the air. */
  function guest(id, { enter, there, facing, late, trick, shape, steps, ...more }) {
    const at = AT[id], big = thrown(at, BOOM, 0.95), airs = [thrown(at, WAVE, 0.42), thrown(at, JUMP, 0.38), big, hop(late), again], toss = tossed(big, shape);
    const lands = airs[0][0], greet = 9.9 + late, seen = 11.74 + late;
    return friend(id, {
      x: enter, airs, spin: [big[0] + 0.03, big[1] - 0.07, ...trick], steps, late,
      yaw: track([there - 0.3, -74], [there + 0.1, facing], [8.9, facing], [9.3, facing - 4], [11.6 + late, facing - 4], [11.95 + late, facing - 14], [14.6 + late, facing - 12], [15.1 + late, 0]),
      looks: [[4.3 + late, to('phy')], [lands - 0.16, to('howdi')], [lands + 0.5, down(at - 90)], [7.8, to('howdi')], [9.2, null], [10.16 + late, to('howdi')], [seen, moon], [13.0, to('claude')], [14.2, to('howdi')], [15.1 + late, to('phy')], [99, null]],
      feels: [[there, 'happy'], [4.0 + late, 'plain'], [lands - 0.06, 'surprised'], [lands + 0.52, 'happy'], [9.3 + late, 'plain'], [greet, 'curious'], [10.6 + late, 'happy'], [11.5 + late, 'plain'], [12.2 + late, 'happy'], [13.0 + late, 'plain'], [15.5, 'happy']],
      shuts: [there + 1.1, 9.5 + late, 11.3 + late, 13.4 + late, 14.9 + late, 17.55 + late],
      acts(t) {
        const up = airs.slice(0, 2).reduce((sum, air) => sum + height(t, air), 0), hello = during(t, there + 0.08, there + 0.85, 0.14) + during(t, 12.24 + late, 12.95 + late, 0.16), bye = smooth(16.52 + late, 16.7 + late, t);
        return [lifted(up), toss(t), bow(late)(t), hello > 0 ? { arms: { R: wave(t, hello, late * 9) } } : {}, bye > 0 ? { arms: { L: wave(t, bye, late * 9) } } : {}, ...(more.acts ? more.acts(t) : [])];
      },
      ...(({ acts, ...rest }) => rest)(more),
    });
  }
  const running = (x, there) => (t) => gait(-x(t), { stride: 215, down: 0.35, bounce: 28, lift: 22, share: during(t, -1, there, 0.24) });

  const bounding = (t) => hops(t, 0.9, 2.75, 1300, AT.terry, 5, 58);
  const terry = guest('terry', {
    enter: (t) => bounding(t).x, there: 2.75, facing: -10, late: 0.05, trick: [[1, 0, 0], 360], shape: TUCK, loose: { give: 1.15 },
    steps: (t) => { const { up, press } = bounding(t); return { up, crouch: 16 * press }; }, stand: track([14.75, 0], [15.05, 1]),
  });
  const yudaIn = track([1.3, 1560], [2.86, 455, 'line'], [3.16, AT.yuda, 'out']);
  const yuda = guest('yuda', { enter: yudaIn, there: 3.1, facing: -14, late: 0.1, trick: [[0.12, 1, 0.1], -360], shape: STAR, steps: running(yudaIn, 3.12) });
  const yuanyuanIn = track([1.5, 2040], [3.06, 822, 'line'], [3.35, AT.yuanyuan, 'out']);
  const yuanyuan = guest('yuanyuan', { enter: yuanyuanIn, there: 3.3, facing: -18, late: 0.17, trick: [[1, 0.1, 0.06], -360], shape: TUCK, steps: running(yuanyuanIn, 3.32) });

  const claude = { // It is a block: it hops whole. It raises its arms and smiles to greet, those in the scene and then the reader, and never else.
    hop: (t) => hops(t, 10.7, 11.66, -1587, AT.claude, 3, 62),
    yaw: track([10.7, 40], [11.62, 36], [11.86, 18], [14.6, 16], [15.1, 0]),
    way(t) { const { x, up } = claude.hop(t); return { x, z: 0, up: onRule(x, up + height(t, hop(0.06)) + height(t, again), t), floor: string(x, t) }; },
    pose(t) {
      const k = Math.max(during(t, 11.74, 12.9, 0.2), smooth(16.52, 16.7, t)), press = during(t, 15.2, 15.62, 0.16) + during(t, 16.07, 16.3, 0.09);
      return { yaw: this.yaw(t), squash: 0.12 * this.hop(t).press + 0.13 * press - 0.06 * during(t, 15.6, 15.82, 0.08), feel: 'happy', strength: k * (0.86 + 0.14 * Math.sin(t * 16)), ...breathing(t, 3), look: [0.4 * during(t, 10.6, 14.8, 0.3), 0], blink: blinks(t, 11.2, 13.3, 15.05, 17.65) };
    },
  };
  const CAST = { howdi, phy, terry, yuda, yuanyuan, claude };

  // ---- The pencil, in one hand, in the other, and in between

  /** Where a hand is in the set, for somebody whose pose is that of the moment `posed`. */
  function held(who, side, t, posed = t) {
    const { x, up } = who.way(t), pose = who.body(posed), [out, y, z] = pose.arms[side].to, [across, below] = trunk(pose).at([side === 'L' ? out : -out, y, z]);
    return { x: x + across, up: up + PhyFriends.GROUND.stand - below };
  }
  const ends = {}; // Where it is let go of and caught, each worked out once.
  const end = (name, who, side, t) => (ends[name] ||= held(who, side, t));
  const lean = track([0, -16], [2.1, -14], [2.5, -10], [THROW.first, -14, 'in'], [CATCH.first, 390, 'line'], [8.9, 384], [9.18, 384], [9.46, 398], [10.74, 398], [11.02, 388], [12.78, 388], [13.04, 578], [13.94, 578], [14.06, 562], [THROW.second, 592, 'in'], [CATCH.second, 1070, 'line'], [14.94, 926], [15.42, 926], [15.7, 1066]);
  const sway = (t) => (t < 2.5 ? 5 * Math.sin(t * 13) : 0) + 8 * during(t, 9.46, 10.72, 0.16) * Math.sin((t - 9.46) * 2 * Math.PI * 4.6 - 0.9) + 8 * during(t, 13.02, 13.98, 0.14) * Math.sin((t - 9.46) * 2 * Math.PI * 4.6 - 0.9) + 9 * during(t, 11.62, 12.8, 0.18) * Math.sin(t * 16);
  function pencilAt(t, posed = {}) {
    const fly = (from, to, a, b, loft) => { const u = clamp((t - a) / (b - a), 0, 1); return { x: mix(from.x, to.x, u), up: mix(from.up, to.up, u) + arc(t, a, b, loft) }; }; // Well over their heads.
    if (t < THROW.first) return held(phy, 'R', t, posed.phy);
    if (t < CATCH.first) return fly(end('flung', phy, 'R', THROW.first), end('caught', howdi, 'L', CATCH.first), THROW.first, CATCH.first, 400);
    if (t < THROW.second) return held(howdi, 'L', t, posed.howdi);
    if (t < CATCH.second) return fly(end('tossed', howdi, 'L', THROW.second), end('back', phy, 'R', CATCH.second), THROW.second, CATCH.second, 150);
    return held(phy, 'R', t, posed.phy);
  }

  // ---- The camera: the middle of what it sees, how far down the picture the rule is, and how near it is

  const FINALE = [-150, 408, 0.6];
  const camera = track([1.35, [-1128, 636, 0.92]], [2.95, [18, 592, 0.7]], [3.95, [18, 592, 0.7]], [4.55, [-640, 636, 1.24]], [4.98, [-640, 636, 1.27]], [5.75, [18, 600, 0.7]], [6.55, [18, 612, 0.7]], [9.0, [18, 612, 0.7]], [9.5, [-4, 612, 0.72]], [10.75, [-4, 612, 0.72]], [11.7, [-725, 646, 1.06]], [12.85, [-725, 646, 1.09]], [13.95, FINALE]);

  // ---- The sheet, by day and by night, on a canvas under the friends

  host.innerHTML = '<canvas></canvas><svg class="words" viewBox="0 0 1280 720" aria-hidden="true"></svg><div></div>';
  const [canvas, words, stage] = host.children, paper = canvas.getContext('2d'), night = document.createElement('canvas').getContext('2d');
  const scene = new PhyFriends.Scene(stage, { width: WIDE, height: HIGH, rule: RULE, label: 'phy, Howdi, Terry, Yuda and YuanYuan play on a ruled line that behaves like a string, Howdi shades in the night with a pencil, Claude joins them, and all six take a bow' });
  const crayon = scene.svg.querySelector('[filter]'), BOX = [-WIDE / 2, -HIGH / 2, WIDE, HIGH], cutout = new PhyFriends.paint.Pencil(scene.svg, `${scene.id}-night`); // By night the friends are cut out of paper, which takes a pencil of its own, ready from the start.
  cutout.defs = scene.svg.insertBefore(document.createElementNS('http://www.w3.org/2000/svg', 'defs'), scene.svg.firstChild);
  scene.pencil.set(WIDE, 0, BOX);
  cutout.set(WIDE, 2.4, BOX);
  const cord = scene.svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path')); // Over the friends' feet, which stand on it.
  cord.setAttribute('fill', 'none');

  const SLANT = -40, [ux, uy] = [Math.cos(SLANT * Math.PI / 180), -Math.sin(SLANT * Math.PI / 180)], APART = 18, LONG = 230; // The way of the pencil strokes; units between two, and along one.
  const HAND = { x: AT.howdi + 110, up: 240 }, SHADE = 9.52, RUB = 13.06; // The night comes out of Howdi's pencil, and goes back into it.
  const STROKES = [];
  for (let row = -140; row < 140; row++) for (let i = -14; i < 14; i++) {
    const along = (i + 0.37 * row % 1) * LONG, x = along * ux - row * APART * uy, up = along * uy + row * APART * ux;
    if (x > -1950 && x < 1200 && up > -520 && up < 1150) STROKES.push([x, up, Math.hypot(x - HAND.x, up - HAND.up), 0.035 * (1 + Math.sin(row * 7.3 + i * 12.9))]);
  }
  /** One going over with the pencil, `late` after the first: each stroke grows along its length and thickens until it meets the next. The rubber leaves the last of it as thin as it began. */
  function shading(ctx, t, late, seen) {
    ctx.fillStyle = NIGHT.paper;
    ctx.beginPath();
    for (const [x, up, far, odd] of STROKES) {
      if (x < seen.left - 160 || x > seen.right + 160 || up < seen.below - 130 || up > seen.above + 130) continue;
      const on = SHADE + late + far / 1500 + odd, off = RUB - late + 0.2 + far / 2600 + odd, k = smooth(on, on + 0.2, t) * (1 - smooth(off, off + 0.2, t));
      if (!k) continue;
      const from = -LONG / 2 - 44, to = from + (LONG + 88) * Math.min(1, 1.6 * k), half = APART * (0.1 + 0.8 * k * k);
      [[from, 0], [from + 26 * k, -half], [to - 26 * k, -half], [to, 0], [to - 26 * k, half], [from + 26 * k, half]].forEach(([a, over], i) => ctx[i ? 'lineTo' : 'moveTo'](x + a * ux - over * uy, -(up + a * uy + over * ux)));
      ctx.closePath();
    }
    ctx.fill();
  }
  const HATCH = (() => { // The strokes that a shaded sheet still shows.
    const tile = Object.assign(document.createElement('canvas'), { width: 64, height: 28 }), ctx = tile.getContext('2d');
    ctx.fillStyle = 'rgb(251 249 243 / .05)'; ctx.fillRect(0, 4, 64, 6); ctx.fillRect(0, 18, 64, 5);
    const pattern = ctx.createPattern(tile, 'repeat');
    pattern.setTransform(new DOMMatrix().rotate(SLANT).scale(0.5));
    return pattern;
  })();
  const CRESCENT = new Path2D('M1010 96C968 104 944 140 952 178C960 216 998 238 1036 226C1052 221 1064 211 1071 199C1040 206 1010 190 1003 160C997 134 1000 112 1010 96Z');
  const SKY = new Path2D();
  SKY.addPath(CRESCENT, new DOMMatrix().translate(MOON.x, -MOON.up).scale(1.12).translate(-1011, -161));
  for (const [x, up, big] of [[-1010, 520, 1], [-1240, 400, 1.2], [-830, 455, 0.8], [-250, 560, 0.9], [-90, 420, 1.2], [160, 590, 1.1], [420, 470, 0.9], [640, 610, 1.2], [800, 500, 0.8], [-1130, 700, 1], [-700, 640, 0.9]]) {
    SKY.addPath(new Path2D('M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z'), new DOMMatrix().translate(x, -up).scale(big));
  }
  /** The sheet and its rules. `on` is what to do with what is there already. */
  function ruled(ctx, { paper, rule, margin }, seen, near, on) {
    const { left, right, above, below } = seen;
    ctx.globalCompositeOperation = on;
    ctx.fillStyle = paper; ctx.fillRect(left, -above, right - left, above - below);
    ctx.lineWidth = 1.5 / near; ctx.strokeStyle = rule;
    ctx.beginPath();
    for (let up = Math.ceil(below / L) * L; up < above; up += L) if (up) { ctx.moveTo(left, -up); ctx.lineTo(right, -up); }
    ctx.stroke();
    if (margin) { ctx.strokeStyle = margin; ctx.beginPath(); ctx.moveTo(-1806, -above); ctx.lineTo(-1806, -below); ctx.stroke(); }
  }
  function sheet(t, [x, floor, near]) {
    const dots = Math.min(2, devicePixelRatio || 1), wide = Math.round((stage.clientWidth || WIDE) * dots), high = Math.round((stage.clientHeight || HIGH) * dots), scale = wide / WIDE * near;
    const seen = { left: x - WIDE / 2 / near, right: x + WIDE / 2 / near, above: floor / near, below: (floor - HIGH) / near };
    const place = (ctx) => { // As far as the paper goes, and in the set's own units.
      if (ctx.canvas.width !== wide || ctx.canvas.height !== high) Object.assign(ctx.canvas, { width: wide, height: high });
      ctx.setTransform(scale, 0, 0, scale, wide / 2 - x * scale, floor * wide / WIDE);
    };
    place(paper);
    const whole = t > SHADE + 1.5 && t < RUB, any = t > SHADE && t < RUB + 1.6;
    if (!whole) ruled(paper, DAY, seen, near, 'source-over');
    if (!any) return;
    place(night);
    night.globalCompositeOperation = 'source-over';
    if (!whole) {
      night.clearRect(seen.left, -seen.above, seen.right - seen.left, seen.above - seen.below);
      [0.35, 0.5, 1].forEach((dark, over) => { night.globalAlpha = dark; shading(night, t, 0.1 * over, seen); }); // Lightly, and then over it twice more.
      night.globalAlpha = 1;
    }
    ruled(night, NIGHT, seen, near, whole ? 'source-over' : 'source-atop');
    night.fillStyle = HATCH; night.fillRect(seen.left, -seen.above, seen.right - seen.left, seen.above - seen.below);
    if (!whole) night.globalCompositeOperation = 'destination-out';
    night.fillStyle = DAY.paper; night.fill(SKY);
    paper.setTransform(1, 0, 0, 1, 0, 0);
    paper.drawImage(night.canvas, 0, 0);
  }

  // ---- The words: the title, which lies on the sheet, and the names, which are written when the camera has come to rest

  const NAMES = Object.keys(AT), LINE = FINALE[1], STEP = L * FINALE[2];
  const under = (id) => Math.min(1146, WIDE / 2 + (AT[id] - FINALE[0]) * FINALE[2]); // Under its friend, and clear of the edge.
  words.innerHTML = `<defs>${NAMES.map((id) => `<clipPath id="name-${id}"><rect x="${under(id) - 150}" y="${LINE}" width="0" height="260"/></clipPath>`).join('')}</defs>`
    + '<g class="title" font-size="112"><text x="-1748" y="-540">phy has</text><text x="-1748" y="-432">friends round</text></g>'
    + `<g text-anchor="middle">${NAMES.map((id, i) => `<g clip-path="url(#name-${id})"><text x="${under(id)}" y="${LINE + 3 * STEP}" font-size="44">${PhyFriends.cast.friends[id].name}</text><text class="handle" x="${under(id)}" y="${LINE + (4.5 + (i % 2)) * STEP}">${Pieces.handle(id)}</text></g>`).join('')}</g>`;
  const title = words.querySelector('.title'), written = NAMES.map((id) => words.querySelector(`#name-${id} rect`));

  /** Sets an attribute, if it has changed. */
  const put = (element, name, value) => { const was = (element.was ||= {}); if (was[name] !== value) element.setAttribute(name, was[name] = value); };
  const drawn = {}, posed = {}; // The last pose of each friend, and the moment it is of.
  /** Draws the film at a moment. Played live, the friends take a new pose by turns, thirty times a second as in the film, while all of them keep moving; and whoever is out of the picture keeps the last. */
  function seek(t, turn = 0) {
    const view = camera(t), [x, floor, near] = view;
    scene.camera = { x, up: (floor - RULE) / near, zoom: near };
    sheet(t, view);
    put(crayon, 'filter', `url(#${t > SHADE && t < RUB + 1.3 ? cutout.id : scene.id})`);
    const loud = singing(t), dark = smooth(SHADE + 0.3, SHADE + 0.8, t) * (1 - smooth(RUB + 0.3, RUB + 0.8, t));
    let line = '';
    for (let at = -16; at <= WIDE + 16; at += 8) line += `${line ? 'L' : 'M'}${at} ${(floor - string(x + (at - WIDE / 2) / near, t) * near).toFixed(1)}`;
    const tint = (a, b, k) => `color-mix(in srgb, ${b} ${Math.round(100 * k)}%, ${a})`;
    put(cord, 'd', line);
    put(cord, 'stroke', tint(tint(DAY.rule, '#4f7ba3', Math.min(1, loud * 1.5)), tint(NIGHT.rule, '#b9d2e6', Math.min(1, loud * 1.5)), dark));
    put(cord, 'stroke-width', (1.8 + 4.4 * loud).toFixed(2));
    put(stage, 'style', `color: ${tint(DAY.ink, NIGHT.ink, dark)}`); // The pencil that marks where they stand.
    put(title, 'opacity', (1 - smooth(1.3, 1.62, t)).toFixed(3)); // Gone before the edge of the picture reaches it.
    if (t < 1.7) put(title, 'transform', `translate(${WIDE / 2 - x * near} ${floor}) scale(${near})`);
    written.forEach((rect, i) => put(rect, 'width', (300 * smooth(14.92 + i * 0.09, 15.2 + i * 0.09, t)).toFixed(1)));
    const actors = {};
    Object.entries(CAST).forEach(([id, who], i) => {
      if (id === 'claude' && t <= 10.6) return;
      if (!turn || !drawn[id] || ((i + turn) % 2 && Math.abs(who.way(t).x - x) < WIDE / 2 / near + 200)) { drawn[id] = who.pose(t); posed[id] = t; }
      actors[id] = { ...who.way(t), pose: drawn[id] };
    });
    actors.pencil = { friend: 'long pencil', ...pencilAt(t, posed), z: 0, over: t < 2.3 || (t > THROW.first && t < CATCH.first) || (t > THROW.second && t < CATCH.second) ? 1 : -1, pin: GRIP, pose: { roll: lean(t) + sway(t) } };
    scene.draw(actors);
  }

  return {
    scene, seek, pencils: [scene.pencil, cutout], duration: DURATION - 0.01, rest: 12.4, part: 'act',
    keys: [
      [0, '1 the title'], [1.3, '1 Howdi bounds after phy'], [2.5, '1 the rest come in'], [3.13, '1 Howdi lands'], [3.7, '1 the rule hums'],
      [4.87, '2 Howdi draws it up'], [5.03, '2 and lets go'], [5.8, '2 the wave lifts them'], [6.25, '2 a jump'], [7.3, '2 a somersault'], [7.72, '2 he lands'], [8.17, '2 all thrown up'], [8.8, '2 Howdi has the pencil'],
      [9.95, '3 Howdi shades the night'], [10.75, '3 and a moon'], [11.6, '3 Claude hops in'], [12.0, '3 hello'], [12.6, '3 phy is fond'],
      [13.6, '4 rubbed out'], [14.4, '4 tossed back'], [15.2, '4 the names'], [15.84, '4 a hop'], [17.0, '4 wave'], [17.9, '4 all six'],
    ],
  };
});
