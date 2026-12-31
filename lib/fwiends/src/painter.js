/*
 * Painters: whoever moves fast is drawn as pictures, away from the page.
 *
 *   const painter = new PhyFriends.Painter();
 *   const picture = await painter.paint('terry', PhyFriends.motion.bound(0.3), { view, scale: 1.8 });
 *   pen.drawImage(picture, 0, 0); picture.close();
 *
 * To work out one pose and to draw it is most of a frame's time on a phone, and a run has a new one in every frame. So it is done on other threads, by
 * workers that have this same library (sprite.js), and all the page does is to show what comes back. What is sure to be asked for they can work out ahead (`rehearse`). The workers run the file that the page
 * itself runs, bundle.js, which holds the library first and leaves out the rest where there is no page. Where there can be none (a page opened from disk, or an
 * older browser) the page draws the pictures itself, for some of each frame.
 */
(function (PF) {
  'use strict';
  const MOST = 4; // Workers.
  const FINE = 7; // Milliseconds from one picture to the next, above which they are drawn with half as many dots across.
  const BUDGET = 7; // Milliseconds of a frame for drawing, where the page does it itself.
  const partOf = (id, pose, holds) => id + PF.paint.keyOf([pose, holds]);
  const sized = ({ view, scale }) => [view[2], view[3]].map((v) => Math.round(v * scale));

  if (!globalThis.document) { // This is a worker.
    const grains = {}, known = new Map(); let canvas = null;
    globalThis.onmessage = ({ data: { n, key, grain, forget, part, id, pose, as } }) => {
      if (grain) { grains[key] = grain; return; }
      if (forget) { known.clear(); return; }
      if (!as.scale) { known.set(part, PF.shaped(id, pose, as.holds)); postMessage({ n }); return; }
      const from = performance.now(), [width, height] = sized(as);
      if (canvas?.width !== width || canvas.height !== height) canvas = new OffscreenCanvas(width, height);
      PF.sketch(canvas.getContext('2d'), known.get(part) || PF.shaped(id, pose, as.holds), { ...as, grain: grains[key] });
      const picture = canvas.transferToImageBitmap();
      postMessage({ n, picture, took: performance.now() - from }, [picture]);
    };
    return;
  }

  const here = document.currentScript?.src, SOURCE = /bundle\.js/.test(here) ? here : null;

  class Painter {
    /** With `source`, the address of the file for its workers, or without any. */
    constructor(source = SOURCE) {
      Object.assign(this, { hands: [], jobs: [], drills: [], given: new Map(), grains: {}, parts: new Map(), n: 0, took: 0, dots: Math.min(2, devicePixelRatio || 1), spare: [], ready: false, left: false }); // `took` is how many milliseconds a picture takes of late, `dots` how many of its pixels go to one of the page, across, and `ready` whether everybody has painted one.
      const count = source && globalThis.OffscreenCanvas ? Math.max(1, Math.min(MOST, (navigator.hardwareConcurrency || 2) - 1)) : 0;
      try { for (let i = 0; i < count; i++) this.hire(new Worker(source)); } catch { /* The page does it itself. */ }
    }

    hire(worker) {
      const hand = { worker, has: new Set(), at: 0 }; // The grains it has been sent, and how many jobs it is at.
      this.hands.push(hand);
      worker.onmessage = ({ data: { n, picture, took } }) => {
        const { job } = this.given.get(n); this.given.delete(n); hand.at--;
        if (picture) { this.timed(took); job.done(picture); }
        this.next();
      };
      worker.onerror = (event) => { // Whoever cannot do it leaves its jobs to the others.
        event.preventDefault(); if (!this.hands.includes(hand)) return;
        worker.terminate(); this.hands.splice(this.hands.indexOf(hand), 1);
        for (const [n, { job, hand: by }] of this.given) if (by === hand) { this.given.delete(n); if (job.done) this.jobs.unshift(job); }
        for (const [part, by] of this.parts) if (by === hand) this.parts.delete(part);
        this.next();
      };
    }

    timed(took) { this.took = this.took ? this.took * 0.8 + took * 0.2 : took; }
    /** How many milliseconds go by from one picture to the next, with everybody at work. */
    get pace() { return this.took / Math.max(1, this.hands.length); }

    /**
     * A picture of somebody in a pose, in a canvas's sense of the word, `view` of it at `scale` pixels to a unit, which whoever has asked for it closes. `dark` cuts it
     * out of paper, and `holds` is a thing it carries, as an actor of a scene has it. Pictures come in the order in which they are asked for, or nearly.
     */
    async paint(id, pose, { view, scale, dark = false, holds = null }) {
      const as = { view, scale, dark, holds }, [w, h] = sized(as), key = `${scale.toFixed(4)} ${w} ${h}`, grain = await (this.grains[key] ||= PF.paint.grain(scale, [-w / 2, -h / 2, w, h]).then((canvas) => createImageBitmap(canvas)));
      return new Promise((done) => { if (!this.left) this.jobs.push({ id, pose, as, key, grain, done }); this.next(); });
    }

    /** Has the workers learn the shapes of somebody in these poses, [pose, holds], ahead, whenever there is nothing to paint: to paint them is then a fifth of the work. */
    rehearse(id, poses) {
      for (const [pose, holds] of poses) { const part = partOf(id, pose, holds); if (this.hands.length && !this.parts.has(part)) { this.parts.set(part, null); this.drills.push({ id, pose, as: { holds }, part }); } }
      this.next();
    }
    /** What has been rehearsed is not wanted any more. */
    forget() { this.drills = []; this.parts.clear(); for (const { worker } of this.hands) worker.postMessage({ forget: true }); }

    next() {
      const least = () => this.hands.reduce((a, b) => (b.at < a.at ? b : a));
      while (this.jobs.length && this.hands.length) {
        const job = this.jobs[0], { id, pose, as, key, grain } = job, part = this.parts.size ? partOf(id, pose, as.holds) : null, hand = this.parts.get(part) || least(), n = this.n + 1;
        if (hand.at > 1) return; // One in hand, and one that waits for it.
        this.jobs.shift(); this.n = n; hand.at++; this.given.set(n, { job, hand });
        if (!hand.has.has(key)) { hand.has.add(key); hand.worker.postMessage({ key, grain }); }
        hand.worker.postMessage({ n, key, part, id, pose, as });
      }
      while (this.drills.length && this.hands.length) {
        const hand = least(); if (hand.at) return;
        const job = this.drills.shift(), n = ++this.n;
        hand.at++; this.given.set(n, { job, hand }); this.parts.set(job.part, hand);
        hand.worker.postMessage({ n, ...job });
      }
      if (this.jobs.length) this.due ||= requestAnimationFrame(() => { this.due = 0; this.draw(); });
    }

    /** Some of the pictures, drawn on the page's own time. */
    draw() {
      const until = performance.now() + BUDGET;
      while (this.jobs.length && performance.now() < until) {
        const { id, pose, as, grain, done } = this.jobs.shift(), from = performance.now(), canvas = this.spare.pop() || Object.assign(document.createElement('canvas'), { close: () => this.spare.push(canvas) }), [width, height] = sized(as);
        if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
        PF.sketch(canvas.getContext('2d'), PF.shaped(id, pose, as.holds), { ...as, grain });
        this.timed(performance.now() - from); done(canvas);
      }
      this.next();
    }

    /** Has everybody draw somebody, `as()` says how, since the first drawings take longest, and finds out how fine a picture may be here. */
    async warm(id, as) {
      const round = () => Promise.all(Array.from({ length: Math.max(1, this.hands.length) }, async (_, i) => (await this.paint(id, PF.motion.bound(i / 8), as())).close()));
      await round(); this.took = 0; await round();
      if (this.pace > FINE && this.dots > 1) { this.dots = 1; await round(); }
      this.ready = true;
    }

    leave() {
      this.left = true; for (const { worker } of this.hands) worker.terminate();
      for (const grain of Object.values(this.grains)) grain.then((picture) => picture.close(), () => {}); for (const canvas of this.spare) canvas.width = 0;
      this.hands = []; this.jobs = []; this.drills = []; this.given.clear(); this.parts.clear(); this.spare = [];
    }
  }

  PF.Painter = Painter;
})(globalThis.PhyFriends);
