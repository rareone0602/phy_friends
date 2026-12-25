/*
 * One friend at a low desk, with a lamp, three books, a mug and something to write. The scene has one camera, `scene.camera = { q, ... }`,
 * which turns the sheet of paper on the floor, the friend and the props alike, and all of them are sorted together by how near they are. The script
 * says only where things are. The workings are crosses that the camera puts on the floor, and on the desk, where a foot, a seat or a leg is:
 * whatever stands on one stays on it. On its own page the set is in the reader's hand (`Pieces.round`); filmed, it is seen from all round, over the top and from underneath.
 */
(() => {
  Pieces.define('desk', { verb: 'go round it', who: Pieces.FIVE, marks: 'the workings', fit: { across: 440, over: 415, ground: 0.56, shape: 0.94 }, controls: '<span class="views actions"></span>', hand: Pieces.round }, ({ host, wide, tall, rule, unit, marks }) => {
    const { track, layer, blinks, moods, during } = PhyFriends.motion, { loosen } = PhyFriends.physics, { smooth } = PhyFriends.space, { element, line } = Pieces;
    const LOOP = 14, TOP = 50, DURATION = 8; // The seconds after which the friend does it all again, the height of the desk, and how long the camera takes to go round it.
    const DESK = { x: 0, z: 104 }, MUG = { x: 52, z: 100 }, BOOKS = { x: -94, z: 104 }, LAMP = { x: 112, z: 92 }, SHEET = { x: [-168, 168], z: [-100, 176], margin: -134 };

    /** What a friend does at the desk, `t` seconds into it: it writes, looks up at the reader, sees to its mug, and goes back to its lines. */
    function sitting(id) {
      const writes = (t) => 1 - during(t, 3.4, 10.6, 0.5), act = (t) => {
        const up = during(t, 3.6, 6.4, 0.5), mug = during(t, 6.6, 9.4, 0.5), k = writes(t), { arms: _, ...feels } = moods(t, [[-1, 'plain'], [4, 'pleased'], [6.2, 'plain']], -1);
        return layer({ breath: Math.sin((t / LOOP) * 8 * Math.PI) }, feels, {
          head: { yaw: -6 * k + 8 * up + 20 * mug, pitch: -9 * k + 3 * up - 9 * mug, roll: 3 * up - 3 * mug }, look: [-0.3 * k + 0.6 * mug, 0.5 * k + 0.5 * mug], lean: { pitch: -5 * k - 2 * mug, yaw: 3 * mug },
          blink: blinks(t, 1.3, 3.5, 6.5, 9.3, 12.2), arms: { L: { to: [48, 70, 68] }, R: { to: pen(t) } },
        });
      };
      /** Where the paw that writes is, on its own side: along a line and back to the start of the next. */
      const pen = (t) => { const k = writes(t), along = (t * 0.55) % 1, line = Math.min(1, along / 0.8) - smooth(0.8, 1, along); return [22 - 20 * line * k, 70.5 - 1.2 * k * Math.abs(Math.sin(t * 9)), 78 + 1.5 * k * Math.sin(t * 9)]; };
      const loose = loosen(id, (t) => ({ x: 0, pose: act(t) }));
      return (time) => { const t = time % LOOP, [out, y, z] = pen(t); return { friend: { friend: id, x: 0, z: 0, pose: layer(act(t), loose(t)) }, pencil: { x: 3 - out, up: TOP + 71 - y, z: z + 15, on: ['friend'], floor: null } }; };
    }
    /** Everything there is to draw at a time. */
    const setAt = (sits, t) => ({
      ...sits(t), desk: { ...DESK, on: ['friend'] }, lamp: { ...LAMP, up: TOP, on: ['friend'], floor: null }, mug: { friend: PhyFriends.steaming(PhyFriends.specs.cup, t), ...MUG, up: TOP, on: ['friend'], floor: null, pose: { yaw: -40 } },
      books: { ...BOOKS, up: TOP, on: ['friend'], floor: null, pose: { joints: { low: { yaw: 6 }, middle: { yaw: -9 }, high: { yaw: 13 } } } },
    });

    const scene = new PhyFriends.Scene(host, { width: wide, height: tall, rule, unit, label: 'a friend at a desk, with a lamp, some books and a mug' }), blue = element(scene.svg, 'g', 'blue');
    scene.paper = SHEET;
    let sits, who;

    const drawn = (points, kind) => line(points.map(([x, z, up = 0]) => { const p = scene.at({ x, z, up }); return [p.x, p.y]; }), kind);
    /** A cross on the floor under each foot, the seat and the legs of the desk, and one on the desk under each thing on it. */
    function workings() {
      const { soles } = PhyFriends.stance(who), feet = Object.values(soles).map(({ frame, c }) => { const [x, , z] = frame.at(c); return [x, z]; }), legs = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => [DESK.x + 124 * i, DESK.z + 43 * j]);
      const cross = ([x, z, up = 0]) => drawn([[x - 8, z, up], [x + 8, z, up]]) + drawn([[x, z - 8, up], [x, z + 8, up]]);
      return [...feet, [0, 0], ...legs, ...[MUG, BOOKS, LAMP].map(({ x, z }) => [x, z, TOP])].map(cross).join('') + drawn([[0, 0], [0, 0, 300]], 'faint');
    }

    /** Draws the desk at a time, with the set turned by a quaternion. From above and from below there is more floor to see, so the camera stands further off. */
    function draw(t, q) {
      const down = PhyFriends.space.quat.rows(q)[2][1]; // -1 from right overhead, 1 from underneath.
      scene.camera = { q, up: 100 - 52 * Math.abs(down), z: 40, zoom: 1 - 0.12 * Math.abs(down) };
      scene.draw(setAt(sits, t));
      blue.innerHTML = marks() ? workings() : '';
    }
    const path = [track([0, 0], [0.5, 0], [DURATION - 0.5, 360], [DURATION, 360]), track([0, 6], [2.4, 90], [4, 24], [5.6, -28], [DURATION - 0.4, 6])]; // Once round, over the top and under the floor.
    return {
      scene, draw, duration: DURATION, rest: 7.35, part: 'the camera', keys: [[0, 'in front'], [1.4, 'rises'], [2.4, 'overhead'], [3.2, 'to the side'], [4, 'behind'], [5.6, 'from below'], [6.6, 'comes round'], [7.9, 'in front']],
      seek: (t) => draw(t + 1, Pieces.side(...path.map((f) => f(t)))),
      choose(id) { who = id; sits = sitting(id); return {}; },
    };
  });
})();
