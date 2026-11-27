/*!
 * phy_friends/scene: several friends on one sheet of paper, for films and games.
 *
 * A scene is a sheet of ruled paper, measured in head units, that fills a stage element. Friends
 * (actors), props and handwriting are placed on it. Everything that changes is a cue at a time on
 * the scene's clock, and a frame is a function of the cues and the time alone. A scripted film can
 * therefore be sought to any frame and filmed exactly (tools/pf.py film), while a game adds cues at
 * the current time as it runs.
 *
 * Each friend is drawn on a cut-out of paper: its pencil texture stays put while it breathes, turns
 * or hops in place, and travels with it when it moves about the sheet. A friend sits unless it is added
 * standing or stands up (stand()), rising through every height between (the pose's rise); seated, it gets around
 * by hopping, and standing, by walking (A.walking).
 * Friends turn with turnX, never with a mirror image, which would swap two-colored eyes and reverse
 * markings.
 *
 * The cast rules (lib/fwiends/src/cast.js) are checked where friends meet: a friend without a voice may only use
 * marks, said or written, unless the scene is made for its owner alone (madeFor), which may draft it a
 * few lines; words aimed at another friend need the two to know each other, and friends never stand
 * closer than their relation allows, in the outlines of the facings and stances they are drawn in
 * (checked on every frame; see check()). A broken rule throws an error whose code is
 * PhyFriends.cast.BROKEN. A scene that shows a friend whose owner has not agreed to its medium is
 * stamped as a draft.
 *
 * Example:
 *
 *   const scene = PhyFriends.scene.create(el, { width: 1600, height: 900 });
 *   const phy = scene.add('phy', { x: 800 });
 *   phy.enter({ from: 'left', at: 0.5 }).emote('♪', { at: 2.5 }).feel('surprised', { at: 3 });
 *   if (!scene.film({ duration: 4 })) scene.play();  // Filmable by tools/pf.py film; plays live otherwise.
 *
 * Loads as a classic script after lib/fwiends/src/phyfriends.js, lib/fwiends/src/anim.js, lib/fwiends/src/emotion.js, lib/fwiends/src/cast.js and
 * lib/fwiends/characters/cast.js (PhyFriends.scene). A scene that places props by name also loads lib/fwiends/film/props.js
 * and the props it names (lib/fwiends/props/).
 */
(function (root) {
  'use strict';
  const PF = root.PhyFriends, A = PF && PF.anim, E = PF && PF.emotion;
  if (!A || !E || !PF.cast) throw new Error('phy_friends/scene: load lib/fwiends/src/phyfriends.js, lib/fwiends/src/anim.js, lib/fwiends/src/emotion.js and lib/fwiends/src/cast.js first');

  const RULE = 54;            // The paper's rule spacing in head units: a friend stands five rules tall, as in the gallery.
  const BOX = 270;            // A friend's cut-out is this many head units square, with its ground on the bottom edge (FWIENDS.md).
  const OFFSTAGE = 200;       // How far past the frame's edge a friend waits before it enters, in head units.
  const PHASE_STEP = 1.7;     // Offsets each friend's idle (its own already: A.idleOf) a little further in time.
  const HOP = A.HOP;
  const GAZE = { seconds: 0.3, depth: 180, turn: 0.5 };      // As in the gallery: the head turns half as far as the eyes.
  const TRAVEL = { look: 0.5, turn: 0.6, weight: 0.7 };      // A traveling friend looks where it is going.
  const MARK = { size: 64, x: 70, y: -200 };                 // A mark's size and place; its timing is the emotion library's.
  const WORDS = { size: 34, perSecond: 14, fade: 0.25, x: 115, y: -130 };
  const BOIL_VARIANTS = PF.pencil.settings.variants;  // Texture variants a boiling scene cycles through.
  const IN_FRAME = -1;        // frameRequest while a live frame is being drawn.
  const PRUNE_AFTER = 2;      // A live scene forgets cues that ended this many seconds ago.
  const FILM_WIDTH = 1280;    // The default frame width, in CSS px, of a filmed scene.
  const OUTLINE_PARTS = ['base', 'face', 'hair', 'body', 'tail'];  // What counts as a friend's outline: all but the ears.
  const VOICED_MARKS = PF.cast.MARKS;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const smooth = A.ease.smooth;

  const { variantAt } = PF.pencil;  // The texture's variant at a time, for a boil rate: a function of time alone.

  // Where a camera is at t: from base ({ x, y, zoom }), each cue ({ to, at, duration, ease }, in time order) eases it
  // from where the cues before it left it to cue.to (any of x, y and zoom) over cue.duration, by cue.ease (a function,
  // or the name of one in PhyFriends.anim.ease; inOut if none).
  function cameraAt(cues, base, t) {
    let state = base;
    for (const cue of cues) {
      if (t < cue.at) break;
      const ease = typeof cue.ease === 'function' ? cue.ease : A.ease[cue.ease || 'inOut'];
      const u = cue.duration > 0 ? clamp((t - cue.at) / cue.duration, 0, 1) : 1, k = ease(u);
      state = {
        x: lerp(state.x, cue.to.x ?? state.x, k), y: lerp(state.y, cue.to.y ?? state.y, k),
        zoom: lerp(state.zoom, cue.to.zoom ?? state.zoom, k),
      };
    }
    return state;
  }

  // --------------------------------------------------------------- Scene

  // Options: width and height (the frame, in head units), ground (the y of the floor rule), paper
  // (false leaves the ruled paper out, so the page's own shows through), margin (the x of a red
  // margin line, or false), boil (texture redraws per second; 0 keeps it still),
  // medium ('video' or 'games', for the draft stamp), credits (true shows the owners of the friends
  // in frame), loop (a live scene with a duration starts again at the end), strict (throw rather
  // than warn when friends stand too close; always on while filming), madeFor (the name of the
  // friend whose owner alone the film is made for, which may then say and write words; lib/fwiends/src/cast.js),
  // and reducedMotion (a MediaQueryList, or anything with `matches`: the viewer's setting by default;
  // { matches: false } draws every frame as it is filmed, for a page that decides itself what reduced
  // motion means).
  function create(el, opts = {}) {
    const o = {
      width: 1600, height: 900, ground: null, paper: true, margin: false, boil: 0, medium: 'video', credits: true, loop: false, strict: false, madeFor: null,
      reducedMotion: typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null, ...opts,
    };
    if (o.madeFor != null) PF.cast.friend(o.madeFor);
    const ground = o.ground ?? Math.floor((o.height - RULE * 1.5) / RULE) * RULE;
    const dom = buildStage(el, o);
    const actors = [], props = [], writings = [], cameraCues = [], steps = [], endHandlers = [];
    let cameraBase = { x: o.width / 2, y: o.height / 2, zoom: 1 };
    const cameraNow = t => cameraAt(cameraCues, cameraBase, t);
    const warned = new Set();
    let time = 0, duration = null, playing = false, filming = false, destroyed = false, frameRequest = 0, lastFrame = 0;
    let inView = true, pointer = null, layout = { fit: 1, width: 0, height: 0 }, boilVariant = 0, creditsText = null;

    const scene = {
      el, RULE, BOX, ground,
      get width() { return o.width; },
      get height() { return o.height; },
      get time() { return time; },
      get duration() { return duration; },
      set duration(d) { duration = d; },
      get playing() { return playing; },
      get filming() { return filming; },
      get reduced() { return !filming && !!(o.reducedMotion && o.reducedMotion.matches); },
      get madeFor() { return o.madeFor; },
      get actors() { return actors.slice(); },
      get pointer() { return pointer; },
      add, prop, write, camera, team, rivals, seek, play, pause, onStep, onEnd, film, check, toWorld, cameraAt: cameraNow, destroy,
    };

    // ---- Building

    // Adds a friend standing at x on the floor (or at y), visible from `at` (default: always).
    function add(name, a = {}) {
      PF.cast.friend(name);
      if (actors.some(actor => actor.name === name)) throw new Error(`phy_friends/scene: ${name} is already in the scene`);
      for (const other of actors) PF.cast.ensure('share', name, other.name);
      const actor = createActor(scene, dom, name, {
        x: a.x ?? o.width / 2, y: a.y ?? ground, z: a.z ?? 0, at: a.at ?? -Infinity,
        phase: a.phase ?? actors.length * PHASE_STEP, energy: a.energy ?? 1, look: a.look ?? 'around',
        stance: a.stance ?? 'sit',
      });
      actors.push(actor);
      updateDraftStamp();
      boilVariant = -1;  // Its textures are drawn in variant 0; the next frame sets the variant for the time.
      try {
        redraw();
      } catch (error) {  // A refused friend (standing too close, say) leaves the scene as it was.
        actors.pop();
        actor.node.remove();
        updateDraftStamp();
        throw error;
      }
      return actor;
    }

    // Places a prop with its bottom center at (x, y): a drawing ({ w, h, svg }, in its own viewBox), or a prop that
    // lib/fwiends/film/props.js defines (its name, or a spec), drawn in p.state, p.palette and p.scale; only such a prop can be
    // drawn again in other colors (recolor()), which are merged over p.palette.
    function prop(what, p = {}) {
      const defined = typeof what === 'string' || (what && what.parts);
      const drawing = defined ? propDrawing(what, p) : what;
      const recolored = defined ? palette => propDrawing(what, { ...p, palette: { ...p.palette, ...palette } }) : null;
      const item = createProp(dom, drawing, { x: o.width / 2, y: ground, rotate: 0, z: 0, at: -Infinity, until: Infinity, ...p }, () => time, recolored);
      item.remove = () => {
        const i = props.indexOf(item);
        if (i < 0) return;
        props.splice(i, 1);
        item.node.remove();
      };
      props.push(item);
      boilVariant = -1;
      redraw();
      return item;
    }

    // Writes text in the hand, its baseline starting at (x, y); it writes itself out over `seconds`,
    // from left to right, or stroke by stroke with pen: strokes made for the text (lib/fwiends/src/pen.js), such as
    // TITLE_PEN (lib/fwiends/src/title-pen.js). graphite: true puts the graphite filter over it, which STYLE.md §3
    // keeps for a title. by (an actor, or a friend's name) is the friend writing: its words are checked
    // as say() checks them, whenever they are set, and a mark is drawn as said, set() included; a friend
    // other than the host writes as its marks are, in the hand pressed harder, in ink-2.
    function write(text, w = {}) {
      if (w.pen && !PF.pen) throw new Error('phy_friends/scene: write() with a pen needs lib/fwiends/src/pen.js');
      const by = w.by == null ? null : typeof w.by === 'string' ? w.by : w.by.name;
      const vet = words => { if (by != null) PF.cast.ensureVoice(by, words, { madeFor: o.madeFor }); };
      const isMark = words => by != null && VOICED_MARKS.includes(words);
      vet(text);
      const hand = by != null && by !== PF.cast.host ? { tone: 'ink-2', pressed: true } : {};
      const item = createWriting(dom, text, {
        x: RULE, y: ground, size: 40, at: -Infinity, seconds: 0, until: Infinity, rotate: -1, tone: 'ink', align: 'left', graphite: false, pen: null,
        ...w, ...hand, mark: isMark(text),
      });
      const set = item.set;
      item.set = values => {
        if (!('text' in values)) return set(values);
        vet(values.text);
        return set({ ...values, mark: isMark(values.text) });
      };
      writings.push(item);
      redraw();
      return item;
    }

    // Moves the camera to { x, y, zoom } (the world point at the frame's center) from `at` over `duration`.
    function camera(to, { at = time, duration: d = 0, ease = 'inOut' } = {}) {
      cameraCues.push({ to, at, duration: d, ease: A.ease[ease] || ease });
      cameraCues.sort((a, b) => a.at - b.at);
      redraw();
      return scene;
    }

    // For games: checks that the named friends may play on one side, or against each other.
    function team(...names) {
      names.forEach((a, i) => names.slice(i + 1).forEach(b => PF.cast.ensure('team', a, b)));
      return scene;
    }
    function rivals(a, b) {
      PF.cast.ensure('rival', a, b);
      return scene;
    }

    // ---- Drawing

    function seek(t) {
      time = t;
      draw();
      return scene;
    }

    function redraw() {
      if (layout.width) draw();
    }

    function draw() {
      const t = time, cam = cameraNow(t);
      // A rule stays at least one device pixel thick however small the stage is drawn, or whole bands drop out.
      const ruleWidth = `${Math.max(1.4, 1 / (layout.fit * cam.zoom * (devicePixelRatio || 1)))}px`;
      if (ruleWidth !== dom.ruleWidth) dom.world.style.setProperty('--pf-rule-width', dom.ruleWidth = ruleWidth);
      dom.world.style.transform = `translate(${layout.width / 2}px, ${layout.height / 2}px) scale(${layout.fit * cam.zoom}) translate(${-cam.x}px, ${-cam.y}px)`;
      updateBoil(t);
      for (const actor of actors) actor.draw(t);
      for (const item of props) item.draw(t);
      for (const item of writings) item.draw(t);
      checkSpacing(t);
      updateCredits(t, cam);
    }

    // Redraws every pencil texture with another seed a few times a second, as hand-drawn animation
    // does; the variant is a function of time (variantAt), so a filmed scene boils identically every time.
    function updateBoil(t) {
      const variant = variantAt(t, o.boil);
      if (variant === boilVariant) return;
      boilVariant = variant;
      for (const image of el.querySelectorAll('image[data-pf-texture]')) {
        const [x, y, w, h] = ['x', 'y', 'width', 'height'].map(key => +image.getAttribute(key));
        image.setAttribute('href', PF.pencil.texture(x, y, w, h, variant));
      }
    }

    // ---- The cast rules on the page

    // Friends whose drawings could overlap (floors less than a cut-out apart) keep at least their
    // relation's gap between their outlines, as they are drawn at t (each in its facing and stance);
    // one standing a rule behind another counts. Called once every friend is drawn at t.
    function checkSpacing(t) {
      const standing = actors.filter(actor => actor.visibleAt(t) && actor.extent());
      const reaches = new Map(standing.map(actor => [actor, actor.extentAsDrawn()]));
      for (let i = 0; i < standing.length; i++) {
        for (let j = i + 1; j < standing.length; j++) {
          const problem = spacingProblem(standing[i], standing[j], t, reaches);
          if (problem) report(problem);
        }
      }
    }

    function spacingProblem(a, b, t, reaches) {
      const sa = a.state(t), sb = b.state(t);
      if (Math.abs(sa.y - sb.y) >= BOX) return null;
      const [left, right, sl, sr] = sa.x <= sb.x ? [a, b, sa, sb] : [b, a, sb, sa];
      const gap = (sr.x - reaches.get(right).left) - (sl.x + reaches.get(left).right), need = PF.cast.gap(a.name, b.name);
      if (gap >= need - 0.5) return null;
      const relation = PF.cast.relation(a.name, b.name);
      return {
        key: [a.name, b.name].sort().join('+'), t,
        message: `phy_friends/scene: at ${t.toFixed(2)} s, ${a.displayName} and ${b.displayName} stand ${Math.round(gap)} head units apart, ` +
          `but ${relation === 'strangers' ? 'strangers keep' : 'friends who have not opted in to touch keep'} at least ${need}. ` +
          'Move them apart, or see lib/fwiends/characters/cast.js.',
      };
    }

    function report(problem) {
      if (filming || o.strict) throw PF.cast.broken(problem.message);
      if (warned.has(problem.key)) return;
      warned.add(problem.key);
      console.warn(problem.message);
    }

    // Seeks through the whole timeline (or [from, to]) and throws at the first broken rule.
    function check({ from = 0, to = duration ?? 0, step = 1 / 30 } = {}) {
      if (!layout.width || actors.some(actor => !actor.extent())) {
        throw new Error('phy_friends/scene: check() measures outlines, so the stage must be laid out (in the page, with a width) first');
      }
      const saved = time, strict = o.strict;
      o.strict = true;
      try {
        for (let t = from; t <= to + 1e-9; t += step) seek(t);
      } finally {
        o.strict = strict;
        seek(saved);
      }
      return scene;
    }

    // ---- Credits and the draft stamp

    function updateCredits(t, cam) {
      if (!o.credits) return;
      const halfWidth = o.width / 2 / cam.zoom;
      const inFrame = actors.filter(actor => {
        if (!actor.visibleAt(t)) return false;
        const x = actor.state(t).x, reach = actor.extent() || { left: BOX / 2, right: BOX / 2 };
        return x + reach.right > cam.x - halfWidth && x - reach.left < cam.x + halfWidth;
      });
      inFrame.sort((a, b) => a.firstSeen() - b.firstSeen() || actors.indexOf(a) - actors.indexOf(b));
      const credits = inFrame.map(actor => `${actor.displayName}\u00a0${PF.cast.friend(actor.name).credit.handle}`);
      const text = credits.join('\n');
      if (text === creditsText) return;
      creditsText = text;
      dom.credits.replaceChildren(...credits.map(credit => Object.assign(document.createElement('span'), { textContent: credit })));
    }

    function updateDraftStamp() {
      dom.draft.hidden = unagreed(o.medium).length === 0;
    }

    function unagreed(medium) {
      return actors.filter(actor => !PF.cast.agreed(actor.name, medium)).map(actor => actor.name);
    }

    // ---- Playing

    function play() {
      if (duration != null && time >= duration) time = 0;
      playing = true;
      resume();
      return scene;
    }

    function pause() {
      playing = false;
      return scene;
    }

    // A step runs before every live frame with (time, dt): the place for a game's rules.
    function onStep(fn) { steps.push(fn); resume(); return scene; }
    function onEnd(fn) { endHandlers.push(fn); return scene; }

    // frameRequest is 0 when no frame is due, IN_FRAME while one is being drawn (so that a play() or an
    // onStep() from a step does not start a second loop), and otherwise the pending request.
    function resume() {
      if (frameRequest || filming || !inView || document.hidden) return;
      lastFrame = performance.now();
      frameRequest = requestAnimationFrame(frame);
    }

    function stopFrames() {
      if (frameRequest !== IN_FRAME) cancelAnimationFrame(frameRequest);
      frameRequest = 0;
    }

    function frame(now) {
      frameRequest = IN_FRAME;
      try {
        drawFrame(now);
      } finally {
        if (frameRequest === IN_FRAME) frameRequest = 0;  // Unless stopFrames() ran meanwhile.
      }
      if (frameRequest === 0 && (playing || steps.length) && !filming && inView && !document.hidden && !destroyed) {
        frameRequest = requestAnimationFrame(frame);
      }
    }

    function drawFrame(now) {
      const dt = Math.min(0.1, Math.max(0, (now - lastFrame) / 1000));
      lastFrame = now;
      if (playing) {
        time += dt;
        if (duration != null && time >= duration) {
          if (o.loop) time %= duration;
          else { time = duration; playing = false; endHandlers.forEach(fn => fn(scene)); }
        }
      }
      for (const step of steps) step(time, playing ? dt : 0);
      pruneCues();
      draw();
    }

    // A live scene keeps only the cues that can still show; a film keeps them all, to seek back.
    function pruneCues() {
      if (duration != null) return;
      const before = time - PRUNE_AFTER;
      for (const actor of actors) actor.prune(before);
      for (const item of props) item.prune(before);
      for (let i = writings.length - 1; i >= 0; i--) {
        if (writings[i].until < before) { writings[i].node.remove(); writings.splice(i, 1); }
      }
      // A finished camera move becomes where the camera starts from.
      while (cameraCues.length && cameraCues[0].at + cameraCues[0].duration < before) {
        const { to } = cameraCues.shift();
        cameraBase = { x: to.x ?? cameraBase.x, y: to.y ?? cameraBase.y, zoom: to.zoom ?? cameraBase.zoom };
      }
    }

    // Draws only while the stage is in view and the page is shown, which spares a phone's battery.
    function watchVisibility() {
      const observer = new IntersectionObserver(entries => {
        inView = entries.at(-1).isIntersecting;
        if (inView) resume(); else stopFrames();
      });
      observer.observe(el);
      const onVisibility = () => (document.hidden ? stopFrames() : resume());
      document.addEventListener('visibilitychange', onVisibility);
      return () => { observer.disconnect(); document.removeEventListener('visibilitychange', onVisibility); };
    }

    // ---- Filming

    // Makes the scene filmable by tools/pf.py film (the page is opened with ?film), and returns true
    // while it is being filmed. Otherwise returns false, and the page plays the scene itself.
    function film({ duration: d, fps = 30 } = {}) {
      if (!(d > 0)) throw new Error('phy_friends/scene: film() needs a duration in seconds');
      duration = d;
      const params = new URLSearchParams(location.search);
      filming = params.has('film');
      window.film = {
        width: FILM_WIDTH, height: Math.round(FILM_WIDTH * o.height / o.width), fps, duration: d,
        get unagreed() { return unagreed('video'); },
        ready: filming ? whenReady() : Promise.resolve(),
        seek: t => { seek(t); },
      };
      if (filming) {
        document.documentElement.classList.add('pf-filming');
        stopFrames();
        updateLayout();
        seek(0);
      }
      return filming;
    }

    // Resolves once the fonts and every pencil texture (all boil variants) have been decoded, so that
    // no frame is filmed before its texture has arrived.
    function whenReady() {
      const images = new Set();
      for (const image of el.querySelectorAll('image[data-pf-texture]')) {
        const [x, y, w, h] = ['x', 'y', 'width', 'height'].map(key => +image.getAttribute(key));
        for (let v = 0; v < (o.boil > 0 ? BOIL_VARIANTS : 1); v++) images.add(PF.pencil.texture(x, y, w, h, v));
      }
      const decoded = [...images].map(src => { const img = new Image(); img.src = src; return img.decode().catch(() => {}); });
      // Text that starts hidden does not load its face, so the face is loaded for every word the scene can show.
      const text = [...el.querySelectorAll('p')].map(node => node.textContent).join('') +
        actors.map(actor => `${actor.displayName} ${PF.cast.friend(actor.name).credit.handle}`).join('');
      // Only the house face, the first named, is waited for: a stand-in face that the reader lacks
      // (lib/style/site/notebook.css) would fail the load of the whole list, and a face that fails to load leaves
      // the film to its fallback rather than never ready.
      const face = document.fonts.load(`300 1em ${getComputedStyle(dom.credits).fontFamily.split(',')[0]}`, text).catch(() => []);
      return Promise.all([document.fonts.ready, face, ...decoded]).then(() => undefined);
    }

    // ---- Coordinates and layout

    // The world point under a client (CSS px) position.
    function toWorld(clientX, clientY) {
      const rect = el.getBoundingClientRect(), cam = cameraNow(time), scale = layout.fit * cam.zoom;
      return { x: (clientX - rect.left - layout.width / 2) / scale + cam.x, y: (clientY - rect.top - layout.height / 2) / scale + cam.y };
    }

    function updateLayout() {
      const width = el.clientWidth, height = el.clientHeight;
      layout = { width, height, fit: Math.min(width / o.width, height / o.height) || 1 };
      dom.frame.style.setProperty('--frame-unit', `${Math.max(10, height * 0.022)}px`);
      redraw();
    }

    function followPointer() {
      const move = event => { pointer = toWorld(event.clientX, event.clientY); };
      const leave = () => { pointer = null; };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerdown', move);
      el.addEventListener('pointerleave', leave);
      return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerdown', move); el.removeEventListener('pointerleave', leave); };
    }

    // Redraws when the page moves to a screen with another pixel ratio, for the rules' least width.
    function watchPixelRatio() {
      let query = null;
      const onChange = () => { redraw(); listen(); };
      const listen = () => {
        if (typeof matchMedia !== 'function') return;
        query = matchMedia(`(resolution: ${devicePixelRatio || 1}dppx)`);
        query.addEventListener('change', onChange, { once: true });
      };
      listen();
      return () => query && query.removeEventListener('change', onChange);
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      stopFrames();
      resizeObserver.disconnect();
      stopWatching();
      stopFollowing();
      stopWatchingPixels();
      for (const actor of actors) actor.rig.destroy();
      actors.length = 0;
      props.length = 0;
      writings.length = 0;
      el.replaceChildren();
      el.classList.remove('pf-stage', 'pf-bare');
      if (dom.ownsAspectRatio) el.style.aspectRatio = '';
    }

    const resizeObserver = new ResizeObserver(updateLayout);
    resizeObserver.observe(el);
    const stopWatching = watchVisibility(), stopFollowing = followPointer(), stopWatchingPixels = watchPixelRatio();
    updateLayout();
    return scene;
  }

  // ------------------------------------------------------------ The stage

  function buildStage(el, o) {
    injectStyles();
    el.classList.add('pf-stage');
    const ownsAspectRatio = !el.style.aspectRatio;
    if (ownsAspectRatio) el.style.aspectRatio = `${o.width} / ${o.height}`;
    el.innerHTML =
      '<div class="pf-world"><div class="pf-paper"></div><div class="pf-layer"></div></div>' +
      '<div class="pf-frame"><p class="pf-credits"></p><p class="pf-draft hand" hidden>draft</p></div>';
    const world = el.querySelector('.pf-world'), paper = el.querySelector('.pf-paper');
    // The paper reaches a frame past every edge, so the camera can pan; its rules fall on multiples of RULE.
    const top = Math.floor(-o.height / RULE) * RULE;
    Object.assign(paper.style, { left: `${-o.width}px`, top: `${top}px`, width: `${o.width * 3}px`, height: `${o.height * 3 - top}px` });
    if (o.margin !== false) paper.insertAdjacentHTML('afterend', `<div class="pf-margin" style="left:${o.margin}px"></div>`);
    if (o.paper === false) {
      paper.remove();
      el.classList.add('pf-bare');
    }
    return {
      world, layer: el.querySelector('.pf-layer'),
      frame: el.querySelector('.pf-frame'), credits: el.querySelector('.pf-credits'), draft: el.querySelector('.pf-draft'),
      graphite: !!document.getElementById('graphite'), ownsAspectRatio, ruleWidth: null,
    };
  }

  // The scene's own layout. Colors and the face come from lib/style/site/notebook.css when the page loads it.
  function injectStyles() {
    if (document.getElementById('pf-scene-styles')) return;
    const style = document.createElement('style');
    style.id = 'pf-scene-styles';
    style.textContent = `
.pf-stage { position: relative; overflow: clip; background: var(--paper, #fbf9f3); touch-action: manipulation; }
.pf-stage.pf-bare { background: none; }
.pf-world { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
.pf-paper { position: absolute; pointer-events: none;
  background: repeating-linear-gradient(transparent 0 calc(${RULE}px - var(--pf-rule-width, 1.4px)),
    var(--rule, #cfdbe8) calc(${RULE}px - var(--pf-rule-width, 1.4px)) ${RULE}px); }
.pf-margin { position: absolute; top: -10000px; height: 20000px; width: 1.4px; background: var(--margin, #e6aaa3); pointer-events: none; }
.pf-layer { position: absolute; left: 0; top: 0; }
.pf-actor, .pf-prop, .pf-writing, .pf-mark, .pf-words { position: absolute; left: 0; top: 0; }
.pf-actor { width: ${BOX}px; height: ${BOX}px; }
.pf-actor svg, .pf-prop svg { display: block; width: 100%; height: 100%; overflow: visible; }
.pf-prop { transform-origin: 50% 100%; }
.pf-prop > svg + svg { position: absolute; left: 0; top: 0; }  /* A prop's colorings (recolor()) lie over its drawing. */
.pf-writing, .pf-mark, .pf-words { margin: 0; white-space: pre; font-family: var(--face, 'Shantell Sans', sans-serif); font-weight: 300; line-height: 1;
  color: var(--ink, #3d3c39); pointer-events: none; z-index: 50; }
.pf-writing.ink-2, .pf-mark, .pf-words { color: var(--ink-2, #6d6a63); }
.pf-mark { z-index: 60; font-size: ${MARK.size}px; font-weight: 600; }  /* Bold, as on a live page (lib/fwiends/src/live.js), to read at a glance. */
.pf-pressed { font-weight: 600; }  /* A friend other than the host says and writes in the hand of its marks. */
.pf-words { z-index: 60; font-size: ${WORDS.size}px; }
.pf-frame { position: absolute; inset: 0; pointer-events: none; }
/* One owner to a span, each kept whole; where the line wraps, the dot that would end a line is clipped. */
.pf-credits { position: absolute; left: calc(var(--frame-unit) * 1.2); right: calc(var(--frame-unit) * 1.2 - 1.4em);
  bottom: calc(var(--frame-unit) * 0.6); margin: 0; display: flex; flex-wrap: wrap; justify-content: flex-end;
  clip-path: inset(-8px 1.4em -8px 0); font: 300 var(--frame-unit)/1.4 var(--face, sans-serif); color: var(--ink-2, #6d6a63); }
.pf-credits span { white-space: nowrap; }
.pf-credits span::after { content: '\\b7'; display: inline-block; width: 1.4em; text-align: center; }
.pf-draft { position: absolute; right: calc(var(--frame-unit) * 1.6); top: calc(var(--frame-unit) * 1.2); margin: 0; padding: .1em .6em;
  font: 300 calc(var(--frame-unit) * 1.3)/1.4 var(--face, sans-serif); color: var(--ink-2, #6d6a63); transform: rotate(-1deg); }
.pf-draft[hidden] { display: none; }
html.pf-filming, html.pf-filming body { overflow: hidden; }
html.pf-filming .pf-stage { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important;
  max-width: none !important; margin: 0 !important; aspect-ratio: auto !important; z-index: 5; }
`;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------- Actors

  function createActor(scene, dom, name, a) {
    const spec = PF.get(name), rigGround = PF.groundOf(spec);
    const node = document.createElement('div');
    node.className = 'pf-actor';
    node.dataset.friend = name;
    node.style.zIndex = String(10 + a.z);
    dom.layer.appendChild(node);
    const view = { w: BOX, h: BOX, x: BOX / 2, y: BOX - rigGround, scale: 1, rotate: 0 };
    // The scene redraws the textures itself (boil), and a film must come out the same every time.
    const rig = PF.mount(node, spec, { bg: false, view, bitmap: false });
    const idle = A.idleOf(name, { energy: a.energy });
    const home = { x: a.x, y: a.y };
    const layers = A.stack({ spec }), gazes = [{ at: -Infinity, target: a.look }], marks = [], words = [];
    // The moves as cued, in the order cued, and the moves they make (resolvedMoves()): each starts where the moves
    // before it in time leave the friend, however the cues were ordered. carried is the weight of those moves
    // (weightAt()), kept until they change.
    const moveCues = [];
    let moves = null, carried = null;
    // The friend's stance over time, as its cues change it: the stance from each `at` on, under the clips that ease it
    // up or down (rise). A friend that never stands (stand: false) keeps its one shape: it sits, and is never lifted.
    // `changes` holds each change of stance as cued: when its clip starts and ends, and the stance it ends in.
    const lift = PF.standLift(spec), gait = A.gaitOf(spec), stances = [{ at: -Infinity, stance: lift ? a.stance : 'sit' }];
    const changes = [{ at: -Infinity, end: -Infinity, stance: stances[0].stance }];
    // Entrances and exits, in time order: the friend is shown after an entrance until the next exit. An exit's time
    // is its move's end (exit: the move's cue). seen is the first time shown among those a live scene has forgotten.
    const showings = [{ at: a.at, shown: true, placed: true }];
    let seen = Infinity;
    const extents = new Map();  // "stance facing" -> the outline's reach in that pose (extent()).
    const displayName = PF.cast.friend(name).name;

    const actor = {
      name, displayName, rig, node, spec,
      get x() { return actor.state(scene.time).x; },

      // ---- Where the friend is

      visibleAt(t) {
        resolvedMoves();
        let shown = false;
        for (const s of showings) { if (s.at <= t) shown = s.shown; else break; }
        return shown;
      },
      firstSeen() {
        resolvedMoves();
        const first = showings.find(s => s.shown);
        return Math.min(seen, first ? first.at : Infinity);
      },

      // { x, y (its floor), lift (height above it), moving, dir, travel } at time t.
      state(t) {
        return placeAt(resolvedMoves(), t);
      },

      // How far the outline (OUTLINE_PARTS) reaches left and right of center, in head units, in a stance and a
      // facing (its quarter turn): seated and facing the viewer unless given. It is measured in that pose alone, so
      // that a hop or a glance does not count, once the stage has been laid out (null until then). A friend that
      // never stands never turns either, and has the one outline.
      extent({ stance = 'sit', facing = 0 } = {}) {
        const key = lift ? `${stance} ${PF.quarterOf(facing)}` : 'sit 0';
        if (extents.has(key)) return extents.get(key);
        const front = key === 'sit 0' ? measureOwn() : actor.extent();
        if (!front) return null;
        // Any other pose is measured on a copy, so that the drawing on the stage is left as it is drawn.
        const measured = key === 'sit 0' ? front : measureCopy(spec, view, { stance, facing });
        extents.set(key, measured);
        return measured;
      },

      // The outline's reach as the friend is drawn now, in its facing and its stance, and while it stands up or sits
      // down, as far as either stance reaches.
      extentAsDrawn() {
        const pose = rig.pose, up = clamp((pose.stance === 'stand' ? 1 : 0) + (pose.rise || 0), 0, 1);
        const stancesNow = up <= 0 ? ['sit'] : up >= 1 ? ['stand'] : ['sit', 'stand'];
        const reaches = stancesNow.map(stance => actor.extent({ stance, facing: pose.facing || 0 }));
        if (reaches.includes(null)) return null;
        return { left: Math.max(...reaches.map(r => r.left)), right: Math.max(...reaches.map(r => r.right)) };
      },

      // ---- Cues

      // Hops in from off the frame to its place (or to `to`); hops and height are as for moveTo.
      enter({ from = 'left', to = home.x, at = scene.time, duration, hops, height } = {}) {
        const start = from === 'left' ? -OFFSTAGE : from === 'right' ? scene.width + OFFSTAGE : from;
        // A friend placed on the page by add() is hidden until its first entrance instead.
        const placed = showings.findIndex(s => s.placed);
        if (placed >= 0 && (showings[placed].at === -Infinity || at < showings[placed].at)) showings.splice(placed, 1);
        addShowing(at, true);
        return actor.moveTo(to, { at, duration, hops, height, from: start });
      },

      // Hops off the frame, and is gone once it is off.
      exit({ to = 'right', at = scene.time, duration } = {}) {
        const end = to === 'left' ? -OFFSTAGE : to === 'right' ? scene.width + OFFSTAGE : to;
        const cue = addMove(end, { at, duration });
        showings.push({ at, shown: false, exit: cue });  // Its time is set as the moves are resolved.
        return actor;
      },

      // Hops to x, or walks there while standing (hop: true hops all the same). A move that starts while another
      // is under way cuts it short where it has reached, but a move that starts mid-leap waits for the landing.
      // glide: true or false overrides reduced motion.
      moveTo(x, options = {}) {
        addMove(x, options);
        return actor;
      },

      // Stands up where it sits, or sits down where it stands (lib/fwiends/src/anim.js standUp and sitDown); from then on it
      // walks rather than hops. A friend already in that stance, or one that never stands, does nothing.
      stand({ at = scene.time } = {}) {
        return changeStance('stand', at);
      },
      sit({ at = scene.time } = {}) {
        return changeStance('sit', at);
      },

      // The friend's stance at t: 'sit' or 'stand'.
      stanceAt,

      // Jumps in place, the whole cut-out leaving the floor (for games). A leap is the player's own
      // motion, so it leaves the floor under reduced motion too.
      leap({ at = scene.time, height = 90, duration = 0.6 } = {}) {
        addMove(null, { at, duration, hops: 1, height, glide: false, leap: true });
        return actor;
      },

      // Layers a clip (a name, an expression or a clip), made for this friend, from `at` until it ends, or until
      // `until`: 'wave' waves with the arm away from its tail, and a feeling in an expression is its own.
      play(clip, { at = scene.time, until, fade, weight } = {}) {
        layers.add(A.parse(clip, { spec }), { at, until, fade, weight });
        moves = null;  // A walk goes as the friend faces where it starts (resolveMove()), which a clip may change.
        return actor;
      },

      // Holds a partial pose (a face, say { eyes: 'happy', mouth: 'w' }) from `at` until `until`.
      pose(partial, { at = scene.time, until = Infinity, fade } = {}) {
        layers.add(A.still(partial), { at, until, fade });
        moves = null;
        return actor;
      },

      // Shows a feeling from the emotion library (lib/fwiends/src/emotion.js) from `at`: its reaction alone, or,
      // given `until`, the reaction and then the feeling held until then. Its mark shows with it unless
      // mark is false; a mark that repeats (the z of sleep) does so while the feeling is held. A friend
      // that shows no feelings, as Claude does not, makes the reaction's movement and shows the mark.
      feel(feeling, { at = scene.time, until, mark = true, strength = 1, fade } = {}) {
        const clip = until === undefined ? E.react(feeling, { strength, spec }) : E.feel(feeling, { strength, spec });
        layers.add(clip, { at, until, fade });
        const shown = mark && E.mark(feeling);
        if (!shown) return actor;
        const end = until ?? at + clip.duration;
        if (!shown.every) return actor.emote(shown.text, { at });
        addMark(shown.text, { at, seconds: E.MARK.seconds, until: end, every: shown.every });
        return actor;
      },

      // Looks at a target from `at`: 'around' (idle glances), 'viewer', a world point { x, y },
      // another actor, or 'pointer' (a live scene's pointer).
      look(target, { at = scene.time } = {}) {
        if (target && target.name && target !== actor) PF.cast.ensure('watch', name, target.name);
        gazes.push({ at, target });
        gazes.sort((p, q) => p.at - q.at);
        return actor;
      },

      // Greets another friend from where it stands, looking at them, with the hi every page uses
      // (the emotion library's greeting()).
      greet(other, { at = scene.time } = {}) {
        PF.cast.ensure('greet', name, other.name);
        actor.look(other, { at });
        return actor.play(E.greeting(spec), { at });
      },

      // Shows a mark (one of PhyFriends.cast.MARKS) above the head.
      emote(mark, { at = scene.time, seconds = E.MARK.seconds } = {}) {
        addMark(mark, { at, seconds });
        return actor;
      },

      // Says words beside the head, written out as they are said. Words need a voice, or a scene made
      // for the friend's owner alone (madeFor; lib/fwiends/src/cast.js); words to another friend need the two to
      // know each other. A friend other than the host says them as its marks are written, in the hand
      // pressed harder. side is 1 (right of the head), -1 (left) or 0 (centered above it, for a crowded
      // row); rise lifts the words, in head units, and size sets their size.
      say(text, { at = scene.time, seconds, to, side, rise = 0, size = WORDS.size } = {}) {
        PF.cast.ensureVoice(name, text, { madeFor: scene.madeFor });
        if (to) PF.cast.ensure('talk', name, to.name);
        const s = side ?? (to && to.state(at).x < actor.state(at).x ? -1 : 1);
        const className = `pf-words hand${name === PF.cast.host ? '' : ' pf-pressed'}`;
        const node = VOICED_MARKS.includes(text) ? markNode(dom, className, text) : textNode(dom, className, text);
        node.style.fontSize = `${size}px`;
        words.push({ text, at, until: at + (seconds ?? 1.2 + text.length / WORDS.perSecond), side: s, rise, node });
        return actor;
      },

      // Hands a prop to another friend: it travels in an arc from one to the other, held height head
      // units above the floor.
      give(item, other, { at = scene.time, duration = 0.8, height = 60, arc = 80 } = {}) {
        PF.cast.ensure('give', name, other.name);
        const from = actor.state(at), to = other.state(at + duration);
        item.moveTo({ x: from.x, y: from.y - height }, { at, duration: 0 });
        item.moveTo({ x: to.x, y: to.y - height }, { at, duration, arc });
        return actor;
      },

      // Forgets cues that ended before t (live scenes only): a list of stances, gazes or showings keeps the last
      // entry before t, which holds from then on.
      prune(t) {
        const keep = list => {
          for (let i = list.length - 1; i >= 0; i--) {
            if (list[i].until < t) { nodesOf(list[i]).forEach(n => n.remove()); list.splice(i, 1); }
          }
        };
        keep(marks); keep(words);
        layers.prune(t);
        while (gazes.length > 1 && gazes[1].at < t) gazes.shift();
        const list = resolvedMoves();
        while (list.length && moveEnd(list[0]) < t) {
          const m = list.shift();
          home.x = moveFinalX(m, glides(m));
          moveCues.splice(moveCues.indexOf(m.cue), 1);
        }
        for (const m of list) m.cue.at = m.at;  // A move held back for a landing keeps its start once the leap is forgotten.
        while (stances.length > 1 && stances[1].at < t) stances.shift();
        while (changes.length > 1 && changes[1].at < t) changes.shift();
        while (showings.length > 1 && showings[1].at < t) {
          const s = showings.shift();
          if (s.shown) seen = Math.min(seen, s.at);
        }
      },

      // ---- Drawing

      draw(t) {
        const shown = actor.visibleAt(t);
        node.style.display = shown ? '' : 'none';
        if (!shown) { hideAll(marks); hideAll(words); return; }
        const s = actor.state(t);
        node.style.transform = `translate(${s.x - BOX / 2}px, ${s.y - BOX - s.lift}px)`;
        rig.setPose(poseAt(t, s), true);
        const eyes = actor.eyesAt(t);
        for (const m of marks) drawMark(m, t, eyes);
        for (const w of words) drawWords(w, t, eyes);
      },
    };

    function poseAt(t, s) {
      const reduced = scene.reduced, acc = { stance: stanceAt(t) };  // Under the layers, whose rise eases it up or down.
      if (!reduced) A.addIdle(acc, idle, t + a.phase, glancingAt(t));
      A.combine(acc, layers.sample(t, { reduced }));
      const [lookX, lookY] = gazeAt(t, s);
      const turn = reduced ? 0 : GAZE.turn;
      A.combine(acc, { lookX, lookY, turnX: lookX * turn, turnY: lookY * turn });
      if (s.moving && !reduced) {
        A.combine(acc, s.walk || { squash: s.squash, tilt: s.lean, crouch: s.crouch });
        A.combine(acc, { turnX: s.dir * TRAVEL.turn * TRAVEL.weight });
      }
      if (!reduced) A.combine(acc, weightAt(t));
      return A.sample(acc);
    }

    // What the friend's moves do to the rest of its body at t (A.inertia over its root's path: where the moves put it,
    // how high a hop lifts it and how far a walk drops it), from just before its first move until it has settled after
    // its last (A.INERTIA.settle). A move that puts the friend somewhere at once (one of no time, or one from a place
    // other than where it stood) is a cut, not a push, so its jump is taken out of the path that the weight feels.
    function weightAt(t) {
      const list = resolvedMoves();
      if (!list.length) return null;
      if (!carried || carried.list !== list) {
        const from = list[0].at - A.INERTIA.step, until = Math.max(...list.map(moveEnd));
        const cuts = list.map((m, k) => ({
          at: m.at, by: placeAt(list.slice(0, k + 1), m.at).x - (k ? placeAt(list.slice(0, k), m.at).x : m.from),
        })).filter(cut => cut.by !== 0);
        const root = u => {
          const s = placeAt(list, u), x = cuts.reduce((x, cut) => (u >= cut.at ? x - cut.by : x), s.x);
          return { x, y: (s.walk ? s.walk.y || 0 : 0) - s.lift };
        };
        carried = { list, weight: A.inertia(root, { spec, from, until }) };
      }
      return carried.weight(t);
    }

    // Which way the friend faces at t, as its clips turn it.
    function facingAt(t) {
      return layers.sample(t).facing || 0;
    }

    // The outline seated and facing the viewer, measured on the friend's own drawing in the neutral pose, or null
    // while the stage has no layout.
    function measureOwn() {
      const hidden = node.style.display === 'none';
      if (hidden) node.style.display = '';  // A friend that has not entered yet is measured all the same.
      let measured = null;
      if (rig.svg.getBoundingClientRect().width) {
        const pose = rig.pose;
        rig.setPose({}, true);
        measured = reach(rig);
        rig.setPose(pose, true);
      }
      if (hidden) node.style.display = 'none';
      return measured;
    }

    // Cues a move to x (null: a leap where the friend is then). Where it starts, and whether it walks or hops, are
    // worked out once every move is cued (resolvedMoves()).
    function addMove(x, { at = scene.time, duration, hops, height = HOP.height, from, glide = null, leap = false, hop = false } = {}) {
      const cue = { x, at, duration, hops, height, from, glide, leap, hop, move: null };
      moveCues.push(cue);
      moves = null;
      return cue;
    }

    // The moves, worked out from their cues in time order (cues for the same time in the order cued), each as it
    // would be had the cues been written in that order; and each exit's time, its move's end.
    function resolvedMoves() {
      if (moves) return moves;
      moves = [];
      for (const cue of moveCues.slice().sort((p, q) => p.at - q.at)) {
        moves.push(cue.move = resolveMove(cue));
        moves.sort((p, q) => p.at - q.at);
      }
      const exits = showings.filter(s => s.exit);
      for (const s of exits) s.at = s.exit.move.at + s.exit.move.duration;
      if (exits.length) showings.sort((p, q) => p.at - q.at);
      return moves;
    }

    // A move from its cue, after the moves before it in time (moves): one that starts mid-leap waits for the landing,
    // it starts where they leave the friend, and it cuts short any of them still under way.
    function resolveMove(cue) {
      const { x, duration, hops, height, from, glide, leap, hop } = cue;
      let at = cue.at;
      const stay = x === null ? placeAt(moves, at).x : null;  // A leap goes up and comes down where it is.
      const landing = moves.find(m => m.leap && m.at <= at && at < moveEnd(m));
      if (landing) at = moveEnd(landing);
      const start = from ?? stay ?? placeAt(moves, at).x, to = stay ?? x, distance = Math.abs(to - start);
      // A standing friend walks, in as many steps as A.walkSteps gives for the time, on its own legs and facing as it
      // faces when it sets off. Given no time, it walks at the walk's pace (paceFor()), however far it goes. Where the
      // time given is too short for its legs to cover the distance, it hops instead, as a seated friend does, in hops
      // of HOP.length.
      const standing = !leap && !hop && hops == null && stanceAt(at) === 'stand', facing = standing ? facingAt(at) : 0;
      const time = duration ?? (standing ? paceFor(distance, facing) : null);
      const steps = !standing ? 0 : distance > 0 ? A.walkSteps(distance, time, { gait, facing }) : 1;
      const walk = steps > 0, n = walk ? steps : hops ?? Math.max(1, Math.round(distance / HOP.length));
      for (const m of moves) if (m.at <= at && moveEnd(m) > at) m.cut = at;
      return {
        at, from: start, to, hops: n, height, duration: time ?? n * HOP.seconds, cut: Infinity, glide, leap,
        walk: walk && { gait, facing }, cue,
      };
    }

    // How long a walk of `distance` takes at the walk's pace, given no time: A.WALK.length every A.WALK.seconds, as
    // many steps' time as that pace takes, two at least, and longer only where the friend's legs need more steps than
    // their cadence takes in that time (A.walkSteps), so that a walk given no time never turns into hops.
    function paceFor(distance, facing) {
      let steps = Math.max(2, Math.ceil(distance / A.WALK.length));
      while (distance > 0 && !A.walkSteps(distance, steps * A.WALK.seconds, { gait, facing }) && steps < 1e4) steps++;
      return steps * A.WALK.seconds;
    }

    // Where the friend is at t along moves (resolved, in time order): { x, y, lift, squash, lean, dir, moving, walk }.
    function placeAt(list, t) {
      let x = list.length ? list[0].from : home.x;
      for (const m of list) {
        if (t < m.at) break;
        if (t >= moveEnd(m)) { x = moveFinalX(m, glides(m)); continue; }
        return { ...hopAlong(m, (t - m.at) / m.duration, glides(m)), y: home.y, moving: true };
      }
      return { x, y: home.y, lift: 0, squash: 0, lean: 0, dir: 0, moving: false };
    }

    // Whether a move glides: as it was cued, or else as reduced motion says when it is drawn.
    function glides(m) {
      return m.glide ?? scene.reduced;
    }

    function addShowing(at, shown) {
      showings.push({ at, shown });
      showings.sort((p, q) => p.at - q.at);
    }

    function stanceAt(t) {
      let stance = stances[0].stance;
      for (const entry of stances) { if (entry.at <= t) stance = entry.stance; else break; }
      return stance;
    }

    // How far the friend's stance and its clips raise its eyes at t, in head units (PhyFriends.riseOf). Only the stance
    // and the clips count: the gaze, which depends on where the eyes are, does not move them.
    function liftAt(t) {
      if (!lift) return 0;
      const acc = { stance: stanceAt(t) };
      A.combine(acc, layers.sample(t, { reduced: scene.reduced }));
      return PF.riseOf(spec, A.sample(acc));
    }

    // Plays the change of stance from `at`, or, if another change is still under way then, from when it ends. The
    // stance itself changes once the clip has the friend all the way up (or down): from there the stance gives what
    // the clip's rise gave, and the rise is held within 0 to 1, so nothing moves. A change to the stance that the last
    // change cued before `at` ends in does nothing.
    function changeStance(stance, at) {
      const last = changes.filter(c => c.at <= at).pop();
      if (!lift || last.stance === stance) return actor;
      at = Math.max(at, last.end);
      const clip = stance === 'stand' ? A.make.standUp() : A.make.sitDown();
      const target = stance === 'stand' ? 1 : 0, from = last.stance;
      const up = p => clamp(((p.stance ?? from) === 'stand' ? 1 : 0) + (p.rise || 0), 0, 1);
      let swap = 0;
      while (swap < clip.duration && Math.abs(up(clip(swap)) - target) > 1e-3) swap += 0.01;
      layers.add(clip, { at, fade: 0 });
      stances.push({ at: at + swap, stance });
      stances.sort((p, q) => p.at - q.at);
      changes.push({ at, end: at + clip.duration, stance });
      changes.sort((p, q) => p.at - q.at);
      moves = null;  // A move walks or hops as the friend stands or sits where it starts.
      return actor;
    }

    // How much of the idle clip's glancing about shows: all of it while the gaze is 'around', none
    // while it is on a target, and eased between the two as the gaze changes.
    function glancingAt(t) {
      let i = 0;
      while (i + 1 < gazes.length && gazes[i + 1].at <= t) i++;
      const now = gazes[i].target === 'around' ? 1 : 0;
      if (i === 0 || t - gazes[i].at >= GAZE.seconds) return now;
      const before = gazes[i - 1].target === 'around' ? 1 : 0;
      return lerp(before, now, smooth((t - gazes[i].at) / GAZE.seconds));
    }

    // The gaze, eased from the previous target to the current one over GAZE.seconds.
    function gazeAt(t, s) {
      let i = 0;
      while (i + 1 < gazes.length && gazes[i + 1].at <= t) i++;
      let look = lookToward(gazes[i].target, t);
      const since = t - gazes[i].at;
      if (i > 0 && since < GAZE.seconds) look = mixLook(lookToward(gazes[i - 1].target, t), look, smooth(since / GAZE.seconds));
      if (s.moving) look = mixLook(look, [s.dir * TRAVEL.look, 0], TRAVEL.weight);
      return look;
    }

    function lookToward(target, t) {
      if (!target || target === 'around' || target === 'viewer') return [0, 0];
      const point = target === 'pointer' ? scene.pointer : target.eyesAt ? target.eyesAt(t) : target.at ? target.at(t) : target;
      if (!point) return [0, 0];
      const me = actor.eyesAt(t), dx = point.x - me.x, dy = point.y - me.y, d = Math.hypot(dx, dy, GAZE.depth);
      return [dx / d, dy / d];
    }

    actor.eyesAt = t => {
      const s = actor.state(t);
      return { x: s.x, y: s.y - rigGround - s.lift - liftAt(t) };
    };

    // Adds a mark (one of PhyFriends.cast.MARKS) shown from `at` for `seconds`. Given `every`, it shows again every
    // that many seconds while it is held, until `until`, each time for `seconds` or until then, rising as it goes;
    // its repeats are found as they are drawn (repeatsAt), each in one of as few nodes as can show at once.
    function addMark(mark, { at, seconds, every = null, until = Infinity }) {
      if (!VOICED_MARKS.includes(mark)) throw new Error(`phy_friends/scene: "${mark}" is not a mark; use one of ${VOICED_MARKS.join(' ')}`);
      const count = every ? Math.ceil(seconds / every) : 1;
      const nodes = Array.from({ length: count }, () => {
        const node = markNode(dom, 'pf-mark hand', mark);
        node.setAttribute('aria-hidden', 'true');  // A mark is a drawing, not words; a game says what happened in words.
        return node;
      });
      marks.push(every ? { text: mark, at, until, seconds, every, starts: [at], nodes } : { text: mark, at, until: at + seconds, nodes });
    }

    function drawMark(m, t, eyes) {
      if (!m.every) { drawRepeat(m.nodes[0], m.at, m.until, false, t, eyes); return; }
      const last = repeatsAt(m, t);
      m.nodes.forEach((node, slot) => {
        const i = last - ((((last - slot) % m.nodes.length) + m.nodes.length) % m.nodes.length);  // The latest repeat in this node.
        if (i < 0) { node.style.display = 'none'; return; }
        const start = m.starts[i];
        drawRepeat(node, start, start + Math.min(m.seconds, m.until - start), true, t, eyes);
      });
    }

    // The index of the last repeat of a repeating mark that has started by t (-1 before the first), its start times
    // found as far as t needs, each `every` after the last, as they would have been laid out one by one.
    function repeatsAt(m, t) {
      const s = m.starts;
      while (s[s.length - 1] <= t && s[s.length - 1] + m.every < m.until) s.push(s[s.length - 1] + m.every);
      let lo = -1, hi = s.length - 1;  // The last start at or before t lies in (lo, hi].
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (s[mid] <= t) lo = mid; else hi = mid - 1;
      }
      return lo;
    }

    // Shows a mark from `at` until `until` in a node; a drifting one rises as it goes.
    function drawRepeat(node, at, until, drifting, t, eyes) {
      const active = t >= at && t < until;
      node.style.display = active ? '' : 'none';
      if (!active) return;
      const look = E.markAt(t - at, until - t, { reduced: scene.reduced, drifting });
      node.style.opacity = String(look.opacity);
      node.style.transform = `translate(${eyes.x + MARK.x}px, ${eyes.y + MARK.y - look.rise}px) translate(-50%, -100%) ` +
        `scale(${look.scale}) rotate(-2deg)`;
    }

    function drawWords(w, t, eyes) {
      const active = t >= w.at && t < w.until;
      w.node.style.display = active ? '' : 'none';
      if (!active) return;
      const written = clamp((t - w.at) * WORDS.perSecond / Math.max(1, w.text.length), 0, 1);
      w.node.style.opacity = String(clamp((w.until - t) / WORDS.fade, 0, 1));
      w.node.style.clipPath = `inset(-20% ${100 - written * 100}% -20% -5%)`;  // Written left to right on either side.
      const shift = w.side > 0 ? '0' : w.side < 0 ? '-100%' : '-50%';
      w.node.style.transform = `translate(${eyes.x + w.side * WORDS.x}px, ${eyes.y + WORDS.y - w.rise}px) translate(${shift}, -85%) rotate(-2deg)`;
    }

    return actor;
  }

  // How far the named parts of a friend's drawing (a rig, as PhyFriends.mount makes it, BOX head units wide) reach
  // left and right of its middle, in head units: by default its outline, all but the ears. A part not drawn counts
  // for nothing.
  function reach(rig, parts = OUTLINE_PARTS) {
    const box = rig.svg.getBoundingClientRect(), unit = box.width / BOX, middle = box.left + box.width / 2;
    let left = 0, right = 0;
    for (const part of parts) {
      const node = rig.parts[part];
      if (!node) continue;
      const r = node.getBoundingClientRect();
      if (!r.width) continue;
      left = Math.max(left, (middle - r.left) / unit);
      right = Math.max(right, (r.right - middle) / unit);
    }
    return { left, right };
  }

  // A friend's outline (reach()) in a pose, measured on a copy of its drawing in a cut-out of its own, outside any
  // stage, so that neither the stage's drawing nor its camera has a part in it.
  function measureCopy(spec, view, pose) {
    const host = document.createElement('div');
    host.style.cssText = `position:absolute;left:0;top:0;width:${BOX}px;height:${BOX}px;visibility:hidden;pointer-events:none`;
    document.body.appendChild(host);
    let rig = null;
    try {
      rig = PF.mount(host, spec, { bg: false, view, bitmap: false, uid: 'pf-measure' });
      rig.setPose(pose, true);
      return reach(rig);
    } finally {
      if (rig) rig.destroy();
      host.remove();
    }
  }

  // A move ends when it arrives, or where a later move cut it short.
  function moveEnd(m) {
    return Math.min(m.at + m.duration, m.cut);
  }
  function moveFinalX(m, glide) {
    return m.cut < m.at + m.duration ? hopAlong(m, (m.cut - m.at) / m.duration, glide).x : m.to;
  }

  // Where a move has reached at u (0 to 1): a row of hops, each a crouch, a flight and a landing; for a friend
  // standing, a walk, whose pose (walk) carries its steps, a planted foot staying where it was put; or, under reduced
  // motion, a plain glide.
  function hopAlong(m, u, glide) {
    const dir = Math.sign(m.to - m.from);
    if (glide) return { x: lerp(m.from, m.to, smooth(u)), lift: 0, squash: 0, lean: 0, dir };
    if (m.walk) {
      const step = A.walking(u, m.hops, { distance: m.to - m.from, gait: m.walk.gait, facing: m.walk.facing });
      return { x: lerp(m.from, m.to, step.along), lift: 0, squash: 0, lean: 0, dir, walk: step.pose };
    }
    const hop = A.hopping(u, m.hops);
    return { x: lerp(m.from, m.to, hop.along), lift: m.height * hop.lift, squash: hop.squash, crouch: hop.crouch, lean: hop.lean * dir, dir };
  }

  function mixLook(a, b, u) {
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  }

  // The nodes a mark (nodes) or words (node) are drawn in.
  const nodesOf = item => item.nodes || [item.node];

  function hideAll(list) {
    for (const item of list) for (const node of nodesOf(item)) node.style.display = 'none';
  }

  function textNode(dom, className, text, { graphite = false } = {}) {
    const node = document.createElement('p');
    node.className = className;
    node.textContent = text;
    node.style.display = 'none';
    if (graphite && dom.graphite) node.style.filter = 'url(#graphite)';
    dom.layer.appendChild(node);
    return node;
  }

  // A node for a mark (lib/fwiends/src/cast.js MARKS), written or drawn as the emotion library has it (markMarkup()).
  function markNode(dom, className, mark) {
    const node = textNode(dom, className, '');
    fill(node, mark, true);
    return node;
  }

  // Puts text in a node, or a mark as the emotion library writes or draws it.
  function fill(node, text, mark) {
    if (mark) {
      node.innerHTML = E.markMarkup(text);
      node.dataset.mark = text;
    } else {
      node.textContent = text;
      delete node.dataset.mark;
    }
  }

  // ---------------------------------------------------------------- Props

  // The sides from which a prop is drawn in, colored in or rubbed out, as handwriting writes itself. For each, the edges
  // of a clip (their places among inset()'s top, right, bottom and left) that cut off what is not drawn yet (`far`, the
  // edge across from that side) and what is rubbed out already (`near`, the edge on that side). On the edges it does
  // not cut, a clip reaches PAST percent beyond the box, so that a part reaching out of the box (a flame, a tail) is not
  // cut off.
  const SIDES = { bottom: { far: 0, near: 2 }, left: { far: 1, near: 3 } };
  const PAST = -50;

  function sideOf(from, doing) {
    if (!SIDES[from]) throw new Error(`phy_friends/scene: a prop is ${doing} from ${Object.keys(SIDES).join(' or ')}, not "${from}"`);
    return from;
  }

  // How far a cue that draws over `seconds` from `at` has come at t, from 0 to 1.
  function progress(cue, t) {
    return cue.seconds > 0 ? clamp((t - cue.at) / cue.seconds, 0, 1) : t >= cue.at ? 1 : 0;
  }

  // The clip path that shows what of a prop is drawn in from one side and not rubbed out from another (drawn and rubbed,
  // each { side, share } or null), or '' for all of it. It is written as briefly as inset() allows, as a browser reads
  // a style back.
  function clipOf(drawn, rubbed) {
    const edges = [PAST, PAST, PAST, PAST];
    if (drawn && drawn.share < 1) edges[SIDES[drawn.side].far] = (1 - drawn.share) * 100;
    if (rubbed && rubbed.share > 0) edges[SIDES[rubbed.side].near] = rubbed.share * 100;
    if (edges.every(edge => edge === PAST)) return '';
    const [top, right, bottom, left] = edges;
    const values = left !== right ? edges : bottom !== top ? [top, right, bottom] : right !== top ? [top, right] : [top];
    return `inset(${values.map(v => `${Math.round(v * 100) / 100}%`).join(' ')})`;
  }

  // The parts that a state shows or hides (lib/fwiends/film/props.js) in a prop's drawing.
  function togglesIn(svg) {
    return [...svg.querySelectorAll('[data-pf-show], [data-pf-hide]')].map(n => {
      const shows = n.hasAttribute('data-pf-show');
      return { n, shows, name: n.getAttribute(shows ? 'data-pf-show' : 'data-pf-hide'), shown: !n.hasAttribute('display') };
    });
  }

  // Where a prop's move takes it from pos ({ x, y, rotate }), u (0 to 1) of the way.
  function along(pos, m, u) {
    const k = m.ease(u);
    return {
      x: lerp(pos.x, m.to.x ?? pos.x, k), y: lerp(pos.y, m.to.y ?? pos.y, k) - m.arc * Math.sin(Math.PI * u),
      rotate: lerp(pos.rotate, m.to.rotate ?? pos.rotate, k),
    };
  }

  // Shows an svg cut by a clip path, or hides it (clip null).
  function showClipped(svg, clip) {
    svg.style.display = clip === null ? 'none' : '';
    if (clip !== null) svg.style.clipPath = clip;
  }

  // A prop that lib/fwiends/film/props.js draws: one it defines by name, or a spec of one.
  function propDrawing(what, { state, palette, scale } = {}) {
    if (!PF.props) throw new Error('phy_friends/scene: a prop given by name or by spec needs lib/fwiends/film/props.js');
    return PF.props.drawing(what, { state, palette, scale });
  }

  // A prop is a drawing in the characters' pencil (or flat, for ink marks drawn as lines). Its
  // position is its bottom center, set directly by a game (set) or scheduled by a film (moveTo).
  // The parts that a state shows or hides (lib/fwiends/film/props.js) are switched on cue (state), from the
  // states the drawing was drawn in; clock gives the scene's time, the default for a cue, and
  // recolored(palette) draws the prop again in other colors (null for a drawing placed as it is).
  function createProp(dom, drawing, p, clock, recolored) {
    const node = document.createElement('div');
    node.className = 'pf-prop';
    Object.assign(node.style, { width: `${drawing.w}px`, height: `${drawing.h}px`, zIndex: String(20 + p.z) });
    node.innerHTML = PF.pencil.svg(drawing.svg, { w: drawing.w, h: drawing.h, flat: !!p.flat });
    dom.layer.appendChild(node);
    const moves = [];
    const state = { x: p.x, y: p.y, rotate: p.rotate, visible: true };
    const own = node.firstElementChild, toggles = togglesIn(own);
    const drawnOn = new Set(toggles.filter(toggle => toggle.shows === toggle.shown).map(toggle => toggle.name)), stateCues = [];
    // How the prop is drawn in and rubbed out ({ at, seconds, from }), and its colorings, in the order they start: each
    // the drawing in other colors ({ svg, at, seconds, from, amount }).
    let reveal = null, erase = null;
    const colorings = [];

    // The states that are on at t: those it was drawn in, as the cues up to t turn them on and off.
    function statesAt(t) {
      const on = new Set(drawnOn);
      for (const cue of stateCues) {
        if (t < cue.at) break;
        if (cue.on) on.add(cue.name); else on.delete(cue.name);
      }
      return on;
    }

    // A prop is rubbed out only once it has started to be drawn in, since rubbed out before, it would never show.
    function ensureOrder(drawnIn, rubbedOut) {
      if (drawnIn && rubbedOut && rubbedOut.at < drawnIn.at) {
        throw new Error(`phy_friends/scene: a prop is rubbed out (at ${rubbedOut.at} s) only after it starts to be drawn in (at ${drawnIn.at} s)`);
      }
    }

    // Each coloring shows the share of the prop it has colored that no later coloring has colored over, and the drawing
    // itself shows the share that none has, so that the colors replace the drawing's rather than lie over them.
    function drawColorings(t) {
      const side = colorings[0].from;
      let over = 0;  // The share of the prop colored by the colorings drawn so far, the latest first.
      for (let i = colorings.length - 1; i >= 0; i--) {
        const share = colorings[i].amount * progress(colorings[i], t);
        showClipped(colorings[i].svg, share > over ? clipOf({ side, share }, { side, share: over }) : null);
        over = Math.max(over, share);
      }
      showClipped(own, over < 1 ? clipOf(null, { side, share: over }) : null);
    }

    const item = {
      node,
      set(values) { Object.assign(state, values); return item; },
      show(at, until = Infinity) { p.at = at; p.until = until; return item; },
      // Draws the prop in from `at` over `seconds`, as handwriting writes itself: from the bottom up (from: 'bottom'),
      // or from the left (from: 'left'). Until `at` none of it shows.
      reveal({ at = clock(), seconds = 1, from = 'bottom' } = {}) {
        const cue = { at, seconds, from: sideOf(from, 'drawn in') };
        ensureOrder(cue, erase);
        reveal = cue;
        return item;
      },
      // Rubs the prop out from `at` over `seconds`, as reveal() draws it in, backward: the part nearest `from` ('bottom'
      // or 'left') first, its colorings with it. From then on none of it shows. A prop also drawn in is rubbed out once
      // the drawing in has started, and while the two overlap, only what is drawn and not yet rubbed out shows.
      erase({ at = clock(), seconds = 1, from = 'bottom' } = {}) {
        const cue = { at, seconds, from: sideOf(from, 'rubbed out') };
        ensureOrder(reveal, cue);
        erase = cue;
        return item;
      },
      // Colors the prop in from `at` over `seconds`, as reveal() draws it in: the same drawing in other colors (palette,
      // merged over its own) comes in over it from `from`, until `amount` of it (0 to 1) is colored, so that a stray
      // stroke colors only the bottom fifth (amount: 0.2). A prop may be colored in again, each coloring over those that
      // start before it, but always from the same side.
      recolor(palette, { at = clock(), seconds = 1, from = 'bottom', amount = 1 } = {}) {
        if (!recolored) {
          throw new Error('phy_friends/scene: only a prop placed by name or by spec (lib/fwiends/film/props.js) can be colored in; ' +
            'a drawing placed as it is has no palette to change');
        }
        sideOf(from, 'colored in');
        if (colorings.length && colorings[0].from !== from) {
          throw new Error(`phy_friends/scene: this prop is colored in from the ${colorings[0].from}, so it is colored in again from there, not from the ${from}`);
        }
        if (!(amount >= 0 && amount <= 1)) throw new Error(`phy_friends/scene: a coloring covers from 0 to 1 of a prop, not ${amount}`);
        const copy = recolored(palette), texture = own.querySelector('image[data-pf-texture]');
        node.insertAdjacentHTML('beforeend', PF.pencil.svg(copy.svg, { w: copy.w, h: copy.h, flat: !!p.flat }));
        const svg = node.lastElementChild;
        svg.style.display = 'none';  // Until a frame draws it.
        // Its pencil is the drawing's own (the box is the same), boiled as the drawing's is now.
        if (texture) for (const image of svg.querySelectorAll('image[data-pf-texture]')) image.setAttribute('href', texture.getAttribute('href'));
        toggles.push(...togglesIn(svg));
        colorings.push({ svg, at, seconds, from, amount });
        colorings.sort((a, b) => a.at - b.at);
        return item;
      },
      // Turns one of the prop's states on (or off, with on: false) from `at`: the cake's candles lit, say.
      state(name, on = true, { at = clock() } = {}) {
        if (!toggles.some(toggle => toggle.name === name)) throw new Error(`phy_friends/scene: this prop has no state "${name}"`);
        stateCues.push({ name, on, at });
        stateCues.sort((a, b) => a.at - b.at);
        return item;
      },
      // Moves the prop to `to` ({ x, y, rotate }, any of them) from `at` over `duration`, eased, lifted `arc` head units
      // at its middle.
      moveTo(to, { at = clock(), duration = 0.5, ease = 'inOut', arc = 0 } = {}) {
        moves.push({ to, at, duration, ease: A.ease[ease] || ease, arc });
        moves.sort((a, b) => a.at - b.at);
        return item;
      },
      at(t) {
        let pos = { x: state.x, y: state.y, rotate: state.rotate };
        for (const m of moves) {
          if (t < m.at) break;
          pos = along(pos, m, m.duration > 0 ? clamp((t - m.at) / m.duration, 0, 1) : 1);
        }
        return pos;
      },
      // Forgets the moves and state cues that ended before t, where they left it (live scenes only).
      prune(t) {
        while (moves.length && moves[0].at + moves[0].duration < t) Object.assign(state, along(state, moves.shift(), 1));
        while (stateCues.length && stateCues[0].at < t) {
          const cue = stateCues.shift();
          if (cue.on) drawnOn.add(cue.name); else drawnOn.delete(cue.name);
        }
      },
      draw(t) {
        const rubbed = erase ? progress(erase, t) : 0;
        const shown = state.visible && t >= p.at && t < p.until && rubbed < 1;
        node.style.display = shown ? '' : 'none';
        if (!shown) return;
        const pos = item.at(t);
        node.style.transform = `translate(${pos.x - drawing.w / 2}px, ${pos.y - drawing.h}px) rotate(${pos.rotate}deg)`;
        if (reveal || erase) {
          node.style.clipPath = clipOf(reveal && { side: reveal.from, share: progress(reveal, t) }, erase && { side: erase.from, share: rubbed });
        }
        if (colorings.length) drawColorings(t);
        const on = toggles.length ? statesAt(t) : null;
        for (const toggle of toggles) {
          const drawn = toggle.shows === on.has(toggle.name);
          if (drawn === toggle.shown) continue;
          toggle.shown = drawn;
          if (drawn) toggle.n.removeAttribute('display'); else toggle.n.setAttribute('display', 'none');
        }
      },
    };
    return item;
  }

  // ------------------------------------------------------------- Writing

  // Handwriting whose baseline starts at (x, y). It writes itself out, left to right, over `seconds`;
  // pressed writes it in the hand pressed harder, and mark draws it as a mark (lib/fwiends/src/cast.js MARKS), set() included.
  function createWriting(dom, text, w) {
    const className = `pf-writing hand${w.tone === 'ink-2' ? ' ink-2' : ''}${w.pressed ? ' pf-pressed' : ''}`;
    const node = w.mark ? markNode(dom, className, text) : textNode(dom, className, text, { graphite: w.graphite });
    node.style.fontSize = `${w.size}px`;
    let writing = null;  // The pen's copy of the text, laid over it the first time it is shown.
    const item = {
      node,
      get until() { return w.until; },
      set(values) {
        Object.assign(w, values);
        if ('text' in values) {
          fill(node, values.text, !!w.mark);  // This also takes away the pen's copy, which no longer fits.
          writing = null;
          w.pen = null;
          node.style.color = '';
        }
        node.style.fontSize = `${w.size}px`;
        return item;
      },
      draw(t) {
        const shown = t >= w.at && t < w.until;
        node.style.display = shown ? '' : 'none';
        if (!shown) return;
        if (w.pen && !writing) layPen();
        if (writing) {
          writing.at((t - w.at) * (w.seconds > 0 ? writing.duration / w.seconds : 1));
        } else {
          const written = w.seconds > 0 ? clamp((t - w.at) / w.seconds, 0, 1) : 1;
          node.style.clipPath = written < 1 ? `inset(-30% ${100 - written * 100}% -30% -5%)` : '';
        }
        const shift = w.align === 'center' ? '-50%' : w.align === 'right' ? '-100%' : '0';
        // A line box of 1em puts the face's baseline about 0.85em below its top (lib/style/site/notebook.css, --sit).
        node.style.transform = `translate(${w.x}px, ${w.y}px) rotate(${w.rotate}deg) translate(${shift}, -0.85em)`;
      },
    };
    // The copy carries the ink, and the text itself stays as clear paper under it. Should the pen not
    // fit the text as set (another face, say), the text writes itself from left to right instead.
    function layPen() {
      writing = PF.pen.write(node, w.pen, { color: getComputedStyle(node).color });
      if (writing) node.style.color = 'transparent';
      else w.pen = null;
    }
    return item;
  }

  // ----------------------------------------------------------------- API

  const api = { create, cameraAt, reach, RULE, BOX, HOP, MARK, WORDS, OUTLINE_PARTS };
  PF.scene = api;
})(typeof self !== 'undefined' ? self : this);
