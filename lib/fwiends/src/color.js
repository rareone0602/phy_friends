/*
 * Colors: the palette of a friend and the one shade each color may take.
 *
 * A shade is one perceptual step in OKLCH (darker, slightly richer), a little longer for dark colors,
 * whose steps are lost beside bright paper. There is no second step: asking for the shade of a shade
 * is an error.
 */
(function (PF) {
  'use strict';

  const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

  function toOklch(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return [L, Math.hypot(A, B), Math.atan2(B, A)];
  }

  function toHex([L, C, h]) {
    const channels = (chroma) => {
      const A = chroma * Math.cos(h), B = chroma * Math.sin(h);
      const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
      const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
      const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
      return [
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
      ];
    };
    // A color outside sRGB gives up chroma, never hue or lightness.
    let rgb = channels(C);
    for (let c = C; c > 0 && rgb.some((v) => v < -1e-4 || v > 1.0001); c -= 0.004) rgb = channels(c);
    return '#' + rgb.map((v) => Math.round(255 * toGamma(Math.min(1, Math.max(0, v)))).toString(16).padStart(2, '0')).join('');
  }

  const STEP = { light: 0.075, dark: 0.22, below: 0.55, chroma: 1.12, tint: 0.009 };

  /** The one shade of a color. A pure gray leans to violet, as a shadow on paper does. */
  function shadeOf(hex) {
    const [L, C, h] = toOklch(hex);
    const light = STEP.light + STEP.dark * Math.max(0, STEP.below - L);
    return toHex([L - light, C * STEP.chroma + STEP.tint, C < 0.004 ? -1.05 : h]);
  }

  /**
   * A color lookup for one friend: a palette name, `<name>Shade` for its shade, or a hex value from
   * the library itself (mouths and marks).
   */
  function inks(palette) {
    const cache = {};
    return function ink(name) {
      if (name[0] === '#') return name;
      if (cache[name]) return cache[name];
      let hex = palette[name];
      if (!hex && name.endsWith('Shade')) {
        const base = palette[name.slice(0, -5)];
        if (base) hex = shadeOf(base);
      }
      if (!hex) throw new Error(`no color named "${name}" in the palette`);
      return (cache[name] = hex);
    };
  }

  const lightnessOf = (hex) => toOklch(hex)[0];
  Object.assign(PF, { shadeOf, inks, lightnessOf, toOklch, toHex });
})(globalThis.PhyFriends = globalThis.PhyFriends || {});
