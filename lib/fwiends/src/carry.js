/*!
 * phy_friends/carry: the friends on a live stage picked up by the scruff, carried anywhere on the page and set down
 * where they are let go of.
 *
 * attach(stage, options) takes every friend on a stage (lib/fwiends/src/live.js) into an invisible hand: a press
 * that moves or lasts picks the friend up by its scruff (a finger held on it for a moment, so that a finger swiping
 * over the friends still scrolls the page), and it hangs from the pointer as a kitten does
 * (lib/fwiends/src/lift.js), swinging as the hand moves, wherever on the page the pointer takes it, the page
 * scrolling when the pointer nears the window's edge. Let go of, it is set down there: it drops onto the rule under
 * its feet (on paper, the nearest line of the page's ruling, PhyFriends' --L), lands on its feet and sits down, and
 * stays there until it is picked up again. A click, a tap, Enter or Space lifts a friend where it stands, or sets one
 * that hangs down; on a page where they say hi (click: false), they only set down one that hangs, and no friend is
 * greeted or stroked while it is carried or just after. The arrow keys carry one that hangs a rule at a time. A
 * friend's name tag (tag), if the page gives it one, stays where the friend stood while it hangs there, and goes
 * with it to wherever it is set down. lift() and putDown() do the same from a page's
 * controls, liftAll() and putAllDown() for every friend, and reset() carries each friend back to where the page put
 * it, its home.
 *
 * The cast's rules hold wherever a friend is set down (FWIENDS.md, "who knows whom"): no friend lands on another,
 * strangers keep a strip of paper between them (PhyFriends.cast.gap), none is set down over the page's controls or its
 * word "draft", and a friend let go of too near one slides aside as the hand sets it down, to the nearest place that
 * keeps them, along the rule or on one further down, or, with no room below, further up (on a page with no room at
 * all, at home if that is free, else past the foot of the page). As the page's width changes, a friend set down
 * elsewhere, or on its way there, moves the least it must to keep them.
 * Its shadow, hatched in pencil on the rule below it, shrinks and fades the higher it is held, and stays under it
 * once it has landed away from home, where the page draws no ground. Strokes trail a friend that swings fast.
 *
 * Picked up, a friend gets flustered (lib/fwiends/src/emotion.js); swung hard for a while, dizzy; set down, it lands,
 * sits down, and thinks about it (…). A friend that shows no feelings (Claude) shows none of it, and swings as one
 * block. Under reduced motion nothing swings, paddles or falls: a friend hangs straight below the pointer, and is
 * lifted and set down in a cut.
 *
 * The page keeps its friends' boxes where its layout puts them; a friend carried away is drawn there by a transform
 * of its box, so that the page's flow never moves. A friend away from home is drawn over the page's own words, and
 * one standing there stands on its own paper, cut to its outline (the drawing's pf-cutout, which the library shows
 * only on the dark sheet), so that they never show through its pencil. A friend in the air goes without that paper:
 * it is a copy of the whole drawing, drawn afresh every frame that the pose changes, and would cost a carried friend
 * a frame in two; a word may show through it as it passes. Every place is held in page pixels, so that a friend set
 * down on the paper stays on it as the page scrolls and as the layout changes about it.
 *
 * Example:
 *
 *   const stage = PhyFriends.live.stage({ announcer });
 *   stage.add(box, 'howdi', { label: 'Howdi', bg: 'page', interactive: false });
 *   const carry = PhyFriends.carry.attach(stage, { announce: text => (announcer.textContent = text) });
 *   stage.start();
 *   button.onclick = () => carry.reset();
 *
 * Loads as a classic script after lib/fwiends/src/phyfriends.js, lib/fwiends/src/anim.js and
 * lib/fwiends/src/lift.js (PhyFriends.carry); a page attaches it to a stage of lib/fwiends/src/live.js, and the
 * cast's rules need lib/fwiends/src/cast.js loaded by then.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const PF = require('./phyfriends.js');
    require('./anim.js');
    require('./lift.js');
    module.exports = factory(PF);
  } else factory(root.PhyFriends);
})(typeof self !== 'undefined' ? self : this, function (PF) {
  'use strict';

  const L = PF.lift;

  const CARRY = Object.freeze({
    // How fast the hand closes on where it is going (radians a second, critically damped): following the pointer,
    // and carrying a friend by itself.
    hand: Object.freeze({ follow: 28, carry: 10 }),
    // A friend lifted where it stands hangs with its feet `clear` head units over its ground; one being carried is
    // let go of once its hand is within `near` px of where it is going and slower than `slow` px a second.
    clear: 40, near: 2, slow: 40,
    // A press becomes a drag once the pointer has moved `distance` px or been held `seconds`; a shorter one is a click.
    // A finger must be held `touch` seconds, wandering no more than `steady` px, and one that moves sooner scrolls.
    press: Object.freeze({ distance: 6, seconds: 0.2, touch: 0.3, steady: 10 }),
    unfold: 7,     // How fast the legs unfold as a friend is picked up (a share a second, eased).
    push: 0.9,     // How fast a friend lifted where it stands starts to swing (radians a second).
    swing: 0.8,    // The most a friend swings either way (radians), short of LIFT.swing, so that it swings calmly.
    straighten: 14,  // How fast a falling friend's swing straightens (a share a second).
    // A friend swung harder than `energy` (radians) for `after` seconds in all grows dizzy, and gets over it once its
    // swing has stayed under `calm` for `settle` seconds.
    dizzy: Object.freeze({ energy: 0.35, after: 1.2, calm: 0.12, settle: 1.5 }),
    // The shadow: `width` of the box wide; its scale halves `half` rules up, never below `least`; it shows over the
    // first `fade` px off the ground, and at `rest` of its strength under a friend set down away from home.
    shadow: Object.freeze({ width: 0.62, height: 12, half: 2.5, least: 0.4, fade: 8, strokes: 22, rest: 0.55 }),
    // The strokes that trail a fast swing: from `from` radians a second, at full strength by `full`, each of the
    // `count` an arc about the scruff behind the friend, from `behind` radians back of it, clear of its body, as long
    // as up to `reach` radians of the swing, at `radii` of the way from the scruff to the feet.
    trail: Object.freeze({ from: 1.1, full: 3, count: 2, behind: 0.38, reach: 0.5, radii: Object.freeze([0.8, 1.0]) }),
    // The page scrolls while the pointer carrying a friend is within `band` px of the window's top or bottom edge, at
    // up to `speed` px a second.
    edge: Object.freeze({ band: 56, speed: 900 }),
    // What counts as a friend's outline for the strip between friends: all but its ears (as the scenes measure it);
    // and what reaches past it, its ears, which keep clear of name tags and controls but never of another friend.
    outline: Object.freeze(['base', 'face', 'hair', 'body', 'tail']), fringe: Object.freeze(['earL', 'earR']),
    // What a friend is never set down over, so that it never hides a control (`margin` px clear of it): links,
    // buttons, fields and anything else that takes the keyboard but another friend; and the word "draft" (.draft),
    // which a page on which the fwiends are carried shows until every owner on it has agreed to games (FWIENDS.md).
    keepClear: 'a[href], button, input, select, textarea, label, summary, [tabindex]:not(.pf-carry), .draft', margin: 4,
    // A name tag may reach into the bottom `descent` of the page's words (option words), their descenders, as the next
    // line of writing does, so that a friend perched on a heading has its name on the rule under it.
    descent: 0.22,
  });

  // ---- The page's ruling and the cast's strip of paper

  // The rule at or below page y (px): the ruling's lines lie every `rule` px down the page, as the notebook rules it.
  function ruleBelow(y, rule) {
    return Math.ceil((y - 0.5) / rule) * rule;
  }

  // The nearest x (px, the middle of a friend's feet) to x0 at which a friend whose outline reaches `me` ({ left,
  // right, top }, px from the middle of its feet) can stand on page y without coming nearer to any of `others` ({ x,
  // y, left, right, top, gap }: each a box `top` px tall whose bottom middle is at x, y) than its gap allows, within
  // [lo, hi]; null if there is no such place. Boxes that do not share a height never crowd each other. `me` may be a
  // list of parts, each reaching from a bottom `below` px under the feet (0 by default), each keeping from every other
  // box the paper that box asks of its kind (`keep`): its `gap` for a body (the cast's strip, from another friend),
  // its `near` for a name tag, its `fringe` for ears; a box that asks nothing of a kind leaves it free. The places it
  // may take are x0 itself and the edges of the stretches the others forbid, the nearest of which outside every
  // stretch wins.
  function clearSpot(me, x0, y, others, lo, hi) {
    const barred = [];
    for (const part of Array.isArray(me) ? me : [me]) {
      const bottom = y + (part.below || 0), top = bottom - part.top;
      for (const o of others) {
        const gap = o[part.keep || 'gap'];
        if (!(gap > -Infinity)) continue;
        if (!(top < o.y && o.y - o.top < bottom)) continue;
        barred.push([o.x - o.left - gap - part.right, o.x + o.right + gap + part.left]);
      }
    }
    const free = x => x >= lo - 1e-6 && x <= hi + 1e-6 && barred.every(([a, b]) => x <= a + 1e-6 || x >= b - 1e-6);
    const places = [Math.max(lo, Math.min(hi, x0)), ...barred.flat()].sort((a, b) => Math.abs(a - x0) - Math.abs(b - x0));
    for (const x of places) if (free(x)) return x;
    return null;
  }

  // Where a friend held at `scruff` (page px) has its feet, `toFeet` px from its scruff as it hangs straight, turned
  // by the swing's angle (radians, positive with the feet to the right).
  function feetOf(scruff, toFeet, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    return { x: scruff.x + toFeet.x * c + toFeet.y * s, y: scruff.y - toFeet.x * s + toFeet.y * c };
  }

  // ---- A stage's friends, carried

  // Options: friends (the stage's friends to carry, all of them by default); click (whether a click, a tap, Enter or
  // Space lifts a friend and sets it down, true by default; false leaves them to the stage, as on a page where a click
  // says hi, but for setting down a friend that hangs); tag(friend), the friend's name tag on the page, if any, an
  // element that stands under its feet and goes where the friend is set down, kept clear of the others as the friend
  // is; keepClear (a selector for what a friend is never set down over, CARRY.keepClear by default, or null); words (a
  // selector for the page's words a friend may stand in front of, as on a heading, but its tag keeps clear of, measured
  // by the words themselves rather than their boxes; none by default);
  // frozen (degrees: a friend lifted is held at a swing of up to that many either way, seeded by its name, and its
  // pendulum and paddling stop, for screenshots); announce(text), to say what happened; and changed(carried), run
  // whenever a friend is to be up or down, or goes home or leaves it.
  function attach(stage, options = {}) {
    const o = { friends: null, click: true, tag: null, keepClear: CARRY.keepClear, words: null, frozen: null, announce: () => {}, changed: () => {}, ...options };
    const E = PF.emotion, frozen = Number.isFinite(o.frozen) ? o.frozen : null;
    const controller = new AbortController(), signal = controller.signal;
    addStyle();
    const layer = document.createElement('div');
    layer.className = 'pf-carry-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    const random = PF.rng(7);  // Seeded, so that every visit draws the same shadows.
    const carried = (o.friends || stage.friends).map((friend, index) => take(friend, index));
    let held = null, pointer = null, lastStep = null, bottom = 0, detached = false, measureAgain = 0, rule = 0, waves = [], layout = 0;
    measure();
    const resized = new ResizeObserver(() => {
      cancelAnimationFrame(measureAgain);
      measureAgain = requestAnimationFrame(() => { measure(); for (const c of carried) if (c.phase === 'rest') place(c); });
    });
    resized.observe(document.body);
    const unhook = stage.use({
      beforeFrame: step, busy: () => !detached && carried.some(moving), canDoze: () => detached || carried.every(c => c.phase === 'rest'),
      // No hi for a friend carried, falling or landing, or for the click that ends a carry; no stroke while carried.
      beforeHi: friend => {
        const c = !detached && carried.find(x => x.friend === friend);
        if (!c) return true;
        const just = performance.now() < c.carriedUntil;
        c.carriedUntil = 0;
        return c.phase === 'rest' && !c.held && !just;
      },
      beforeStroke: friend => {
        const c = !detached && carried.find(x => x.friend === friend);
        return !c || (c.phase === 'rest' && !c.held);
      },
    });

    const api = {
      friends: carried, CARRY,
      get held() { return held; },
      get: name => carried.find(c => c.name === name) || null,
      lift: (which, opts) => liftUp(find(which), opts),
      putDown: (which, opts) => setDown(find(which), opts),
      toggle: which => toggle(find(which)),
      // Reads again where the layout puts each friend, as a page does once it has moved them (it happens by itself
      // whenever the page's size changes).
      measure: () => { measure(); for (const c of carried) if (c.phase === 'rest') place(c); },
      liftAll, putAllDown, reset, detach,
      // Whether every friend is to be up; whether any is away from home.
      get allUp() { return carried.every(c => c.wanted === 'up'); },
      get anyAway() { return carried.some(c => !c.atHome || c.phase !== 'rest'); },
      // Each friend's phase, whether it is to be up, how far up it is, its swing and where it stands (page px).
      state: () => carried.map(c => ({ name: c.name, phase: c.phase, wanted: c.wanted, up: c.up, angle: c.swing.angle,
        place: { x: Math.round(c.place.x * 10) / 10, y: Math.round(c.place.y * 10) / 10 }, atHome: c.atHome })),
    };
    return api;

    function find(which) {
      const c = typeof which === 'string' ? api.get(which) : carried.includes(which) ? which : carried.find(x => x.friend === which);
      if (!c) throw new Error(`phy_friends/carry: no friend "${which && (which.name || which)}" on this stage`);
      return c;
    }

    // Takes a friend of the stage into the carry: its box gets the carry's classes and listeners, its shadow and
    // trail are drawn in the layer, and the stage lays its hang over it (friend.carry).
    function take(friend, index) {
      const spec = friend.spec, box = friend.box;
      box.classList.add('pf-carry');
      const c = {
        friend, box, spec, index, name: friend.name, label: friend.label,
        home: { left: 0, top: 0, width: 0, height: 0 },  // Where the page's layout puts its box (page px).
        place: { x: 0, y: 0 },    // Where its feet stand (page px), at home or wherever it was set down.
        atHome: true, origin: null, moved: false,
        wanted: 'down',           // Where it is to be: standing, or hanging.
        phase: 'rest',            // rest, aloft (in the hand), falling or landing.
        up: 0,                    // How far its legs have unfolded, from 0 (seated) to 1 (hanging).
        hand: { x: 0, y: 0, vx: 0, vy: 0 },  // Where its scruff is (page px), and how fast it goes.
        target: null, spot: null, spotLayout: 0, goingHome: false, floor: Infinity, dropOnArrival: false, fall: 0,
        swing: L.pendulum(spec, { limit: CARRY.swing }), kick: L.kicks(spec), landing: L.landing(spec),
        at: 0, landedAt: -Infinity, wild: 0, tame: 0, dizzy: false, quiet: false, held: false,
        reach: { left: 0, right: 0, top: 0 },  // Its outline's reach from the middle of its feet, in head units,
        fringe: { left: 0, right: 0, top: 0 },  // and its ears' with it.
        drawn: null, shadow: drawShadow(), trail: drawTrail(), shadowDrawn: '', carriedUntil: 0,
        // Its name tag, and the tag's box about the middle of its feet (px: left and right of it, top and bottom below it).
        tag: (o.tag && o.tag(friend)) || null, tagBox: null, tagDrawn: '',
      };
      if (c.tag) c.tag.classList.add('pf-carry-tag');
      friend.carry = t => poseOf(c, t);
      if (!friend.watch) friend.watch = c.watch = () => (held && held !== c ? held.friend : null);
      listen(c);
      return c;
    }

    // ---- Measures

    // Where the layout puts each friend's box, read with every carry's transform taken off at once; a friend at home
    // follows its home, as does one lifted from home and not yet carried, hand and all, and one set down elsewhere
    // stays on its rule within the page. The first time, the reach of each friend's outline is read too, from its
    // drawing as it sits.
    function measure() {
      if (detached) return;
      const first = !carried.some(c => c.home.width), sx = scrollX, sy = scrollY;
      const kept = carried.map(c => [c.box.style.transform, c.tag && c.tag.style.transform]);
      const was = carried.map(c => feetHome(c));
      for (const c of carried) {
        c.box.style.transform = 'none';
        if (c.tag) c.tag.style.transform = 'none';
      }
      for (const c of carried) {
        const r = c.box.getBoundingClientRect(), feet = { x: r.left + r.width / 2, y: r.bottom };
        c.home = { left: r.left + sx, top: r.top + sy, width: r.width, height: r.height };
        if (first) {
          c.reach = outlineOf(c, r);
          c.fringe = outlineOf(c, r, [...CARRY.outline, ...CARRY.fringe]);
        }
        const t = c.tag && c.tag.getBoundingClientRect();
        c.tagBox = t && t.width ? { left: feet.x - t.left, right: t.right - feet.x, top: t.top - feet.y, bottom: t.bottom - feet.y } : null;
      }
      carried.forEach((c, i) => {
        c.box.style.transform = kept[i][0];
        if (c.tag) c.tag.style.transform = kept[i][1];
      });
      rule = 0;
      const width = document.documentElement.clientWidth;
      carried.forEach((c, i) => {
        const home = feetHome(c), dx = home.x - was[i].x, dy = home.y - was[i].y;
        if (first || (c.atHome && c.phase === 'rest')) c.place = home;
        else if (c.phase === 'rest') {
          const [lo, hi] = sideways(c, width);
          c.place = { x: Math.max(lo, Math.min(hi, c.place.x)), y: ruleBelow(c.place.y, ruleOf()) };
        } else if (!c.moved && c.origin && Math.hypot(c.origin.x - was[i].x, c.origin.y - was[i].y) < 2 && (dx || dy)) {
          for (const at of [c.origin, c.place, c.hand, c.target, c.spot]) if (at) Object.assign(at, { x: at.x + dx, y: at.y + dy });
          if (c.floor < Infinity) c.floor += dy;
        }
      });
      // Kept on the page, a friend set down elsewhere may now stand too near another, or over a control that has
      // moved: each, in turn, takes the nearest place that keeps the cast's rules, which is where it stands if it may;
      // and one on its way to a spot, carried there, falling or landing, goes to the nearest such place instead.
      if (first) return;
      layout++;
      for (const c of carried) if (c.phase === 'rest' && !c.atHome) {
        c.place = spotFor(c, c.place);
        c.atHome = isHome(c);
      }
      for (const c of carried) if (c.spot && c.phase !== 'rest' && !c.held) reroute(c);
    }

    // Sends a friend on its way to a spot to the nearest place that keeps the cast's rules as the page now is, or to
    // its home as it now is, if that is where it was going: a landing one lands there, and the hand carries one there
    // and lets it go from no higher than ever, taking again one that was falling, so that it never falls past another.
    function reroute(c) {
      const spot = c.goingHome ? feetHome(c) : spotFor(c, c.spot);
      c.spotLayout = layout;
      if (spot.x === c.spot.x && spot.y === c.spot.y) return;
      if (c.phase === 'landing') {
        Object.assign(c, { spot, place: { ...spot } });
        c.atHome = isHome(c);
        return place(c);
      }
      if (c.phase === 'falling') Object.assign(c, { phase: 'aloft', fall: 0 });
      const s = scruffIn(c), feet = { x: c.hand.x - s.x + c.home.width / 2, y: c.hand.y - s.y + c.home.height };
      goTo(c, spot, feet, { home: c.goingHome });
    }

    // The reach of a friend's outline (CARRY.outline, or the parts given) from the middle of its feet, in head units.
    function outlineOf(c, box, parts = CARRY.outline) {
      const k = box.width / PF.STANDING_BOX, middle = box.left + box.width / 2, feet = box.bottom;
      let left = 0, right = 0, top = 0;
      for (const part of parts) {
        const node = c.friend.rig.parts[part];
        const r = node && node.getBoundingClientRect();
        if (!r || !r.width) continue;
        left = Math.max(left, middle - r.left);
        right = Math.max(right, r.right - middle);
        top = Math.max(top, feet - r.top);
      }
      if (!top) return { left: PF.STANDING_BOX * 0.35, right: PF.STANDING_BOX * 0.35, top: PF.STANDING_BOX * 0.8 };
      return { left: left / k, right: right / k, top: top / k };
    }

    // The page's rule spacing (px), read once a frame and whenever the layout is measured.
    function ruleOf() {
      return rule || (rule = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--L')) || 32);
    }
    // A friend's pixels to a head unit; where its feet stand at home (page px); its outline's reach in pixels.
    function scaleOf(c) {
      return c.home.width / PF.STANDING_BOX;
    }
    function feetHome(c) {
      return { x: c.home.left + c.home.width / 2, y: c.home.top + c.home.height };
    }
    function reachPx(c, reach = c.reach) {
      const k = scaleOf(c);
      return { left: reach.left * k, right: reach.right * k, top: reach.top * k };
    }
    // How far left and right the middle of a friend's feet may go and keep its outline and its tag on the page.
    function sideways(c, width = document.documentElement.clientWidth) {
      const r = reachPx(c), t = c.tagBox || { left: 0, right: 0 }, left = Math.max(r.left, t.left), right = Math.max(r.right, t.right);
      return [left + 2, Math.max(left + 2, width - right - 2)];
    }
    // What of a friend standing at `at` (page px) keeps others clear (clearSpot's others): its outline, keeping the
    // cast's strip `gap` (px) from another's outline and a little paper from a tag; its ears, a little paper from a
    // tag; and its tag, a little paper from anything.
    function boxesAt(c, at, gap) {
      const m = CARRY.margin, boxes = [{ x: at.x, y: at.y, ...reachPx(c), gap, near: m }, { x: at.x, y: at.y, ...reachPx(c, c.fringe), near: m }];
      const t = c.tagBox;
      if (t) boxes.push({ x: at.x, y: at.y + t.bottom, left: t.left, right: t.right, top: t.bottom - t.top, gap: m, near: m, fringe: m });
      return boxes;
    }

    // Where a friend's scruff is in its box (px) for how far up it is, and from there to its feet.
    function scruffIn(c, up = c.up) {
      return L.scruffInBox(c.spec, c.home.width, L.hangPose(c.spec, up));
    }

    // Where a friend may be set down near where its feet are let go of (page px): on the rule under them, slid aside
    // as far as the cast's strip of paper asks, and clear of the page's controls (keepClear), or on a rule further down
    // if that is nearer, or further up if there is no room below. A friend lifted where it stood and never carried
    // goes back where it stood, room allowing. Friends standing, landing or on their way down count; those held or
    // hanging do not, since they will find their own places.
    function spotFor(c, feet) {
      const rule = ruleOf(), [lo, hi] = sideways(c), back = !c.moved && c.origin, t = c.tagBox;
      const me = [reachPx(c), { ...reachPx(c, c.fringe), keep: 'fringe' }];
      if (t) me.push({ left: t.left, right: t.right, top: t.bottom - t.top, below: t.bottom, keep: 'near' });
      const others = [];
      for (const other of carried) {
        if (other === c) continue;
        const at = other.phase === 'rest' || other.phase === 'landing' ? other.place : other.spot && (other.phase === 'falling' || other.dropOnArrival) ? other.spot : null;
        if (!at) continue;
        const gap = PF.cast ? PF.cast.gap(c.name, other.name) : 0;
        others.push(...boxesAt(other, at, gap * scaleOf(c)));
      }
      // The page's controls count as others that keep a little clear, measured as they are drawn; those on a name tag
      // count with the tag.
      for (const node of o.keepClear ? document.querySelectorAll(o.keepClear) : []) {
        if (carried.some(x => x.tag && x.tag.contains(node))) continue;
        const r = node.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const m = CARRY.margin;
        others.push({ x: r.left + scrollX + r.width / 2, y: r.bottom + scrollY, left: r.width / 2, right: r.width / 2, top: r.height, gap: m, near: m, fringe: m });
      }
      // The page's words a tag keeps clear of, measured as they are set.
      const range = document.createRange();
      for (const node of t && o.words ? document.querySelectorAll(o.words) : []) {
        if (carried.some(x => x.tag && (x.tag.contains(node) || node.contains(x.tag)))) continue;
        range.selectNodeContents(node);
        const r = range.getBoundingClientRect(), descent = r.height * CARRY.descent;
        if (!r.width || !r.height) continue;
        others.push({ x: r.left + scrollX + r.width / 2, y: r.bottom - descent + scrollY, left: r.width / 2, right: r.width / 2, top: r.height - descent, near: CARRY.margin });
      }
      // The nearest place with room, on the first rule or one further down, where the friend has the least way to go,
      // its tag on the page too; with no room below, the nearest further up, its outline on the page; with none above
      // either, its home, if it is free; and else the first rule with room past the foot of the page, past everything
      // on it, where there is always room.
      const last = Math.max(bottom, document.documentElement.scrollHeight) - (t ? Math.max(0, t.bottom) : 0), x0 = back ? c.origin.x : feet.x;
      const y0 = back ? c.origin.y : Math.max(rule, ruleBelow(feet.y, rule)), first = Math.max(rule, ruleBelow(reachPx(c).top, rule));
      const nearest = (from, to, by) => {
        let best = null;
        for (let y = from; by > 0 ? y <= to : y >= to; y += by) {
          if (best && Math.abs(y - y0) >= best.way) break;
          const x = clearSpot(me, x0, y, others, lo, hi), way = x === null ? Infinity : Math.hypot(x - x0, y - y0);
          if (way < (best ? best.way : Infinity)) best = { x, y, way };
        }
        return best;
      };
      const best = nearest(y0, last, rule) || nearest(y0 - rule, first, -rule);
      if (best) return { x: best.x, y: best.y };
      const home = feetHome(c);
      if (clearSpot(me, home.x, home.y, others, home.x, home.x) !== null) return home;
      // Once every part of the friend, its ears too, is lower than everything on the page, nothing bars it.
      const lowest = others.reduce((y, other) => Math.max(y, other.y), last), tallest = Math.max(...me.map(part => part.top - (part.below || 0)));
      for (let y = ruleBelow(last + 1, rule); y - tallest <= lowest + rule; y += rule) {
        const x = clearSpot(me, x0, y, others, lo, hi);
        if (x !== null) return { x, y };
      }
      return { x: Math.max(lo, Math.min(hi, x0)), y: ruleBelow(lowest + tallest + 1, rule) };
    }

    // ---- Picking up and setting down

    // Lifts a friend to hang where it stands, or keeps one that hangs where it is. quiet leaves out its mark and what
    // the page says, as when every friend is lifted at once; cut puts it there at once, as reduced motion does.
    function liftUp(c, { at = stage.seconds, quiet = false, cut = false } = {}) {
      c.wanted = 'up';
      c.dropOnArrival = false;
      const resting = c.phase === 'rest' || c.phase === 'landing';
      pickUp(c, { at, quiet });
      if (resting) {
        const s = scruffIn(c, 1), k = scaleOf(c);
        c.target = { x: c.place.x - c.home.width / 2 + s.x, y: c.place.y - c.home.height + s.y - CARRY.clear * k };
      } else c.target = { x: c.hand.x, y: c.hand.y };
      if (cut || stage.reduced) {
        Object.assign(c.hand, { ...c.target, vx: 0, vy: 0 });
        c.up = 1;
        c.floor = Infinity;
      }
      if (frozen !== null) {
        const seeded = PF.rng(PF.hash(`swing ${c.name}`))() * 2 - 1;
        Object.assign(c.swing, { angle: (frozen * seeded * Math.PI) / 180, speed: 0 });
      } else if (resting && !stage.reduced) {
        c.swing.push((c.index % 2 ? 1 : -1) * CARRY.push * (0.6 + 0.4 * PF.rng(PF.hash(`push ${c.name}`))()));
      }
      o.changed(c);
    }

    // Takes a friend into the hand at its scruff, from wherever it is: it gets flustered, and stays so while it hangs.
    function pickUp(c, { at = stage.seconds, quiet = false } = {}) {
      if (c.phase === 'aloft') return;
      if (c.phase === 'falling') {
        c.phase = 'aloft';
        return;
      }
      const from = c.phase === 'rest' ? 0 : Math.min(1, Math.max(0, c.landing(stage.seconds - c.landedAt).rise ?? 0));
      const seat = scruffIn(c, 0), stood = scruffIn(c, 1), left = c.place.x - c.home.width / 2, top = c.place.y - c.home.height;
      Object.assign(c.hand, { x: left + seat.x, y: top + seat.y - (seat.y - stood.y) * from, vx: 0, vy: 0 });
      Object.assign(c.swing, { angle: 0, speed: 0 });
      Object.assign(c, { phase: 'aloft', up: from, at, wild: 0, tame: 0, dizzy: false, quiet, floor: c.place.y,
        origin: { ...c.place }, moved: false, spot: null, atHome: false });
      c.box.classList.add('pf-carry-aloft');
      c.friend.feel('flustered', { at, mark: !quiet });
      if (!quiet) o.announce(`${c.label} is picked up by the scruff.`);
    }

    // Sets a friend down where it hangs: on the rule under its feet, slid aside if it must be (spotFor), the hand
    // carrying it there and letting go.
    function setDown(c, { quiet = c.quiet } = {}) {
      c.wanted = 'down';
      c.quiet = quiet;
      if (c.phase !== 'aloft') return o.changed(c);
      const s = scruffIn(c), feet = { x: c.hand.x - s.x + c.home.width / 2, y: c.hand.y - s.y + c.home.height };
      goTo(c, spotFor(c, feet), feet);
      o.changed(c);
    }

    // Sends the hand to hold a friend over `spot` (page px, its feet), its feet where they are now (`feet`) or, from
    // higher up, lowered to hang no higher over the spot than a friend lifted where it stands, and lets go there, so
    // that every fall is a short one.
    function goTo(c, spot, feet, { home = false } = {}) {
      const s = scruffIn(c), lowest = spot.y - 1, highest = spot.y - CARRY.clear * scaleOf(c);
      Object.assign(c, { spot, spotLayout: layout, goingHome: home });
      c.target = { x: spot.x - c.home.width / 2 + s.x, y: Math.min(lowest, Math.max(highest, feet.y)) - c.home.height + s.y };
      c.dropOnArrival = true;
      if (stage.reduced) return settle(c, { landed: false });
      if (Math.hypot(c.target.x - c.hand.x, c.target.y - c.hand.y) < CARRY.near && !c.held) letGo(c);
    }

    // Lets go of a friend: it falls from where it is, its swing straightening, and lands on its spot.
    function letGo(c) {
      if (stage.reduced) return settle(c, { landed: false });
      Object.assign(c, { phase: 'falling', fall: 0, target: null, dropOnArrival: false });
    }

    // The friend's feet touch its spot: it lands and sits down.
    function land(c, t) {
      Object.assign(c, { phase: 'landing', landedAt: t, up: 1, place: { ...c.spot }, dizzy: false });
      c.atHome = isHome(c);
      Object.assign(c.swing, { angle: 0, speed: 0 });
      c.friend.calm(t);
    }

    // The friend sits where it was set down, at rest, and thinks about what happened. If the page's layout has changed
    // since its spot was found, it sits at its home as it now is, if that is where it was going, or else at the nearest
    // place that keeps the cast's rules.
    function settle(c, { landed = true } = {}) {
      if (c.spot && c.spotLayout !== layout) c.spot = c.goingHome ? feetHome(c) : spotFor(c, c.spot);
      if (c.spot) c.place = { ...c.spot };
      Object.assign(c, { phase: 'rest', up: 0, target: null, spot: null, goingHome: false, dropOnArrival: false, floor: Infinity, origin: null });
      c.atHome = isHome(c);
      Object.assign(c.swing, { angle: 0, speed: 0 });
      c.box.classList.remove('pf-carry-aloft');
      c.friend.calm(stage.seconds);
      c.friend.feel('thoughtful', { held: false, mark: !c.quiet });
      if (!landed) c.landedAt = -Infinity;
      place(c);
      if (!c.quiet) o.announce(stage.reduced ? `${c.label} is put down.` : `${c.label} lands and sits down.`);
      o.changed(c);
    }

    function isHome(c) {
      const home = feetHome(c);
      return Math.hypot(c.place.x - home.x, c.place.y - home.y) < 2;
    }

    function toggle(c) {
      if (c.wanted === 'up') setDown(c);
      else liftUp(c);
    }

    // Every friend is to be up, or down, at once, so that a page's button can say so; they get there one after another,
    // and a wave started before this one, if it is still under way, stops where it is.
    function wave(each, gap) {
      const ms = stage.reduced ? 0 : 1000 * gap;
      for (const timer of waves) clearTimeout(timer);
      waves = carried.map((c, i) => setTimeout(() => { if (!detached) each(c); }, i * ms));
    }
    function liftAll() {
      for (const c of carried) c.wanted = 'up';
      wave(c => liftUp(c, { quiet: true }), 0.05);
      o.announce('Everyone is picked up by the scruff.');
    }
    function putAllDown() {
      for (const c of carried) c.wanted = 'down';
      wave(c => setDown(c, { quiet: true }), 0.06);
      o.announce('Everyone is put down.');
    }

    // Carries every friend away from home back there and sets it down where the page put it.
    function reset() {
      for (const c of carried) c.wanted = 'down';
      wave(c => {
        if (c.atHome && c.phase === 'rest') return o.changed(c);
        if (c.held) return;
        c.quiet = true;
        if (c.phase !== 'aloft') pickUp(c, { quiet: true });
        c.moved = true;
        const home = feetHome(c), s = scruffIn(c, 1);
        goTo(c, home, { x: home.x, y: Math.min(home.y - CARRY.clear * scaleOf(c), c.hand.y - s.y + c.home.height) }, { home: true });
        o.changed(c);
      }, 0.04);
      o.announce('Everyone goes back to their place.');
    }

    // ---- The frame

    // Moves every friend on to stage time t, before the stage poses it: the hand, the swing, a fall, a landing, the
    // feelings that follow from them, and where its box, shadow and trail are drawn.
    function step(t) {
      if (detached) return;
      const dt = lastStep === null ? 0 : Math.min(0.05, Math.max(0, t - lastStep));
      lastStep = t;
      rule = 0;
      if (held && pointer) scrollNearEdge(dt);
      const reduced = stage.reduced;
      for (const c of carried) {
        // Reduced motion, turned on while a friend swings, falls or lands, holds it straight or sets it down at once.
        if (reduced && (c.phase === 'falling' || c.phase === 'landing')) settle(c, { landed: c.phase === 'landing' });
        if (reduced && c.phase === 'aloft') Object.assign(c.swing, { angle: 0, speed: 0 });
        if (c.phase === 'aloft') stepAloft(c, t, dt);
        else if (c.phase === 'falling') stepFalling(c, t, dt);
        else if (c.phase === 'landing' && t - c.landedAt >= c.landing.duration) settle(c);
        if (c.phase !== 'rest') place(c);
        drawShadowOf(c);
        drawTrailOf(c);
      }
    }

    // The pose laid over a friend: its hang while aloft or falling, its landing until it has sat down, else nothing.
    function poseOf(c, t) {
      if (detached || c.phase === 'rest') return null;
      if (c.phase === 'landing') return c.landing(t - c.landedAt);
      return L.hang(c.spec, { up: c.up, angle: c.swing.angle, speed: c.swing.speed, t: t - c.at, kick: frozen === null ? c.kick : null, still: stage.reduced });
    }

    // Whether a friend needs every frame drawn: while it is carried, falls or lands, or its hand has yet to settle. One
    // that keeps still (reduced motion, or frozen) needs frames only while its hand moves, or the page scrolls under
    // it at the window's edge; the pointer moving it brings frames of itself.
    function moving(c) {
      if (c.phase === 'rest') return false;
      if (c.phase !== 'aloft') return true;
      if (stage.reduced || frozen !== null) return (c.held && atEdge()) || (!!c.target && Math.hypot(c.target.x - c.hand.x, c.target.y - c.hand.y) > 0.5);
      return true;
    }
    // Whether the pointer carrying a friend is near the window's top or bottom edge, with the page left to scroll that way.
    function atEdge() {
      if (!pointer) return false;
      if (pointer.y < CARRY.edge.band) return scrollY > 0;
      return pointer.y > innerHeight - CARRY.edge.band && scrollY + innerHeight < document.documentElement.scrollHeight - 1;
    }

    function stepAloft(c, t, dt) {
      const k = scaleOf(c), still = stage.reduced || frozen !== null;
      if (c.held && pointer) c.target = handFor(c, { x: pointer.x + scrollX, y: pointer.y + scrollY });
      if (c.target) {
        const vx0 = c.hand.vx, vy0 = c.hand.vy;
        if (stage.reduced && !c.held) Object.assign(c.hand, { ...c.target, vx: 0, vy: 0 });
        else follow(c.hand, c.target, c.held ? CARRY.hand.follow : CARRY.hand.carry, dt);
        if (dt > 0 && !still) c.swing.step(dt, (c.hand.vx - vx0) / dt / k, (c.hand.vy - vy0) / dt / k);
      }
      c.up = stage.reduced ? 1 : c.up + (1 - c.up) * (1 - Math.exp(-CARRY.unfold * dt));
      if (c.up > 0.999) c.up = 1;
      // It rises off its ground without dipping through it; once its legs have unfolded, it goes wherever the hand does.
      if (c.up >= 0.98) c.floor = Infinity;
      feelTheSwing(c, t, dt);
      if (c.dropOnArrival && !c.held && Math.hypot(c.target.x - c.hand.x, c.target.y - c.hand.y) < CARRY.near &&
        Math.hypot(c.hand.vx, c.hand.vy) < CARRY.slow) letGo(c);
    }

    // Where the hand holds a friend for page point p: its scruff there, with the friend's outline kept on the page,
    // its box no higher than the page's top and its feet no lower than its foot (as long as the page was when the
    // pointer took it, so that a friend carried low never stretches the page further).
    function handFor(c, p) {
      const s = scruffIn(c), [lo, hi] = sideways(c), w = c.home.width, h = c.home.height;
      const foot = held === c ? bottom : document.documentElement.scrollHeight;
      const x = Math.max(lo, Math.min(hi, p.x - s.x + w / 2)) - w / 2 + s.x;
      const y = Math.max(s.y, Math.min(foot - h + s.y, p.y));
      return { x, y };
    }

    // A falling friend drops under gravity (the lift's), its swing straightening, until its feet are on its spot.
    function stepFalling(c, t, dt) {
      c.fall += L.LIFT.g * scaleOf(c) * dt;
      c.hand.y += c.fall * dt;
      c.swing.angle *= Math.exp(-CARRY.straighten * dt);
      c.swing.speed = 0;
      const s = scruffIn(c), feet = c.hand.y - s.y + c.home.height;
      if (feet >= c.spot.y) {
        c.hand.y = c.spot.y - c.home.height + s.y;
        land(c, t);
      }
    }

    // A critically damped step of the hand toward the goal, at rate w (radians a second), over dt seconds.
    function follow(hand, goal, w, dt) {
      if (!(dt > 0)) return;
      const e = Math.exp(-w * dt);
      for (const [x, v] of [['x', 'vx'], ['y', 'vy']]) {
        const offset = hand[x] - goal[x], c = hand[v] + w * offset;
        hand[x] = goal[x] + (offset + c * dt) * e;
        hand[v] = (c - w * (offset + c * dt)) * e;
      }
    }

    // Dizzy after a hard swing, and flustered again once the swing has calmed.
    function feelTheSwing(c, t, dt) {
      if (!c.friend.fits) return;
      const energy = c.swing.energy;
      c.wild = energy > CARRY.dizzy.energy ? c.wild + dt : c.wild;
      c.tame = energy < CARRY.dizzy.calm ? c.tame + dt : 0;
      if (!c.dizzy && c.wild >= CARRY.dizzy.after && !stage.reduced) {
        c.dizzy = true;
        c.friend.feel('dizzy', { at: t, mark: !c.quiet });
        if (E) o.announce(E.describe('dizzy', c.label));
      } else if (c.dizzy && c.tame >= CARRY.dizzy.settle) {
        Object.assign(c, { dizzy: false, wild: 0 });
        c.friend.feel('flustered', { at: t, react: false, mark: false });
      }
    }

    // Draws a friend's box where it is: standing where it was set down, or where the hand holds it, turned by its
    // swing about its scruff. Only a friend in the air is on a layer of its own (lift.transform); one standing, and
    // its tag, are moved by a flat translate, so that a page of friends set down elsewhere holds no layers.
    function place(c) {
      const home = feetHome(c);
      placeTag(c, home);
      c.box.classList.toggle('pf-carry-away', c.phase !== 'rest' || !c.atHome);
      c.box.classList.toggle('pf-carry-set', (c.phase === 'rest' || c.phase === 'landing') && !c.atHome);
      if (c.phase === 'rest' || c.phase === 'landing') {
        c.box.style.transformOrigin = '';
        c.box.style.transform = c.atHome && c.phase === 'rest' ? '' : shift(c.place.x - home.x, c.place.y - home.y);
        c.drawn = null;
        return;
      }
      const s = scruffIn(c), left = c.hand.x - s.x, top = Math.min(c.hand.y - s.y, c.floor - c.home.height);
      c.box.style.transformOrigin = `${s.x}px ${s.y}px`;
      c.box.style.transform = L.transform({ dx: left - c.home.left, dy: top - c.home.top, angle: c.swing.angle });
      const scruff = { x: left + s.x, y: top + s.y };
      c.drawn = { scruff, feet: feetOf(scruff, { x: c.home.width / 2 - s.x, y: c.home.height - s.y }, c.swing.angle) };
    }

    // A friend's name tag stands under its feet where it stands, and stays where it stood while it hangs there; it is
    // away (out of sight) while the friend is carried elsewhere, and comes back under it where it lands.
    function placeTag(c, home) {
      if (!c.tag) return;
      const aloft = c.phase === 'aloft' || c.phase === 'falling';
      const leaving = c.spot && Math.hypot(c.spot.x - c.place.x, c.spot.y - c.place.y) > 1;
      const away = aloft && (c.moved || !!leaving), dx = c.place.x - home.x, dy = c.place.y - home.y;
      const transform = away ? c.tag.style.transform : Math.hypot(dx, dy) < 0.5 ? '' : shift(dx, dy);
      const drawn = `${away} ${transform}`;
      if (drawn === c.tagDrawn) return;
      c.tagDrawn = drawn;
      c.tag.style.transform = transform;
      c.tag.classList.toggle('pf-carry-tag-away', away);
    }

    function shift(dx, dy) {
      return `translate(${Math.round(dx * 100) / 100}px, ${Math.round(dy * 100) / 100}px)`;
    }

    // ---- Input

    // A press on a friend that moves or lasts picks it up by the scruff; a short one (with click) lifts it where it
    // stands or sets it down. Enter and Space do the same as a click, and the arrow keys carry a friend that hangs.
    function listen(c) {
      let press = null;
      const on = (type, fn) => c.box.addEventListener(type, fn, { signal });
      on('pointerdown', event => {
        if (event.button !== 0 || held || detached) return;
        try {
          c.box.setPointerCapture(event.pointerId);  // The drag goes on wherever the pointer goes.
        } catch {
          // A pointer that has already gone up (or a synthetic one) cannot be captured; its own events still arrive.
        }
        clearTimeout(press && press.timer);
        press = { id: event.pointerId, x: event.clientX, y: event.clientY, at: event.timeStamp, dragging: false, touch: event.pointerType === 'touch', timer: 0 };
        // A finger held still picks the friend up by itself.
        if (press.touch) press.timer = setTimeout(() => { if (press && !press.dragging && !held && !detached) drag(press.x, press.y); }, CARRY.press.touch * 1000);
      });
      const drag = (x, y) => {
        press.dragging = true;
        grab(c);
        pointer = { x, y };
      };
      on('pointermove', event => {
        if (!press || event.pointerId !== press.id) return;
        const moved = Math.hypot(event.clientX - press.x, event.clientY - press.y);
        if (!press.dragging && press.touch && moved > CARRY.press.steady) {
          clearTimeout(press.timer);  // A finger that moves first scrolls the page, which takes the pointer.
          press = null;
          return;
        }
        if (!press.dragging && !press.touch && (moved >= CARRY.press.distance || event.timeStamp - press.at >= CARRY.press.seconds * 1000)) drag(event.clientX, event.clientY);
        if (press.dragging) pointer = { x: event.clientX, y: event.clientY };
      });
      // Once a finger has taken the friend, the page does not scroll under it.
      c.box.addEventListener('touchmove', event => { if (press && press.dragging && event.cancelable) event.preventDefault(); }, { signal, passive: false });
      const end = event => {
        if (!press || event.pointerId !== press.id) return;
        const dragging = press.dragging;
        clearTimeout(press.timer);
        press = null;
        if (dragging) {
          c.carriedUntil = performance.now() + 500;  // The click this release may bring is not a hi.
          release(c);
        } else if (event.type === 'pointerup' && (o.click || c.wanted === 'up')) {
          if (c.wanted === 'up') c.carriedUntil = performance.now() + 500;  // The click that sets it down is not a hi.
          toggle(c);
        }
      };
      on('pointerup', end);
      on('pointercancel', end);
      on('lostpointercapture', end);
      on('contextmenu', event => { if (press || c.phase === 'aloft') event.preventDefault(); });
      // A friend inside a selection of the page's text is still carried: the browser's own drag of the selected text
      // would cancel the pointer and drop it.
      on('dragstart', event => event.preventDefault());
      on('keydown', event => {
        if (detached) return;
        if ((event.key === 'Enter' || event.key === ' ') && (o.click || c.wanted === 'up')) {
          event.preventDefault();
          if (!event.repeat) toggle(c);
          return;
        }
        const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
        if (!by || c.phase !== 'aloft' || !c.target || c.held || c.dropOnArrival) return;
        event.preventDefault();
        const rule = ruleOf();
        c.target = handFor(c, { x: c.target.x + by[0] * rule, y: c.target.y + by[1] * rule });
        c.moved = true;
      });
    }

    // The pointer takes the friend by the scruff.
    function grab(c) {
      held = c;
      c.held = true;
      bottom = document.documentElement.scrollHeight;
      c.box.classList.add('pf-carry-held');
      pickUp(c);
      Object.assign(c, { dropOnArrival: false, spot: null, moved: true });
    }

    // The pointer lets go: a friend meant to hang stays where it was let go of, and any other is set down there.
    function release(c) {
      held = null;
      pointer = null;
      c.held = false;
      c.box.classList.remove('pf-carry-held');
      if (c.wanted === 'up') c.target = { x: c.hand.x, y: c.hand.y };
      else setDown(c, { quiet: false });
    }

    // While the pointer carries a friend near the window's top or bottom edge, the page scrolls that way.
    function scrollNearEdge(dt) {
      const band = CARRY.edge.band, y = pointer.y, h = innerHeight;
      const by = y < band ? -(1 - y / band) : y > h - band ? (y - (h - band)) / band : 0;
      if (by && dt > 0) scrollBy(0, Math.round(by * CARRY.edge.speed * dt));
    }

    // ---- Shadows and trails

    // A shadow under the friend: an oval of pencil strokes, each a little uneven, rising to the right as the friends'
    // own pencil does.
    function drawShadow() {
      const S = CARRY.shadow, w = 100, h = S.height, strokes = [];
      for (let i = 0; i < S.strokes; i++) {
        const x = 4 + (i + random() * 0.6) * (w - 8) / S.strokes, reach = Math.sqrt(Math.max(0, 1 - ((x - w / 2) / (w / 2)) ** 2));
        const half = (h / 2 - 1) * reach * (0.8 + random() * 0.3), lean = 2.5 + random();
        strokes.push(`M${(x - lean).toFixed(1)} ${(h / 2 + half).toFixed(1)}L${(x + lean).toFixed(1)} ${(h / 2 - half).toFixed(1)}`);
      }
      layer.insertAdjacentHTML('beforeend',
        `<svg class="pf-carry-shadow" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">` +
        `<path d="${strokes.join('')}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`);
      return layer.lastElementChild;
    }

    // The shadow lies on the rule under the friend's feet: smaller and fainter the higher the friend is held, and
    // under a friend that stands away from home, where the page draws it no ground of its own.
    function drawShadowOf(c) {
      const S = CARRY.shadow, rule = ruleOf();
      let feet = c.place, strength = c.atHome ? 0 : S.rest, scale = 1;
      if (c.drawn) {
        // It lies where the friend will land: on its spot as it falls, where it stood while it hangs where it was
        // lifted, else on the rule under its feet. Over its own ground at home, it fades in as the feet leave the
        // page's ground line; anywhere else, it is there from the start, as it will be once the friend stands there.
        const home = feetHome(c), back = !c.moved && c.origin && c.origin.y >= c.drawn.feet.y;
        const ground = c.phase === 'falling' && c.spot ? c.spot.y : back ? c.origin.y : ruleBelow(c.drawn.feet.y, rule);
        const height = Math.max(0, ground - c.drawn.feet.y), overHome = Math.abs(ground - home.y) < 2 && Math.abs(c.drawn.feet.x - home.x) < c.home.width / 2;
        scale = Math.max(S.least, 1 / (1 + height / (S.half * rule)));
        strength = Math.max(Math.min(1, height / S.fade), overHome ? 0 : S.rest) * scale;
        feet = { x: c.drawn.feet.x, y: ground };
        // A shadow is drawn on paper: where the rule under the friend runs through another friend or its name, none.
        if (onAnother(c, feet.x, ground, (c.home.width * S.width * scale) / 2)) strength = 0;
      }
      if (strength < 0.01) {
        if (c.shadowDrawn !== 'none') c.shadow.style.opacity = '0';
        c.shadowDrawn = 'none';
        return;
      }
      const w = c.home.width * S.width;
      const drawn = `${w.toFixed(1)} ${strength.toFixed(3)} ${(feet.x - w / 2).toFixed(1)} ${(feet.y - S.height / 2).toFixed(1)} ${scale.toFixed(3)}`;
      if (drawn === c.shadowDrawn) return;
      c.shadowDrawn = drawn;
      Object.assign(c.shadow.style, {
        width: `${w.toFixed(1)}px`, height: `${S.height}px`, opacity: `calc(var(--pf-shadow-opacity, .5) * ${strength.toFixed(3)})`,
        transform: `translate(${(feet.x - w / 2).toFixed(1)}px, ${(feet.y - S.height / 2).toFixed(1)}px) scale(${scale.toFixed(3)})`,
      });
    }

    // Whether a shadow `half` px either side of x on page rule y would lie on another friend standing there (its
    // outline with its ears) or on its name tag, rather than on paper.
    function onAnother(c, x, y, half) {
      for (const other of carried) {
        if (other === c || (other.phase !== 'rest' && other.phase !== 'landing')) continue;
        const at = other.place, r = reachPx(other, other.fringe), t = other.tagBox;
        if (x + half > at.x - r.left && x - half < at.x + r.right && y > at.y - r.top && y < at.y - 1) return true;
        if (t && x + half > at.x - t.left && x - half < at.x + t.right && y > at.y + t.top && y < at.y + t.bottom) return true;
      }
      return false;
    }

    function drawTrail() {
      layer.insertAdjacentHTML('beforeend',
        '<svg class="pf-carry-trail" width="1" height="1"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>');
      return layer.lastElementChild;
    }

    // Arcs about the scruff behind the feet of a friend that swings fast, longer and darker the faster it goes.
    function drawTrailOf(c) {
      const T = CARRY.trail, speed = c.swing.speed, path = c.trail.firstElementChild;
      const strength = c.drawn && c.phase === 'aloft' && !stage.reduced ? Math.min(1, Math.max(0, (Math.abs(speed) - T.from) / (T.full - T.from))) : 0;
      if (strength <= 0) {
        if (path.getAttribute('d')) path.setAttribute('d', '');
        return;
      }
      const { scruff, feet } = c.drawn, r = Math.hypot(feet.x - scruff.x, feet.y - scruff.y), angle = c.swing.angle;
      const behind = -Math.sign(speed), long = T.reach * strength, d = [];
      for (let i = 0; i < T.count; i++) {
        const radius = r * T.radii[i], from = angle + behind * T.behind, to = angle + behind * (T.behind + long * (1 - 0.25 * i));
        const at = a => `${(scruff.x + radius * Math.sin(a)).toFixed(1)} ${(scruff.y + radius * Math.cos(a)).toFixed(1)}`;
        d.push(`M${at(from)}A${radius.toFixed(1)} ${radius.toFixed(1)} 0 0 ${behind > 0 ? 0 : 1} ${at(to)}`);
      }
      path.setAttribute('d', d.join(''));
      path.setAttribute('opacity', strength.toFixed(2));
    }

    // Lets every friend go home at once and takes the carry off the stage: its hooks, its timers, the watch it gave a
    // friend, and the fluster of one it held.
    function detach() {
      if (detached) return;
      detached = true;
      controller.abort();
      resized.disconnect();
      cancelAnimationFrame(measureAgain);
      for (const timer of waves) clearTimeout(timer);
      unhook();
      layer.remove();
      for (const c of carried) {
        if (c.phase !== 'rest') c.friend.calm(stage.seconds);
        if (c.watch && c.friend.watch === c.watch) c.friend.watch = null;
        c.friend.carry = null;
        c.box.classList.remove('pf-carry', 'pf-carry-aloft', 'pf-carry-held', 'pf-carry-away', 'pf-carry-set');
        c.box.style.transform = '';
        c.box.style.transformOrigin = '';
        if (c.tag) {
          c.tag.classList.remove('pf-carry-tag', 'pf-carry-tag-away');
          c.tag.style.transform = '';
        }
      }
    }
  }

  const STYLE = `
.pf-carry { position: relative; z-index: 2; cursor: grab; touch-action: manipulation; user-select: none; -webkit-user-select: none;
  -webkit-touch-callout: none; }
.pf-carry svg { overflow: visible; }
.pf-carry.pf-carry-aloft, .pf-carry.pf-carry-away { z-index: 6; }
.pf-carry.pf-carry-set .pf-cutout { display: inline; }
.pf-carry.pf-carry-held { z-index: 8; cursor: grabbing; }
.pf-carry-layer { position: absolute; left: 0; top: 0; width: 0; height: 0; z-index: 1; pointer-events: none; }
.pf-carry-shadow { position: absolute; left: 0; top: 0; color: var(--pf-shadow-ink, currentColor); opacity: 0; transform-origin: 50% 50%; }
.pf-carry-trail { position: absolute; left: 0; top: 0; overflow: visible; color: var(--ink-2, currentColor); }
.pf-carry-tag { transition: opacity .25s ease-out; }
.pf-carry-tag.pf-carry-tag-away { opacity: 0; visibility: hidden; transition: opacity .12s ease-in, visibility 0s .12s; }
@media (prefers-reduced-motion: reduce) { .pf-carry-tag, .pf-carry-tag.pf-carry-tag-away { transition: none; } }
@media (forced-colors: active) { .pf-carry-shadow, .pf-carry-trail { display: none; } }
@media print { .pf-carry-layer { display: none; } }
`;
  function addStyle() {
    if (document.getElementById('pf-carry-style')) return;
    const style = document.createElement('style');
    style.id = 'pf-carry-style';
    style.textContent = STYLE;
    document.head.appendChild(style);
  }

  const api = { CARRY, attach, ruleBelow, clearSpot, feetOf };
  if (PF) PF.carry = api;
  return api;
});
