// Tests of the rig (lib/fwiends/src/phyfriends.js): extras shown on cue, extras that stay on the ground, and the standing figure.
(function () {
  'use strict';
  const PF = PhyFriends;

  // A small spec with a prop on cue in each place one can be: on an ear, on the head and on the ground. It is
  // not registered (PF.define), since every registered friend must be in the cast.
  const SPEC = {
    name: 'test-props',
    palette: { fur: '#888888' },
    head: { cx: 0, cy: 0, rx: 60, ry: 50 },
    extras: [
      { on: 'earR', show: 'flag', kind: 'ellipse', fill: 'fur', cx: 0, cy: -80, rx: 6, ry: 6 },
      { on: 'base', show: 'side flag', kind: 'ellipse', fill: 'fur', cx: -40, cy: 0, rx: 6, ry: 6 },
      { on: 'ground', show: 'mat', kind: 'ellipse', fill: 'fur', cx: 90, cy: 115, rx: 20, ry: 4 },
    ],
  };

  // A small friend with a seated body and no limbs of its own, so that it sits and stands in that body on the
  // template's limbs, which fold toward STAND_FIT's places as it sits; and one that never stands.
  const STANDER = {
    name: 'test-stander', palette: { fur: '#888888' }, head: { cx: 0, cy: 0, rx: 60, ry: 50 }, body: { cx: 0, cy: 80, rx: 60, ry: 45 },
  };
  const SITTER = { ...STANDER, name: 'test-sitter', stand: false };

  // Runs fn with every friend's body drawn k times as tall as its spec gives it (PF.BODY.height), and puts the height
  // back however fn ends. The core works a friend's figure out once per spec, so fn should use fresh copies of specs.
  function atHeight(k, fn) {
    const height = PF.BODY.height;
    PF.BODY.height = k;
    try {
      return fn();
    } finally {
      PF.BODY.height = height;
    }
  }

  // Whether node b is drawn after node a (later in the document, and so in front of it).
  const after = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

  const withRig = (fn, spec = SPEC) => support.withBoxSync(box => fn(PF.mount(box, spec, { view: PF.standingView(spec) })), 160);
  const rectOf = (rig, part) => rig.parts[part].getBoundingClientRect();
  const drawn = node => !node.closest('[display="none"]');
  const shown = (rig, name) => [...rig.svg.querySelectorAll(`[data-pf-show="${name}"]`)].map(n => !n.hasAttribute('display'));

  test('an extra with a show name is drawn only while the pose shows that name', () => {
    withRig(rig => {
      assertEqual([shown(rig, 'flag'), shown(rig, 'mat')], [[false], [false]], 'hidden at rest');
      rig.setPose({ show: 'flag mat' });
      assertEqual([shown(rig, 'flag'), shown(rig, 'mat')], [[true], [true]]);
      rig.setPose({ show: 'mat' });
      assertEqual([shown(rig, 'flag'), shown(rig, 'mat')], [[false], [true]]);
      rig.setPose({ show: null });
      assertEqual(shown(rig, 'mat'), [false], 'null shows nothing');
    });
    assert(PF.render(SPEC, { pose: { show: 'mat' } }).includes('data-pf-show="mat">'), 'a still draws it shown');
  });

  test('an extra on the ground stays put while the friend hops, squashes or moves', () => {
    withRig(rig => {
      rig.setPose({ show: 'mat' });
      const mat = rig.svg.querySelector('[data-pf-show="mat"]'), before = mat.getBoundingClientRect();
      rig.setPose({ show: 'mat', x: -30, y: -20, squash: 0.2 });
      const after = mat.getBoundingClientRect();
      assertEqual([after.left, after.top], [before.left, before.top]);
      assert(rig.parts.root.getAttribute('transform').includes('translate(-30 -20)'), 'the friend moved');
    });
  });

  test('a friend sits and stands in its seated body, on the same limbs, with nothing swapped', () => {
    withRig(rig => {
      const limbs = ['body', 'armL', 'armR', 'legL', 'legR', 'pawL', 'footR'];
      assert(limbs.every(part => drawn(rig.parts[part])), 'its limbs are drawn while it sits');
      const seated = rig.parts.body.getBoundingClientRect();
      rig.setPose({ rise: 0.5 });
      assert(limbs.every(part => drawn(rig.parts[part])), 'and on the way up');
      rig.setPose({ stance: 'stand', rise: 0 });
      const standing = rig.parts.body.getBoundingClientRect();
      assert(limbs.every(part => drawn(rig.parts[part])), 'and standing');
      assert(Math.abs(standing.width - seated.width) < 0.5 && standing.top < seated.top, 'its body keeps its width and rises');
      assert(!rig.svg.querySelector('[data-pf-when^="stance"]'), 'no part is drawn in one stance only');
    }, STANDER);
  });

  test('the limbs and the ground are fitted to the friend\'s body', () => atHeight(1, () => {
    const S = { ...STANDER }, F = PF.STAND_FIT, stand = PF.standFor(S), [hx, hy] = stand.legs.L.hip, [sx, sy] = stand.arms.L.shoulder;
    assertEqual(stand.ground, 80 + 45 + F.legs, 'the legs show STAND_FIT.legs below the body');
    assertEqual([hx, hy], [60 * F.hip, 80 + 45 - F.hipUp], 'the hips sit inside the bottom of the body');
    const reach = PF.shapes.reachAt(S.body, sy);
    assert(sx < reach && sx > reach - stand.arms.L.width / 2, 'the shoulder sits just inside the body\'s side');
    assertEqual(PF.standLift(S), stand.ground - 131, 'the rig lifts it by the legs it shows below its seat, from the house ground');
    const given = PF.standFor({ ...S, stand: { ground: 150, arms: { shoulder: [30, 70], angle: 12 } } });
    assertEqual([given.ground, given.arms.R.shoulder, given.arms.R.angle], [150, [30, 70], 12], 'a spec may place them itself');
    const oni = PF.standFor({ ...S, body: { ...S.body, onigiri: { taper: 0.6, square: 2 } } });
    assert(oni.arms.L.angle > stand.arms.L.angle + 10, 'arms hang out along the sloping sides of a rice ball');
  }));

  test('a taller body grows down from under the chin, and what rests on the ground drops with its base', () => {
    // At 1.25, the body (top 35, half-height 45) keeps its top and reaches 22.5 lower.
    const SEAT = { paw: { cx: 18, cy: 115, rx: 12, ry: 10 }, foot: { cx: 50, cy: 118, rx: 18, ry: 7 } };
    const plain = atHeight(1, () => {
      const S = { ...STANDER, tail: { base: [40, 110] }, stand: { seat: SEAT } };
      return { ground: PF.groundOf(S), stand: PF.standFor(S), tail: PF.poseState(S, {}).transform.tail };
    });
    atHeight(1.25, () => {
      const S = { ...STANDER, tail: { base: [40, 110] }, stand: { seat: SEAT } }, stand = PF.standFor(S);
      assertEqual(PF.groundOf(S), plain.ground + 22.5, 'the ground drops as far as the base');
      assertEqual(stand.ground, plain.stand.ground + 22.5, 'and so do the feet, standing');
      assertEqual(stand.lift, plain.stand.lift, 'so the friend rises by the same legs');
      assertEqual(stand.seat.paw.L.cy, 115 + 22.5, 'the seated paws drop with it');
      assertEqual(stand.legs.L.hip[1], plain.stand.legs.L.hip[1] + 22.5, 'the hips stay inside the base');
      assert(/<g transform="matrix\(1 0 0 1.25 0 -8.75\)">/.test(PF.render(S)), 'the body and its extras stretch down from its top (35)');
      // The tail is placed last in its transform, at its root (tailPlace).
      const tailY = transform => +[...transform.matchAll(/translate\(([-\d.]+) ([-\d.]+)\)/g)].pop()[2];
      assertEqual([tailY(plain.tail), tailY(PF.poseState(S, {}).transform.tail)], [110, 35 + 75 * 1.25], 'the tail\'s root moves along with the body');
      const given = PF.standFor({ ...S, stand: { ground: 150, arms: { shoulder: [30, 70] }, tail: { base: [40, 115] } } });
      assertEqual([given.ground, given.arms.L.shoulder, given.tail.base], [150 + 22.5, [30, 35 + 35 * 1.25], [40, 35 + 80 * 1.25]],
        'what a spec places on the body moves along with it, and its ground drops');
      assertEqual(PF.groundOf({ ...SITTER }), 131, 'a friend that never stands keeps its body, on the house ground');
    });
  });

  test('an onigiri body is a rice ball: narrower at the top by its taper, squared off at the base by its square, with its tufts kept', () => {
    const E = { cx: 0, cy: 80, rx: 60, ry: 45, fluff: [{ from: 20, to: 60, n: 2, len: 6, sym: true }] };
    const R = PF.shapes.reachAt, O = { ...E, onigiri: { taper: 0.6, square: 2 } }, point = { ...E, onigiri: { taper: 1, square: 0 } };
    assertEqual(PF.shapes.shapeD({ ...E, onigiri: 0 }, 7), PF.shapes.shapeD(E, 7), 'onigiri: 0 is the ellipse itself');
    assert(R(O, 50) < 0.75 * R(E, 50), 'narrower under the chin');
    assert(R(O, 118) > 1.2 * R(E, 118), 'broader near the base, where it is squared off');
    const bottom = PF.shapes.outlineOf(O).point(90);
    assert(Math.abs(bottom[0]) < 1e-6 && Math.abs(bottom[1] - 125) < 1e-6, 'its base rests where the ellipse\'s bottom did');
    assert(Math.abs(PF.shapes.outlineOf(O).point(80)[1] - 125) < 1.5, 'and is flat');
    assert(Math.abs(PF.shapes.outlineOf(point).point(-90)[0]) < 1e-6 && R(point, 118) < R(E, 118), 'a taper of 1 comes to a point at the top; square 0 leaves the base round');
    assertEqual(PF.shapes.shapeD({ ...E, onigiri: 1 }, 7), PF.shapes.shapeD({ ...E, onigiri: { ...PF.ONIGIRI } }, 7), 'onigiri: 1 is the house rice ball (PF.ONIGIRI)');
    assertEqual(PF.shapes.fluffy(O).filter(n => n.c).length, PF.shapes.fluffy(E).filter(n => n.c).length, 'the same tufts');
  });

  test('a rice ball\'s belly keeps its sides full on the way up: a pear, as narrow under the chin and on the same base', () => {
    const E = { cx: 0, cy: 80, rx: 60, ry: 45 }, R = PF.shapes.reachAt, O = PF.shapes.outlineOf, d = s => PF.shapes.shapeD(s, 3);
    const cone = { ...E, onigiri: { taper: 0.8, square: 0, belly: 0 } }, pear = { ...E, onigiri: { taper: 0.8, square: 0, belly: 0.6 } };
    assert(Math.abs(R(cone, 80) - 60 * 0.6) < 0.5, `without a belly, its sides run straight: halfway up, halfway between its top and its base (${R(cone, 80)})`);
    assert(R(pear, 80) > R(cone, 80) + 5, 'with one, it is fuller halfway up');
    assert(R(pear, 40) < 0.5 * R(E, 40), 'and still narrow under the chin');
    assertEqual([O(pear).point(90), O(pear).point(-90)], [O(cone).point(90), O(cone).point(-90)], 'between the same top and the same base');
    assert(PF.ONIGIRI.belly > 0, 'the house\'s rice ball has a belly');
    assertEqual(d({ ...E, onigiri: { taper: 0.8, square: 0 } }), d({ ...E, onigiri: { taper: 0.8, square: 0, belly: PF.ONIGIRI.belly } }), 'which a rice ball of its own takes unless it gives one');
    assertEqual(d({ ...E, onigiri: 0.5 }), d({ ...E, onigiri: { taper: PF.ONIGIRI.taper / 2, square: PF.ONIGIRI.square / 2 } }), 'as one given as a number does');
  });

  test('a friend with stand: false, or without a body, keeps its seated figure in any stance', () => {
    withRig(rig => {
      const seated = rig.parts.root.getAttribute('transform');
      rig.setPose({ stance: 'stand', armL: 90 });
      assert(drawn(rig.parts.body) && !rig.parts.legL && !rig.parts.armL, 'no limbs');
      assertEqual(rig.parts.root.getAttribute('transform'), seated, 'not lifted');
    }, SITTER);
    assertEqual(PF.standFor(SPEC), null, 'a friend without a body has nothing to hang limbs on');
    assertEqual(PF.riseOf(SPEC, { stance: 'stand' }), 0, 'and is never raised');
    assertEqual(PF.standFor({ ...STANDER, body: { nodes: [[0, 40], [40, 120], [-40, 120]] } }), null, 'nor has one whose body is drawn in nodes');
    const round = { ...STANDER, name: 'test-round', body: { cy: 80, rx: 60 }, stand: { seat: { paw: { cx: 20, cy: 110, rx: 10 } } } };
    for (const pose of [{ stance: 'sit' }, { rise: 0.5 }, { stance: 'stand' }]) {
      assert(!PF.render(round, { pose }).includes('NaN'), `a round body and paw, their defaults left out, draw (${JSON.stringify(pose)})`);
    }
  });

  test('a standing friend\'s feet rest on the ground where its seated paws do', () => {
    withRig(rig => {
      rig.setPose({ stance: 'stand' });
      const unit = rig.svg.getBoundingClientRect().height / PF.STANDING_BOX, ground = rig.svg.getBoundingClientRect().bottom;
      for (const foot of ['footL', 'footR']) assert(Math.abs(rectOf(rig, foot).bottom - ground) < 1.5 * unit, `${foot} on the ground`);
    }, STANDER);
  });

  test('its feet stay planted while it crouches and leans, and a step lifts that foot alone', () => {
    withRig(rig => {
      rig.setPose({ stance: 'stand' });
      const unit = rig.svg.getBoundingClientRect().height / PF.STANDING_BOX;
      const [left, right, body] = ['footL', 'footR', 'body'].map(part => rectOf(rig, part));
      rig.setPose({ crouch: 12, lean: 8 });
      for (const [part, before] of [['footL', left], ['footR', right]]) {
        const after = rectOf(rig, part);
        assert(Math.abs(after.left - before.left) < 0.5 && Math.abs(after.bottom - before.bottom) < 0.5, `${part} stays put`);
      }
      const middle = rect => (rect.top + rect.bottom) / 2, drop = (middle(rectOf(rig, 'body')) - middle(body)) / unit;
      assert(Math.abs(drop - 12) < 1, `the upper body dropped by the crouch (by ${drop.toFixed(1)} units)`);
      rig.setPose({ crouch: 0, lean: 0, stepL: 10 });
      assert(Math.abs(left.bottom - rectOf(rig, 'footL').bottom - 10 * unit) < 0.5, 'the left foot rose by its step');
      assert(Math.abs(rectOf(rig, 'footR').bottom - right.bottom) < 0.5, 'the right foot stayed');
    }, STANDER);
  });

  test('an arm raises outward in front of the head, and in its own layer while over names it', () => {
    withRig(rig => {
      rig.setPose({ stance: 'stand' });
      const rest = rectOf(rig, 'pawL');
      rig.setPose({ armL: 90 });
      const raised = rectOf(rig, 'pawL');
      assert(raised.left < rest.left && raised.top < rest.top, 'the left paw moved out and up');
      const slotOf = part => rig.parts[part].parentNode.getAttribute('data-pf');
      assertEqual(slotOf('armL'), 'armsUnder');
      assert(after(rig.parts.head, rig.parts.armsUnder), 'in front of the head');
      rig.setPose({ over: 'armL' });
      assertEqual([slotOf('armL'), slotOf('armR')], ['armsOver', 'armsUnder']);
      rig.setPose({ over: null });
      assertEqual(slotOf('armL'), 'armsUnder', 'and back');
    }, STANDER);
    assert(PF.render(STANDER, { pose: { stance: 'stand', over: 'armR' } }).match(/data-pf="armsOver"[^>]*>(<g[^>]*>)?<g data-pf="armR"/), 'a still draws it in front');
  });

  // A friend whose seated drawing has its own forepaws and hind feet, the feet with soles that face us only seated.
  const SEATED = {
    ...STANDER, name: 'test-seated',
    stand: { seat: { paw: { cx: 20, cy: 98, rx: 12, ry: 22 }, foot: { cx: 50, cy: 109, rx: 18, ry: 11, rot: -10 } } },
    extras: [{ on: 'feet', sole: true, kind: 'ellipse', fill: 'fur', cx: -2, cy: 1, rx: 8, ry: 6 }],
  };
  const placeOf = transform => transform.match(/translate\(([-\d.]+) ([-\d.]+)\)/).slice(1).map(Number);

  test('a friend is one figure, whose stance is any height between sitting and standing', () => {
    const at = pose => PF.poseState(STANDER, pose);
    const same = (a, b) => JSON.stringify([a.transform, a.paths]) === JSON.stringify([b.transform, b.paths]);
    assert(same(at({ stance: 'sit' }), at({ stance: 'stand', rise: -1 })), 'sitting is standing risen by -1');
    assert(same(at({ stance: 'stand' }), at({ stance: 'sit', rise: 1 })), 'standing is sitting risen by 1');
    assert(same(at({ stance: 'sit', rise: 3 }), at({ stance: 'stand' })), 'it rises no further than standing');
    const lift = PF.standLift(STANDER), heights = Array.from({ length: 21 }, (_, i) => PF.riseOf(STANDER, { rise: i / 20 }));
    assert(heights[0] === 0 && heights[20] === lift && heights.every((h, i) => i === 0 || h >= heights[i - 1]), `its head rises with it (${heights})`);
    assertEqual(PF.riseOf(STANDER, { rise: PF.RISE.hips[0] }), 0, 'once its feet have come in under it, and not before');
    assertEqual(PF.riseOf(STANDER, { stance: 'stand', crouch: 5 }), lift - 5, 'and a crouch lowers it');
  });

  test('standing up and sitting down, the hips move no faster than when they kept pace with the rise, and settle on the seat', () => {
    const A = PF.anim, FPS = 600, FRAME = FPS / 30, clamp = u => Math.min(1, Math.max(0, u));
    for (const name of support.houseFriends().filter(n => PF.standFor(n))) {
      const lift = PF.standLift(name);
      for (const [move, stance] of [['standUp', 'sit'], ['sitDown', 'stand']]) {
        const clip = A.layer(A.still({ stance }), A.make[move]()), n = Math.round(clip.duration * FPS);
        const poses = Array.from({ length: n + 1 }, (_, i) => A.sample(clip, i / FPS));
        // The height of the hips, and its height when they kept pace with the rise (the stance plus its rise).
        const height = poses.map(p => PF.riseOf(name, p)), kept = poses.map(p => {
          const up = clamp((p.stance === 'stand' ? 1 : 0) + (p.rise || 0));
          return lift - Math.min(lift, (p.crouch || 0) * up + lift * (1 - up));
        });
        // The largest change of each over a frame at 30 frames a second, and the change over the frame in which the
        // hips leave or reach the seat.
        const steps = h => h.slice(FRAME).map((v, i) => Math.abs(v - h[i])), most = h => Math.max(...steps(h));
        const seated = height.map(h => h <= 1e-9), at = move === 'standUp' ? seated.lastIndexOf(true) : seated.indexOf(true);
        const landing = Math.abs(height[at] - height[move === 'standUp' ? at + FRAME : at - FRAME]);
        assert(most(height) <= most(kept) + 1e-9, `${name} ${move}: the hips move ${most(height).toFixed(2)} in a frame, against ${most(kept).toFixed(2)}`);
        assert(landing <= most(height) / 5, `${name} ${move}: the hips move ${landing.toFixed(2)} in the frame at the seat, against ${most(height).toFixed(2)} at most`);
      }
    }
  });

  test('as it sits, its limbs fold: feet out beside its base, paws in front, and nothing jumps', () => {
    // Where the left foot and paw are on the page, in head units: the feet are planted in the figure's own space,
    // and the paws hang from the upper body, which is raised by riseOf above where it sits.
    const stand = PF.standFor(STANDER), places = rise => {
      const t = PF.poseState(STANDER, { rise }).transform, [foot, paw] = ['footL', 'pawL'].map(part => placeOf(t[part]));
      return [foot, [paw[0], paw[1] - PF.riseOf(STANDER, { rise })]];
    };
    const [[footX0, footY0], [pawX0, pawY0]] = places(0), [[footX1, footY1], [pawX1, pawY1]] = places(1);
    assert(footX0 < footX1 - 10, 'the seated feet rest further out');
    assert(Math.abs(pawX0) < Math.abs(pawX1) - 10, 'the seated paws come in, in front of the body');
    assert(pawY0 > pawY1, 'and down');
    const foot = stand.legs.L, ground = stand.ground - foot.ankle;
    for (const rise of [0, 0.3, 0.7, 1]) assert(Math.abs(places(rise)[0][1] - ground) < 1e-6, `the feet stay on the ground (rise ${rise})`);
    // The same of a friend whose seated paws and feet are its own drawing's.
    const own = rise => {
      const t = PF.poseState(SEATED, { rise }).transform, [foot, paw] = ['footL', 'pawL'].map(part => placeOf(t[part]));
      return [foot, [paw[0], paw[1] - PF.riseOf(SEATED, { rise })]];
    };
    for (const [label, at] of [['the template\'s places', places], ['a seated drawing', own]]) {
      let step = 0;
      for (let i = 1; i <= 40; i++) {
        const [a, b] = [at((i - 1) / 40), at(i / 40)];
        step = Math.max(step, ...a.map((p, k) => Math.hypot(p[0] - b[k][0], p[1] - b[k][1])));
      }
      // Each foot steps in over a quarter of the rise or so (half of PF.RISE.feet), eased, so it moves fastest there.
      assert(step < 6.5, `${label}: a fortieth of the way up moves a paw or a foot at most ${step.toFixed(2)} units`);
    }
  });

  test('standing up, each foot steps in, the left and then the right, lifted as it goes, and a foot on the ground stays put', () => {
    const stand = PF.standFor(STANDER), ground = stand.ground - stand.legs.L.ankle, n = 400;
    const frames = Array.from({ length: n + 1 }, (_, i) => {
      const t = PF.poseState(STANDER, { rise: i / n }).transform;
      return ['footL', 'footR'].map(part => placeOf(t[part]));
    });
    const lifted = frames.map(feet => feet.map(([, y]) => y < ground - 1e-6));
    for (const [k, S] of [[0, 'L'], [1, 'R']]) {
      for (let i = 1; i <= n; i++) {
        if (lifted[i][k] || lifted[i - 1][k]) continue;
        assert(Math.abs(frames[i][k][0] - frames[i - 1][k][0]) < 1e-6, `foot ${S} slides along the ground at rise ${i / n}`);
      }
      const top = ground - Math.min(...frames.map(feet => feet[k][1]));
      assert(Math.abs(top - PF.RISE.step) < 0.5, `foot ${S} lifts ${top.toFixed(2)} as it steps`);
    }
    const lastL = lifted.map(feet => feet[0]).lastIndexOf(true), firstR = lifted.findIndex(feet => feet[1]);
    assert(lastL > 0 && firstR > lastL && firstR / n < PF.RISE.feet[1],
      `the left foot steps in (to rise ${lastL / n}), then the right (from ${firstR / n}), and sitting down the other way round`);
  });

  test('standing up, its feet come in under it before its hips rise, its paws go up with it, and its legs never splay', () => {
    const SEATED_PAWS = { ...SEATED, name: 'test-rising' };
    const at = rise => {
      const t = PF.poseState(SEATED_PAWS, { rise }).transform, [foot, paw] = ['footL', 'pawL'].map(part => placeOf(t[part]));
      return { foot, paw, height: PF.riseOf(SEATED_PAWS, { rise }) };
    };
    const [sat, stood] = [at(0), at(1)], gathered = at(PF.RISE.feet[1]);
    assert(Math.abs(gathered.foot[0] - stood.foot[0]) < 1e-6 && gathered.height < stood.height / 2,
      `its feet are under it (${gathered.foot[0]}) before its hips are halfway up (${gathered.height.toFixed(2)} of ${stood.height})`);
    for (let i = 0; i <= 20; i++) {
      const rise = PF.RISE.arms[0] * i / 20, now = at(rise);
      assertEqual(now.paw, sat.paw, `until it is halfway up, its paws keep their place on the body (rise ${rise})`);
      assert(Math.abs(now.foot[0]) <= Math.abs(sat.foot[0]) + 1e-6, `and its feet never go out further than seated (rise ${rise})`);
    }
    let last = sat.foot[0];
    for (let i = 1; i <= 40; i++) {
      const x = at(i / 40).foot[0];
      assert(Math.abs(x) <= Math.abs(last) + 1e-6, `its feet come in and never go back out (${last} to ${x} at rise ${i / 40})`);
      last = x;
    }
  });

  test('seated, its arms hang straight down in front of its body to its paws, from where the house hangs its forelegs, sleeves and all', () => atHeight(1, () => {
    const NUBBED = {
      ...STANDER, name: 'test-nubbed',
      stand: { seat: { paw: { cx: 18, cy: 115, rx: 12, ry: 10 } }, arms: { bands: [{ from: 0, to: 0.4, color: 'fur', grow: 2 }] } },
    };
    // The arm's round end lies STAND_FIT.forelegs of the body's half-height (45) below its center (80), and the arm is
    // as wide as the paw is tall (20), so its shoulder is half that width lower.
    const arm = PF.standFor(NUBBED).seat.arms.L, from = 80 + 45 * PF.STAND_FIT.forelegs;
    assertEqual([arm.shoulder[0], arm.angle, arm.width], [18, 0, 20], 'over its paw, straight, and as wide as the paw is tall');
    assert(Math.abs(arm.shoulder[1] - (from + 10)) < 1e-9 && Math.abs(arm.length - (115 - from - 10)) < 1e-9,
      `its round end where the forelegs hang from (${from}): shoulder ${arm.shoulder[1]}, length ${arm.length}`);
    assertEqual(placeOf(PF.poseState(NUBBED, { stance: 'sit' }).transform.pawL), [-18, 115], 'its end at the paw');
    withRig(rig => {
      const width = name => rig.svg.querySelector(`[data-pf-d="${name}"]`).getBBox().width;
      assert(Math.abs(width('armL:0') - width('armL') - 4) < 0.5, `seated, its sleeve stands proud of it (${(width('armL:0') - width('armL')).toFixed(2)})`);
    }, NUBBED);
    const folded = { ...NUBBED, name: 'test-folded', stand: { ...NUBBED.stand, seat: { ...NUBBED.stand.seat, arms: { length: 0 } } } };
    assertEqual(PF.standFor(folded).seat.arms.L.shoulder, [18, 115], 'an arm given length 0 folds into its paw');
  }));

  // The page box of an ellipse { cx, cy, rx, ry } given in head units, in a rig's standing view.
  const boxOf = (rig, spec, { cx, cy, rx, ry }) => {
    const svg = rig.svg.getBoundingClientRect(), unit = svg.height / PF.STANDING_BOX, view = PF.standingView(spec);
    return { left: svg.left + (view.x + cx - rx) * unit, right: svg.left + (view.x + cx + rx) * unit,
      top: svg.top + (view.y + cy - ry) * unit, bottom: svg.top + (view.y + cy + ry) * unit };
  };
  const near = (a, b, label) => assert(['left', 'right', 'top', 'bottom'].every(k => Math.abs(a[k] - b[k]) < 1),
    `${label}: ${['left', 'right', 'top', 'bottom'].map(k => `${a[k].toFixed(1)}/${b[k].toFixed(1)}`).join(' ')}`);

  test('seated, its paws and feet are its seated drawing\'s; standing, the template\'s', () => atHeight(1, () => {
    const seated = { ...SEATED };
    withRig(rig => {
      const shape = part => rig.parts[`${part}seat`].querySelector('path').getBoundingClientRect();
      near(shape('pawL'), boxOf(rig, seated, { cx: -20, cy: 98, rx: 12, ry: 22 }), 'the left forepaw');
      near(shape('pawR'), boxOf(rig, seated, { cx: 20, cy: 98, rx: 12, ry: 22 }), 'the right forepaw');
      const tilted = boxOf(rig, seated, { cx: 50, cy: 109, rx: 18, ry: 11 }), foot = shape('footR');
      assert(Math.abs((foot.left + foot.right) / 2 - (tilted.left + tilted.right) / 2) < 1 && Math.abs(foot.bottom - foot.top - 2 *
        Math.hypot(18 * Math.sin(10 * Math.PI / 180), 11 * Math.cos(10 * Math.PI / 180)) * (tilted.bottom - tilted.top) / 22) < 1, 'the right hind foot, turned');
      // How much of its height the sole keeps (its frame's vertical scale about the foot's lower edge).
      const sole = () => Number(rig.parts.footLsole.getAttribute('transform').match(/scale\(1 ([-\d.]+)\)/)[1]);
      assert(sole() === 1 && rig.parts.footLsole.getBoundingClientRect().height > 5, 'its sole faces us');
      rig.setPose({ rise: 0.2 });
      const early = sole();
      rig.setPose({ rise: PF.RISE.feet[1] });
      const gathered = sole();
      rig.setPose({ stance: 'stand' });
      const paw = PF.standFor(seated).arms.L.paw;
      const [kx, ky] = rig.parts.pawLseat.getAttribute('transform').match(/scale\(([-\d.]+) ([-\d.]+)\)/).slice(1).map(Number);
      assert(Math.abs(kx * 12 - paw.rx) < 0.2 && Math.abs(ky * 22 - paw.ry) < 0.2, 'standing, the paw is the template\'s');
      assert(early > 0 && early < 1 && gathered === 0 && sole() === 0,
        `the sole flattens as the feet come in under it, to nothing once they have (${early} of it a fifth of the way up)`);
    }, seated);
  }));

  test('the house\'s limbs narrow to a paw and a foot broader than the wrist and the ankle, and an arm hangs in a curve that a raised arm leaves behind', () => atHeight(1, () => {
    const D = PF.STAND_DEFAULT, nodes = PF.shapes.limbNodes(PF.shapes.limbArc([0, 0], Math.PI / 2, 0, 42), 42, { width: 20, taper: 0.3 });
    assert(Math.abs(nodes[0].x + 10) < 1e-6 && Math.abs(nodes[7].x + 7) < 1e-6 && Math.abs(nodes[7].y - 42) < 1e-6,
      'a limb is as wide as its width where it leaves the body, and narrower by its taper at its end');
    for (const [name, limb, end] of [['arm', D.arms, D.arms.paw], ['leg', D.legs, D.legs.foot]]) {
      assert(limb.taper > 0 && limb.width * (1 - limb.taper) < 2 * end.rx - 4, `the ${name} ends narrower than what it ends in is broad`);
    }
    const straight = { ...STANDER, name: 'test-straight', stand: { arms: { bend: 0 } } };
    const pawAt = (spec, pose) => placeOf(PF.poseState(spec, { stance: 'stand', ...pose }).transform.pawL);
    assert(D.arms.bend < 0 && pawAt({ ...STANDER }, {})[0] > pawAt(straight, {})[0] + 2, 'at rest, the left paw curls in toward the body\'s side');
    assertEqual(pawAt({ ...STANDER }, { armL: 70, elbowL: 40 }), pawAt(straight, { armL: 70, elbowL: 40 }), 'a wave is the pose\'s own, whatever the hang');
    const ahead = facing => pawAt({ ...STANDER }, { facing })[0] - pawAt(straight, { facing })[0];
    assert(ahead(90) > 2 && ahead(270) < -2, `side-on, the paw curls forward, whichever way the friend faces (${ahead(90)}, ${ahead(270)})`);
    assertEqual(pawAt({ ...SEATED }, { stance: 'sit' }), [-20, 98], 'and seated, the arm hangs straight down to its paw');
  }));

  test('standing, the house\'s foot is its ellipse on top and flat underneath, into which its seated ellipse settles as the leg unfolds', () => atHeight(1, () => {
    const seated = { ...SEATED }, foot = PF.STAND_DEFAULT.legs.foot, O = PF.shapes.outlineOf, R = PF.shapes.reachAt;
    const flat = { cx: 0, cy: 0, rx: foot.rx, ry: foot.ry, onigiri: foot.onigiri }, oval = { cx: 0, cy: 0, rx: foot.rx, ry: foot.ry };
    const same = (a, b) => Math.abs(a - b) < 1e-6;
    assert(same(O(flat).point(90)[1], foot.ry) && same(O(flat).point(-90)[1], -foot.ry) && same(O(flat).point(0)[0], foot.rx), 'the foot fills its ellipse\'s box');
    assert(R(flat, 0.85 * foot.ry) > R(oval, 0.85 * foot.ry) + 2, 'it is flatter underneath than the ellipse');
    assert([-0.9, -0.6, -0.3].every(y => same(R(flat, y * foot.ry), R(oval, y * foot.ry))), 'and the ellipse itself on top, so that what is drawn on the ellipse lies on the foot');
    assert(PF.ONIGIRI.flat === 0 && same(R({ ...oval, onigiri: { taper: 0, square: 0 } }, 0.85 * foot.ry), R(oval, 0.85 * foot.ry)), 'the house\'s rice ball, the body\'s, is round underneath');
    const shape = pose => PF.poseState(seated, pose).paths.footLshape;
    assertEqual(shape({ stance: 'sit' }), PF.shapes.ellipseD({ rx: 18, ry: 11, rot: -10 }), 'seated, the foot is its seated drawing\'s ellipse');
    assert(shape({ stance: 'stand' }) !== shape({ stance: 'sit' }) && shape({ rise: 0.2 }) !== shape({ stance: 'stand' }) && shape({ rise: 0.2 }) !== shape({ stance: 'sit' }),
      'it settles into the standing foot on the way up');
    const ovalFooted = { ...seated, name: 'test-oval-feet', stand: { ...seated.stand, legs: { foot: { cx: 0, cy: 2, rx: foot.rx, ry: foot.ry, onigiri: 0 } } } };
    assert(!('footLshape' in PF.poseState(ovalFooted, { stance: 'stand' }).paths), 'a foot that is an ellipse standing keeps its seated outline');
    const standing = spec => {
      let box;
      withRig(rig => {
        rig.setPose({ stance: 'stand' });
        box = rig.parts.footLseat.querySelector('path').getBoundingClientRect();
      }, spec);
      return box;
    };
    near(standing(seated), standing(ovalFooted), 'standing, the foot fills the box that the ellipse would, down to the ground');
    withRig(rig => {
      const drawn = rig.svg.querySelectorAll('[data-pf-d="footLshape"]');
      assert(drawn.length === 2 && drawn[0].closest('clipPath') && drawn[1].closest('[data-pf="footLseat"]'), 'the pose redraws the foot and the clip of what lies on it');
      rig.setPose({ stance: 'stand' });
      assert([...drawn].every(path => path.getAttribute('d') === shape({ stance: 'stand' })), 'both, as it stands');
    }, seated);
  }));

  test('a leg that narrows to its ankle still stands on the ground, however thick it is', () => atHeight(1, () => {
    const foot = PF.STAND_DEFAULT.legs.foot, low = (foot.cy || 0) + foot.ry;
    const ankleOf = legs => PF.standFor({ ...STANDER, stand: { legs } }).legs.L.ankle;
    assertEqual(ankleOf({ width: 40, taper: 0.25, ankle: 20 }), 15, 'an ankle set for the full width comes down to the leg\'s round end');
    assertEqual(ankleOf({ width: 20, taper: 0.25, ankle: 20 }), low, 'or to the foot\'s bottom, where that is lower');
    assertEqual(ankleOf({ width: 40, taper: 0.25, ankle: 9 }), 9, 'and a lower ankle stays where it is given');
  }));

  test('its feet lie in front of its body, and a crouch drops its paws with the body, by the crouch and no more', () => {
    withRig(rig => {
      const upper = [...rig.parts.upper.children].map(n => n.getAttribute('data-pf'));
      assert(upper.indexOf('feet') > upper.indexOf('body') && rig.parts.footL.closest('[data-pf="feet"]'), 'the feet come after the body');
      assert(rig.parts.legL.closest('[data-pf="legs"]') && !rig.parts.legL.contains(rig.parts.footL), 'the leg hoses stay behind it');
      rig.setPose({ stance: 'stand' });
      const unit = rig.svg.getBoundingClientRect().height / PF.STANDING_BOX, [foot, paw] = ['footL', 'pawL'].map(part => rectOf(rig, part));
      rig.setPose({ crouch: 10 });
      assert(Math.abs(rectOf(rig, 'footL').top - foot.top) < 0.5, 'a crouch leaves the feet where they stand');
      assert(Math.abs((rectOf(rig, 'pawL').top - paw.top) / unit - 10) < 0.5, 'and drops the paws by as much as the body');
    }, SEATED);
  });

  test('the body and its clothes, the scarf, the head, then the arms, whose shoulders tuck under the scarf and head', () => {
    const order = rig => ['armsUnder', 'pawsUnder', 'armsOver'].map(slot => [...rig.parts[slot].children].map(n => n.getAttribute('data-pf')));
    const SCARFED = { ...SEATED, name: 'test-scarfed', extras: [...(SEATED.extras || []), { on: 'scarf', kind: 'ellipse', fill: 'fur', cx: 0, cy: 60, rx: 30, ry: 12 }] };
    withRig(rig => {
      const { body, scarf, head, armsUnder, armsOver } = rig.parts, svg = rig.svg;
      assert(after(body, scarf) && after(scarf, head) && after(head, armsUnder) && after(armsUnder, armsOver), 'body, scarf, head, arms, then an arm over all');
      const mask = rig.parts.tuck.getAttribute('data-pf-mask'), held = svg.querySelector(`mask[id="${mask.slice(5, -1)}"]`);
      const copies = () => [scarf, head].map(part => held.querySelector(`use[data-pf-href="#${part.id}"]`));
      assert(held && copies().every(Boolean), 'the arms are masked where the scarf or the head is drawn');
      assert(copies().every(n => !n.hasAttribute('href')), 'its copies of them point at nothing while the friend sits, when a copy would cost every frame for nothing');
      assert(rig.parts.tuck.contains(armsUnder) && !rig.parts.tuck.hasAttribute('mask'), 'but not while the friend sits, when the mask would hide nothing');
      assert(!/<g data-pf="tuck"[^>]* mask=/.test(PF.render(SCARFED)) && /<g data-pf="tuck"[^>]* mask=/.test(PF.render(SCARFED, { pose: { rise: 0.1 } })),
        'a still takes it only once the friend has risen too');
      rig.setPose({ stance: 'stand' });
      assertEqual(rig.parts.tuck.getAttribute('mask'), mask, 'standing, they take it');
      assertEqual(copies().map(n => n.getAttribute('href')), [`#${scarf.id}`, `#${head.id}`], 'and its copies point at the scarf and the head');
      const tuck = PF.standFor(SCARFED).tuck, arm = PF.standFor(SCARFED).arms.L;
      const radius = () => +/scale\(([\d.]+)\)/.exec(rig.parts.tuckL.getAttribute('transform'))[1];
      assert(rig.parts.tuckL && radius() == +(arm.length * tuck).toFixed(2), 'within the tuck of the shoulder');
      assert(after(armsUnder, rig.parts.pawsUnder) && !rig.parts.pawsUnder.closest('[mask*="-tuck"]') && armsUnder.closest('[mask*="-tuck"]'), 'the paws come after the arms, and never tuck');
      assertEqual(order(rig), [['armL', 'armR'], ['pawL', 'pawR'], []]);
      rig.setPose({ stance: 'sit', rise: 0.5 });
      assert(radius() >= arm.width / 2, `on the way up, the tuck takes in the round end of the hose (${radius()})`);
      const ink = () => rig.parts.tuckInk.getAttribute('opacity');
      assert(held.contains(rig.parts.tuckInk) && ink() === '0', 'halfway up, the arms keep their seated fold in front of the scarf, untucked');
      rig.setPose({ rise: 0.75 });
      assertEqual(ink(), '1', 'halfway down to the sides, they tuck fully');
      rig.setPose({ rise: 0.6 });
      assertEqual(ink(), '0.21', 'and before that only partly, so that they slide under the scarf as they come down');
      rig.setPose({ stance: 'stand', rise: 0, over: 'armL' });
      assertEqual(rig.parts.armL.parentNode.getAttribute('data-pf'), 'armsOver', 'an arm that over names lies whole over everything');
      assertEqual(order(rig), [['armR'], ['pawR'], ['armL', 'pawL']], 'its paw with it');
      rig.setPose({ over: 'armR armL' });
      assertEqual(order(rig), [[], [], ['armL', 'armR', 'pawL', 'pawR']], 'both arms over everything, then both paws, so that paws clasped together lie on the arms');
      rig.setPose({ over: null });
      assertEqual(order(rig), [['armL', 'armR'], ['pawL', 'pawR'], []], 'and back, in the order a render draws them');
    }, SCARFED);
    withRig(rig => {
      assert(!rig.parts.scarf, 'a friend without a scarf has no scarf layer');
      assert(after(rig.parts.head, rig.parts.armsUnder), 'and its arms are in front of its head');
    }, SEATED);
  });

  test('a spec may fit the template to itself', () => atHeight(1, () => {
    const fit = PF.standFor({ ...STANDER, stand: { fit: { legs: 18, hip: 0.3 } } });
    assertEqual([fit.ground, fit.legs.L.hip[0]], [80 + 45 + 18, 60 * 0.3]);
    const E = { cx: 0, cy: 80, rx: 60, ry: 45 }, d = s => PF.shapes.shapeD(s, 3);
    assertEqual(d({ ...E, onigiri: { taper: PF.ONIGIRI.taper, square: PF.ONIGIRI.square } }), d({ ...E, onigiri: 1 }), 'the rice ball\'s own taper and squareness');
    assertEqual(d({ ...E, onigiri: { taper: PF.ONIGIRI.taper / 2, square: PF.ONIGIRI.square / 2 } }), d({ ...E, onigiri: 0.5 }), 'a number scales both');
  }));

  test('a limb\'s arc keeps its length however it bends, and bendFor inverts it', () => {
    const L = 40, arc = PF.shapes.limbArc([0, 0], Math.PI / 2, Math.PI / 2, L);
    const [x, y] = arc(L), chord = Math.hypot(x, y);
    assert(Math.abs(chord - L * Math.sin(Math.PI / 4) / (Math.PI / 4)) < 1e-6, 'a quarter turn spans the chord of its arc');
    const b = PF.shapes.bendFor(chord, L);
    assert(Math.abs(b - Math.PI / 2) < 1e-6, 'bendFor inverts it');
    assert(PF.shapes.bendFor(L, L) < 1e-6, 'a straight limb');
  });

  test('seated, a friend ignores the arm, leg, tip and crouch fields', () => {
    const at = pose => JSON.stringify(PF.poseState(STANDER, pose));
    assertEqual(at({ stance: 'sit', armL: 120, elbowR: -60, legL: 20, stepR: 6, tip: 10, crouch: -4 }), at({ stance: 'sit' }));
    assertEqual(PF.riseOf(STANDER, { stance: 'sit', crouch: -4 }), 0, 'a crouch that would raise it leaves its head where it sits');
  });

  const middleOf = rect => [(rect.left + rect.right) / 2, (rect.top + rect.bottom) / 2];

  // The seated friend with forelegs of a length of its own, so that how far they reach in a lean does not turn on
  // where the house hangs a foreleg from (STAND_FIT.forelegs) or on how tall it draws the body (BODY.height).
  const LEANER = { ...SEATED, name: 'test-leaner', stand: { seat: { ...SEATED.stand.seat, arms: { length: 12 } } } };

  test('seated, a friend leans from its seat, head and all, its base and its forepaws staying where they rest, as far as its arms reach', () => {
    withRig(rig => {
      const unit = rig.svg.getBoundingClientRect().height / PF.STANDING_BOX, parts = ['head', 'pawL', 'pawR', 'body'];
      const [head, pawL, pawR] = parts.map(part => rectOf(rig, part));
      // The bottom of the body, where the page has it: a box about the turned body would reach lower than the body.
      const box = rig.parts.body.getBBox(), base = () => new DOMPoint(box.x + box.width / 2, box.y + box.height).matrixTransform(rig.parts.body.getScreenCTM());
      const rested = base();
      rig.setPose({ lean: 10 });
      const moved = (now, then) => Math.hypot(...middleOf(now).map((v, i) => (v - middleOf(then)[i]) / unit));
      assert((middleOf(rectOf(rig, 'head'))[0] - middleOf(head)[0]) / unit > 10, 'the head leans to the right');
      // The arm on the side it leans away from stretches (STRETCH) to keep its paw down, and lifts it a little once it
      // can stretch no further.
      for (const [part, then] of [['pawL', pawL], ['pawR', pawR]]) assert(moved(rectOf(rig, part), then) < 3, `${part} stays planted (moved ${moved(rectOf(rig, part), then).toFixed(1)} units)`);
      assert(Math.hypot(base().x - rested.x, base().y - rested.y) / unit < 1, 'the body rests on its base');
    }, LEANER);
  });

  test('standing, tip turns the whole figure about its planted feet, and counts for nothing while it sits', () => {
    withRig(rig => {
      rig.setPose({ stance: 'stand' });
      const unit = rig.svg.getBoundingClientRect().height / PF.STANDING_BOX, [left, right, head, body] = ['footL', 'footR', 'head', 'body'].map(part => rectOf(rig, part));
      rig.setPose({ tip: 10 });
      for (const [part, before] of [['footL', left], ['footR', right]]) {
        const now = rectOf(rig, part);
        assert(Math.abs(now.left - before.left) < 0.5 && Math.abs(now.bottom - before.bottom) < 0.5, `${part} stays put`);
      }
      const shift = (part, then) => (middleOf(rectOf(rig, part))[0] - middleOf(then)[0]) / unit;
      assert(shift('body', body) > 3 && shift('head', head) > shift('body', body), `the body goes with it (${shift('body', body).toFixed(1)}), the head further (${shift('head', head).toFixed(1)})`);
    }, STANDER);
  });

  test('standing, squash is the body\'s: the head keeps its size and rides the top of the body, while Claude squashes whole', () => {
    withRig(rig => {
      rig.setPose({ stance: 'stand' });
      const [head, body] = ['head', 'body'].map(part => rectOf(rig, part));
      for (const squash of [0.1, -0.1]) {
        rig.setPose({ squash });
        const [h, b] = ['head', 'body'].map(part => rectOf(rig, part));
        assert(Math.abs(h.width - head.width) < 0.5 && Math.abs(h.height - head.height) < 0.5, `at ${squash}, the head keeps its size`);
        assert(Math.sign(b.height - body.height) === Math.sign(squash), `at ${squash}, the body stretches or squashes`);
        // The head rides on its neck, a little way into the body, so it moves nearly as far as the body's top.
        const rode = h.bottom - head.bottom, top = b.top - body.top;
        assert(Math.abs(rode - top) <= 0.2 * Math.abs(b.height - body.height), `at ${squash}, the head rides the top of the body (it moved ${rode.toFixed(1)} px, the body's top ${top.toFixed(1)} px)`);
      }
    }, STANDER);
    const root = PF.poseState(PF.get('claude'), { squash: 0.1 }).transform.root;
    assert(root.includes('scale(0.95 1.1)'), `Claude squashes whole, by the squash alone (${root})`);
  });



  test('a tail with a standing place of its own moves there as the friend rises, from where it sits', () => {
    const own = PF.get('yuanyuan'), plain = { ...own, name: 'test-plain-tail', stand: { ...own.stand, tail: null } };
    const tailAt = (spec, rise) => PF.poseState(spec, { rise }).transform.tail;
    assertEqual(tailAt(own, 0), tailAt(plain, 0), 'seated, the tail is where the seated drawing has it');
    assert(tailAt(own, 1) !== tailAt(plain, 1), 'standing, it is in its standing place');
    assert(![tailAt(own, 0), tailAt(own, 1)].includes(tailAt(own, 0.5)), 'and halfway, between the two');
  });

  // A friend whose head is large enough to cover its shoulders, whatever the body's height (BODY.height), its arms in
  // a color of their own, drawn flat.
  const TUCKER = {
    name: 'test-tucker', palette: { fur: '#808080', chest: '#404040', arm: '#ff0000' },
    head: { cx: 0, cy: 0, rx: 90, ry: 95 }, body: { cx: 0, cy: 80, rx: 60, ry: 45 },
    stand: { arms: { color: 'arm', paw: { color: 'arm' } } },
  };
  const TUCKER_VIEW = { w: 300, h: 300, x: 150, y: 170, scale: 1, rotate: 0 };

  // What is drawn at each head-space point [x, y] (already lifted as the pose lifts it) of a flat render of TUCKER, or
  // of the spec given: the arm, the head, or the color found. Drawn at `zoom` pixels a unit.
  async function drawnAt(pose, points, spec = TUCKER, zoom = 1) {
    const svg = PF.render(spec, { view: TUCKER_VIEW, pose, pencil: false, bg: false });
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = TUCKER_VIEW.w * zoom;
    canvas.height = TUCKER_VIEW.h * zoom;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return points.map(([x, y]) => {
      const d = ctx.getImageData(Math.round((TUCKER_VIEW.x + x) * zoom), Math.round((TUCKER_VIEW.y + y) * zoom), 1, 1).data;
      return d[0] > 200 && d[1] < 60 ? 'arm' : d[0] > 100 && d[0] < 160 && Math.abs(d[0] - d[1]) < 8 ? 'head' : `rgb(${d[0]}, ${d[1]}, ${d[2]})`;
    });
  }

  test('a paw raised to the face shows in front of the head, while the shoulder tucks under it unless over names the arm', async () => {
    const stand = PF.standFor(TUCKER), lift = stand.lift, [sx, sy] = stand.arms.L.shoulder;
    const pose = { stance: 'stand', armL: 150, elbowL: -30 };
    const st = PF.poseState(TUCKER, pose), [px, py] = st.transform.pawL.match(/translate\(([-\d.]+) ([-\d.]+)\)/).slice(1).map(Number);
    const shoulder = [-sx, sy - lift], paw = [px, py - lift];
    assert(Math.hypot(paw[0] / 90, paw[1] / 95) < 1, 'the paw lies over the head');
    assertEqual(await drawnAt(pose, [paw, shoulder]), ['arm', 'head'], 'the paw in front, the shoulder under the head');
    assertEqual(await drawnAt({ ...pose, over: 'armL' }, [paw, shoulder]), ['arm', 'arm'], 'over draws the shoulder in front too');
  });

  test('an arm takes its paper edge once its paw is raised to the figure, and never at rest, in the walk or in the idle', () => {
    const A = PF.anim, stand = A.still({ stance: 'stand' }), edges = pose => {
      const { state } = PF.poseState(TUCKER, A.sample(pose));
      return [state.edgeL, state.edgeR];
    };
    assertEqual(edges({ stance: 'stand' }), ['off', 'off'], 'at rest');
    for (const u of [0.1, 0.3, 0.55, 0.8]) assertEqual(edges({ ...A.walking(u, 4, { distance: 48 }).pose, stance: 'stand' }), ['off', 'off'], `at ${u} of a walk`);
    const idle = A.layer(stand, A.make.idle({ seed: 1 }));
    for (const t of [0, 0.7, 1.9, 3.3]) assertEqual(edges(A.sample(idle, t)), ['off', 'off'], `at ${t} s of the idle`);
    assertEqual(edges({ stance: 'stand', armL: 150, elbowL: -30 }), ['under', 'off'], 'a paw raised to the face, with the arms that tuck');
    assertEqual(edges({ stance: 'stand', armL: 150, elbowL: -30, over: 'armL' }), ['over', 'off'], 'or with those drawn over everything');
    assertEqual(edges({ stance: 'stand', facing: 180, armL: 150, elbowL: -30 }), ['off', 'off'], 'but not from behind, where the arms hang beside the body');
  });

  test('a paw raised over a head of its own color is cut out of it by a lip of paper', async () => {
    const spec = { ...TUCKER, name: 'test-cut', palette: { fur: '#808080', chest: '#404040' }, stand: undefined };
    const pose = { stance: 'stand', armL: 150, elbowL: -30 }, lift = PF.standFor(spec).lift;
    const [px, py] = PF.poseState(spec, pose).transform.pawL.match(/translate\(([-\d.]+) ([-\d.]+)\)/).slice(1).map(Number);
    // What is drawn on the way up from the paw's middle, a quarter of a unit (a pixel) at a time, into the head.
    const seen = await drawnAt(pose, Array.from({ length: 120 }, (_, i) => [px, py - lift - i / 4]), spec, 4);
    const paper = PF.pencil.settings.paper.match(/\w\w/g).map(h => parseInt(h, 16));
    const isPaper = c => /^rgb/.test(c) && c.match(/\d+/g).every((v, i) => Math.abs(v - paper[i]) < 12);
    const cut = seen.findIndex(isPaper);
    // At least three quarters of a unit of paper, a pixel or two on the pages.
    assert(cut > 0 && seen.slice(cut).filter(isPaper).length >= 3 && seen[seen.length - 1] === 'head', `paw, then paper, then head: ${seen.join(', ')}`);
  });

  // The width of a leg's outline and where its foot rests, standing at a crouch, on a friend mounted in a standing box.
  function legAt(spec, crouch) {
    return support.withBoxSync(box => {
      const rig = PF.mount(box, spec, { view: PF.standingView(spec), pose: { stance: 'stand', crouch } });
      return { width: rig.parts.legL.querySelector('path').getBBox().width, foot: rig.parts.footL.getBoundingClientRect().bottom };
    }, PF.STANDING_BOX);
  }

  test('a plush leg squashes to take up a crouch, where a leg with knees bows out, and either stretches a little first', () => {
    const kneed = { ...STANDER, name: 'test-kneed', stand: { legs: { knees: true } } };
    assert(Math.abs(legAt(STANDER, 12).width - legAt(STANDER, 0).width) < 1, 'the plush leg stays straight');
    assert(legAt(kneed, 12).width > legAt(kneed, 0).width + 3, 'the leg with knees bows out');
    assert(Math.abs(legAt(STANDER, -3).foot - legAt(STANDER, 0).foot) < 0.5, 'a little rise stretches the leg and leaves the foot down');
  });

  // ---- Turning (PF.TURN)

  // A friend with a face, a brow over each eye, a tail, and a marking on the front and the back of its body, to turn.
  const TURNER = {
    ...STANDER, name: 'test-turner', face: { cx: 0, cy: 20, rx: 40, ry: 18 },
    tail: { base: [50, 100], angle: 40, length: 90, width: 40 },
    extras: [
      { feature: 'brows', on: 'face', kind: 'ellipse', fill: 'fur', cx: -30, cy: -30, rx: 7, ry: 5 },
      { feature: 'brows', on: 'face', d: 'M22 -30A8 5 0 1 1 38 -30A8 5 0 1 1 22 -30Z', fill: 'fur' },
      { feature: 'chest', on: 'body', kind: 'ellipse', fill: 'fur', cx: 0, cy: 80, rx: 24, ry: 20 },
      { feature: 'hood', on: 'body', kind: 'ellipse', fill: 'fur', cx: 0, cy: 50, rx: 30, ry: 10 },
    ],
  };
  // The drawing of a spec in a pose, as a document to look into.
  const drawing = (spec, pose) => {
    const box = document.createElement('div');
    box.innerHTML = PF.render(spec, { pose, view: PF.standingView(spec), uid: 'turn' });
    return box;
  };
  const named = (root, name) => root.querySelector(`[data-pf="${name}"]`);

  test('a friend turns a quarter at a time, and one that never stands never turns', () => {
    assertEqual([44, 46, 135, 224, -90, 400].map(PF.quarterOf), [0, 90, 180, 180, 270, 0]);
    const still = facing => PF.render(SITTER, { pose: { facing }, uid: 'same' });
    assertEqual(still(180), still(0), 'a friend that never stands faces the viewer');
    assertEqual(PF.render(TURNER, { pose: { facing: 100 }, uid: 'same' }), PF.render(TURNER, { pose: { facing: 90 }, uid: 'same' }), 'a facing between snaps');
  });

  test('from behind, a friend is its own mirror image, its face hidden, its arms beside it and its tail over it', () => {
    const back = drawing(TURNER, { stance: 'stand', facing: 180 }), root = named(back, 'root');
    assertEqual(root.firstElementChild.getAttribute('transform'), 'scale(-1 1)', 'the figure is mirrored');
    assert(after(named(back, 'upper'), named(back, 'tail')), 'the tail comes after the upper body');
    const beside = named(back, 'armsBeside');
    assert(beside.contains(named(back, 'armL')) && beside.contains(named(back, 'armR')), 'standing, both arms hang beside it');
    assert(after(named(back, 'body'), beside) && after(beside, named(back, 'head')), 'over the body and under the head');
    const seated = drawing(TURNER, { stance: 'sit', facing: 180 }), behind = named(seated, 'armsBehind');
    assert(behind.contains(named(seated, 'armL')) && after(behind, named(seated, 'body')), 'seated, they hang behind it');
    assertEqual(named(back, 'face').children.length, 0, 'no face');
    const marks = [...named(back, 'body').querySelectorAll('ellipse')];
    assertEqual(marks.map(n => n.getAttribute('rx')), ['30'], 'the chest is hidden, and the hood shows');
    assert(after(named(back, 'body').querySelector('path'), marks[0]), 'the hood lies over the body');
  });

  test('side-on, the far arm hangs behind the body, the far leg comes first, the near eye alone shows, and the face, the eye and the chest go ahead', () => {
    for (const [facing, near, far, way] of [[90, 'L', 'R', 1], [270, 'R', 'L', -1]]) {
      const side = drawing(TURNER, { stance: 'stand', facing });
      assert(named(side, 'armsBehind').contains(named(side, `arm${far}`)), `facing ${facing}: the far arm is behind`);
      assert(named(side, 'armsUnder').contains(named(side, `arm${near}`)), `facing ${facing}: the near arm is in front`);
      assert(after(named(side, `leg${far}`), named(side, `leg${near}`)), `facing ${facing}: the near leg is drawn over the far one`);
      const at = n => +n.getAttribute('transform').match(/translate\((-?[\d.]+)/)[1];
      assert(way * at(named(side, `eye${near}`)) > 0, `facing ${facing}: the near eye is ahead`);
      assertEqual(named(side, `eye${far}`).children.length, 0, `facing ${facing}: the far eye is hidden`);
      const brows = [...named(side, 'face').querySelectorAll('ellipse, path')].filter(n => n.getAttribute('fill') === '#888888');
      assertEqual(brows.map(n => n.tagName), [near === 'L' ? 'ellipse' : 'path'], `facing ${facing}: the near brow alone`);
      const [chest, hood] = named(side, 'body').querySelectorAll('ellipse');
      const tx = n => +n.parentNode.getAttribute('transform').split(' ')[4];
      assert(way * tx(chest) > 0 && way * tx(hood) < 0, `facing ${facing}: the chest is ahead and the hood behind`);
    }
  });

  test('side-on, the hair bends from the head to the face, a dotted mark loses its far dots, glasses are left out, the far ear shows its back, the near eye lies over the hair, and the face keeps its patch', () => {
    const spec = {
      ...TURNER, name: 'test-turner-hair', ears: { inner: { scale: 0.6 } },
      hair: { cx: 0, cy: -45, rx: 45, ry: 20, tips: [[0, -80], [-50, -30], [0, 5], [50, -30]] },
      extras: [...TURNER.extras, { feature: 'thighs', on: 'body', fill: '#123456', polys: [[-40, 100, 5], [40, 100, 5]] },
        { feature: 'glasses', on: 'face', kind: 'ellipse', fill: '#654321', cx: -30, cy: 0, rx: 14, ry: 14 }],
    };
    support.withBoxSync(box => {
      const rig = PF.mount(box, spec, { view: PF.standingView(spec), pose: { stance: 'stand', facing: 90 }, bitmap: false });
      const path = rig.parts.hair.querySelector('path'), length = path.getTotalLength();
      const points = Array.from({ length: 200 }, (_, i) => path.getPointAtLength((i * length) / 200));
      const top = points.reduce((a, p) => (p.y < a.y ? p : a)), bottom = points.reduce((a, p) => (p.y > a.y ? p : a));
      assert(Math.abs(top.x) < 2, `the crown stays on the head (${top.x.toFixed(1)})`);
      assert(bottom.x > 20, `the lock at the eyes goes forward with the face (${bottom.x.toFixed(1)})`);
      assertEqual(rig.svg.querySelectorAll('[fill="#123456"]').length, 1, 'the near dot alone');
      assertEqual(rig.svg.querySelectorAll('[fill="#654321"]').length, 0, 'no glasses, though they lie on the near side');
      const inner = S => rig.parts[`ear${S}`].querySelectorAll('path').length;
      assertEqual([inner('L'), inner('R')], [2, 1], 'the near ear with its inside, the far one without');
      const earFill = S => rig.parts[`ear${S}`].querySelector('path').getAttribute('fill');
      assertEqual([earFill('L'), earFill('R')], ['#888888', PF.shadeOf('#888888')], 'the far ear shows its back, in the house shade of the head it matches');
      assert(after(rig.parts.hair, rig.parts.eyes), 'the near eye lies over the hair');
      const faceWidth = () => rig.parts.face.querySelector('path').getBoundingClientRect().width;
      const side = faceWidth();
      rig.setPose({ stance: 'stand', facing: 0 }, true);
      assert(Math.abs(side / faceWidth() - PF.TURN.patch) < 0.03, `the face's patch is TURN.patch as wide side-on (${(side / faceWidth()).toFixed(2)})`);
    }, 160);
  });

  // The widths at which the shapes of one color are drawn in a pose, narrowest first: a shape's own, whatever clips it.
  const widthsOf = (spec, facing, fill) => support.withBoxSync(box => {
    const rig = PF.mount(box, spec, { view: PF.standingView(spec), pose: { stance: 'stand', facing }, bitmap: false });
    return [...rig.svg.querySelectorAll(`[fill="${fill}"]`)].map(n => n.getBoundingClientRect().width).sort((a, b) => a - b);
  }, 160);

  test('side-on, a print keeps its dots no wider than they are facing the viewer where the outline cuts one, while a patch that the outline cuts runs on round', () => {
    // A row of dots across each half of the body and out past its edge, so that the outline cuts one of them, and the
    // same row as one patch.
    const body = TURNER.body, reach = body.rx + 8, xs = Array.from({ length: Math.ceil((reach - 10) / 6) + 1 }, (_, i) => 10 + 6 * i);
    const dots = { feature: 'print', on: 'body', clip: true, fill: '#123456', polys: xs.flatMap(x => [[-x, body.cy, 4, 12], [x, body.cy, 4, 12]]) };
    const band = side => ({ feature: 'thighs', on: 'body', clip: true, fill: '#123456',
      nodes: [[side * 10, body.cy - 4], [side * reach, body.cy - 4], [side * reach, body.cy + 4], [side * 10, body.cy + 4]] });
    const print = { ...TURNER, name: 'test-turner-print', extras: [...TURNER.extras, dots] };
    const patch = { ...TURNER, name: 'test-turner-patch', extras: [...TURNER.extras, band(-1), band(1)] };
    // Facing the viewer a print is drawn as one shape, so one dot alone gives a dot's width there.
    const dot = widthsOf({ ...TURNER, name: 'test-turner-dot', extras: [...TURNER.extras, { ...dots, polys: [[0, body.cy, 4, 12]] }] }, 0, '#123456')[0];
    for (const facing of [90, 270]) {
      const side = widthsOf(print, facing, '#123456');
      assertEqual(side.length, xs.length, `facing ${facing}: the near half's dots alone`);
      assert(side[side.length - 1] <= dot * 1.02, `facing ${facing}: no dot is wider side-on (${side[side.length - 1].toFixed(1)} for ${dot.toFixed(1)})`);
      const whole = widthsOf(patch, 0, '#123456')[0], turned = widthsOf(patch, facing, '#123456');
      assert(turned.length === 1 && turned[0] > whole, `facing ${facing}: the patch runs on to the back edge (${turned[0].toFixed(1)} for ${whole.toFixed(1)})`);
    }
  });

  test('side-on, a marking of the body on the shoulder closes up with the limbs, and a mark with a shape of its own keeps it while small and is never drawn narrower for being wider', () => {
    const mark = (rx, clip) => ({ ...TURNER, name: `test-turner-shoulder-${rx}-${clip}`, extras: [...TURNER.extras,
      ...[-1, 1].map(side => ({ feature: 'shoulders', on: 'body', kind: 'ellipse', clip, fill: '#123456', cx: side * 40, cy: 70, rx, ry: 6 }))] });
    const ratio = spec => widthsOf(spec, 90, '#123456')[0] / widthsOf(spec, 0, '#123456')[0];
    assert(Math.abs(ratio(mark(20, true)) - PF.TURN.limbs) < 0.02, `a marking clipped to the body is TURN.limbs as wide (${ratio(mark(20, true)).toFixed(2)})`);
    assert(Math.abs(ratio(mark(6, false)) - 1) < 0.02, `a small mark keeps its shape (${ratio(mark(6, false)).toFixed(2)})`);
    const turned = [6, 10, 12, 13, 14, 16, 20, 30].map(rx => widthsOf(mark(rx, false), 90, '#123456')[0]);
    assert(turned.every((w, i) => i === 0 || w >= turned[i - 1] - 0.25), `a wider mark is never drawn narrower than a narrower one (${turned.map(w => w.toFixed(1)).join(', ')})`);
    assert(Math.abs(ratio(mark(200, false)) - PF.TURN.limbs) < 0.02, 'a very wide one closes up with the limbs');
  });

  test('side-on, a friend is drawn from the shared numbers: its body as wide as TURN.body has it, whatever its figure', () => {
    const width = (spec, facing) => support.withBoxSync(box => {
      const rig = PF.mount(box, spec, { view: PF.standingView(spec), pose: { stance: 'stand', facing }, bitmap: false });
      return rig.parts.body.querySelector('path').getBoundingClientRect().width;  // The body's own outline, without its marks.
    }, 160);
    const k = PF.TURN.body;
    try {
      for (const body of [0.8, 0.6]) {
        PF.TURN.body = body;
        const spec = { ...TURNER, name: `test-turner-${body}` };
        const ratio = width(spec, 90) / width(spec, 0);
        assert(Math.abs(ratio - body) < 0.02, `side-on, the body is ${ratio.toFixed(3)} as wide, for TURN.body ${body}`);
      }
    } finally {
      PF.TURN.body = k;
    }
  });

  test('a mounted rig that turns draws itself afresh in the same svg, and keeps its parts and its texture', () => {
    support.withBoxSync(box => {
      const rig = PF.mount(box, TURNER, { view: PF.standingView(TURNER) }), parts = rig.parts, svg = rig.svg;
      const texture = svg.querySelector('image[data-pf-texture]'), body = parts.body;
      rig.setPose({ facing: 90 });
      assert(rig.svg === svg && rig.parts === parts, 'the same svg and parts');
      assert(parts.body !== body && parts.body.isConnected, 'its parts are the new drawing\'s');
      assert(svg.querySelector('image[data-pf-texture]') === texture, 'the same texture');
      assert(named(svg, 'armsBehind').contains(parts.armR), 'drawn side-on');
      rig.setPose({ facing: 0 });
      assertEqual(named(svg, 'armsBehind').children.length, 0, 'and facing the viewer again');
    }, 160);
  });

  test('a friend whose rig is false stands on the house ground, as one whose rig leaves the ground out does', () => {
    const plain = { ...STANDER }, none = { ...STANDER, rig: false };
    assertEqual([PF.groundOf(none), PF.standLift(none)], [PF.groundOf(plain), PF.standLift(plain)]);
  });

  test('a pose field given as undefined falls back to the pose beneath it rather than drawing NaN', () => {
    const name = 'howdi', unset = Object.fromEntries(Object.keys(PF.POSE).map(field => [field, undefined]));
    assertEqual(PF.render(name, { pose: unset, uid: 'u' }), PF.render(name, { uid: 'u' }), 'every field undefined draws the rest pose');
    const view = { ...PF.resolveView(PF.get(name)), pose: { tilt: 8, lookX: 0.5 } };
    assertEqual(PF.render(name, { view, pose: { tilt: undefined }, uid: 'u' }), PF.render(name, { view, uid: 'u' }), "the view's pose shows through");
    const transforms = rig => Object.fromEntries(Object.entries(rig.parts).map(([part, node]) => [part, node.getAttribute('transform')]));
    const rest = support.withBoxSync(box => transforms(PF.mount(box, name, { bitmap: false })));
    support.withBoxSync(box => {
      const rig = PF.mount(box, name, { bitmap: false });
      rig.setPose({ lookX: 0.6, tilt: 10, squash: 0.2, blush: 0.5, stance: 'stand', armL: 90 });
      rig.setPose({ lookX: undefined, tilt: undefined, squash: undefined, blush: undefined, stance: undefined, armL: undefined });
      assert(!rig.svg.outerHTML.includes('NaN'), 'NaN in the rig');
      assertEqual(transforms(rig), rest, 'the rig is at rest again');
    });
  });

  test('every color a render writes is one, even for a part whose role the palette lacks (Claude\'s tongue)', () => {
    for (const name of PF.list()) {
      const fills = [...PF.render(name, { pose: { mouth: 'open' }, pencil: false }).matchAll(/ (?:fill|stroke)="([^"]*)"/g)].map(m => m[1]);
      const odd = fills.filter(c => c !== 'none' && !/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(c));
      assertEqual(odd, [], name);
    }
    const tongue = new DOMParser().parseFromString(PF.render('claude', { pencil: false }), 'image/svg+xml')
      .querySelector('[data-pf-when="mouth=open"] ellipse');
    assertEqual(tongue.getAttribute('fill'), PF.palette('claude').blush, "Claude's palette has no tongue, so its blush stands in");
  });

  test("a tail's tip is the house's, a row of tufts pointing back at the base, unless its spec says otherwise", () => {
    const howdi = PF.get('howdi'), tip = howdi.tail.tip, uid = 'u';
    const withTip = given => PF.render({ ...howdi, tail: { ...howdi.tail, tip: { ...tip, ...given } } }, { uid });
    const house = { from: 50, to: 130, n: 3, len: 18, depth: 0.02, b1: 18, b2: 12, jit: 0.2 };
    assertEqual(withTip({}), withTip({ fluff: [house] }), 'the house tip');
    assertEqual(withTip({ n: 4, span: 30 }), withTip({ fluff: [{ ...house, n: 4, from: 60, to: 120 }] }), 'its own number of tufts and span');
  });

  test('a mounted rig reuses cached quarter-turn nodes on return and cleans up on destroy', () => {
    const { observe, unobserve } = ResizeObserver.prototype, watched = new Set();
    ResizeObserver.prototype.observe = function (target, options) { watched.add(target); return observe.call(this, target, options); };
    ResizeObserver.prototype.unobserve = function (target) { watched.delete(target); return unobserve.call(this, target); };
    try {
      support.withBoxSync(box => {
        const rig = PF.mount(box, TURNER, { view: PF.standingView(TURNER) });
        const frontBody = rig.parts.body;
        assert(watched.has(rig.svg), 'watched while mounted');
        rig.setPose({ facing: 90 });
        const sideBody = rig.parts.body;
        assert(sideBody !== frontBody, 'side-on uses its own nodes');
        rig.setPose({ facing: 0 });
        assert(rig.parts.body === frontBody && rig.parts.body.isConnected, 'turning back reuses the front nodes');
        rig.setPose({ facing: 90 });
        assert(rig.parts.body === sideBody && rig.parts.body.isConnected, 'turning side-on again reuses the side nodes');
        rig.destroy();
        assert(rig.destroyed && !watched.has(rig.svg) && !rig.svg.isConnected, 'destroy unwatches and removes the svg');
        rig.setPose({ facing: 0, lookX: 0.5 }).setTexture(1);
        rig.destroy();
        assert(!rig.svg.isConnected, 'methods after destroy are no-ops and destroy is idempotent');
      }, 160);
    } finally {
      Object.assign(ResizeObserver.prototype, { observe, unobserve });
    }
  });

  test('palette walks color references without string-matching false positives, and render respects injectStyle: false', () => {
    const spec = {
      name: 'test-palette',
      palette: { fur: '#888888', accent: '#336699' },
      head: { cx: 0, cy: 0, rx: 60, ry: 50 },
      extras: [{ on: 'base', feature: 'accentShade', kind: 'ellipse', fill: 'furShade', cx: 0, cy: 0, rx: 10, ry: 10 }],
    };
    const pal = PF.palette(spec);
    assert('furShade' in pal, 'a shade named in fill is included');
    assert(!('accentShade' in pal), 'a non-color field matching a shade name is not included');
    const existing = document.getElementById('pf-cutout-style');
    if (existing) existing.remove();
    try {
      PF.render('phy', { bg: 'page', injectStyle: false });
      assertEqual(document.getElementById('pf-cutout-style'), null, 'injectStyle: false leaves document.head untouched');
      assert(PF.pencil.cutoutStyle.includes('.pf-cutout'), 'cutoutStyle exposes the stylesheet text');
    } finally {
      if (existing) document.head.appendChild(existing);
    }
  });

  test('mutating shared tuning objects invalidates cached figures automatically, and degenerate paths do not hang or produce NaN', () => {
    const howdi = PF.get('howdi'), beforeGround = PF.standFor(howdi).ground;
    const savedHeight = PF.BODY.height, savedTurnBody = PF.TURN.body;
    try {
      PF.BODY.height = savedHeight + 0.2;
      assert(PF.standFor(howdi).ground > beforeGround, 'standFor reflects BODY.height changes on registered specs without cloning');
      PF.TURN.body = 0.6;
      assert(PF.render(howdi, { pose: { facing: 90 } }) !== PF.render(howdi, { pose: { facing: 0 } }), 'turn cache updates with TURN changes');
    } finally {
      PF.BODY.height = savedHeight;
      PF.TURN.body = savedTurnBody;
    }
    assertEqual(PF.standFor(howdi).ground, beforeGround, 'restored tuning restores the cached figure');

    const edgeSpec = {
      ...TURNER, name: 'test-edge-paths',
      head: { nodes: [[0, -40, 1], [0, -40, 1], [40, 0, 1], [0, 40, 1], [-40, 0, 1]], round: 0.2 },
      extras: [
        ...TURNER.extras,
        { feature: 'brows', on: 'face', d: 'M0 0 Z 10 20', fill: 'fur' },
        { feature: 'chest', on: 'body', cx: 0, cy: 80, rx: 20, ry: 20, fluff: [{ from: 30, to: 30, n: 2, len: 5 }], fill: 'fur' },
      ],
    };
    const svg = PF.render(edgeSpec, { pose: { facing: 90 }, pencil: false });
    assert(!svg.includes('NaN'), 'coincident rounded corners, zero-span fluff and trailing tokens after Z render cleanly');
  });
})();
