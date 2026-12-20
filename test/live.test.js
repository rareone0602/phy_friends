// Tests of lib/fwiends/src/live.js: a stage drawn frame by frame at chosen times (stage.draw), so that the rules for
// saying hi, stroking, curiosity and dozing can be checked without waiting for real time to pass.
(function () {
  'use strict';

  const PF = PhyFriends, L = PF.live;

  // Runs fn(stage, friends, said) with the named friends mounted on a stage that is never started.
  function withStage(names, options, fn) {
    const boxes = names.map(() => {
      const box = document.createElement('div');
      Object.assign(box.style, { position: 'relative', width: '160px', height: '160px' });
      document.body.appendChild(box);
      return box;
    });
    const said = [];
    try {
      const stage = L.stage({ announce: text => said.push(text), ...options });
      const friends = names.map((name, index) => stage.add(boxes[index], name, { label: PF.cast.friend(name).name, index }));
      fn(stage, friends, said);
    } finally {
      boxes.forEach(box => box.remove());
    }
  }

  const moving = { reducedMotion: { matches: false } };
  const still = { reducedMotion: { matches: true } };

  test('the reading point stays shallow and the pointer converges, with a pause before a head follows', () => {
    const { aim, follow, CHAIN } = PF.attention, eyes = { x: 90, y: 50, width: 100 };
    const point = { x: 500, y: 200 }, reading = { x: -500, y: -200 };
    const a = aim(eyes, point), b = aim(eyes, reading, true), arc = PF.turnaround.LOOK;
    assert(a.yaw > 20 && a.pitch > 0 && a.yaw <= arc.yaw && a.pitch <= arc.pitch);
    assert(b.yaw < -10 && b.pitch < 0 && b.yaw >= -arc.restYaw && b.pitch >= -arc.restPitch);
    const phone = { x: 165, y: 50, stageWidth: 344 }, box = { ...eyes, width: 150 };
    const row = aim(box, phone, true);
    assert(row.yaw > 11 && row.yaw < 14 && !row.pitch, 'two columns look in');
    assertEqual(aim(eyes, { ...reading, stageWidth: 1400 }, true), b, 'a wide stage keeps the box depth');
    assertEqual(aim(box, phone), aim(box, { x: phone.x, y: phone.y }), 'the pointer keeps its depth');
    const look = follow('phy');
    function at(i, target) {
      const p = {};
      look(p, { t: i / 60, dt: 1 / 60, eyes, target, reading });
      return p;
    }
    for (let i = 0; i <= 60; i++) at(i, eyes);
    assert(at(61, { x: 109, y: 50 }).headYaw === 0, 'eyes alone near the middle');
    for (let i = 62; i < 62 + 60 * CHAIN.delay; i++) assert(at(i, point).headYaw === 0, 'eyes first');
    for (let i = 67; i <= 95; i++) {
      const p = at(i, point);
      assert(p.headYaw > 0 && p.headYaw <= a.yaw + arc.step && Math.abs(p.tail) <= 9);
    }
    for (let i = 96; i <= 152; i++) assert(at(i, null).headYaw > 20, 'hold on leaving');
    for (let i = 153; i < 220; i++) at(i, null);
    assert(at(220, null).headYaw < -10, 'back to reading');
  });

  test('the first frame and travel stay frontal, and a look grows in only after arrival', () => {
    withStage(['phy', 'claude'], moving, (stage, [phy, other]) => {
      phy.watch = other.watch = () => ({ x: 5000, y: 5000 });
      stage.draw(0);
      assert(!phy.rig.pose.headYaw);
      phy.arrival = {};
      for (let i = 1; i < 10; i++) stage.draw(i / 10);
      assert(!phy.rig.pose.headYaw);
      phy.arrival = null;
      for (let i = 10; i <= 25; i++) stage.draw(i / 10);
      assert(phy.rig.pose.headYaw > 20 && phy.rig.pose.headPitch > 5);
      assert(!other.rig.pose.headYaw && other.rig.pose.lookX > 0 && !PF.attention.follow(other.spec));
    });
  });

  test('a fixed pointer turns heads immediately, a hi draws plain looks, and keeping still cuts a twirl short', () => {
    const reducedMotion = { matches: false };
    withStage(['phy', 'howdi'], { reducedMotion, pointer: { x: 4000, y: -4000 } }, (stage, [phy, howdi]) => {
      stage.draw(0);
      assert(phy.rig.pose.headYaw > 20 && phy.rig.pose.headPitch < -5);
      howdi.hi();
      stage.draw(0.4);
      assert(phy.rig.pose.headPitch > 5 && !phy.feeling);
      phy.watch = () => ({ x: -3000, y: 0 });
      stage.draw(0.5);
      assert(phy.rig.pose.headYaw < -20, 'an explicit watch takes precedence');
      stage.draw(1.4);
      howdi.hi();
      stage.draw(1.87);
      assert(Math.abs(Math.abs(howdi.rig.pose.yaw) - 180) < 1);
      reducedMotion.matches = true;
      stage.draw(1.89);
      for (const f of [phy, howdi]) {
        const p = f.rig.pose;
        assert(!p.headYaw && !p.headPitch && !p.yaw && !p.tailFold && !p.y, 'face only');
      }
    });
  });

  test('a third hi turns away from the side of the pointer even before the shy pose fades in', () => {
    for (const x of [-4000, 4000]) withStage(['phy'], { ...moving, pointer: { x, y: 0 } }, (stage, [phy]) => {
      for (const t of [0, 1.3, 2.6]) { stage.draw(t); assert(phy.hi()); }
      for (const t of [2.6, 2.9, 4.8]) {
        stage.draw(t);
        assert(phy.rig.pose.headYaw * x < 0 && phy.rig.pose.lookX * x > 0, 'peek back at the hand');
      }
    });
  });

  test('a settled look measures the stage and eyes only when their geometry changes', () => {
    const root = document.createElement('div');
    withStage(['phy'], { ...moving, root }, (stage, [phy]) => {
      let stageReads = 0, eyeReads = 0;
      root.getBoundingClientRect = () => { stageReads++; return { left: 0, width: 344 }; };
      phy.rig.svg.getBoundingClientRect = () => { eyeReads++; return { left: 0, top: 0, width: 150, height: 150 }; };
      try {
        stage.start();
        for (let i = 0; i < 30; i++) stage.draw(i / 15);
        assertEqual([stageReads, eyeReads], [1, 1]);
        phy.rig.setPose({ rise: 1 });
        stage.draw(2);
        assertEqual([stageReads, eyeReads], [1, 2]);
        stage.draw(2.1);
        assertEqual(eyeReads, 3, 'sitting down');
        for (const event of ['scroll', 'resize']) {
          window.dispatchEvent(new Event(event));
          stage.draw(stage.seconds + 0.1);
        }
        assertEqual([stageReads, eyeReads], [3, 5]);
      } finally { stage.destroy(); }
    });
  });

  test('only the nearest sleeper takes a second look on a pointer wake', () => {
    withStage(['phy', 'howdi', 'claude'], { ...moving, doze: 1 }, (stage, friends) => {
      const seen = [];
      for (const f of friends) {
        const play = f.play;
        f.play = (...args) => { seen.push(f.name); return play(...args); };
      }
      for (let t = 0; t <= 30; t += 0.5) stage.draw(t);
      assert(friends[0].rig.pose.headPitch >= 8, 'nod in sleep');
      const { left, top, width, height } = friends[1].box.getBoundingClientRect();
      stage.noteInput({ x: left + width / 2, y: top + height / 2 });
      assertEqual(seen, ['howdi']);
    });
  });

  test('a stroke is two turns of the pointer within a moment, each after a few pixels', () => {
    const strokes = L.strokeDetector();
    const along = (xs, step = 0.1) => xs.map((x, i) => strokes.move(x, i * step)).at(-1);
    assert(!along([0, 20, 40, 60, 80]), 'passing over is not a stroke');
    strokes.reset();
    assert(!along([0, 5, 0, 5, 0, 5]), 'a jiggle smaller than the distance is not a stroke');
    strokes.reset();
    assert(along([0, 20, 0, 20]), 'right, left and right again is a stroke');
    strokes.reset();
    assert(!along([0, 20, 0, 20], 0.9), 'turns too far apart are not a stroke');
  });

  test('the friends doze off one at a time, in a seeded order, each falling asleep a few seconds later', () => {
    const times = L.dozeSchedule(12, 10), again = L.dozeSchedule(12, 10);
    assertEqual(times, again, 'the same every time');
    const sleepy = times.map(time => time.sleepyAt).sort((a, b) => a - b);
    assertEqual([sleepy[0], sleepy.at(-1)], [10, 10 + L.DOZE.spread]);
    assert(new Set(sleepy).size === 12, 'one at a time');
    for (const { sleepyAt, asleepAt } of times) {
      assert(Math.abs(asleepAt - sleepyAt - L.DOZE.asleep) <= L.DOZE.jitter, `asleep ${asleepAt - sleepyAt} s after growing sleepy`);
    }
    assert(times[0].sleepyAt !== 10 || times[1].sleepyAt !== 10 + L.DOZE.spread / 11, 'not in the order of the page');
  });

  test('woken by a key, the sleepers start one after another, in a seeded order, within a fraction of a second', () => {
    const after = L.wakeSchedule(12);
    assertEqual(after, L.wakeSchedule(12), 'the same every time');
    const sorted = [...after].sort((a, b) => a - b);
    assertEqual([sorted[0], sorted.at(-1)], [0, L.DOZE.stagger]);
    assert(sorted.every((s, i) => i === 0 || s - sorted[i - 1] >= 1 / 60), 'none in the same frame as another');
    assert(after.some((s, i) => s !== sorted[i]), 'not in the order of the page');
    assertEqual(L.wakeSchedule(1), [0], 'one alone starts at once');
  });

  test('what a screen reader hears when the friends doze and wake', () => {
    assertEqual(L.dozeAnnouncement(['Howdi', 'phy'], ['Claude']), 'Everyone but Claude falls asleep.');
    assertEqual(L.dozeAnnouncement(['phy']), 'phy falls asleep.');
    assertEqual(L.dozeAnnouncement(['Howdi', 'phy']), 'Everyone falls asleep.');
    assertEqual(L.wakeAnnouncement(['phy'], 1), 'phy wakes up.');
    assertEqual(L.wakeAnnouncement(['Howdi'], 2), 'Everyone wakes up.');
  });

  test('a hi hops twice, a friend in the air ignores another, and the third hi of a run makes it shy for a while', () => {
    withStage(['howdi'], moving, (stage, [howdi], said) => {
      stage.draw(0);
      assert(howdi.hi(), 'the first hi');
      stage.draw(0.3);
      assertEqual(howdi.rig.pose.eyes, 'happy');
      assert(howdi.rig.pose.y < 0, 'in the air');
      assert(!howdi.hi(), 'a hi in the air is ignored');
      stage.draw(1.3);
      assert(howdi.hi(), 'the second hi');
      stage.draw(2.6);
      assert(howdi.hi(), 'the third hi');
      assertEqual(howdi.feeling, 'shy');
      assertEqual(said, ['Howdi hops twice.', 'Howdi twirls.', 'Howdi goes shy.']);
      stage.draw(2.6 + L.SHY.seconds - 0.2);
      assert(!howdi.hi(), 'a hi while shy is ignored');
      assertEqual(howdi.feeling, 'shy', 'still shy, not hopping for joy');
      stage.draw(9);
      assertEqual(howdi.feeling, null, 'shy for a while only');
      howdi.hi();
      assertEqual(said.at(-1), 'Howdi hops twice.', 'a new run starts with a hop');
    });
  });

  test('a friend added standing stays standing through a hi, and under reduced motion too', () => {
    for (const options of [moving, still]) {
      const box = document.createElement('div');
      Object.assign(box.style, { position: 'relative', width: '160px', height: '160px' });
      document.body.appendChild(box);
      try {
        const stage = L.stage({ announce: () => {}, ...options }), howdi = stage.add(box, 'howdi', { label: 'Howdi', stance: 'stand' });
        assertEqual(howdi.rig.pose.stance, 'stand', 'standing from the start');
        stage.draw(0);
        howdi.hi();
        stage.draw(0.3);
        assertEqual(howdi.rig.pose.stance, 'stand', 'through a hi');
        assert(PhyFriends.riseOf('howdi', howdi.rig.pose) > PhyFriends.standLift('howdi') / 2, 'it is drawn standing');
      } finally {
        box.remove();
      }
    }
  });

  test('a friend that shows no feelings hops and smiles on a hi, never goes shy, and its third hi plays its routine', () => {
    withStage(['claude'], moving, (stage, [claude], said) => {
      for (const t of [0, 1.3]) {
        stage.draw(t);
        claude.hi();
      }
      stage.draw(1.6);
      assert(claude.rig.pose.y < 0 && claude.rig.pose.eyes === 'happy', 'in the air, smiling');
      stage.draw(2.6);
      assert(claude.hi(), 'the third hi');
      assertEqual(claude.feeling, null, 'no feelings');
      assertEqual(said, ['Claude hops twice.', 'Claude hops twice.', 'Claude gets out its laptop and types.']);
      stage.draw(3.1);
      assertEqual(claude.rig.pose.eyeL, 'closed', 'it winks');
      stage.draw(4.6);
      assert(/\blaptop\b/.test(claude.rig.pose.show), 'its laptop is out');
      assert(!claude.hi(), 'a hi while it types is ignored');
      stage.draw(2.6 + claude.spec.routine.duration + 0.5);
      assert(!claude.rig.pose.show, 'the laptop is put away');
      assert(claude.hi(), 'a hi once it is done');
      assertEqual(said.at(-1), 'Claude hops twice.', 'a new run starts with a hop');
    });
  });

  test('under reduced motion the routine is its face alone: Claude winks, and its laptop stays away', () => {
    withStage(['claude'], still, (stage, [claude], said) => {
      for (const t of [0, 1.3, 2.6]) {
        stage.draw(t);
        claude.hi();
      }
      stage.draw(3.1);
      assertEqual([claude.rig.pose.eyeL, claude.rig.pose.x, claude.rig.pose.show || ''], ['closed', 0, '']);
      stage.draw(4.6);
      assertEqual(claude.rig.pose.show || '', '', 'no laptop');
      assertEqual(said.at(-1), 'Claude winks.');
    });
  });

  test('under reduced motion a hi is a smile, and nothing moves', () => {
    withStage(['howdi', 'claude'], still, (stage, [howdi, claude], said) => {
      stage.draw(0);
      howdi.hi();
      claude.hi();
      stage.draw(0.3);
      assertEqual([howdi.rig.pose.eyes, howdi.rig.pose.y, howdi.rig.pose.earL], ['happy', 0, 0]);
      assertEqual([claude.rig.pose.eyes, claude.rig.pose.mouth, claude.rig.pose.y], ['happy', 'w', 0]);
      assertEqual(said, ['Howdi smiles.', 'Claude smiles.']);
    });
  });

  test('a page may give a friend a point to watch, and a smile that ends when the page says', () => {
    withStage(['howdi', 'phy'], moving, (stage, [howdi, phy], said) => {
      const box = howdi.rig.el.getBoundingClientRect();
      howdi.watch = () => ({ x: box.left + box.width / 2, y: box.bottom + 400 });
      for (let t = 0; t <= 1.2; t += 0.1) stage.draw(t);
      assert(howdi.rig.pose.lookY > 0.3, 'it looks down at the point');
      const stopSmiling = phy.smile({ fade: 0.1 });
      stage.draw(1.5);
      assertEqual(phy.rig.pose.eyes, 'happy', 'it smiles');
      stopSmiling();
      stage.draw(1.8);
      assert(phy.rig.pose.eyes !== 'happy', 'and stops when asked');
      assertEqual(said, [], 'saying nothing');
    });
  });

  test('stroking a friend makes it content until a moment after the stroking stops', () => {
    withStage(['phy'], moving, (stage, [phy], said) => {
      stage.draw(0);
      for (const x of [100, 120, 140, 110, 90, 120, 150]) {
        phy.rig.el.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', clientX: x }));
      }
      assertEqual(phy.feeling, 'content');
      assertEqual(said, ['phy looks content.']);
      assert(phy.rig.el.querySelector('.pf-live-mark').dataset.mark === '♪', 'with its mark');
      stage.draw(0.5);
      assertEqual(phy.feeling, 'content', 'still content just after');
      stage.draw(1.2);
      assertEqual(phy.feeling, null, 'calm once the stroking has stopped');
    });
  });

  test('the stage tells the page how long a friend has been stroked, until the stroking stops', () => {
    const reports = [];
    withStage(['phy'], { ...moving, onStroke: (friend, seconds, held) => reports.push([friend.name, seconds, held]) }, (stage, [phy]) => {
      const rub = () => {
        for (const x of [100, 120, 140, 110, 90, 120, 150]) phy.rig.el.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', clientX: x }));
      };
      stage.draw(0);
      rub();
      stage.draw(0.5);
      rub();
      stage.draw(0.9);
      assertEqual(reports, [['phy', 0, false], ['phy', 0.5, false]], 'a stroke that moves is not held');
      stage.draw(0.5 + L.STROKE.linger + 0.1);
      stage.draw(3);
      assertEqual(reports.length, 2, 'no more once the stroking has stopped');
    });
  });

  test('the left and right arrow keys, pressed in turn, stroke a friend too', () => {
    withStage(['terry'], moving, (stage, [terry], said) => {
      stage.draw(0);
      const press = key => {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
        terry.rig.el.dispatchEvent(event);
        return event.defaultPrevented;
      };
      assert(press('ArrowRight') && press('ArrowRight'), 'the arrow keys do not scroll the page');
      assertEqual(terry.feeling, null, 'one way only is not a stroke');
      press('ArrowLeft');
      assertEqual(terry.feeling, null, 'nor is one turn');
      press('ArrowRight');
      assertEqual(terry.feeling, 'content', 'right, left and right again is');
      assertEqual(said, ['Terry looks content.']);
    });
  });

  test('keys pressed in turn at a steady pace keep a friend content, and it is told once', () => {
    withStage(['terry'], moving, (stage, [terry], said) => {
      stage.draw(0);
      for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowRight']) terry.rig.el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      stage.draw(L.STROKE.linger + 0.2);
      assertEqual(terry.feeling, 'content', 'a key stroke lingers for as long as the keys may take to turn');
      terry.rig.el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      stage.draw(L.STROKE.linger + 0.3);
      assertEqual(said, ['Terry looks content.']);
      stage.draw(L.STROKE.linger + 0.3 + L.STROKE.keyWithin + 0.1);
      assertEqual(terry.feeling, null, 'calm once the keys stop');
    });
  });

  test('a click while a finger rests on a friend ends the press without an error', async () => {
    const errors = [], onError = event => errors.push(event.message);
    addEventListener('error', onError);
    try {
      await support.withBox(async box => {
        const stage = L.stage({ ...moving });
        stage.add(box, 'alfie', { label: 'Alfie' });
        stage.draw(0);
        box.dispatchEvent(new TouchEvent('touchstart', { touches: [new Touch({ identifier: 1, target: box, clientX: 80, clientY: 80 })], bubbles: true }));
        box.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        await new Promise(resolve => setTimeout(resolve, L.STROKE.press * 1000 + 100));
      }, 160);
    } finally {
      removeEventListener('error', onError);
    }
    assertEqual(errors, []);
  });

  test('a finger held still on a friend strokes it, and the tap that ends the press is not a hi', async () => {
    const box = document.createElement('div');
    Object.assign(box.style, { position: 'relative', width: '160px', height: '160px' });
    document.body.appendChild(box);
    const said = [], reports = [];
    try {
      const stage = L.stage({ announce: text => said.push(text), onStroke: (friend, seconds, held) => reports.push([seconds, held]), ...moving });
      const alfie = stage.add(box, 'alfie', { label: 'Alfie' });
      const touches = x => [new Touch({ identifier: 1, target: box, clientX: x, clientY: 80 })];
      stage.draw(0);
      box.dispatchEvent(new TouchEvent('touchstart', { touches: touches(80), bubbles: true }));
      await new Promise(resolve => setTimeout(resolve, L.STROKE.press * 1000 + 100));
      assertEqual(alfie.feeling, 'content', 'content while the finger stays');
      stage.draw(3);
      assertEqual(alfie.feeling, 'content', 'for as long as it stays');
      assertEqual(reports.at(-1), [3, true], 'and the page is told that the stroke is held');
      box.dispatchEvent(new TouchEvent('touchend', { touches: [], bubbles: true }));
      box.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      assertEqual(said, ['Alfie looks content.'], 'no hi');
      stage.draw(3 + L.STROKE.linger / 2);
      assertEqual(reports.at(-1)[1], true, 'still held while it lingers after the finger lifts');
      stage.draw(3 + L.STROKE.linger + 0.1);
      assertEqual(alfie.feeling, null, 'calm a moment after it lifts');
      box.dispatchEvent(new TouchEvent('touchstart', { touches: touches(80), bubbles: true }));
      box.dispatchEvent(new TouchEvent('touchend', { touches: [], bubbles: true }));
      box.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      assertEqual(said.at(-1), 'Alfie hops twice.', 'a quick tap is a hi');
    } finally {
      box.remove();
    }
  });

  test('a friend hovered for a moment grows curious until the pointer leaves', () => {
    withStage(['yuda'], moving, (stage, [yuda]) => {
      yuda.rig.el.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
      stage.draw(0);
      stage.draw(1);
      assertEqual(yuda.feeling, null, 'not yet');
      stage.draw(1.6);
      assertEqual(yuda.feeling, 'curious');
      yuda.rig.el.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
      stage.draw(1.7);
      assertEqual(yuda.feeling, null);
    });
  });

  test('with no pointer, the others look at the friend the keyboard is on', () => {
    withStage(['howdi', 'phy', 'yuda'], moving, (stage, [howdi, phy, yuda]) => {
      // Focus counts as the keyboard's only after real input to a page that has the window's focus,
      // which a test cannot give, so the box is told that its focus shows and is sent the event.
      const box = phy.rig.el;
      box.matches = selector => selector === ':focus-visible' || Element.prototype.matches.call(box, selector);
      box.dispatchEvent(new FocusEvent('focus'));
      assert(phy.focused, 'phy is focused from the keyboard');
      for (let t = 0; t <= 1.2; t += 0.1) stage.draw(t);
      assert(howdi.rig.pose.lookY > 0.3 && yuda.rig.pose.lookY < -0.3, 'the others look at phy, below and above them');
      assert(howdi.rig.pose.headPitch > 0 && yuda.rig.pose.headPitch < 0, 'heads follow the keyboard too');
      box.dispatchEvent(new FocusEvent('blur'));
    });
  });

  test('left alone, everyone but Claude dozes off, and any input wakes them with a start', () => {
    withStage(['howdi', 'phy', 'claude'], { ...moving, doze: 1 }, (stage, [howdi, phy, claude], said) => {
      stage.draw(0);
      stage.draw(0.9);
      assert(!stage.dozing, 'awake before the wait is over');
      stage.draw(1);
      assert(stage.dozing, 'dozing once it is');
      stage.draw(1 + L.DOZE.spread + L.DOZE.asleep + 1);
      assertEqual([howdi.feeling, phy.feeling, claude.feeling], ['asleep', 'asleep', null]);
      assertEqual(howdi.rig.pose.eyes, 'closed');
      assert([...howdi.rig.el.querySelectorAll('.pf-live-mark')].some(mark => mark.dataset.mark === 'z'), 'a z over a sleeper');
      assertEqual(said, ['Everyone but Claude falls asleep.']);
      stage.noteInput(null);
      assertEqual(said.at(-1), 'Everyone wakes up.');
      const woke = stage.seconds;
      stage.draw(woke + 0.2);
      const first = [howdi.feeling, phy.feeling];
      assert(first.includes('surprised') && first.includes('asleep'), `one after another, not in the same frame (${first})`);
      stage.draw(woke + L.DOZE.stagger + 0.2);
      assertEqual([howdi.feeling, phy.feeling], ['surprised', 'surprised']);
      assert(!howdi.hi(), 'a friend waking with a start ignores a hi');
    });
  });

  test('falling asleep is told once a visit, and waking is not told when the reader only moves about the page', () => {
    withStage(['howdi', 'phy'], { ...moving, doze: 1 }, (stage, friends, said) => {
      // From t, a second for the wait, then long enough for everyone to fall asleep.
      const dozeFrom = t => { stage.draw(t + 1); stage.draw(t + 1 + L.DOZE.spread + L.DOZE.asleep + 1); };
      stage.draw(0);
      dozeFrom(0);
      assertEqual(said, ['Everyone falls asleep.']);
      stage.noteInput(null, { quiet: true });
      assertEqual(said, ['Everyone falls asleep.'], 'a scroll or a Tab wakes them quietly');
      dozeFrom(stage.seconds);
      assert(stage.dozing, 'asleep again');
      assertEqual(said.length, 1, 'and not told again');
      stage.noteInput({ x: 0, y: 0 });
      assertEqual(said.at(-1), 'Everyone wakes up.', 'a click or the pointer wakes them aloud');
    });
  });

  test('waking is not told after a doze that stopped short of everyone falling asleep', () => {
    withStage(['howdi', 'phy'], { ...moving, doze: 1 }, (stage, [howdi, phy], said) => {
      stage.draw(0);
      stage.draw(1);
      stage.draw(1 + L.DOZE.spread + L.DOZE.asleep - 1);
      assert(stage.dozing && [howdi, phy].some(friend => friend.feeling === 'asleep'), 'someone is asleep');
      assert([howdi, phy].some(friend => friend.feeling !== 'asleep'), 'and someone is not');
      stage.noteInput({ x: 0, y: 0 });
      assert(!stage.dozing, 'the pointer wakes them');
      assertEqual(said, [], 'without a word, since no doze was told');
    });
  });

  test('the hold and feel options hold a greeting or a feeling still, for screenshots', () => {
    withStage(['phy', 'claude'], { ...moving, pointer: { x: 0, y: 0 }, feel: 'sad' }, (stage, [phy, claude]) => {
      stage.draw(0.5);
      assertEqual(phy.rig.pose.mouth, 'frown');
      assertEqual(claude.rig.pose.mouth, null, 'a friend that shows no feelings is left out');
    });
    withStage(['phy', 'yuda'], { ...moving, pointer: { x: 0, y: 0 }, hold: 'yuda' }, (stage, [phy, yuda]) => {
      stage.draw(5);
      assert(yuda.rig.pose.y < 0 && yuda.rig.pose.eyes === 'happy', 'held in the air');
      assert(phy.rig.pose.lookY > 0.5, 'the others look at it, below them, rather than at the pointer above');
    });
  });

  test('a feeling held by the feel option comes back after a hi', () => {
    withStage(['phy'], { ...moving, pointer: { x: 0, y: 0 }, feel: 'sad' }, (stage, [phy]) => {
      stage.draw(0.5);
      assert(phy.hi(), 'a hi is answered');
      stage.draw(0.6);
      assertEqual(phy.rig.pose.eyes, 'happy', 'with a hop for joy');
      stage.draw(4);
      assertEqual([phy.feeling, phy.rig.pose.mouth], ['sad', 'frown'], 'and then the held feeling again');
      assert(phy.rig.el.querySelector('.pf-live-mark'), 'with its mark');
    });
  });

  test('messages that come together are said together, so that none is lost', async () => {
    const region = document.createElement('div');
    document.body.appendChild(region);
    try {
      await support.withBox(async first => support.withBox(async second => {
        const stage = L.stage({ announcer: region, ...moving });
        const phy = stage.add(first, 'phy', { label: 'phy' }), yuda = stage.add(second, 'yuda', { label: 'Yuda' });
        stage.draw(0);
        phy.hi();
        yuda.hi();
        await new Promise(resolve => setTimeout(resolve, 200));
        assertEqual(region.textContent, 'phy hops twice. Yuda hops twice.');
      }, 160), 160);
    } finally {
      region.remove();
    }
  });

  test('a friend asleep does not perk up when hovered, and nobody leans on its way under reduced motion', () => {
    withStage(['howdi', 'howdi'], { ...moving, pointer: { x: 0, y: 0 } }, (stage, [hovered, alone]) => {
      hovered.rig.el.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
      stage.draw(0);
      assert(hovered.rig.pose.earL < alone.rig.pose.earL, 'awake, it perks up');
      hovered.feel('asleep');
      alone.feel('asleep');
      stage.draw(5);
      assert(Math.abs(hovered.rig.pose.earL - alone.rig.pose.earL) < 1e-6, 'asleep, it does not');
    });
    withStage(['phy'], still, (stage, [phy]) => {
      phy.travel = () => ({ dir: 1, squash: 0.08, lean: 4 });
      stage.draw(0.1);
      assertEqual([phy.rig.pose.squash, phy.rig.pose.tilt, phy.rig.pose.turnX], [0, 0, 0]);
    });
  });

  test('the stage says when every gaze has settled, and a long jump in time makes no pile of marks', () => {
    withStage(['phy'], moving, (stage, [phy]) => {
      assert(stage.draw(0), 'settled with nothing to look at');
      phy.rig.el.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
      assert(!stage.draw(0.05), 'perking up');
      let t = 0.05;
      while (!stage.draw(t += 0.05) && t < 3);
      assert(t < 3, 'settled within a moment');
      phy.feel('asleep');
      stage.draw(t + 0.1);
      stage.draw(t + 3600);
      assert(phy.rig.el.querySelectorAll('.pf-live-mark').length <= 2, 'only the marks of the moment');
    });
  });

  test('each friend is drawn at the pace it needs: every frame while it acts, on fours while it breathes, not at all at rest', () => {
    withStage(['phy', 'howdi'], moving, (stage, [phy, howdi]) => {
      stage.draw(0);
      stage.draw(0.1);
      assertEqual([stage.pace(phy), stage.pace(howdi)], ['calm', 'calm'], 'breathing and glancing about, on fours');
      phy.hi();
      stage.draw(0.2);
      assertEqual(stage.pace(phy), 'now', 'saying hi, every frame');
      phy.travel = () => ({ dir: 1, squash: 0, lean: 0 });
      stage.draw(5);
      assertEqual(stage.pace(phy), 'now', 'on its way, every frame');
    });
    withStage(['phy'], still, (stage, [phy]) => {
      stage.draw(0);
      stage.draw(0.5);
      assertEqual(stage.pace(phy), 'rest', 'keeping still with nothing on its face, not at all');
      phy.feel('content');
      stage.draw(0.6);
      assertEqual(stage.pace(phy), 'boil', 'keeping still, with a feeling on its face, as often as the pencil boils');
    });
  });

  // Input draws at once every friend it may change, on the frame loop, and a friend asleep keeps its own pace: on a page
  // of friends dozing in the dark (pick/c/), a pointer on the move had every one of them drawn on every frame.
  test('input draws at once every friend it may change, and leaves one asleep at its own pace', async () => {
    const names = ['phy', 'howdi'], boxes = names.map(() => {
      const box = document.createElement('div');
      Object.assign(box.style, { position: 'relative', width: '160px', height: '160px' });
      document.body.appendChild(box);
      return box;
    });
    const stage = L.stage({ announce: () => {}, ...moving, doze: 0 });
    try {
      const [phy, howdi] = names.map((name, index) => stage.add(boxes[index], name, { label: name, index }));
      howdi.feel('asleep', { react: false, fade: 0 });
      stage.start();
      const frame = () => new Promise(done => requestAnimationFrame(done));
      // A second and a half, by when its eyes have settled from falling asleep, which is drawn on every frame.
      for (const until = performance.now() + 1500; performance.now() < until;) await frame();
      let tick = 0;
      const drawn = new Map([[phy, new Set()], [howdi, new Set()]]);
      const observers = [phy, howdi].map(friend => {
        const observer = new MutationObserver(() => drawn.get(friend).add(tick));
        observer.observe(friend.rig.svg, { attributes: true, subtree: true });
        return observer;
      });
      const box = boxes[0].getBoundingClientRect(), start = performance.now(), FRAMES = 24;
      for (tick = 0; tick < FRAMES; tick++) {
        dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', clientX: box.left + (tick % 2 ? 400 : -200), clientY: box.top }));
        await frame();
      }
      const seconds = (performance.now() - start) / 1000;
      observers.forEach(observer => observer.disconnect());
      assert(drawn.get(phy).size >= FRAMES * 0.75, `the friend awake drawn on ${drawn.get(phy).size} of ${FRAMES} frames`);
      // On fours: at most 15 frames a second (live.js CALM_FRAME_SECONDS), give or take the first and the last.
      assert(drawn.get(howdi).size <= Math.ceil(seconds * 15 / 0.85) + 2, `the friend asleep drawn on ${drawn.get(howdi).size} of ${FRAMES} frames in ${seconds.toFixed(2)} s`);
    } finally {
      stage.destroy();
      boxes.forEach(box => box.remove());
    }
  });

  // A hi to a friend asleep is drawn from its first frame, however slowly the friend was drawn before: keeping still,
  // a sleeper waits for the pencil's next boil, and the greeting it answered with went by unseen.
  test('a hi to a friend asleep is drawn at once, keeping still', async () => {
    const box = document.createElement('div');
    Object.assign(box.style, { position: 'relative', width: '160px', height: '160px' });
    document.body.appendChild(box);
    // Held asleep, as a page's ?feel=asleep holds it, so that the hi plays over the sleep rather than ending it.
    const stage = L.stage({ announce: () => {}, ...still, doze: 0, boil: 0.5, feel: 'asleep' });
    try {
      const howdi = stage.add(box, 'howdi', { label: 'howdi' });
      stage.start();
      const frame = () => new Promise(done => requestAnimationFrame(done));
      for (const until = performance.now() + 500; performance.now() < until;) await frame();
      let tick = -1;
      const drawn = new Set(), observer = new MutationObserver(() => drawn.add(tick));
      observer.observe(howdi.rig.svg, { attributes: true, subtree: true });
      const rect = box.getBoundingClientRect(), at = { clientX: rect.left + 80, clientY: rect.top + 80 };
      box.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', bubbles: true, ...at }));
      box.dispatchEvent(new MouseEvent('click', { bubbles: true, ...at }));
      const FRAMES = 20;
      for (tick = 0; tick < FRAMES; tick++) await frame();
      observer.disconnect();
      // Keeping still, the greeting is a change of face, drawn once: on the frame after the click.
      const first = Math.min(...drawn);
      assert(first <= 1, `the greeting first drawn on frame ${first} of ${FRAMES} after the click`);
    } finally {
      stage.destroy();
      box.remove();
    }
  });

  test('a page may play a clip over a friend, and hush the idle motion around it', () => {
    withStage(['phy'], moving, (stage, [phy]) => {
      stage.draw(0);
      phy.play(PF.anim.make.blink(), { at: 1, hush: 0.5 });
      stage.draw(0.3);
      assertEqual(stage.pace(phy), 'calm', 'on fours until just before it plays');
      for (const t of [0.6, 0.8]) {
        stage.draw(t);
        assertEqual(phy.rig.pose.blink || 0, 0, `no idle blink at ${t} s, in the hush before it`);
      }
      stage.draw(1.09);
      assert(phy.rig.pose.blink > 0.9, 'the blink plays, the eyes shut at its middle');
      assertEqual(stage.pace(phy), 'now', 'drawn on every frame while it plays');
      for (const t of [1.35, 1.5, 1.7]) {
        stage.draw(t);
        assertEqual(phy.rig.pose.blink || 0, 0, `no idle blink at ${t} s, in the hush after it`);
      }
    });
  });

  test('a friend drawn on fours eases its gaze by its own time, however often a neighbour is drawn', () => {
    // The same friend, drawn at the same moments with the same thing to watch, once alone and once beside a friend
    // drawn on every frame, as the frame loop draws only the friends that are due.
    const gaze = everyFrame => {
      let lookX = null;
      withStage(['phy', 'howdi'], moving, (stage, [phy, howdi]) => {
        const box = phy.rig.el.getBoundingClientRect();
        phy.watch = () => ({ x: box.right + 1000, y: box.top + box.height / 2 });
        for (let frame = 0; frame <= 24; frame++) {
          const t = frame / 60, due = frame % 4 === 0;
          if (due || everyFrame) stage.draw(t, due ? (everyFrame ? [phy, howdi] : [phy]) : [howdi]);
        }
        lookX = phy.rig.pose.lookX;
      });
      return lookX;
    };
    const alone = gaze(false), beside = gaze(true);
    assert(alone > 0.5, `the gaze has gone most of the way to the right in 0.4 s (${alone})`);
    assert(Math.abs(beside - alone) < 1e-9, `and as far beside a friend drawn on every frame (${beside} against ${alone})`);
  });

  test('a friend first drawn stands as it was mounted, so that it takes a written drawing\'s place unmoved, and its idle motion grows in', () => {
    withStage(['phy', 'fruit'], moving, (stage, friends) => {
      const mounted = friends.map(friend => friend.rig.svg.outerHTML);
      stage.draw(3.7);
      for (const [i, friend] of friends.entries()) assert(friend.rig.svg.outerHTML === mounted[i], `${friend.name}'s first frame is its drawing as mounted`);
      stage.draw(4.7);
      assert(friends.every((friend, i) => friend.rig.svg.outerHTML !== mounted[i]), 'and a second later each moves with its idle motion');
    });
  });

  test('keep still: a checkbox makes the choice, which is remembered, or else the system decides', () => {
    const checkbox = Object.assign(document.createElement('input'), { type: 'checkbox' });
    const label = document.createElement('label');
    label.hidden = true;
    label.appendChild(checkbox);
    document.body.appendChild(label);
    try {
      L.still.choose(null);
      L.keepStill(checkbox);
      assert(!label.hidden, 'shown once it works');
      assertEqual([checkbox.checked, L.still.matches], [L.still.system.matches, L.still.system.matches], 'the system decides at first');
      checkbox.checked = true;
      checkbox.dispatchEvent(new Event('change'));
      assert(L.still.matches, 'ticked, the friends keep still');
      assertEqual(localStorage.getItem('phy-friends-still'), '1', 'and the choice is remembered');
      checkbox.checked = false;
      checkbox.dispatchEvent(new Event('change'));
      assert(!L.still.matches, 'cleared, they move, whatever the system says');
      withStage(['howdi'], {}, (stage, [howdi]) => {
        L.still.choose(true);
        assert(stage.reduced, 'a stage keeps to the choice by default');
      });
    } finally {
      L.still.choose(null);
      label.remove();
    }
  });

  test('a friend added standing shows its marks higher by its lift', () => {
    const boxes = [0, 1].map(() => {
      const box = document.createElement('div');
      Object.assign(box.style, { position: 'relative', width: '160px', height: '160px', containerType: 'inline-size' });
      document.body.appendChild(box);
      return box;
    });
    try {
      const stage = L.stage({ announce: () => {}, reducedMotion: { matches: false } });
      const [sitting, standing] = ['sit', 'stand'].map((stance, i) => stage.add(boxes[i], 'howdi', { label: 'Howdi', stance, index: 0 }));
      stage.draw(0);
      sitting.feel('surprised');
      standing.feel('surprised');
      stage.draw(0.2);
      const [low, high] = boxes.map(box => box.querySelector('.pf-live-mark').getBoundingClientRect().top - box.getBoundingClientRect().top);
      const unit = boxes[0].getBoundingClientRect().width / standing.view.w;
      assert(Math.abs(low - high - PF.standLift('howdi') * unit) < 1, `the marks are ${((low - high) / unit).toFixed(1)} units apart`);
    } finally {
      boxes.forEach(box => box.remove());
    }
  });

  test('stage.destroy removes listeners, marks and rigs, and keepStill honors an AbortSignal', () => {
    const box = document.createElement('div');
    Object.assign(box.style, { position: 'relative', width: '160px', height: '160px' });
    document.body.appendChild(box);
    const checkbox = Object.assign(document.createElement('input'), { type: 'checkbox' });
    document.body.appendChild(checkbox);
    try {
      const stage = L.stage({ announce: () => {}, ...moving });
      const howdi = stage.add(box, 'howdi', { label: 'Howdi' });
      stage.start();
      stage.draw(0);
      howdi.feel('surprised');
      stage.draw(0.1);
      assert(box.querySelector('.pf-live-mark') && box.classList.contains('pf-live'), 'mounted with mark and class');
      stage.destroy();
      assert(stage.destroyed && howdi.rig.destroyed, 'stage and rig are marked destroyed');
      assertEqual([stage.friends.length, box.querySelectorAll('.pf-live-mark, svg').length, box.classList.contains('pf-live')], [0, 0, false]);
      assertThrows(() => stage.add(box, 'phy'), /destroyed/);

      L.still.choose(false);
      const controller = new AbortController();
      L.keepStill(checkbox, { signal: controller.signal });
      controller.abort();
      checkbox.checked = true;
      checkbox.dispatchEvent(new Event('change'));
      assert(!L.still.matches, 'aborted keepStill no longer listens to the checkbox');
    } finally {
      L.still.choose(null);
      box.remove();
      checkbox.remove();
    }
  });
})();
