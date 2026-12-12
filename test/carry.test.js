// Tests of lib/fwiends/src/carry.js: where a friend let go of may stand (the page's ruling, the cast's strip of paper
// and the page's controls), where its feet are as it swings, and the carry on a live stage, picking friends up and
// setting them down, with the feelings that go with it. Each rule about friends is checked on Claude as well as on a
// friend of the house.
(function () {
  'use strict';

  const PF = PhyFriends, C = PF.carry, L = PF.lift, { houseFriends } = support;
  const near = (a, b, within = 1e-6) => Math.abs(a - b) <= within;
  // Two friends' outlines, in px from the middle of their feet: one with a long tail to its right.
  const ME = { left: 30, right: 30, top: 100 }, TAILED = { left: 30, right: 80, top: 100 };

  test('a friend let go of stands on the rule under its feet, or on the rule its feet are on', () => {
    assertEqual(C.ruleBelow(100, 32), 128, 'feet between rules drop to the next');
    assertEqual(C.ruleBelow(96, 32), 96, 'feet on a rule stay there');
    assertEqual(C.ruleBelow(96.4, 32), 96, 'feet a hair below a rule stay on it');
    assertEqual(C.ruleBelow(97, 30), 120, 'the ruling of a phone, 30 px a rule');
  });

  test('strangers set down side by side keep a strip of paper between their outlines, each measured on its own side', () => {
    const tailed = { x: 400, y: 300, ...TAILED, gap: 19 };
    assertEqual(C.clearSpot(ME, 600, 300, [tailed], 0, 1000), 600, 'a friend let go of with room stays where it was let go of');
    assertEqual(C.clearSpot(ME, 450, 300, [tailed], 0, 1000), 400 + 80 + 19 + 30, 'to the right, it clears the long tail and the strip');
    assertEqual(C.clearSpot(ME, 380, 300, [tailed], 0, 1000), 400 - 30 - 19 - 30, 'to the left, it clears the short side and the strip');
    assertEqual(C.clearSpot(ME, 450, 300, [{ ...tailed, gap: -Infinity }], 0, 1000), 450, 'friends who may touch are not kept apart');
    assertEqual(C.clearSpot(ME, 450, 300, [{ ...tailed, y: 100 }], 0, 1000), 450, 'friends whose outlines share no height do not crowd each other');
    assertEqual(C.clearSpot(ME, 450, 300, [tailed], 360, 470), null, 'with no room on the rule there is no place');
    assertEqual(C.clearSpot(ME, 2000, 300, [], 0, 1000), 1000, 'a friend stays on the page');
  });

  test('a friend set down among several takes the nearest place that keeps every strip', () => {
    const others = [{ x: 300, y: 300, ...ME, gap: 19 }, { x: 420, y: 300, ...ME, gap: 19 }];
    const x = C.clearSpot(ME, 360, 300, others, 0, 1000);
    assertEqual(x, 300 - 30 - 19 - 30, 'the gap between two friends too narrow for a third sends it to the nearer outside edge');
    for (const o of others) assert(Math.abs(x - o.x) >= 30 + 19 + 30 - 1e-6, `it stands ${Math.abs(x - o.x)} px from a friend at ${o.x}`);
  });

  test('a friend\'s name tag under its feet keeps a little paper from what stands below it, never the cast\'s strip', () => {
    const tag = { left: 50, right: 50, top: 40, below: 50, keep: 'near' }, below = { x: 400, y: 340, ...ME, gap: 19, near: 4 };
    assertEqual(C.clearSpot([tag], 450, 300, [below], 0, 1000), 400 + 30 + 4 + 50, 'the tag keeps its little paper from an outline below');
    assertEqual(C.clearSpot([tag], 450, 300, [{ ...below, near: undefined }], 0, 1000), 450, 'a box that asks nothing of a tag leaves it free');
    const ears = { left: 40, right: 40, top: 160, keep: 'fringe' }, beside = { x: 400, y: 300, ...ME, gap: 19, near: 4 };
    assertEqual(C.clearSpot([ears], 450, 300, [beside], 0, 1000), 450, 'ears ask nothing of another friend\'s outline');
    assertEqual(C.clearSpot([ears], 450, 300, [{ ...beside, y: 200, top: 40, fringe: 4 }], 0, 1000), 400 + 30 + 4 + 40, 'but keep clear of a tag above');
    assertEqual(C.clearSpot([{ ...tag, below: 0 }], 450, 300, [{ ...below, y: 400 }], 0, 1000), 450, 'a part above the feet misses what stands lower');
    assertEqual(C.clearSpot([tag], 450, 300, [{ ...below, y: 400 }], 0, 1000), 400 + 30 + 4 + 50, 'the part reaching below the feet meets it');
    assertEqual(C.clearSpot([ME, tag], 450, 300, [{ ...below, y: 300 }], 0, 1000), 400 + 30 + 19 + 30, 'beside a friend on the same rule, the body keeps the strip');
  });

  test('a friend\'s feet hang straight below its scruff, and swing with it the way its box turns', () => {
    const scruff = { x: 100, y: 50 }, toFeet = { x: 0, y: 120 };
    assertEqual(C.feetOf(scruff, toFeet, 0), { x: 100, y: 170 }, 'hanging still, the feet are straight below');
    const right = C.feetOf(scruff, toFeet, 0.4), left = C.feetOf(scruff, toFeet, -0.4);
    assert(right.x > 100 && left.x < 100, 'a positive swing takes the feet to the right, a negative one to the left');
    assert(near(Math.hypot(right.x - 100, right.y - 50), 120), 'the swing keeps the feet as far from the scruff');
    // The box is turned by the same angle (lift.transform), so the feet the carry measures are the feet it draws.
    assert(L.transform({ angle: 0.4 }).includes('rotate(-22.92deg)'), 'the box turns the feet the same way');
  });

  test('a hanging friend is drawn long, held at its stretched neck', () => {
    for (const name of houseFriends()) {
      const hanging = L.scruffOf(name, L.hangPose(name, 1)), standing = L.scruffOf(name, { stance: 'stand' });
      assert(hanging.y < standing.y - 5, `${name} hangs no longer than it stands (${hanging.y} against ${standing.y})`);
      assertEqual(L.hangPose(name, 0), { rise: 0, crouch: 0, squash: 0 }, `${name} is not stretched before it is picked up`);
    }
    assertEqual(L.hangPose('claude', 1), {}, 'Claude keeps its shape');
  });

  test('a stage takes hooks after it is made, each running after the page\'s own', async () => {
    await support.withBox(async box => {
      const calls = [];
      const stage = PF.live.stage({ announce: () => {}, reducedMotion: { matches: false }, doze: 0, beforeFrame: () => calls.push('page'), busy: () => false });
      stage.add(box, 'howdi', { interactive: false });
      stage.use({ beforeFrame: () => calls.push('added'), busy: () => true });
      stage.start();
      await new Promise(done => setTimeout(done, 120));
      stage.destroy();
      assert(calls.length >= 4, `the hooks ran ${calls.length / 2} times in 120 ms, though the added one wants every frame`);
      assertEqual(calls.slice(0, 2), ['page', 'added'], 'the page\'s hook runs first');
    });
  });

  test('a stage refuses a hi that either its page or a hook added later refuses', async () => {
    await support.withBox(async box => {
      const said = [];
      const stage = PF.live.stage({ announce: text => said.push(text), reducedMotion: { matches: true }, doze: 0, beforeHi: () => true });
      stage.add(box, 'howdi', { label: 'Howdi' });
      let refuse = true;
      stage.use({ beforeHi: () => !refuse, beforeStroke: () => !refuse });
      stage.draw(0);
      box.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      assertEqual(said, [], 'the added hook refuses the hi');
      refuse = false;
      box.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      assertEqual(said.length, 1, `the hi goes through once neither refuses (${JSON.stringify(said)})`);
      stage.destroy();
    });
  });

  test('a stage refuses a stroke that a hook added later refuses, and a hook taken off refuses nothing', async () => {
    await support.withBox(async box => {
      const said = [];
      const stage = PF.live.stage({ announce: text => said.push(text), reducedMotion: { matches: true }, doze: 0 });
      stage.add(box, 'howdi', { label: 'Howdi' });
      let refuse = true;
      const off = stage.use({ beforeStroke: () => !refuse, beforeHi: () => false });
      stage.draw(0);
      // The left and right arrow keys pressed in turn stroke a friend.
      const stroke = () => { for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowRight', 'ArrowLeft']) box.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); };
      stroke();
      assertEqual(said, [], 'the added hook refuses the stroke');
      refuse = false;
      stroke();
      assertEqual(said.length, 1, `the stroke goes through once the hook allows it (${JSON.stringify(said)})`);
      box.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      assertEqual(said.length, 1, 'the added hook refuses a hi');
      off();
      stage.draw(5);
      box.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      assertEqual(said.length, 2, `taken off, the hook refuses nothing (${JSON.stringify(said)})`);
      stage.destroy();
    });
  });

  test('hooks added to a stage and taken off again, however often, leave its hooks as they were', async () => {
    await support.withBox(async box => {
      const said = [];
      const stage = PF.live.stage({ announce: text => said.push(text), reducedMotion: { matches: true }, doze: 0 });
      stage.add(box, 'howdi', { label: 'Howdi' });
      for (let i = 0; i < 20000; i++) stage.use({ beforeHi: () => false, busy: () => true })();
      stage.draw(0);
      box.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      assertEqual(said.length, 1, `a hi goes through, every hook added having been taken off (${JSON.stringify(said)})`);
      stage.destroy();
    });
  });

  // A row of friends at the top of the page, each in a box of 128 px, and the carry on a stage of them.
  function row(names, { reduced = true, motion = null, options = {} } = {}) {
    const holder = document.createElement('div');
    holder.style.cssText = 'position:absolute;left:200px;top:0;display:flex;gap:80px;';
    document.body.appendChild(holder);
    const said = [];
    const stage = PF.live.stage({ announce: text => said.push(text), reducedMotion: motion || { matches: reduced }, doze: 0 });
    const friends = names.map(name => {
      const box = document.createElement('div');
      box.style.cssText = 'width:128px;height:128px;';
      holder.appendChild(box);
      return stage.add(box, name, { label: PF.cast.friend(name).name, interactive: options.click === false });
    });
    const carry = C.attach(stage, { keepClear: null, announce: () => {}, ...options });
    return { stage, carry, friends, said, done: () => { carry.detach(); stage.destroy(); holder.remove(); } };
  }
  // A friend the cast keeps a strip of paper from Howdi.
  const stranger = () => houseFriends().find(name => name !== 'howdi' && PF.cast.gap('howdi', name) > 0);

  test('friends set down elsewhere keep the cast\'s strip as the page grows narrower', () => {
    const { carry, done } = row(['howdi', stranger()]);
    try {
      const [a, b] = carry.friends, width = document.documentElement.clientWidth;
      // Both set down past where the page now ends, as on a page that was wider: kept on it, they meet its edge.
      for (const c of [a, b]) Object.assign(c, { place: { x: width + 400, y: 640 }, atHome: false });
      carry.measure();
      const k = a.home.width / PF.STANDING_BOX, gap = PF.cast.gap(a.name, b.name) * k;
      const [l, r] = a.place.x <= b.place.x ? [a, b] : [b, a];
      const apart = l.place.y !== r.place.y || r.place.x - r.reach.left * k >= l.place.x + l.reach.right * k + gap - 0.5;
      assert(apart, `they keep the strip (${JSON.stringify([a.place, b.place])}, a strip of ${gap.toFixed(1)} px)`);
      for (const c of [a, b]) assert(c.place.x + c.reach.right * k <= width, `${c.name} stays on the page (${c.place.x})`);
    } finally {
      done();
    }
  });

  test('a friend let go of where there is no room below is set down on the nearest rule above, not sent home', () => {
    const wall = document.createElement('button');
    wall.style.cssText = 'position:absolute;left:0;top:600px;width:100%;height:2000px;';
    document.body.appendChild(wall);
    const { carry, done } = row(['howdi'], { options: { keepClear: 'button' } });
    try {
      const c = carry.get('howdi');
      carry.lift('howdi');
      c.moved = true;
      c.hand.y += 800;  // Its feet over the button, which runs to the foot of the page.
      carry.putDown('howdi');
      assert(c.phase === 'rest' && !c.atHome, `Howdi is set down away from home (${JSON.stringify(c.place)})`);
      assert(c.place.y <= 600 && c.place.y > 600 - 2 * 32, `on the nearest rule above the button (${c.place.y})`);
    } finally {
      done();
      wall.remove();
    }
  });

  test('a friend on its way down when the page changes goes at once to a place that keeps the cast\'s rules', () => {
    const { carry, done } = row(['howdi', stranger()], { reduced: false });
    try {
      const [a, b] = carry.friends, k = a.home.width / PF.STANDING_BOX, gap = PF.cast.gap(a.name, b.name) * k;
      for (const phase of ['falling', 'landing']) {
        carry.lift(a.name);
        // Its spot, found before the page changed, is now where the other friend stands.
        Object.assign(a, { phase, moved: true, spot: { ...b.place }, place: { ...b.place }, landedAt: 0 });
        carry.measure();
        const [l, r] = a.spot.x <= b.place.x ? [a.spot, b.place] : [b.place, a.spot], [lr, rr] = a.spot.x <= b.place.x ? [a.reach, b.reach] : [b.reach, a.reach];
        const apart = l.y !== r.y || r.x - rr.left * k >= l.x + lr.right * k + gap - 0.5;
        assert(apart, `${phase}, it keeps the strip from ${b.name} (${JSON.stringify([a.spot, b.place])})`);
        if (phase === 'landing') assertEqual(a.place, a.spot, 'landing, it lands there');
        if (phase === 'falling') {
          // The hand takes it again and carries it there, to let it go from no higher than a friend lifted where it
          // stands hangs, so that it never falls past another.
          const s = L.scruffInBox(a.name, a.home.width, L.hangPose(a.name, a.up)), over = a.spot.y - (a.target.y - s.y + a.home.height);
          assert(a.phase === 'aloft' && a.dropOnArrival, `falling, it is carried to its new spot (${a.phase})`);
          assert(over <= C.CARRY.clear * k + 0.5, `and let go ${over.toFixed(1)} px over it, no higher than ${(C.CARRY.clear * k).toFixed(1)}`);
        }
        Object.assign(a, { phase: 'rest', spot: null, place: { x: a.home.left + a.home.width / 2, y: a.home.top + a.home.height }, atHome: true });
      }
    } finally {
      done();
    }
  });

  test('on a page with no room anywhere, a friend is set down past the foot of the page, never on another', () => {
    const wall = document.createElement('button');
    wall.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:3000px;';
    document.body.appendChild(wall);
    const { carry, done } = row(['howdi', stranger()], { options: { keepClear: 'button' } });
    try {
      const [a, b] = carry.friends, home = { x: a.home.left + a.home.width / 2, y: a.home.top + a.home.height };
      Object.assign(b, { place: { ...home }, atHome: false });  // The other stands where Howdi's home is.
      carry.lift(a.name);
      a.moved = true;
      a.hand.y += 1500;
      carry.putDown(a.name);
      assertEqual(a.phase, 'rest', 'Howdi is set down');
      const k = a.home.width / PF.STANDING_BOX;
      assert(a.place.y - a.fringe.top * k >= 3000 + C.CARRY.margin - 0.5, `past everything on the page, its ears too (${JSON.stringify(a.place)})`);
    } finally {
      done();
      wall.remove();
    }
  });

  test('under reduced motion, a friend held still at the window\'s top edge, with no page left to scroll, asks for no frames', async () => {
    scrollTo(0, 0);
    const { stage, carry, done } = row(['howdi']);
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    try {
      let frames = 0;
      stage.use({ beforeFrame: () => frames++ });
      stage.start();
      const c = carry.get('howdi'), r = c.box.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const at = (px, py) => ({ bubbles: true, button: 0, pointerId: 11, pointerType: 'mouse', clientX: px, clientY: py });
      c.box.dispatchEvent(new PointerEvent('pointerdown', at(x, y)));
      c.box.dispatchEvent(new PointerEvent('pointermove', at(x + 20, 8)));
      assert(c.held && scrollY === 0, 'the pointer holds Howdi at the top edge of a page scrolled to its top');
      await wait(400);
      frames = 0;
      await wait(500);
      assert(frames < 15, `held still there, Howdi is drawn ${frames} times in half a second, not every frame`);
      c.box.dispatchEvent(new PointerEvent('pointerup', at(x + 20, 8)));
    } finally {
      done();
    }
  });

  test('under reduced motion, a friend held still by the pointer asks for no frames', async () => {
    const { stage, carry, done } = row(['howdi']);
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    try {
      let frames = 0;
      stage.use({ beforeFrame: () => frames++ });
      stage.start();
      const c = carry.get('howdi'), r = c.box.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const at = (dx, dy) => ({ bubbles: true, button: 0, pointerId: 9, pointerType: 'mouse', clientX: x + dx, clientY: y + dy });
      c.box.dispatchEvent(new PointerEvent('pointerdown', at(0, 0)));
      c.box.dispatchEvent(new PointerEvent('pointermove', at(20, 0)));
      assert(c.held, 'the pointer holds Howdi');
      await wait(400);
      frames = 0;
      await wait(500);
      assert(frames < 15, `held still, Howdi is drawn ${frames} times in half a second, not every frame`);
      c.box.dispatchEvent(new PointerEvent('pointerup', at(20, 0)));
    } finally {
      done();
    }
  });

  test('a wave of friends lifted stops where it is when they are all sent home', async () => {
    const { carry, done } = row(['howdi', stranger()], { reduced: false });
    try {
      carry.liftAll();
      await new Promise(resolve => setTimeout(resolve, 10));
      carry.reset();
      await new Promise(resolve => setTimeout(resolve, 120));
      const second = carry.friends[1];
      assert(second.phase === 'rest' && second.wanted === 'down', `the friend the wave had yet to lift stays down (${second.phase}, ${second.wanted})`);
    } finally {
      done();
    }
  });

  test('under reduced motion, a click that sets down a hanging friend is no hi, and a friend hanging still asks for no frames', () => {
    const { stage, carry, friends, said, done } = row(['howdi', 'claude'], { options: { click: false } });
    try {
      const c = carry.get('howdi'), box = c.box, r = box.getBoundingClientRect();
      carry.lift('howdi');
      carry.lift('claude');
      stage.draw(0);
      assert(stage.pace(friends[1]) !== 'now', `Claude, hanging still, is drawn only when something changes (${stage.pace(friends[1])})`);
      const at = { bubbles: true, button: 0, pointerId: 7, pointerType: 'mouse', clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
      box.dispatchEvent(new PointerEvent('pointerdown', at));
      box.dispatchEvent(new PointerEvent('pointerup', at));
      box.dispatchEvent(new MouseEvent('click', at));
      assertEqual(c.phase, 'rest', 'the click sets Howdi down');
      assertEqual(said, [], 'and says no hi');
    } finally {
      done();
    }
  });

  test('reduced motion turned on mid-swing holds a hanging friend straight, and sets one on its way down at once', async () => {
    const motion = { matches: false }, { stage, carry, done } = row(['howdi', 'claude'], { motion });
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    try {
      stage.start();
      carry.lift('howdi');
      carry.lift('claude');
      await wait(400);
      const howdi = carry.get('howdi'), claude = carry.get('claude');
      assert(Math.abs(howdi.swing.angle) > 1e-3, `lifted where it stands, Howdi swings (${howdi.swing.angle})`);
      carry.putDown('claude');
      await wait(30);
      motion.matches = true;
      await wait(200);
      assertEqual(howdi.swing.angle, 0, 'under reduced motion, Howdi hangs straight');
      assertEqual(claude.phase, 'rest', 'and Claude, on its way down, is set down at once');
    } finally {
      done();
    }
  });

  test('a carry taken off a stage takes back the watch it gave and the fluster of a friend it held', () => {
    const { carry, friends, done } = row(['howdi']);
    try {
      assert(typeof friends[0].watch === 'function', 'the carry gives a friend something to watch');
      carry.lift('howdi');
      assertEqual(friends[0].feeling, 'flustered', 'Howdi hangs flustered');
      carry.detach();
      assertEqual(friends[0].watch, null, 'detached, the watch is taken back');
      assertEqual(friends[0].feeling, null, 'and Howdi is calm');
    } finally {
      done();
    }
  });

  test('a friend\'s name tag stays under it while it hangs where it stood, and goes with it to wherever it is set down', () => {
    const row = document.createElement('div');
    row.style.cssText = 'position:absolute;left:200px;top:0;width:700px;height:200px;';
    const box = document.createElement('div'), tag = document.createElement('p');
    box.style.cssText = 'width:128px;height:128px;';
    tag.style.cssText = 'position:absolute;left:14px;top:128px;width:100px;height:40px;margin:0;';
    row.append(box, tag);
    document.body.appendChild(row);
    const stage = PF.live.stage({ announce: () => {}, reducedMotion: { matches: true }, doze: 0 });
    try {
      stage.add(box, 'howdi', { label: 'Howdi', interactive: false });
      const carry = C.attach(stage, { tag: () => tag, keepClear: null, announce: () => {} });
      const c = carry.get('howdi');
      assert(c.tagBox && near(c.tagBox.left, 50, 0.5) && near(c.tagBox.top, 0, 0.5), `the tag is measured about the feet (${JSON.stringify(c.tagBox)})`);
      carry.lift('howdi');
      stage.draw(0);
      assert(!tag.classList.contains('pf-carry-tag-away'), 'lifted where it stands, its tag stays in sight where it stood');
      c.moved = true;
      c.hand.x += 300;
      carry.putDown('howdi');
      stage.draw(0.1);
      assert(c.phase === 'rest' && !c.atHome, `Howdi is set down away from home (${JSON.stringify(c.place)})`);
      const b = box.getBoundingClientRect(), t = tag.getBoundingClientRect();
      assert(near(t.left + t.width / 2, b.left + b.width / 2, 0.6) && near(t.top, b.bottom, 0.6), 'its tag stands under its feet where it was set down');
      assert(!tag.classList.contains('pf-carry-tag-away'), 'and is in sight again');
      carry.detach();
      assertEqual(tag.style.transform, '', 'detached, the tag goes back where the page put it');
    } finally {
      stage.destroy();
      row.remove();
    }
  });

  test('a friend picked up hangs and gets flustered, and set down sits where it stood and thinks about it; Claude shows nothing', () => {
    const row = document.createElement('div');
    row.style.cssText = 'position:absolute;left:200px;top:0;display:flex;gap:80px;';  // Clear of the page's edge, where an outline would not fit.
    const boxes = ['howdi', 'claude'].map(() => {
      const box = document.createElement('div');
      box.style.cssText = 'width:128px;height:128px;';
      row.appendChild(box);
      return box;
    });
    document.body.appendChild(row);
    const said = [];
    const stage = PF.live.stage({ announce: () => {}, reducedMotion: { matches: true }, doze: 0 });
    try {
      const howdi = stage.add(boxes[0], 'howdi', { label: 'Howdi', interactive: false });
      const claude = stage.add(boxes[1], 'claude', { label: 'Claude', interactive: false });
      const carry = C.attach(stage, { announce: text => said.push(text), keepClear: null });
      assertEqual(carry.friends.length, 2, 'the carry takes every friend of the stage');
      assert(carry.friends.every(c => c.atHome && c.phase === 'rest'), 'every friend starts at home, standing');

      carry.lift('howdi');
      carry.lift('claude');
      stage.draw(0);
      assertEqual(carry.get('howdi').phase, 'aloft', 'Howdi is picked up');
      assertEqual(howdi.rig.pose.rise, 1, 'Howdi hangs from its scruff');
      assertEqual(howdi.feeling, 'flustered', 'Howdi gets flustered');
      assertEqual(claude.feeling, null, 'Claude shows no feelings');
      assert(carry.allUp, 'the carry says every friend is up');
      assertEqual(said[0], 'Howdi is picked up by the scruff.', 'the page is told who was picked up');
      const up = carry.get('howdi'), s = L.scruffInBox('howdi', up.home.width, L.hangPose('howdi', 1));
      const over = up.place.y - (up.hand.y - s.y + up.home.height), clear = C.CARRY.clear * up.home.width / PF.STANDING_BOX;
      assert(near(over, clear, 0.5), `Howdi lifted where it stands hangs ${over.toFixed(1)} px over its ground, not ${clear.toFixed(1)}`);

      carry.putDown('howdi');
      carry.putDown('claude');
      stage.draw(0.1);
      const set = carry.get('howdi');
      assertEqual(set.phase, 'rest', 'under reduced motion, Howdi is set down in a cut');
      assert(set.atHome, `Howdi lifted where it stood is set down there (${JSON.stringify(set.place)})`);
      assert(!(howdi.rig.pose.rise > 0), 'Howdi set down sits again');
      assertEqual(howdi.feeling, 'thoughtful', 'Howdi thinks about it');
      assertEqual(claude.feeling, null, 'Claude still shows nothing');
      assertEqual(boxes[0].style.transform, '', 'a friend at home is drawn where the page put it');

      carry.detach();
      assert(!document.querySelector('.pf-carry-layer') && !boxes[0].classList.contains('pf-carry'), 'detached, the carry leaves nothing behind');
    } finally {
      stage.destroy();
      row.remove();
    }
  });
})();
