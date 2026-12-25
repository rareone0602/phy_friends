/*
 * One string runs over two wheels, with a peg at each end, so whatever goes up at one end comes down at the other.
 *
 *   1  0.0 to 1.9  the pegs swing in; phy and Howdi look twice, and Howdi leaps for his
 *   2  1.9 to 2.9  one peg takes phy by the scruff and up, which brings the other down to Howdi
 *   3  2.9 to 4.8  Yuda looks from one to the other until he goes over, and rolls under phy to where phy sat
 *   4  4.8 to 8.1  Howdi pushes off and swings, and phy comes down; phy's peg opens, and Howdi drops
 *   5  8.1 to 9.8  he lands, everybody else leaves the ground, and YuanYuan hops over
 *   6  9.7 to 12.0 everybody has a name, and the pegs come back for Terry and YuanYuan
 *
 * The string has one length, and both ends of it are pendulums. What a friend does on purpose is a track, and so is what
 * it feels; everything after that is lib/fwiends/src/physics.js. Terry, Yuda, Howdi and YuanYuan are strangers, so only
 * phy crosses anybody, and nobody touches anybody: a peg does the lifting.
 */
Pieces.define('other_end', { verb: 'play', cast: ['howdi', 'yuda', 'yuanyuan', 'terry', 'phy'] }, ({ host }) => {
  const { track, during, gaze, blinks } = PhyFriends.motion, { Body, apart, G } = PhyFriends.physics, { smooth, mix, clamp, RAD } = PhyFriends.space;
  const DURATION = 12, FPS = 30, STEP = 1 / 120;
  const NIP = 1.9, TAKES = 2.95, PUSH = 4.8, OPENS = 7.54, BACK = 9.7; // A peg has phy, a peg has Howdi, Howdi pushes off, phy's peg opens, the pegs come back.
  const WHEELS = { a: 352, b: 980, up: 820, r: 26 }; // phy's end of the string is a, and Howdi's is b.
  const PEG = 1.5, LONG = 124 * PEG; // Its size, and from the string to its tip.
  const HIGH = 350; // From the wheel to the tip of the peg, with phy in the air.

  const prop = (id, spec) => PhyFriends.define(id, { body: null, eyes: null, blush: null, ...spec }); // A prop is a friend with no body and no face.
  prop('peg', {
    palette: { fur: '#d2a565', wire: '#5d5762' }, head: { r: [15, 26, 10], cheeks: 0, muzzle: 0 },
    extras: [
      { on: 'head', path: [[10, -48, 3], [12, 0, 3], [19, 44, 3], [10, 80, 3]], r: [10, 11, 10, 7], fill: 'fur', key: 101, pair: true },
      { on: 'head', at: [0, 2, 12], r: [25, 8, 6], fill: 'wire', key: 112 },
      { on: 'head', name: 'tip', path: [[0, 30, 0], [0, 60, 0], [0, 80, 0]], r: [3, 3, 3], fill: 'fur', key: 90 },
    ],
  });
  prop('wheel', {
    palette: { fur: '#8d8792', hub: '#5d5762' }, head: { c: [0, 0, 0], r: [26, 26, 5], cheeks: 0, muzzle: 0 },
    extras: [{ on: 'head', at: [0, 0, 6], r: [7, 7, 4], fill: 'hub', key: 120 }, ...[[0, -15], [13, 7.5], [-13, 7.5]].map(([x, y]) => ({ on: 'head', at: [x, y, 5], r: [4.5, 4.5, 3], fill: 'hub', key: 119 }))],
  });

  /** One end of the string: its angle from the vertical, how fast that changes, and how far the peg's tip is from the wheel. */
  class End {
    constructor(x) { Object.assign(this, { x, angle: 0, spin: 0, long: HIGH }); }
    get tip() { return { x: this.x + this.long * Math.sin(this.angle), up: WHEELS.up - this.long * Math.cos(this.angle) }; }
    /** Puts the tip somewhere, as what the peg holds does. */
    put({ x, up }) { const [dx, dy] = [x - this.x, WHEELS.up - up]; Object.assign(this, { angle: Math.atan2(dx, dy), long: Math.hypot(dx, dy), spin: 0 }); return this; }
    /** Swings on as the string grows to `long`; with a negative `dt`, back to where it came from. */
    swing(long, dt, fades = 0.3) {
      this.spin -= ((G / long) * Math.sin(this.angle) + ((2 * (long - this.long)) / dt / long + (dt > 0 ? fades : 0)) * this.spin) * dt;
      this.angle += this.spin * dt; this.long = long;
    }
  }

  /** Every frame, stepped through once from the start, so that any of them can be drawn first. */
  function shoot() {
    const sits = (id, yaw, place) => new Body(id, { yaw, x: place ? place(new Body(id, { yaw })) : 0 }), phy = sits('phy', 12);
    const yuda = sits('yuda', -14, (b) => b.outline().far); // One turn brings him to phy's place,
    const terry = sits('terry', 16, (b) => -apart(b, yuda) - 76); // and he rocks a little past it.
    const howdi = sits('howdi', -12, (b) => yuda.x + apart(yuda, b) + 30);
    const yuanyuan = sits('yuanyuan', -18, (b) => howdi.x + apart(howdi, b) + 34);
    const bodies = [terry, yuda, phy, howdi, yuanyuan];
    const scruff = (body) => { const [x, y] = body.held(); return { x, up: -y }; };
    const toss = (body, up, x = 0, wait = 0.14) => { if (body.mode === 'stands') body.leaps = { at: body.time + wait, v: { x, up } }; };

    // Each peg stands still for a moment where it takes its friend, so its way there is worked out from that, backwards.
    const a = new End(WHEELS.a).put(scruff(phy)), b = new End(WHEELS.b).put(scruff(howdi)), whole = HIGH + b.long;
    const pull = track([0, 700], [1, 700], [NIP, a.long], [NIP + 0.06, a.long], [2.85, HIGH], [PUSH, HIGH], [PUSH + 0.22, HIGH + 130, 'line'], [PUSH + 0.95, 800, 'out']); // What the string does at phy's end.
    const before = (end, at, long) => { const e = Object.assign(new End(end.x), end), way = []; for (let i = Math.round(at / STEP); i >= 0; i--) { way[i] = e.angle; e.swing(long((i - 1) * STEP), -STEP); } return way; };
    const ways = [before(a, NIP, pull), before(b, TAKES, (t) => whole - pull(t))];

    const cues = [
      [1.12, () => { phy.leap(0); phy.feel('surprised', 0.7); }], [1.2, () => { toss(howdi, 640); howdi.feel('surprised', 0.6); }], [1.95, () => toss(howdi, 760)],
      [NIP, () => phy.grab(a.tip)], [2.05, () => terry.feel('surprised', 0.75)], [2.12, () => terry.leap(0)],
      [TAKES, () => { howdi.grab(b.tip); howdi.feel('surprised', 0.8); }], [2.98, () => yuda.roll(-1)], [3.15, () => yuanyuan.feel('surprised', 0.7)],
      [PUSH, () => { b.spin = -0.6; }], [5.35, () => howdi.feel('happy', 1.3)],
      [6.15, () => toss(phy, 430)], // Which Howdi feels at the other end.
      [OPENS, () => { howdi.drop(); howdi.feel('surprised', 0.62); }],
      [BACK, () => { // Out of the picture, the wheels go over to the two who have not been up.
        Object.assign(a, { x: terry.x, angle: 0.3, spin: 0 }); Object.assign(b, { x: yuanyuan.x, angle: -0.3, spin: 0 });
        a.long = b.long = whole / 2;
      }],
      [10.7, () => terry.feel('curious', 9)], [10.85, () => yuanyuan.feel('curious', 9)],
      [10, () => phy.feel('happy', 9)], [9.85, () => howdi.feel('happy', 9)], [10.15, () => yuda.feel('happy', 9)],
    ];
    // The two takes: a glance, away again with a blink, and then the whole head round.
    const take = (t) => track([0.42, 0], [0.56, 34], [0.8, 34], [0.94, -14], [1.08, -14], [1.2, 56, 'out'], [1.5, 44], [1.75, 40])(t);
    const own = (t, way) => ({ // On seeing a peg, to the right (1) or the left (-1).
      head: { yaw: way * take(t) }, look: [way * track([0.36, 0], [0.42, 1], [0.8, 0.6], [0.86, -0.8], [1.02, 0], [1.1, 1], [1.7, 0.5])(t), 0],
      lean: { yaw: way * 10 * smooth(1.08, 1.2, t), pitch: -4 * during(t, 0.98, 1.2, 0.08) }, blink: blinks(t, 0.83),
    });
    const watch = (body, to, k, t, ...shut) => { // The head and the eyes on something, and blinks.
      const { yaw, pitch } = gaze(body, to, body.yaw, { most: 50 });
      return { head: { yaw: yaw * k, pitch: pitch * 0.6 * k }, look: [clamp(yaw / 40, -1, 1) * k, -Math.min(1, pitch / 16) * k], blink: blinks(t, ...shut) };
    };
    const between = (p, q, k) => ({ x: mix(p.x, q.x, k), up: mix(p.up, q.up, k) });
    const reach = (k) => ({ L: { to: [58, 6, 30], k }, R: { to: [86, -8, 26], k } });

    const held = (body) => { // Legs that hang are longer than those of a friend that sits, and the ground holds them up.
      const { actor } = body;
      if (body.limp < 0.01 || actor.up > 40) return actor;
      const { box, ground } = PhyFriends.figure(body.id, actor.pose);
      return { ...actor, up: Math.max(actor.up, box[3] - ground) };
    };

    const frames = [];
    let phyDown = false, thump = Infinity;
    cues.sort(([p], [q]) => p - q);
    for (let i = 0; i <= Math.round(DURATION / STEP); i++) {
      const t = i * STEP;
      // ---- The string
      if (t <= NIP) Object.assign(a, { angle: ways[0][i], long: pull(t) });
      else if (phyDown && t < OPENS) a.put(scruff(phy));
      else if (!phyDown) a.swing(pull(t), STEP);
      if (t <= TAKES) Object.assign(b, { angle: ways[1][i], long: whole - pull(t) });
      else if (t > OPENS && t < thump) b.put(scruff(howdi));
      else if (t > PUSH) b.swing(t < OPENS ? whole - a.long : b.long, STEP, t < OPENS ? 0.3 : 1.2);
      if (t >= OPENS) a.swing(whole - b.long, STEP, 1.2);
      while (cues.length && cues[0][0] <= t) cues.shift()[1]();
      if (phy.mode === 'hangs') { Object.assign(phy.hand, a.tip); if (t > PUSH + 0.3 && a.tip.up < 80) { phy.drop(); phyDown = true; } }
      if (howdi.mode === 'hangs') Object.assign(howdi.hand, b.tip);
      if (t > OPENS && thump === Infinity && howdi.mode === 'stands') { // He lands, and it goes along the ground.
        thump = t;
        cues.push(...[[yuanyuan, 0.03, 520], [phy, 0.05, 560], [yuda, 0.13, 470], [terry, 0.2, 500]].map(([body, late, up]) => [t + late, () => { toss(body, up, 0, 0); if (body !== phy) body.feel('surprised', 0.6); }]));
        const by = (howdi.x + apart(howdi, yuanyuan) + 22 - yuanyuan.x) / 2; // YuanYuan comes over in two hops.
        cues.push([t + 0.55, () => yuanyuan.leap(by)], [t + 1.2, () => yuanyuan.leap(by)]);
        cues.sort(([p], [q]) => p - q);
      }
      if (yuda.dizzy && !yuda.mood && t < 5.2) yuda.feel('dizzy', 1.5);

      // ---- What each does itself
      const up = { x: phy.x, up: phy.up }, over = { x: howdi.x, up: howdi.up }, calm = 1 - 0.55 * smooth(8.3, 8.7, t), back = smooth(BACK + 0.4, BACK + 0.8, t);
      if (t < 1.75) phy.act = own(t, 1);
      else if (phy.mode === 'hangs') phy.act = { mark: { k: 0 }, head: { yaw: 14 * Math.sin((t - NIP) * 2.1), pitch: 0 }, look: [0.4 * smooth(2.6, 2.9, t), 0.7 * smooth(2.5, 2.8, t)], blink: blinks(t, 2.65, 3.7) };
      else phy.act = watch(phy, over, 0.6 * smooth(5.1, 5.4, t) * (1 - 0.6 * smooth(7.9, 8.3, t)), t, 5.7, 7.1, 9.2);
      if (t < 1.2) howdi.act = own(t - 0.06, -1);
      else if (t < TAKES) howdi.act = { ...watch(howdi, b.tip, 0.9, t, 1.92), arms: reach(Math.max(during(t, 1.28, 1.95, 0.1), during(t, 2.02, 2.7, 0.1))) };
      else if (howdi.mode === 'hangs') howdi.act = { mark: { side: -1 }, ...watch(howdi, t < PUSH ? up : { x: howdi.x - 200, up: howdi.up - 100 }, t < PUSH ? smooth(3.1, 3.4, t) * (1 - smooth(3.8, 4.1, t)) : 0.4, t, 3.7),
        ...(t > PUSH && { arms: { L: { to: [88, 52, 16], k: smooth(4.3, 4.6, t) }, R: { to: [88, 52, 16], k: smooth(4.3, 4.6, t) } } }) };
      else if (howdi.mode === 'falls' && thump === Infinity) howdi.act = { arms: { L: { to: [84, 14, 16], k: 1 }, R: { to: [84, 14, 16], k: 1 } } };
      else howdi.act = watch(howdi, up, 0.6 * during(t, 6.7, 7.5, 0.2), t, 6.75);
      yuda.act = t < 0.5 ? {} : t < 2.98 ? watch(yuda, between(t < 1.9 ? a.tip : up, over, track([0.9, 0], [1.2, 1], [1.7, 1], [1.95, 0], [2.4, 0], [2.6, 1], [2.75, 1], [2.9, 0])(t)), smooth(0.5, 0.8, t), t, 1.6)
        : yuda.mode === 'rolls' ? { blink: during(t, 3, 4.5) } : watch(yuda, over, 0.8 * smooth(5.9, 6.2, t) * calm, t, 7.2, 9.1);
      if (t > 2.8 && t < 3.25) yuda.act.lean = { pitch: 9 * during(t, 2.75, 3.15) };
      terry.act = watch(terry, between(between(a.tip, up, smooth(1.7, 1.9, t)), between(yuda, over, smooth(5.2, 5.6, t)), smooth(3.7, 4, t)), smooth(0.45, 0.75, t) * calm * (1 - back), t, 1.4, 3.2, 5.1, 7.3, 9.4);
      if (back) Object.assign(terry.act, { look: [0, -back], head: { yaw: 26 * back, roll: -16 * back, pitch: 12 * back } }); // At the peg that has come for him.
      yuanyuan.act = watch(yuanyuan, between(b.tip, over, smooth(2.9, 3, t)), smooth(0.4, 0.7, t) * calm * (1 - back), t, 1.1, 2.6, 4.6, 7, 9.5);
      if (back) Object.assign(yuanyuan.act, { look: [0, -back], head: { yaw: -6 * back, roll: -17 * back, pitch: 10 * back } });
      for (const body of bodies) body.step(STEP);
      if (i % Math.round(1 / STEP / FPS) === 0) frames.push({ t, a: { ...a.tip, wheel: a.x, angle: a.angle, long: a.long }, b: { ...b.tip, wheel: b.x, angle: b.angle, long: b.long }, ...Object.fromEntries(bodies.map((body) => [body.id, held(body)])) });
    }
    return frames;
  }

  host.innerHTML = '<div class="ruled"></div><div></div><div class="names hand"></div>';
  const frames = shoot(), last = frames.at(-1), [, stage, names] = host.children;
  const lifted = track([8.35, 0], [BACK, 640, 'in'], [BACK + 1.2, 105, 'out']); // The wheels, and the pegs with them, go up out of the picture and come half way back.
  // The camera sees all five throughout: the middle of what it sees, its scale, and the ground on the sheet.
  const ends = [frames[0], last].map(({ terry, yuanyuan }) => [terry.x - 114, yuanyuan.x + 133]), fit = ([l, r], rule, wide) => [(l + r) / 2, wide / (r - l), rule];
  const camera = track([8.7, fit(ends[0], 610, 1236)], [10.2, fit(ends[1], 580, 1150)]);
  const scene = new PhyFriends.Scene(stage, { width: 1280, height: 720, label: 'A string over two wheels lifts phy as it comes down to Howdi, and Howdi as it lets phy down, while Yuda rolls to where phy was' });

  /** The string, over both wheels and down to a peg on the outside of each. */
  function string({ a, b }, up) {
    const on = (x, y) => { const p = scene.at({ x, up: y }); return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }, { r } = WHEELS, k = scene.at({ x: 0 }).k;
    const way = ({ wheel, angle, long }, side) => { // Where it leaves the wheel, and where the peg has it.
      const far = long - LONG, turn = angle - side * Math.atan2(r, far);
      return [[wheel + side * r * Math.cos(turn), up + side * r * Math.sin(turn)], [wheel + far * Math.sin(angle), up - far * Math.cos(angle)]];
    };
    const [[la, pa], [lb, pb]] = [way(a, -1), way(b, 1)], R = (r * k).toFixed(1);
    return { z: -0.8, items: [{ line: '#5d5762', width: 5 * k, d: `M${on(...pa)}L${on(...la)}A${R} ${R} 0 0 1 ${on(a.wheel, up + r)}L${on(b.wheel, up + r)}A${R} ${R} 0 0 1 ${on(...lb)}L${on(...pb)}` }] };
  }

  let shown = null, drawn = null;
  function seek(t) {
    const frame = frames[clamp(Math.round(t * FPS), 0, frames.length - 1)];
    if (frame === shown) return; // A screen is quicker than the film.
    shown = frame;
    const { t: at, a, b, ...actors } = frame, [x, zoom, rule] = camera(at), raised = lifted(at), up = WHEELS.up + raised;
    Object.assign(scene, { rule, camera: { x, zoom } });
    if (drawn !== `${zoom} ${rule}`) { // A friend that sits is five rules tall.
      drawn = `${zoom} ${rule}`;
      host.style.setProperty('--floor', `${rule / 12.8}cqw`);
      host.style.setProperty('--row', `${(54 * zoom) / 12.8}cqw`);
    }
    const peg = (end) => ({ friend: 'peg', size: PEG, x: end.x, up: end.up + raised, z: -0.5, pin: 'tip', pose: { roll: -end.angle / RAD } });
    const wheel = (end) => ({ friend: 'wheel', x: end.wheel, up, z: -0.7, pin: [0, 0, 0], pose: { roll: -(a.long / WHEELS.r / RAD) } });
    scene.draw({ ...actors, string: string({ a, b }, up), pegA: peg(a), pegB: peg(b), wheelA: wheel(a), wheelB: wheel(b) });
    names.style.opacity = smooth(10.1, 10.45, at);
  }

  const piece = {
    scene, seek, duration: DURATION, rest: 3.4,
    keys: [
      [0.1, '1 two pegs swing in'], [0.6, '1 first glance'], [1.27, '1 and look again'], [1.6, '1 Howdi leaps for it'], [1.93, '2 phy by the scruff'], [2.3, '2 phy up, a peg down'],
      [2.6, '2 up and down'], [2.97, '2 Howdi by the scruff'], [3.3, '3 Yuda goes over'], [3.6, '3 on his ears'], [3.9, '3 and round, under phy'], [4.9, '4 Howdi pushes off'],
      [5.07, '4 up, and phy down'], [5.37, '4 phy lands'], [5.75, '4 Howdi swings'], [6.42, '4 phy hops, Howdi dips'], [7, '4 as far as it goes'], [7.6, "4 phy's peg opens"],
      [7.83, '4 Howdi drops'], [8.1, '5 lands'], [8.25, '5 everybody goes up'], [8.9, '5 YuanYuan hops over'], [10.3, '6 names'], [11.9, '6 who is next'],
    ],
  };
  seek(DURATION); // The names go under the friends as they are at the end.
  names.innerHTML = ['terry', 'yuda', 'phy', 'howdi', 'yuanyuan'].map((id) => `<p style="left:${(scene.at({ x: last[id].x }).x / 12.8).toFixed(2)}%">${PhyFriends.cast.friends[id].name}<span>${Pieces.handle(id)}</span></p>`).join('');
  return piece;
});
