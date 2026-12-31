/*
 * Everybody at once (index.html#run): all of them get up and run on all fours, through a whole notebook of ruled paper, and we go along with them.
 *
 * Whoever is behind the title finds it. The sheet they sit on goes by with its names, blank pages follow, and when they are called back, or
 * have been through a page for each of them, the sheet comes round again and they sit down on it. They keep their rows and their columns all the way.
 *
 * Nobody is worked out while they run: each of a bound's drawings is made once, by a painter (painter.js), every other one before they set off and the rest
 * soon after, and from then on a frame is one picture each on a single canvas. Whoever is ready looks up and crouches, so that nobody is seen to wait.
 */
(function () {
  'use strict';
  const PF = globalThis.PhyFriends, { clamp, mix, smooth } = PF.space, { PACE, drawings, formation } = PF.motion;
  const LAMP = [-174, -117, 383, 287]; // Where the light of a lantern lies, about whoever has it.
  const FINEST = 0.8; // Pixels to a unit, at the most, of what is only seen in motion.
  const GATHERS = 0.9, SPEEDS = 0.7, RETURNS = 1.3; // Seconds in which they close up, in which the paper comes up to speed, and in which the sheet comes round.
  const HEAD = 46; // Pixels at the top for the way back.
  const chance = (i, n) => { const v = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };

  class Herd {
    /** `lie()` says how the sheet lies: { rule, margin, head, across, seats: [[x, ground]] }, in pixels of the window; and `back` is called when they have run enough. */
    constructor({ sheet, crowd, lie, painter, dark, calm, lamplight, back }) {
      Object.assign(this, { sheet, lie, painter, dark, calm, back, lamplight, clock: 0, last: 0, off: null, home: null, gone: 0, over: false, waiting: [], allowed: 4, pictures: [] });
      this.dots = Math.min(2, devicePixelRatio || 1);
      this.runners = crowd.map(({ id, canvas, block }, i) => ({ id, i, block, seat: canvas, foot: PF.specOf(id).ground ?? PF.GROUND.sit, late: 0.24 * chance(i, 1), rate: 1 + 0.05 * (chance(i, 2) - 0.5), sway: [4 + 3 * chance(i, 3), chance(i, 4)], phase: 0, ready: null }));
      this.paper = document.body.appendChild(Object.assign(document.createElement('section'), { className: 'herd', ariaHidden: true, innerHTML: '<div class="ground"></div>' + '<div class="leaf"><b></b></div>'.repeat(3) }));
      this.stage = document.body.appendChild(Object.assign(document.createElement('section'), { className: 'runners', ariaLabel: 'everybody, on the run', innerHTML: '<canvas aria-hidden="true"></canvas><button type="button" class="back">phy\'s fwiends</button>' }));
      this.leaves = [...this.paper.querySelectorAll('.leaf')]; this.canvas = this.stage.firstElementChild; this.pen = this.canvas.getContext('2d');
      this.stage.onclick = () => back();
      this.layout();
    }

    /** Takes the size of the window, and finds everybody a place in it: their own seat, if all the seats are in sight. */
    layout() {
      const { runners, canvas, dots } = this, lie = (this.sheets = this.lie()), [wide, deep] = [innerWidth, innerHeight], unit = lie.rule / 64, ys = lie.seats.map(([, y]) => y);
      const all = Math.min(...ys) > 200 * unit + 8 && Math.max(...ys) < deep - 8;
      this.form = all ? { unit, rule: lie.rule, places: lie.seats } : formation({ across: lie.across, count: runners.length, wide, deep, head: HEAD, rule: lie.rule });
      Object.assign(this, { wide, deep, unit, moves: !all });
      Object.assign(canvas, { width: Math.round(wide * dots), height: Math.round(deep * dots) });
      this.speed = (this.form.unit * PACE.STRIDE) / PACE.BEAT; // Pixels of paper a second.
      this.paper.style.setProperty('--margin-at', `${lie.margin}px`);
      if (this.calm && this.off !== null) { this.gone = wide; this.draw(); }
    }

    /** Has pictures made of some drawings, for a friend seen at so many pixels to a unit. */
    made(runner, shots, view, unit) {
      const scale = Math.round(view[2] * unit) / view[2];
      return Promise.all(shots.map(async ({ t, pose, up, holds }) => {
        await new Promise((turn) => { this.waiting.push(turn); });
        const picture = await this.painter.paint(runner.id, pose, { view, scale, dark: this.dark, holds });
        if (this.over) picture.close(); else this.pictures.push(picture);
        return { t, up, view, picture };
      }));
    }

    /** Everybody gets up, all of them together, as soon as there are pictures enough. */
    async begin() {
      const { runners, dots, dark, form } = this, act = (runner) => (runner.block && dark ? (t) => ({ laptop: Math.max(1 - smooth(-0.13, -0.03, t), 0) }) : undefined), fine = Math.min(this.painter.dots, dots);
      this.draw(); document.documentElement.classList.add('running'); this.run();
      if (dark) this.lamp = await this.light(); if (this.over) return;
      for (const runner of runners) runner.shots = drawings(runner.id, { holds: dark && !runner.block ? PF.lantern : null, act: act(runner) });
      if (this.calm) { // They are seen in the middle of it, and nothing moves.
        await Promise.all(runners.map(async (runner) => { runner.bound = await this.made(runner, [runner.shots.bound[Math.floor(PACE.STEPS * (0.28 + 0.12 * chance(runner.i, 5)))]], PF.VIEW.bound, form.unit * fine); }));
        if (!this.over) { this.off = 0; this.clock = 9; this.gone = this.wide; this.draw(); cancelAnimationFrame(this.frame); } return;
      }
      const some = async (runner, odd) => { (await this.made(runner, runner.shots.bound.filter((_, n) => n % 2 === odd), PF.VIEW.bound, Math.min(FINEST, form.unit * fine))).forEach((shot, n) => { runner.bound[2 * n + odd] = shot; }); };
      await Promise.all(runners.map(async (runner) => {
        runner.bound = []; [runner.rises] = await Promise.all([this.made(runner, runner.shots.rises, PF.VIEW.run, this.unit * fine), some(runner, 0)]);
        runner.ready = this.clock;
      }));
      if (this.over) return;
      this.off = this.clock + 0.2; // Whoever was the last to crouch has done so.
      await Promise.all(runners.map((runner) => some(runner, 1)));
      if (!this.over) for (const runner of runners) this.made(runner, runner.shots.lands, PF.VIEW.run, this.unit * fine).then((lands) => { runner.lands = lands; });
    }

    /** The light of a lantern, as a picture. */
    async light() {
      const image = new Image(), [, , w, h] = LAMP, canvas = Object.assign(document.createElement('canvas'), { width: Math.round(w * this.unit * this.dots), height: Math.round(h * this.unit * this.dots) });
      image.src = this.lamplight; try { await image.decode(); canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height); } catch { /* They do without. */ }
      return canvas;
    }

    run() { this.last = performance.now(); const step = (now) => { this.frame = 0; if (this.over) return; this.step(clamp((now - this.last) / 1000, 0, 0.05)); this.last = now; if (!this.over) this.frame = requestAnimationFrame(step); }; this.frame ||= requestAnimationFrame(step); }

    /** Lets some of the pictures be made, as many in a frame as leave it time to be seen: a graphics card that is given all of them at once shows nothing else until it is done. */
    allow(took) {
      this.allowed = took > 0.025 ? Math.max(1, this.allowed / 2) : Math.min(12, this.allowed + 0.2);
      for (let i = 0; i < this.allowed && this.waiting.length && this.painter.jobs.length < 8; i++) this.waiting.shift()();
    }

    step(dt) {
      const { runners, wide } = this; this.clock += dt; this.allow(dt);
      const s = this.off === null ? -1 : this.clock - this.off;
      if (this.home) {
        const { at, from, far, speed } = this.home, u = clamp((this.clock - at) / RETURNS, 0, 1);
        this.gone = from + far * (3 * u * u - 2 * u ** 3) + speed * RETURNS * (u - 2 * u * u + u ** 3); // From the speed they have to none.
      } else if (s > 0) {
        this.gone += this.speed * smooth(0.1, 0.1 + SPEEDS, s) * dt;
        if (this.gone > wide * runners.length) { this.gone = wide * runners.length; if (!this.enough) { this.enough = true; this.back(); } }
      }
      for (const runner of runners) if (s > runner.late + runner.shots.long && !runner.down) runner.phase += (dt * (runner.pace ?? runner.rate)) / PACE.BEAT;
      this.draw();
      if (this.home && this.clock > this.home.at + this.home.lasts) this.finish();
    }

    /** What a runner is to be drawn as now, and whether that is how it sits. */
    shown(runner) {
      const { clock, off, home } = this, { rises, bound, lands, late, ready, shots } = runner, at = (list, t) => list.findLast((shot) => shot.t <= t) || list[0];
      if (this.calm) return bound?.[0];
      if (home && lands) { const t = clock - home.at - runner.lands0; if (t >= -shots.long) { runner.down = true; return at(lands, t); } }
      if (ready === null) return null;
      const s = off === null ? -1 : clock - off - late;
      if (s < shots.long) return at(rises, s);
      const n = Math.floor((runner.phase - Math.floor(runner.phase)) * PACE.STEPS) % PACE.STEPS; return bound[n] || bound[n - 1];
    }

    draw() {
      const { pen, canvas, dots, runners, form, sheets, unit, wide, clock, home, lamp, moves } = this, s = this.off === null ? -1 : clock - this.off, back = home ? clock - home.at : 0;
      const k = this.calm && this.off !== null ? 1 : moves ? smooth(0, GATHERS, s) * (1 - smooth(0.25, RETURNS, back)) : 0, now = mix(unit, form.unit, k), free = smooth(0.6, 2.6, s) * (1 - smooth(0, 0.8 * RETURNS, back));
      pen.setTransform(dots, 0, 0, dots, 0, 0); pen.clearRect(0, 0, wide, this.deep);
      const places = runners.map((runner) => { const [a, b] = [sheets.seats[runner.i], form.places[runner.i]]; return [mix(a[0], b[0], k) + free * PACE.DRIFT * now * Math.sin(2 * Math.PI * (clock / runner.sway[0] + runner.sway[1])), mix(a[1], b[1], k)]; });
      if (lamp) runners.forEach(({ block }, i) => { if (!block) pen.drawImage(lamp, places[i][0] + LAMP[0] * now, places[i][1] + (LAMP[1] - 133) * now, LAMP[2] * now, LAMP[3] * now); });
      runners.forEach((runner, i) => {
        const shot = this.shown(runner), { picture, up, view } = shot || { picture: runner.seat, up: 0, view: PF.Sprite.VIEW }, on = (v) => Math.round(v * dots) / dots;
        pen.drawImage(picture, on(places[i][0] + view[0] * now), on(places[i][1] - (runner.foot - view[1] + up) * now), view[2] * now, view[3] * now);
      });
      this.lay(k, mix(sheets.seats[0][1], form.places[0][1], k), mix(sheets.rule, form.rule, k));
    }

    /** Lays the paper: its rules, which the first row runs along, the pages that go by with their numbers, and the sheet itself, which is the first of them and comes round again. */
    lay(k, ground, rule) {
      const { paper, sheet, leaves, wide, gone, home, moves } = this, first = Math.floor(gone / wide), target = home ? home.from + home.far : Infinity, at = home && gone >= wide ? target - gone : -gone;
      const set = (name, value) => { if (this[name] !== value) { this[name] = value; paper.style.setProperty(name, value); } };
      set('--apart', `${rule.toFixed(2)}px`); set('--at-y', `${(ground % rule).toFixed(2)}px`); set('--blank', `${Math.max(0, mix(this.sheets.head, 0, k)).toFixed(1)}px`);
      paper.firstElementChild.style.transform = `translateX(${-(gone % 220).toFixed(2)}px)`; // As wide as the tile of its grain.
      leaves.forEach((leaf, i) => {
        const page = first + i, x = Math.min(page * wide, target) - gone, number = page * wide < target && page ? String(page + 1) : '';
        leaf.style.transform = `translateX(${x.toFixed(2)}px)`; leaf.style.visibility = x < wide && (page - 1) * wide < target ? '' : 'hidden';
        if (leaf.firstElementChild.textContent !== number) leaf.firstElementChild.textContent = number;
      });
      sheet.style.transform = at ? `translateX(${at.toFixed(2)}px)` : ''; sheet.style.visibility = this.calm || at <= -wide || at >= wide ? 'hidden' : '';
      if (moves) sheet.style.opacity = 1 - smooth(0, 0.3, k);
      sheet.classList.toggle('left', this.off !== null && this.clock > this.off && !(home && this.clock > home.at + 0.8 * RETURNS)); // Nobody runs over another's name.
      this.stage.classList.toggle('there', !home && gone > 170);
    }

    /** Calls them back. The sheet comes in as the next page, and each lands on it out of the bound they are in. */
    end() {
      if (this.over) return Promise.resolve();
      const { runners, wide, clock, off, gone } = this;
      return new Promise((done) => {
        this.done = done;
        if (this.calm || off === null || clock < off) { this.finish(); return; }
        this.home = { at: clock, from: gone, far: gone < wide ? 2 * wide - gone : wide, speed: this.speed * smooth(0.1, 0.1 + SPEEDS, clock - off), lasts: RETURNS + 0.9 };
        for (const runner of runners) { // It hurries or takes its time, to leave the ground for the last time when it should.
          runner.lands0 = RETURNS + 0.16 * chance(runner.i, 6); const started = Math.max(0, off + runner.late + runner.shots.long - clock), time = runner.lands0 - runner.shots.long - started, wants = (1.35 * time) / PACE.BEAT;
          runner.pace = ((Math.max(1, Math.round(runner.phase + wants - PACE.OFF)) + PACE.OFF - runner.phase) * PACE.BEAT) / time;
        }
      });
    }

    finish() {
      const { sheet } = this; this.over = true; cancelAnimationFrame(this.frame);
      Object.assign(sheet.style, { transform: '', visibility: '', opacity: '' }); sheet.classList.remove('left'); document.documentElement.classList.remove('running');
      this.paper.remove(); this.stage.remove(); for (const picture of this.pictures) picture.close();
      this.done();
    }
  }

  globalThis.Herd = Herd;
})();
