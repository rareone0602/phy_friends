/*
 * The helm: the reader's hand on the voyage (voyage.js), the few words over it, and its loop, which runs only while there is a voyage.
 *
 *   const helm = new RuledSea.Helm({ lie, sound, announcer, calm, back, home });
 *   await helm.begin('howdi');    the canvas is laid over the sheet, on which nothing has changed, and then it swells
 *   await helm.end();             it fades from the sheet again
 *
 * `lie()` says how the sheet lies in the window (voyage.js), `back` is what the reader's way back does, and `home(ids)` is called when the voyage has come back to the
 * sheet by itself, with everybody who has been met.
 *
 * With `?film` on the address nothing moves by itself: `film.seek(t)` steps the voyage to a time, sailing by itself, for a camera that waits for every frame.
 */
(function (RS) {
  'use strict';
  const { cast } = globalThis.PhyFriends, FRIENDS = cast.friends, STEP = 1 / 60, filmed = new URLSearchParams(location.search).has('film');
  const KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
  const HELD = 260; // Milliseconds after which a finger that is down steers, and no longer taps.
  const ramp = (from, to, t) => { const k = Math.min(1, Math.max(0, (t - from) / (to - from))); return k * k * (3 - 2 * k); };
  // The tally of who has been met, in the margin, by fives.
  const TALLY = Array.from({ length: 21 }, (_, i) => { const five = Math.floor(i / 5), n = i % 5, y = 8 + five * 27, w = Math.sin(i * 7.7) * 1.6; return n < 4 ? `M${(10 + n * 9 + w).toFixed(1)} ${(y - w).toFixed(1)}l${(-1.5 + w).toFixed(1)} ${(19 + w).toFixed(1)}` : `M3 ${y + 16}L44 ${(y + 2 + w).toFixed(1)}`; });

  class Helm {
    constructor({ lie, sound, announcer, calm, back, home }) {
      const el = this.el = Object.assign(document.createElement('div'), { className: 'voyage', hidden: true, innerHTML: '<canvas tabindex="0" role="application" aria-label="the ruled sea: the arrow keys sail, and the space bar lifts the lantern"></canvas>'
        + `<svg class="over tally" viewBox="0 0 74 150" aria-hidden="true">${TALLY.map((d) => `<path d="${d}"/>`).join('')}</svg><p class="over said hand" aria-hidden="true"></p><div class="over named hand" aria-hidden="true"><b></b><span></span></div>`
        + '<div class="over corner"><button type="button" class="hear" aria-pressed="true">sound</button> <button type="button" class="ashore">back</button></div>' });
      const $ = (name) => el.querySelector(name);
      Object.assign(this, { sound, announcer, home, canvas: $('canvas'), tally: $('.tally'), said: $('.said'), name: $('.named'), held: new Set(), grip: null, frame: 0, met: new Set() });
      this.voyage = new RS.Voyage(this.canvas, { lie, calm, ui: this.ui(), sound: filmed ? null : sound, waits: filmed });
      document.body.append(el); // Which it is not where there is no WebGL.
      this.pace = RS.pace(RS.touch ? 1.0e6 : 1.6e6, this.voyage.hurries ? 0.35 : 1);
      $('.ashore').onclick = back;
      $('.hear').onclick = ({ currentTarget: hear }) => { const on = hear.getAttribute('aria-pressed') !== 'true'; hear.setAttribute('aria-pressed', on); sound.wake(); sound.set(on); };
      this.listen();
    }

    get on() { return !this.el.hidden && !this.el.classList.contains('away'); }
    tell(words) { this.announcer.textContent = words; }
    say(words, seconds = 9) { const { said } = this; said.textContent = words || said.textContent; said.classList.toggle('shown', Boolean(words)); clearTimeout(this.quiet); if (words) this.quiet = setTimeout(() => said.classList.remove('shown'), seconds * 1000); }
    count(n) { [...this.tally.children].forEach((path, i) => path.classList.toggle('made', i < n)); }
    ui() {
      const { el } = this;
      return {
        begin: (id) => { this.met = new Set([id]); this.count(1); this.say(''); el.classList.remove('counting', 'night'); this.tell(`The sheet is a sea. ${FRIENDS[id].name} has the boat: drag, or use the arrow keys, to sail.`); },
        hint: (words) => { this.say(words); if (words) this.tell(words); },
        met: (id, n) => { const { name, credit, species } = FRIENDS[id]; this.met.add(id); this.count(n); el.classList.add('counting'); this.name.firstElementChild.textContent = name; this.name.lastElementChild.textContent = credit.handle; this.tell(`${name}, a ${species}, has a light too. ${n} of 21.`); },
        crest: () => this.tell('All twenty-one lights, at once.'),
        dawn: () => { el.classList.remove('counting'); this.tell('Morning. The sheet goes flat.'); },
        sheet: () => { this.tell('Every line under them is somebody\'s.'); this.home(this.met); },
      };
    }

    /** The way the reader wants to go. */
    steered() {
      const { voyage: { captain: c }, grip } = this; let x = 0, y = 0;
      for (const key of this.held) { x += KEYS[key][0]; y += KEYS[key][1]; }
      if (!x && !y && (grip?.drags || performance.now() - grip?.since > HELD)) { const [cx, cy] = this.voyage.project([c.x, c.y + 2, c.z]), dx = grip.at[0] - cx, dy = grip.at[1] - cy, far = Math.hypot(dx, dy * 1.5); if (far > 22) { const k = Math.min(1, far / 170) / far; x = dx * k; y = dy * 1.5 * k; } }
      const long = Math.hypot(x, y); return long > 1 ? [x / long, y / long] : [x, y];
    }

    listen() {
      const { canvas, el, sound, held } = this;
      canvas.addEventListener('pointerdown', (event) => { if (event.button) return; sound.wake(); canvas.setPointerCapture(event.pointerId); this.grip = { at: [event.clientX, event.clientY], from: [event.clientX, event.clientY], since: performance.now(), drags: false, id: event.pointerId }; });
      canvas.addEventListener('pointermove', ({ pointerId, clientX: x, clientY: y }) => { const { grip } = this; if (grip?.id !== pointerId) return; grip.at = [x, y]; if (Math.hypot(x - grip.from[0], y - grip.from[1]) > 9) grip.drags = true; });
      const drop = ({ type, pointerId }) => { const { grip } = this; if (grip?.id !== pointerId) return; this.grip = null; if (type === 'pointerup' && !grip.drags && performance.now() - grip.since < HELD) this.voyage.lift(); };
      canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
      addEventListener('keydown', (event) => {
        if (!this.on || event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.code === 'KeyM') { el.querySelector('.hear').click(); return; }
        if (event.target.closest?.('button, a')) return;
        if (KEYS[event.code]) { sound.wake(); held.add(event.code); event.preventDefault(); } else if ((event.code === 'Space' || event.code === 'Enter') && !event.repeat) { sound.wake(); this.voyage.lift(); event.preventDefault(); }
      });
      addEventListener('keyup', (event) => held.delete(event.code)); addEventListener('blur', () => held.clear());
      addEventListener('resize', () => { if (!el.hidden) this.fit(); });
      canvas.addEventListener('webglcontextlost', (event) => event.preventDefault()); canvas.addEventListener('webglcontextrestored', () => location.reload());
    }

    fit() { const { canvas } = this, ratio = this.pace.ratio(innerWidth, innerHeight), w = Math.round(innerWidth * ratio), h = Math.round(innerHeight * ratio); if (canvas.width === w && canvas.height === h) return; canvas.width = w; canvas.height = h; }

    /** The name is written over the boat it belongs to, and goes with it. */
    label() {
      const { name, voyage } = this, { named, clock } = voyage, t = named ? clock - named.since : 0, seen = named && voyage.mode === 'sea' ? ramp(0, 0.2, t) * ramp(named.until + 0.6, named.until, clock) : 0;
      name.style.opacity = seen;
      if (!seen) return;
      const b = named.boat, [x, y] = voyage.project([b.x, b.y + 6.8, b.z]), wide = name.offsetWidth;
      name.firstElementChild.style.clipPath = `inset(-20% ${(105 - 110 * ramp(0.1, 0.8, t)).toFixed(1)}% -20% -5%)`; name.lastElementChild.style.opacity = ramp(0.7, 1.1, t);
      name.style.transform = `translate(${Math.max(84, Math.min(innerWidth - wide - 20, x - wide * 0.5)).toFixed(1)}px, ${Math.max(10, y - name.offsetHeight - 4).toFixed(1)}px)`;
    }

    step(dt) { this.voyage.push(this.steered()); this.voyage.step(dt); }
    draw(dt, most = 1) {
      const { voyage, el } = this, { mood, mode } = voyage;
      voyage.draw(dt, most); this.label();
      el.classList.toggle('night', mood.night > 0.5 && mode !== 'dawn' && mode !== 'sheet'); if (mood.night > 0.6 && mode === 'sea') el.classList.add('counting');
    }

    /** Lays the sea over the sheet, as the sheet is, and lets it swell. */
    async begin(id) {
      const { el, voyage } = this;
      cancelAnimationFrame(this.frame); this.held.clear(); this.grip = null;
      el.hidden = false; el.classList.remove('away', 'shown'); this.fit(); voyage.begin(id); await RS.made(voyage.gl);
      for (let i = 0; i < 3; i++) { this.draw(1e-3, 1); await new Promise((done) => { requestAnimationFrame(done); }); } // Whoever has the boat is drawn before anything is seen of it.
      el.classList.add('shown'); this.canvas.focus({ preventScroll: true });
      if (filmed) { this.film(); return; }
      let was = performance.now();
      const tick = (now) => {
        const took = now - was, dt = Math.min(0.05, Math.max(0.001, took / 1000)), { drew } = voyage;
        if (took < 9) { this.frame = requestAnimationFrame(tick); return; } // Sixty a second will do, or a few more, on a screen that shows a hundred and twenty.
        was = now; this.step(dt); this.draw(dt, 1); if (!drew && this.pace.took(took)) this.fit(); // A frame that waited for a drawing says nothing about the pixels.
        this.frame = voyage.mode === 'sheet' ? 0 : requestAnimationFrame(tick); // Once the sheet lies flat there is nothing to draw.
      };
      this.frame = requestAnimationFrame(tick);
    }

    /** The sea fades from the sheet that lies under it. */
    async end() {
      cancelAnimationFrame(this.frame); this.frame = 0; this.el.classList.add('away'); this.el.classList.remove('shown'); this.held.clear(); this.say(''); this.sound.mood({ swell: 0, storm: 0, rain: 0, moon: 0, front: 1, speed: 0, sheet: true });
      await new Promise((done) => { setTimeout(done, 720); });
      if (this.el.classList.contains('away')) { this.el.hidden = true; this.voyage.furl(); this.sound.hush(true); }
    }

    /** The rules of all of them, each in its own hand, as canvases (sea.js). */
    strips(how) { const { voyage: { gl, ownInks: inks, ownHands: hands } } = this; return RS.strips(gl, { inks, hands, ...how }); }

    film() {
      const { voyage } = this; let at = 0;
      globalThis.film = { ready: Promise.resolve(), voyage, seek: (t, does = null) => { while (at < t - 1e-6) { does?.(at); this.step(STEP); at += STEP; if (at < t - 1e-6) voyage.camera(STEP); } this.draw(STEP, 21); return voyage.mode; } };
    }
  }

  Object.assign(RS, { Helm });
})(globalThis.RuledSea = globalThis.RuledSea || {});
