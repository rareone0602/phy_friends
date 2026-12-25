/*
 * Alive on a page: friends that blink, look at the reader's hand, say hi and can be turned round.
 *
 *   PhyFriends.live(element, 'terry')
 *   PhyFriends.live(portrait, 'phy', { reach: 4000, announcer, view })   heeds the pointer from further off, tells the
 *                                                 live region what it does, and is framed otherwise (paint.js, VIEW)
 *   PhyFriends.live(button, 'yuda', { act, hi })  takes part in something the page has going on (wave.js)
 *
 * Nothing moves unless something happens: a friend at rest only blinks, and left alone for a minute and a half it nods off,
 * until the pointer or the wave comes near. A pointer that goes to and fro over its head strokes it. The first hi is a
 * hop, the second of a run a turn in the air, and the third is one too many, so it turns shyly away (Claude, who has no
 * feelings, gets out its laptop, and is neither stroked nor sleepy). Dragging a friend turns it by hand, any way round,
 * while the others hold still; let go of, it spins on, comes round to face us, and is dizzy if it was much. Where the
 * reader asks for less motion, by the system or by a page's "keep still" (`live.keepStill(checkbox)`), only the face answers.
 *
 * A friend that acts has its pose from `act()`, and looks, blinks and smiles in what that leaves of its attention.
 * It is not turned by hand, and a page may have a hi of its own for it.
 */
(function (PF) {
  'use strict';
  const { RAD, clamp, mix, smooth, quat, unturn } = PF.space, { during, layer, whip } = PF.motion;
  const residents = new Set();
  const asked = matchMedia('(prefers-reduced-motion: reduce)'), KEY = 'phy-friends-still';
  let chosen = null; // The reader's own choice, kept on this device.
  try { chosen = localStorage.getItem(KEY); } catch { /* Without storage the system's setting decides. */ }
  const calm = () => (chosen === null ? asked.matches : chosen === '1');
  const HI = { hop: 1300, twirl: 1500, shy: 2100, laptop: 3600 }; // Milliseconds each takes,
  const SAYS = { hop: ['hops', 'smiles'], twirl: ['twirls', 'smiles'], shy: ['goes shy', 'goes shy'], laptop: ['gets out its laptop and types', 'winks'] }; // and how it is told, moving and still.
  const RUN = 4500; // Milliseconds within which another hi counts as the same run.
  const DIZZY = { after: 600, lasts: 1500 }; // Degrees turned by hand, and milliseconds.
  const STROKE = { from: 190, to: 340, fades: 750 }; // Units rubbed over the head, more than going by it once covers, and the milliseconds in which they are forgotten.
  const DOZE = { after: 90000, spread: 45000, falls: 4200, perks: 1000 }; // Milliseconds left alone, up to how many more, nodding off, and waking.
  const NOD = PF.motion.track([0, 0], [0.3, 0.62], [0.4, 0.12], [0.55, 0.18], [1, 1]); // How far its head has sunk on the way: it catches itself once.
  const STILL = [1, 0, 0, 0];
  const REACH = 460; // Pixels from which a friend notices the pointer.
  const STEADY = { yaw: 0.15, pitch: 0.15, x: 0.01, y: 0.01 }; // What is less than this from where it looks already, it does not turn to: degrees, and shares of the way its eyes go.
  const BUDGET = 7; // Milliseconds of a frame for drawing those the reader does not have in hand.

  class Resident {
    constructor(host, id, { reach = REACH, announcer = null, view, act = null, hi = null } = {}) {
      Object.assign(this, { host, id, reach, announcer, act, answer: hi });
      this.hellos = ['hop', 'twirl', PF.specs[id].kind === 'block' ? 'laptop' : 'shy'];
      this.drawing = new PF.Drawing(host, id, { view });
      this.drawing.svg.style.willChange = 'transform'; // A layer of its own: when one friend moves, only that one is rastered again.
      this.house = PF.specs[id].kind !== 'block';
      this.goal = { yaw: 0, pitch: 0, x: 0, y: 0, smile: 0, warm: 0, side: 0 }; // Where it looks, how it smiles, and a hand on its head: how much of one, and on which side.
      this.now = { ...this.goal };
      this.q = STILL; this.spin = [0, 0, 0]; this.turned = 0; // Turned by hand: how, how fast (degrees a millisecond) and how far in all.
      this.nextBlink = performance.now() + 1500 + Math.random() * 6000;
      this.hi = null; this.count = 0; this.lastHi = -1e9;
      this.rubbed = 0; this.left = performance.now(); this.lag = Math.random() * DOZE.spread; this.dozes = null; this.woke = -1e9; this.sunk = 0; // Left alone since, asleep since, awake since, and how far its head has sunk.
      this.listen();
      this.pose = {}; this.drawn = 0; this.seen = true; this.share = 0;
      sight.observe(host);
      residents.add(this);
      this.paint();
    }

    /** Whether the reader has turned or greeted it, so that it must be drawn in every frame. */
    get inHand() { return this.held || this.q !== STILL || Boolean(this.hi); }
    /** How long it has waited to be drawn: a friend that acts waits four times as long as one that only looks. */
    waited(time) { return this.inHand ? Infinity : (time - this.drawn) * (this.share > 0 ? 4 : 1); }

    listen() {
      const { host } = this;
      host.addEventListener('click', () => { if (performance.now() - (this.dragged || -1e9) > 80) this.hello(); });
      if (host.tagName !== 'BUTTON') host.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        if (!e.repeat) this.hello();
      });
      if (!this.act) this.handle();
    }

    /** Lets it be turned by hand. */
    handle() {
      const { host } = this;
      let from = null;
      host.style.touchAction = 'pan-y'; // A finger that moves across turns the friend, and one that moves down scrolls the page.
      host.addEventListener('pointerdown', (e) => { from = { x: e.clientX, y: e.clientY, time: e.timeStamp }; });
      addEventListener('pointermove', (e) => {
        if (!from || calm()) return;
        const dx = e.clientX - from.x, dy = e.clientY - from.y, far = Math.hypot(dx, dy) * 0.9;
        if (!this.held && far < 6) return;
        this.held = true;
        this.stir();
        const axis = [-dy, dx, 0], dt = Math.max(8, e.timeStamp - from.time);
        if (far) this.q = quat.mul(quat.about(axis, far), this.q);
        this.spin = this.spin.map((v, i) => mix(v, (axis[i] * 0.9) / dt, 0.5));
        this.turned += far;
        from = { x: e.clientX, y: e.clientY, time: e.timeStamp };
        wake();
      }, { passive: true });
      const drop = () => {
        if (this.held) {
          this.dragged = performance.now();
          if (this.turned > DIZZY.after) this.reels = this.dragged;
        }
        from = null; this.held = false; this.turned = 0;
        wake();
      };
      addEventListener('pointerup', drop);
      addEventListener('pointercancel', drop);
    }

    /** Answers the reader's hi: as the page has it, or with a greeting. Kept still, it has its face alone to answer with. */
    hello() { if (this.answer && !calm()) this.answer(this); else this.greet(); }

    /** It looks at an element, its person's credit, say, and smiles while that is pointed at or focused. Claude smiles only to greet. */
    attend(element) {
      const start = () => { this.stir(); this.look(...middle(element.getBoundingClientRect(), 0.5), 1); this.goal.smile = PF.specs[this.id].kind === 'block' ? 0 : 1; this.fond = element; wake(); };
      const stop = () => { if (this.fond !== element) return; this.fond = null; this.rest(); wake(); };
      element.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') start(); });
      element.addEventListener('pointerleave', stop);
      element.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) start(); });
      element.addEventListener('focusout', stop);
    }

    rest() { if (!this.fond) for (const k of Object.keys(this.goal)) this.goal[k] = 0; }

    /** Shows the friend's construction over it, or no longer. */
    trace(on) { this.drawing.trace(on); this.key = null; wake(); }

    greet() {
      const now = performance.now();
      if (this.hi && now - this.hi.at < 260) return;
      this.count = now - this.lastHi < RUN ? (this.count % 3) + 1 : 1;
      this.lastHi = now;
      this.stir();
      this.hi = { at: now, kind: this.hellos[this.count - 1] };
      if (this.announcer) tell(this.announcer, `${PF.cast.friends[this.id].name} ${SAYS[this.hi.kind][calm() ? 1 : 0]}.`);
      wake();
    }

    /** Something has come near it. It wakes with a start if it was asleep. */
    stir() {
      this.left = performance.now();
      if (this.dozes === null) return;
      this.dozes = null; this.woke = this.left; this.nextBlink = this.left + 600;
      this.breathing?.cancel(); this.breathing = null;
      wake();
    }

    /** The pointer is at a place on the page: near it, or on its head, which going to and fro strokes. */
    feel(x, y) {
      const box = this.host.getBoundingClientRect(), [cx, cy] = middle(box, 0.45);
      if (Math.hypot(x - cx, y - cy) < this.reach) this.stir();
      const was = this.hand;
      this.hand = null;
      if (this.held || x < box.left || x > box.right || y > box.bottom || y < box.top - box.height) return; // A friend that leaps is above its place.
      const { view, at: { head, crown }, svg } = this.drawing, on = svg.getBoundingClientRect(), unit = on.width / view[2];
      const [u, v] = [(x - on.left) / unit + view[0] - head[0], (y - on.top) / unit + view[1] - head[1]];
      if (Math.abs(u) > 90 || v > 8 || v < crown[1] - head[1] - 45) return;
      this.hand = [u, v];
      if (was) this.rubbed = Math.min(STROKE.to * 1.3, this.rubbed + Math.hypot(u - was[0], v - was[1]));
      this.goal.side = u / 90;
    }

    look(x, y, all = 0) {
      const [cx, cy] = middle(this.host.getBoundingClientRect(), 0.45), dx = x - cx, dy = y - cy;
      const heed = Math.max(all, 1 - smooth(this.reach * 0.6, this.reach, Math.hypot(dx, dy)));
      this.aim({
        yaw: clamp(dx / 7, -26, 26) * heed, pitch: clamp(-dy / 14, -10, 10) * heed,
        x: clamp(dx / 120, -1, 1) * heed, y: clamp(dy / 120, -1, 1) * heed,
      });
    }

    /** Where its head turns (`yaw`, `pitch`) and its eyes (`x`, `y`), unless something it is fond of has them. */
    aim(goal) { if (!this.fond && Object.keys(STEADY).some((k) => Math.abs(goal[k] - this.goal[k]) >= STEADY[k])) Object.assign(this.goal, goal); }

    /** Advances to a time and returns whether anything is still moving. */
    step(time, dt) {
      const { now, goal } = this, still = calm();
      let moving = false;
      this.rubbed *= Math.exp(-dt / STROKE.fades);
      goal.warm = smooth(STROKE.from, STROKE.to, this.rubbed);
      for (const k of Object.keys(goal)) {
        const want = still && (k === 'yaw' || k === 'pitch') ? 0 : goal[k];
        now[k] = Math.abs(want - now[k]) < 0.01 ? want : mix(now[k], want, 1 - Math.exp(-dt / (k === 'x' || k === 'y' ? 60 : k === 'warm' ? 220 : 130))); // The eyes go first, then the head.
        if (now[k] !== want) moving = true;
      }
      let blink = 0;
      if (time > this.nextBlink) {
        const t = (time - this.nextBlink) / 170;
        if (t < 1) blink = Math.sin(t * Math.PI);
        else this.nextBlink = time + 2600 + Math.random() * 5200;
        moving = true;
      }
      if (this.turning(dt)) moving = true;
      const act = this.act?.() || {}, { share = 0, rise = 0, ...part } = act, free = 1 - share;
      this.share = share; this.rise = rise;
      if (share || !this.house || still) this.stir();
      if (this.drowse(time, dt)) moving = true;
      const perk = free * during(time - this.woke, 60, DOZE.perks, 200);
      let pose = { ...this.loose(), ...part, head: { yaw: now.yaw * free, pitch: now.pitch * free - 5 * this.sunk }, look: part.look || [now.x, now.y], blink: Math.round(blink * 20) / 20 };
      if (now.warm > 0.02 && !still) { // The head leans into the hand, the ear under it gives and the other perks up, and the tail waves.
        const k = now.warm, sway = 4 * Math.sin(time / 230), lean = now.side * k, ear = (side) => [k * (sway * side + 12 * Math.max(0, now.side * side) - 3), 0];
        pose = layer(pose, { head: { yaw: 5 * lean, roll: 6 * lean + 0.4 * k * sway }, tail: { wave: 10 * k, phase: time / 1150, floor: rise } });
        pose.ears = { L: ear(1), R: ear(-1) };
        moving = true;
      }
      const felt = [['pleased', now.smile * (1 - now.warm)], ['warm', now.warm], ['sleepy', this.sunk], ['curious', perk]].filter(([, k]) => k > 0.02);
      if (felt.length) { // Over what it feels about what it does.
        const rest = 1 - Math.max(...felt.map(([, k]) => k));
        Object.assign(pose, { feel: [...(part.feel || []).map(([feel, k]) => [feel, k * rest]), ...felt], mark: { k: 0 } });
      }
      const reeling = (time - this.reels) / DIZZY.lasts;
      if (reeling < 1) {
        const k = smooth(0, 0.1, reeling) * (1 - smooth(0.8, 1, reeling)), w = reeling * 13;
        Object.assign(pose, { feel: 'dizzy', strength: k, mark: {}, lean: { roll: 6 * k * Math.sin(w) } });
        pose.head = { yaw: 12 * k * Math.cos(w), roll: 12 * k * Math.sin(w) };
        moving = true;
      } else if (this.hi) {
        const t = (time - this.hi.at) / HI[this.hi.kind];
        if (t >= 1) this.hi = null; else Object.assign(pose, { mark: {} }, greeting(this.hi.kind, t, still));
        const proud = this.hi?.kind === 'twirl' && this.house && !still ? smooth(0.7, 0.78, t) : 0; // Of a turn, once it has landed.
        if (proud) pose.feel = [['happy', pose.strength * (1 - proud)], ['proud', pose.strength * proud]];
        moving = true;
      }
      this.pose = pose;
      return moving;
    }

    /** Nods off once it has been left alone for long enough, at a blink, and breathes. Returns whether its head is moving. */
    drowse(time, dt) {
      if (this.dozes === null) {
        this.sunk = this.sunk > 0.02 ? this.sunk * Math.exp(-dt / 60) : 0;
        const busy = this.fond || this.held || this.hi || this.q !== STILL || this.now.warm;
        if (!busy && time > this.nextBlink && time - this.left > DOZE.after + this.lag) this.dozes = time;
        return time - this.woke < DOZE.perks;
      }
      const t = (time - this.dozes) / DOZE.falls;
      this.sunk = NOD(t);
      this.nextBlink = Infinity;
      if (t < 1) return true;
      // The picture itself rises and falls, so that nothing is drawn while it sleeps.
      this.breathing ||= this.drawing.svg.animate({ scale: ['1 1', '1.004 1.016'] }, { duration: 2100, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
      return false;
    }

    /** Lets a friend spun by hand spin on and come round to face us. Returns whether it is still turned. */
    turning(dt) {
      if (this.held) { this.spin = this.spin.map((v) => v * Math.exp(-dt / 90)); return true; }
      if (this.q === STILL) return false;
      const speed = Math.hypot(...this.spin);
      if (speed > 1e-4) this.q = quat.mul(quat.about(this.spin, speed * dt), this.q);
      this.spin = this.spin.map((v) => v * Math.exp(-dt / 320));
      this.q = quat.slerp(this.q, STILL, 1 - Math.exp((-dt / 200) * (1 - smooth(0.1, 0.8, speed))));
      if (speed < 0.01 && Math.hypot(...quat.log(this.q)) < 0.3) { this.q = STILL; this.spin = [0, 0, 0]; }
      return true;
    }

    /** The turn by hand as a pose, with the ears and the tail behind it. */
    loose() {
      if (this.q === STILL) return {};
      const spin = unturn(quat.rows(this.q), this.spin).map((v) => v * 1000 * RAD);
      const { ears, tail } = PF.motion.trail([0, 0, 0], spin), whips = 16 * Math.tanh(Math.hypot(...spin) / 5);
      return { q: this.q, ears, tail: { ...tail, wave: whips, phase: performance.now() / 600 } };
    }

    /** Puts it at its height, which takes no drawing. */
    lift() { if (this.rise !== this.up) this.drawing.svg.style.transform = (this.up = this.rise) ? `translateY(${((-100 * this.rise) / this.drawing.view[3]).toFixed(2)}%)` : ''; }

    paint() {
      const key = JSON.stringify(this.pose, (_, v) => (typeof v === 'number' ? Math.round(v * 20) / 20 : v));
      if (key !== this.key) { this.key = key; this.drawn = performance.now(); this.drawing.draw(this.pose); }
    }
  }

  // A friend out of sight does nothing, until it comes back into it.
  const sight = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) for (const r of residents) if (r.host === target) { r.seen = isIntersecting; r.stir(); }
    wake();
  }, { rootMargin: '80px' });

  const middle = (box, down) => [box.left + box.width / 2, box.top + box.height * down];
  /** Says something in a live region, which is emptied first, so that the same words twice are read twice. */
  function tell(region, words) {
    region.textContent = '';
    setTimeout(() => { region.textContent = words; }, 60);
  }

  /** A greeting of a kind (hop, twirl, shy or laptop) as a pose, at `t` from 0 to 1 of its time. Kept still, only the face answers. */
  function greeting(kind, t, still = false) {
    const strength = smooth(0, 0.12, t) * (1 - smooth(0.86, 1, t));
    const leap = (from, to, height) => height * Math.sin(clamp((t - from) / (to - from), 0, 1) * Math.PI);
    if (kind === 'shy') {
      const away = still ? 0 : -44 * smooth(0, 0.2, t) * (1 - smooth(0.8, 1, t));
      return { feel: 'shy', strength, yaw: away, look: [t > 0.45 && t < 0.75 ? 1 : -0.6, 0] };
    }
    if (kind === 'laptop') { // It winks, hops round to sit side-on, types, folds the laptop away and hops back.
      if (still) return { wink: during(t, 0, 0.4, 0.05), look: [0, 0] };
      const types = during(t, 0.32, 0.76, 0.02), beat = Math.sin(t * 95);
      return {
        wink: during(t, 0.01, 0.13, 0.03), yaw: 62 * (smooth(0.14, 0.24, t) - smooth(0.86, 0.96, t)), hop: leap(0.14, 0.24, 18) + leap(0.86, 0.96, 18),
        laptop: smooth(0.2, 0.32, t) * (1 - smooth(0.76, 0.86, t)), look: [0, 0.9 * during(t, 0.24, 0.84, 0.04)],
        arms: { L: 16 * types * beat, R: -16 * types * beat }, squash: 0.012 * types * Math.abs(beat),
      };
    }
    const feel = { feel: 'happy', strength, look: [0, 0] };
    if (still) return feel;
    const twirls = kind === 'twirl', lands = twirls ? 0.68 : 0.48;
    const jump = clamp((t - 0.08) / (lands - 0.08), 0, 1), hop = Math.sin(jump * Math.PI) * (twirls ? 30 : 20);
    const land = jump === 1 ? Math.max(0, 1 - (t - lands) / 0.14) : 0;
    return {
      ...feel, tail: { ...whip(((t - 0.12) * HI[kind]) / 1000, { fades: HI[kind] / 2600 }), floor: hop }, hop, squash: 0.05 * Math.sin(clamp(land, 0, 1) * Math.PI) + 0.05 * Math.sin(clamp(t / 0.08, 0, 1) * Math.PI),
      ...(twirls && { yaw: 360 * smooth(0, 1, jump) }),
    };
  }

  // One clock runs them all, and whatever a page has them do. It sleeps until the pointer moves or the next friend is due to blink.
  let frame = 0, timer = 0, last = 0, slow = false;
  const runs = new Set();
  function wake() {
    clearTimeout(timer);
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  function tick(time) {
    const dt = Math.min(60, Math.max(1, time - last));
    last = time;
    frame = 0;
    let moving = false;
    for (const run of runs) if (run(time, dt)) moving = true;
    const seen = [...residents].filter((r) => r.seen);
    for (const r of seen) { if (r.step(time, dt)) moving = true; r.lift(); }
    // Those the reader has in hand come first; the others take turns, as many in a frame as there is time for, and on a
    // slow machine, where one drawing overruns that, in every other frame.
    const from = performance.now(), budget = slow ? 0 : BUDGET;
    for (const r of seen.slice().sort((a, b) => b.waited(from) - a.waited(from) || 0)) {
      if (!r.inHand && performance.now() - from >= budget) { moving = true; break; }
      r.paint();
    }
    slow = !slow && performance.now() - from > 2 * BUDGET;
    if (moving) frame = requestAnimationFrame(tick);
    else if (seen.some((r) => r.dozes === null)) timer = setTimeout(wake, Math.max(30, Math.min(...seen.map((r) => r.nextBlink)) - performance.now()));
  }

  PF.live = function live(host, id, options) {
    if (!residents.size) {
      addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { if (![...residents].some((r) => r.held)) for (const r of residents) { if (!r.act) r.look(e.clientX, e.clientY); if (r.house && r.seen) r.feel(e.clientX, e.clientY); } wake(); } }, { passive: true });
      document.documentElement.addEventListener('pointerleave', () => { for (const r of residents) if (!r.act) r.rest(); wake(); });
      const resheet = () => residents.forEach((r) => r.drawing.sheet());
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', resheet);
      addEventListener('resize', resheet);
    }
    const resident = new Resident(host, id, options);
    wake();
    return resident;
  };

  /** Makes a checkbox the reader's "keep still", which stands on this device over what the system asks for. */
  PF.live.keepStill = (checkbox) => {
    const show = () => { checkbox.checked = calm(); };
    checkbox.addEventListener('change', () => {
      chosen = checkbox.checked ? '1' : '0';
      try { localStorage.setItem(KEY, chosen); } catch { /* It holds for this visit. */ }
      wake();
    });
    asked.addEventListener('change', () => { show(); wake(); });
    show();
  };
  /** Has the clock call `run(time, dt)`, in milliseconds, before each frame's drawing, for as long as it returns true. */
  PF.live.run = (run) => { runs.add(run); wake(); };
  Object.assign(PF.live, { greeting, HI, DOZE, calm, wake, tell });
})(globalThis.PhyFriends);
