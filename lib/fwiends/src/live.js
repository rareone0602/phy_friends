/*!
 * phy_friends/live: friends alive on an ordinary page.
 *
 * One clock for a page's friends. Each follows the pointer, reacts to a hi or a stroke and
 * dozes after a quiet spell. With attention.js the gaze leads a turn of the head. The stage
 * keeps the page's layout and its hooks for travel, watching, carrying and keeping still.
 * See "Alive on a page" in the library reference for the hooks and input schedule.
 *
 * Loads as a classic script after lib/fwiends/src/phyfriends.js, lib/fwiends/src/anim.js and lib/fwiends/src/emotion.js (PhyFriends.live).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const PF = require('./phyfriends.js');
    require('./anim.js');
    require('./emotion.js');
    module.exports = factory(PF);
  } else factory(root.PhyFriends);
})(typeof self !== 'undefined' ? self : this, function (PF) {
  'use strict';

  const A = PF && PF.anim, E = PF && PF.emotion;
  if (!A || !E) throw new Error('phy_friends/live: load lib/fwiends/src/phyfriends.js, lib/fwiends/src/anim.js and lib/fwiends/src/emotion.js first');

  // ------------------------------------------------------------ Settings

  const PHASE_STEP = 1.7;                // Offsets each friend's idle (its own already: A.idleOf) a little further in time.
  const POINTER_TIMEOUT_MS = 8000;       // A pointer that stays still this long is treated as gone.
  const GAZE_RATE = 7;                   // How fast the gaze eases toward its target, per second.
  const PERK_RATE = 10;                  // How fast a friend perks up or relaxes, per second.
  const SOFT_GAZE_RADIUS = 0.6;          // Within this fraction of a friend's width, the gaze softens.
  const HEAD_TURN = 0.5;                 // The head turns half as far as the eyes look.
  const PERK = { earDegrees: 6, widen: 0.06 };
  // A friend on its way somewhere looks and turns where it is going, about as far as in a scene (lib/fwiends/film/scene.js).
  const TRAVEL = { look: 0.5, turn: 0.35 };
  const BOIL = PF.pencil.settings.boil;  // Pencil texture redraws per second, as in a film.
  const MAX_EASING_SECONDS = 0.1;        // After a long frame, the gaze and the perk ease by at most this much time.
  // A friend's idle motion grows in over this many seconds from its first frame, which shows it at rest, as it was
  // mounted: so a drawing that a page wrote for it at rest (index.html, by tools/gallery.py) gives way to it unmoved.
  const IDLE_GROWS_IN_SECONDS = 0.8;
  // A longer gap between frames is a stall (a debugger, a laptop asleep with the page in view): the stage
  // stands still through it, as it does while out of sight, rather than catching up all at once.
  const MAX_FRAME_SECONDS = 0.25;
  // Each friend is drawn at its own pace, and only while it is in view (or on its way into view). A friend
  // on its way, reacting, or turning its eyes to something is drawn on every frame. One that only breathes
  // and glances about is drawn on fours, as hand-drawn animation often is: at most every 1/15 s (a little
  // under, so that a 60 Hz screen draws every fourth frame), which quarters a phone's work, while the pencil,
  // which boils at 8 a second, sets the pace anyway. While every friend that shows feelings is asleep, a
  // friend is drawn only as often as the pencil texture is redrawn (the boil). While the friends keep still,
  // a friend whose face is changing is drawn as often as that, and one whose face is at rest is not drawn at
  // all: the stage only looks in every HEARTBEAT_SECONDS for anything that time alone starts (a doze, a
  // curiosity). With no friend in view, or the page hidden, nothing is drawn, so that a page left open does
  // little work.
  const CALM_FRAME_SECONDS = 0.85 / 15;
  const HEARTBEAT_SECONDS = 0.25;
  const SETTLED = 0.005;                 // A gaze or a perk this close to where it is going has settled.
  // A gaze or a perk further than this from where it is going is drawn on every frame; closer, a step on fours
  // moves the eyes by well under a pixel.
  const LIVELY = 0.02;
  const HI_FADE = 0.08;                  // The greeting starts and ends at rest, so it comes and goes quickly.
  const HELD_HI_SECONDS = 0.3;           // How far into its greeting the `hold` option holds a friend.
  const FEEL_FADE = 0.15;                // How long a feeling takes to come on or wear off, in seconds.
  // The third hi to a friend within `within` seconds of the first of the run makes it shy for `seconds`,
  // during which it ignores another hi. A friend that shows no feelings plays its routine instead, if its
  // spec has one, and ignores a hi until the routine ends.
  const SHY = { his: 3, within: 6, seconds: 2.5 };
  // A stroke: `reversals` turns along x within `within` seconds, each after at least `distance` px one
  // way; the friend stays content until `linger` seconds after the stroking stops. From the keyboard,
  // the left and right arrow keys pressed in turn stroke it, each press a `distance` one way, and the
  // turns may fall within `keyWithin` seconds, since keys are slower than a hand. A finger held on a
  // friend for `press` seconds, moving less than `steady` px, strokes it for as long as it stays.
  // The click that follows a long press within `click` seconds of the finger lifting is not a hi.
  const STROKE = { reversals: 2, distance: 12, within: 0.8, keyWithin: 1.5, linger: 1, press: 0.5, steady: 10, click: 0.6 };
  // Hovered or focused for `after` seconds without a hi, a friend grows curious; the feeling comes on
  // over `fade` seconds, since it has no reaction of its own.
  const CURIOUS = { after: 1.5, fade: 0.4 };
  // With no input for `after` seconds, the friends grow sleepy one at a time over `spread` seconds, in an
  // order seeded by `seed`, and each falls asleep `asleep` seconds (give or take `jitter`) later. Woken
  // by the pointer, the nearest starts first, `wake` seconds sooner for every 100 px nearer, and those about as near
  // as each other a little apart, over up to a quarter of `stagger` seconds; woken by a key, which has no place, they
  // start one after another over `stagger` seconds, in an order seeded by `seed` (wakeSchedule).
  const DOZE = { after: 30, spread: 8, asleep: 6, jitter: 0.4, seed: 11, wake: 0.05, stagger: 0.4 };
  // A mark (lib/fwiends/src/cast.js MARKS), written or drawn in the hand, in head units within the friend's box, from its eyes: `size`
  // tall, its bottom at (x, y), just outside the right ear and just above the box, clear of the labels of
  // a row above. A mark that repeats (the z of sleep) starts lower, beside the head, and drifts up without
  // rising above the box. Both stand far enough out to clear every right ear but Howdi's, the widest,
  // which they graze, and near enough to read as their own friend's rather than a neighbor's.
  const MARK = { size: 44, x: 145, y: -108, drifting: { x: 145, y: -50 } };
  // A mark is bold, the pencil pressed harder (STYLE.md §3), so that it reads at a glance at the
  // gallery's size; lib/fwiends/film/scene.js draws its marks alike.
  const STYLE = [
    '.pf-live { container-type: inline-size; }',
    '.pf-live-mark { position: absolute; left: 0; top: 0; margin: 0; pointer-events: none; white-space: pre; line-height: 1;',
    '  font-family: var(--face, \'Shantell Sans\', sans-serif); font-weight: 600; color: var(--ink-2, #6d6a63); transform-origin: 50% 100%; }',
  ].join('\n');

  const STILL_KEY = 'phy-friends-still';  // Where the reader's "keep still" is remembered; index.html's head script reads it too.

  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

  // ------------------------------------------------------------ Keeping still

  // Whether the friends keep still, as they do under reduced motion: the reader's choice, made with a
  // page's "keep still" checkbox (keepStill()) and remembered on this device, or else the system's
  // setting. It has a MediaQueryList's `matches`, so that a stage takes it as its reducedMotion, and
  // every stage does by default. choose(true or false) makes the choice, and choose(null) forgets it.
  const still = (() => {
    const system = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    let chosen = remembered();
    // A choice made in another tab holds here too.
    if (typeof addEventListener === 'function') addEventListener('storage', event => { if (event.key === STILL_KEY) chosen = remembered(); });
    return {
      system,
      get matches() { return chosen ?? !!system.matches; },
      choose(value) {
        chosen = value === null ? null : !!value;
        try {
          if (chosen === null) localStorage.removeItem(STILL_KEY);
          else localStorage.setItem(STILL_KEY, chosen ? '1' : '0');
        } catch {
          // Without storage, as in some private windows, the choice lasts as long as the page.
        }
      },
    };
  })();

  // The choice remembered on this device: true, false, or null for none.
  function remembered() {
    try {
      const value = localStorage.getItem(STILL_KEY);
      return value === null ? null : value === '1';
    } catch {
      return null;
    }
  }

  // Makes a checkbox the reader's "keep still": it is ticked while the friends keep still, and ticking
  // or clearing it keeps or frees them from the next frame, on every page that has friends alive. The
  // checkbox is shown only once it works, since without this script it would do nothing. An optional
  // AbortSignal ({ signal }) removes the listeners when aborted.
  function keepStill(checkbox, { signal } = {}) {
    const opts = signal ? { signal } : undefined;
    const show = () => { checkbox.checked = still.matches; };
    checkbox.addEventListener('change', () => still.choose(checkbox.checked), opts);
    if (still.system.addEventListener) still.system.addEventListener('change', show, opts);
    addEventListener('storage', event => { if (event.key === STILL_KEY) show(); }, opts);
    show();
    const shown = checkbox.closest('[hidden]');
    if (shown) shown.hidden = false;
    return checkbox;
  }

  // ------------------------------------------------------------ Stage

  const ANNOUNCEMENT_GAP_MS = 100;  // Screen readers repeat a message only if the region was empty for a moment.
  // Keys that move focus or scroll the page, which wake the friends quietly.
  const MOVING_KEYS = new Set(['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End',
    'Shift', 'Control', 'Alt', 'Meta']);

  // Says a message in a live region. The region is emptied first, so that a second hop is announced
  // even when its message is the same as the first. Messages that come while one waits are said with it,
  // so that none is lost (a key that wakes everyone and greets a friend says both).
  function liveRegion(element) {
    let timer = 0, pending = '';
    const say = message => {
      clearTimeout(timer);
      pending = pending ? `${pending} ${message}` : message;
      element.textContent = '';
      timer = setTimeout(() => {
        timer = 0;
        element.textContent = pending;
        pending = '';
      }, ANNOUNCEMENT_GAP_MS);
    };
    say.cancel = () => {
      clearTimeout(timer);
      timer = 0;
      pending = '';
    };
    return say;
  }

  // Options: root (the element whose being in view keeps the frames coming, with at least one friend in view;
  // the page by default) and margin (px by which it and each friend count as in view early); pointer (a simulated pointer { x, y } in CSS px:
  // fixed, and the friends keep still, for screenshots); hold (the name of a friend held in the middle
  // of its greeting, for screenshots); feel (a feeling every friend that shows feelings holds still, for
  // screenshots and review); boil (texture redraws per second; anything but a positive number keeps it
  // still); doze (seconds without input before the friends doze off, or 0 for never); reducedMotion (a
  // MediaQueryList, or anything with `matches`; still, the reader's choice or else the system's, by
  // default); announcer (the page's live region, role="status"), in
  // which the stage says what happened, or announce(text), to say it some other way; and
  // hooks: beforeHi(friend), which may refuse a hi by returning false; beforeStroke(friend), which may refuse a
  // stroke the same way, as while the friend is held up by the scruff; onFocus(friend); onStroke(friend,
  // seconds, held), run on each frame while a friend is being stroked, with how long the stroking has lasted
  // and whether a finger held still on the friend has stroked it;
  // beforeFrame(t), run before each frame; busy(t), true while the page wants every frame drawn; canDoze(),
  // false while the friends must stay awake; and afterPose(friend, travel), run after each friend is posed.
  function stage(options = {}) {
    const o = {
      root: null, margin: 0, pointer: null, hold: null, feel: null, boil: BOIL, doze: DOZE.after,
      reducedMotion: still,
      announcer: null, announce: null, beforeHi: null, beforeStroke: null, onFocus: null, onStroke: null, beforeFrame: null, busy: null,
      canDoze: null,
      afterPose: null,
    };
    for (const key in options) if (options[key] !== undefined && options[key] !== null) o[key] = options[key];
    if (!o.announce) o.announce = o.announcer ? liveRegion(o.announcer) : () => {};
    const simulated = options.pointer || null;
    const records = [], byFriend = new Map(), cleanups = [];
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const signal = controller ? controller.signal : undefined;
    let pointer = simulated, pointerMovedAt = now();
    // The stage keeps its own clock, which stands still while the stage is out of sight, so that idle
    // cycles, reactions and dozing carry on from where they stopped.
    let clock = 0, lastFrame = 0, frameRequest = 0, frameTimer = 0, inView = true, started = false, destroyed = false;
    let lastInput = 0, doze = null, toldAsleep = false, sitting = false;
    // The wait before the frame to come (s); whether input since the last frame calls for every friend in view to
    // be drawn; when the last frame was drawn (ms); whether the friends kept still then; and what watches the
    // friends come into view and leave it.
    let scrolledAt = -Infinity;
    let planned = 0, stirred = true, lastFrameAt = -Infinity, wasReduced = null, friendObserver = null;
    // The page's own hooks, kept once a module adds its own (use()), and the sets of hooks added, in order.
    const HOOKS = ['beforeFrame', 'afterPose', 'busy', 'canDoze', 'beforeHi', 'beforeStroke'], addedHooks = [];
    let ownHooks = null;
    addStyle();

    const self = {
      get friends() { return records.map(record => record.friend); },
      get seconds() { return clock; },
      get pointer() { return pointer; },
      get reduced() { return sitting || !!o.reducedMotion.matches; },
      get dozing() { return !!doze; },
      get destroyed() { return destroyed; },
      add, start, wake, noteInput, sitStill, use, destroy,
      // Draws the stage at time t on its clock: every friend, or only the friends given, as the frame loop draws
      // only those in view and due.
      draw: (t, friends = null) => draw(t, now(), friends && friends.map(friend => byFriend.get(friend)).filter(Boolean)),
      // The pace a friend needs after it was last drawn: 'now', 'calm', 'boil' or 'rest' (record.pace).
      pace: friend => (byFriend.has(friend) ? byFriend.get(friend).need : null),
    };
    return self;

    // Stops the frame loop, disconnects observers and listeners, clears pending timers and marks, and destroys every rig.
    function destroy() {
      if (destroyed) return;
      destroyed = true;
      pause();
      if (controller) controller.abort();
      for (const cleanup of cleanups) cleanup();
      cleanups.length = 0;
      if (o.announce && o.announce.cancel) o.announce.cancel();
      for (const record of records) record.dispose();
      records.length = 0;
      byFriend.clear();
    }

    // Adds hooks to the stage's own, as lib/fwiends/src/carry.js does to a stage a page has made: beforeFrame and
    // afterPose run after the page's, busy holds while any wants every frame drawn, canDoze only while all allow it,
    // and beforeHi and beforeStroke refuse what any refuses. Returns a function that takes them off again, leaving the
    // stage's hooks as they were before, however often hooks are added and taken off.
    function use(hooks = {}) {
      if (!ownHooks) ownHooks = Object.fromEntries(HOOKS.map(key => [key, o[key]]));
      const set = { ...hooks };
      addedHooks.push(set);
      joinHooks();
      if (started) pauseOrResume();
      return () => {
        const at = addedHooks.indexOf(set);
        if (at < 0) return;
        addedHooks.splice(at, 1);
        joinHooks();
        if (started && !destroyed) pauseOrResume();
      };
    }

    // Each of the stage's hooks, made of the page's own and those added (use()), in order.
    function joinHooks() {
      for (const key of HOOKS) {
        const each = [ownHooks[key], ...addedHooks.map(set => set[key])].filter(fn => typeof fn === 'function');
        if (each.length < 2) o[key] = each[0] || null;
        else if (key === 'busy') o[key] = (...args) => each.some(fn => !!fn(...args));
        else if (key === 'canDoze') o[key] = (...args) => each.every(fn => !!fn(...args));
        else if (key === 'beforeHi' || key === 'beforeStroke') o[key] = (...args) => each.every(fn => fn(...args) !== false);
        else o[key] = (...args) => { for (const fn of each) fn(...args); };
      }
    }

    // Holds every friend as still as reduced motion does, while on is true: as a sitter keeps still for a
    // drawing, so that what a page draws over the friends (PhyFriends.workings) stays where they are. Only
    // their eyes move and their faces change, and the reader's own setting is left as it is.
    function sitStill(on) {
      sitting = !!on;
      return self;
    }

    // Mounts a friend in box and returns it. label is its name as the page writes it; bg the mount's
    // background (false by default: the page's paper; 'page' on a page that may turn dark); index its place,
    // which offsets its idle cycles; stance 'stand' stands it up, as a clip may for a while.
    function add(box, name, { label = name, bg = false, index = records.length, interactive = true, stance = 'sit' } = {}) {
      if (destroyed) throw new Error('phy_friends/live: cannot add a friend to a destroyed stage');
      const record = createFriend(box, name, { label, bg, phase: index * PHASE_STEP, interactive, stance });
      records.push(record);
      byFriend.set(record.friend, record);
      if (friendObserver) friendObserver.observe(box);
      return record.friend;
    }

    // Starts following the pointer, listening for input and drawing frames while the stage is in view.
    function start() {
      if (started || destroyed) return self;
      started = true;
      if (!simulated) followPointer();
      listenForInput();
      animateWhileVisible();
      return self;
    }

    // ---- Frames

    // Draws frames only while the page is shown, the root is in view and so is a friend, or one is on its way
    // in, or the page wants every frame drawn (busy), which spares a phone's battery. Each friend's box is
    // watched for coming into view and leaving it (record.seen); a friend is taken to be in view until the
    // first report.
    function animateWhileVisible() {
      const observer = new IntersectionObserver(entries => {
        inView = entries.at(-1).isIntersecting;  // The latest entry wins when several arrive at once.
        pauseOrResume();
      }, { rootMargin: `${o.margin}px` });
      observer.observe(o.root || document.documentElement);
      const byBox = new Map(records.map(record => [record.box, record]));
      friendObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const record = byBox.get(entry.target) || records.find(r => r.box === entry.target);
          if (!record) continue;
          if (entry.isIntersecting && !record.seen) record.stale = true;  // Back in view: drawn on the next frame.
          record.seen = entry.isIntersecting;
          record.fringe = !!record.look && entry.intersectionRatio < 0.35;
        }
        pauseOrResume();
      }, { rootMargin: `${o.margin}px`, threshold: [0, 0.35] });
      for (const record of records) friendObserver.observe(record.box);
      document.addEventListener('visibilitychange', pauseOrResume, { signal });
      cleanups.push(() => {
        observer.disconnect();
        if (friendObserver) friendObserver.disconnect();
        friendObserver = null;
      });
      pauseOrResume();
    }

    function pauseOrResume() {
      if (destroyed) return;
      if (inView && !document.hidden && (records.some(record => record.seen) || wanted(clock))) resume();
      else pause();
    }

    // Whether the page wants every frame drawn, or a friend is on its way somewhere.
    function wanted(t) {
      return !!(o.busy && o.busy(t)) || records.some(record => onItsWay(record, t));
    }

    function onItsWay(record, t) {
      return !!(record.friend.travel && record.friend.travel(t));
    }

    function pause() {
      cancelAnimationFrame(frameRequest);
      clearTimeout(frameTimer);
      frameRequest = frameTimer = 0;
      planned = 0;
    }

    // The first frame after a pause advances the stage by one frame rather than by the time away, so
    // that the gaze eases toward wherever the pointer is now at its usual rate.
    function resume() {
      if (destroyed || frameRequest || frameTimer) return;
      lastFrame = now();
      frameRequest = requestAnimationFrame(animate);
    }

    // Draws a frame, then waits for the next. A frame draws the friends in view that are due (each at its pace:
    // record.pace), or all of them after a change of keeping still or while the page wants every frame drawn (busy),
    // and after input all of them but those turned inward (record.attends). The next frame comes when the first of
    // them is next due: at once while any is lively, and with no friend in view, not at all until one comes into view.
    // The stage waits on a timer rather than a request for every refresh, so that the browser has nothing to do in
    // between.
    function animate(time) {
      frameRequest = 0;
      if (destroyed) return;
      // A planned wait may be longer than a stall; the clock keeps up with it.
      const longest = Math.max(MAX_FRAME_SECONDS, planned + MAX_FRAME_SECONDS);
      const elapsed = Math.min(longest, Math.max(0, (time - lastFrame) / 1000)), t = clock + elapsed;
      lastFrame = time;
      if (o.beforeFrame) o.beforeFrame(t);
      if (destroyed) return;
      const busy = !!(o.busy && o.busy(t)), reduced = self.reduced;
      const shown = records.filter(record => record.seen || onItsWay(record, t));
      // Input (the pointer moving, a scroll, a key) draws at once every friend that it may change: not one turned
      // inward, asleep or in its routine, which looks at nothing and keeps its own pace whatever the reader does.
      const all = busy || reduced !== wasReduced, moved = stirred || pointerMovedAt > lastFrameAt;
      stirred = false;
      wasReduced = reduced;
      lastFrameAt = time;
      draw(t, time, shown.filter(record => all || isDue(record, t) || (moved && !record.fringe &&
        (!record.look || t - scrolledAt >= CALM_FRAME_SECONDS) && record.attends(t))));
      if (destroyed) return;
      const wait = nextFrameIn(shown, t, busy) - (now() - time) / 1000;
      planned = 0;
      if (wait === Infinity) return;  // Nothing in view: the friends coming into view start the frames again.
      if (wait <= 0) {
        frameRequest = requestAnimationFrame(animate);
        return;
      }
      planned = wait;
      frameTimer = setTimeout(() => {
        frameTimer = 0;
        if (!destroyed) frameRequest = requestAnimationFrame(animate);
      }, wait * 1000);
    }

    // Whether a friend in view is due to be drawn at t, at its pace.
    function isDue(record, t) {
      if (record.stale) return true;
      switch (record.need) {
        case 'now': return true;
        case 'calm': return t - record.posedAt >= CALM_FRAME_SECONDS * 0.9;
        case 'boil': return boilStep(t) !== boilStep(record.posedAt);
        default: return record.stirs(t);
      }
    }

    // Seconds from t until the first of the friends in view is next due, 0 for at once, and Infinity with none in
    // view and nothing wanted.
    function nextFrameIn(shown, t, busy) {
      if (busy || shown.some(record => record.need === 'now' || record.stale)) return 0;
      // A sliver at the edge can pick up its pencil texture on the next idle frame. Waking
      // separately for the two rates would cost another layout between breaths.
      const idling = shown.some(record => record.need === 'calm');
      let wait = shown.length ? HEARTBEAT_SECONDS : Infinity;
      for (const record of shown) {
        if (record.need === 'calm') wait = Math.min(wait, CALM_FRAME_SECONDS - (t - record.posedAt));
        else if (record.need === 'boil' && !(record.fringe && idling)) wait = Math.min(wait, untilRedrawn(t));
      }
      return wait;
    }

    function boilStep(t) {
      return PF.pencil.boilStep(t, Number.isFinite(o.boil) && o.boil > 0 ? o.boil : BOIL);
    }

    // Seconds from t until the texture is next redrawn.
    function untilRedrawn(t) {
      const rate = Number.isFinite(o.boil) && o.boil > 0 ? o.boil : BOIL;
      return (PF.pencil.boilStep(t, rate) + 1) / rate - t;
    }

    // Input brings the next frame forward, rather than leaving it until a calm wait ends.
    function hurry() {
      if (destroyed || !frameTimer) return;
      clearTimeout(frameTimer);
      frameTimer = 0;
      frameRequest = requestAnimationFrame(animate);
    }

    // Draws the stage at time t on its clock: every friend, or only those in `only` (the frame loop's friends in
    // view and due), while time moves on for all of them. Each
    // friend looks at what its page gives it to watch, or at a friend reacting to the reader, or else at the
    // pointer, or, with no pointer, at the friend the keyboard is on, or else around; its idle motion, its
    // feelings and any greeting play underneath. Each eases its gaze and perk by the time since it was itself last
    // drawn, not since the last frame, which a friend drawn on every frame beside it would make a fraction of
    // that, and learns the pace it needs next (record.pace). Returns whether every gaze and perk drawn has
    // settled.
    function draw(t, time = now(), only = null) {
      clock = t;
      const reduced = self.reduced, gone = isPointerGone(time), drawn = only || records;
      updateDoze(t);
      for (const record of records) record.update(t);
      const watched = watchedAt(t), focus = gone ? records.find(r => r.friend.focused) : null;
      const watches = new Map(drawn.map(r => [r, r.friend.watch ? r.friend.watch(t) : null]));
      // The eyes of every friend drawn, and of every friend one of them looks at, are found before any friend
      // is posed, since finding them after a pose would make the browser lay out the page again, once for each.
      const bounds = PF.attention && !reduced && o.root && o.root.getBoundingClientRect();
      const reading = PF.attention && !reduced && { x: bounds ? bounds.left + bounds.width / 2 : innerWidth / 2,
        y: innerHeight * PF.attention.CHAIN.line };
      const measure = reading || watched || focus || [...watches.values()].some(Boolean) || !gone;
      const eyes = measure ? new Map(drawn.map(r => [r, r.eyes()])) : null;
      if (eyes) for (const r of [watched, focus, ...[...watches.values()].map(w => byFriend.get(w))]) if (r && !eyes.has(r)) eyes.set(r, r.eyes());
      const frame = { reduced, moving: !reduced && !simulated };
      const dozing = !!(doze && doze.asleep);
      let settled = true;
      for (const record of drawn) {
        const dt = Math.min(MAX_EASING_SECONDS, Math.max(0, t - record.posedAt));
        const travel = record.friend.travel ? record.friend.travel(t) : null, watching = watches.get(record);
        const given = watching && (byFriend.has(watching) ? eyes.get(byFriend.get(watching)) : watching);
        const target = given || (watched && watched !== record ? eyes.get(watched) : !gone ? pointer
          : focus && focus !== record ? eyes.get(focus) : null);
        const unsettled = record.pose(t, {
          ...frame, travel, target, reading, dt, eyes: eyes && eyes.get(record),
          gazeEase: simulated ? 1 : 1 - Math.exp(-dt * GAZE_RATE),
          perkEase: simulated ? 1 : 1 - Math.exp(-dt * PERK_RATE),
        });
        if (unsettled > SETTLED) settled = false;
        Object.assign(record, { posedAt: t, stale: false, need: record.pace(t, { unsettled, travel, target, moving: frame.moving, dozing }) });
        if (o.afterPose) o.afterPose(record.friend, travel);
      }
      for (const record of drawn) record.drawMarks(t, reduced);
      boil(t, reduced, drawn);
      return settled;
    }

    // The pencil texture "boils": every friend's is redrawn o.boil times a second, cycling through the
    // library's variants in step, as in hand-drawn animation. Under reduced motion, or with a simulated
    // pointer, it keeps still. Only the friends drawn are given the variant; the others take it when next drawn.
    function boil(t, reduced, drawn = records) {
      const still = reduced || simulated || !(Number.isFinite(o.boil) && o.boil > 0);
      const variant = still ? 0 : PF.pencil.variantAt(t, o.boil);
      for (const record of drawn) record.friend.rig.setTexture(variant);
    }

    // The friend that reacted to the reader most recently (a hi, going shy), while its reaction is worth
    // watching (watchedUntil): the others glance at it.
    function watchedAt(t) {
      let latest = null;
      for (const record of records) {
        const reaction = record.reaction;
        if (reaction && reaction.at <= t && t < reaction.watchedUntil && (!latest || reaction.at > latest.reaction.at)) latest = record;
      }
      return latest;
    }

    // ---- The pointer and other input

    function isPointerGone(time) {
      return !pointer || (!simulated && time - pointerMovedAt > POINTER_TIMEOUT_MS);
    }

    // Follows a mouse or a pen while it is over the window, and a finger while it touches the screen.
    // A finger is followed through touch events, which keep arriving while the page scrolls under it.
    function followPointer() {
      addEventListener('pointermove', event => {
        if (event.pointerType !== 'touch') { pointer = { x: event.clientX, y: event.clientY }; pointerMovedAt = now(); }
      }, { signal });
      document.addEventListener('mouseout', event => { if (!event.relatedTarget) pointer = null; }, { signal });
      const followTouch = event => {
        const touch = event.touches[0];
        pointer = touch ? { x: touch.clientX, y: touch.clientY } : null;
        pointerMovedAt = now();
      };
      for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) addEventListener(type, followTouch, { passive: true, signal });
    }

    // Any input keeps the friends awake, and wakes them if they doze. The listeners capture, so that a
    // friend is awake before a click or a key reaches it. Input that only moves about the page (a
    // scroll, focus moving, or a key that does either) wakes them quietly, so that the live region does
    // not talk over what a screen reader says about the move.
    function listenForInput() {
      const input = event => noteInput(pointOf(event), { quiet: event.type === 'wheel' || (event.type === 'keydown' && MOVING_KEYS.has(event.key)) });
      for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(type, input, { capture: true, passive: true, signal });
      addEventListener('pointermove', event => { if (event.pointerType !== 'touch') input(event); }, { capture: true, passive: true, signal });
      addEventListener('scroll', () => {
        scrolledAt = clock;
        noteInput(null, { quiet: true });
      }, { capture: true, passive: true, signal });
      addEventListener('focusin', () => noteInput(null, { quiet: true }), { capture: true, signal });
    }

    // Notes input at point (client px), or at no point for a key or a scroll; quiet input wakes the
    // friends without saying so.
    function noteInput(point = null, { quiet = false } = {}) {
      lastInput = clock;
      stirred = true;  // Every friend in view is drawn on the next frame, since what it looks at may have moved.
      if (doze) wake(point, { quiet });
      hurry();
    }

    // ---- Dozing

    function updateDoze(t) {
      const allowed = o.doze > 0 && !simulated && !o.feel && !o.hold && (!o.canDoze || o.canDoze());
      if (!allowed && !doze) {
        lastInput = t;  // The wait for a doze starts once dozing is allowed.
        return;
      }
      if (!doze && t - lastInput >= o.doze) doze = beginDoze(t);
      if (doze) advanceDoze(t);
    }

    function beginDoze(t) {
      const sleepers = records.filter(record => record.friend.fits);
      if (!sleepers.length) return null;
      const times = dozeSchedule(sleepers.length, t);
      return { entries: sleepers.map((record, i) => ({ record, ...times[i], sleepy: false, asleep: false })), asleep: false };
    }

    function advanceDoze(t) {
      for (const entry of doze.entries) {
        if (!entry.sleepy && t >= entry.sleepyAt) {
          entry.sleepy = true;
          entry.record.friend.feel('sleepy', { at: entry.sleepyAt });
        }
        if (!entry.asleep && t >= entry.asleepAt) {
          entry.asleep = true;
          entry.record.friend.feel('asleep', { at: entry.asleepAt });
        }
      }
      // Falling asleep is told once a visit: after that, a screen reader knows what a quiet page means.
      if (!doze.asleep && doze.entries.every(entry => entry.asleep)) {
        doze.asleep = true;
        const awake = records.filter(record => !record.friend.fits).map(record => record.friend.label);
        if (!toldAsleep) o.announce(dozeAnnouncement(doze.entries.map(entry => entry.record.friend.label), awake));
        toldAsleep = true;
      }
    }

    // Wakes the friends: those asleep with a start, the nearest to point first (one after another, in a
    // seeded order, for a key: DOZE), and those only sleepy by opening their eyes. Unless quiet, it says so,
    // but only once everyone who shows feelings had fallen asleep, since a screen reader heard of no doze short of that.
    function wake(point = null, { quiet = false } = {}) {
      if (!doze) return;
      const t = clock, woken = [], told = doze.asleep;
      let nearest = null;
      const starts = [];
      const after = wakeSchedule(doze.entries.length, { spread: point ? DOZE.stagger / 4 : DOZE.stagger });
      for (const [i, entry] of doze.entries.entries()) {
        if (entry.asleep) {
          const eyes = point ? entry.record.eyes() : null;
          const distance = eyes ? Math.hypot(eyes.x - point.x, eyes.y - point.y) : 0;
          const delay = after[i] + DOZE.wake * distance / 100;
          if (eyes && PF.attention && !self.reduced && entry.record.seen && entry.record.look && (!nearest || distance < nearest.distance)) {
            nearest = { friend: entry.record.friend, distance, side: Math.sign(point.x - eyes.x) };
          }
          starts.push({ record: entry.record, delay });
          woken.push(entry.record.friend.label);
        } else if (entry.sleepy) entry.record.friend.calm(t);
      }
      for (const { record, delay } of starts) record.wakeAt(nearest && nearest.friend === record.friend ? t : t + delay);
      if (nearest) nearest.friend.play(PF.orientMotions.notice(nearest.friend.spec, nearest.side), { at: t });
      doze = null;
      if (woken.length && told && !quiet) o.announce(wakeAnnouncement(woken, records.filter(record => record.friend.fits).length));
    }

    // ---- A friend

    function createFriend(box, name, { label, bg, phase, interactive, stance }) {
      const spec = PF.get(name), view = PF.standingView(spec), fits = E.fits(spec);
      box.classList.add('pf-live');
      const rig = PF.mount(box, spec, { bg, view, pose: { stance } });
      rig.svg.setAttribute('aria-hidden', 'true');  // The box's label says who the friend is.
      const idle = A.idleOf(name), look = PF.attention && PF.attention.follow(spec);
      const greeting = E.greeting(spec), layers = A.stack({ spec }), marks = [], strokes = strokeDetector();  // Weighed for the friend.
      // A friend that shows no feelings may have a routine of its own (spec.routine), which its third hi plays.
      const routine = !fits && spec.routine ? A.track(spec.routine.keys, { duration: spec.routine.duration }) : null;
      const keyStrokes = strokeDetector({ within: STROKE.keyWithin });
      let lookX = 0, lookY = 0, glance = 1, perk = 0, hovered = false, focused = false;
      let run = null, feeling = null, attendedSince = null, stroking = null, pendingWake = null;
      let pinned = null;  // The feeling the `feel` option holds, which nothing ends: a hi or a stroke plays over it.
      let keyX = 0, press = null;  // Where the arrow keys have moved an imaginary hand; a finger held on the friend.
      const played = [];  // The clips a page has played (play()), each with when its fields are held from the idle motion.
      let firstPosedAt = null;  // When it was first posed, from which its idle motion grows in.

      const friend = {
        name, label, spec, rig, view, fits, box,
        travel: null,  // Set by the page: t => null, or { dir, squash, lean } while the friend is on its way.
        // Set by the page: t => null, or a partial pose laid over everything the friend does while the page holds it,
        // as PhyFriends.lift's hang is; the friend is drawn on every frame meanwhile.
        carry: null,
        watch: null,   // Set by the page: t => null, another friend to look at, or a point ({ x, y }, client px).
        get hovered() { return hovered; },
        get focused() { return focused; },
        get feeling() { return feeling ? feeling.name : null; },
        hi, feel, calm, smile, play,
        reacting: t => reacting(t),
      };
      // seen: whether its box is in view; stale: whether it must be drawn on the next frame; posedAt: when it
      // was last drawn (stage seconds); need: the pace it needs next (pace()); carried: whether the page held it
      // (friend.carry) when it was last posed.
      const record = { friend, box, look, reaction: null, update, pose, drawMarks, eyes, wakeAt, pace, stirs, attends, dispose,
        seen: true, stale: true, posedAt: clock, need: 'now', carried: false };

      if (o.hold === name) {
        layers.add(A.still(greeting(HELD_HI_SECONDS)), { at: -Infinity, fade: 0 });
        record.reaction = { at: -Infinity, until: Infinity, watchedUntil: Infinity };
      }
      if (o.feel && fits) {
        pinned = feeling = feelingOf(o.feel, layers.add(A.still(E.face(o.feel, { spec })), { at: -Infinity, fade: 0 }), Infinity);
        const shown = E.mark(o.feel);
        if (shown) showMark(shown.text, { at: 0, lasting: Infinity });
      }
      if (interactive) listen();
      return record;

      function dispose() {
        if (press) clearTimeout(press.timer);
        press = null;
        for (const mark of marks) mark.node.remove();
        marks.length = 0;
        box.classList.remove('pf-live');
        rig.destroy();
      }

      // A click, a tap, Enter or Space says hi; a key held down says it once. Hovering or focusing from
      // the keyboard perks the friend up, and either is enough on its own. Moving the pointer or a finger
      // back and forth over it strokes it, as do the left and right arrow keys pressed in turn and a
      // finger held still on it (a long press), after which the tap that ends the press is not a hi.
      function listen() {
        box.addEventListener('click', event => {
          const endsPress = press && press.held && !press.down && event.timeStamp - press.liftedAt <= STROKE.click * 1000;
          if (press) clearTimeout(press.timer);
          press = null;
          if (!endsPress) hi();
        }, { signal });
        box.addEventListener('keydown', event => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            // The press moves the hand from where it was, so that right, left and right stroke once.
            event.preventDefault();
            keyStrokes.move(keyX, event.timeStamp / 1000);
            keyX += event.key === 'ArrowRight' ? STROKE.distance : -STROKE.distance;
            stroke(keyX, event.timeStamp, keyStrokes);
            return;
          }
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          if (!event.repeat) hi();
        }, { signal });
        box.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') hovered = true; }, { signal });
        box.addEventListener('pointerleave', () => { hovered = false; strokes.reset(); }, { signal });
        box.addEventListener('pointermove', event => { if (event.pointerType !== 'touch') stroke(event.clientX, event.timeStamp); }, { signal });
        box.addEventListener('touchstart', event => {
          strokes.reset();
          releasePress(event.timeStamp);
          const touch = event.touches.length === 1 ? event.touches[0] : null;
          press = touch ? { x: touch.clientX, y: touch.clientY, down: true, held: false, liftedAt: 0, timer: setTimeout(holdPress, STROKE.press * 1000) } : null;
        }, { passive: true, signal });
        box.addEventListener('touchmove', event => {
          const touch = event.touches[0];
          if (!touch) return;
          if (press && !press.held && Math.hypot(touch.clientX - press.x, touch.clientY - press.y) > STROKE.steady) press = releasePress(event.timeStamp);
          stroke(touch.clientX, event.timeStamp);
        }, { passive: true, signal });
        for (const type of ['touchend', 'touchcancel']) box.addEventListener(type, event => releasePress(event.timeStamp), { passive: true, signal });
        // A long press would otherwise open the system's menu for the page.
        box.addEventListener('contextmenu', event => { if (press && press.down) event.preventDefault(); }, { signal });
        box.addEventListener('focus', () => {
          focused = box.matches(':focus-visible');
          if (o.onFocus) o.onFocus(friend);
        }, { signal });
        box.addEventListener('blur', () => { focused = false; }, { signal });
      }

      // A friend that is already reacting ignores a hi until its reaction ends: the hop under way
      // answers it, and restarting the hop would drop the friend to the ground in one frame (FWIENDS.md).
      // The third hi of a run makes a friend shy instead.
      function hi() {
        const t = clock;
        if (o.beforeHi && o.beforeHi(friend) === false) return false;
        if (reacting(t)) return false;
        redraw();
        attendedSince = t;  // Curiosity starts afresh after a hi.
        calm(t);
        run = run && t - run.first <= SHY.within ? { first: run.first, count: run.count + 1 } : { first: t, count: 1 };
        if (routine && run.count >= SHY.his) {
          run = null;
          // It keeps its eyes on what it is doing, ignores a hi until it is done, and the others watch it throughout.
          layers.add(routine, { at: t, fade: HI_FADE });
          record.reaction = { at: t, until: t + routine.duration, watchedUntil: t + routine.duration, absorbed: true };
          o.announce(`${label} ${self.reduced ? spec.routine.saysStill : spec.routine.says}.`);
          return true;
        }
        if (fits && run.count >= SHY.his) {
          run = null;
          const own = eyes();
          feel('shy', { at: t, lasting: SHY.seconds, mirror: !!pointer && pointer.x > own.x });  // It looks away from the pointer.
          // It ignores a hi for as long as it is shy, and the others glance at it only while it ducks.
          record.reaction = { at: t, until: t + SHY.seconds, watchedUntil: t + E.react('shy').duration };
          o.announce(E.describe('shy', label));
          return true;
        }
        const twirls = !!look && fits && run.count === 2 && !self.reduced;
        const hello = twirls ? PF.orientMotions.twirl(spec, lookX) : greeting;
        layers.add(hello, { at: t, fade: twirls ? 0 : HI_FADE });
        record.reaction = { at: t, until: t + hello.duration, watchedUntil: t + hello.duration + (look && !self.reduced ? 0.3 : 0) };
        o.announce(self.reduced ? E.describe('happy', label) : E.describeGreeting(label, twirls));
        return true;
      }

      // Shows a feeling from `at` for `lasting` seconds (by default for as long as it is held, or for its
      // reaction alone when held is false): its reaction first, unless react is false, and its mark
      // unless mark is false. It replaces the feeling before. A friend that shows no feelings is left as
      // it is, and feel() returns false.
      function feel(name, { at = clock, lasting, react = true, held = true, mark = true, mirror = false, fade = FEEL_FADE } = {}) {
        if (!fits) return false;
        redraw();
        calm(at);
        let clip = react && held ? E.feel(name, { spec }) : react ? E.react(name, { spec }) : E.hold(name, { spec });
        if (mirror) clip = A.mirror(clip);
        const until = at + (lasting ?? (held ? Infinity : clip.duration));
        feeling = feelingOf(name, layers.add(clip, { at, until, fade }), until);
        const shown = mark ? E.mark(name) : null;
        if (shown && shown.every) feeling.repeat = { text: shown.text, every: shown.every, next: at };
        else if (shown) showMark(shown.text, { at });
        return true;
      }

      function feelingOf(name, layer, until) {
        return { name, layer, until, repeat: null, curious: false };
      }

      // Lets the feeling wear off from t, back to the pinned one, if any. The marks a repeating feeling
      // left (the z of sleep) fade out with it, so that none lingers over what comes next.
      function calm(t = clock) {
        if (!feeling || feeling === pinned) return;
        layers.release(feeling.layer, t);
        if (feeling.repeat) for (const mark of marks) if (mark.drifting) mark.until = Math.min(mark.until, t + E.MARK.fade);
        feeling = pinned;
      }

      // Smiles (E.smile) from `at` for `lasting` seconds, as a friend landing after the gallery's roll
      // call does, or until the function it returns is called; the smile comes and goes over `fade`.
      // Plays a short clip from lib/fwiends/src/anim.js over the friend from `at` (stage seconds), as the gallery's
      // flourish plays a blink: it adds to what the friend is doing, and the friend is drawn on every frame while it
      // plays. With `hush`, the fields the clip moves are kept from the idle motion for that many seconds either side
      // of it, so that an idle blink falling just before or after a played one does not make one blink three.
      // Returns the clip's layer.
      function play(clip, { at = clock, hush = 0 } = {}) {
        const layer = layers.add(clip, { at, fade: 0 });
        const fields = hush > 0 ? Object.keys(clip(clip.duration / 2)) : [];
        played.push({ from: at - hush, until: at + clip.duration + hush, at, end: at + clip.duration, fields });
        redraw();
        return layer;
      }

      // Whether a played clip is on at t, or starts before a friend drawn on fours would next be drawn (play()).
      function playing(t) {
        for (let i = played.length - 1; i >= 0; i--) if (t >= played[i].until) played.splice(i, 1);
        return played.some(entry => t >= entry.at - CALM_FRAME_SECONDS && t < entry.end);
      }

      function smile({ at = clock, lasting = Infinity, fade = 0 } = {}) {
        const layer = layers.add(A.still(E.smile(spec)), { at, until: at + lasting, fade });
        redraw();
        return (t = clock) => { layers.release(layer, t); hurry(); };
      }

      function reacting(t) {
        return !!record.reaction && t < record.reaction.until;
      }

      // Has the friend drawn on the next frame, whatever its pace: what was just started on it (a hi, a feeling,
      // a clip, a smile) shows from its first frame, even on a friend asleep that input leaves at its own pace.
      function redraw() {
        record.stale = true;
        hurry();
      }

      // Wakes the friend with a start at time t.
      function wakeAt(t) {
        pendingWake = t;
        record.reaction = { at: t, until: t + E.react('surprised').duration, watchedUntil: t };  // Nobody glances at it.
      }

      // A stroke from the keyboard lingers for as long as the keys may take to turn, so that keys pressed
      // at a steady pace stroke the friend without a break.
      function stroke(x, timeStamp, detector = strokes) {
        if (detector.move(x, timeStamp / 1000)) strokeNow(detector === keyStrokes ? STROKE.keyWithin : STROKE.linger);
      }

      function strokeNow(linger = STROKE.linger) {
        if (reacting(clock) || (o.beforeStroke && o.beforeStroke(friend) === false)) return;
        if (stroking) {
          Object.assign(stroking, { last: clock, linger });
          return;
        }
        stroking = { since: clock, last: clock, linger };
        if (feel('content')) o.announce(E.describe('content', label));
      }

      // A finger held still for STROKE.press seconds: the friend is stroked until it lifts.
      function holdPress() {
        press.held = true;
        strokeNow();
        if (stroking) stroking.held = true;
        hurry();
      }

      // The finger lifts, at timeStamp (ms). The stroking lingers from here, and a press that was held
      // is kept, lifted, so that the click that may follow is not taken for a hi. Returns the press.
      function releasePress(timeStamp) {
        if (!press || !press.down) return press;
        clearTimeout(press.timer);
        press.down = false;
        press.liftedAt = timeStamp;
        if (press.held && stroking) stroking.last = clock;
        if (!press.held) press = null;
        return press;
      }

      // Starts and ends what depends on the time: a start from sleep, a stroke that has stopped, a
      // curiosity, a feeling that has run its course, and a mark that repeats.
      function update(t) {
        if (pendingWake !== null && t >= pendingWake) {
          feel('surprised', { at: pendingWake, held: false });
          pendingWake = null;
        }
        if (feeling && t >= feeling.until) feeling = pinned;
        if (stroking && press && press.held && press.down) stroking.last = t;  // The finger is still on it.
        if (stroking && t - stroking.last > stroking.linger) {
          if (feeling && feeling.name === 'content') calm(t);
          stroking = null;
          attendedSince = t;  // Curiosity starts afresh once the stroking stops.
        }
        if (stroking && o.onStroke) o.onStroke(friend, stroking.last - stroking.since, Boolean(stroking.held));
        if (!hovered && !focused) {
          attendedSince = null;
          if (feeling && feeling.curious) calm(t);
        } else {
          attendedSince ??= t;
          const free = !feeling && !stroking && !reacting(t) && !o.feel;
          if (free && t - attendedSince >= CURIOUS.after && feel('curious', { react: false, mark: false, fade: CURIOUS.fade })) feeling.curious = true;
        }
        const repeat = feeling && feeling.repeat;
        // After a jump in time, the repeats that would have come and gone already are skipped.
        if (repeat && repeat.next < t - E.MARK.seconds) repeat.next += Math.floor((t - E.MARK.seconds - repeat.next) / repeat.every) * repeat.every;
        while (repeat && repeat.next <= t && repeat.next < feeling.until) {
          showMark(repeat.text, { at: repeat.next, drifting: true });
          repeat.next += repeat.every;
        }
        layers.prune(t);
      }

      // The pose for this frame: the idle motion with its glances, the feelings and any greeting, then
      // the gaze, the perk and any travel. Under reduced motion only the eyes move and only the face
      // changes; with a simulated pointer the idle motion stops, so that a screenshot comes out the same
      // every time. A friend turned inward (asleep, in its routine) does not perk up. Returns how far the
      // gaze and the perk still have to go.
      function pose(t, { target, reading, dt, eyes: own, travel, reduced, moving, gazeEase, perkEase }) {
        const inward = turnedInward(t);
        const [toX, toY] = travel ? [travel.dir * TRAVEL.look, 0] : target && !inward ? gazeToward(own, target) : [0, 0];
        const toGlance = target || inward || travel ? 0 : 1, toPerk = (hovered || focused) && !reduced && !inward ? 1 : 0;
        lookX += (toX - lookX) * gazeEase;
        lookY += (toY - lookY) * gazeEase;
        glance += (toGlance - glance) * gazeEase;
        perk += (toPerk - perk) * perkEase;
        const acc = { stance };  // The stance it was added in, which a clip may change for a while.
        firstPosedAt ??= t;
        if (moving) {
          const idling = A.addIdle({}, idle, t + phase, glance);
          for (const entry of played) if (t >= entry.from && t < entry.until) for (const field of entry.fields) delete idling[field];
          A.combine(acc, idling, A.ease.smooth(Math.min(1, (t - firstPosedAt) / IDLE_GROWS_IN_SECONDS)));
        }
        A.combine(acc, layers.sample(t, { reduced }));
        const carried = friend.carry ? friend.carry(t) : null;
        record.carried = !!carried;
        if (carried) A.combine(acc, carried);
        const blocked = reduced || carried || travel || friend.arrival;
        const turning = look && look(acc, { t, dt, eyes: own, target, reading, feeling: friend.feeling, inward, instant: !!simulated, blocked });
        const turn = reduced ? 0 : look && !blocked ? 0.12 : HEAD_TURN, going = travel && !reduced ? travel : null;
        A.combine(acc, {
          lookX, lookY, turnX: lookX * turn + (going ? going.dir * TRAVEL.turn : 0), turnY: lookY * turn,
          earL: -PERK.earDegrees * perk, earR: -PERK.earDegrees * perk, widen: PERK.widen * perk,
          squash: going ? going.squash : 0, tilt: going ? going.lean : 0,
        });
        rig.setPose(A.sample(acc), true);
        return Math.max(turning ? 1 : 0, Math.abs(toX - lookX), Math.abs(toY - lookY), Math.abs(toGlance - glance), Math.abs(toPerk - perk));
      }

      // Whether the friend is turned inward at t, asleep (a feeling turned inward) or in its routine: it looks at
      // nothing and does not perk up.
      function turnedInward(t) {
        const absorbed = !!record.reaction && record.reaction.absorbed && reacting(t);  // In its routine.
        return (!!feeling && E.inward(feeling.name) && t >= feeling.layer.at) || absorbed;
      }

      // Whether input may change how the friend is drawn at t: unless it is turned inward with no start from sleep
      // to come, it may look at the pointer, perk up or wake.
      function attends(t) {
        return !turnedInward(t) || pendingWake !== null;
      }

      // The pace the friend needs after a pose at t: 'now' (every frame) while it is on its way, carried (under
      // reduced motion a friend carried keeps still, and the page's busy hook asks for frames while it moves),
      // reacting, or turning its eyes or perking up toward something by more than LIVELY; 'calm' (on fours) while it
      // only breathes and glances about; 'boil' (as often as the texture is redrawn) while everyone who shows feelings
      // is asleep, or, keeping still, while its face is changing; and 'rest' (not at all) while it keeps still with its
      // face at rest.
      // unsettled is how far its gaze and perk still have to go (pose()), and target what it looks at, if anything.
      function pace(t, { unsettled, travel, target, moving, dozing }) {
        if (look && t - scrolledAt < CALM_FRAME_SECONDS && moving && !travel && !reacting(t) && !record.carried && !playing(t)) return 'calm';
        if (record.fringe && moving && !travel && !reacting(t) && !record.carried && !playing(t)) return 'boil';
        if (travel || (record.carried && !self.reduced) || reacting(t) || playing(t) || (unsettled > LIVELY && (target || hovered || focused))) return 'now';
        if (moving) return dozing ? 'boil' : 'calm';
        return stirs(t) || unsettled > SETTLED ? 'boil' : 'rest';
      }

      // Whether anything shows on the friend's face or over it that time may change: a feeling, a greeting, a
      // smile or a mark, or a start from sleep to come.
      function stirs(t) {
        return !!feeling || !!stroking || marks.length > 0 || reacting(t) || pendingWake !== null || layers.layers.length > 0;
      }

      // The on-screen position of the friend's eyes (the origin of head space), and its width.
      function eyes() {
        const rect = rig.svg.getBoundingClientRect();
        return { x: rect.left + rect.width * view.x / view.w, y: rect.top + rect.height * (view.y - lift()) / view.h, width: rect.width };
      }

      // How far the pose raises the friend's eyes above where they are while it sits, in head units.
      function lift() {
        return PF.riseOf(spec, rig.pose);
      }

      // Adds a mark to show from `at` for `lasting` seconds. It is a drawing, not words, so screen
      // readers skip it; what happened is announced in words.
      function showMark(text, { at, lasting = E.MARK.seconds, drifting = false }) {
        const node = document.createElement('span'), place = drifting ? MARK.drifting : MARK;
        node.className = 'pf-live-mark hand';
        node.innerHTML = E.markMarkup(text);
        node.dataset.mark = text;
        node.setAttribute('aria-hidden', 'true');
        const unit = `100cqw / ${view.w}`;
        Object.assign(node.style, {
          left: `calc(${view.x + place.x} * ${unit})`, top: `calc(${view.y - lift() + place.y} * ${unit})`, fontSize: `calc(${MARK.size} * ${unit})`,
          display: 'none',
        });
        box.appendChild(node);
        marks.push({ node, at, until: at + lasting, drifting, unit });
      }

      function drawMarks(t, reduced) {
        for (let i = marks.length - 1; i >= 0; i--) {
          const mark = marks[i];
          if (t >= mark.until) {
            mark.node.remove();
            marks.splice(i, 1);
            continue;
          }
          const shown = t >= mark.at;
          mark.node.style.display = shown ? '' : 'none';
          if (!shown) continue;
          const look = E.markAt(t - mark.at, mark.until - t, { reduced, drifting: mark.drifting });
          mark.node.style.opacity = String(look.opacity);
          mark.node.style.transform = `translate(-50%, calc(-100% - ${look.rise} * ${mark.unit})) scale(${look.scale}) rotate(-2deg)`;
        }
      }
    }
  }

  // ------------------------------------------------------------ Helpers

  // The direction from a friend's eyes to the target, at full length unless the target is near the face.
  function gazeToward(eyes, target) {
    const dx = target.x - eyes.x, dy = target.y - eyes.y;
    const distance = Math.max(Math.hypot(dx, dy), eyes.width * SOFT_GAZE_RADIUS);
    return [dx / distance, dy / distance];
  }

  // Where an input event happened, in client px, or null for one with no place (a key, a scroll).
  function pointOf(event) {
    const touch = event.touches && event.touches[0];
    if (touch) return { x: touch.clientX, y: touch.clientY };
    return 'clientX' in event ? { x: event.clientX, y: event.clientY } : null;
  }

  // Tells a stroke from a pass: it counts the turns the pointer makes along x, each after at least
  // `distance` px one way, and reports a stroke while `reversals` of them fall within `within` seconds.
  // move(x, t) takes the pointer's x (px) at time t (s) and returns whether a stroke is under way.
  function strokeDetector({ reversals = STROKE.reversals, distance = STROKE.distance, within = STROKE.within } = {}) {
    let start = null, extreme = null, direction = 0, turns = [];
    return {
      move(x, t) {
        if (start === null) {
          start = extreme = x;
          return false;
        }
        if (direction === 0) {
          if (Math.abs(x - start) >= distance) { direction = Math.sign(x - start); extreme = x; }
        } else if ((x - extreme) * direction > 0) extreme = x;
        else if ((extreme - x) * direction >= distance) {
          turns.push(t);
          direction = -direction;
          extreme = x;
        }
        turns = turns.filter(turn => t - turn <= within);
        return turns.length >= reversals;
      },
      reset() {
        start = extreme = null;
        direction = 0;
        turns = [];
      },
    };
  }

  // How long after a wake each of `count` sleepers starts (DOZE): one after another over `spread` seconds, in an order
  // seeded by `seed`, so that no two start in the same frame.
  function wakeSchedule(count, { seed = DOZE.seed, spread = DOZE.stagger } = {}) {
    const random = PF.rng(seed + 1), order = [...Array(count).keys()];
    for (let i = count - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const after = new Array(count);
    order.forEach((index, turn) => { after[index] = count > 1 ? (spread * turn) / (count - 1) : 0; });
    return after;
  }

  // When each of `count` friends grows sleepy and falls asleep, from `start`: one at a time, in a
  // seeded order, spread over DOZE.spread seconds, each asleep about DOZE.asleep seconds later.
  // Returns [{ sleepyAt, asleepAt }] in the friends' order.
  function dozeSchedule(count, start, { seed = DOZE.seed, spread = DOZE.spread, asleep = DOZE.asleep, jitter = DOZE.jitter } = {}) {
    const random = PF.rng(seed), order = [...Array(count).keys()];
    for (let i = count - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const times = new Array(count);
    order.forEach((index, turn) => {
      const sleepyAt = start + (count > 1 ? (spread * turn) / (count - 1) : 0);
      times[index] = { sleepyAt, asleepAt: sleepyAt + asleep + (random() * 2 - 1) * jitter };
    });
    return times;
  }

  // What a screen reader hears once everyone who shows feelings is asleep; anyone who does not (Claude)
  // stays up. Names are written as their owners write them.
  function dozeAnnouncement(asleep, awake = []) {
    if (asleep.length === 1 && !awake.length) return E.describe('asleep', asleep[0]);
    return `${awake.length ? `Everyone but ${listed(awake)}` : 'Everyone'} falls asleep.`;
  }

  // What a screen reader hears when the friends are woken; `of` is how many were dozing.
  function wakeAnnouncement(woken, of) {
    return woken.length === 1 && of === 1 ? `${woken[0]} wakes up.` : 'Everyone wakes up.';
  }

  function listed(names) {
    return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
  }

  // The page's rules for a mark, added once.
  function addStyle() {
    if (typeof document === 'undefined' || document.getElementById('pf-live-style')) return;
    const style = document.createElement('style');
    style.id = 'pf-live-style';
    style.textContent = STYLE;
    document.head.appendChild(style);
  }

  const api = {
    stage, still, keepStill, strokeDetector, dozeSchedule, wakeSchedule, dozeAnnouncement, wakeAnnouncement, gazeToward,
    SHY, STROKE, CURIOUS, DOZE, MARK,
  };
  PF.live = api;
  return api;
});
