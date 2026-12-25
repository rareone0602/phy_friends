/*
 * A Mexican wave: one leap, shared out along a line of friends, a moment each.
 *
 *   PhyFriends.leap(u)                          the leap `u` places after the crest has passed (before it, u < 0)
 *   const wave = PhyFriends.wave(hosts, ids);   friends alive in their elements, one after another in a ring
 *   wave.go(7)                                  the crest runs along the line to a friend, the nearer way round
 *   wave.round(7)                               it goes from there all the way round and back
 *
 * The leap is a function of the place alone and keeps nothing, so a wave that stops leaves everybody at the
 * moment they had come to, in the air if need be, and a wave that runs back takes the leap back. It stops only
 * at a whole number of places, where every friend shows its face: the back of the turn falls between two places
 * and is only ever seen going by. Everybody looks at the crest, and whoever is at it looks at the reader. Past
 * the last friend the wave is out of sight for a few places, on the far side of the ring, before the first has it.
 */
(function (PF) {
  'use strict';
  const { clamp, mix, smooth, RAD } = PF.space;
  const UP = 2.15; // Places on either side of the crest at which the feet leave the ground and come back to it.
  const HIGH = 60; // How high the feet are at the crest, in head units,
  const LEGS = PF.GROUND.stand - PF.GROUND.sit; // over what a friend gains by standing up.
  const HANDS = [103, 4, 12]; // Where the hands are thrown up to, clear of the cheeks.
  const ENDS = 4; // Places from the crest beyond which nobody has begun, or everybody is done.
  const BEHIND = 5; // Places on the far side of the ring, where nobody sits.
  const PACE = { round: 7, go: 11 }; // Places a second, at the most: sent round, and running to where it is wanted.

  /** How high the feet are at `u`. */
  const height = (u) => HIGH * Math.max(0, 1 - (u / UP) ** 2);
  const turned = (u) => -360 * smooth(-2.4, -0.6, u);
  /** How much of a friend's attention the leap has, from 0 to 1. The rest is for looking about. */
  const heeds = (u) => smooth(-3.4, -2.3, u) * (1 - smooth(2.4, 3.6, u));
  const bump = (from, to, u) => Math.sin(clamp((u - from) / (to - from), 0, 1) * Math.PI);

  /** The leap at `u`: a pose, with `rise`, how far above its place the friend is, and `share`, how much of its attention that has. */
  function leap(u) {
    if (Math.abs(u) >= ENDS) return {};
    const d = 0.05, rate = (f) => ((f(u + d) - f(u - d)) / (2 * d)) * PACE.round;
    const s = smooth(-2.5, -1.3, u) * (1 - smooth(1.3, 2.35, u)), arm = { to: HANDS, k: smooth(-2.1, -0.7, u) * (1 - smooth(1.5, 2.5, u)) };
    const air = smooth(0, HIGH, height(u)) * s, leg = [4 * s, -5 * air, 0, -22 * air]; // The toes hang.
    const open = smooth(-1.6, -0.6, u) * (1 - smooth(0.9, 1.5, u)), smile = smooth(1.2, 1.7, u) * (1 - smooth(3, 3.8, u));
    const { ears, tail } = PF.motion.trail([0, -rate(height), 0], [0, rate(turned) * RAD, 0]); // The ears and the tail are held back by the air,
    const whips = 13 * smooth(-2.2, -1, u) * (1 - smooth(2.6, ENDS, u)); // and a wave runs out along the tail.
    return {
      ears, tail: { ...tail, wave: whips, phase: 0.42 * u, floor: height(u) },
      share: heeds(u), rise: height(u) + LEGS * s, stand: s, yaw: turned(u) % 360, roll: 7 * Math.sin(clamp(u / UP, -1, 1) * Math.PI) * s,
      squash: 0.055 * bump(-3.5, -2.2, u) + 0.1 * bump(1.95, 2.9, u) - 0.028 * bump(2.9, 3.7, u), // It gives before the leap and on landing.
      arms: { L: arm, R: arm }, legs: { L: leg, R: leg }, look: [0, 0],
      feel: [[{ mouth: 'open', blush: 1.25, ears: -4 }, open], ['pleased', smile]],
    };
  }

  /** The same for a block, which has a laptop to get back to: it types while the wave is on its way, and stops when the wave does. */
  function blockLeap(u) {
    const { rise = 0, stand = 0, yaw = 0, squash = 0, arms } = leap(u), works = smooth(3.4, 5, Math.abs(u)), types = 16 * works * Math.sin(u * 11);
    const up = 42 * (arms?.L.k || 0);
    return { share: 1, rise: rise - LEGS * stand, squash, yaw: yaw + 62 * works, laptop: works, look: [0, 0.9 * works], arms: { L: up + types, R: up - types } };
  }

  class Wave {
    /** `at` is the friend the crest stops at first; it comes on from behind. */
    constructor(hosts, ids, { at = 0, announcer = null } = {}) {
      const { live } = PF;
      this.ring = ids.length + BEHIND;
      this.at = live.calm() ? at : -BEHIND; this.to = at; this.speed = 0; this.end = null; // `end` is where a whole round ends.
      this.friends = ids.map((id, i) => {
        const block = PF.specs[id].kind === 'block';
        return live(hosts[i], id, { announcer, act: () => (block ? blockLeap : leap)(this.past(i)), hi: () => { this.round(i); if (announcer) live.tell(announcer, `the wave goes round from ${PF.cast.friends[id].name}.`); } });
      });
      const place = () => { this.places = hosts.map((host) => { const b = host.getBoundingClientRect(); return [b.x + scrollX + b.width / 2, b.y + scrollY + b.height * 0.7]; }); PF.live.wake(); };
      new ResizeObserver(place).observe(document.body);
      place();
      live.run((time, dt) => this.step(dt));
    }

    /** How many places ago the crest passed a friend; less than 0 before it does. */
    past(i) { return this.near(this.at - i); }
    near(places) { return places - this.ring * Math.round(places / this.ring); }

    /** The crest runs to a friend, the nearer way; one that is going round goes round first. */
    go(i) {
      const { live } = PF;
      if (live.calm()) return;
      if (this.end === null) this.to = Math.round(this.at + this.near(i - this.at));
      else { this.to = this.end + this.near(i - this.end); if (this.to < this.at + 1) this.to += this.ring; }
      live.wake();
    }

    round(i) {
      if (PF.live.calm()) return;
      this.to = this.end = Math.round(this.at + this.near(i - this.at)) + this.ring;
      PF.live.wake();
    }

    step(dt) {
      if (PF.live.calm()) this.at = this.to = Math.round(this.at); // It keeps still where it is.
      const left = this.to - this.at, most = this.end === null ? PACE.go : PACE.round;
      if (this.end !== null && left < 1.5) this.end = null;
      this.speed = mix(this.speed, clamp(left * 5, -most, most), 1 - Math.exp(-dt / 80));
      const still = Math.abs(left) < 0.004 && Math.abs(this.speed) < 0.05;
      if (still) { this.at = this.to; this.speed = 0; } else this.at += (this.speed * dt) / 1000;
      const { place: [x, y], seen } = this.crest(), high = Math.round(((this.at % this.ring) + this.ring) % this.ring);
      this.friends.forEach((friend, i) => {
        const [dx, dy] = [x - this.places[i][0], y - this.places[i][1]];
        friend.aim({ yaw: 34 * seen * Math.tanh(dx / 330), pitch: -13 * seen * Math.tanh(dy / 330), x: seen * Math.tanh(dx / 160), y: seen * Math.tanh(dy / 260) });
        friend.host.toggleAttribute('data-crest', i === high);
      });
      return !still;
    }

    /** Where the crest is on the page, in pixels, and how much there is of it to be seen. */
    crest() {
      const { places } = this, last = places.length - 1, at = ((this.at % this.ring) + this.ring) % this.ring;
      if (at > last) return { place: places[at - last < this.ring - at ? last : 0], seen: Math.max(1 - smooth(0, 1, at - last), smooth(this.ring - 1, this.ring, at)) };
      const i = Math.min(last - 1, Math.floor(at)), k = at - i;
      return { place: [0, 1].map((axis) => mix(places[i][axis], places[i + 1][axis], k)), seen: 1 };
    }
  }

  leap.height = height;
  Object.assign(PF, { leap, blockLeap, wave: (hosts, ids, options) => new Wave(hosts, ids, options) });
})(globalThis.PhyFriends);
