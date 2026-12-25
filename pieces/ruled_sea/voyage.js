/*
 * The voyage: where everybody is, what the camera sees and what happens next.
 *
 * It goes `page` (a sheet of ruled paper, with somebody in a boat on one of the rules), `sea` (by day, through the weather and into the night, where the
 * others are), `crest` (all of the lights at once), `dawn` (the page goes flat again) and `sheet` (a page on which every rule is somebody's). `step(dt)` does all
 * of it, from what `steer`, `lift` and `at` say the reader does, and keeps to one stream of chance, so that a film of it comes out the same every time.
 *
 * Strangers have water between them: boats keep APART from middle to middle, and what comes closer is carried off, never touched.
 */
(function (RS) {
  'use strict';
  const PF = globalThis.PhyFriends, { cast } = PF, { clamp, mix, mix3, smooth, dot, cross, unit, add } = PF.space, { FLEET, between, partsOf: hex } = RS;
  const RAD = Math.PI / 180, UP = [0, 1, 0];
  const APART = 11.4; // Rules between the middles of two boats, each 8.2 long: their tips keep 3, which is four times what two strangers must have.
  const FULL = 21; // Everybody.
  const PAPER = { day: hex('#fbf9f3'), rule: hex('#c3d3e2'), sea: hex('#7da2be'), storm: hex('#c4c1ba'), lead: hex('#54555a'), dark: hex('#292a30'), night: hex('#5a6270'), moonlit: hex('#6f7a8b'), margin: hex('#dfa19a'), cream: hex('#fcf4e0'), ink: hex('#3d3c39') };
  const LENS = 38 * RAD;
  // Who is met after whom, and how far to the side; the first to answer is the first of these who is not at the helm.
  const FIRST = ['jiaoyue', 'phy'];
  const MEET = [['whitedeer', -15, 34], ['howdi', 13, 29], ['yuanyuan', -10, 30], ['terry', 16, 28], ['yuda', -19, 28], ['fruit', -7, 2], ['raze', 15, 30], ['brian', -14, 27], ['alfie', 9, 28], ['bardell', -17, 26], ['mumuyou', 14, 24], ['kevin', -6, 26],
    ['tanyuan', 18, 24], ['teni', -16, 24], ['mosing', 7, 26], ['weiwei', -11, 25], ['cowosus', 15, 22], ['yawei', -18, 24], ['claude', 6, 30]];
  // Where those who have a light sail: [across, ahead of the boat they follow], nearest first. They open like two wings, and the way ahead stays clear for whoever is next.
  const CONVOY = [[-23, -9], [23, -9], [-28, -25], [28, -25], [-37, -13], [37, -13], [-35, -40], [35, -40], [-42, -28], [42, -28], [-19, 13], [19, 13], [-51, -15], [51, -15], [-49, -44], [49, -44], [-33, 6], [33, 6], [-56, -31], [56, -31]];
  // Where the same twenty lie when all of the lights are seen at once, from the top of the one great swell: far enough apart that each is a light of its own.
  const SPREAD = [[-22, -33], [22, -33], [-41, -40], [41, -40], [-9, -48], [11, -49], [-29, -55], [31, -56], [-51, -60], [53, -61], [-17, -68], [2, -66], [21, -71], [-40, -77], [43, -78], [-63, -84], [65, -85], [-26, -90], [-3, -87], [27, -95]];
  /** The size of a name on the last page, in pixels. */
  RS.words = (wide, tall) => clamp(Math.min(tall / 44, wide / 29), 12, 24);
  const ease = (rate, dt) => 1 - Math.exp(-rate * dt);

  class Voyage {
    constructor(canvas, { captain = cast.host, calm = false, ui = {}, sound = null } = {}) {
      this.canvas = canvas; this.calm = calm; this.ui = ui; this.sound = sound;
      const gl = this.gl = RS.context(canvas);
      if (!gl) throw new Error('This browser has no WebGL 2.');
      this.glass = RS.glass(gl, (globalThis.devicePixelRatio || 1) > 1.4 ? 2 : 4); this.sea = new RS.Sea(gl); this.crew = new RS.Crew(gl, this.sea.grain); this.weather = new RS.Weather(gl, this.sea.grain);
      this.ids = cast.order.filter((id) => FLEET[id] && PF.specs[id]);
      this.sheets = {};
      this.inks = Object.fromEntries(this.ids.map((id) => [id, { ink: RS.inkOf(id), sheet: RS.sheetOf(id), hand: RS.HANDS.indexOf(FLEET[id].hand) }]));
      this.lamps = new Float32Array(FULL * 4); this.lampInks = new Float32Array(FULL * 3); this.lampHands = new Int32Array(FULL); this.ownInks = new Float32Array(FULL * 3); this.ownHands = new Int32Array(FULL); this.plucks = new Float32Array(FULL * 2); this.berths = new Float32Array(FULL);
      this.begin(captain);
    }

    chance() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }

    /** Opens the page anew, with somebody in the boat. */
    begin(captain) {
      const id = this.ids.includes(captain) ? captain : cast.host;
      Object.assign(this, { seed: 20261223, mode: 'page', since: 0, clock: 0, lit: 0, far: 0, mood: { swell: 0, night: 0, storm: 0, rain: 0, moon: 0, stars: 0, wild: 0 }, front: -1e4, morning: 0, great: 0, crestZ: 0, owned: 0, focus: null, lastFocus: null, named: null, flash: null, last: null, lifted: false, hinted: false, queue: null, moonrise: false, plans: [], close: 0, idle: 0, first: null, drive: null });
      this.weather.bits = []; this.pointer = null; this.steer = [0, 0];
      this.near = null; this.turned = this.side = 0;
      this.boats = this.ids.map((who, i) => ({ id: who, i, x: 0, z: 0, vx: 0, vz: 0, y: 0, vy: 0, up: UP, heading: 0, size: 1, met: null, glow: 0, raise: 0, lifts: 0, seed: (i * 7.31) % 6.28, yaw: 0, drawn: -9, home: null, slot: null, looks: [0, 0], shy: this.chance() }));
      this.captain = this.boats.find((b) => b.id === id);
      this.captain.met = 0;
      this.lay();
      this.ui.begin?.(id);
    }

    // ---- The page: how the sheet lies in the window

    get wide() { return this.canvas.clientWidth || innerWidth; } get tall() { return this.canvas.clientHeight || innerHeight; }
    /** Height of the lens: a window that is upright sees as far to the sides as it can. */
    get lens() { const aspect = this.wide / this.tall; return Math.min(66 * RAD, Math.max(LENS, 2 * Math.atan(Math.tan(23 * RAD) / aspect))); }

    /** The sheet as it opens: { rule: pixels between two rules, edge: pixels to the margin line, middle: [x, z] of the page in the middle of the window }. */
    lay() {
      const { wide, tall } = this, rule = clamp(Math.min(tall / 22, wide / 13), 26, 46), edge = Math.min(88, wide * 0.09), narrow = wide / rule < 30;
      this.sheet = { rule, edge, middle: [(wide / 2 - edge) / rule, 0], narrow };
      if (this.mode !== 'page') return;
      const c = this.captain;
      c.x = narrow ? this.sheet.middle[0] : this.sheet.middle[0] + Math.min(wide / rule * 0.22, 11); c.z = narrow ? 7 : 5;
      this.write();
    }

    /** Writes the title on the page itself, so that it goes to sea with it. */
    write() {
      const { rule, edge, narrow } = this.sheet, across = Math.min((this.wide - edge) / rule - 1.4, 30), down = 9, k = Math.min(2, globalThis.devicePixelRatio || 1) * rule, canvas = document.createElement('canvas');
      canvas.width = Math.min(4096, across * k); canvas.height = down * k;
      const pen = canvas.getContext('2d'), name = cast.friends[this.captain.id].name, scale = canvas.width / across, title = Math.min(2.5, across / 6.6), face = getComputedStyle(this.canvas).fontFamily;
      const put = (text, size, line, weight = 300) => { pen.font = `${weight} ${size * scale}px ${face}`; const fits = Math.min(1, (canvas.width - 8) / pen.measureText(text).width); if (fits < 1) pen.font = `${weight} ${size * scale * fits}px ${face}`; pen.fillText(text, 0.12 * scale, (line - 0.20) * scale); };
      pen.fillStyle = '#000';
      put('the ruled sea', title, 3);
      put(this.captain.id === cast.host ? 'nobody out here is alone.' : `${name} has the boat. nobody out here is alone.`, 0.80, 5);
      put(RS.touch ? 'drag to sail.' : 'drag, or use the arrow keys, to sail.', 0.62, narrow ? 6 : 6);
      this.sea.write(canvas);
      this.inkAt = [narrow ? 0.7 : 1, (narrow ? -11 : -8), across, down];
    }

    /** How the last page is laid out in this window: how many boats abreast, how many rules from one to the next, and how large they are. */
    plan() {
      const { wide, tall } = this, edge = Math.min(88, wide * 0.06), words = RS.words(wide, tall); let best = null;
      for (const across of wide < tall ? [3] : [4, 5, 7]) for (const apart of [1, 2, 3]) {
        let size = 0.7, over, rule, room;
        for (let i = 0; i < 12; i++) { // The size of a boat, the space over the first and the size of a rule hang on one another.
          over = 7.6 * size + (across > 5 ? 0.6 : 5.2); rule = (tall - words * (across > 5 ? 2.7 : 6.4)) / (over + (FULL - 1) * apart); room = (wide - edge * 1.2) / rule;
          size = mix(size, clamp(Math.min(room / across / 9.0, (across * apart - words * 2.25 / rule) / 7.6), 0.2, 2), 0.6);
        }
        if (!best || size * rule > best.size * best.rule) best = { across, apart, over, rule, room, size };
      }
      return { ...best, edge };
    }

    /** Where everybody sits on the last page: 21 boats on 21 rules, one each, in the order of the cast (cast.js), as on the gallery, in rows that go down the page like a stair. In a narrow window there are plain rules between. */
    settle() {
      const { wide, tall } = this, { across, apart, over, rule, room, size, edge } = this.plan(), first = Math.round(this.captain.z) - 8;
      this.boats.forEach((b, n) => { b.berth = [((n % across) + 0.5) * (room / across), first + n * apart]; b.rule = n; this.ownInks.set(this.inks[b.id].ink, n * 3); this.ownHands[n] = this.inks[b.id].hand; this.berths[n] = b.berth[0]; });
      this.last = { edge, first, across, apart, over, rule, room, size, middle: [(wide / 2 - edge) / rule, first - over + tall / rule / 2], span: [-edge / rule, room] };
      return this.last;
    }

    // ---- What the reader does

    /** The reader, or whoever sails for them, wants to go this way: [right, down the page], up to 1 long. */
    push(way) { this.steer = way; if (Math.hypot(...way) > 0.1) { this.idle = 0; if (this.mode === 'page') this.cast(); } }
    /** Lifts the lantern of whoever is at the helm, who also does what is their own to do, by day or by night; `only` lifts it and no more. */
    lift(only = false) {
      this.idle = 0;
      if (this.mode === 'page') { this.cast(); return; }
      const c = this.captain;
      if (!only && (this.mode === 'push' || this.mode === 'sea') && !(this.clock - c.shows < 4.6)) { c.shows = c.greets = this.clock; this.brings(c, FLEET[c.id].brings); }
      if (this.mood.night < 0.35 || this.mode === 'dawn' || this.mode === 'sheet' || c.lifts > 0.5) return;
      c.lifts = 1.9; this.lifted = true; this.sound?.strike(); this.sea.ripples.touch(c.x, c.z, 2.4, 0.9);
      for (const b of this.boats) if (!b.met && Math.hypot(b.x - c.x, b.z - c.z) < 130) b.glint = 1.6; // Eyes give a light back.
      for (const b of this.boats) if (b.met !== null && b !== c && this.clock - b.met > 4) this.later(0.35 + Math.hypot(b.x - c.x, b.z - c.z) * 0.02, () => { b.lifts = Math.max(b.lifts, 1.3); this.sound?.bell(b.i, 0.12); }); // And whoever has a lamp lifts it too, the nearest first.
    }
    /** Puts to sea. */
    cast() { this.mode = 'push'; this.since = 0; this.sea.ripples.touch(this.captain.x, this.captain.z, 3, 1.4); this.sound?.splash(); this.ui.cast?.(); }

    // ---- Time

    get water() { return { t: this.clock, swell: this.mood.swell, front: this.front, great: this.great, crest: this.crestZ }; }

    step(dt) {
      this.clock += dt; this.since += dt; this.idle += dt;
      const { mood, captain: c } = this;
      if (this.mode === 'page' || this.mode === 'push' || this.mode === 'sea') this.far = Math.max(this.far, 5 - c.z);
      this.moods(dt); this.story(dt); this.sail(dt); this.look(dt); this.wake(dt);
      const due = this.plans.filter(([at]) => at <= this.clock); this.plans = this.plans.filter(([at]) => at > this.clock); for (const [, does] of due) does();
      this.weather.step(dt, (x, z) => RS.under(x, z, this.water).y);
      this.sound?.mood({ ...mood, front: this.morning, speed: Math.hypot(c.vx, c.vz), sheet: this.mode === 'page' || this.mode === 'sheet' });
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
      if (this.mode === 'push' && this.since > 4.6) { this.mode = 'sea'; this.since = 0; }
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
        if (this.lit === this.boats.length - 1 && this.clock > this.boats.reduce((t, b) => Math.max(t, b.met || 0), 0) + 4.2) { this.mode = 'crest'; this.since = 0; this.ui.crest?.();
          const far = SPREAD.slice().sort((a, b) => a[1] - b[1]), rows = [], { across } = this.plan(); while (far.length) rows.push(...far.splice(0, across).sort((a, b) => a[0] - b[0])); // They lie as they will on the page of the morning, the first row furthest off.
          this.boats.filter((b) => b !== c).forEach((b, i) => { b.spot = rows[i]; });
        }
      }
      if (this.mode === 'crest') {
        const s = this.since;
        this.great = 19 * smooth(0.5, 6.5, s); this.crestZ += (RS.under(c.x, c.z, this.water).b - this.crestZ) * ease(s < 0.4 ? 60 : 2, dt);
        mood.swell += ((this.calm ? 0.35 : 0.95) - mood.swell) * ease(0.8, dt);
        for (const b of this.boats) { const at = 8.4 + Math.hypot(b.x - c.x, b.z - c.z) * 0.040; if (s >= at && s - dt < at) { b.lifts = 9; this.sound?.bell(b.i, 0.35); } } // One lamp after another goes up.
        if (s > 16) { this.mode = 'dawn'; this.since = 0; this.ui.dawn?.(); }
      }
      if (this.mode === 'dawn') {
        const s = this.since, k = smooth(0, 1, s / 9.5);
        this.front = mix(c.z - 520, c.z + 150, 1 - (1 - k) ** 1.5); this.morning = smooth(0, 6.5, s) * 1.25;
        this.great = 19 * (1 - smooth(1.5, 8.5, s)); mood.moon = Math.max(0, mood.moon - dt / 5); this.moonrise = false; mood.storm *= 1 - ease(1, dt); mood.stars *= 1 - ease(0.6, dt);
        if (s > 6.4 && !this.last) this.settle();
        if (this.last) this.owned = smooth(11.2, 13.4, s);
        mood.wild = Math.min(mood.wild, 1 - smooth(9, 12.5, s));
        if (s > 13.2) { this.mode = 'sheet'; this.since = 0; Object.assign(mood, { swell: 0, night: 0, wild: 0, storm: 0 }); this.owned = 1; this.great = 0; this.front = -1e4; this.ui.sheet?.(this.last); }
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
        const taken = new Set(this.boats.map((o) => o.slot)), side = Math.sign(b.x - c.x) || 1, friend = this.knows(b)?.slot != null && CONVOY[this.knows(b).slot], off = (i) => Math.hypot(CONVOY[i][0] - friend[0], CONVOY[i][1] - friend[1]);
        b.slot = CONVOY.map((_, i) => i).filter((i) => !taken.has(i)).sort((p, q) => (friend ? off(p) - off(q) : (Math.sign(CONVOY[p][0]) !== side) - (Math.sign(CONVOY[q][0]) !== side)) || p - q)[0];
        this.sound?.strike(0.5); this.sound?.bell(b.i, 0.8);
        this.sea.ripples.touch(b.x, b.z, 2.2, 1.1);
        this.brings(b, FLEET[b.id].brings);
        if (b === this.first) { this.moonrise = true; this.ui.hint?.(''); }
        this.ui.met?.(b.id, this.lit + 1);
      }
    }

    /** Moves the boats. */
    sail(dt) {
      const { captain: c, mood, mode } = this, water = this.water, sheet = mode === 'page' || mode === 'sheet';
      let way = this.steer;
      if ((this.drive || this.idle > 11) && mode === 'sea') way = this.pilot();
      if (mode === 'push') way = Math.hypot(...way) > 0.1 ? way : [-0.12, -0.8];
      if (mode === 'crest') way = [way[0] * 0.15, way[1] * 0.15 - 0.10];
      if (mode === 'dawn' || sheet) way = [0, 0];
      const held = this.focus && this.clock < this.focus.until ? 0.55 : 1, gust = smooth(0, 3, mode === 'push' ? this.since : 9);
      { // Whoever steers has the slope of the water to reckon with: down a swell it runs, and up one it labors.
        const lie = (dx, dz) => RS.under(c.x + dx, c.z + dz, water).y, slope = sheet ? [0, 0] : [(lie(1.5, 0) - lie(-1.5, 0)) / 3, (lie(0, 1.5) - lie(0, -1.5)) / 3];
        c.vx += ((way[0] * 11.5 * held * gust - c.vx) * 1.15 - slope[0] * 4.2) * dt; c.vz += ((way[1] * 11.5 * held * gust - c.vz) * 1.15 - slope[1] * 4.2) * dt;
        if (mode === 'sea' && this.lit < FULL - 1) c.vz -= 1.7 * dt; // There is a little current, away from the shore.
        if (c.z > 12) c.vz -= (c.z - 12) * dt * 2; // Nobody sails off the foot of the page.
        const side = c.x - clamp(c.x, -34, 58); c.vx -= side * dt * 1.2;
      }
      for (const b of this.boats) {
        if (b === c || !b.home) continue;
        if (b.berth) continue;
        let to;
        if (b.met !== null && b.slot !== null && this.clock > b.met + 1.6) {
          const [dx, dz] = b.spot || CONVOY[b.slot], spread = 1, narrow = Math.min(1, this.wide / this.tall / 1.5 + 0.25);
          to = [c.x + dx * spread * mix(narrow, 1, 0.35), c.z + dz * spread];
        } else to = [b.home[0] + 1.6 * Math.sin(this.clock * 0.21 + b.seed), b.home[1] + 1.2 * Math.cos(this.clock * 0.17 + b.seed)];
        const reach = [to[0] - b.x, to[1] - b.z], far = Math.hypot(...reach) || 1, pace = Math.min(b.spot ? 26 : 12.5, far * (b.spot ? 0.75 : 0.55));
        b.vx += ((reach[0] / far) * pace - b.vx) * ease(1.3, dt); b.vz += ((reach[1] / far) * pace - b.vz) * ease(1.3, dt);
      }
      if (!sheet && !this.last) for (let i = 0; i < this.boats.length; i++) for (let j = i + 1; j < this.boats.length; j++) { // Water between them all.
        const a = this.boats[i], b = this.boats[j];
        if ((a !== c && !a.home) || (b !== c && !b.home)) continue;
        const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, soft = APART + 3.5;
        if (d >= soft) continue;
        const k = (soft - d) / d, share = a === c ? 0.15 : b === c ? 0.85 : 0.5, most = Math.max(0, APART - d) / d;
        a.vx -= dx * k * share * 3 * dt * 2; a.vz -= dz * k * share * 3 * dt * 2; b.vx += dx * k * (1 - share) * 3 * dt * 2; b.vz += dz * k * (1 - share) * 3 * dt * 2;
        a.x -= dx * most * share; a.z -= dz * most * share; b.x += dx * most * (1 - share); b.z += dz * most * (1 - share);
      }
      if (this.last) this.land(this.mode === 'sheet' ? 1 : smooth(6.4, 12.4, this.since));
      for (const b of this.boats) {
        if (b !== c && !b.home) continue;
        if (!this.last) { b.x += b.vx * dt; b.z += b.vz * dt; }
        this.float(b, dt, water);
      }
    }

    /** Takes everybody `k` of the way to their place on the last page. Two whose ways cross go round one another. */
    land(k) {
      const { boats } = this, size = mix(1, this.last.size, k), cell = [8.2 * size, 6.2 * size], ends = smooth(0, 0.12, k) * smooth(1, 0.88, k);
      for (const b of boats) { b.from ||= [b.x, b.z]; Object.assign(b, { x: mix(b.from[0], b.berth[0], k), z: mix(b.from[1], b.berth[1], k), vx: 0, vz: 0, size }); }
      if (ends) for (let i = 0; i < boats.length; i++) for (let j = i + 1; j < boats.length; j++) { // In lengths of a boat, along the way that one goes past the other, and to the side of it.
        const a = boats[i], b = boats[j], was = [0, 1].map((n) => (b.from[n] - a.from[n]) / cell[n]), goes = [0, 1].map((n) => (b.berth[n] - a.berth[n]) / cell[n] - was[n]), far = Math.hypot(...goes) || 1, way = goes.map((v) => v / far);
        const along = was[0] * way[0] + was[1] * way[1] + far * k, aside = was[1] * way[0] - was[0] * way[1], give = Math.max(0, 1.15 - Math.abs(aside)) * Math.max(0, 1 - (along / 1.9) ** 2) ** 2 * ends * 0.5 * (aside < 0 ? -1 : 1);
        a.x += way[1] * give * cell[0]; a.z -= way[0] * give * cell[1]; b.x -= way[1] * give * cell[0]; b.z += way[0] * give * cell[1];
      }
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
      const { captain: c, mood, mode } = this, sheet = mode === 'sheet' || mode === 'page';
      if (this.focus && this.clock > this.focus.until) this.focus = null;
      this.close += ((this.focus ? 1 : 0) - this.close) * ease(this.focus ? 2.6 : 1.7, dt);
      for (const b of this.boats) {
        b.lifts = Math.max(0, b.lifts - dt); b.raise += ((b.lifts > 0.35 ? 1 : 0) - b.raise) * ease(6.5, dt); b.glint = Math.max(0, (b.glint || 0) - dt);
        const wants = b === c ? smooth(0.18, 0.55, mood.night) : b.met !== null ? 1 : 0;
        b.glow += (wants * (1 - smooth(4, 10, mode === 'dawn' ? this.since : mode === 'sheet' ? 99 : 0)) - b.glow) * ease(b === c ? 2.2 : 3.4, dt);
        let yaw = b.yaw, look = [0, 0], head = 0;
        if (b === c) {
          const steer = clamp(c.vx * 7.5, -52, 52); yaw = sheet ? 0 : steer;
          const eye = this.focus?.boat || (mood.night > 0.6 && this.boats.filter((o) => o.met === null && o.home).sort((p, q) => Math.hypot(p.x - c.x, p.z - c.z) - Math.hypot(q.x - c.x, q.z - c.z))[0]);
          if (eye && !sheet && mode === 'sea') { const side = Math.sign(eye.x - c.x) || 1, near = smooth(50, 12, Math.hypot(eye.x - c.x, eye.z - c.z)); yaw = mix(yaw, side * 34, near); head = side * 24 * near; look = [side * 0.8 * near, -0.2]; }
          if (mode === 'crest' || (mode === 'dawn' && !this.last)) { yaw = 24 * Math.sin(this.since * 0.42); head = 22 * Math.sin(this.since * 0.42 + 0.3); look = [0.6 * Math.sin(this.since * 0.42), -0.5]; }
        } else if (b.home) {
          const side = clamp((c.x - b.x) / 14, -1, 1); yaw = b.met === null ? side * 26 : side * 30; head = side * 16; look = [side * 0.7, 0.1];
          const friend = b.met !== null && this.clock - b.met > 5 && Math.sin(this.clock * 0.5) > -0.2 && this.knows(b); // Friends turn to one another now and then.
          if (friend && friend.met !== null) { const way = Math.sign(friend.x - b.x) || 1; yaw = way * 34; head = way * 22; look = [way * 0.9, 0]; }
          if (mode === 'crest') { yaw *= 0.4; head *= 0.3; }
        }
        if (sheet || this.last) { // On a page they look at the reader's hand.
          const p = this.pointer; yaw = b.rule === undefined ? 14 : ((b.rule * 37) % 5 - 2) * 5; look = [0, 0]; head = 0;
          if (p) { const dx = p[0] - b.x, dz = p[1] - (b.z - 3 * b.size), near = smooth(26, 5, Math.hypot(dx, dz)); look = [clamp(dx / 5, -1, 1) * near, clamp(dz / 5, -1, 1) * near]; head = clamp(dx * 3, -34, 34) * near; yaw = mix(yaw, clamp(dx * 2, -20, 20), near); }
        }
        const swift = ease(3.2, dt);
        b.turn = (b.turn || 0) + (yaw - (b.turn || 0)) * swift; b.head = (b.head || 0) + (head - (b.head || 0)) * swift; b.looks = b.looks.map((v, i) => v + (look[i] - v) * ease(9, dt));
      }
      for (let i = 0; i < FULL * 2; i++) this.plucks[i] = 0;
      for (const b of this.boats) if (b.pluck) { const t = this.clock - b.pluck.at; if (t > 3) b.pluck = null; else { const k = b.pluck.by * Math.exp(-t * 2.1); this.plucks[b.rule * 2] = k * Math.cos(t * 21); this.plucks[b.rule * 2 + 1] = k * 0.45 * Math.cos(t * 63) * Math.exp(-t * 3); } }
    }

    /** What boats leave on the water. */
    wake(dt) {
      const { ripples } = this.sea, { captain: c, mood, mode } = this;
      this.owe = (this.owe || 0) + dt;
      if (this.owe > 0.05) {
        this.owe = 0;
        for (const b of this.boats) { const v = Math.hypot(b.vx, b.vz); if ((b === c || b.home) && v > 1.2 && Math.hypot(b.x - c.x, b.z - c.z) < 26) ripples.touch(b.x - (b.vx / v) * 2.2, b.z - (b.vz / v) * 2.2, 1.0, 0.016 * Math.min(v, 9)); }
        if (this.pointer && (mode === 'page' || mode === 'sheet')) { const [x, z] = this.pointer, was = this.trail || [x, z], d = Math.hypot(x - was[0], z - was[1]); if (d > 0.05) ripples.touch(x, z, 0.75, Math.min(0.30, 0.05 + d * 0.10)); this.trail = [x, z]; }
      }
      const [x, z] = mode === 'page' ? this.sheet.middle : mode === 'sheet' ? this.last.middle : [c.x, c.z - 6];
      ripples.step(dt, [x, z], mood.rain, () => { this.crew.gl.bindVertexArray(this.weather.whole); this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4); });
    }

    /** A finger drawn over the last page plucks the rules it crosses. */
    pluck(from, to) {
      const { first, apart } = this.last;
      for (let n = Math.min(from, to); n <= Math.max(from, to); n++) { const k = (n - first) / apart, b = this.boats.find((o) => o.rule === k); if (b) { b.pluck = { at: this.clock, by: 0.34 }; b.nod = this.clock; this.sound?.pluck(k); } }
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
      const { captain: c, mood, mode, wide, tall } = this, page = mode === 'page' ? 1 : mode === 'push' ? 1 - smooth(0, 4.4, this.since) : mode === 'sheet' ? 1 : mode === 'dawn' ? smooth(5.6, 12.4, this.since) : 0, crest = mode === 'crest' ? smooth(0.8, 8, this.since) : mode === 'dawn' ? 1 : 0, lens = Math.min(70 * RAD, this.lens * (1 + 0.26 * crest * (1 - page))), flat = (sheet) => ({ to: [sheet.middle[0], 0, sheet.middle[1]], back: tall / (2 * sheet.rule * Math.tan(lens / 2)), pitch: 90, yaw: 0 });
      const near = this.near ||= { x: c.x, z: c.z, y: 0 };
      near.x += (c.x + c.vx * 0.55 - near.x) * ease(2.2, dt); near.z += (c.z + c.vz * 0.40 - near.z) * ease(2.6, dt); near.y += (c.y - near.y) * ease(3.0, dt);
      const upright = wide / tall < 1, storm = mood.storm;
      let to = [near.x, near.y + 2.7, near.z - 3.2], back = mix(mix(23, 20.5, storm), 24.5, smooth(0.3, 1, mood.moon)), pitch = mix(mix(12, 7.5, storm), 8.4, mood.moon), yaw = clamp(c.vx * 0.55, -5, 5);
      if (this.close > 0.01) { const f = (this.focus || this.lastFocus)?.boat; if (this.focus) this.lastFocus = this.focus; if (f) { const k = this.close * 0.62, big = this.lastFocus.boat === this.first ? 1 : 0; to = mix3(to, [mix(c.x, f.x, 0.60), mix(c.y, f.y, 0.6) + 2.7, mix(c.z, f.z, 0.62)], k); back = mix(back, 17.5 + Math.hypot(f.x - c.x, f.z - c.z) * (0.46 - 0.08 * big) * (upright ? 1.5 : 1), this.close * 0.9); const at = Math.atan2(f.x - c.x, c.z - f.z) / RAD, side = this.side = Math.abs(at) > 6 || !this.side ? Math.sign(at) || 1 : this.side; if (Math.abs(at) < 100) yaw = mix(yaw, clamp(at - side * Math.max(upright ? 15 : 30, Math.abs(at) * 0.8), upright ? -58 : -24, upright ? 58 : 24), this.close); } } // Neither stands in front of the other.
      this.turned = (this.turned || 0) + (yaw - (this.turned || 0)) * ease(2.4, dt); yaw = this.turned;
      if (crest) { // Over the shoulder of whoever is on top of the swell, with everybody below and the moon over them.
        const off = Math.min(1.7, Math.max(1, 1.55 / (wide / tall))), tip = 13 * RAD, high = 25 * off, behind = 35 * off;
        to = mix3(to, [c.x + 3, near.y + high - 40 * Math.sin(tip), c.z + behind - 40 * Math.cos(tip)], crest); back = mix(back, 40, crest); pitch = mix(pitch, 13, crest); yaw = mix(yaw, -2 + 2.5 * Math.sin(this.since * 0.22), crest);
      }
      let see = { to, back, pitch, yaw };
      if (page > 0) { const one = flat(mode === 'page' || mode === 'push' ? this.sheet : this.last || this.settle()); see = { to: mix3(see.to, one.to, page), back: Math.exp(mix(Math.log(see.back), Math.log(one.back), page)), pitch: mix(see.pitch, 90, page), yaw: see.yaw * (1 - page) }; }
      const p = see.pitch * RAD, q = see.yaw * RAD, ahead = [Math.sin(q) * Math.cos(p), -Math.sin(p), -Math.cos(q) * Math.cos(p)], right = [Math.cos(q), 0, Math.sin(q)], up = cross(right, ahead).map((v) => v);
      let eye = add(see.to, ahead, -see.back);
      if (page < 1) { // It never goes under the water, and no swell comes between it and the boat for long.
        const water = this.water; let rise = 0;
        for (const k of [0, 0.25, 0.5, 0.72]) { const at = mix3(eye, [c.x, c.y + 2.2, c.z], k), over = RS.under(at[0], at[2], water).y + mix(2.6, 0.5, k) - at[1]; rise = Math.max(rise, over / (1 - k)); }
        this.risen = (this.risen || 0) + (rise - (this.risen || 0)) * ease(rise > (this.risen || 0) ? 4.5 : 1.1, dt);
        eye = add(eye, UP, Math.max(this.risen, RS.under(eye[0], eye[2], water).y + 1.3 - eye[1]) * (1 - page));
      }
      const far = [right, up, ahead], d = (a) => dot(a, eye);
      this.page = page; this.lean = Math.max(0, see.pitch - 15) * page;
      this.cam = { eye, right, up, ahead, lens, pitch: see.pitch, seen: RS.multiply(RS.perspective(lens, wide / tall, 0.4, 900), [far[0][0], far[1][0], -far[2][0], 0, far[0][1], far[1][1], -far[2][1], 0, far[0][2], far[1][2], -far[2][2], 0, -d(right), -d(up), d(ahead), 1]) };
      return this.cam;
    }

    /** Where a point of the world is in the window, in its pixels, and how far off. */
    project([x, y, z]) { const m = this.cam.seen, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(0.5 + 0.5 * (m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * this.wide, (0.5 - 0.5 * (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * this.tall, w]; }
    /** The place on the flat page under a pixel of the window. */
    ground(px, py) { const { eye, right, up, ahead, lens } = this.cam, k = Math.tan(lens / 2), u = (px / this.wide * 2 - 1) * k * this.wide / this.tall, v = (1 - py / this.tall * 2) * k, way = [0, 1, 2].map((i) => ahead[i] + right[i] * u + up[i] * v), t = -eye[1] / (way[1] || -1e-6); return [eye[0] + way[0] * t, eye[2] + way[2] * t]; }

    // ---- Drawing

    /** What somebody does at this moment. */
    pose(b) {
      const t = b.met !== null && b !== this.captain ? this.clock - b.met : b.greets ? this.clock - b.greets : -1, act = t >= 0 && t < 7 ? FLEET[b.id].does(t) : {}, asleep = this.clock * 0.9 + b.seed, blink = Math.max(0, 1 - Math.abs(((this.clock + b.seed * 3) % (3.1 + b.shy * 2.4)) - 0.09) / 0.09);
      const nod = b.nod ? Math.max(0, 1 - (this.clock - b.nod) / 0.7) : 0, bob = clamp(-b.vy * 2.2, -11, 11);
      if (b.id === 'claude') return { yaw: b.turn, laptop: b === this.captain ? smooth(0.05, 0.6, b.glow) : b.met !== null ? 1 : 0.0, look: act.look || [b.looks[0] * 0.8, b.looks[1]], blink, squash: 0.02 * Math.sin(asleep * 2) + nod * 0.10, ...(act.feel === 'happy' ? { feel: 'happy' } : {}), arms: act.arms || (b.raise > 0.05 ? { R: 40 * b.raise, L: 40 * b.raise } : {}) };
      const low = [82, 52, 48], high = [100, -26, 30], lamp = b.glow > 0.04 ? { to: mix3(low, high, smooth(0, 1, b.raise)), k: Math.min(1, b.glow * 1.6) } : null, { hop: _, squash: __, ...own } = act;
      const arms = { ...(lamp ? { L: lamp } : {}), ...act.arms }; if (act.arms?.L && lamp && act.arms.L.k < 1) arms.L = { to: mix3(lamp.to, act.arms.L.to, act.arms.L.k), k: 1 };
      return {
        ...own, yaw: b.turn, breath: Math.sin(asleep * 2), blink: Math.max(blink, act.blink || 0), arms, look: act.look || b.looks, tail: act.tail ?? 8 + 7 * Math.sin(asleep * 1.4) - bob, ears: (typeof act.ears === 'number' ? act.ears : 0) + bob * 0.9 - nod * 14,
        head: { yaw: (b.head || 0) + (act.head?.yaw || 0), pitch: (act.head?.pitch || 0) + bob * 0.5 + (this.page > 0.5 ? 0 : 3), roll: (act.head?.roll || 0) + 3 * Math.sin(asleep * 0.7) + nod * 7 },
      };
    }

    /** Where one boat and whoever is in it are drawn: everything that hangs on the camera. */
    place(b) {
      const { cam } = this, lying = this.page > 0 ? this.lean * RAD : 0, act = b.met !== null && b !== this.captain ? FLEET[b.id].does(Math.min(7, this.clock - b.met)) : {}, t = b.greets ? this.clock - b.greets : 99, more = t < 7 ? FLEET[b.id].does(t) : {};
      const tip = (v) => [v[0], v[1] * Math.cos(lying) + v[2] * Math.sin(lying), v[2] * Math.cos(lying) - v[1] * Math.sin(lying)]; // On a page a boat lies as if it were drawn there: it is stood up again as the page tips.
      const up = tip(b.up), cos = Math.cos(b.heading), sin = Math.sin(b.heading), ahead = tip([cos, 0, -sin]), X = unit(add(ahead, up, -dot(ahead, up))), Z = cross(X, up), k = b.size, lay = lying > 0 ? smooth(0, 0.9, lying) : 0;
      const pluck = this.owned && b.pluck ? this.plucks[b.rule * 2] * Math.sin(Math.PI * (b.x - this.last.span[0]) / (this.last.span[1] - this.last.span[0])) : 0;
      const rise = b.y + lay * 2.6 * k, near = lay * rise / cam.eye[1], at = [mix(b.x, cam.eye[0], near), rise, mix(b.z - 0.75 * k * lay, cam.eye[2], near) + pluck], hop = ((act.hop || 0) + (more.hop || 0)) / RS.UNIT, squash = act.squash || more.squash || 0;
      const hull = hop > 0 && FLEET[b.id].brings === 'bounce' ? add(at, up, hop * 0.45 * k) : at;
      const stands = unit(mix3(up, tip(UP), 0.5)), foot = add(add(hull, up, RS.DECK * k), stands, (hull === at ? hop : hop * 0.55) * k), ground = PF.specOf(b.id).ground ?? PF.GROUND.sit;
      const middle = add(foot, stands, 2.2 * k), back = unit(add(cam.eye, middle, -1)), tall = unit(add(stands, back, -dot(stands, back))), side = cross(tall, back), high = (ground / RS.UNIT) * k * (1 - squash), origin = add(foot, tall, high);
      const deep = unit(add(tip([0, 0, 1]), stands, -dot(tip([0, 0, 1]), stands))), over = cross(stands, deep); // The friend's own space, in the world: right, up and toward us.
      const row = (v, s) => [s * dot(v, over), -s * dot(v, stands), s * dot(v, deep)];
      return { b, hull, matrix: [...X.map((v) => v * k), 0, ...up.map((v) => v * k), 0, ...Z.map((v) => v * k), 0, ...hull, 1], view: [row(side, 1), row(tall, -1), row(back, 1)], at: origin, right: side.map((v) => v * (1 + squash * 0.5)), up: tall.map((v) => v * (1 - squash)), back, away: Math.hypot(...add(cam.eye, middle, -1)), size: k };
    }

    /** Draws a frame. Those nearest are drawn anew the most often, `most` of them at a time; the rest keep the drawing they have, and only move. */
    draw(dt, most = 1) {
      const { gl, canvas, mood, sea, crew, weather, boats, captain: c } = this, cam = this.camera(dt), dots = canvas.width / this.wide;
      const placed = boats.filter((b) => b === c || b.home).map((b) => this.place(b)), water = this.water;
      for (const p of placed) p.night = mood.night * RS.atSea(p.b.z, this.front);
      const seen = placed.filter((p) => { const [x, y, w] = this.project(p.at); return w > 0.5 && w < 260 && x > -240 && x < this.wide + 240 && y > -260 && y < this.tall + 260; });

      // Drawings that are due.
      const due = seen.map((p) => { const every = p.b === c || p.away < 27 ? 0.085 : p.away < 48 ? 0.14 : p.away < 90 ? 0.34 : 0.8, busy = p.b.met !== null && this.clock - p.b.met < 5 ? 0.55 : 1; return [(this.clock - p.b.drawn) / (every * busy), p]; }).filter(([k, p]) => k >= 1 || !this.sheets[p.b.id]).sort((a, b) => b[0] - a[0]);
      due.slice(0, Math.max(most, placed.some((p) => !this.sheets[p.b.id]) ? 2 : 0)).forEach(([, p]) => {
        const { b } = p, sheet = (this.sheets[b.id] ||= new RS.Sheet(gl, b.id));
        sheet.draw(this.pose(b), p.view, b.id !== 'claude' && b.glow > 0.04 ? 1.2 * smooth(0, 0.6, b.glow) : 0);
        b.drawn = this.clock;
      });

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

      const storm = mood.storm, day = mix3(PAPER.day, PAPER.storm, storm * 0.85), rule = mix3(mix3(PAPER.rule, PAPER.sea, mood.wild), PAPER.lead, storm * 0.9), dark = PAPER.dark, faint = mix3(PAPER.night, PAPER.moonlit, mood.moon), moonAt = unit([-0.13, 0.118, -0.98]);
      const wave = { uTime: water.t, uSwell: water.swell, uFront: water.front, uGreat: water.great, uCrest: water.crest }, sheetInk = { uDay: day, uDayRule: rule, uDark: dark, uDarkRule: faint, uMargin: PAPER.margin, uCream: PAPER.cream, uDots: dots };
      this.glass.open(canvas.width, canvas.height); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(...mix3(day, dark, mood.night), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
      const span = this.last ? this.last.span : [0, 1];
      const middle = this.page > 0.5 ? [cam.eye[0], cam.eye[2]] : [cam.eye[0] + cam.ahead[0] * 15, cam.eye[2] + cam.ahead[2] * 15];
      sea.draw({ ...wave, ...sheetInk, uSeen: cam.seen, uMiddle: middle, uEye: cam.eye, uWild: mood.wild, uNight: mood.night, uTone: 0.42 * storm * (1 - mood.night * 0.6), uMoon: mood.moon, uSun: mood.moon > 0.02 ? moonAt : unit([-0.45, 0.62, 0.64]), uOwned: this.owned, uFirst: this.last ? this.last.first : 0, uApart: this.last ? this.last.apart : 1, uBerth: this.berths, uSpan: span, uLead: PAPER.ink,
        uInkOn: (1 - smooth(60, 110, this.far)) * (this.mode === 'dawn' || this.mode === 'sheet' ? 0 : 1), uInkAt: this.inkAt, uLit: lit, uLamp: this.lamps, uLampInk: this.lampInks, uLampHand: this.lampHands, uOwnInk: this.ownInks, uOwnHand: this.ownHands, uPluck: this.plucks });
      if (cam.pitch < 62) weather.drawSky({ ...sheetInk, uRight: cam.right, uUp: cam.up, uAhead: cam.ahead, uLens: [Math.tan(cam.lens / 2) * this.wide / this.tall, Math.tan(cam.lens / 2)], uNight: mood.night, uStorm: storm, uMoon: mood.moon, uStars: mood.stars, uTime: this.clock, uMorning: this.morning, uMoonAt: moonAt, uBearing: Math.atan2(-cam.eye[0], 560), uRain: mood.rain });

      const shared = { uSeen: cam.seen, uEye: cam.eye, uPaper: mix3(dark, dark.map((v) => v * 1.25), mood.moon * 0.6), uCream: PAPER.day, uDots: dots };
      seen.sort((a, b) => b.away - a.away);
      crew.boats(seen.map((p) => ({ matrix: p.matrix, sheet: this.inks[p.b.id].sheet, ink: this.inks[p.b.id].ink, hand: this.inks[p.b.id].hand, night: p.night, lamps: near(p.at) })), shared);
      crew.friends(seen.filter((p) => this.sheets[p.b.id]).map((p) => ({ ...p, sheet: this.sheets[p.b.id], shine: p.b.met === null && p.b !== c ? clamp(0.86 + (p.b.glint || 0), 0, 1) : 1, lamps: near(p.at) })), shared);
      weather.drawBits({ uSeen: cam.seen, uRight: cam.right, uUp: cam.up });
      weather.drawRain({ uTime: this.clock % 600, uRain: mood.rain, uAspect: this.wide / this.tall, uDots: dots, uSize: [canvas.width, canvas.height], uDrift: [-cam.eye[0] * 0.01, 0], uInk: mix3(PAPER.lead, hex('#aeb4bd'), mood.night) });
      this.glass.show();
    }
  }

  Object.assign(RS, { Voyage });
})(globalThis.RuledSea = globalThis.RuledSea || {});
