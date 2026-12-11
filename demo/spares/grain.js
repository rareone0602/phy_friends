'use strict';
// Spare 12: phy out of the grain. When the piece first comes into view, phy is drawn four ways, a quarter turn
// apart, and a run of exact reverse diffusion (demo/spares/grain-sampler.js, PhySpares.grain) starts from pure
// grain and settles on one of the four: the data are just those four drawings, so the score needs no learned model.
// Each frame samples the true reverse process at a time on a clock warped so that the choice happens where it can be
// seen. What is shown of a frame is the sample with the share of the clean estimate it is still missing put back
// (PhySpares.grain.display), so that the ghost of all four facings shows through the grain before one of them wins;
// it then goes through one color and opacity mapping per frame (paint). The last frame is the target raster
// exactly, in the canvas's own pixels, and the live rig takes over in the same facing, on the same spot and paper,
// before phy turns round to face the reader, the eyes first and the head after (anim's turn).
// Pressing phy starts another run, which may end facing another way. Still (PhyFriends.live.still), phy is simply
// there, facing the reader.
(() => {
  const figure = document.getElementById('spare-grain');
  if (!figure || !window.PhyFriends) return;
  const PF = window.PhyFriends, A = PF.anim, still = PF.live.still;

  const FACINGS = [0, 90, 180, -90];  // The quarter turns, each written so that turning to face the reader ends on 0.
  const QUARTERS = [0, -1, -2, 1];    // The turn from each back to the reader.
  const FRAME_SECONDS = 1 / 24, FRAMES = 72, HOLD_SECONDS = 0.45, IDLE_FADE = 0.4;
  const ground = PF.groundOf('phy');
  const view = { w: 340, h: 340, x: 170, y: 340 - ground - 16, scale: 1.02, rotate: 0 };  // As the page draws phy, with room for the tail.

  figure.style.setProperty('--rules', 8);
  figure.innerHTML = '<div class="grain-sheet" role="button" tabindex="0" aria-label="phy, drawn in pencil">'
    + '<canvas aria-hidden="true"></canvas><div class="grain-live"></div></div>';
  const sheet = figure.firstElementChild, canvas = sheet.querySelector('canvas'), live = sheet.querySelector('.grain-live');
  let rig = null, player = null, running = false, images = null, visible = false, cutout = '';

  // The page's paper as RGB, through a canvas so that any CSS color is read the same way.
  function paperRGB() {
    const probe = document.createElement('canvas').getContext('2d');
    probe.fillStyle = getComputedStyle(sheet).getPropertyValue('--paper').trim() || '#fff';
    probe.fillRect(0, 0, 1, 1);
    return Array.from(probe.getImageData(0, 0, 1, 1).data.slice(0, 3));
  }
  // A light sheet lays the frames over the paper by multiplying, so the drawings are made on white and the paper's
  // own grain and rules show through as they do under the live drawing. A dark sheet cannot multiply a light drawing
  // onto it, so there the frames are made on the paper's color and laid on as they are.
  const dark = () => matchMedia('(prefers-color-scheme: dark)').matches;

  // Phy drawn at one facing, as the rig would draw it, read back as numbers in [-1, 1], three to a pixel.
  async function drawn(facing, n, ground) {
    const svg = PF.render('phy', { view, pose: { facing }, bg: 'page', uid: `grain${facing}` })
      .replace(/^<svg([^>]*?) width="[^"]*" height="[^"]*"([^>]*)>/, `<svg$1 width="${n}" height="${n}"$2>${cutout}`);
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const c = document.createElement('canvas');
      c.width = c.height = n;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.fillStyle = `rgb(${ground})`;
      g.fillRect(0, 0, n, n);
      g.drawImage(image, 0, 0, n, n);
      const rgba = g.getImageData(0, 0, n, n).data, out = new Float32Array(3 * n * n);
      for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
        out[j] = rgba[i] / 127.5 - 1; out[j + 1] = rgba[i + 1] / 127.5 - 1; out[j + 2] = rgba[i + 2] / 127.5 - 1;
      }
      return out;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // The canvas holds as many pixels as the sheet shows device pixels, up to a bound that keeps a run light on a phone.
  function pixels() {
    const css = sheet.getBoundingClientRect().width || 256;
    return Math.max(128, Math.min(448, Math.round(css * Math.min(2, devicePixelRatio || 1))));
  }

  // A frame's display is the clean estimate plus what the sample still holds of noise (PhySpares.grain.display). The
  // noise is drawn gray, so that the grain reads as graphite rather than as a television's snow. The estimate keeps a
  // share of its color and the rest goes to gray, and the sheet takes the frame more firmly in the same proportion:
  // the larger of the signal's share (alpha squared, from the frame's log-SNR) and how sure the run is of its facing
  // (the largest of the four weights, from a quarter to one), so that the drawing firms and takes its color as one
  // facing wins, not all at once at the end. The last frame has all its color and all its weight, and so is the
  // drawing exactly.
  function paint(frame, picture, shown) {
    const x = window.PhySpares.grain.display(frame, shown), e = frame.estimate;
    const sure = (Math.max(...frame.weights) - 0.25) / 0.75;
    const share = frame.done ? 1 : Math.max(1 / (1 + Math.exp(-frame.logSnr)), sure);
    for (let i = 0, j = 0; j < x.length; i += 4, j += 3) {
      const clean = (e[j] + e[j + 1] + e[j + 2]) / 3, noise = (x[j] + x[j + 1] + x[j + 2]) / 3 - clean;
      picture.data[i] = (clean + share * (e[j] - clean) + noise + 1) * 127.5;
      picture.data[i + 1] = (clean + share * (e[j + 1] - clean) + noise + 1) * 127.5;
      picture.data[i + 2] = (clean + share * (e[j + 2] - clean) + noise + 1) * 127.5;
      picture.data[i + 3] = 255;
    }
    return 0.35 + 0.65 * share;
  }

  function unmount() {
    if (player) { player.destroy(); player = null; }
    if (rig) { rig.destroy(); rig = null; }
    live.textContent = '';
  }
  function mountAt(facing) {
    unmount();
    live.style.visibility = '';
    rig = PF.mount(live, 'phy', { view, pose: { facing }, bg: 'page', bitmap: false, uid: 'grain-live' });
    return rig;
  }

  // The paper phy is cut from (bg: 'page'): the page's own rules decide whether it shows, which a drawing made into an
  // image cannot read, so the rule the live drawing is given here is written into each image as it is drawn.
  function cutoutRule() {
    const probe = live.querySelector('.pf-cutout');
    if (!probe) return '';
    const c = getComputedStyle(probe);
    return `<style>.pf-cutout{display:${c.display};stroke:${c.stroke};stroke-width:${c.strokeWidth};stroke-linejoin:${c.strokeLinejoin}}</style>`;
  }

  // From the facing a run ended on, phy turns round to the reader, the eyes leading, then breathes and blinks. The
  // idle takes over when the turn's own clock ends (onEnd), so a turn paused off-screen finishes when it is seen.
  function lookBack(k) {
    const idle = () => { player = A.play(rig, A.clips.idle, { loop: true }); if (!visible) player.pause(); };
    if (QUARTERS[k] === 0) return idle();
    const turn = A.make.turn({ quarters: QUARTERS[k], from: FACINGS[k] }), start = FACINGS[k];
    const shifted = A.clip(t => { const q = turn(t); return { ...q, facing: start + q.facing }; }, turn.duration);
    const turning = A.play(rig, shifted, { loop: false, onEnd: () => {
      if (player !== turning) return;
      turning.setClip(A.clips.idle, { fade: IDLE_FADE });
      turning.loop = true;
      if (visible && !still.matches) turning.play();
    } });
    player = turning;
    if (!visible) player.pause();
  }

  async function run() {
    if (running) return;
    running = true;
    sheet.setAttribute('aria-busy', 'true');
    try {
      if (still.matches || !window.PhySpares || !window.PhySpares.grain) { mountAt(0); canvas.hidden = true; return; }
      const n = pixels(), onDark = dark(), ground = onDark ? paperRGB() : [255, 255, 255];
      if (!rig) { mountAt(0); live.style.visibility = 'hidden'; }  // Drawn unseen, to read the page's rules for it.
      const rule = cutoutRule();
      if (!images || images.n !== n || images.dark !== onDark || rule !== cutout) {
        cutout = rule;
        const four = [];
        for (const f of FACINGS) four.push(await drawn(f, n, ground));
        images = { four, n, dark: onDark };
      }
      const seed = crypto.getRandomValues(new Uint32Array(1))[0];
      const sampler = window.PhySpares.grain.create({ images: images.four, width: n, height: n, channels: 3, frames: FRAMES, seed });
      canvas.width = canvas.height = n;
      canvas.classList.toggle('grain-on-dark', onDark);
      const g = canvas.getContext('2d'), picture = g.createImageData(n, n);
      const shown = new Float32Array(n * n * 3);  // Each frame's display, written by the sampler.
      canvas.hidden = false;
      canvas.classList.remove('leaving');
      unmount();
      let frame;
      do {
        // A run waits while the piece is off-screen, and a reader who asks for stillness meanwhile gets phy at once.
        while (!visible && !still.matches) await new Promise(resolve => setTimeout(resolve, 250));
        if (still.matches) { mountAt(0); canvas.hidden = true; return; }
        frame = sampler.next();
        canvas.style.opacity = paint(frame, picture, shown);
        g.putImageData(picture, 0, 0);
        await new Promise(resolve => setTimeout(resolve, FRAME_SECONDS * 1000));
      } while (!frame.done);
      const k = sampler.choice();
      // The handover: the rig in the same facing under the last frame, which then leaves.
      mountAt(FACINGS[k]);
      canvas.classList.add('leaving');
      canvas.style.opacity = 0;
      await new Promise(resolve => setTimeout(resolve, HOLD_SECONDS * 1000));
      canvas.hidden = true;
      // A reader who asked for stillness during the handover gets phy facing them at once, as a still page opens.
      if (still.matches) { mountAt(0); return; }
      lookBack(k);
    } finally {
      running = false;
      sheet.removeAttribute('aria-busy');
    }
  }

  const begin = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    begin.disconnect();
    run();
  }, { rootMargin: '0px 0px -20% 0px' });
  begin.observe(sheet);

  // A run off-screen is not watched: the run waits and the player rests while the piece is away.
  new IntersectionObserver(entries => {
    visible = entries.some(e => e.isIntersecting);
    if (!player) return;
    if (visible && !still.matches) player.play(); else player.pause();
  }).observe(sheet);

  sheet.addEventListener('click', () => run());
  sheet.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    run();
  });
})();
