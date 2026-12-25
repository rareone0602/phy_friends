/*
 * What the sea sounds like: noise, filtered as it goes. There is no music in it, only water, wind, rain, a match, a bell on a boat and a rule that is plucked.
 * It starts with the reader's first touch, as browsers ask, and is quiet whenever the page is out of sight.
 */
(function (RS) {
  'use strict';

  class Sound {
    constructor() { this.on = true; this.ctx = null; }

    /** Call it from a click or a key. */
    wake() {
      if (this.ctx) { if (this.on && this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Context) return;
      try { this.ctx = new Context(); } catch { return; }
      const { ctx } = this, long = 4 * ctx.sampleRate, noise = this.noise = ctx.createBuffer(1, long, ctx.sampleRate), data = noise.getChannelData(0);
      let last = 0;
      for (let i = 0; i < long; i++) { last = (last + 0.035 * (Math.random() * 2 - 1)) / 1.02; data[i] = 0.55 * last * 6 + 0.35 * (Math.random() * 2 - 1); }
      for (let i = 0; i < 2000; i++) { const k = i / 2000; data[i] = data[i] * k + data[long - 2000 + i] * (1 - k); }
      this.out = ctx.createGain(); this.out.gain.value = 0;
      const soft = ctx.createDynamicsCompressor(); this.out.connect(soft); soft.connect(ctx.destination);
      const voice = (type, frequency, Q) => { const from = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain(); from.buffer = noise; from.loop = true; from.playbackRate.value = 0.9 + Math.random() * 0.2; Object.assign(filter, { type }); filter.frequency.value = frequency; filter.Q.value = Q; gain.gain.value = 0; from.connect(filter); filter.connect(gain); gain.connect(this.out); from.start(0, Math.random() * 3); return { filter, gain: gain.gain }; };
      this.deep = voice('lowpass', 260, 0.4); this.wash = voice('bandpass', 900, 0.6); this.wind = voice('bandpass', 420, 3.2); this.rain = voice('highpass', 3400, 0.3);
      this.set(this.on);
    }

    set(on) {
      this.on = on;
      if (!this.ctx) return;
      if (on) this.ctx.resume();
      this.out.gain.setTargetAtTime(on ? 0.8 : 0, this.ctx.currentTime, 0.25);
    }
    hush(away) { if (!this.ctx) return; if (away) this.ctx.suspend(); else if (this.on) this.ctx.resume(); }

    /** The weather, every frame: { swell, storm, night, rain, moon, front, speed, sheet }. */
    mood({ swell, storm, rain, moon, front, speed, sheet }) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime, slow = 0.5 + 0.5 * Math.sin(t * 0.83) * Math.sin(t * 0.31 + 1), calm = 1 - Math.min(1, front), to = (gain, value) => gain.setTargetAtTime(value, t, 0.25);
      to(this.deep.gain, sheet ? 0 : (0.30 * swell + 0.30 * storm) * (0.5 + 0.5 * slow) * calm);
      to(this.wash.gain, sheet ? 0.004 : (0.05 + 0.07 * swell * slow + 0.012 * speed) * (0.35 + 0.65 * calm));
      this.wash.filter.frequency.setTargetAtTime(600 + 700 * slow + 40 * speed, t, 0.3);
      to(this.wind.gain, (0.05 + 0.30 * storm) * (1 - 0.5 * moon) * (sheet ? 0 : calm)); this.wind.filter.frequency.setTargetAtTime(300 + 260 * (0.5 + 0.5 * Math.sin(t * 0.47)) + 180 * storm, t, 0.5);
      to(this.rain.gain, 0.16 * rain);
    }

    /** A burst of the noise: { type, from, to } its filter, in Hz, `loud` and `long`. */
    puff({ type = 'bandpass', from, to = from, Q = 0.8, loud, long, after = 0 }) {
      if (!this.ctx || !this.on) return;
      const { ctx } = this, t = ctx.currentTime + after, source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      source.buffer = this.noise; filter.type = type; filter.Q.value = Q; filter.frequency.setValueAtTime(from, t); filter.frequency.exponentialRampToValueAtTime(to, t + long);
      gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(loud, t + Math.min(0.03, long / 5)); gain.gain.exponentialRampToValueAtTime(0.0001, t + long);
      source.connect(filter); filter.connect(gain); gain.connect(this.out); source.start(t, Math.random() * 3, long + 0.05);
    }
    tone({ at, loud, long, after = 0, type = 'sine', slide = 1 }) {
      if (!this.ctx || !this.on) return;
      const { ctx } = this, t = ctx.currentTime + after, source = ctx.createOscillator(), gain = ctx.createGain();
      source.type = type; source.frequency.setValueAtTime(at, t); if (slide !== 1) source.frequency.exponentialRampToValueAtTime(at * slide, t + long);
      gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(loud, t + 0.008); gain.gain.exponentialRampToValueAtTime(0.0001, t + long);
      source.connect(gain); gain.connect(this.out); source.start(t); source.stop(t + long + 0.05);
    }

    strike(k = 1) { this.puff({ from: 5200, to: 2300, loud: 0.30 * k, long: 0.16 }); this.puff({ from: 900, to: 380, Q: 0.5, loud: 0.34 * k, long: 0.75, after: 0.08 }); }
    splash(k = 1) { this.puff({ type: 'lowpass', from: 1500, to: 260, loud: 0.7 * k, long: 0.7 }); this.puff({ from: 3000, to: 1300, loud: 0.13 * k, long: 0.4, after: 0.05 }); }
    /** A small bell, as a boat has: each a little different, with partials that are out of tune with one another. */
    bell(i, k = 1) { const at = 1180 + ((i * 197) % 760); [[1, 0.075, 1.7], [2.43, 0.035, 1.0], [4.1, 0.014, 0.5]].forEach(([by, loud, long]) => this.tone({ at: at * by, loud: loud * k, long })); }
    thud(k = 1) { this.tone({ at: 92, loud: 0.5 * k, long: 0.24, slide: 0.5 }); this.puff({ type: 'lowpass', from: 420, to: 120, loud: 0.3 * k, long: 0.16 }); }
    burst() { this.puff({ type: 'lowpass', from: 700, to: 90, loud: 0.9, long: 0.9 }); for (let i = 0; i < 14; i++) this.puff({ from: 4600, loud: 0.05, long: 0.05, after: 0.5 + Math.random() * 1.1 }); }
    /** A rule of the page as a string, the shorter the higher it is on the sheet. */
    pluck(k) {
      if (!this.ctx || !this.on) return;
      const { ctx } = this, STEPS = [0, 2, 4, 7, 9], n = 20 - k, at = 196 * 2 ** ((STEPS[n % 5] + 12 * Math.floor(n / 5)) / 12), kept = (this.strings ||= {}), size = Math.round(ctx.sampleRate / at);
      kept[k] ||= (() => { const long = Math.round(ctx.sampleRate * 1.1), one = ctx.createBuffer(1, long, ctx.sampleRate), d = one.getChannelData(0); for (let i = 0; i < size; i++) d[i] = (Math.random() * 2 - 1) * 0.6; for (let i = size; i < long; i++) d[i] = 0.4965 * (d[i - size] + d[i - size + 1 > i - 1 ? i - 1 : i - size + 1]); return one; })();
      const source = ctx.createBufferSource(), gain = ctx.createGain(), filter = ctx.createBiquadFilter(); source.buffer = kept[k]; filter.type = 'lowpass'; filter.frequency.value = 2600; gain.gain.value = 0.20; source.connect(filter); filter.connect(gain); gain.connect(this.out); source.start();
    }
  }

  RS.Sound = Sound;
})(globalThis.RuledSea = globalThis.RuledSea || {});
