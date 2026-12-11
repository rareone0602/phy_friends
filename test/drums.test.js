// Tests of the drums' strike in demo/spares/drums.js (PhySpares.drums), read from demo/spares/drums-data.js: where a
// drum is struck sets how loud each of its ten partials is.
(function () {
  'use strict';

  const { modesAt, partials, key, mount } = PhySpares.drums;
  const drums = SpareDrums.drums;
  const peak = (index, k) => drums[index].modes[k][0];
  const STROKE = 0.9 / 46;  // Half the nodal line's 1.8-pixel stroke at the largest scale, in drum units.
  // |phi_k| for k = 1 to 10, evaluated by tools/drums.py directly from each mode's particular solution, not read from
  // the grid that the page reads: near the second mode's crest, and at the drum's key.
  const KNOWN = [
    { crest: [[-0.5, 0.05], [0.31101, 0.66527, 0.05594, 0.47583, 0.26404, 0.01140, 0.03778, 0.28413, 0.41861, 0.09379]],
      key: [[0.5625, 0.125], [0.51619, 0.27526, 0.50330, 0.31340, 0.25070, 0.19935, 0.37287, 0.29231, 0.27182, 0.20794]] },
    { crest: [[-1.95, 1.55], [0.09325, 0.78470, 0.27896, 0.04470, 0.02731, 0.28746, 0.24849, 0.05215, 0.41712, 0.05283]],
      key: [[-0.8125, 0.3125], [0.41299, 0.16452, 0.66804, 0.16236, 0.15828, 0.38655, 0.22122, 0.29545, 0.27642, 0.32100]] },
  ];

  // A stand-in for the AudioContext that keeps what a strike schedules: each oscillator's frequency, and the level to
  // which the gain it plays through ramps. take() returns them as [frequency, level] pairs and forgets them.
  function recorder() {
    const scheduled = [];
    const param = value => ({
      value, level: null,
      setValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {},
      linearRampToValueAtTime(level) { this.level = level; },
    });
    const node = fields => ({ connect: next => next, disconnect() {}, ...fields });
    class Context {
      constructor() { Object.assign(this, { currentTime: 0, state: 'running', destination: node({}) }); }
      resume() {}
      close() { return Promise.resolve(); }
      createGain() { return node({ gain: param(1) }); }
      createOscillator() {
        const oscillator = node({ type: '', frequency: param(0), start() {}, stop() {} });
        oscillator.connect = level => { scheduled.push({ oscillator, level }); return level; };
        return oscillator;
      }
    }
    const take = () => scheduled.splice(0).map(({ oscillator, level }) => [oscillator.frequency.value, level.gain.level]);
    return { Context, take };
  }

  // The drum boxes of a mounted figure, once it has been drawn.
  async function drawn(figure) {
    for (let waited = 0; waited < 5000; waited += 20) {
      const boxes = [...figure.querySelectorAll('.drum')];
      if (boxes.length === 2 && boxes.every(box => box.querySelector('.nodal') && box.getBoundingClientRect().width > 0)) return boxes;
      await new Promise(resolve => setTimeout(resolve, 20));
    }
    throw new Error('the mounted drums were never drawn');
  }

  // A press of the mouse at a point of a drum box, in drum units, as the reader's own pointer makes it.
  function press(box, [x, y]) {
    const rect = box.getBoundingClientRect();
    box.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true, button: 0, pointerType: 'mouse',
      clientX: rect.left + ((x + 3) / 6) * rect.width, clientY: rect.top + ((3 - y) / 6) * rect.height,
    }));
  }

  function inside([x, y], polygon) {
    let result = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const [xi, yi] = polygon[i], [xj, yj] = polygon[j];
      if ((yi > y) !== (yj > y) && x < xi + ((y - yi) * (xj - xi)) / (yj - yi)) result = !result;
    }
    return result;
  }

  // The center of the second mode's highest contour on its positive side: near the crest, where the mode is largest.
  function crest(drum) {
    const loop = drum.plus[drum.plus.length - 1][1][0];
    return [0, 1].map(d => loop.reduce((sum, point) => sum + point[d], 0) / loop.length);
  }

  test('a strike on the drawn nodal line leaves the second partial out', () => {
    drums.forEach((drum, index) => {
      // The spline passes through its points; the two at the rim, where every mode is zero, prove nothing.
      for (const point of drum.nodal.slice(1, -1)) {
        const values = modesAt(index, point);
        assert(Math.abs(values[1]) < 0.01 * peak(index, 1), `${drum.name}: phi_2 at ${point} is ${values[1]}`);
        const struck = partials(modesAt(index, [point[0] + STROKE / 2, point[1]], STROKE));
        assertEqual(struck[1], 0, `${drum.name}: the second partial on the stroke at ${point}`);
        assert(struck[0] > 0, `${drum.name}: the fundamental still sounds at ${point}`);
      }
    });
  });

  test('a strike at the second mode\'s crest sounds the second partial clearly', () => {
    drums.forEach((drum, index) => {
      const top = crest(drum);
      const values = modesAt(index, top, STROKE);
      assert(values[1] / peak(index, 1) > 0.9, `${drum.name}: phi_2 at the crest is ${values[1]} of ${peak(index, 1)}`);
      const loud = partials(values)[1];
      for (const point of drum.nodal.slice(1, -1)) {
        const quiet = partials(modesAt(index, point))[1];
        assert(loud > 50 * quiet, `${drum.name}: the second partial at the crest, ${loud}, against ${quiet} on the line`);
      }
    });
  });

  test('the two drums sound the same pitches with different partials at the same point', () => {
    const shared = [[0, 0], [0.5, 0.5], [-0.5, 0.5], [1.5, -0.5], [-1.5, 0.75]];
    for (const point of shared) {
      assert(drums.every(drum => inside(point, drum.corners)), `${point} lies inside both drums`);
      const [a, b] = [0, 1].map(index => partials(modesAt(index, point)));
      const apart = Math.hypot(...a.map((value, k) => value - b[k]));
      const size = Math.max(Math.hypot(...a), Math.hypot(...b));
      assert(apart > 0.2 * size, `at ${point} the drums' partials differ by only ${apart} of ${size}`);
    }
  });

  test('a pointer and a key strike a mounted figure at the pitches and levels of the modes where they land', async () => {
    const { Context, take } = recorder();
    const saved = window.AudioContext;
    window.AudioContext = Context;
    const figure = document.createElement('figure');
    figure.style.cssText = 'position: fixed; left: 0; top: 0; width: 960px; margin: 0; opacity: 0';
    document.body.append(figure);
    const piece = mount(figure);
    try {
      const boxes = await drawn(figure);
      const lambda = SpareDrums.lambda;
      const pitch = lambda.map(value => 440 * Math.sqrt(value / lambda[1]));  // f_1 sqrt(lambda_k / lambda_1).
      const weight = lambda.map(value => lambda[0] / value);
      const strikes = [];
      boxes.forEach((box, index) => {
        assertEqual(key(index), KNOWN[index].key[0], `the key of drum ${index}`);
        press(box, KNOWN[index].crest[0]);
        strikes.push({ how: 'a pointer at the crest', index, known: KNOWN[index].crest[1], scheduled: take() });
        box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        strikes.push({ how: 'Enter', index, known: KNOWN[index].key[1], scheduled: take() });
      });

      for (const { how, index, scheduled } of strikes) {
        assertEqual(scheduled.length, 10, `${how} on drum ${index}: the partials scheduled`);
        scheduled.forEach(([frequency], k) => assert(Math.abs(frequency / pitch[k] - 1) < 1e-12,
          `${how} on drum ${index}: partial ${k + 1} at ${frequency} Hz, not ${pitch[k]}`));
      }
      // One gain for every strike, fitted to all forty levels; each level must then give back its mode's value at the
      // point to within 0.01, as the grid holds it to within 0.0061 of each peak.
      let product = 0, square = 0;
      for (const { known, scheduled } of strikes) {
        scheduled.forEach(([, level], k) => { product += level * weight[k] * known[k]; square += (weight[k] * known[k]) ** 2; });
      }
      const gain = product / square;
      for (const { how, index, known, scheduled } of strikes) {
        scheduled.forEach(([, level], k) => {
          const read = level / (gain * weight[k]);
          assert(Math.abs(read - known[k]) < 0.01, `${how} on drum ${index}: partial ${k + 1} sounds |phi| = ${read}, not ${known[k]}`);
        });
      }
      boxes.forEach((box, index) => {
        const [pointer, keyed] = strikes.filter(strike => strike.index === index).map(strike => strike.scheduled.map(([, level]) => level));
        const apart = Math.hypot(...pointer.map((level, k) => level - keyed[k]));
        assert(apart > 0.2 * Math.hypot(...keyed), `drum ${index}: the pointer's strike at the crest sounds as the key's`);
      });

      // A pointer on the drawn nodal line: the second partial is left out, and the membrane keeps still.
      boxes.forEach((box, index) => {
        const line = drums[index].nodal;
        press(box, line[Math.floor(line.length / 2)]);
        const scheduled = take();
        assertEqual(scheduled.length, 9, `drum ${index}: the partials scheduled on the nodal line`);
        assert(scheduled.every(([frequency]) => Math.abs(frequency / pitch[1] - 1) > 1e-6), `drum ${index}: the second partial on the line`);
        const moving = [...box.querySelectorAll('.lobe')].reduce((sum, lobe) => sum + lobe.getAnimations().length, 0);
        assertEqual(moving, 0, `drum ${index}: the membrane's motion after a strike on the line`);
      });
    } finally {
      piece.destroy();
      figure.remove();
      window.AudioContext = saved;
    }
  });

  test('a key strikes off every nodal line, and no strike is louder than a quiet tap', () => {
    drums.forEach((drum, index) => {
      const values = modesAt(index, key(index));
      values.forEach((value, k) => assert(Math.abs(value) >= 0.15 * peak(index, k), `${drum.name}: mode ${k + 1} at the key`));
      let state = 7 + index;
      for (let n = 0; n < 2000; n++) {
        state = (state * 16807) % 2147483647;
        const x = ((state % 60000) / 10000) - 3;
        state = (state * 16807) % 2147483647;
        const y = ((state % 60000) / 10000) - 3;
        const total = partials(modesAt(index, [x, y])).reduce((sum, value) => sum + value, 0);
        assert(total <= 0.1 + 1e-12, `${drum.name}: the partials at (${x}, ${y}) sum to ${total}`);
      }
    });
  });
})();
