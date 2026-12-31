/*
 * Alive on a page: friends that blink, look at the reader's hand, say hi and can be turned round.
 *
 *   PhyFriends.live(element, 'terry')
 *   PhyFriends.live(portrait, 'phy', { reach: 4000, announcer, view })   heeds the pointer from further off, tells the
 *                                                 live region what it does, and is framed otherwise (paint.js, VIEW)
 *   PhyFriends.live(rig, 'yuda', { keeps: 2500, holds })  stays as it was turned for so many milliseconds, by hand or by the arrow keys, and has a thing in its paw
 *   friend.play((time) => actor)                  does that, a run say (run.js), for as long as it gives one; `free` in it is how much the friend is its own again,
 *                                                 and `shown` in it is called as the picture is
 *   PhyFriends.live(rig, 'yuda', { painter })     whatever it plays is drawn away from the page (painter.js), on a canvas over its own drawing
 *   friend.leave()                                it is alive no longer
 *
 * Nothing moves unless something happens: a friend at rest only blinks, and left alone for a minute and a half it nods off,
 * until the pointer comes near. A pointer that goes to and fro over its head strokes it, and so does a finger, which turns it if it goes one way. The first hi is a
 * hop, the second of a run a turn in the air, and the third is one too many, so it turns shyly away (Claude, who has no
 * feelings, gets out its laptop, and is neither stroked nor sleepy). Dragging a friend turns it by hand, any way round,
 * while the others hold still; let go of, it spins on, comes round to face us, and is dizzy if it was much. Where the
 * reader asks for less motion, only the face answers.
 */
(function (PF) {
  'use strict';
  const { RAD, clamp, mix, smooth, quat, unturn } = PF.space, { blend, during, layer, whip } = PF.motion;
  const residents = new Set();
  const asked = matchMedia('(prefers-reduced-motion: reduce)'), calm = () => asked.matches;
  const HI = { hop: 1300, twirl: 1500, shy: 2100, laptop: 3600 }; // Milliseconds each takes,
  const SAYS = { hop: ['hops', 'smiles'], twirl: ['twirls', 'smiles'], shy: ['goes shy', 'goes shy'], laptop: ['gets out its laptop and types', 'winks'] }; // and how it is told, moving and still.
  const RUN = 4500; // Milliseconds within which another hi counts as the same run.
  const DIZZY = { after: 600, lasts: 2100 }; // Degrees turned by hand, and milliseconds.
  const STROKE = { from: 190, to: 340, fades: 750 }; // Units rubbed over the head, more than going by it once covers, and the milliseconds in which they are forgotten.
  const RUB = 700; // Milliseconds within which a finger put down on the head turns back, if it is there to stroke.
  const DOZE = { after: 90000, spread: 45000, falls: 4200, perks: 1000 }; // Milliseconds left alone, up to how many more, nodding off, and waking.
  const NOD = PF.motion.track([0, 0], [0.3, 0.62], [0.4, 0.12], [0.55, 0.18], [1, 1]); // How far its head has sunk on the way: it catches itself once.
  const STILL = [1, 0, 0, 0];
  const REACH = 460; // Pixels from which a friend notices the pointer.
  const STEADY = { yaw: 0.15, pitch: 0.15, x: 0.01, y: 0.01 }; // What is less than this from where it looks already, it does not turn to: degrees, and shares of the way its eyes go.
  const STEP = 15; // Degrees that an arrow key turns it.
  const BUDGET = 7; // Milliseconds of a frame for drawing those the reader does not have in hand.
  const AHEAD = [40, 120], MOST = 4, APART = 12; // Milliseconds by which pictures are asked for before they are due, how many at a time, and how long one is after the last.

  /** The pose of whoever plays an actor, when it would be in `pose` of its own accord: at rest, if nothing is said. */
  const played = ({ pose: does, free = 0 }, pose) => ({ ...blend(does, pose, free), blink: pose.blink });
  const idle = (holds) => ({ head: { yaw: 0, pitch: 0 }, look: [0, 0], blink: 0, ...(holds?.arm ? { arms: { L: holds.arm } } : {}) });

  class Resident {
    constructor(host, id, { reach = REACH, announcer = null, view, keeps = 0, holds = null, painter = null } = {}) {
      Object.assign(this, { host, id, reach, announcer, keeps, holds, painter, reel: null, plays: null, took: 0, let: -1e9, ends: new AbortController() }); // `let` is when it was let go of.
      this.hellos = ['hop', 'twirl', PF.specs[id].kind === 'block' ? 'laptop' : 'shy'];
      this.drawing = new PF.Drawing(host, id, { view, holds });
      this.drawing.svg.style.willChange = 'transform'; // A layer of its own: when one friend moves, only that one is rastered again.
      this.house = PF.specs[id].kind !== 'block';
      this.goal = { yaw: 0, pitch: 0, x: 0, y: 0, smile: 0, warm: 0, side: 0 }; // Where it looks, how it smiles, and a hand on its head: how much of one, and on which side.
      this.now = { ...this.goal };
      this.q = STILL; this.spin = [0, 0, 0]; this.turned = 0; // Turned by hand: how, how fast (degrees a millisecond) and how far in all.
      this.nextBlink = performance.now() + 1500 + Math.random() * 6000;
      this.hi = null; this.count = 0; this.lastHi = -1e9;
      this.rubbed = 0; this.left = performance.now(); this.lag = Math.random() * DOZE.spread; this.dozes = null; this.woke = -1e9; this.sunk = 0; // Left alone since, asleep since, awake since, and how far its head has sunk.
      this.listen();
      this.pose = {}; this.drawn = 0; this.seen = true;
      sight.observe(host);
      residents.add(this);
      this.paint();
    }

    /** Whether the reader has turned or greeted it, or it plays, so that it must be drawn in every frame. */
    get inHand() { return this.plays || this.reel || this.held || this.q !== STILL || Boolean(this.hi); }
    /** How long it has waited to be drawn. */
    waited(time) { return this.inHand ? Infinity : time - this.drawn; }
    /** When it moves next by itself: at a blink, or when it has been left as it was turned for long enough. */
    get due() { return this.q === STILL ? this.nextBlink : Math.min(this.nextBlink, this.let + this.keeps); }

    leave() { this.ends.abort(); residents.delete(this); this.reel?.pictures.forEach(({ picture }) => picture.close()); this.reel = null; sight.unobserve(this.host); this.breathing?.cancel(); this.host.innerHTML = ''; }

    listen() {
      const { host, ends: { signal } } = this;
      host.addEventListener('click', () => { if (performance.now() - (this.dragged || -1e9) > 80) this.greet(); }, { signal });
      host.addEventListener('keydown', (e) => {
        const way = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }[e.key];
        if (way && this.keeps && !calm()) { this.stir(); this.spin = [0, 0, 0]; this.q = quat.dragged(this.q, ...way); this.let = performance.now(); wake(); } else if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        if (!way && !e.repeat) this.greet();
      }, { signal });
      this.handle();
    }

    /** Lets it be turned by hand. */
    handle() {
      const { host, ends: { signal } } = this;
      let from = null;
      host.style.touchAction = 'pan-y'; // A finger that moves across turns the friend, and one that moves down scrolls the page, unless the page itself is held still.
      host.addEventListener('pointerdown', (e) => { if (!e.button) from = { x: e.clientX, y: e.clientY, time: e.timeStamp, id: e.pointerId, way: [0, 0], rubs: e.pointerType === 'touch' && this.house && this.over(e.clientX, e.clientY) ? e.timeStamp + RUB : 0 }; }, { signal });
      addEventListener('pointermove', (e) => {
        if (from?.id !== e.pointerId) return;
        if (this.rubs) { this.feel(e.clientX, e.clientY); wake(); return; }
        if (calm()) return;
        const dx = e.clientX - from.x, dy = e.clientY - from.y, far = Math.hypot(dx, dy) * 0.9;
        if (!this.held && far < 6) return;
        if (e.timeStamp < from.rubs && dx * from.way[0] + dy * from.way[1] < -4) { this.held = false; this.rubs = true; this.let = -1e9; this.spin = [0, 0, 0]; this.rubbed = STROKE.from; return; }
        this.held = true;
        this.stir();
        const axis = [-dy, dx, 0], dt = Math.max(8, e.timeStamp - from.time);
        if (far) this.q = quat.dragged(this.q, dx, dy, 0.9);
        this.spin = this.spin.map((v, i) => mix(v, (axis[i] * 0.9) / dt, 0.5));
        this.turned += far;
        from = { ...from, x: e.clientX, y: e.clientY, time: e.timeStamp, way: [dx, dy] };
        wake();
      }, { passive: true, signal });
      const drop = (e) => {
        if (from?.id !== e.pointerId) return;
        if (this.held || this.rubs) this.dragged = performance.now();
        if (this.held) { this.let = this.dragged; if (this.turned > DIZZY.after) { this.reels = this.dragged; this.let = -1e9; } } // Dizzy, it comes round at once.
        from = this.hand = null; this.held = this.rubs = false; this.turned = 0; this.goal.side = 0;
        wake();
      };
      addEventListener('pointerup', drop, { signal });
      addEventListener('pointercancel', drop, { signal });
    }

    /** It looks at an element, its person's credit, say, and smiles while that is pointed at or focused. Claude smiles only to greet. */
    attend(element) {
      const start = () => { this.stir(); this.look(...middle(element.getBoundingClientRect(), 0.5), 1); this.goal.smile = PF.specs[this.id].kind === 'block' ? 0 : 1; this.fond = element; wake(); };
      const stop = () => { if (this.fond !== element) return; this.fond = null; this.rest(); wake(); };
      const until = { signal: this.ends.signal };
      element.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') start(); }, until);
      element.addEventListener('pointerleave', stop, until);
      element.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) start(); }, until);
      element.addEventListener('focusout', stop, until);
    }

    rest() { if (!this.fond) for (const k of Object.keys(this.goal)) this.goal[k] = 0; }

    play(act) {
      this.plays = act; this.drawing.holds = this.holds;
      if (act && this.painter) { this.reel?.pictures.forEach(({ picture }) => picture.close()); this.reel = { ahead: clamp(2 * this.painter.took, ...AHEAD), canvas: this.reel?.canvas || null, pictures: [], asked: 0, last: -1e9, at: -1e9 }; }
      wake();
    }

    /** How a painter is to draw it: as large as its own drawing, on the sheet that is up. */
    framed() { const { svg, view, holds } = this.drawing; return { view, scale: Math.round(svg.clientWidth * this.painter.dots) / view[2], dark: matchMedia('(prefers-color-scheme: dark)').matches, holds }; }

    /**
     * What it plays, as pictures: each is asked for a little before it is due, and shown when it is, with whatever goes with it (`shown`: where the friend is by then). One that comes late gives way
     * to the next, so that a slow machine shows fewer, each in its place. The friend's own drawing is out of sight meanwhile, and costs nothing.
     */
    film(time, does) {
      const { reel, drawing: { svg }, painter, id, host } = this, due = time + reel.ahead; if (does) reel.does = does;
      if (does && reel.asked < MOST && due - reel.last >= APART) {
        reel.asked++; reel.last = due;
        painter.paint(id, this.pose, this.framed()).then((picture) => {
          reel.asked--;
          if (this.reel !== reel || due < reel.at) { picture.close(); return; }
          reel.pictures.push({ due, picture, shown: does.shown }); reel.pictures.sort((a, b) => a.due - b.due); wake();
        }, () => { reel.asked--; });
      }
      let next = null;
      while (reel.pictures[0]?.due <= time + 4) { next?.picture.close(); next = reel.pictures.shift(); }
      if (next) {
        const { picture } = next, { width, height } = picture, canvas = (reel.canvas ||= host.appendChild(Object.assign(document.createElement('canvas'), { ariaHidden: true })));
        if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
        const pen = canvas.getContext('2d'); pen.clearRect(0, 0, width, height); pen.drawImage(picture, 0, 0); picture.close();
        svg.style.visibility = 'hidden'; reel.at = next.due; next.shown?.();
      }
      if (this.plays || reel.asked || reel.pictures.length) return;
      this.reel = null; this.key = null; this.paint(); reel.canvas?.remove(); svg.style.visibility = ''; reel.does?.shown?.(); // The last of them may have come too late to be seen, and that is where the friend is now.
    }

    /** Shows the friend's construction over it, or no longer. */
    trace(on) { this.drawing.trace(on); this.key = null; wake(); }

    greet() {
      const now = performance.now();
      if (this.hi && now - this.hi.at < 260) return;
      this.let = -1e9; // It comes round to answer.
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
      this.hand = this.over(x, y);
      if (!this.hand) return;
      const [u, v] = this.hand;
      if (was) this.rubbed = Math.min(STROKE.to * 1.3, this.rubbed + Math.hypot(u - was[0], v - was[1]) * (this.rubs ? 2 : 1)); // A finger goes over less of it than a pointer does.
      this.goal.side = u / 90;
    }

    /** Where on its head a place on the page is, in units from the middle of it, or null. */
    over(x, y) {
      const { view, at: { head, crown }, svg } = this.drawing, on = svg.getBoundingClientRect(), unit = on.width / view[2];
      const [u, v] = [(x - on.left) / unit + view[0] - head[0], (y - on.top) / unit + view[1] - head[1]];
      return Math.abs(u) > 90 || v > 8 || v < crown[1] - head[1] - 45 ? null : [u, v];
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
      if (!this.house || still) this.stir();
      if (this.drowse(time, dt)) moving = true;
      const perk = during(time - this.woke, 60, DOZE.perks, 200);
      let pose = { ...this.loose(), head: { yaw: now.yaw, pitch: now.pitch - 5 * this.sunk }, look: [now.x, now.y], blink: Math.round(blink * 20) / 20 };
      if (now.warm > 0.02 && !still) { // The head leans into the hand, the ear under it gives and the other perks up, and the tail waves.
        const k = now.warm, sway = 4 * Math.sin(time / 230), lean = now.side * k, ear = (side) => [k * (sway * side + 12 * Math.max(0, now.side * side) - 3), 0];
        pose = layer(pose, { head: { yaw: 5 * lean, roll: 6 * lean + 0.4 * k * sway }, tail: { wave: 10 * k, phase: time / 1150 } });
        pose.ears = { L: ear(1), R: ear(-1) };
        moving = true;
      }
      if (this.drawing.holds?.arm) pose.arms = { L: this.drawing.holds.arm };
      const felt = [['pleased', now.smile * (1 - now.warm)], ['warm', now.warm], ['sleepy', this.sunk], ['curious', perk]].filter(([, k]) => k > 0.02);
      if (felt.length) Object.assign(pose, { feel: felt, mark: { k: 0 } });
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
      const does = this.plays?.(time + (this.reel?.ahead ?? 0));
      if (does) {
        pose = played(does, pose); moving = true;
        if (does.holds) this.drawing.holds = does.holds;
      } else if (this.plays) { this.plays = null; this.drawing.holds = this.holds; }
      this.pose = pose;
      this.does = does;
      if (this.reel) moving = true;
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
      if (performance.now() - this.let < this.keeps) return speed > 1e-3;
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

    paint(time) {
      if (this.reel) { this.film(time, this.does); return; }
      const key = JSON.stringify(this.pose, (_, v) => (typeof v === 'number' ? Math.round(v * 20) / 20 : v));
      if (key !== this.key) { this.key = key; this.drawn = performance.now(); this.drawing.draw(this.pose); this.took = mix(this.took || performance.now() - this.drawn, performance.now() - this.drawn, 0.3); }
      this.does?.shown?.();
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

  // One clock runs them all. It sleeps until the pointer moves or the next friend is due to blink.
  let frame = 0, timer = 0, last = 0, slow = false, heard = false;
  function wake() {
    clearTimeout(timer);
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  function tick(time) {
    const dt = Math.min(60, Math.max(1, time - last));
    last = time;
    frame = 0;
    let moving = false;
    const seen = [...residents].filter((r) => r.seen || r.plays || r.reel); // Whoever comes running is out of sight at first.
    for (const r of seen) if (r.step(time, dt)) moving = true;
    // Those the reader has in hand come first; the others take turns, as many in a frame as there is time for, and on a
    // slow machine, where one drawing overruns that, in every other frame.
    const from = performance.now(), budget = slow ? 0 : BUDGET;
    for (const r of seen.slice().sort((a, b) => b.waited(from) - a.waited(from) || 0)) {
      if (!r.inHand && performance.now() - from >= budget) { moving = true; break; }
      r.paint(time);
    }
    slow = !slow && performance.now() - from > 2 * BUDGET;
    if (moving) frame = requestAnimationFrame(tick);
    else if (seen.some((r) => r.dozes === null)) timer = setTimeout(wake, Math.max(30, Math.min(...seen.map((r) => r.due)) - performance.now()));
  }

  PF.live = function live(host, id, options) {
    if (!heard) {
      heard = true;
      addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { if (![...residents].some((r) => r.held)) for (const r of residents) { r.look(e.clientX, e.clientY); if (r.house && r.seen) r.feel(e.clientX, e.clientY); } wake(); } }, { passive: true });
      document.documentElement.addEventListener('pointerleave', () => { for (const r of residents) r.rest(); wake(); });
      const resheet = () => residents.forEach((r) => r.drawing.sheet());
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', resheet);
      addEventListener('resize', resheet);
    }
    const resident = new Resident(host, id, options);
    wake();
    return resident;
  };

  Object.assign(PF.live, { played, idle, greeting, HI, DOZE, calm, wake, tell });
})(globalThis.PhyFriends);
