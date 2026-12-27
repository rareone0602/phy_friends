/*
 * The voyage: where everybody is, what the camera sees and what happens next.
 *
 * It goes `push` (the sheet that the reader was looking at begins to swell, and a boat folds up out of the rule under whoever takes it), `sea` (by day, through the
 * weather and into the night, where the others are), `crest` (all of the lights at once), `dawn` (the page goes flat again) and `sheet` (the same page as before).
 * `step(dt)` does all of it, from what `push` and `lift` say the reader does, and keeps to one stream of chance, so that it comes out the same every time.
 *
 * Whoever is met takes their own place in the fleet at once: it floats in the rows and columns of the sheet, in the order of the cast (cast.js), with a lane open
 * down it for the boat that leads. So when the morning comes there is nothing to sort out: the lane has closed, and the fleet comes down on the rules as it is.
 *
 * Strangers have water between them: boats keep APART from middle to middle, and what comes closer is carried off, never touched.
 */
(function (RS) {
  'use strict';
  const PF = globalThis.PhyFriends, { cast } = PF, { clamp, mix, mix3, smooth, dot, cross, unit, add } = PF.space, { FLEET, between, partsOf: hex } = RS;
  const RAD = Math.PI / 180, UP = [0, 1, 0];
  const APART = 11.4; // Rules between the middles of two boats, each 8.2 long: their tips keep 3, which is four times what two strangers must have.
  const FULL = 21; // Everybody.
  const PAPER = { day: hex('#fbf9f3'), dark: hex('#292a30'), night: hex('#5a6270'), moonlit: hex('#6f7a8b'), cream: hex('#fcf4e0') };
  // What the weather makes of the paper and its rules: of the sheet, and of the dark sheet, which goes to sea at dusk.
  const WEATHER = [{ sea: hex('#7da2be'), storm: hex('#c4c1ba'), lead: hex('#54555a') }, { sea: hex('#6b8299'), storm: hex('#33343a'), lead: hex('#7b828c') }];
  const LENS = 38 * RAD;
  // Who is met after whom, and how far to the side; the first to answer is the first of these who is not at the helm.
  const FIRST = ['jiaoyue', 'phy'];
  const MEET = [['whitedeer', -15, 34], ['howdi', 13, 29], ['yuanyuan', -10, 30], ['terry', 16, 28], ['yuda', -19, 28], ['fruit', -7, 2], ['raze', 15, 30], ['brian', -14, 27], ['alfie', 9, 28], ['bardell', -17, 26], ['mumuyou', 14, 24], ['kevin', -6, 26],
    ['tanyuan', 18, 24], ['teni', -16, 24], ['mosing', 7, 26], ['weiwei', -11, 25], ['cowosus', 15, 22], ['yawei', -18, 24], ['claude', 6, 30]];
  // How the fleet floats, on a wide sheet and on a tall one: rules from one boat to the next across and down, half the width of the lane, how far ahead of whoever leads the
  // first row is, and how broad the one great swell is that carries them all: they lie on the near side of it, as on the steps of a theatre.
  const FLOATS = { wide: { across: 15, down: 14, lane: 17, ahead: 36, broad: 36 }, tall: { across: 13.5, down: 12.5, lane: 14.5, ahead: 40, broad: 74 } };
  const ease = (rate, dt) => 1 - Math.exp(-rate * dt);

  class Voyage {
    /** `lie()` says how the sheet lies in the window: { rule, middle, seats: { id: [x, z] }, across, apart, size, span, dusk, paper: { day, rule, margin }, write() }, in rules from its margin line, and `waits` whether a camera waits for every frame. */
    constructor(canvas, { lie, calm = false, ui = {}, sound = null, waits = false }) {
      this.canvas = canvas; this.calm = calm; this.ui = ui; this.sound = sound; this.lie = lie; this.waits = waits;
      const gl = this.gl = RS.context(canvas);
      if (!gl) throw new Error('This browser has no WebGL 2.');
      this.soft = RS.soft(gl); this.hurries = this.soft && !waits; // The processor draws a coarser sea, and so several times as many frames.
      this.glass = RS.glass(gl); this.sea = new RS.Sea(gl, this.hurries ? 64 : 160); this.crew = new RS.Crew(gl, this.sea.grain); this.weather = new RS.Weather(gl, this.sea.grain);
      this.ids = cast.order.filter((id) => FLEET[id] && PF.specs[id]);
      this.sheets = {};
      this.inks = Object.fromEntries(this.ids.map((id) => [id, { ink: RS.inkOf(id), sheet: RS.sheetOf(id), hand: RS.HANDS.indexOf(FLEET[id].hand) }]));
      this.lamps = new Float32Array(FULL * 4); this.lampInks = new Float32Array(FULL * 3); this.lampHands = new Int32Array(FULL);
      this.ownHands = new Int32Array(this.ids.map((id) => this.inks[id].hand));
    }

    chance() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }

    /** The sheet begins to swell under somebody. */
    begin(captain) {
      const id = this.ids.includes(captain) ? captain : cast.host;
      Object.assign(this, { seed: 20261223, mode: 'push', since: 0, clock: 0, lit: 0, far: 0, mood: { swell: 0, night: 0, storm: 0, rain: 0, moon: 0, stars: 0, wild: 0 }, front: -1e4, morning: 0, great: 0, crestZ: 0, owned: 0, focus: null, lastFocus: null, named: null, flash: null, last: null, lifted: false, hinted: false, shows: false, queue: null, moonrise: false, plans: [], close: 0, idle: 0, first: null, drive: null, lane: 1 });
      this.weather.bits = []; this.steer = [0, 0];
      this.rests = 0; this.near = null; this.turned = this.side = this.risen = 0;
      const { seats, middle, rule, size, dusk, across } = this.sheet = this.lie();
      this.ownInks = new Float32Array(this.ids.flatMap((id) => RS.inkOf(id, dusk)));
      this.boats = this.ids.map((who, i) => ({ id: who, i, col: i % across, row: Math.floor(i / across), x: 0, z: 0, vx: 0, vz: 0, y: 0, vy: 0, up: UP, heading: 0, size: 1, fold: 1, met: null, glow: 0, raise: 0, lifts: 0, seed: (i * 7.31) % 6.28, yaw: 0, drawn: -9, home: null, looks: [0, 0], shy: this.chance() }));
      const c = this.captain = this.boats.find((b) => b.id === id);
      Object.assign(c, { met: 0, x: seats[id][0], z: seats[id][1], size, fold: 0, glow: dusk ? 1 : 0 });
      this.from = c.z; this.floats = across > 3 ? FLOATS.wide : FLOATS.tall; this.order = [c.x, c.z - this.floats.ahead];
      this.sea.write(this.sheet.write(id)); this.inked = true; // What is on the sheet goes to sea with it.
      this.inkAt = [middle[0] - this.wide / 2 / rule, middle[1] - this.tall / 2 / rule, this.wide / rule, this.tall / rule];
      this.sea.ripples.touch(c.x, c.z, 3, 1.4); this.sound?.splash();
      this.ui.begin?.(id);
    }

    get wide() { return this.canvas.clientWidth || innerWidth; } get tall() { return this.canvas.clientHeight || innerHeight; }
    /** Height of the lens: a window that is upright sees as far to the sides as it can. */
    get lens() { const aspect = this.wide / this.tall; return Math.min(66 * RAD, Math.max(LENS, 2 * Math.atan(Math.tan(23 * RAD) / aspect))); }

    /** Somebody's place in the fleet, from `order`, where the lane is and the first row. The boats of the column of whoever leads lie on the emptier side of the lane, and come back into it as it closes. */
    afloat(b) {
      const { floats: { across, down, lane }, captain: c, order: [x, z] } = this, left = c.col < this.sheet.across / 2, by = b.col - c.col, side = by || (left ? -1 : 1);
      return [x + (b === c ? 0 : mix(by * across, side < 0 ? (by + (left ? 0 : 1)) * across - lane : (by - (left ? 1 : 0)) * across + lane, this.lane)), z + b.row * down];
    }

    /** Where everybody comes down on the page: at their own seats, some rules further on, under where they float. */
    settle() {
      const { captain: c, floats } = this, sheet = this.sheet = this.lie(), first = Math.round(this.order[1] + (floats.down * (Math.ceil(FULL / sheet.across) - 1)) / 2 - sheet.middle[1]);
      for (const b of this.boats) { b.from = [b.x, b.z]; b.berth = [sheet.seats[b.id][0], sheet.seats[b.id][1] + first]; }
      this.last = { ...sheet, middle: [sheet.middle[0], sheet.middle[1] + first], first: this.boats[0].berth[1] };
      return this.last;
    }

    // ---- What the reader does

    /** The reader, or whoever sails for them, wants to go this way: [right, down the page], up to 1 long. */
    push(way) { this.steer = way; if (Math.hypot(...way) > 0.1) { this.idle = 0; if (this.shows) { this.shows = false; this.ui.hint?.(''); } } }
    /** Lifts the lantern of whoever is at the helm, who also does what is their own to do, by day or by night; `only` lifts it and no more. */
    lift(only = false) {
      this.idle = 0;
      const c = this.captain;
      if (!only && (this.mode === 'push' || this.mode === 'sea') && !(this.clock - c.shows < 4.6)) { c.shows = c.greets = this.clock; this.brings(c, FLEET[c.id].brings); }
      if (this.mood.night < 0.35 || this.mode === 'dawn' || this.mode === 'sheet' || c.lifts > 0.5) return;
      c.lifts = 1.9; this.lifted = true; this.sound?.strike(); this.sea.ripples.touch(c.x, c.z, 2.4, 0.9);
      for (const b of this.boats) if (!b.met && Math.hypot(b.x - c.x, b.z - c.z) < 130) b.glint = 1.6; // Eyes give a light back.
      for (const b of this.boats) if (b.met !== null && b !== c && this.clock - b.met > 4) this.later(0.35 + Math.hypot(b.x - c.x, b.z - c.z) * 0.02, () => { b.lifts = Math.max(b.lifts, 1.3); this.sound?.bell(b.i, 0.12); }); // And whoever has a lamp lifts it too, the nearest first.
    }
    // ---- Time

    get water() { return { t: this.clock, swell: this.mood.swell, front: this.front, great: this.great, crest: this.crestZ, broad: this.floats.broad }; }

    step(dt) {
      this.clock += dt; this.since += dt; this.idle += dt;
      const { mood, captain: c } = this;
      if (this.mode === 'push' || this.mode === 'sea') this.far = Math.max(this.far, this.from - c.z);
      if (this.inked && this.far > 110) { this.inked = false; this.sea.write(null); } // It is out of sight, and as large as the window.
      this.moods(dt); this.story(dt); this.sail(dt); this.look(dt); this.wake(dt);
      const due = this.plans.filter(([at]) => at <= this.clock); this.plans = this.plans.filter(([at]) => at > this.clock); for (const [, does] of due) does();
      this.weather.step(dt, (x, z) => RS.under(x, z, this.water).y);
      this.sound?.mood({ ...mood, front: this.morning, speed: Math.hypot(c.vx, c.vz), sheet: this.mode === 'sheet' });
    }

    /** The weather goes by how far they have come. */
    moods(dt) {
      const { mood, far, mode } = this, to = (name, value, rate) => { mood[name] += (value - mood[name]) * ease(rate, dt); }, seaward = mode === 'sea' || mode === 'push';
      if (seaward) {
        const storm = smooth(42, 104, far) * (1 - mood.moon * 0.85), night = smooth(84, 142, far);
        to('storm', storm, 1.2); to('night', night, 0.9); to('rain', smooth(66, 116, far) * (1 - (this.moonrise ? 1 : 0)), this.moonrise ? 1.6 : 0.8);
        to('swell', (this.calm ? 0.35 : 1) * (0.90 + 0.44 * storm - 0.05 * mood.moon) * smooth(0, 4, mode === 'push' ? this.since : 9), 1.4);
        to('wild', smooth(0.6, 3.6, mode === 'push' ? this.since : 9), 3);
        to('stars', this.moonrise ? 1 : 0, 0.5);
      }
      if (this.moonrise) mood.moon = Math.min(1, mood.moon + dt / 5);
    }

    story(dt) {
      const { captain: c, mood } = this;
      if (this.mode === 'push' && this.since > 4.6) { this.mode = 'sea'; this.since = 0; if (this.idle > 4 && !this.waits) { this.shows = true; this.ui.hint?.(RS.touch ? 'drag: the boat.' : 'drag, or the arrow keys: the boat.'); } }
      if (this.mode === 'sea') {
        if (!this.first && this.far > 132) { // The first to answer is out there by the time it is dark.
          const b = this.first = this.boats.find((b) => b.id === FIRST.find((id) => id !== c.id));
          this.berth(b, c.x + (c.x > 24 ? -10 : 9), c.z - 58);
        }
        if (!this.hinted && mood.night > 0.8 && !this.lifted) { this.hinted = true; this.ui.hint?.(RS.touch ? 'tap: the lantern.' : 'press space, or click: the lantern.'); }
        if (this.first?.met && this.first.met + 1.5 < this.clock && !this.queue) { // The rest lie along the way from there.
          let z = Math.min(c.z, this.first.z) - 40; const x = clamp(c.x, -12, 40);
          this.queue = MEET.map(([id, dx, dz], i) => { z -= i ? dz : 0; return { id: id === c.id ? FIRST[1] : id, x: x * 0.4 + 8 + dx, z }; }).filter(({ id }) => id !== this.first.id);
          for (const { id, x, z } of this.queue) { const b = this.boats.find((b) => b.id === id); if (b && b !== c && !b.home) this.berth(b, x, z); }
        }
        for (const b of this.boats) if (b.met === null && b.home && b.z > c.z + 17) { // Whoever has been passed by is met further on.
          const last = Math.min(c.z - 56, ...this.boats.filter((o) => o.met === null && o.home && o !== b).map((o) => o.home[1]));
          this.berth(b, clamp(c.x, -20, 44) + (this.chance() < 0.5 ? -9 : 9), last - 24);
        }
        this.answers();
        if (this.lit === this.boats.length - 1 && this.clock > this.boats.reduce((t, b) => Math.max(t, b.met || 0), 0) + 4.2) { this.mode = 'crest'; this.since = 0; this.ui.crest?.(); }
      }
      if (this.mode === 'crest') {
        const s = this.since;
        this.great = 19 * smooth(0.5, 6.5, s); this.lane = 1 - smooth(5, 9, s);
        this.crestZ += (this.order[1] - 5 - this.crestZ) * ease(s < 0.4 ? 60 : 2, dt);
        mood.swell += ((this.calm ? 0.35 : 0.95) - mood.swell) * ease(0.8, dt);
        for (const b of this.boats) { const at = 9.4 + Math.hypot(b.x - c.x, b.z - c.z) * 0.040; if (s >= at && s - dt < at) { b.lifts = 9; this.sound?.bell(b.i, 0.35); } } // One lamp after another goes up.
        if (s > 17) { this.mode = 'dawn'; this.since = 0; this.ui.dawn?.(); }
      }
      if (this.mode === 'dawn') {
        const s = this.since, k = smooth(0, 1, s / 9.5);
        this.front = mix(c.z - 520, c.z + 150, 1 - (1 - k) ** 1.5); this.morning = smooth(0, 6.5, s) * 1.25;
        this.great = 19 * (1 - smooth(1.5, 8.5, s)); mood.moon = Math.max(0, mood.moon - dt / 5); this.moonrise = false; mood.storm *= 1 - ease(1, dt); mood.stars *= 1 - ease(0.6, dt);
        if (s > 5.2 && !this.last) this.settle();
        if (this.last) this.owned = smooth(11.2, 13.4, s);
        mood.wild = Math.min(mood.wild, 1 - smooth(9, 12.5, s));
        if (s > 13.2) { this.mode = 'sheet'; this.since = 0; Object.assign(mood, { swell: 0, night: 0, wild: 0, storm: 0 }); this.owned = 1; this.great = 0; this.front = -1e4; this.ui.sheet?.(); }
      }
    }

    berth(b, x, z) { Object.assign(b, { home: [x, z], x, z, yaw: (this.chance() - 0.5) * 30, heading: (this.chance() - 0.5) * 0.9 }); b.y = RS.under(x, z, this.water).y; }

    /** The one whose owner knows this one's owner, if there is one; phy knows everybody, and does not count. */
    knows(b) { return this.boats.find((o) => o !== b && cast.pairs.has([o.id, b.id].sort().join('+'))); }

    /** Whoever a light falls on answers it: that of the boat they are in, or that of another who has one. */
    answers() {
      const { captain: c } = this;
      if (this.mood.night < 0.5) return;
      for (const b of this.boats) {
        if (b.met !== null || !b.home) continue;
        const far = Math.hypot(b.x - c.x, b.z - c.z), found = far < APART + 3 + 8 * c.raise || (far < 30 && this.boats.some((o) => o.met && o !== c && this.clock - o.met > 3.4 && Math.hypot(o.x - b.x, o.z - b.z) < 12.6));
        if (!found || (this.focus && this.clock < this.focus.since + (this.knows(b)?.id === this.focus.boat.id ? 1.9 : 2.5))) continue; // One at a time, so that nobody is missed.
        b.met = this.clock; this.lit++; b.lifts = 2.6;
        this.focus = { boat: b, since: this.clock, until: this.clock + (b === this.first ? 5.6 : 3.2) }; this.named = this.focus;
        this.sound?.strike(0.5); this.sound?.bell(b.i, 0.8);
        this.sea.ripples.touch(b.x, b.z, 2.2, 1.1);
        this.brings(b, FLEET[b.id].brings);
        if (b === this.first) { this.moonrise = true; this.ui.hint?.(''); }
        this.ui.met?.(b.id, this.lit + 1);
      }
    }

    /** Moves the boats. */
    sail(dt) {
      const { captain: c, mood, mode } = this, water = this.water, sheet = mode === 'sheet';
      let way = this.steer;
      if ((this.drive || this.idle > 11) && mode === 'sea') way = this.pilot();
      if (mode === 'push') way = Math.hypot(...way) > 0.1 ? way : [-0.12, -0.8];
      if (mode === 'crest' || mode === 'dawn' || sheet) way = [0, 0];
      if (mode === 'push' || mode === 'sea') this.order = [c.x, c.z - this.floats.ahead]; else if (!this.last) this.order[1] -= 0.8 * dt; // The fleet goes with whoever leads, until all of it lies on the great swell.
      c.fold = Math.min(1, c.fold + (mode === 'push' && this.since > 0.25 ? dt / 1.5 : 0)); c.size = this.last ? c.size : mix(this.sheet.size, 1, smooth(0.4, 3.4, mode === 'push' ? this.since : 9));
      const held = this.focus && this.clock < this.focus.until ? 0.55 : 1, gust = smooth(0, 3, mode === 'push' ? this.since : 9);
      { // Whoever steers has the slope of the water to reckon with: down a swell it runs, and up one it labors.
        const lie = (dx, dz) => RS.under(c.x + dx, c.z + dz, water).y, slope = sheet ? [0, 0] : [(lie(1.5, 0) - lie(-1.5, 0)) / 3, (lie(0, 1.5) - lie(0, -1.5)) / 3];
        c.vx += ((way[0] * 11.5 * held * gust - c.vx) * 1.15 - slope[0] * 4.2) * dt; c.vz += ((way[1] * 11.5 * held * gust - c.vz) * 1.15 - slope[1] * 4.2) * dt;
        if (mode === 'sea' && this.lit < FULL - 1) c.vz -= 1.7 * dt; // There is a little current, away from the shore.
        if (c.z > this.from + 6) c.vz -= (c.z - this.from - 6) * dt * 2; // Nobody sails off the foot of the page.
        const side = c.x - clamp(c.x, -34, 58); c.vx -= side * dt * 1.2;
      }
      for (const b of this.boats) {
        if (b.berth || (b === c ? mode !== 'crest' && mode !== 'dawn' : !b.home)) continue;
        let to;
        if (b.met !== null && this.clock > b.met + 1.6) to = this.afloat(b); else to = [b.home[0] + 1.6 * Math.sin(this.clock * 0.21 + b.seed), b.home[1] + 1.2 * Math.cos(this.clock * 0.17 + b.seed)];
        const reach = [to[0] - b.x, to[1] - b.z], far = Math.hypot(...reach) || 1, pace = Math.min(12.5, far * 0.55);
        b.vx += ((reach[0] / far) * pace - b.vx) * ease(1.3, dt); b.vz += ((reach[1] / far) * pace - b.vz) * ease(1.3, dt);
      }
      if (!sheet && !this.last) for (let i = 0; i < this.boats.length; i++) for (let j = i + 1; j < this.boats.length; j++) { // Water between them all.
        const a = this.boats[i], b = this.boats[j];
        if ((a !== c && !a.home) || (b !== c && !b.home)) continue;
        const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, soft = APART + (mode === 'crest' || mode === 'dawn' ? 0.4 : 3.5);
        if (d >= soft) continue;
        const k = (soft - d) / d, share = a === c ? 0.15 : b === c ? 0.85 : 0.5, most = Math.max(0, APART - d) / d;
        a.vx -= dx * k * share * 3 * dt * 2; a.vz -= dz * k * share * 3 * dt * 2; b.vx += dx * k * (1 - share) * 3 * dt * 2; b.vz += dz * k * (1 - share) * 3 * dt * 2;
        a.x -= dx * most * share; a.z -= dz * most * share; b.x += dx * most * (1 - share); b.z += dz * most * (1 - share);
      }
      if (this.last) this.land(this.mode === 'sheet' ? 1 : smooth(5.2, 12.4, this.since));
      for (const b of this.boats) {
        if (b !== c && !b.home) continue;
        if (!this.last) { b.x += b.vx * dt; b.z += b.vz * dt; }
        this.float(b, dt, water);
      }
    }

    /** Takes everybody `k` of the way to their seat on the page. The fleet has its rows and columns already, so nobody's way crosses anybody's; and the boats go back into the rules they were folded from. */
    land(k) {
      for (const b of this.boats) Object.assign(b, { x: mix(b.from[0], b.berth[0], k), z: mix(b.from[1], b.berth[1], k), vx: 0, vz: 0, size: mix(1, this.last.size, k), fold: 1 - smooth(0.55, 0.96, k) });
    }

    /** Lays a boat on the water: its height, how it leans and which way it lies. */
    float(b, dt, water) {
      const speed = Math.hypot(b.vx, b.vz), turn = speed > 0.8 ? clamp(Math.atan2(-b.vz, Math.abs(b.vx) + 0.001) * Math.sign(b.vx || 1), -0.55, 0.55) * smooth(0.8, 5, speed) : 0;
      b.heading += (turn - b.heading) * ease(1.6, dt);
      const cos = Math.cos(b.heading), sin = Math.sin(b.heading), at = (l, w) => RS.under(b.x + cos * l + sin * w, b.z - sin * l + cos * w, water).y, bow = at(-3, 0), stern = at(3, 0), near = at(0, 1.6), off = at(0, -1.6);
      const y = (bow + stern + near + off) / 4, along = [cos * 6, stern - bow, -sin * 6], over = [sin * 3.2, near - off, cos * 3.2];
      const was = b.y; b.y += (y - b.y) * ease(b.settled ? 11 : 1e3, dt); b.vy = mix(b.vy, (b.y - was) / Math.max(dt, 1e-3), 0.2); b.settled = true;
      const level = unit(cross(over, along)), steady = 1 - Math.exp(-dt * 5.5);
      b.up = unit(mix3(b.up, level[1] < 0 ? level.map((v) => -v) : level, steady));
    }

    /** Who is next, for a boat that sails itself: toward them, and lifting the lantern when it is time. */
    pilot() {
      const { captain: c } = this, next = this.boats.filter((b) => b.met === null && b.home).sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0];
      if (!next) return this.mood.night > 0.5 && !this.first ? [0.05, -0.55] : [Math.sin(this.clock * 0.5) * 0.25, -0.85];
      const dx = next.x - c.x, dz = next.z - c.z, d = Math.hypot(dx, dz) || 1;
      if (d < 21 && c.lifts <= 0 && this.clock > (this.lastLift || 0) + 2.4) { this.lastLift = this.clock; const idle = this.idle; this.lift(true); this.idle = idle; }
      const k = Math.min(1, d / 16); return [(dx / d) * k * 0.95, (dz / d) * k * 0.95];
    }

    /** What moves on somebody: lamps, eyes, where they turn. */
    look(dt) {
      const { captain: c, mood, mode } = this, dusk = this.sheet.dusk;
      if (this.focus && this.clock > this.focus.until) this.focus = null;
      this.close += ((this.focus ? 1 : 0) - this.close) * ease(this.focus ? 2.6 : 1.7, dt);
      for (const b of this.boats) {
        b.lifts = Math.max(0, b.lifts - dt); b.raise += ((b.lifts > 0.35 ? 1 : 0) - b.raise) * ease(6.5, dt); b.glint = Math.max(0, (b.glint || 0) - dt);
        const wants = b === c ? Math.max(dusk ? 1 : 0, smooth(0.18, 0.55, mood.night)) : b.met !== null ? 1 : 0;
        b.glow += (wants * (dusk ? 1 : 1 - smooth(4, 10, mode === 'dawn' ? this.since : mode === 'sheet' ? 99 : 0)) - b.glow) * ease(b === c ? 2.2 : 3.4, dt);
        let yaw = b.yaw, look = [0, 0], head = 0;
        if (b === c) {
          const steer = clamp(c.vx * 7.5, -52, 52); yaw = steer;
          const eye = this.focus?.boat || (mood.night > 0.6 && this.boats.filter((o) => o.met === null && o.home).sort((p, q) => Math.hypot(p.x - c.x, p.z - c.z) - Math.hypot(q.x - c.x, q.z - c.z))[0]);
          if (eye && mode === 'sea') { const side = Math.sign(eye.x - c.x) || 1, near = smooth(50, 12, Math.hypot(eye.x - c.x, eye.z - c.z)); yaw = mix(yaw, side * 34, near); head = side * 24 * near; look = [side * 0.8 * near, -0.2]; }
          if (mode === 'crest' || (mode === 'dawn' && !this.last)) { yaw = 24 * Math.sin(this.since * 0.42); head = 22 * Math.sin(this.since * 0.42 + 0.3); look = [0.6 * Math.sin(this.since * 0.42), -0.5]; }
        } else if (b.home) {
          const side = clamp((c.x - b.x) / 14, -1, 1); yaw = b.met === null ? side * 26 : side * 30; head = side * 16; look = [side * 0.7, 0.1];
          const friend = b.met !== null && this.clock - b.met > 5 && Math.sin(this.clock * 0.5) > -0.2 && this.knows(b); // Friends turn to one another now and then.
          if (friend && friend.met !== null) { const way = Math.sign(friend.x - b.x) || 1; yaw = way * 34; head = way * 22; look = [way * 0.9, 0]; }
          if (mode === 'crest') { yaw *= 0.4; head *= 0.3; }
        }
        if (this.last) { yaw = head = 0; look = [0, 0]; }
        const swift = ease(3.2, dt);
        b.turn = (b.turn || 0) + (yaw - (b.turn || 0)) * swift; b.head = (b.head || 0) + (head - (b.head || 0)) * swift; b.looks = b.looks.map((v, i) => v + (look[i] - v) * ease(9, dt));
      }
    }

    /** What boats leave on the water. */
    wake(dt) {
      const { ripples } = this.sea, { captain: c, mood } = this;
      this.owe = (this.owe || 0) + dt;
      if (this.owe > 0.05) {
        this.owe = 0;
        for (const b of this.boats) { const v = Math.hypot(b.vx, b.vz); if ((b === c || b.home) && v > 1.2 && Math.hypot(b.x - c.x, b.z - c.z) < 26) ripples.touch(b.x - (b.vx / v) * 2.2, b.z - (b.vz / v) * 2.2, 1.0, 0.016 * Math.min(v, 9)); }
      }
      const [x, z] = [c.x, c.z - 6];
      ripples.step(dt, [x, z], mood.rain, () => { this.crew.gl.bindVertexArray(this.weather.whole); this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4); });
    }

    // ---- What each light brings

    brings(b, what) {
      const { weather, sea } = this, { x, z } = b, y = b.y, ink = this.inks[b.id].ink, palette = PF.specOf(b.id).palette, of = (name) => hex(palette[name]), r = () => this.chance() * 2 - 1, u = () => this.chance();
      const rings = (n, every, wide = 1.6, deep = 0.7) => { for (let i = 0; i < n; i++) this.later(i * every, () => sea.ripples.touch(b.x, b.z, wide, deep)); };
      const air = (n, make) => { for (let i = 0; i < n; i++) weather.let(make(i)); };
      const drift = (kind, inks, n, size) => air(n, (i) => ({ kind, at: [x + r() * 7, y + 7 + u() * 4, z + r() * 3 + 1.4], by: [r() * 0.6, -1.5 - u(), 0], sways: 1.6 + u(), turn: u() * 6, spins: r() * 1.8, size: size * (0.7 + 0.6 * u()), ink: inks[i % inks.length], lasts: 4.6, after: u() * 1.8 }));
      if (what === 'howl') for (let i = 0; i < 5; i++) this.later(1.6 + i * 0.36, () => { const mouth = [b.x + 0.4, b.y + 4.6, b.z + 1.4]; weather.let({ kind: 'ring', at: mouth, by: [0.5, 2.6, 0], size: 0.35, grows: 1.9, lasts: 2.0, ink: of(b.id === 'howdi' ? 'fur' : 'glow' in palette ? 'glow' : 'tip'), faint: 0.9 }); sea.ripples.touch(b.x, b.z, 1.8, 0.6); });
      else if (what === 'firework') {
        const top = [x + 4, y + 8.5, z - 24], inks = [of('red'), of('flush'), hex('#fdf1d2'), of('hair')];
        weather.let({ kind: 'stroke', at: [top[0], y - 2, top[2]], by: [0, 13, 0], along: true, size: 0.7, wide: 0.3, lasts: 0.85, ink: hex('#fdf1d2') });
        this.later(0.85, () => { this.sound?.burst(); [[34, 8.2, 0.55], [22, 5.0, 0.42], [12, 2.6, 0.32]].forEach(([n, fast, size], ring) => { for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI + ring * 0.2; weather.let({ kind: 'stroke', at: top, by: [Math.cos(a) * fast, Math.sin(a) * fast, 0], drag: 1.15, falls: 1.1, along: true, wide: 0.42, size: 1.5 * size * (0.8 + 0.4 * u()), lasts: 2.5 + 0.5 * u(), ink: inks[(i + ring) % (ring === 2 ? 3 : 4)] }); } }); this.flash = { at: this.clock, x: top[0], y: top[1], z: top[2], ink: this.inks[b.id] }; });
      } else if (what === 'gulls') air(9, (i) => ({ kind: 'gull', at: [x - 13 - i * 1.5 + r() * 2, y + 6 + Math.abs(i - 4) * 0.7 + u() * 2, z - 4 + r() * 5], by: [5.2 + u(), 0.55 + 0.3 * r(), 0], flaps: 8 + 2 * u(), size: 0.62 + 0.3 * u(), wide: 1.5, ink: of('white'), lasts: 6.5, after: i * 0.12 }));
      else if (what === 'bounce') for (let i = 0; i < 4; i++) this.later(0.9 + i * 0.7, () => { sea.ripples.touch(b.x, b.z, 2.6, 1.3); this.sound?.splash(0.5); });
      else if (what === 'planes') air(7, (i) => ({ kind: 'plane', at: [x - 1, y + 4.2, z + 1.2], by: [3.2 + 2.4 * u(), 2.6 + 1.6 * r(), r()], falls: 0.75, drag: 0.12, along: true, size: 0.52, ink: i % 2 ? of('white') : of('orange'), lasts: 4.6, after: 0.4 + i * 0.28 }));
      else if (what === 'diamonds') air(16, (i) => ({ kind: 'diamond', at: [x + Math.cos(i * 0.39) * 5.2, y + 0.4, z + Math.sin(i * 0.39) * 4], by: [0, 1.3 + 0.5 * u(), 0], size: 0.24 + 0.2 * u(), wide: 0.8, ink: i % 3 ? of('sky') : of('yellow'), lasts: 3.4, after: i * 0.09 }));
      else if (what === 'sparks') air(26, (i) => ({ kind: 'stroke', at: [x, y + 6.2, z + 1.3], by: [Math.cos(i * 2.4) * 7, 3.5 + 4 * u(), Math.sin(i * 2.4) * 3], falls: 7, along: true, size: 0.30, ink: i % 2 ? of('yellow') : of('mint'), lasts: 1.5, after: 0.12 }));
      else if (what === 'leaves') drift('leaf', [of('crimson'), of('flame'), of('amber')], 26, 0.44);
      else if (what === 'snow') { drift('flake', [of('fur'), hex('#f4fbfb')], 24, 0.36); drift('diamond', [of('hair')], 9, 0.24); } else if (what === 'embers') air(26, (i) => ({ kind: 'petal', at: [x + r() * 4, y + 1.5 + u() * 3, z + 1 + r()], by: [r() * 0.6, 1.6 + 1.4 * u(), 0], sways: 2.4, size: 0.15 + 0.17 * u(), wide: 0.7, ink: i % 3 ? of('fur') : of('yellow'), lasts: 2.8, after: i * 0.09 }));
      else if (what === 'breath' || what === 'clouds') {
        const side = what === 'breath' ? 1 : -1;
        this.later(0.95, () => air(what === 'breath' ? 40 : 22, (i) => ({ kind: what === 'breath' ? (i % 3 ? 'petal' : 'diamond') : 'ring', at: [b.x + side * 0.9, b.y + 3.5, b.z + 1.8], by: [side * (4.5 + 3.4 * u()), 1.7 + 2.2 * r(), 1.2 * u()], drag: 0.9, falls: what === 'breath' ? -0.9 : -0.3, size: what === 'breath' ? 0.14 : 0.24, grows: what === 'breath' ? 0.12 : 0.42, ink: what === 'breath' ? (i % 4 ? of('cyan') : of('white')) : of(i % 3 ? 'white' : 'mist'), lasts: 1.9 + u(), after: i * 0.035, turn: u() * 6, spins: 2 })));
      } else if (what === 'pineapple') { drift('leaf', [of('leaf'), of('lime')], 16, 0.42); drift('diamond', [of('scale'), of('gold')], 14, 0.28); } else if (what === 'beat') for (let i = 0; i < 9; i++) this.later(0.3 + i * 0.588, () => { sea.ripples.touch(b.x, b.z, i % 2 ? 1.3 : 2.3, i % 2 ? 0.7 : 1.3); this.sound?.thud(i % 2 ? 0.4 : 0.8); });
      else if (what === 'bubbles') air(20, (i) => ({ kind: 'ring', at: [x + r() * 5.5, y + 0.3, z + 2 + r() * 2], by: [r() * 0.3, 1.0 + 0.9 * u(), 0], sways: 2, size: 0.22 + 0.34 * u(), ink: i % 3 ? of('white') : of('inner'), lasts: 3.4, after: u() * 2 }));
      else if (what === 'fish') { weather.let({ kind: 'fish', at: [x - 5.6, y - 0.6, z + 2.6], by: [7.4, 9.4, 0], falls: 12.4, along: true, size: 0.95, flaps: 9, ink: of('white'), lasts: 1.62, after: 0.55 }); this.later(0.6, () => { sea.ripples.touch(b.x - 5.4, b.z + 2.6, 1, 0.9); this.sound?.splash(0.3); }); this.later(2.1, () => { sea.ripples.touch(b.x + 5.8, b.z + 2.6, 1.4, 1.3); this.sound?.splash(0.5); for (let i = 0; i < 9; i++) weather.let({ kind: 'dot', at: [b.x + 5.8, b.y + 0.2, b.z + 2.6], by: [r() * 2.4, 2.6 + 2 * u(), r()], falls: 8, size: 0.10, ink: of('white'), lasts: 0.9 }); }); } else if (what === 'moon') { rings(3, 0.5); air(16, (i) => ({ kind: i % 4 ? 'dot' : 'moon', at: [x + r() * 6, y + 0.4 + u(), z + 1.5 + r() * 2], by: [0, 1.7 + 1.5 * u(), 0], sways: 1.2, size: i % 4 ? 0.07 + 0.07 * u() : 0.34, ink: i % 2 ? of('glow') : of('white'), lasts: 4.2, after: 0.4 + u() * 2.2, turn: -0.4 })); } else if (what === 'rings') rings(4, 0.4);
    }
    later(after, does) { this.plans.push([this.clock + after, does]); }

    // ---- The camera

    /** Where the camera is and what it sees. On a page it looks straight down at it; at sea it is behind the boat, low. */
    camera(dt) {
      const { captain: c, mood, mode, wide, tall } = this, page = mode === 'push' ? 1 - smooth(0, 4.4, this.since) : mode === 'sheet' ? 1 : mode === 'dawn' ? smooth(5.6, 12.4, this.since) : 0, crest = mode === 'crest' ? smooth(0.8, 8, this.since) : mode === 'dawn' ? 1 : 0, lens = mix(this.lens, Math.max(this.lens, (wide > tall ? 56 : 70) * RAD), crest * (1 - page)), flat = (sheet) => ({ to: [sheet.middle[0], 0, sheet.middle[1]], back: tall / (2 * sheet.rule * Math.tan(lens / 2)), pitch: 90, yaw: 0 });
      const near = this.near ||= { x: c.x, z: c.z, y: 0 };
      near.x += (c.x + c.vx * 0.55 - near.x) * ease(2.2, dt); near.z += (c.z + c.vz * 0.40 - near.z) * ease(2.6, dt); near.y += (c.y - near.y) * ease(3.0, dt);
      const upright = wide / tall < 1, storm = mood.storm;
      let to = [near.x, near.y + 2.7, near.z - 3.2], back = mix(mix(23, 20.5, storm), 24.5, smooth(0.3, 1, mood.moon)), pitch = mix(mix(12, 7.5, storm), 8.4, mood.moon), yaw = clamp(c.vx * 0.55, -5, 5);
      if (this.close > 0.01) { const f = (this.focus || this.lastFocus)?.boat; if (this.focus) this.lastFocus = this.focus; if (f) { const k = this.close * 0.62, big = this.lastFocus.boat === this.first ? 1 : 0; to = mix3(to, [mix(c.x, f.x, 0.60), mix(c.y, f.y, 0.6) + 2.7, mix(c.z, f.z, 0.62)], k); back = mix(back, 17.5 + Math.hypot(f.x - c.x, f.z - c.z) * (0.46 - 0.08 * big) * (upright ? 1.5 : 1), this.close * 0.9); const at = Math.atan2(f.x - c.x, c.z - f.z) / RAD, side = this.side = Math.abs(at) > 6 || !this.side ? Math.sign(at) || 1 : this.side; if (Math.abs(at) < 100) yaw = mix(yaw, clamp(at - side * Math.max(upright ? 15 : 30, Math.abs(at) * 0.8), upright ? -58 : -24, upright ? 58 : 24), this.close); } } // Neither stands in front of the other.
      this.turned = (this.turned || 0) + (yaw - (this.turned || 0)) * ease(2.4, dt); yaw = this.turned;
      let over = null;
      if (crest) { // From over the fleet, with everybody below and the moon over them: as far off as it takes to see them all.
        const { floats, sheet, order } = this, rows = Math.ceil(FULL / sheet.across), deep = ((rows - 1) * floats.down) / 2, tip = rows > 3 ? 27 : 21;
        over = { middle: [order[0] + ((sheet.across - 1) / 2 - c.col) * floats.across, near.y * 0.6, order[1] + deep], rise: rows > 3 ? 36 : 30, off: deep + (((sheet.across - 1) / 2) * floats.across + 9) / (Math.tan(lens / 2) * (wide / tall)), tip };
        const eye = add(over.middle, [0, Math.sin(over.rise * RAD), Math.cos(over.rise * RAD)], over.off);
        to = mix3(to, add(eye, [0, -Math.sin(tip * RAD), -Math.cos(tip * RAD)], 40), crest); back = mix(back, 40, crest); pitch = mix(pitch, tip, crest); yaw = mix(yaw, 1.5 * Math.sin(this.since * 0.22) * (mode === 'dawn' ? 1 - smooth(0, 5, this.since) : 1), crest);
      }
      let see = { to, back, pitch, yaw };
      if (page > 0 && over) { // In the morning it goes up over them, with all of them in sight, until it looks straight down.
        const one = flat(this.last), rise = mix(over.rise, 90, page), aim = mix(over.tip, 90, page), off = Math.exp(mix(Math.log(over.off), Math.log(one.back), page)), at = add(mix3(over.middle, one.to, page), [0, Math.sin(rise * RAD), Math.cos(rise * RAD)], off);
        see = { to: add(at, [0, -Math.sin(aim * RAD), -Math.cos(aim * RAD)], off), back: off, pitch: aim, yaw: see.yaw * (1 - page) };
      } else if (page > 0) { const one = flat(this.sheet); see = { to: mix3(see.to, one.to, page), back: Math.exp(mix(Math.log(see.back), Math.log(one.back), page)), pitch: mix(see.pitch, 90, page), yaw: see.yaw * (1 - page) }; }
      const p = see.pitch * RAD, q = see.yaw * RAD, ahead = [Math.sin(q) * Math.cos(p), -Math.sin(p), -Math.cos(q) * Math.cos(p)], right = [Math.cos(q), 0, Math.sin(q)], up = cross(right, ahead).map((v) => v);
      let eye = add(see.to, ahead, -see.back);
      if (page < 1) { // It never goes under the water, and no swell comes between it and the boat for long.
        const water = this.water; let rise = 0;
        for (const k of [0, 0.25, 0.5, 0.72]) { const at = mix3(eye, [c.x, c.y + 2.2, c.z], k), over = RS.under(at[0], at[2], water).y + mix(2.6, 0.5, k) - at[1]; rise = Math.max(rise, over / (1 - k)); }
        this.risen = (this.risen || 0) + (rise - (this.risen || 0)) * ease(rise > (this.risen || 0) ? 4.5 : 1.1, dt);
        eye = add(eye, UP, Math.max(this.risen, RS.under(eye[0], eye[2], water).y + 1.3 - eye[1]) * (1 - page));
      }
      const far = [right, up, ahead], d = (a) => dot(a, eye);
      this.page = page; this.lean = Math.max(0, see.pitch - 15 * (1 - smooth(0.6, 1, page))) * page;
      this.cam = { eye, right, up, ahead, lens, pitch: see.pitch, seen: RS.multiply(RS.perspective(lens, wide / tall, 0.4, 900), [far[0][0], far[1][0], -far[2][0], 0, far[0][1], far[1][1], -far[2][1], 0, far[0][2], far[1][2], -far[2][2], 0, -d(right), -d(up), d(ahead), 1]) };
      return this.cam;
    }

    /** Where a point of the world is in the window, in its pixels, and how far off. */
    project([x, y, z]) { const m = this.cam.seen, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(0.5 + 0.5 * (m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * this.wide, (0.5 - 0.5 * (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * this.tall, w]; }
    // ---- Drawing

    /** What somebody does at this moment. */
    pose(b) {
      const t = b.met !== null && b !== this.captain ? this.clock - b.met : b.greets ? this.clock - b.greets : -1, act = t >= 0 && t < 7 ? FLEET[b.id].does(t) : {}, asleep = this.clock * 0.9 + b.seed, blink = Math.max(0, 1 - Math.abs(((this.clock + b.seed * 3) % (3.1 + b.shy * 2.4)) - 0.09) / 0.09);
      const live = this.last ? 1 - smooth(10, 12.6, this.mode === 'dawn' ? this.since : 99) : smooth(0, 1.2, this.mode === 'push' ? this.since : 9), bob = clamp(-b.vy * 2.2, -11, 11) * live;
      if (b.id === 'claude') return { yaw: b.turn, laptop: b.met !== null ? smooth(0.05, 0.6, b.glow) : 0, look: act.look || [b.looks[0] * 0.8, b.looks[1]], blink, squash: 0.02 * live * Math.sin(asleep * 2), ...(act.feel === 'happy' ? { feel: 'happy' } : {}), arms: act.arms || (b.raise > 0.05 ? { R: 40 * b.raise, L: 40 * b.raise } : {}) };
      const low = [82, 52, 48], high = [100, -26, 30], lamp = b.glow > 0.04 ? { to: mix3(low, high, smooth(0, 1, b.raise)), k: Math.min(1, b.glow * 1.6) } : null, { hop: _, squash: __, ...own } = act;
      const arms = { ...(lamp ? { L: lamp } : {}), ...act.arms }; if (act.arms?.L && lamp && act.arms.L.k < 1) arms.L = { to: mix3(lamp.to, act.arms.L.to, act.arms.L.k), k: 1 };
      return {
        ...own, yaw: b.turn, breath: live * Math.sin(asleep * 2), blink: Math.max(blink, act.blink || 0), arms, look: act.look || b.looks, tail: act.tail ?? live * (8 + 7 * Math.sin(asleep * 1.4)) - bob, ears: (typeof act.ears === 'number' ? act.ears : 0) + bob * 0.9,
        head: { yaw: (b.head || 0) + (act.head?.yaw || 0), pitch: (act.head?.pitch || 0) + bob * 0.5 + 3 * live * (1 - this.page), roll: (act.head?.roll || 0) + 3 * live * Math.sin(asleep * 0.7) },
      };
    }

    /** Where one boat and whoever is in it are drawn: everything that hangs on the camera. */
    place(b) {
      const { cam } = this, lying = this.page > 0 ? this.lean * RAD : 0, act = b.met !== null && b !== this.captain ? FLEET[b.id].does(Math.min(7, this.clock - b.met)) : {}, t = b.greets ? this.clock - b.greets : 99, more = t < 7 ? FLEET[b.id].does(t) : {};
      const tip = (v) => [v[0], v[1] * Math.cos(lying) + v[2] * Math.sin(lying), v[2] * Math.cos(lying) - v[1] * Math.sin(lying)]; // On a page a boat lies as if it were drawn there: it is stood up again as the page tips.
      const up = tip(b.up), cos = Math.cos(b.heading), sin = Math.sin(b.heading), ahead = tip([cos, 0, -sin]), X = unit(add(ahead, up, -dot(ahead, up))), Z = cross(X, up), lay = lying > 0 ? smooth(0, 0.9, lying) : 0, fold = b.fold;
      const rise = b.y + lay * 2.6, near = lay * rise / cam.eye[1], k = b.size * (1 - near), at = [mix(b.x, cam.eye[0], near), rise, mix(b.z - 0.75 * b.size * lay * fold, cam.eye[2], near)], hop = ((act.hop || 0) + (more.hop || 0)) / RS.UNIT, squash = act.squash || more.squash || 0;
      const hull = hop > 0 && FLEET[b.id].brings === 'bounce' ? add(at, up, hop * 0.45 * k) : at;
      const stands = unit(mix3(up, tip(UP), 0.5)), foot = add(add(hull, up, RS.DECK * k * fold), stands, (hull === at ? hop : hop * 0.55) * k), ground = PF.specOf(b.id).ground ?? PF.GROUND.sit;
      const middle = add(foot, stands, 2.2 * k), back = unit(mix3(unit(add(cam.eye, middle, -1)), UP, smooth(0.6, 1, this.page))), tall = unit(add(stands, back, -dot(stands, back))), side = cross(tall, back), high = (ground / RS.UNIT) * k * (1 - squash), origin = add(foot, tall, high);
      const deep = unit(add(tip([0, 0, 1]), stands, -dot(tip([0, 0, 1]), stands))), over = cross(stands, deep); // The friend's own space, in the world: right, up and toward us.
      const row = (v, s) => [s * dot(v, over), -s * dot(v, stands), s * dot(v, deep)];
      return { b, hull, matrix: [...X.map((v) => v * k * mix(0.68, 1, fold)), 0, ...up.map((v) => v * k * fold), 0, ...Z.map((v) => v * k * mix(0.1, 1, fold)), 0, ...hull, 1], view: [row(side, 1), row(tall, -1), row(back, 1)], at: origin, right: side.map((v) => v * (1 + squash * 0.5)), up: tall.map((v) => v * (1 - squash)), back, away: Math.hypot(...add(cam.eye, middle, -1)), size: k };
    }

    /** Gives back the memory of the pictures, until the next voyage. */
    furl() {
      const { gl, canvas, sheets } = this;
      for (const { picture, ways, canvas: drawn } of Object.values(sheets)) { gl.deleteTexture(picture); gl.deleteTexture(ways); drawn.width = 0; }
      this.sheets = {}; this.sea.write(null); canvas.width = canvas.height = 1; this.glass.open(1, 1); gl.flush();
    }

    /**
     * Draws a frame. Those nearest are drawn anew the most often, `most` of them at a time; the rest keep the drawing they have, and only move. One at a time, the
     * drawings rest for twice as long as the last one took, so that a slow machine has slower friends on a sea that still runs. `drew` says whether there was one.
     */
    draw(dt, most = 1) {
      const { gl, canvas, mood, sea, crew, weather, boats, captain: c } = this, cam = this.camera(dt), dots = canvas.width / this.wide;
      const placed = boats.filter((b) => b === c || b.home).map((b) => this.place(b)), water = this.water;
      for (const p of placed) p.night = mood.night * RS.atSea(p.b.z, this.front);
      const seen = placed.filter((p) => { const [x, y, w] = this.project(p.at); return w > 0.5 && w < 260 && x > -240 && x < this.wide + 240 && y > -260 && y < this.tall + 260; });

      // Drawings that are due.
      const from = performance.now(), due = most === 1 && from < this.rests ? [] : seen.map((p) => { const every = p.b === c ? 0.085 : p.away < 27 ? 0.10 : p.away < 48 ? 0.20 : p.away < 90 ? 0.55 : 1.2, busy = p.b.met !== null && this.clock - p.b.met < 5 ? 0.55 : 1; return [(this.clock - p.b.drawn) / (every * busy), p]; }).filter(([k, p]) => k >= 1 || !this.sheets[p.b.id]).sort((a, b) => b[0] - a[0]);
      due.slice(0, Math.max(most, placed.some((p) => !this.sheets[p.b.id]) ? 2 : 0)).forEach(([, p]) => {
        const { b } = p, sheet = (this.sheets[b.id] ||= new RS.Sheet(gl, b.id, this.soft));
        const high = (7.4 * p.size * canvas.height) / (2 * Math.tan(cam.lens / 2) * p.away); // Of its sheet on the canvas, in pixels.
        sheet.draw(this.pose(b), p.view, b.id !== 'claude' && b.glow > 0.04 ? 1.2 * smooth(0, 0.6, b.glow) : 0, high < 100 ? 128 : high < 270 ? 256 : high < 400 ? 384 : 512);
        b.drawn = this.clock;
      });
      this.drew = due.length > 0; if (this.drew) this.rests = 3 * performance.now() - 2 * from;

      // Every lamp is where the drawing has it.
      let lit = 0; const alone = this.mode === 'crest' ? smooth(1, 6, this.since) : this.mode === 'dawn' ? 1 : 0; // From the top of the swell each light is one of its own, until they all go up.
      for (const p of placed) {
        const { b } = p, sheet = this.sheets[b.id], ink = this.inks[b.id];
        if (!sheet || b.glow < 0.02) continue;
        const [x, y, z] = sheet.lamp, at = [0, 1, 2].map((i) => p.at[i] + (p.right[i] * x - p.up[i] * y + p.back[i] * z) / RS.UNIT * p.size), flicker = 1 + 0.025 * Math.sin(this.clock * 9 + b.seed) + 0.015 * Math.sin(this.clock * 23 + b.seed);
        const since = b === c || b.met === null ? 9 : this.clock - b.met, bloom = 1 + 0.55 * Math.exp(-since * 1.8) * Math.sin(Math.min(since * 4, Math.PI));
        p.lamp = [...at, mix(b === c ? 14 + 13 * b.raise : 13.5 + 5 * b.raise, b === c ? 11 + 9 * b.raise : 8.2 + 11 * b.raise, alone) * b.glow * bloom * flicker * mix(1, 1 + 2.2 * smooth(0, 5, this.mode === 'dawn' ? this.since : 0), 1)];
        const [across, , deep] = this.project(p.lamp), off = Math.max(-across, across - this.wide, 0);
        if (deep < -p.lamp[3] || (deep > 0 && off > this.wide * 0.5 && off * deep / this.tall > p.lamp[3])) continue; // Behind the camera, or so far to the side that none of its light is seen.
        this.lamps.set(p.lamp, lit * 4); this.lampInks.set(ink.ink, lit * 3); this.lampHands[lit] = ink.hand; lit++;
      }
      const shining = placed.filter((p) => p.lamp).map((p) => p.lamp);
      if (this.flash && this.clock - this.flash.at < 2.2) shining.push([this.flash.x, this.flash.y, this.flash.z, 26 * Math.exp(-(this.clock - this.flash.at) * 1.1)]);
      const near = (at) => { const list = shining.map((l) => [Math.hypot(l[0] - at[0], l[1] - at[1], l[2] - at[2]) / l[3], l]).filter(([k]) => k < 1.25).sort((p, q) => p[0] - q[0]).slice(0, RS.CAST_LIGHT), out = new Float32Array(RS.CAST_LIGHT * 4); list.forEach(([, l], i) => out.set(l, i * 4)); return { uLamps: list.length, uLamp: out }; };

      const storm = mood.storm, { paper, dusk } = this.sheet, air = WEATHER[dusk ? 1 : 0], day = mix3(paper.day, air.storm, storm * 0.85), rule = mix3(mix3(paper.rule, air.sea, mood.wild), air.lead, storm * 0.9), dark = PAPER.dark, faint = mix3(PAPER.night, PAPER.moonlit, mood.moon), moonAt = unit([-0.13, 0.118, -0.98]);
      const wave = { uTime: water.t, uSwell: water.swell, uFront: water.front, uGreat: water.great, uCrest: water.crest, uBroad: water.broad }, sheetInk = { uDay: day, uDayRule: rule, uDark: dark, uDarkRule: faint, uMargin: paper.margin, uCream: PAPER.cream, uDots: dots };
      this.glass.open(canvas.width, canvas.height); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(...mix3(day, dark, mood.night), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
      const { last } = this;
      const middle = this.page > 0.5 ? [cam.eye[0], cam.eye[2]] : [cam.eye[0] + cam.ahead[0] * 15, cam.eye[2] + cam.ahead[2] * 15];
      sea.draw({ ...wave, ...sheetInk, uSeen: cam.seen, uMiddle: middle, uEye: cam.eye, uWild: mood.wild, uNight: mood.night, uTone: 0.42 * storm * (1 - mood.night * 0.6), uMoon: mood.moon, uSun: mood.moon > 0.02 ? moonAt : unit([-0.45, 0.62, 0.64]), uOwned: this.owned, uFirst: last ? last.first : 0, uApart: last ? last.apart : 1, uAcross: last ? last.across : 1, uSpan: last ? last.span : [0, 1],
        uInkOn: (1 - smooth(60, 110, this.far)) * (this.mode === 'dawn' || this.mode === 'sheet' ? 0 : 1), uInkAt: this.inkAt, uLit: lit, uLamp: this.lamps, uLampInk: this.lampInks, uLampHand: this.lampHands, uOwnInk: this.ownInks, uOwnHand: this.ownHands });
      if (cam.pitch < 62) weather.drawSky({ ...sheetInk, uRight: cam.right, uUp: cam.up, uAhead: cam.ahead, uLens: [Math.tan(cam.lens / 2) * this.wide / this.tall, Math.tan(cam.lens / 2)], uNight: mood.night, uStorm: storm, uMoon: mood.moon, uStars: mood.stars, uTime: this.clock, uMorning: this.morning, uMoonAt: moonAt, uBearing: Math.atan2(-cam.eye[0], 560), uRain: mood.rain });

      const shared = { uSeen: cam.seen, uEye: cam.eye, uPaper: mix3(dark, dark.map((v) => v * 1.25), mood.moon * 0.6), uCream: PAPER.day, uDots: dots };
      seen.sort((a, b) => b.away - a.away);
      crew.boats(seen.filter((p) => p.b.fold > 0.02).map((p) => ({ matrix: p.matrix, sheet: this.inks[p.b.id].sheet, ink: this.inks[p.b.id].ink, hand: this.inks[p.b.id].hand, night: p.night, lamps: near(p.at) })), shared);
      crew.friends(seen.filter((p) => this.sheets[p.b.id]).map((p) => ({ ...p, sheet: this.sheets[p.b.id], shine: p.b.met === null && p.b !== c ? clamp(0.86 + (p.b.glint || 0), 0, 1) : 1, lamps: near(p.at) })), shared);
      weather.drawBits({ uSeen: cam.seen, uRight: cam.right, uUp: cam.up });
      weather.drawRain({ uTime: this.clock % 600, uRain: mood.rain, uAspect: this.wide / this.tall, uDots: dots, uSize: [canvas.width, canvas.height], uDrift: [-cam.eye[0] * 0.01, 0], uInk: mix3(air.lead, hex('#aeb4bd'), mood.night) });
      this.glass.show();
    }
  }

  Object.assign(RS, { Voyage });
})(globalThis.RuledSea = globalThis.RuledSea || {});
