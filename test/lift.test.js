// Tests of lib/fwiends/src/lift.js: where a friend is held, how it hangs, swings, paddles and lands, and the live
// stage's carry, through which a page lays the hang over a friend. Each rule is checked on every friend, Claude
// included, so that a new friend is held to it the moment it is registered.
(function () {
  'use strict';

  const PF = PhyFriends, A = PF.anim, L = PF.lift, { houseFriends } = support;
  const everyone = () => PF.list();
  const finite = pose => Object.entries(pose).every(([, v]) => typeof v !== 'number' || Number.isFinite(v));
  const FACE = ['eyes', 'eyeL', 'eyeR', 'mouth', 'blush', 'flush', 'lid', 'lidTilt', 'widen', 'blink'];
  // The states of a hang to check: on the way up, hanging still, and swinging hard either way.
  const HANGS = [{ up: 0.3 }, { up: 1 }, { up: 1, angle: 0.6, speed: 4, t: 1.3 }, { up: 1, angle: -0.6, speed: -4, t: 3.1 }];

  test('every friend is held by its scruff, on its center line and above its ground, and higher once it stands', () => {
    for (const name of everyone()) {
      const spec = PF.get(name), sat = L.scruffOf(spec), stood = L.scruffOf(spec, { stance: 'stand' });
      assert(Number.isFinite(sat.x) && Number.isFinite(sat.y), `${name}'s scruff is not a point: ${JSON.stringify(sat)}`);
      assert(Math.abs(sat.x) < 1, `${name} is held ${sat.x} head units off its center line`);
      assert(sat.y < PF.groundOf(spec) - 40, `${name}'s scruff (${sat.y}) is too near its ground (${PF.groundOf(spec)})`);
      assertEqual(Math.round((sat.y - stood.y) * 1e6) / 1e6, Math.round(PF.riseOf(spec, { stance: 'stand' }) * 1e6) / 1e6,
        `${name}'s scruff rises as far as standing raises its head`);
    }
  });

  test('a friend with a neck is held there, and one whose head is its body by the middle of its top edge', () => {
    for (const name of everyone()) {
      const spec = PF.get(name), held = L.scruffOf(spec);
      if (PF.standFor(spec)) assertEqual(held.y, PF.neckOf(spec)[1], `${name} is held at its neck`);
      else {
        const top = Math.min(...spec.head.nodes.map(node => node[1]));
        assertEqual(held.y, top + L.LIFT.grip, `${name}, which never stands, is held a grip below its top edge`);
      }
    }
  });

  test('a friend hanging poses in finite numbers, and the hang never touches its face', () => {
    for (const name of everyone()) {
      const kick = L.kicks(name);
      for (const state of HANGS) {
        const partial = L.hang(name, { ...state, kick }), pose = A.sample(partial);
        assert(finite(partial) && finite(pose), `${name} hangs in numbers that are not finite: ${JSON.stringify(state)}`);
        const touched = FACE.filter(field => field in partial);
        assertEqual(touched, [], `${name}'s hang touches its face`);
      }
    }
  });

  test('a friend of the house hangs standing, its legs stretched, its body stretched and its tail tucked in', () => {
    for (const name of houseFriends()) {
      const pose = L.hang(name, { up: 1 });
      assertEqual(pose.rise, 1, `${name} stands out of its seat as it hangs`);
      assert(pose.crouch < 0 && pose.squash > 0 && pose.tail < 0, `${name} hangs without its weight: ${JSON.stringify(pose)}`);
      assertEqual(L.hang(name, { up: 0 }).rise, 0, `${name} is seated before it is lifted`);
    }
  });

  test('Claude, which never stands, hangs as it stands, with nothing but a little sway of its arms in a swing', () => {
    assertEqual(L.hang('claude', { up: 1 }), {}, 'Claude hanging still keeps its shape');
    const swinging = L.hang('claude', { up: 1, angle: 0.6, speed: 4, t: 2, kick: L.kicks('claude') });
    assertEqual(Object.keys(swinging).sort(), ['earL', 'earR'], 'Claude swinging moves nothing but its arms');
    assert(Math.abs(swinging.earL) < 5, `Claude's arms sway ${swinging.earL} degrees, more than a little`);
    assertEqual(L.kicks('claude')(3), {}, 'Claude does not paddle');
    assertEqual(Object.keys(L.landing('claude')(0.1)), ['squash'], 'Claude lands with a squash of the whole');
  });

  test('under reduced motion a friend hangs without swinging, trailing or paddling', () => {
    for (const name of everyone()) {
      const still = L.hang(name, { up: 1, angle: 0.5, speed: 3, t: 2, kick: () => ({ stepL: 9 }), still: true });
      for (const field of ['tilt', 'earL', 'earR', 'stepL', 'stepR']) assert(!still[field], `${name} keeping still moves its ${field}`);
    }
  });

  test('the swing trails the hand: a hand that sets off to the right leaves the feet behind to the left', () => {
    for (const name of everyone()) {
      const swing = L.pendulum(name).step(0.1, 2000, 0);
      assert(swing.angle < 0 && swing.speed < 0, `${name} swings ${swing.angle} as the hand sets off to the right`);
      // Swinging to the left, its legs trail to the right: the right one swings out, and the left one in.
      const trailing = L.hang(name, { up: 1, angle: swing.angle, speed: swing.speed });
      if (PF.standFor(name)) assert(trailing.legR > trailing.legL, `${name}'s legs do not trail the swing`);
    }
  });

  test('a swing goes past its rest, and is all but still within four seconds', () => {
    for (const name of everyone()) {
      const swing = L.pendulum(name, { angle: 0.5 });
      let crossed = false;
      for (let t = 0; t < 4; t += 1 / 60) {
        swing.step(1 / 60);
        if (swing.angle < 0) crossed = true;
      }
      assert(crossed, `${name} creeps back to rest without swinging past it`);
      assert(Math.abs(swing.angle) < 0.06 && swing.energy < 0.06, `${name} still swings ${swing.angle} after four seconds`);
    }
  });

  test('the same hand swings a friend the same way however often a page draws it', () => {
    const at = rate => {
      const swing = L.pendulum('howdi');
      for (let k = 0; k < rate; k++) swing.step(1 / rate, k < rate / 4 ? 1500 : 0, -300);
      return swing.angle;
    };
    assert(Math.abs(at(60) - at(144)) < 1e-9, `drawn at 60 and 144 frames a second the swing ends at ${at(60)} and ${at(144)}`);
    const stalled = L.pendulum('howdi', { angle: 0.3 }).step(30);
    assert(Math.abs(stalled.angle) <= 0.3, 'a stall swings a friend further than it was');
  });

  test('a friend paddles at times of its own, the same each visit, each bout starting and ending at rest', () => {
    const times = Array.from({ length: 1200 }, (_, k) => k / 100);
    for (const name of houseFriends()) {
      const once = L.kicks(name), again = L.kicks(name);
      const moves = times.filter(t => (once(t).stepL || 0) + (once(t).stepR || 0) > 0.5);
      assert(moves.length > 0, `${name} never paddles in twelve seconds`);
      assert(times.every(t => JSON.stringify(once(t)) === JSON.stringify(again(t))), `${name} paddles differently each visit`);
      assertEqual(once(0), {}, `${name} paddles the moment it is picked up`);
    }
    const first = times.find(t => L.kicks('howdi')(t).stepL), second = times.find(t => L.kicks('phy')(t).stepL);
    assert(first !== second, 'Howdi and phy paddle at the same moment');
  });

  test('a landing starts from the hang and ends seated and at rest', () => {
    for (const name of everyone()) {
      const landing = L.landing(name), end = A.sample(landing(landing.duration)), hung = L.hang(name, { up: 1 }), start = landing(0);
      assert(finite(end), `${name} lands in numbers that are not finite`);
      assert(Math.abs(end.squash) < 1e-6 && Math.abs(end.crouch || 0) < 1e-6, `${name} ends its landing squashed: ${JSON.stringify(end)}`);
      if (PF.standFor(name)) {
        assertEqual(end.rise, 0, `${name} ends its landing seated`);
        for (const field of ['rise', 'crouch', 'squash', 'tail', 'armL', 'elbowL', 'legL']) {
          assertEqual(start[field], hung[field], `${name}'s landing starts from its hang's ${field}`);
        }
      }
    }
  });

  test('a page turns a friend by its swing about its scruff, which it finds in the friend\'s box', () => {
    const spec = PF.get('howdi'), view = PF.standingView(spec), s = L.scruffOf(spec);
    const inBox = L.scruffInBox(spec, 270);
    assertEqual([inBox.x, inBox.y], [view.x + s.x, view.y + s.y], 'a box as wide as the view puts the scruff where the view does');
    assertEqual(L.transform({ dx: 3, dy: -40, angle: Math.PI / 6 }), 'translate3d(3px, -40px, 0) rotate(-30deg)', 'feet to the right turn the box back');
  });

  test('a live friend wears the pose its page carries it in, and is drawn on every frame meanwhile', () => {
    const box = document.createElement('div');
    Object.assign(box.style, { position: 'relative', width: '160px', height: '160px' });
    document.body.appendChild(box);
    try {
      const stage = PF.live.stage({ announce: () => {}, reducedMotion: { matches: false } });
      const friend = stage.add(box, 'howdi', { label: 'Howdi', interactive: false });
      stage.draw(0);
      assert(!(friend.rig.pose.rise > 0), 'Howdi stands before it is carried');
      friend.carry = () => L.hang('howdi', { up: 1 });
      stage.draw(0.1);
      assertEqual(friend.rig.pose.rise, 1, 'Howdi carried does not hang');
      assertEqual(stage.pace(friend), 'now', 'Howdi carried is not drawn on every frame');
      friend.carry = () => null;
      stage.draw(0.2);
      assert(!(friend.rig.pose.rise > 0), 'Howdi set down still hangs');
      stage.destroy();
    } finally {
      box.remove();
    }
  });
})();
