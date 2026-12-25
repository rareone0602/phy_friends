/*
 * A relay in which the baton is a pencil, so that each stunt draws itself.
 *
 *   1   0.0 to 2.6   Yuda sprints, leaves a ruler for a springboard, and turns a double somersault with a twist: an arch
 *   2   2.6 to 3.9   phy turns under the pencil, which goes over their head: a small loop
 *   3   3.9 to 7.4   Howdi swings twice round a drawing pin by one hand, the pencil in the other, as a pair of compasses
 *                    does: a circle. phy rolls through beneath him; he throws the pencil on, flies off and lands under it
 *   4   7.2 to 9.6   Terry spins up off an eraser: a spring. He lets the pencil go at the top, somersaults down, and phy runs for it
 *   5   9.6 to 12.1  YuanYuan catches it in the air and turns three cartwheels without hands: a row of loops
 *   6  12.1 to 15.2  they all leap towards the reader, and the sheet draws back to show the line
 *
 * Howdi, Yuda, Terry and YuanYuan are strangers (characters/cast.js): each keeps to a place of its own, none passes
 * another, and every exchange is with phy, who knows them all. Nobody touches: each hand has an end of the pencil, or it
 * flies. The line is where the pencil's point has been, worked out from the hands that held it; nothing in it is drawn.
 */
Pieces.define('relay', { verb: 'play', cast: ['yuda', 'howdi', 'terry', 'phy', 'yuanyuan'] }, ({ host }) => {
  const { quat, clamp, mix, mix3, smooth, Frame, RAD } = PhyFriends.space;
  const { track, poses, during, moods, blinks, arc, leap, layer, gait, gaze } = PhyFriends.motion, { loosen } = PhyFriends.physics;
  const { MIDDLE, WAIST } = PhyFriends.PIVOTS;
  const DURATION = 15.2, LATE = 0.1; // LATE: seconds by which a look follows what it follows.
  const HIGH = PhyFriends.GROUND.stand - MIDDLE[1]; // The middle of a friend who stands, over its feet.

  PhyFriends.define('baton', { // A prop is a friend with no body and no face. Its point is 62 below its middle.
    palette: { fur: '#7c930c', wood: '#ecd3a8', lead: '#4a4550', tin: '#b9b6bd', rubber: '#eda9a0' }, body: null, eyes: null, blush: null,
    head: { c: [0, 0, 0], r: [1, 1, 1], cheeks: 0, muzzle: 0 },
    extras: [{ on: 'head', name: 'pencil', path: [[0, -58, 0], [0, 0, 0], [0, 62, 0]], r: [7, 7, 7, 7, 7, 7, 1], fill: 'fur',
      zones: [{ from: 0, to: 0.09, fill: 'rubber' }, { from: 0.09, to: 0.16, fill: 'tin' }, { from: 0.8, fill: 'wood' }, { from: 0.94, fill: 'lead' }] }],
  });
  PhyFriends.define('pin', { // A drawing pin, stuck in the sheet and seen end on.
    palette: { fur: '#d9786c' }, ground: 0, body: null, eyes: null, blush: null,
    head: { c: [0, 0, 0], r: [21, 21, 5], cheeks: 0, muzzle: 0, fill: 'furShade' }, extras: [{ on: 'head', at: [0, 0, 8], r: [13, 13, 6], fill: 'fur', key: 120 }],
  });
  PhyFriends.define('ruler', { // It lies on its left end and on a rubber, which gives.
    kind: 'block', ground: 0, palette: { rubber: '#eda9a0', sleeve: '#8fb0d6', wood: '#e6c48c', ink: '#6b6470' },
    boxes: [
      { at: [40, -21, 0], size: [104, 42, 56], fill: 'rubber', joint: 'eraser', pivot: [40, 0, 0] },
      { at: [66, -21, 0], size: [54, 45, 59], fill: 'sleeve', joint: 'eraser', pivot: [40, 0, 0] },
      { at: [20, -6, 0], size: [330, 7, 70], fill: 'wood', axis: 1, joint: 'ruler', pivot: [-145, -3, 0],
        marks: Array.from({ length: 32 }, (_, i) => ({ side: -1, fill: 'ink', width: 1.6, line: [[-155 + 10 * i, 34], [-155 + 10 * i, i % 5 ? 20 : 4]] })) },
    ],
  });
  const THICK = 48;
  PhyFriends.define('eraser', {
    kind: 'block', ground: 0, palette: { rubber: '#eda9a0', sleeve: '#8fb0d6' },
    boxes: [{ at: [0, -THICK / 2, 0], size: [196, THICK, 92], fill: 'rubber' }, { at: [34, -THICK / 2, 0], size: [92, THICK + 3, 95], fill: 'sleeve' }],
  });

  // ---- The course: who is where, and when

  const [EARS, SPINE, FACE] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; // The axes of a somersault, a barrel roll and a cartwheel.
  const about = quat.about, sum = (...qs) => qs.reduce((a, b) => quat.mul(a, b)), facing = (yaw) => quat.from({ yaw });
  const both = (p) => ({ L: p, R: p });
  const hung = {}; // What hangs loose on each of them, on springs that run through the film once.
  const loose = (id, t, give) => (hung[id] ||= loosen(id, cast[id].way, { give }))(t);

  const BOARD = { x: -315, from: 0.98, off: 1.18 }; // The ruler's middle; when Yuda is on it, and leaves it.
  const PIN = { x: 680, up: 460, from: 4.42, off: 6.36, under: 608 }; // When Howdi has hold of it, and lets go; and where he comes down.
  const SPRING = { x: 1225, from: 7.74, top: 8.7, to: 9.66 }; // The eraser; when Terry leaves it, is highest, and is back.
  const WHEELS = [[9.68, 1755], [10.1, 1778], [10.7, 1900], [11.3, 2022], [11.92, 2150]]; // YuanYuan's hops, by where and when his feet are down.
  const LAST = { from: 12.34, to: 13.06, near: 1.4 }; // The leap of all five towards the reader, who then sees them so much larger.
  const TAKES = { phy: 2.62, up: 2.98, down: 3.42, howdi: 3.78, thrown: 6.26, caught: 6.58, terry: 7.3, dropped: 8.55, fetched: 9.24, off: 9.54, yuanyuan: 9.9 }; // When the pencil changes hands.
  const ENDS = { yuda: 60, howdi: 620, terry: 1120, phy: 1600, yuanyuan: 2120 }, MIDST = 925; // Where they come down, as places on the sheet behind them.

  /** How far the ruler has gone down, in degrees: it gives, throws Yuda off and rings on. */
  const dip = (t) => (t < BOARD.off ? 7.5 * smooth(BOARD.from, BOARD.off - 0.05, t) : -5 * Math.cos((t - BOARD.off) * 34) * Math.exp(-(t - BOARD.off) * 4.2) * smooth(BOARD.off - 0.02, BOARD.off + 0.06, t) + 7.5 * (1 - smooth(BOARD.off - 0.02, BOARD.off + 0.05, t)));
  const TILT = -13; // The ruler's slope at rest.
  const deck = (x, t) => 6 + clamp(x - BOARD.x + 145, 0, 330) * Math.sin((-(TILT + dip(t)) * Math.PI) / 180);
  /** How flat the eraser is: it gives under Terry, throws him off, and gives again. */
  const ring = (t, from) => (t < from ? 0 : Math.cos((t - from) * 26) * Math.exp(-(t - from) * 6));
  const flat = (t) => 0.42 * smooth(SPRING.from - 0.2, SPRING.from - 0.05, t) * (1 - smooth(SPRING.from - 0.04, SPRING.from + 0.02, t)) - 0.2 * ring(t, SPRING.from) * (1 - smooth(SPRING.to - 0.1, SPRING.to, t)) + 0.4 * smooth(SPRING.to - 0.02, SPRING.to + 0.06, t) * ring(t, SPRING.to + 0.06);

  const TUCK = { legs: { L: [-2, -32, 27, 10], R: [2, -28, 23, 10] }, arms: both([24, 104, 46]), head: { pitch: -14 } };
  const LONG = { crouch: -8, legs: { L: [-6, 8, -4, -36], R: [-6, 8, -10, -36] }, arms: both([84, 26, 30]), head: { pitch: 10 } };
  const STAR = { crouch: -8, legs: both([20, 0, 4, -24]), arms: both([97, 6, 14]), head: { pitch: 6 } };

  /** What everyone does at the end: a leap out to the reader, and both arms up. */
  const last = {
    k: (t) => smooth(LAST.from, LAST.to, t),
    x: (id, x) => (t) => mix(x(t), MIDST + (ENDS[id] - MIDST) / LAST.near, last.k(t)),
    z: (t) => 1200 * (1 - 1 / LAST.near) * last.k(t),
    up: (t) => arc(t, LAST.from, LAST.to, 118),
    pose: leap(LAST.from, LAST.to, STAR),
    cheer(t, beat) {
      const k = smooth(LAST.to + 0.04, LAST.to + 0.2, t), wave = 9 * Math.sin((t - LAST.to) * 12 + beat);
      return k > 0 ? { arms: { L: { to: [93, 18 + wave, 14], k }, R: { to: [93, 18 - wave, 14], k } } } : {};
    },
    feel: [[LAST.to - 0.1, 'happy']],
  };

  /** The turn of the head towards the pencil a moment ago, or the way `to` gives; `k` is how much it is heeded. */
  const heed = (t, me, k = 1, to = pencil.way) => { const look = gaze(me.way(t), to(t - LATE), me.yaw(t)); k *= 1 - smooth(LAST.from - 0.2, LAST.from, t); return { yaw: look.yaw * k, pitch: look.pitch * k }; };
  /** An arm that goes where `to` says, from a to b. */
  const held = (t, side, to, a, b, fade = 0.14) => { const k = during(t, a, b, fade); return k > 0 ? { arms: { [side]: { to: to(t), k } } } : {}; };

  /*
   * Each friend has a `way` through the set, a `body` that carries the pencil, and a `pose`, which is that with a face.
   * The pencil needs only the first two, so that the face can follow the pencil.
   */

  // ---- Yuda: the ruler, and a double somersault with a twist

  const yuda = {
    a: BOARD.off, b: 2.3,
    x: last.x('yuda', track([-0.1, -805], [0.9, -377, 'line'], [BOARD.from, -325, 'line'], [BOARD.off, -260], [2.3, 0, 'line'])),
    steps: (t) => gait(yuda.x(t) + 805, { stride: 206, down: 0.32, bounce: 26, lift: 36, arms: 1.35, share: 1 - smooth(0.86, 0.98, t) }),
    yaw: track([0, 74], [2.3, 74], [2.6, 48], [3.4, 34], [6.4, 42], [LAST.from, 36], [LAST.to, 0]),
    turn(t) {
      const u = clamp((t - this.a - 0.02) / (this.b - this.a - 0.06), 0, 1), soft = mix(u, u * u * (3 - 2 * u), 0.55);
      return sum(facing(this.yaw(t)), about(EARS, -720 * soft), about(SPINE, 360 * smooth(0.3, 0.86, u)));
    },
    up(t) {
      if (t < this.a) return Math.max(this.steps(t).up, t > 0.8 ? mix(0, deck(this.x(t), t), smooth(0.82, 0.96, t)) + 26 * Math.sin(Math.PI * clamp((t - 0.82) / 0.16, 0, 1)) : 0);
      return mix(deck(this.x(this.a), this.a), 0, clamp((t - this.a) / (this.b - this.a), 0, 1)) + arc(t, this.a, this.b, 345) + last.up(t);
    },
    way: (t) => ({ x: yuda.x(t), up: yuda.up(t), z: last.z(t), q: yuda.turn(t) }),
    body(t) {
      const run = this.steps(t);
      return layer(
        { stand: 1 }, t < 0.98 ? { ...run, up: 0, lean: { ...run.lean, pitch: -22 }, head: { pitch: 18 } } : {},
        leap(this.a, this.b, TUCK)(t), last.pose(t), held(t, 'L', () => [92, 74, 30], 2.34, 2.94), last.cheer(t, 0), { q: this.turn(t) },
      );
    },
    pose: (t) => layer(yuda.body(t), loose('yuda', t, 1.1), {
      blink: blinks(t, 2.86, 3.7, 5.7, 7.7, 9.9, 14.0), head: heed(t, yuda, smooth(2.45, 2.7, t)),
      ...moods(t, [[2.56, 'happy'], [3.2, 'plain'], [4.7, 'surprised'], [5.6, 'plain'], [7.5, 'happy'], [8.3, 'plain'], ...last.feel], -1),
    }),
  };

  // ---- phy: a turn under the pencil, a barrel roll under Howdi, a run past Terry, and every exchange

  const phy = {
    a: 4.6, b: 5.3,
    x: last.x('phy', track([0, 232], [2.9, 232], [3.5, 258], [4.32, 258], [4.6, 340, 'in'], [5.3, 940, 'line'], [5.46, 974, 'out'], [7.82, 974], [8.12, 1100, 'in'], [8.78, 1480, 'line'], [9.0, 1505, 'out'])),
    z: (t) => track([4.32, 0], [4.6, 55], [5.3, 55], [5.7, 0], [7.82, 0], [8.05, 105], [8.55, 105], [8.95, 0])(t) + last.z(t),
    steps: (t) => gait(phy.x(t), { stride: 168, down: 0.36, bounce: 20, lift: 28, arms: 1.2, share: during(t, 4.32, 4.66, 0.08) + during(t, 5.26, 5.64, 0.1) + during(t, 7.82, 9.02, 0.12) }),
    yaw: track([0, -44], [2.5, -52], [2.92, -50], [3.44, 45], [4.28, 45], [4.54, 78], [5.42, 78], [5.82, -44], [6.7, -44], [7.02, 44], [7.78, 44], [7.96, 78], [8.7, 78], [9.04, -42], [9.26, -42], [9.48, 42], [LAST.from, 40], [LAST.to, 0]),
    /** Forward into a dive, once round its own length, and out of it. */
    turn(t) {
      const u = clamp((t - this.a) / (this.b - this.a), 0, 1);
      return sum(facing(this.yaw(t)), about(EARS, -78 * smooth(0, 0.24, u) * (1 - smooth(0.76, 1, u))), about(SPINE, 360 * smooth(0.06, 0.94, u) + 360 * smooth(2.92, 3.48, t)));
    },
    /** The hand that has the pencil: always the left, across the chest for what comes from one side and out for what goes to the other. */
    hand: track([0, [60, 96, 26]], [2.36, [60, 96, 26]], [2.52, [-22, 74, 90]], [2.76, [-10, 84, 84]], [2.92, [58, 92, 50]], [2.98, [90, 8, 34], 'out'], [3.2, [86, 60, 30]], [3.4, [90, 4, 34]], [3.55, [86, 74, 34]], [4.0, [92, 74, 30]],
      [6.0, [40, 90, 60]], [6.4, [-20, 58, 92]], [6.7, [-6, 80, 86]], [7.04, [88, 72, 40]], [7.2, [92, 40, 30]], [7.5, [92, 40, 30]], [7.7, [58, 90, 20]], [8.8, [58, 90, 30]], [9.1, [-18, 24, 88]], [9.32, [10, 70, 84]], [9.44, [60, 96, 44]], [9.56, [92, 8, 30], 'out'], [9.96, [84, 60, 24]]),
    way: (t) => ({ x: phy.x(t), up: arc(t, 2.96, 3.46, 46) - 24 * during(t, phy.a + 0.1, phy.b - 0.2, 0.14) + arc(t, phy.a, phy.a + 0.3, 16) + phy.steps(t).up + arc(t, 9.5, 9.76, 24) + last.up(t), z: phy.z(t), q: phy.turn(t) }),
    body(t) {
      const run = this.steps(t), moving = (t > 4.3 && t < 4.68) || (t > 5.24 && t < 5.66) || (t > 7.8 && t < 9.04);
      return layer(
        { stand: 1 }, moving ? { ...run, up: 0, lean: { ...run.lean, pitch: -14 * during(t, 4.32, 4.9, 0.12) - 14 * during(t, 7.84, 8.92, 0.12) } } : {},
        { crouch: 16 * during(t, 2.8, 2.98, 0.08) + 14 * during(t, 3.44, 3.66, 0.09) + 12 * during(t, 9.38, 9.54, 0.07) + 8 * during(t, 6.52, 6.78, 0.1) },
        poses([this.a - 0.1, {}], [this.a + 0.12, LONG], [this.b - 0.16, LONG], [this.b + 0.06, { crouch: 28 }], [this.b + 0.32, {}])(t), last.pose(t),
        held(t, 'L', this.hand, 2.32, 4.06), held(t, 'L', this.hand, 6.1, 7.6), held(t, 'L', this.hand, 8.8, 10.0), last.cheer(t, 1.4), { q: this.turn(t) },
      );
    },
    pose: (t) => layer(phy.body(t), loose('phy', t, 1.15), {
      blink: blinks(t, 0.9, 2.44, 3.6, 6.9, 10.6, 13.6),
      head: heed(t, phy, (1 - during(t, 2.94, 3.5, 0.1)) * (1 - during(t, 4.37, 5.55, 0.14))),
      ...moods(t, [[1.3, 'surprised'], [2.1, 'plain'], [2.54, 'happy'], [3.0, 'plain'], [3.7, 'happy'], [4.3, 'plain'], [6.6, 'happy'], [7.0, 'plain'], [8.2, 'surprised'], [9.0, 'plain'], [9.24, 'happy'], [9.98, 'plain'], [10.8, 'surprised'], [11.6, 'plain'], ...last.feel]),
    }),
  };

  // ---- Howdi: a pair of compasses

  const GRIP = [88, -30, 14]; // The hand that has the pin, and the one that has the pencil.
  const REACH = [84, 50, 16];
  /** How far round the pin he has gone, in degrees, by hundredths of the swing: slowly at first, and faster at the bottom than at the top. */
  const SWING = [0];
  for (let i = 1; i <= 200; i++) { const at = SWING[i - 1], u = i / 200; SWING.push(at + (0.42 + 0.58 * smooth(0, 0.3, u)) * (1 + 0.2 * Math.cos((at - 44) * RAD))); }
  const ROUND = 44 + 720 + 97; // From below the pin on one side, twice round, to level with it on the other.
  const swung = (t) => { const i = clamp((t - PIN.from) / (PIN.off - PIN.from), 0, 1) * 200, a = Math.min(199, Math.floor(i)); return (-ROUND * mix(SWING[a], SWING[a + 1], i - a)) / SWING[200]; };
  /** Where his middle is while he has the pin. */
  const aboutPin = (t) => { const a = swung(t) * RAD, [x, y] = [GRIP[0], GRIP[1] - MIDDLE[1]]; return { x: PIN.x - (x * Math.cos(a) - y * Math.sin(a)), up: PIN.up + (x * Math.sin(a) + y * Math.cos(a)) }; };
  /** How he leaves it: from where it lets him go, as fast as it sent him. */
  const AWAY = (() => { const d = 0.01, at = aboutPin(PIN.off), was = aboutPin(PIN.off - d), long = 1.08, rise = (at.up - was.up) / d; return { ...at, long, rise, fall: (2 * (at.up - HIGH + rise * long)) / long ** 2 }; })();

  const howdi = {
    a: 4.12, b: PIN.off + AWAY.long,
    middle(t) {
      const from = aboutPin(PIN.from);
      if (t < PIN.from) { const u = clamp((t - this.a) / (PIN.from - this.a), 0, 1); return { x: mix(492, from.x, u), up: mix(HIGH, from.up, u * (2 - u)) }; }
      if (t < PIN.off) return aboutPin(t);
      const s = Math.min(t - PIN.off, AWAY.long);
      return { x: mix(AWAY.x, PIN.under, (s / AWAY.long) * (1.35 - 0.35 * (s / AWAY.long))), up: AWAY.up + AWAY.rise * s - (AWAY.fall * s * s) / 2 };
    },
    x: last.x('howdi', (t) => howdi.middle(t).x),
    yaw: track([0, -34], [3.9, -42], [4.3, 0], [7.5, 0], [7.9, 34], [LAST.from, 32], [LAST.to, 0]),
    turn(t) {
      const u = clamp((t - PIN.off) / (AWAY.long - 0.03), 0, 1), left = -1440 + ROUND; // He comes down after four turns in all.
      return sum(about(FACE, t < PIN.off ? swung(t) : -ROUND + left * mix(u, u * (2 - u), 0.35)), facing(this.yaw(t)), about(SPINE, -360 * smooth(0.14, 0.8, u)));
    },
    way: (t) => { const { up } = howdi.middle(t); return { x: howdi.x(t), up: up - HIGH + last.up(t), z: last.z(t), q: howdi.turn(t) }; },
    shape: poses(
      [3.92, {}], [4.05, { crouch: 24, lean: { pitch: -14 }, arms: { L: [60, 96, -20] }, head: { pitch: 16 } }], [4.17, { crouch: -10, arms: { L: [84, -10, 20] }, legs: { L: [0, 10, -10, -34], R: [0, 10, -2, -34] }, head: { pitch: 14 } }],
      [PIN.from, { arms: { L: GRIP }, legs: { L: [-4, 4, 4, -16], R: [10, -10, 14, -10] } }], [4.7, { arms: { L: GRIP }, legs: { L: [-20, 8, 4, -34], R: [30, 4, -2, -34] }, head: { roll: -6 } }],
      [PIN.off - 0.1, { arms: { L: GRIP }, legs: { L: [-14, 10, 4, -34], R: [26, 8, 0, -34] }, head: { roll: -6 } }], [PIN.off, { arms: { L: GRIP }, legs: both([8, 6, 4, -30]) }],
      [PIN.off + 0.18, { ...TUCK, arms: both([40, 98, 44]) }], [PIN.off + 0.5, TUCK], [PIN.off + 0.74, STAR], [PIN.off + AWAY.long - 0.06, { arms: both([96, 30, 10]), legs: both([6, 6, 4, 0]) }],
      [PIN.off + AWAY.long + 0.1, { crouch: 28, lean: { pitch: -12 }, arms: both([92, 74, 10]), legs: both([10, 0, 0]) }], [PIN.off + AWAY.long + 0.36, { arms: both([95, 6, 12]) }], [8.35, { arms: both([95, 6, 12]) }], [8.7, {}]),
    hand: track([3.5, [70, 80, 30]], [3.66, [92, 74, 30]], [3.98, [92, 74, 30]], [4.3, REACH], [TAKES.thrown, REACH], [TAKES.thrown + 0.1, [94, 34, 22]]),
    body(t) { return layer({ stand: 1 }, { crouch: 5 * during(t, 2.0, 2.3, 0.15) + 5 * during(t, 3.0, 3.3, 0.15) }, this.shape(t), last.pose(t), held(t, 'R', this.hand, 3.5, TAKES.thrown + 0.2), last.cheer(t, 2.9), { q: this.turn(t) }); },
    pose: (t) => layer(howdi.body(t), loose('howdi', t, 1.2), {
      blink: blinks(t, 0.6, 2.2, 3.5, 7.7, 9.2, 13.8), head: heed(t, howdi, (1 - smooth(4.0, 4.3, t)) + smooth(8.3, 8.6, t)),
      ...moods(t, [[1.5, 'surprised'], [2.2, 'plain'], [3.7, 'happy'], [4.15, 'plain'], [4.62, 'happy'], [6.2, 'plain'], [7.56, 'happy'], [8.5, 'plain'], [10.9, 'surprised'], [11.7, 'plain'], ...last.feel]),
    }),
  };

  // ---- Terry: a spring

  const terry = {
    a: SPRING.from, b: SPRING.to,
    x: last.x('terry', track([SPRING.top, SPRING.x], [SPRING.to, SPRING.x - 12])),
    yaw: track([0, -30], [7.0, -44], [7.46, -44], [7.7, 0], [8.7, 0], [8.92, 58], [9.66, 58], [10.0, 34], [LAST.from, 34], [LAST.to, 0]),
    /** Round and round like a top on the way up, tipped so that we look down on it a little; and head over heels on the way down. */
    turn(t) {
      const spin = clamp((t - this.a) / 1.06, 0, 1), u = clamp((t - SPRING.top - 0.12) / (this.b - SPRING.top - 0.14), 0, 1);
      return sum(about(EARS, -24 * during(t, this.a, 8.86, 0.16)), facing(this.yaw(t)), about(EARS, -720 * mix(u, u * u * (3 - 2 * u), 0.3)), about(SPINE, 1440 * mix(spin, spin * (2 - spin), 0.4)));
    },
    way: (t) => ({ x: terry.x(t), up: THICK * (1 - flat(t)) * (1 - last.k(t)) + arc(t, terry.a, terry.b, 410) + last.up(t), z: last.z(t), q: terry.turn(t) }),
    shape: poses(
      [7.42, {}], [7.66, { crouch: 28, lean: { pitch: -10 }, arms: { L: [70, 96, -20] } }], [7.78, { crouch: -10, arms: { L: [80, 10, 20] }, legs: both([0, 10, -6, -34]) }], [7.94, { crouch: -6, arms: { L: [97, 62, 6] }, legs: both([-6, 8, 0, -30]) }],
      [8.72, { crouch: -6, arms: { L: [97, 62, 6] }, legs: both([-6, 8, 0, -30]) }], [8.94, TUCK], [9.44, TUCK], [9.63, { arms: both([90, 50, 10]), legs: both([6, 6, 6]) }], [9.76, { crouch: 28, lean: { pitch: -12 }, arms: both([88, 84, 10]), legs: both([8, 0, 0]) }], [10.1, { arms: both([95, 10, 12]) }], [10.6, {}]),
    hand: track([7.0, [70, 84, 30]], [7.18, [92, 74, 30]], [7.48, [92, 74, 30]], [7.64, [92, 34, 26]], [7.76, [94, 62, 6]]),
    body(t) { return layer({ stand: 1 }, this.shape(t), last.pose(t), held(t, 'R', this.hand, 7.0, TAKES.dropped + 0.16), last.cheer(t, 4.1), { q: this.turn(t) }); },
    pose: (t) => layer(terry.body(t), loose('terry', t, 1.35), {
      blink: blinks(t, 1.7, 3.3, 4.36, 6.9, 10.9, 14.2), head: heed(t, terry, 1 - during(t, 7.6, 10.0, 0.16)),
      ...moods(t, [[4.95, 'surprised'], [5.9, 'plain'], [7.24, 'happy'], [7.66, 'plain'], [8.0, 'happy'], [8.7, 'plain'], [9.8, 'happy'], [10.6, 'plain'], [11.2, 'surprised'], [11.9, 'plain'], ...last.feel]),
    }),
  };

  // ---- YuanYuan: a row of loops

  const HOPS = [46, 128, 138, 150]; // How high each of his hops goes.
  const yuanyuan = {
    x: last.x('yuanyuan', track(...WHEELS.map(([t, x]) => [t, x, 'line']))),
    yaw: track([0, -34], [9.5, -34], [10.08, 8], [11.9, 8], [12.1, -10], [LAST.to, 0]),
    /** Once round for each hop after the first, all but upright each time he comes down. */
    turn(t) { return sum(about(FACE, WHEELS.slice(1, -1).reduce((all, [from], i) => { const u = clamp((t - from) / (WHEELS[i + 2][0] - from), 0, 1); return all + 360 * mix(u, u * u * (3 - 2 * u), i === 2 ? 0.5 : 0.35); }, 0)), facing(this.yaw(t))); },
    way: (t) => ({ x: yuanyuan.x(t), up: HOPS.reduce((all, high, i) => all + arc(t, WHEELS[i][0], WHEELS[i + 1][0], high), 0) + last.up(t), z: last.z(t), q: yuanyuan.turn(t) }),
    shape: poses(
      [9.4, {}], [9.62, { crouch: 24, lean: { pitch: -10 }, arms: { L: [60, 96, -20] } }], [9.75, { crouch: -8, legs: both([0, 8, -4, -26]) }],
      ...WHEELS.slice(1, -1).flatMap(([t]) => [[t, { crouch: 4, arms: { L: [84, 40, 10] }, legs: both([4, 0, 0]) }], [t + 0.16, { ...STAR, arms: { L: [97, 20, 10] }, legs: both([26, -2, 4, -20]) }], [t + 0.46, { ...STAR, arms: { L: [97, 20, 10] }, legs: both([26, -2, 4, -20]) }]]),
      [11.9, { arms: { L: [92, 60, 10] }, legs: both([6, 4, 0]) }], [12.02, { crouch: 26, arms: { L: [90, 80, 10] }, legs: both([10, 0, 0]) }]),
    hand: track([9.5, [80, 60, 30]], [9.84, [90, 6, 28]], [10.08, [90, 30, 20]], [10.26, [92, 44, 12]], [11.9, [92, 44, 12]], [12.1, [92, 70, 20]]),
    body(t) {
      const after = poses([12.02, this.shape(12.02)], [12.24, {}]);
      return layer({ stand: 1 }, t < 12.02 ? this.shape(t) : after(t), last.pose(t), held(t, 'R', this.hand, 9.56, LAST.to + 0.3), last.cheer(t, 5), { q: this.turn(t) });
    },
    pose: (t) => layer(yuanyuan.body(t), loose('yuanyuan', t, 1.3), {
      blink: blinks(t, 1.1, 7.4, 9.3, 12.2, 14.4), head: heed(t, yuanyuan, 1 - smooth(9.8, 10.0, t)),
      ...moods(t, [[8.0, 'surprised'], [9.0, 'plain'], [9.9, 'happy'], [11.8, 'plain'], ...last.feel]),
    }),
  };
  const cast = { yuda, howdi, terry, phy, yuanyuan }; // From left to right at the end.

  // ---- The pencil

  /** How each holder has the pencil: by the hand it is in, its slope from hanging point down, and how far along it the hand is. */
  const HOLDS = {
    yuda: { side: 'L', lie: () => 58 },
    phy: { side: 'L', lie: track([2.74, 58], [2.98, -70], [3.41, -70], [TAKES.down, 90], [5, 74], [7.0, 74], [7.18, 90], [8.4, 90], [8.9, -25]), grip: track([3.42, -34], [3.66, 30], [4.2, 30], [5, -34], [7.0, -34], [7.18, 30], [8, 30], [8.8, -34]) },
    howdi: { side: 'R', lie: track([4.0, 90], [4.4, 65]), grip: track([4.0, -34], [4.4, 6]) },
    terry: { side: 'R', lie: () => 90, grip: track([7.5, -34], [7.76, 4]) },
    yuanyuan: { side: 'R', lie: track([9.98, 84], [11.9, 84], [12.2, 58], [LAST.to, 58], [LAST.to + 0.3, 152]), grip: track([9.98, -34], [10.2, -6], [LAST.to, -6], [LAST.to + 0.3, -34]) },
  };
  const RESTS = Object.fromEntries(Object.keys(cast).map((id) => [id, PhyFriends.specOf(id).standing?.hand || [46, 108, 14]]));

  /** The pencil in somebody's hand: it is carried round by whatever turn they make in the air, but not when they only face another way. */
  function hand(id, t) {
    const friend = cast[id], way = friend.way(t), body = friend.body(t), { side, lie, grip = () => -34 } = HOLDS[id], arm = body.arms?.[side];
    const [x, y, z] = arm ? mix3(RESTS[id], arm.to || arm, arm.k ?? 1) : RESTS[id];
    const at = new Frame().child(body.q, MIDDLE).child(body.lean || {}, WAIST, [0, body.crouch || 0, 0]).at([side === 'L' ? x : -x, y, z]);
    return { x: way.x + at[0], up: way.up + PhyFriends.GROUND.stand - at[1], z: way.z, over: at[2] > -30 ? 2 : -2, q: sum(way.q, quat.back(facing(friend.yaw(t))), quat.from({ roll: lie(t) })), grip: grip(t) };
  }
  const across = (a, b, k) => ({ x: mix(a.x, b.x, k), up: mix(a.up, b.up, k), z: mix(a.z, b.z, k), over: 2, q: quat.slerp(a.q, b.q, k), grip: mix(a.grip, b.grip, k) });
  /** Handed over at t: level between the two hands, each with an end, and then the taker's. */
  const handed = (from, to, at, t) => {
    const level = { ...across(from, to, 0.5), q: quat.from({ roll: 90 }), grip: 0 }, u = (t - at) / 0.16;
    return u < 0 ? across(from, level, smooth(-1, -0.2, u)) : across(level, to, smooth(0.2, 1, u));
  };
  /** Thrown at a and caught at b, turning over as it goes. */
  const thrown = (from, to, a, b, t, high, flips) => { const u = clamp((t - a) / (b - a), 0, 1), way = across(from, to, u); return { ...way, up: way.up + 4 * u * (1 - u) * high, q: sum(about(FACE, flips * 360 * u), way.q) }; };
  const pencil = {
    way(t) {
      const near = (at) => t > at - 0.16 && t < at + 0.16;
      if (near(TAKES.phy)) return handed(hand('yuda', t), hand('phy', t), TAKES.phy, t);
      if (near(TAKES.howdi)) return handed(hand('phy', t), hand('howdi', t), TAKES.howdi, t);
      if (near(TAKES.terry)) return handed(hand('phy', t), hand('terry', t), TAKES.terry, t);
      if (t < TAKES.phy) return hand('yuda', t);
      if (t > TAKES.up && t < TAKES.down) return thrown(hand('phy', TAKES.up), hand('phy', TAKES.down), TAKES.up, TAKES.down, t, 120, -1);
      if (t < TAKES.howdi) return hand('phy', t);
      if (t < TAKES.thrown) return hand('howdi', t);
      if (t < TAKES.caught) return thrown(hand('howdi', TAKES.thrown), hand('phy', TAKES.caught), TAKES.thrown, TAKES.caught, t, 44, 0);
      if (t < TAKES.terry) return hand('phy', t);
      if (t < TAKES.dropped) return hand('terry', t);
      if (t < TAKES.fetched) return thrown(hand('terry', TAKES.dropped), hand('phy', TAKES.fetched), TAKES.dropped, TAKES.fetched, t, 36, 0);
      if (t < TAKES.off) return hand('phy', t);
      if (t < TAKES.yuanyuan) return thrown(hand('phy', TAKES.off), hand('yuanyuan', TAKES.yuanyuan), TAKES.off, TAKES.yuanyuan, t, 64, 1);
      return hand('yuanyuan', t);
    },
  };

  // ---- The camera

  /** What the camera looks at: { x, up, zoom }. Each part has a place to look from, wide enough that whoever is in it is in it whole. */
  const view = track(
    [0, [-470, 0, 1.36]], [0.8, [-400, 0, 1.3], 'line'], [1.5, [-48, 96, 1.04]], [1.95, [-42, 70, 1.04]], [2.5, [228, 0, 1.36]], [3.86, [240, 0, 1.36]], [4.4, [600, 24, 1]], [6.2, [600, 24, 1]], [6.66, [620, 116, 1]], [7.04, [650, 90, 1]], [7.45, [975, 0, 1.3]], [7.66, [985, 0, 1.3]],
    [8.15, [1262, 60, 1.02]], [8.8, [1270, 60, 1.02]], [9.34, [1540, 30, 1.16]], [9.8, [1550, 0, 1.24]], [10.4, [1710, 0, 1.06]], [12.1, [1725, 0, 1.06]], [LAST.to + 0.06, [MIDST, -168, 0.55]]);

  // ---- The line

  /**
   * Where the point has been, 60 times a second, worked out once and as far as the film has run. A point is put where on
   * the sheet it covered, so that the line ends at the pencil's from wherever the camera looks.
   */
  const LAID = 11.88, RATE = 120, line = []; // LAID: when the pencil leaves the sheet.
  /** By how many seconds each way the line is evened out, as the hand that holds a pencil evens it: hardly in the stunts, whose shapes these are, nor at its two ends. */
  const EVEN = 0.28, evened = track([1.2, 0.14], [1.35, 0.09], [2.2, 0.09], [2.6, 0.24], [2.85, 0.2], [3.05, 0.05], [3.35, 0.05], [3.6, 0.24], [3.75, EVEN], [4.15, 0.26], [4.5, 0.015], [6.22, 0.015], [6.5, 0.2], [7.0, EVEN], [7.72, 0.26], [7.84, 0.16], [7.96, 0.015], [8.48, 0.015], [8.66, 0.1], [8.9, 0.16], [9.2, 0.24], [9.5, 0.22], [9.72, 0.12], [9.95, 0.14], [10.3, 0.05]);
  function laid(t) {
    const { x, up, z, q, grip } = pencil.way(t), near = 1200 / (1200 - z), across = view(t)[0], [dx, dy] = [0, 1].map((i) => quat.rows(q)[i][1] * (62 - grip));
    return [across + (x + dx - across) * near, (up - dy) * near - 0.3 * z];
  }
  const smoothed = (i, n) => {
    const w = Math.min(evened(i / RATE) * RATE, i, n - 1 - i), total = [0, 0, 0];
    for (let j = -Math.floor(w); j <= w; j++) { const k = 1 - (j / (w + 1)) ** 2; total[0] += line[i + j][0] * k; total[1] += line[i + j][1] * k; total[2] += k; }
    return [total[0] / total[2], total[1] / total[2]];
  };
  const settled = [], FRESH = Math.ceil(EVEN * RATE) + 1; // What of it no longer changes, and how much still may.
  function drawnTo(t) {
    const end = Math.min(t, LAID), n = Math.floor(end * RATE + 1e-6) + 1, kept = Math.max(0, n - FRESH);
    while (line.length < n) line.push(laid(line.length / RATE));
    while (settled.length < kept) settled.push(smoothed(settled.length, Infinity));
    return [...settled.slice(0, kept), ...Array.from({ length: n - kept }, (_, i) => smoothed(kept + i, n)), laid(end)];
  }

  // ---- The sheet

  const scene = new PhyFriends.Scene(host, { width: 1280, height: 720, rule: 607, unit: 0.8, label: 'Yuda, phy, Howdi, Terry and YuanYuan run a relay with a pencil, and each stunt draws itself: an arch, a circle, a spring and a row of loops' });
  const names = scene.svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'g'));
  names.innerHTML = Object.keys(cast).map((id) => `<g><text font-size="44">${PhyFriends.cast.friends[id].name}</text><text class="handle" font-size="24" y="38">${Pieces.handle(id)}</text></g>`).join('');

  /** When each has something to do. The rest of the time a friend only looks on, which is drawn 15 times a second (on twos, as an animator has it), and out of the picture once. */
  const TWOS = 15;
  const ACTS = { yuda: [0, 3], howdi: [3.4, 8.8], terry: [6.9, 10.7], phy: [2.2, 10.1], yuanyuan: [9.3, DURATION + 1] };
  function moment(id, i, t, { x, k }) {
    if ((t > ACTS[id][0] && t < ACTS[id][1]) || (t > LAST.from - 0.3 && t < LAST.to + 0.3)) return t;
    if (x < -230 * k || x > 1280 + 230 * k) return Math.floor(t);
    const turn = i % 2 ? 0.5 : 0; // By turns, so that no frame has them all to draw.
    return (Math.floor(t * TWOS + turn + 1e-6) - turn) / TWOS;
  }

  function seek(t) {
    const [x, up, zoom] = view(t);
    scene.camera = { x, up, zoom };
    const rule = 32 * zoom, front = scene.at({ x: 0 }).y + 1;
    for (const [name, v] of [['--rule-height', rule], ['--rules-from', (front % rule) - rule], ['--margin-at', scene.at({ x: -620 }).x]]) host.style.setProperty(name, v);
    const held = pencil.way(t), points = drawnTo(t).map(([a, b]) => { const p = scene.at({ x: a, up: b }); return [p.x, p.y]; });
    scene.draw({
      line: { z: -900, items: [{ line: '#6b6470', width: 4.4 * Math.max(zoom, 0.8), d: PhyFriends.contour.openPath(points) }] },
      ruler: { x: BOARD.x, floor: null, z: -4, pose: { pitch: -13, joints: { ruler: { roll: TILT + dip(t), pitch: -16 }, eraser: {} }, squash: 0.012 * dip(t) } },
      eraser: { x: SPRING.x, floor: null, z: -6, pose: { pitch: -13, squash: flat(t) } },
      pin: { x: PIN.x, up: PIN.up, over: t > PIN.from - 0.05 && t < PIN.off + 0.03 ? 6 : -40, pose: {} },
      ...Object.fromEntries(Object.entries(cast).map(([id, friend], i) => { const way = friend.way(t); return [id, { ...way, pose: friend.pose(moment(id, i, t, scene.at(way))) }]; })),
      pencil: { friend: 'baton', ...held, pin: [0, held.grip, 0], pose: { q: held.q } },
    });
    Object.values(cast).forEach((friend, i) => {
      const at = scene.at({ x: friend.x(t), z: last.z(t) }), k = smooth(LAST.to + 0.2 + 0.07 * i, LAST.to + 0.45 + 0.07 * i, t);
      names.children[i].setAttribute('transform', `translate(${at.x.toFixed(1)} ${(at.y + 48).toFixed(1)})`);
      names.children[i].setAttribute('opacity', k.toFixed(2));
    });
  }

  return {
    scene, seek, duration: DURATION, rest: DURATION,
    keys: [
      [0.3, '1 Yuda sprints'], [1.1, '1 the ruler gives'], [1.5, '1 upside down'], [1.9, '1 second turn'],
      [2.62, '2 hands it to phy'], [3.2, '2 phy turns under it'], [3.78, '2 hands it to Howdi'], [4.5, '3 Howdi has the pin'],
      [4.8, '3 swings'], [5.0, '3 phy rolls through'], [5.6, '3 second time round'], [6.2, '3 the circle'],
      [6.4, '3 throws it on'], [6.8, '3 flies off'], [7.05, '3 comes down'], [7.6, '3 lands under it'],
      [8.0, '4 Terry spins up'], [8.5, '4 a spring'], [8.8, '4 lets it go'], [9.25, '4 phy has it'],
      [9.9, '5 YuanYuan catches'], [10.42, '5 first wheel'], [11.05, '5 second'], [11.6, '5 third'],
      [12.15, '5 lands'], [12.7, '6 all leap'], [13.2, '6 cheer'], [15.1, '6 the line'],
    ],
  };
});
