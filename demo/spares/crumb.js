// Spare 17, the last crumb: a sentence written on a rule, "phy ate some of the crumbs.", over phy seated on a ground
// line beside one crumb. Pressed, the crumb is eaten, and the sentence stays as it was, still true: "some" suggests
// "not all" without saying it. A press anywhere else on the sheet (or on the sentence, which the keyboard reaches)
// writes "only" into the sentence and sets the scene again from its start, the crumb back on the line. "Only some"
// makes "not all" part of what is said, so the crumb pressed now is left: phy looks at it, at the word, at the
// reader. The next such press rubs "only" out again. Whatever phy is doing when the reader presses is cut short, so
// that no press waits or is lost; nothing else is written.
(function () {
  'use strict';

  const figure = document.getElementById('spare-crumb');
  const PF = window.PhyFriends;
  if (!figure || !PF || !PF.live || !PF.anim || !PF.shapes || !PF.pencil || !('IntersectionObserver' in window)) return;

  const A = PF.anim, spec = PF.get('phy'), _ = undefined;
  // The crumb, in head units: a hexagon as large as phy's largest crumb is, in a square of `box`, lying at x from phy's
  // middle (spares.css places it there: --u is a head unit). Its hop into the open mouth: when, how long, how high
  // over the straight line (px) and how small it gets.
  const CRUMB = { x: -110, r: 13, sides: 6, turn: 15, box: 32 };
  const FLIGHT = { at: 0.62, seconds: 0.22, lift: 12, shrink: 0.55 };
  const SAID = { some: 'phy ate some of the crumbs.', only: 'phy ate only some of the crumbs.' };
  // How long phy takes to leave off a clip that a press cuts short (seconds).
  const LEAVE = 0.35;

  // phy eating: a lean toward the crumb, head down, mouth open, then three chews with the eyes shut in pleasure, and
  // a level look at the reader after. The crumb lies on phy's left (the viewer's), so phy leans that way.
  const EAT = A.track({
    lean: [[0, 0], [0.25, 0], [0.7, -11], [0.95, -11], [1.4, 0]],
    turnY: [[0, 0], [0.25, 0], [0.7, 0.35], [0.95, 0.35], [1.4, 0]],
    tilt: [[0, 0], [0.25, 0], [0.7, -6], [0.95, -6], [1.4, 0]],
    headY: [[0, 0], [0.25, 0], [0.7, 4], [0.95, 4], [1.4, 0],
      [1.55, 0], [1.7, 1.6], [1.85, 0], [2.0, 1.6], [2.15, 0], [2.3, 1.4], [2.45, 0]],
    earL: [[0, 0], [0.2, -6], [0.95, -6], [1.4, 0]],
    earR: [[0, 0], [0.2, -6], [0.95, -6], [1.4, 0]],
    mouth: [[0, _], [0.55, 'open'], [0.84, 'w'],
      [1.7, 'flat'], [1.85, 'w'], [2.0, 'flat'], [2.15, 'w'], [2.3, 'flat'], [2.45, 'w'], [2.7, _]],
    eyes: [[0, _], [0.95, 'happy'], [2.5, _]],
    lid: [[0, 0], [2.7, 0], [2.95, 0.22], [4.1, 0.22], [4.5, 0]],
  }, { duration: 4.5 });
  // Kept still, the eating is its face alone.
  const EAT_STILL = A.track({ eyes: [[0, 'happy'], [1.8, _]], mouth: [[0, 'w'], [1.8, _]] }, { duration: 1.8 });
  // phy declining: a little lean toward the crumb, then a level look, lids a little low, mouth flat, ears eased back.
  const DECLINE = A.track({
    lean: [[0, 0], [0.3, -3], [1.1, -3], [1.6, 0]],
    turnY: [[0, 0], [0.3, 0.25], [1.0, 0.25], [1.3, -0.15], [1.9, -0.15], [2.2, 0]],
    lid: [[0, 0], [1.9, 0], [2.2, 0.28], [3.4, 0.28], [3.8, 0]],
    earL: [[0, 0], [1.9, 0], [2.3, 5], [3.4, 5], [3.8, 0]],
    earR: [[0, 0], [1.9, 0], [2.3, 5], [3.4, 5], [3.8, 0]],
    mouth: [[0, _], [2.0, 'flat'], [3.6, _]],
  }, { duration: 3.8 });
  // When phy looks where during each (seconds): at the crumb, at the word "only", and out at the reader.
  const LOOKS = {
    eat: [[0, 'crumb'], [1.4, null], [2.7, 'reader'], [4.3, null]],
    decline: [[0, 'crumb'], [1.05, 'only'], [1.9, 'reader'], [3.6, null]],
  };

  // A clip that a press can cut short: from the cut its numbers, which add onto phy's rest, ease back to nothing over
  // `fade` seconds from where they were, and its face shapes give way at once, so phy leaves off without a jump.
  function cuttable(track) {
    let at = Infinity, fade = 0;
    const clip = t => {
      if (t < at) return track(t);
      if (!(fade > 0)) return {};
      const from = track(at), k = 1 - A.ease.smooth(Math.min(1, (t - at) / fade)), out = {};
      for (const key in from) if (typeof from[key] === 'number') out[key] = from[key] * k;
      return out;
    };
    clip.cut = (t, seconds) => { at = Math.min(at, Math.max(0, t)); fade = seconds; };
    return Object.assign(clip, { duration: track.duration, loop: false });
  }

  let built = false;
  const near = new IntersectionObserver(entries => {
    if (built || !entries.some(entry => entry.isIntersecting)) return;
    built = true;
    near.disconnect();
    build();
  }, { rootMargin: '300px 0px' });
  near.observe(figure);

  function build() {
    figure.innerHTML = '<div class="crumb-sheet">' +
      '<button type="button" class="crumb-said"><span>phy ate </span>' +
      '<span class="crumb-only" aria-hidden="true"><span>only </span></span><span>some of the crumbs.</span></button>' +
      '<div class="crumb-ground" aria-hidden="true"></div><div class="crumb-sitter"></div>' +
      '<button type="button" class="crumb-crumb" aria-label="a crumb"></button></div>';
    const $ = selector => figure.querySelector(selector);
    const sheet = $('.crumb-sheet'), sentence = $('.crumb-said'), only = $('.crumb-only'), button = $('.crumb-crumb');
    const announcer = document.querySelector('.announcer');
    const still = () => PF.live.still.matches;

    // The crumb: one of phy's own (a rounded hexagon from the factory's shapes, in phy's cookie color) in the same
    // pencil, at phy's scale, with the kit's paper cut-out under it for the dark sheet.
    const c = CRUMB.box / 2, d = PF.shapes.pathD(PF.shapes.polyNodes([c, c + 1, CRUMB.r, CRUMB.sides, CRUMB.turn], {}));
    const paper = PF.pencil.settings.paper;
    button.innerHTML = PF.pencil.svg(`<path d="${d}" fill="${spec.palette.crumb}"/>`, { w: CRUMB.box, h: CRUMB.box })
      .replace('</defs>', `</defs><path class="pf-cutout" d="${d}" style="--pf-cut:${paper};fill:${paper}"/>`);
    const crumb = button.querySelector('svg');
    crumb.setAttribute('aria-hidden', 'true');

    const stage = PF.live.stage({ root: figure, doze: 0 });
    const friend = stage.add($('.crumb-sitter'), 'phy', { label: 'phy', bg: 'page', interactive: false });
    const rig = friend.rig;
    stage.start();

    // The scene: the sentence ('some' or 'only'), whether the crumb lies on the line to be pressed, and what phy is
    // doing now (its clip, the timers of its looks and the frame of the crumb's hop), so that a press can cut it short.
    let said = 'some', there = true, playing = null, timers = [], frame = 0;

    // ---- Where things are on the screen

    function center(element) {
      const r = element.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    // phy's eyes (the origin of head space), so that a look at them is a look straight out of the page.
    function eyes() {
      const r = rig.svg.getBoundingClientRect(), v = friend.view;
      return { x: r.left + (r.width * v.x) / v.w, y: r.top + (r.height * v.y) / v.h };
    }
    // The middle of phy's mouth, wherever the pose has put it.
    function mouth() {
      const part = rig.parts.mouth, m = part && part.getScreenCTM(), y = (spec.mouth && spec.mouth.y) || 0;
      return m ? { x: m.c * y + m.e, y: m.d * y + m.f } : eyes();
    }
    // The crumb's button stays where the crumb lies while the crumb itself hops away.
    const targets = { crumb: () => center(button), only: () => center(only), reader: eyes };

    // ---- Acting

    function later(seconds, then) { timers.push(setTimeout(then, seconds * 1000)); }
    function looks(plan) {
      for (const [at, where] of plan) later(at, () => { friend.watch = where ? targets[where] : null; });
    }
    function announce(text) { if (announcer) announcer.textContent = text; }
    function play(track) {
      const clip = cuttable(track);
      playing = { clip, layer: friend.play(clip, { hush: 0.2 }) };
      later(track.duration, () => { playing = null; });
    }
    // Stops what phy is doing: its looks and the crumb's hop at once, its clip eased out (at once if kept still).
    function leaveOff() {
      for (const timer of timers) clearTimeout(timer);
      timers = [];
      cancelAnimationFrame(frame);
      frame = 0;
      friend.watch = null;
      if (!playing) return;
      const now = stage.seconds, fade = still() ? 0 : LEAVE;
      playing.clip.cut(now - playing.layer.at, fade);
      playing.layer.end = Math.min(playing.layer.end, now + fade);
      playing = null;
    }

    // phy eats the crumb: the crumb hops into the open mouth as phy leans to it, and the sentence stays as it was.
    // Kept still, the crumb is gone at once.
    function eat() {
      if (still()) {
        play(EAT_STILL);
        take();
        gone();
      } else {
        play(EAT);
        looks(LOOKS.eat);
        later(FLIGHT.at, fly);
      }
      announce('phy eats the crumb.');
    }
    // phy looks at the crumb, at the word that forbids it, at the reader, and leaves it.
    function decline() {
      play(DECLINE);
      looks(LOOKS.decline);
      announce('phy looks at the crumb, and leaves it.');
    }
    // The scene again from the same start, with the sentence changed: "only" is written in, or rubbed out, and the
    // crumb is back on the line if it was eaten.
    function rewrite() {
      said = said === 'some' ? 'only' : 'some';
      write(said === 'only');
      if (!there) show();
      announce(SAID[said]);
    }

    // The crumb's hop: from where it lies, up over a little arc and into the mouth, shrinking, in FLIGHT.seconds.
    function fly() {
      take();
      const from = center(crumb), start = performance.now();
      const step = now => {
        const u = Math.min(1, (now - start) / 1000 / FLIGHT.seconds), to = mouth(), e = A.ease.smooth(u);
        const x = from.x + (to.x - from.x) * e, y = from.y + (to.y - from.y) * e - FLIGHT.lift * 4 * u * (1 - u);
        crumb.style.transform = `translate(${x - from.x}px, ${y - from.y}px) scale(${1 - (1 - FLIGHT.shrink) * e})`;
        if (u < 1) frame = requestAnimationFrame(step);
        else gone();
      };
      frame = requestAnimationFrame(step);
    }
    // The crumb leaves the line: it can no longer be pressed (a press there is the sheet's), and the keyboard's focus
    // on it moves to the sentence, the press that is left.
    function take() {
      there = false;
      if (document.activeElement === button) sentence.focus();
      button.classList.add('taken');
      button.classList.remove('back');
      button.tabIndex = -1;
      button.setAttribute('aria-hidden', 'true');
    }
    function gone() {
      frame = 0;
      crumb.style.transform = '';
      button.classList.add('gone');
    }
    // The crumb back on the line, drawn in unless the reader keeps still.
    function show() {
      there = true;
      crumb.style.transform = '';
      button.classList.remove('taken', 'gone');
      button.classList.toggle('back', !still());
      button.removeAttribute('tabindex');
      button.removeAttribute('aria-hidden');
    }
    // Writes "only" into the sentence, the words after it making room, or rubs it out.
    function write(on) {
      only.style.setProperty('--w', on ? `${only.firstElementChild.offsetWidth}px` : '0px');
      only.setAttribute('aria-hidden', String(!on));
    }

    // Every press is answered at once: whatever phy is doing is cut short first.
    function begin() {
      figure.classList.toggle('still', still());
      leaveOff();
    }
    button.addEventListener('click', event => {
      if (!there) return;  // A crumb on its way to the mouth is the sheet's to press.
      event.stopPropagation();
      begin();
      if (said === 'some') eat();
      else decline();
    });
    // A press anywhere else on the scene, the sentence's button among it, changes the sentence.
    sheet.addEventListener('click', () => {
      begin();
      rewrite();
    });
    // phy looks at the crumb while the keyboard's focus is on it, as it does at a pointer over it.
    button.addEventListener('focus', () => {
      if (!playing && there && button.matches(':focus-visible')) friend.watch = targets.crumb;
    });
    button.addEventListener('blur', () => { if (!playing) friend.watch = null; });
  }
})();
