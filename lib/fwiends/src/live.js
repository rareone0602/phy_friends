/*
 * Alive on a page: friends that blink, look at the reader's hand, say hi and can be turned round.
 *
 *   PhyFriends.live(element, 'terry')
 *
 * Nothing moves unless something happens: a friend at rest only blinks. The first hi is a hop, the
 * second of a run a turn in the air, and the third is one too many, so it turns shyly away. Dragging
 * across a friend turns it by hand. Where the reader asks for less motion, only the face answers.
 */
(function (PF) {
  'use strict';
  const { clamp, mix, smooth } = PF.space;
  const residents = new Set();
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HI = { hop: 1300, twirl: 1500, shy: 2100 };
  const RUN = 4500; // Milliseconds within which another hi counts as the same run.
  const REACH = 460; // Pixels from which a friend notices the pointer.

  class Resident {
    constructor(host, id) {
      this.host = host; this.id = id;
      this.drawing = new PF.Drawing(host, id);
      this.goal = { yaw: 0, pitch: 0, x: 0, y: 0, stand: 0, spin: 0 };
      this.now = { ...this.goal };
      this.nextBlink = performance.now() + 1500 + Math.random() * 6000;
      this.hi = null; this.count = 0; this.lastHi = -1e9;
      this.listen();
      residents.add(this);
      this.paint();
    }

    listen() {
      const { host } = this;
      let from = null;
      host.addEventListener('pointerdown', (e) => { from = { x: e.clientX, spin: this.goal.spin, moved: false }; });
      host.addEventListener('pointermove', (e) => {
        if (!from || calm()) return;
        const dx = e.clientX - from.x;
        if (Math.abs(dx) > 6) from.moved = true;
        if (from.moved) { this.goal.spin = from.spin + dx * 0.9; this.now.spin = this.goal.spin; wake(); }
      });
      const drop = () => {
        if (from?.moved) { this.now.spin = ((this.now.spin + 180) % 360 + 360) % 360 - 180; this.goal.spin = 0; this.dragged = performance.now(); }
        from = null;
        wake();
      };
      addEventListener('pointerup', drop);
      addEventListener('pointercancel', drop);
      host.addEventListener('click', () => { if (performance.now() - (this.dragged || -1e9) > 80) this.greet(); });
    }

    greet() {
      const now = performance.now();
      if (this.hi && now - this.hi.at < 260) return;
      this.count = now - this.lastHi < RUN ? (this.count % 3) + 1 : 1;
      this.lastHi = now;
      this.hi = { at: now, kind: ['hop', 'twirl', 'shy'][this.count - 1] };
      wake();
    }

    look(x, y) {
      const box = this.host.getBoundingClientRect();
      const dx = x - (box.left + box.width / 2), dy = y - (box.top + box.height * 0.45), far = Math.hypot(dx, dy);
      const heed = 1 - smooth(REACH * 0.6, REACH, far);
      Object.assign(this.goal, {
        yaw: clamp(dx / 7, -26, 26) * heed, pitch: clamp(-dy / 14, -10, 10) * heed,
        x: clamp(dx / 120, -1, 1) * heed, y: clamp(dy / 120, -1, 1) * heed,
      });
    }

    /** Advances to a time and returns whether anything is still moving. */
    step(time, dt) {
      const { now, goal } = this, still = calm();
      let moving = false;
      for (const k of Object.keys(goal)) {
        const want = still && k !== 'x' && k !== 'y' ? 0 : goal[k];
        now[k] = Math.abs(want - now[k]) < 0.01 ? want : mix(now[k], want, 1 - Math.exp(-dt / 110));
        if (now[k] !== want) moving = true;
      }
      let blink = 0;
      if (time > this.nextBlink) {
        const t = (time - this.nextBlink) / 170;
        if (t < 1) blink = Math.sin(t * Math.PI);
        else this.nextBlink = time + 2600 + Math.random() * 5200;
        moving = true;
      }
      const pose = { yaw: now.spin, head: { yaw: now.yaw, pitch: now.pitch }, look: [now.x, now.y], blink: Math.round(blink * 20) / 20 };
      if (this.hi) {
        const t = (time - this.hi.at) / HI[this.hi.kind];
        if (t >= 1) this.hi = null; else Object.assign(pose, this.greeting(this.hi.kind, t, pose, still));
        moving = true;
      }
      this.paint(pose);
      return moving;
    }

    greeting(kind, t, pose, still) {
      const strength = smooth(0, 0.12, t) * (1 - smooth(0.86, 1, t));
      if (kind === 'shy') {
        const away = still ? 0 : -44 * smooth(0, 0.2, t) * (1 - smooth(0.8, 1, t));
        return { feel: 'shy', strength, yaw: pose.yaw + away, look: [t > 0.45 && t < 0.75 ? 1 : -0.6, 0] };
      }
      const feel = { feel: 'happy', strength, look: [0, 0] };
      if (still) return feel;
      const jump = clamp((t - 0.08) / (kind === 'twirl' ? 0.6 : 0.4), 0, 1), up = Math.sin(jump * Math.PI);
      const land = jump === 1 ? Math.max(0, 1 - (t - (kind === 'twirl' ? 0.68 : 0.48)) / 0.14) : 0;
      return {
        ...feel, hop: up * (kind === 'twirl' ? 30 : 20), squash: 0.05 * Math.sin(clamp(land, 0, 1) * Math.PI) + 0.05 * Math.sin(clamp(t / 0.08, 0, 1) * Math.PI),
        ...(kind === 'twirl' && { yaw: pose.yaw + 360 * smooth(0, 1, jump) }),
      };
    }

    paint(pose = {}) {
      const key = JSON.stringify(pose, (_, v) => (typeof v === 'number' ? Math.round(v * 20) / 20 : v));
      if (key !== this.key) { this.key = key; this.drawing.draw(pose); }
    }
  }

  // One clock runs them all. It sleeps until the pointer moves or the next friend is due to blink.
  let frame = 0, timer = 0, last = 0;
  function wake() {
    clearTimeout(timer);
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  function tick(time) {
    const dt = Math.min(60, Math.max(1, time - last));
    last = time;
    frame = 0;
    let moving = false;
    for (const r of residents) if (r.step(time, dt)) moving = true;
    if (moving) frame = requestAnimationFrame(tick);
    else if (residents.size) timer = setTimeout(wake, Math.max(30, Math.min(...[...residents].map((r) => r.nextBlink)) - performance.now()));
  }

  PF.live = function live(host, id) {
    if (!residents.size) {
      addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { for (const r of residents) r.look(e.clientX, e.clientY); wake(); } }, { passive: true });
      document.documentElement.addEventListener('pointerleave', () => { for (const r of residents) Object.assign(r.goal, { yaw: 0, pitch: 0, x: 0, y: 0 }); wake(); });
      const resheet = () => residents.forEach((r) => r.drawing.sheet());
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', resheet);
      addEventListener('resize', resheet);
    }
    const resident = new Resident(host, id);
    wake();
    return resident;
  };
})(globalThis.PhyFriends);
