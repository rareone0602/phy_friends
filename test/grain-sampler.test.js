// Tests of demo/spares/grain-sampler.js and its variance-preserving reverse process.
(function () {
  'use strict';

  const inNode = typeof module === 'object' && typeof require === 'function';
  const { create, decisiveBand, display } = inNode
    ? require(process.argv[2] || '../demo/spares/grain-sampler.js')
    : window.PhySpares.grain;
  const test = inNode ? require('node:test').test : window.test;
  const { ok: assert, deepStrictEqual: assertEqual } = inNode
    ? require('node:assert/strict')
    : { ok: window.assert, deepStrictEqual: window.assertEqual };
  const patterns = [[1, 1, 1, 1], [1, -1, 1, -1], [1, 1, -1, -1], [1, -1, -1, 1]];
  const symmetric = patterns.map(pattern => Float32Array.from(pattern));
  const toy = { images: symmetric, width: 2, height: 2, channels: 1, frames: 15 };

  test('the same grain seed gives identical frames and reuses its buffers', () => {
    const a = create({ ...toy, seed: 0 });
    const b = create({ ...toy, seed: 0 });
    let buffers;
    assertEqual(a.frames, toy.frames);
    for (let index = 0; index < a.frames; index++) {
      const first = a.next();
      const second = b.next();
      assertEqual(first.index, index);
      assertEqual(first.done, index === a.frames - 1);
      assertEqual(first.logSnr, second.logSnr);
      for (const field of ['x', 'estimate', 'weights']) {
        assertEqual(Array.from(first[field]), Array.from(second[field]), `${field} at frame ${index}`);
        if (buffers) assert(first[field] === buffers[field], `${field} keeps its buffer`);
      }
      buffers = first;
    }
    assertEqual(a.choice(), b.choice());
  });

  test('the final grain frame is exactly one image with one-hot weights', () => {
    const run = create({ ...toy, seed: 1 });
    let frame;
    for (let index = 0; index < run.frames; index++) frame = run.next();
    const chosen = run.choice();
    assert(frame.done);
    assertEqual(frame.logSnr, Infinity);
    assert(frame.x instanceof Float32Array && frame.estimate instanceof Float32Array);
    assert(frame.weights instanceof Float64Array);
    assertEqual(Array.from(frame.x), Array.from(symmetric[chosen]));
    assertEqual(Array.from(frame.estimate), Array.from(symmetric[chosen]));
    assertEqual(Array.from(frame.weights), symmetric.map((_, k) => Number(k === chosen)));
  });

  test('the final grain display copies the target float bits', () => {
    const images = [Float32Array.of(-0, -1, 0, 1), Float32Array.of(-0, 1, 0, -1)];
    const run = create({ ...toy, images, seed: 1 });
    let frame;
    for (let i = 0; i < run.frames; i++) frame = run.next();
    const out = new Float32Array(4);
    assert(display(frame, out) === out);
    const bits = array => Array.from(new Uint32Array(array.buffer));
    assertEqual(bits(out), bits(images[run.choice()]));
  });

  function correlation(a, b) {
    let sumA = 0, sumB = 0, sumAA = 0, sumBB = 0, sumAB = 0;
    for (let i = 0; i < a.length; i++) {
      sumA += a[i];
      sumB += b[i];
      sumAA += a[i] * a[i];
      sumBB += b[i] * b[i];
      sumAB += a[i] * b[i];
    }
    const n = a.length;
    return (n * sumAB - sumA * sumB) /
      Math.sqrt((n * sumAA - sumA * sumA) * (n * sumBB - sumB * sumB));
  }

  test('the four-facing mean shows through the early grain and the display stays finite', () => {
    const width = 64, height = 64, frames = 32;
    const images = patterns.map(pattern => Float32Array.from(
      { length: width * height }, (_, p) => pattern[p % pattern.length]));
    const mean = images[0].map((_, p) => images.reduce((sum, image) => sum + image[p], 0) / images.length);
    const out = new Float32Array(mean.length);
    const run = create({ images, width, height, channels: 1, frames, seed: 7 });
    for (let i = 0; i < frames; i++) {
      const frame = run.next();
      display(frame, out);
      assert(out.every(Number.isFinite), `finite pixels at frame ${i}`);
      if (i < frames / 4) {
        // This centered mean has variance 3/16, so unit noise gives correlation near 0.40.
        const shown = correlation(out, mean);
        assert(shown > 0.30 && shown > correlation(frame.x, mean) + 0.25, `ghost correlation ${shown} at frame ${i}`);
        const alpha = Math.sqrt(1 / (1 + Math.exp(-frame.logSnr)));
        assert(out.every((value, p) => value === Math.fround(frame.x[p] + (1 - alpha) * frame.estimate[p])),
          `display retains the grain at frame ${i}`);
      }
    }
  });

  test('grain frames report the exact posterior weights and denoising mean', () => {
    const images = [[-0.9, 0.1], [-0.2, 0.7], [0.8, -0.4], [0.5, 0.8]].map(pair => Float32Array.from(pair));
    const run = create({ images, width: 2, height: 1, channels: 1, frames: 28, seed: 7 });
    let previous = -Infinity;
    for (let i = 0; i < run.frames - 1; i++) {
      const { x, estimate, weights, logSnr } = run.next();
      if (i === 0) assertEqual(logSnr, -Infinity);
      else assert(logSnr > previous, `log-SNR increases at frame ${i}`);
      previous = logSnr;
      const snr = Math.exp(logSnr);
      const alpha = Math.sqrt(snr / (1 + snr));
      const scores = images.map(([a, b]) => -((x[0] - alpha * a) ** 2 + (x[1] - alpha * b) ** 2) * (1 + snr) / 2);
      const largest = Math.max(...scores);
      const likelihoods = scores.map(score => Math.exp(score - largest));
      const total = likelihoods.reduce((sum, value) => sum + value, 0);
      const expected = likelihoods.map(value => value / total);
      for (let k = 0; k < weights.length; k++) {
        assert(Math.abs(weights[k] - expected[k]) < 1e-12, `weight ${k} at frame ${i}`);
      }
      for (let p = 0; p < estimate.length; p++) {
        const mean = expected.reduce((sum, weight, k) => sum + weight * images[k][p], 0);
        assertEqual(estimate[p], Math.fround(mean), `mean at pixel ${p}, frame ${i}`);
      }
    }
  });

  test('a reverse step from pure grain samples the conditional mixture', () => {
    const images = [Float32Array.of(-1), Float32Array.of(1)];
    const run = create({ images, width: 1, height: 1, channels: 1, frames: 3, seed: 2 });
    assertEqual(run.next().estimate[0], 0);
    // This grid jumps from pure noise to a high-SNR marginal with two separated peaks.
    const { x } = run.next();
    assert(Math.abs(Math.abs(x[0]) - 1) < 0.02, `sample ${x[0]} is near one of the two peaks`);
  });

  test('different grain seeds choose each symmetric image about equally often', () => {
    const trials = 1024;
    const expected = trials / symmetric.length;
    const counts = symmetric.map(() => 0);
    for (let seed = 0; seed < trials; seed++) {
      const run = create({ ...toy, seed });
      for (let i = 0; i < run.frames; i++) run.next();
      counts[run.choice()]++;
    }
    const statistic = counts.reduce((sum, count) => sum + (count - expected) ** 2 / expected, 0);
    assert(statistic < 16, `chi-square ${statistic} for counts ${counts.join(', ')}`);
  });

  test('the warped grain clock commits in the middle at full image size', () => {
    const width = 192, height = 192, channels = 3, frames = 72;
    const images = patterns.map(pattern => Float32Array.from(
      { length: width * height * channels }, (_, p) => pattern[p % pattern.length] / 4));
    const band = decisiveBand(images);
    const weaker = decisiveBand(images.map(image => image.map(value => value / 2)));
    for (let i = 0; i < band.length; i++) {
      assert(Math.abs(weaker[i] - band[i] - Math.log(4)) < 1e-12, 'halving the contrast shifts log-SNR by log(4)');
    }

    for (const seed of [0, 1, 2, 3]) {
      const run = create({ images, width, height, channels, frames, seed });
      let half = -1, nineTenths = -1;
      for (let i = 0; i < frames; i++) {
        const { weights } = run.next();
        const highest = Math.max(...weights);
        if (half < 0 && highest >= 0.5) half = i;
        if (nineTenths < 0 && highest >= 0.9) nineTenths = i;
      }
      assert(half >= frames / 4 && half < 3 * frames / 4, `seed ${seed} crosses 0.5 at frame ${half}`);
      assert(nineTenths > half && nineTenths < 3 * frames / 4, `seed ${seed} crosses 0.9 at frame ${nineTenths}`);
    }
  });
})();
