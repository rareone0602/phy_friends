/*
 * Reverse diffusion for a uniform mixture of images. This classic script
 * exports PhySpares.grain in a browser and the same API through require().
 * Each run reuses its x, estimate, and weights buffers. Read them before the
 * next call or copy them for later use. Treat the buffers and inputs as read-only.
 * The Gaussian sample x is unbounded. The denoising estimate is in [-1, 1].
 */
(function () {
  'use strict';

  // Mulberry32 drives the polar form of Box-Muller, which draws two normals at a time.
  function randomSource(seed) {
    let state = seed;
    let spare;

    function uniform() {
      state = (state + 0x6d2b79f5) | 0;
      let bits = Math.imul(state ^ (state >>> 15), state | 1);
      bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
      return ((bits ^ (bits >>> 14)) >>> 0) / 4294967296;
    }

    function fillSample(x, image, sampleScale, imageScale, noiseScale) {
      const size = x.length;
      let p = 0;
      if (spare !== undefined) {
        x[0] = sampleScale * x[0] + imageScale * image[0] + noiseScale * spare;
        spare = undefined;
        p++;
      }
      while (p < size) {
        let a, b, radiusSquared;
        do {
          a = 2 * uniform() - 1;
          b = 2 * uniform() - 1;
          radiusSquared = a * a + b * b;
        } while (radiusSquared === 0 || radiusSquared >= 1);
        const scale = Math.sqrt(-2 * Math.log(radiusSquared) / radiusSquared);
        x[p] = sampleScale * x[p] + imageScale * image[p] + noiseScale * (a * scale);
        p++;
        if (p === size) {
          spare = b * scale;
          break;
        }
        x[p] = sampleScale * x[p] + imageScale * image[p] + noiseScale * (b * scale);
        p++;
      }
    }

    return { uniform, fillSample };
  }

  function decisiveBand(images) {
    let nearest = Infinity;
    let farthest = 0;
    for (let i = 0; i < images.length; i++) {
      const a = images[i];
      for (let j = 0; j < i; j++) {
        const b = images[j];
        let distance = 0;
        for (let p = 0; p < a.length; p++) {
          const difference = a[p] - b[p];
          distance += difference * difference;
        }
        if (distance > 0) nearest = Math.min(nearest, distance);
        farthest = Math.max(farthest, distance);
      }
    }

    // Expected pairwise log odds are SNR times the squared distance divided by two.
    // Start at 1/16 for the farthest pair and end at 16 for the nearest distinct pair.
    return farthest > 0 ? [Math.log(0.125 / farthest), Math.log(32 / nearest)] : [-4, 4];
  }

  function warpedLogSnr(progress, lo, hi, end) {
    // The first quarter approaches the band from pure noise. The middle half
    // spans the band, and the last quarter reduces the remaining noise.
    if (progress < 0.25) return lo - 6 * (1 - 4 * progress);
    if (progress < 0.75) return lo + (hi - lo) * (2 * progress - 0.5);
    return hi + (end - hi) * (4 * progress - 3);
  }

  function denoise(images, x, alpha, variance, estimate, weights) {
    let nearest = 0;
    let minDistance = Infinity;
    for (let k = 0; k < images.length; k++) {
      const image = images[k];
      let distance = 0;
      for (let p = 0; p < x.length; p++) {
        const residual = x[p] - alpha * image[p];
        distance += residual * residual;
      }
      if (distance < minDistance) {
        nearest = k;
        minDistance = distance;
      }
      weights[k] = distance;
    }

    // Subtract the largest log likelihood before exponentiating.
    let total = 0;
    let nonzero = 0;
    for (let k = 0; k < weights.length; k++) {
      weights[k] = Math.exp((minDistance - weights[k]) / (2 * variance));
      total += weights[k];
      if (weights[k] > 0) nonzero++;
    }
    for (let k = 0; k < weights.length; k++) weights[k] /= total;

    if (nonzero === 1) {
      estimate.set(images[nearest]);
      return;
    }
    for (let p = 0; p < estimate.length; p++) {
      let value = 0;
      for (let k = 0; k < weights.length; k++) value += weights[k] * images[k][p];
      estimate[p] = value;
    }
  }

  function drawComponent(weights, uniform) {
    let position = uniform();
    let last = 0;
    for (let k = 0; k < weights.length; k++) {
      if (position < weights[k]) return k;
      position -= weights[k];
      if (weights[k] > 0) last = k;
    }
    return last;
  }

  // Writes the display sample to a separate caller-owned Float32Array. The
  // correction restores the missing signal amplitude while retaining the noise.
  function display({ x, estimate, logSnr }, out) {
    if (logSnr === Infinity) {
      out.set(x);
      return out;
    }
    const alpha = Math.sqrt(1 / (1 + Math.exp(-logSnr)));
    const variance = 1 / (1 + Math.exp(logSnr));
    // This equals 1 - alpha and preserves small corrections at high SNR.
    const correction = variance / (1 + alpha);
    for (let p = 0; p < x.length; p++) out[p] = x[p] + correction * estimate[p];
    return out;
  }

  function create({ images, width, height, channels, frames, seed }) {
    if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1 ||
        (channels !== 1 && channels !== 3)) {
      throw new RangeError('Image dimensions must be positive integers with one or three channels');
    }
    if (!Number.isInteger(frames) || frames < 1) throw new RangeError('Frames must be a positive integer');
    const size = width * height * channels;
    if (!Array.isArray(images) || images.length === 0) throw new TypeError('At least one image is required');
    for (const image of images) {
      if (!(image instanceof Float32Array) || image.length !== size) {
        throw new TypeError('Each image must be a Float32Array matching the image dimensions');
      }
    }

    const [lo, hi] = decisiveBand(images);
    const end = Math.max(12, hi + 4);
    const x = new Float32Array(size);
    const estimate = new Float32Array(size);
    const weights = new Float64Array(images.length).fill(1 / images.length);
    const { uniform, fillSample } = randomSource(seed >>> 0);
    let index = -1;
    let logSnr = -Infinity;
    let alpha = 0;
    let variance = 1;
    let selected;
    let finalFrame;

    function next() {
      if (finalFrame) return finalFrame;
      index++;

      if (index === frames - 1) {
        // At infinite SNR the conditional Gaussian is the selected image itself.
        selected = drawComponent(weights, uniform);
        x.set(images[selected]);
        estimate.set(images[selected]);
        weights.fill(0);
        weights[selected] = 1;
        finalFrame = { index, done: true, x, estimate, weights, logSnr: Infinity };
        return finalFrame;
      }

      if (index === 0) {
        fillSample(x, x, 0, 0, 1);
      } else {
        const nextLogSnr = warpedLogSnr(index / (frames - 2), lo, hi, end);
        const nextAlpha = Math.sqrt(1 / (1 + Math.exp(-nextLogSnr)));
        const nextVariance = 1 / (1 + Math.exp(nextLogSnr));

        // The reverse kernel is a mixture of Gaussian posteriors conditioned on
        // x_0. The VP forward increment has variance sigma_t^2 * step.
        const step = -Math.expm1(logSnr - nextLogSnr);
        const sampleScale = (alpha / nextAlpha) * (nextVariance / variance);
        const imageScale = nextAlpha * step;
        const noiseScale = Math.sqrt(nextVariance * step);
        const image = images[drawComponent(weights, uniform)];
        fillSample(x, image, sampleScale, imageScale, noiseScale);
        logSnr = nextLogSnr;
        alpha = nextAlpha;
        variance = nextVariance;
      }

      denoise(images, x, alpha, variance, estimate, weights);
      return { index, done: false, x, estimate, weights, logSnr };
    }

    return { frames, next, choice: () => selected };
  }

  const grain = { create, decisiveBand, display };
  if (typeof module === 'object' && module.exports) module.exports = grain;
  if (typeof window !== 'undefined') {
    window.PhySpares = window.PhySpares || {};
    window.PhySpares.grain = grain;
  }
})();
