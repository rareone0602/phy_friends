/*
 * A bar of five beats on a stave whose lines keep to the page's own rules, or halfway between two. Each friend has a beat of its own and changes only its line, so strangers keep their 40 units
 * whatever is written. The reader lifts one by the scruff (physics.js), and it falls on to the line under it. Then a bar line crosses the sheet, and
 * everybody leaps as it passes, the higher the line the higher the leap.
 */
(() => {
  const { physics: { Body, G }, space: { clamp }, cast } = PhyFriends;
  const BEATS = [['howdi', -760], ['yuda', -340], ['yuanyuan', 80], ['terry', 480], ['phy', 900]], lines = [1, 3, 2, 4, 0]; // Where each sits, in units from the middle, and the line it is on, from the lowest.
  const APART = 116, WIDE = 2330; // Units from one line to the next, and the least across the sheet: there strangers have 40 between them and some to spare.
  const BEAT = 0.62, SPEED = 415 / BEAT, HOPS = [46, 84, 126, 172, 224]; // Seconds from beat to beat, what the bar line crosses in one, and how high each line leaps.
  const TONES = [261.63, 293.66, 329.63, 392, 440]; // Five notes of the pentatonic scale on C, in hertz.
  const CLEF = 'M34 -8C24 -24 46 -36 56 -20C64 0 42 14 24 4C2 -12 8 -50 34 -74C58 -98 66 -126 54 -146C40 -156 30 -132 34 -104L52 22C56 48 30 56 24 38';
  /** A line in pencil: straight for whoever sits on it, and drawn by a hand. */
  const drawn = (y, w) => `M-4 ${y + 0.6}C${w * 0.22} ${y - 0.8} ${w * 0.4} ${y + 0.9} ${w * 0.61} ${y - 0.2}S${w * 0.88} ${y + 0.7} ${w + 4} ${y - 0.4}`;

  let audio = null;
  function tone(line) {
    if (!document.querySelector('.hear')?.checked) return;
    audio ||= new AudioContext();
    const at = audio.currentTime, voice = new OscillatorNode(audio, { type: 'triangle', frequency: TONES[line] }), level = new GainNode(audio, { gain: 0 });
    level.gain.setValueAtTime(0, at); level.gain.linearRampToValueAtTime(0.22, at + 0.012); level.gain.exponentialRampToValueAtTime(0.001, at + 0.9);
    voice.connect(level).connect(audio.destination); voice.start(at); voice.stop(at + 1);
  }

  /** On its own page: each friend is a slider of five steps, to lift or to move with the arrow keys, and the button plays the bar. */
  function hand({ piece, plate, play, calm }) {
    let on = null, last = 0, awake = false;
    const frame = (now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; const goes = on.step(dt); if (!on.plays) play.textContent = 'play'; if (goes) requestAnimationFrame(frame); else awake = false; };
    const wake = () => { if (!awake) { awake = true; last = performance.now(); requestAnimationFrame(frame); } };
    const redraw = () => {
      if (on !== piece()) {
        on = piece(); on.calm(calm.matches);
        for (const note of on.notes) {
          const handle = note.handle = plate.appendChild(Object.assign(document.createElement('div'), { className: 'handle', tabIndex: 0 }));
          for (const [name, value] of Object.entries({ role: 'slider', 'aria-label': cast.friends[note.id].name, 'aria-orientation': 'vertical', 'aria-valuemin': 1, 'aria-valuemax': 5 })) handle.setAttribute(name, value);
          on.grips(note, wake);
        }
      }
      on.draw();
    };
    redraw();
    calm.addEventListener('change', () => on.calm(calm.matches));
    play.onclick = () => { audio?.resume(); on.play(play.textContent !== 'stop'); play.textContent = play.textContent === 'stop' ? 'play' : 'stop'; wake(); };
    return redraw;
  }

  Pieces.define('stave', { verb: 'play', cast: BEATS.map(([id]) => id), fit: { across: WIDE, over: 930, under: 1, shape: 0.52 }, controls: '<label class="check"><input type="checkbox" class="hear" checked>sound</label>', hand }, ({ host, wide, tall, rule, unit: most }) => {
    const L = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--L')), gap = most * APART > L ? Math.floor((most * APART * 2) / L) * (L / 2) : most * APART, unit = gap / APART, spread = wide / WIDE / unit; // A wide sheet has more room between the beats.
    host.innerHTML = '<svg class="score" aria-hidden="true"></svg><div></div>';
    const score = host.firstChild, scene = new PhyFriends.Scene(host.lastChild, { width: wide, height: tall, rule, unit, label: 'five friends on the five lines of a stave' });
    score.setAttribute('viewBox', `0 0 ${wide} ${tall}`);
    score.innerHTML = lines.map((_, i) => `<path d="${drawn(rule - i * gap, wide)}"/>`).join('') + `<path class="sign" vector-effect="non-scaling-stroke" transform="translate(${wide / 2 + (BEATS[0][1] - 300) * spread * unit} ${rule - gap}) scale(${gap / 46})" d="${CLEF}"/><path class="bar-line"/>`;
    const bar = score.lastChild, notes = BEATS.map(([id, x], n) => ({ id, n, x: x * spread, base: lines[n] * APART, body: new Body(id, { x: x * spread }) }));
    let playing = null, still = false;

    /** Counts a friend's height from another line. What hangs loose on it is told, or it would be left behind. */
    function count(note, base) {
      const by = base - note.base;
      note.base = base; note.body.up -= by;
      for (const part of Object.values(note.body.loose.parts)) if (part.at) part.at[1] += by;
    }
    function draw() {
      scene.draw(Object.fromEntries(notes.map(({ id, body, base }) => [id, { ...body.actor, up: body.actor.up + base }])));
      for (const { handle, body, base, x, n } of notes) if (handle) { Object.assign(handle.style, { left: `${wide / 2 + x * unit}px`, top: `${(rule - (body.up + base) * unit).toFixed(1)}px`, width: `${250 * unit}px`, height: `${290 * unit}px` }); handle.setAttribute('aria-valuenow', lines[n] + 1); handle.setAttribute('aria-valuetext', `line ${lines[n] + 1} of 5`); }
    }
    /** Lets the reader lift a friend, and lets it fall on to the line under its feet. */
    function grips(note, wake) {
      const { handle, body, n } = note;
      let grip = null;
      const place = (e) => { const box = host.getBoundingClientRect(); return { x: note.x + 26 * Math.tanh((e.clientX - box.x - wide / 2 - note.x * unit) / unit / 60), up: clamp((rule - (e.clientY - box.y)) / unit + grip, 100, 4 * APART + 250) }; }; // It goes up and down, and only a little to the side.
      handle.onpointerdown = (e) => {
        if (body.mode === 'falls') return;
        handle.setPointerCapture(e.pointerId); grip = 0; count(note, 0);
        grip = -body.held()[1] - place(e).up;
        body.grab(place(e)); body.feel('surprised', 0.9); wake();
      };
      handle.onpointermove = (e) => { if (grip !== null) { grip *= 0.97; body.hand = { ...body.hand, ...place(e) }; } };
      handle.onpointerup = handle.onpointercancel = () => { if (grip === null) return; grip = null; lines[n] = clamp(Math.floor((body.up + note.base + 14) / APART), 0, 4); count(note, lines[n] * APART); body.drop(); wake(); };
      handle.onkeydown = (e) => {
        const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
        if (!by || body.mode !== 'stands') return;
        e.preventDefault();
        lines[n] = clamp(lines[n] + by, 0, 4); count(note, lines[n] * APART);
        if (still) body.up = 0; else { body.up = Math.max(0, body.up) + 12; body.mode = 'falls'; }
        wake();
      };
    }
    const play = (on = true) => { playing = null; bar.setAttribute('d', ''); if (!on) for (const { body } of notes) if (body.mood) body.mood.to = Math.min(body.mood.to, body.time + 0.3); if (on) playing = { x: -(WIDE / 2) * spread - 60, played: new Set(), ready: new Set() }; };
    /** Moves the bar line on, and has everybody it comes to leap. It is where it is by its own clock, so a slow frame plays no wrong time. */
    function bars(dt) {
      if (!playing) return;
      playing.x += SPEED * spread * dt;
      for (const note of notes) {
        const left = (note.x - playing.x) / SPEED / spread, { body, n } = note;
        if (left < 0.14 && !playing.ready.has(note)) { playing.ready.add(note); if (body.mode === 'stands' && !still) body.leaps = { at: body.time + Math.max(0, left), v: { x: 0, up: Math.sqrt(2 * G * HOPS[lines[n]]) } }; } // It gives before it leaves the line.
        if (left <= 0 && !playing.played.has(note)) { playing.played.add(note); body.feel('pleased', 0.8); tone(lines[n]); }
      }
      const x = wide / 2 + (still ? [...playing.played].pop()?.x ?? playing.x : playing.x) * unit, over = playing.x > (WIDE / 2) * spread + 120; // For less motion it goes from beat to beat.
      bar.setAttribute('d', over ? '' : `M${x + 0.8} ${rule - 4 * gap}Q${x - 1} ${rule - 2 * gap} ${x} ${rule}`);
      if (over) playing = null;
    }
    /** What everybody does besides: heads follow the bar line, and arms go up in the air. */
    function act({ body, x, n }) {
      if (body.mode === 'hangs') { body.act = {}; return; }
      const to = playing ? 30 * Math.tanh((playing.x - x) / 420) * clamp(1.6 - Math.abs(playing.x - x) / 900, 0, 1) : 0, was = body.act.head?.yaw || 0, high = clamp(body.up / 60, 0, 1) * (body.mode === 'falls' ? 1 : 0), arm = { to: [96, 14, 14], k: high * (0.5 + lines[n] / 8) };
      body.act = { head: { yaw: was + (to - was) * 0.2 }, ...(high && { arms: { L: arm, R: arm } }) };
    }
    /** Goes on by `dt` seconds, and returns whether anything still moves. */
    function step(dt) {
      bars(dt);
      for (const note of notes) { act(note); note.body.step(dt); if (note.body.mode === 'stands' && note.body.x !== note.x) note.body.x += (note.x - note.body.x) * Math.min(1, dt * 9); } // Back to its own beat.
      draw();
      return Boolean(playing) || notes.some(({ body, x }) => !body.still || Math.abs(body.x - x) > 0.3 || Math.abs(body.act.head?.yaw || 0) > 0.1);
    }
    let at = null;
    return {
      scene, notes, draw, grips, play, step, get plays() { return Boolean(playing); }, calm(on) { still = on; for (const { body } of notes) body.calm = on; }, duration: 5.2, rest: 0,
      seek(t) { if (at === null || t < at) { if (at !== null) play(); draw(); } else if (t > at) { if (at === 0 && !playing) play(); step(t - at); } at = t; }, // It is played, not looked up, so it goes only forwards.
    };
  });
})();
