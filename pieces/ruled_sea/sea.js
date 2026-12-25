/*
 * The sea: a page of ruled paper that swells.
 *
 * One unit is the space between two rules. x runs to the right, y up and z toward the reader, and a point of the
 * page keeps its place on it, (x, z), wherever the water carries it. The rules, the margin line and whatever is
 * written lie at fixed places of the page, so the swell is seen only by what it does to them.
 *
 * The state of the water is { t, swell, front, great, crest, broad }: the time, a height for every swell, the place (z) down to which the
 * page has gone flat again, from the horizon on, and one swell higher than the rest, with the z of its crest and half its width.
 */
(function (RS) {
  'use strict';

  // Each swell: where it goes [x, z], its length, its height and how sharp its crest is. The first two carry the boats, the last are chop.
  const WAVES = [
    { way: [0.30, 1.00], long: 64, high: 2.70, sharp: 0.95, group: [0.013, 0.021, 0.0] },
    { way: [-0.52, 1.00], long: 43, high: 1.50, sharp: 0.95, group: [0.024, -0.017, 1.9] },
    { way: [0.95, 0.80], long: 27, high: 0.72, sharp: 0.90, group: [-0.031, 0.026, 4.1] },
    { way: [-0.15, 1.00], long: 16.5, high: 0.36, sharp: 0.90, group: [0.045, 0.038, 0.7] },
    { way: [1.00, 0.35], long: 10.2, high: 0.17, sharp: 0.80, group: [0.052, -0.061, 2.6] },
    { way: [-0.80, 0.60], long: 6.4, high: 0.085, sharp: 0.70, group: [-0.083, 0.071, 5.2] },
  ].map((w) => {
    const n = Math.hypot(...w.way), k = (2 * Math.PI) / w.long;
    return { ...w, way: w.way.map((v) => v / n), k, speed: Math.sqrt(8.4 * k) };
  });
  const N = WAVES.length;
  const LEAST = 0.45; // The share of its height that a swell keeps between two groups.

  const FRONT = 70; // Units over which the page goes from flat to swelling.
  const smooth = (lo, hi, v) => { const t = Math.min(1, Math.max(0, (v - lo) / (hi - lo))); return t * t * (3 - 2 * t); };
  /** How far a place z of the page is still at sea: 0 where the morning has come and 1 before. */
  const atSea = (z, front) => smooth(front - FRONT, front, z);

  /** Where the water takes a point (a, b) of the page: [x, y, z]. */
  function carried(a, b, { t, swell, front = -1e4, great = 0, crest = 0, broad = 26 }) {
    let x = a, y = 0, z = b;
    const all = swell * atSea(b, front);
    for (const { way, k, speed, high, sharp, group } of WAVES) {
      const tall = high * all * (LEAST + (1 - LEAST) * (0.5 + 0.5 * Math.sin(group[0] * a + group[1] * b + group[2] + t * 0.05)));
      const phase = k * (way[0] * a + way[1] * b) - speed * t, s = Math.sin(phase);
      y += tall * Math.cos(phase);
      x -= way[0] * tall * sharp * s; z -= way[1] * tall * sharp * s;
    }
    if (great) y += great * Math.exp(-(((b - crest) / broad) ** 2));
    return [x, y, z];
  }

  /** The height of the water over a place (x, z) of the world, with the point of the page that is there: { y, a, b }. */
  function under(x, z, water) {
    let a = x, b = z, p = null;
    for (let i = 0; i < 3; i++) { p = carried(a, b, water); a += x - p[0]; b += z - p[2]; }
    return { y: carried(a, b, water)[1], a, b };
  }

  const list = (read) => WAVES.map(read).map((v) => v.toFixed(5)).join(', ');
  /** The same in GLSL, which also gives the normal of the water and how far it folds over at a crest. */
  const WATER = `
    uniform float uTime, uSwell, uFront, uGreat, uCrest, uBroad;
    const float WAY_X[${N}] = float[${N}](${list((w) => w.way[0])});
    const float WAY_Z[${N}] = float[${N}](${list((w) => w.way[1])});
    const float WAVE_K[${N}] = float[${N}](${list((w) => w.k)});
    const float SPEED[${N}] = float[${N}](${list((w) => w.speed)});
    const float HIGH[${N}] = float[${N}](${list((w) => w.high)});
    const float SHARP[${N}] = float[${N}](${list((w) => w.sharp)});
    const vec3 GROUP[${N}] = vec3[${N}](${WAVES.map((w) => `vec3(${w.group.map((v) => v.toFixed(4)).join(', ')})`).join(', ')});
    float atSea(float z) { return smoothstep(uFront - ${FRONT.toFixed(1)}, uFront, z); }
    vec3 carried(vec2 page, out vec3 normal, out float fold) {
      vec3 p = vec3(page.x, 0.0, page.y), n = vec3(0.0, 1.0, 0.0);
      float all = uSwell * atSea(page.y);
      fold = 0.0;
      for (int i = 0; i < ${N}; i++) {
        vec2 way = vec2(WAY_X[i], WAY_Z[i]);
        float tall = HIGH[i] * all * (${LEAST} + ${1 - LEAST} * (0.5 + 0.5 * sin(dot(GROUP[i].xy, page) + GROUP[i].z + uTime * 0.05)));
        float phase = WAVE_K[i] * dot(way, page) - SPEED[i] * uTime, s = sin(phase), c = cos(phase), steep = tall * WAVE_K[i];
        p.y += tall * c;
        p.xz -= way * tall * SHARP[i] * s;
        n.xz += way * steep * s;
        n.y -= SHARP[i] * steep * c;
        fold += SHARP[i] * steep * c;
      }
      float off = (page.y - uCrest) / uBroad, great = uGreat * exp(-off * off);
      p.y += great; n.z += great * 2.0 * off / uBroad;
      normal = normalize(n);
      return p;
    }`;

  /**
   * The grain of the pencil, as a tile that repeats: red the strokes, that run along x, green the tooth of the paper, blue where
   * the hand pressed more lightly.
   */
  RS.grain = function grain(gl, size = 512) {
    let seed = 11;
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const sum = new Float32Array(size * size * 4), ease = (t) => t * t * (3 - 2 * t);
    const sheet = (color, share, across, down) => { // Noise of so many cells each way, smooth between them. Where the cells of a row lie is worked out once for all the rows.
      const cells = new Float32Array(across * down), left = new Uint16Array(size), right = new Uint16Array(size), part = new Float32Array(size);
      for (let i = 0; i < cells.length; i++) cells[i] = random();
      for (let x = 0; x < size; x++) { const u = (x / size) * across, i = Math.floor(u); left[x] = i; right[x] = (i + 1) % across; part[x] = ease(u - i); }
      for (let y = 0, at = color; y < size; y++) {
        const v = (y / size) * down, j = Math.floor(v), q = ease(v - j), above = j * across, below = ((j + 1) % down) * across;
        for (let x = 0; x < size; x++, at += 4) { const l = left[x], r = right[x], p = part[x]; sum[at] += 255 * share * ((cells[above + l] * (1 - p) + cells[above + r] * p) * (1 - q) + (cells[below + l] * (1 - p) + cells[below + r] * p) * q); }
      }
    };
    sheet(0, 0.6, 14, 220); sheet(0, 0.4, 30, 410); sheet(1, 0.55, 300, 300); sheet(1, 0.45, 512, 512); sheet(2, 0.65, 7, 7); sheet(2, 0.35, 19, 19);
    const handle = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, handle);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(sum));
    gl.generateMipmap(gl.TEXTURE_2D);
    for (const [name, value] of [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
    return handle;
  };


  const LAMPS = 21;
  const ENDS = 'float ends(float along) { return smoothstep(0.03, 0.05, along) * smoothstep(0.97, 0.95, along); }'; // A rule of one's own stops short of the next one's.

  /*
   * A hand for each friend: how it would draw one rule. `u` is how far along the rule, `v` how far off it (both in rules), `pu` and `pv` the size of a pixel there
   * and `w` half the width of the line in pixels. From further off all of them are plain lines.
   */
  const HANDS = ['plain', 'stitches', 'type', 'sound', 'bolt', 'diamonds', 'lozenges', 'beads', 'syrup', 'cord', 'collar', 'bands', 'wings', 'wave', 'code', 'leaves', 'tabby', 'brush', 'spots', 'wind', 'moons', 'crumbs'];
  const HAND = `
    float chance(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
    float dash(float u, float every, float on, float pu) { float x = mod(u, every); return smoothstep(0.0, pu * 1.5, x) * smoothstep(0.0, pu * 1.5, on - x); }
    float solid(float d, float p) { return 1.0 - smoothstep(-p, p, d); }
    float hand(int kind, float u, float v, float pu, float pv, float w) {
      float plain = 1.0 - smoothstep(w - 0.55, w + 0.55, abs(v) / pv), near = 1.0 - smoothstep(0.045, 0.11, pv);
      if (kind == 0 || near <= 0.0) return plain;
      float at = 0.0, wide = 1.0, on = 1.0, more = 0.0, p = max(pu, pv), slope = 0.0;
      if (kind == 1) { on = dash(u, 0.95, 0.6, pu); wide = 1.7; }
      else if (kind == 2) { float word = floor(u / 0.9), x = fract(u / 0.9) * 0.9; float letter = chance(floor(u * 9.0)); on = step(x, 0.45 + 0.36 * chance(word)) * (0.35 + 0.65 * step(0.25, letter)); more = on * solid(abs(v + 0.10) - 0.07 - 0.07 * step(0.72, letter), p); on = 0.35; wide = 0.6; }
      else if (kind == 3) { float e = pow(0.5 + 0.5 * sin(u * 0.9), 3.0) * (0.55 + 0.45 * sin(u * 2.3)); at = 0.34 * e * sin(u * 16.0); slope = 0.34 * e * 16.0 * cos(u * 16.0); }
      else if (kind == 4) { float x = mod(u, 3.4) - 1.2; float z = clamp(1.0 - abs(abs(x) * 2.4 - 0.6) * 2.0, 0.0, 1.0); at = 0.30 * sign(x) * z * step(abs(x), 0.47); slope = step(abs(x), 0.47) * 1.4; wide = 1.2; }
      else if (kind == 5) { vec2 q = vec2(mod(u, 1.7) - 0.85, v); more = solid(abs(q.x) + abs(q.y) * 0.8 - 0.17, p); }
      else if (kind == 6) { vec2 q = vec2(mod(u, 3.0) - 1.5, v); float d = abs(q.x) * 1.3 + abs(q.y) - 0.27; more = solid(abs(d) - pv * w, p); on = smoothstep(-p, p, d); }
      else if (kind == 7) { vec2 q = vec2(mod(u, 0.86) - 0.43, v); float d = length(q) - 0.17; more = solid(abs(d) - pv * w * 0.9, p); on = smoothstep(-p, p, d); }
      else if (kind == 8) { float cell = floor(u / 0.55), x = fract(u / 0.55) * 0.55 - 0.275, run = 0.42 * pow(chance(cell), 2.0); more = solid(max(abs(x) - 0.045, max(-v, v - run)), p); more = max(more, solid(length(vec2(x, v - run)) - 0.07 * step(0.08, run), p)); wide = 1.6; }
      else if (kind == 9) { float a = 0.13 * sin(u * 5.2), b = -a; slope = 0.13 * 5.2 * cos(u * 5.2); more = (1.0 - smoothstep(w * 1.4 - 0.55, w * 1.4 + 0.55, abs(v - b) / pv / sqrt(1.0 + slope * slope))) * smoothstep(0.02, 0.10, abs(a)) * 0.45; at = a; wide = 1.5; }
      else if (kind == 10) { more = 1.0 - smoothstep(w - 0.55, w + 0.55, abs(v - 0.13) / pv); at = -0.13; wide = 1.9; }
      else if (kind == 11) { wide = mix(0.8, 3.0, dash(u, 1.5, 0.75, pu)); }
      else if (kind == 12) { float x = u * 1.9; at = 0.10 - 0.30 * abs(sin(x)); slope = 0.30 * 1.9 * cos(x); }
      else if (kind == 13) { at = 0.17 * sin(u * 2.4); slope = 0.17 * 2.4 * cos(u * 2.4); wide = 1.2; }
      else if (kind == 14) { float cell = floor(u / 2.6), x = fract(u / 2.6) * 2.6, run = 0.7 + 1.3 * chance(cell); on = smoothstep(0.0, pu, x) * smoothstep(0.0, pu, run - x); wide = 1.5; more = solid(max(abs(x - run - 0.2) - 0.07, abs(v) - 0.24), p) * step(0.45, chance(cell + 7.0)); }
      else if (kind == 15) { float cell = floor(u / 0.95), side = mod(cell, 2.0) * 2.0 - 1.0; vec2 q = vec2(mod(u, 0.95) - 0.40, v * side); q = mat2(0.80, -0.6, 0.6, 0.80) * (q - vec2(0.0, 0.0)); float x = q.x / 0.42; more = solid(abs(q.y) - 0.11 * max(0.0, 1.0 - (2.0 * x - 1.0) * (2.0 * x - 1.0)) + 0.5 * step(x, 0.0) + 0.5 * step(1.0, x), p); }
      else if (kind == 16) { float x = mod(u, 1.5) / 1.5; wide = 0.6 + 4.2 * smoothstep(0.0, 0.25, x) * (1.0 - x) * step(x, 1.0); on = smoothstep(0.0, 0.02, x); }
      else if (kind == 17) { wide = 0.7 + 2.6 * pow(0.5 + 0.5 * sin(u * 1.3 + 0.8 * sin(u * 0.47)), 2.0); }
      else if (kind == 18) { vec2 q = vec2(mod(u, 2.2) - 1.75, v); on = dash(u, 2.2, 1.3, pu); wide = 1.4; more = max(solid(length(q) - 0.10, p), solid(length(q - vec2(0.26, 0.0)) - 0.065, p)); }
      else if (kind == 19) { on = dash(u, 3.1, 2.1, pu); more = max((1.0 - smoothstep(w - 0.55, w + 0.55, abs(v - 0.2) / pv)) * dash(u + 0.8, 3.1, 1.1, pu), (1.0 - smoothstep(w - 0.55, w + 0.55, abs(v + 0.2) / pv)) * dash(u + 1.7, 3.1, 0.8, pu)); wide = 1.2; }
      else if (kind == 20) { vec2 q = vec2(mod(u, 2.4) - 1.2, v); float d = max(length(q) - 0.24, 0.20 - length(q - vec2(0.12, -0.05))); more = solid(d, p); on = smoothstep(0.24, 0.32, length(q)); }
      else if (kind == 21) { float cell = floor(u / 0.62); vec2 q = vec2(fract(u / 0.62) * 0.62 - 0.31 - 0.14 * (chance(cell) - 0.5), v - 0.42 * (chance(cell + 3.0) - 0.5)); more = solid(max(abs(q.x + 0.4 * q.y), abs(q.y)) - 0.02 - 0.06 * chance(cell + 9.0), p); }
      float line = (1.0 - smoothstep(w * wide - 0.55, w * wide + 0.55, abs(v - at) / pv / sqrt(1.0 + slope * slope))) * on;
      return mix(plain, max(line, more), near);
    }`;

  /*
   * The ripples: a square of water round the boats that answers to whatever touches it, by the wave equation. Red is its height and green how fast that
   * changes. It goes along with the boats, whole cells at a time.
   */
  const RIPPLES = 256, POND = 60, DROPS = 16;
  const FLAT = 'in vec2 aCorner; out vec2 vOn; void main() { vOn = aCorner; gl_Position = vec4(aCorner * 2.0 - 1.0, 0.0, 1.0); }';
  const RIPPLE = `
    in vec2 vOn; out vec4 oColor; uniform sampler2D uBefore; uniform vec2 uShift, uPond; uniform vec4 uDrop[${DROPS}]; uniform int uDrops; uniform float uRain, uSeed;
    float chance2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed) * 43758.5453); }
    void main() {
      vec2 at = vOn + uShift, one = vec2(1.0 / ${RIPPLES}.0);
      if (any(lessThan(at, one)) || any(greaterThan(at, 1.0 - one))) { oColor = vec4(0.0); return; }
      vec2 was = texture(uBefore, at).rg;
      float round = (texture(uBefore, at + vec2(one.x, 0.0)).r + texture(uBefore, at - vec2(one.x, 0.0)).r + texture(uBefore, at + vec2(0.0, one.y)).r + texture(uBefore, at - vec2(0.0, one.y)).r) * 0.25;
      float speed = (was.g + (round - was.r) * 0.55) * 0.986, high = (was.r + speed) * 0.996;
      vec2 place = uPond + (vOn - 0.5) * ${POND}.0;
      for (int i = 0; i < uDrops; i++) { float d = length(place - uDrop[i].xy) / uDrop[i].z; high += uDrop[i].w * exp(-d * d); }
      vec2 cell = floor(place / 2.4), drop = (cell + 0.5 + 0.8 * (vec2(chance2(cell), chance2(cell + 17.0)) - 0.5)) * 2.4; // Rain falls anywhere.
      if (chance2(cell + 31.0) < uRain) { float d = length(place - drop) / 0.32; high -= 0.34 * exp(-d * d); }
      vec2 edge = smoothstep(vec2(0.0), vec2(0.08), vOn) * smoothstep(vec2(0.0), vec2(0.08), 1.0 - vOn);
      oColor = vec4(clamp(vec2(high, speed) * mix(0.9, 1.0, edge.x * edge.y), -2.0, 2.0), 0.0, 1.0);
    }`;

  class Ripples {
    constructor(gl) {
      this.gl = gl;
      this.at = [0, 0]; this.drops = []; this.owed = 0; this.count = 0;
      const float = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
      this.sides = float ? [0, 1].map(() => RS.target(gl, { size: [RIPPLES, RIPPLES], format: [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] })) : null;
      if (this.sides && !this.sides.every(({ whole }) => whole)) this.sides = null; // Without them the water only swells.
      this.still = RS.texture(gl, { size: [1, 1] });
      this.program = RS.program(gl, FLAT, RIPPLE);
    }
    get picture() { return this.sides ? this.sides[0].texture : this.still; }
    /** Something touches the water at (x, z), `wide` across: it goes down by `deep`. */
    touch(x, z, wide, deep) { if (this.drops.length < DROPS) this.drops.push([x, z, wide, -deep]); }
    step(dt, [x, z], rain, square) {
      if (!this.sides) { this.drops.length = 0; return; }
      const { gl, program } = this, cell = POND / RIPPLES;
      this.owed = Math.min(this.owed + dt * 60, 3);
      while (this.owed >= 1) {
        this.owed--; this.count++;
        const to = [x, z].map((v) => Math.round(v / cell) * cell), shift = to.map((v, i) => (v - this.at[i]) / POND), drops = new Float32Array(DROPS * 4);
        this.drops.forEach((d, i) => drops.set(d, i * 4));
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.sides[1].frame); gl.viewport(0, 0, RIPPLES, RIPPLES); gl.disable(gl.DEPTH_TEST);
        RS.bind(gl, 0, this.sides[0].texture);
        program.use().set({ uBefore: 0, uShift: shift, uPond: to, uDrop: drops, uDrops: this.drops.length, uRain: rain * 0.05, uSeed: (this.count * 0.731) % 61 });
        square();
        this.sides.reverse(); this.at = to; this.drops.length = 0;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
  }

  /** How dark it is where the pencil's tooth is `hatch`: the night is drawn over the page stroke by stroke, and never fades in. */
  const FALL = `
    float crisp(float v) { float w = clamp(fwidth(v) * 0.9, 0.004, 0.08); return smoothstep(-w, w, v); } // The edge of a stroke is an edge, however near it is.
    float fall(float night, float hatch) { return crisp(night * 1.30 - 0.15 - clamp((hatch - 0.30) / 0.40, 0.0, 1.0)); }`;

  const VERTEX = `
    in vec2 aGrid;
    uniform mat4 uSeen; uniform vec2 uMiddle;
    out vec2 vPage; out vec3 vAt;
    ${WATER}
    float spread(float u) { float a = abs(u); return sign(u) * (34.0 * a + 566.0 * a * a * a * a * a); } // Fine about the middle, coarse at the horizon.
    void main() {
      vPage = uMiddle + vec2(spread(aGrid.x), spread(aGrid.y));
      vec3 n; float fold;
      vAt = carried(vPage, n, fold);
      gl_Position = uSeen * vec4(vAt, 1.0);
    }`;

  const FRAGMENT = `
    in vec2 vPage; in vec3 vAt; out vec4 oColor;
    uniform vec3 uEye; uniform float uWild, uDots, uNight, uTone, uMoon, uOwned, uFirst, uApart;
    uniform vec3 uDay, uDayRule, uDark, uDarkRule, uMargin, uCream, uSun;
    uniform sampler2D uGrain, uRipple, uInk; uniform vec4 uPond, uInkAt; uniform float uInkOn;
    uniform int uLit; uniform vec4 uLamp[${LAMPS}]; uniform vec3 uLampInk[${LAMPS}], uOwnInk[${LAMPS}]; uniform int uLampHand[${LAMPS}], uOwnHand[${LAMPS}], uAcross; uniform vec2 uSpan;
    ${WATER}
    ${HAND}
    ${ENDS}
    ${FALL}
    const float FIRST = 5.2; // Pixels between two rules at the least.
    /** The rules at so many units apart, as ink. */
    float rules(float s, float per, float apart, float wide) { float off = abs(fract(s / apart + 0.5) - 0.5) * apart / per; return 1.0 - smoothstep(wide - 0.55, wide + 0.55, off); }

    void main() {
      vec3 n; float fold;
      carried(vPage, n, fold);
      vec3 see = uEye - vAt; float far = length(see); see /= far;

      // What has touched the water, near the boats.
      vec2 pond = (vAt.xz - uPond.xy) / uPond.z + 0.5; float ripple = 0.0;
      if (all(greaterThan(pond, vec2(0.01))) && all(lessThan(pond, vec2(0.99)))) {
        vec2 one = vec2(uPond.w, 0.0);
        ripple = texture(uRipple, pond).r;
        n = normalize(n + vec3(texture(uRipple, pond - one.xy).r - texture(uRipple, pond + one.xy).r, 0.0, texture(uRipple, pond - one.yx).r - texture(uRipple, pond + one.yx).r) * 1.6);
      }
      float facing = max(dot(n, see), 0.0);

      // The pencil. On the page it is laid as on paper, and slants as the house's does.
      vec2 slant = mat2(0.766, -0.643, 0.643, 0.766) * vPage;
      vec4 grain = texture(uGrain, slant * 0.035), coarse = texture(uGrain, vec2(vPage.x * 0.011, vPage.y * 0.31));
      float hatch = 0.62 * grain.r + 0.38 * texture(uGrain, slant * 0.011).r;
      hatch += (texture(uGrain, slant * 0.14).r - 0.5) * 0.30 * smoothstep(0.05, 0.012, fwidth(vPage.x));
      float night = fall(uNight, hatch) * smoothstep(-0.10, 0.10, atSea(vPage.y) - 0.5 + (hatch - 0.5) * 0.9);

      // Light on the water: from the sky, and from each lamp that is near. A lamp far off lies on it only in glints.
      float sky = clamp(dot(n, uSun), 0.0, 1.0), lit = 0.0, most = 0.0, glint = 0.0; int whose = -1;
      vec3 rough = n;
      if (uNight > 0.0) rough = normalize(n + 0.16 * vec3(texture(uGrain, vPage * 0.021 + uTime * 0.004).b - 0.5, 0.0, texture(uGrain, vPage.yx * 0.027 - uTime * 0.005).b - 0.5));
      if (night > 0.0) for (int i = 0; i < uLit; i++) { // Only those that are lit, and near enough to be seen on the water.
        float reach = uLamp[i].w;
        vec3 to = uLamp[i].xyz - vAt; float d = dot(to, to);
        if (d > 9025.0) continue;
        d = sqrt(d); to /= d;
        glint += smoothstep(0.984, 0.998, dot(rough, normalize(to + see))) * (1.0 - d / 95.0);
        if (d > reach) continue;
        float by = (1.0 - d / reach) * (0.30 + 0.95 * clamp(dot(n, to) * 1.4, 0.0, 1.0));
        lit += by; if (by > most) { most = by; whose = i; }
      }
      float pool = night * crisp(lit * 1.5 - hatch * 0.55 - 0.04);
      float moon = uMoon * night * (1.0 - pool);
      glint = max(glint * night * (1.0 - pool), moon * smoothstep(0.972, 0.996, dot(rough, normalize(uSun + see)))) * smoothstep(0.30, 0.52, coarse.g * 0.4 + coarse.r * 0.6);

      vec3 ink = mix(uDayRule, uDarkRule, night); int kind = 0; float own = 0.0;
      if (whose >= 0) { ink = mix(ink, uLampInk[whose], pool); kind = pool > 0.5 ? uLampHand[whose] : 0; }

      // The rules, thicker where the water is in the shade, as an engraver has them, and never closer than the eye can part.
      float s = vPage.y + ripple * 0.62, per = length(vec2(dFdx(vPage.y), dFdy(vPage.y))) + 1e-5, pu = length(vec2(dFdx(vPage.x), dFdy(vPage.x))) + 1e-5;
      float mine = 0.0; vec3 mineInk = ink;
      if (uOwned > 0.0) { // On the last page the rule under everybody is their own.
        float down = floor((vPage.y - uFirst) / uApart + 0.5), cell = (uSpan.y - uSpan.x) / float(uAcross), along = (vPage.x - uSpan.x) / cell; int k = int(down) * uAcross + int(floor(along));
        if (down >= 0.0 && along >= 0.0 && along < float(uAcross) && k < ${LAMPS}) {
          float off = s - uFirst - down * uApart, held = ends(fract(along)) * uOwned;
          mine = hand(uOwnHand[k], vPage.x, off, pu, per, 1.05 * uDots) * held; own = held * (1.0 - step(0.5, abs(off))); mineInk = uOwnInk[k];
        }
      }
      float shade = mix(1.0 - sky, 1.0 - clamp(lit * 1.2, 0.0, 1.0), pool), crest = smoothstep(0.34, 0.66, fold);
      float press = mix(0.62, (0.42 + 1.5 * shade * shade) * (0.55 + 0.9 * coarse.b), uWild) * uDots;
      press += glint * 1.3 * uDots;
      float level = max(0.0, log2(per * FIRST * uDots)), whole = floor(level), part = level - whole, apart = exp2(whole);
      float drawn = kind == 0 ? rules(s, per, apart, press) : hand(kind, vPage.x, fract(s + 0.5) - 0.5, pu, per, press);
      drawn = max(rules(s, per, apart * 2.0, press) * (kind == 0 ? 1.0 : step(1.0, whole)), drawn * (1.0 - smoothstep(0.35, 1.0, part)));
      float worn = mix(1.0, smoothstep(0.16, 0.44, coarse.r + 0.25 * shade - 0.42 * crest), uWild);
      drawn *= max(worn, glint);

      drawn *= 1.0 - own;

      // The outline of a crest against what is behind it.
      float rim = facing / (length(vec2(dFdx(facing), dFdy(facing))) + 1e-5);
      float edge = (1.0 - smoothstep(1.0 * uDots, 2.2 * uDots, rim)) * uWild * smoothstep(0.02, 0.2, uSwell) * step(far, 380.0) * atSea(vPage.y);

      vec3 paper = mix(uDay, uDark, night);
      float tone = uWild * (1.0 - pool) * uTone * smoothstep(0.25, 0.85, shade + 0.35 * (hatch - 0.5));
      paper = mix(paper, ink, tone * smoothstep(0.42, 0.62, grain.r + 0.35 * shade - 0.1));
      paper = mix(paper, uCream, pool);
      ink = mix(ink, vec3(0.93, 0.93, 0.90), clamp(glint + moon * 0.45 * sky * sky, 0.0, 1.0));
      paper = mix(paper, uDark * 1.32, moon * 0.55 * smoothstep(0.62, 0.95, sky + 0.25 * (hatch - 0.5)));
      vec3 color = mix(paper, ink, clamp(drawn + edge * 0.85, 0.0, 1.0) * mix(1.0, 0.78 + 0.22 * grain.g, uWild));

      color = mix(color, mineInk, mine * (0.80 + 0.20 * grain.g));

      // The margin, the one line that runs to the horizon.
      float m = abs(vPage.x + ripple * 0.3) / pu;
      color = mix(color, mix(uMargin, uMargin * 0.72, night * (1.0 - pool)), (1.0 - smoothstep(0.6 * uDots, 1.6 * uDots, m)) * mix(1.0, 0.5 + 0.5 * worn, uWild));

      if (uInkOn > 0.0) { // What is written on the page goes where the page goes.
        vec2 on = (vec2(vPage.x, s) - uInkAt.xy) / uInkAt.zw;
        if (all(greaterThan(on, vec2(0.0))) && all(lessThan(on, vec2(1.0)))) { vec4 drawnThere = texture(uInk, on) * uInkOn; color = color * (1.0 - drawnThere.a) + drawnThere.rgb * mix(1.0, max(0.12, uDay.r), night); }
      }
      color = mix(color, mix(uDay, uDark, uNight * atSea(vPage.y)), smoothstep(230.0, 460.0, far) * 0.9);
      color *= 1.0 - 0.05 * (texture(uGrain, gl_FragCoord.xy / 512.0 / uDots).g - 0.5);
      oColor = vec4(color, 1.0);
    }`;

  class Sea {
    /** `across` is how many cells the mesh has each way. */
    constructor(gl, across) {
      this.gl = gl;
      this.grain = RS.grain(gl); this.ripples = new Ripples(gl); this.ink = RS.texture(gl, { size: [1, 1] });
      this.program = RS.program(gl, VERTEX, FRAGMENT);
      const grid = new Float32Array((across + 1) ** 2 * 2), index = new Uint32Array(across * across * 6);
      for (let j = 0, n = 0; j <= across; j++) for (let i = 0; i <= across; i++) { grid[n++] = (i / across) * 2 - 1; grid[n++] = (j / across) * 2 - 1; }
      for (let j = 0; j < across; j++) for (let i = 0; i < across; i++) { const a = j * (across + 1) + i, b = a + across + 1; index.set([a, b, a + 1, a + 1, b, b + 1], index.length - 6 * across * (j + 1) + 6 * i); } // The nearest rows first, so that what a crest hides is not drawn.
      this.count = index.length;
      this.shape = gl.createVertexArray();
      gl.bindVertexArray(this.shape);
      RS.buffer(gl, grid);
      const at = this.program.place('aGrid');
      gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      RS.buffer(gl, index, gl.ELEMENT_ARRAY_BUFFER);
      gl.bindVertexArray(null);
    }

    /** Writes on the page, or draws: a canvas laid over [x, z, across, down] of it. Without one the page is blank again. */
    write(canvas) { const { gl } = this; gl.deleteTexture(this.ink); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); this.ink = RS.texture(gl, { source: canvas, mip: true }); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }

    draw(values) {
      const { gl, ripples } = this;
      this.program.use().set({ ...values, uGrain: 0, uRipple: 1, uInk: 2, uPond: [...ripples.at, POND, 1 / RIPPLES] });
      RS.bind(gl, 0, this.grain); RS.bind(gl, 1, ripples.picture); RS.bind(gl, 2, this.ink);
      gl.bindVertexArray(this.shape);
      gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_INT, 0);
      gl.bindVertexArray(null);
    }
  }

  /** The rule of each of 21 friends, in their own hand, as pictures one under another: `cell` rules long and one high, `dots` pixels to a rule, and each from its own place on the sheet. */
  RS.strips = function strips(gl, { inks, hands, from, cell, dots }) {
    const size = [Math.round(cell * dots), LAMPS * dots], target = RS.target(gl, { size }), program = RS.program(gl, FLAT, `
      in vec2 vOn; out vec4 oColor; uniform vec3 uInk[${LAMPS}]; uniform int uHand[${LAMPS}]; uniform float uFrom[${LAMPS}], uCell, uDots;
      ${HAND}
      ${ENDS}
      void main() { float at = vOn.y * ${LAMPS}.0; int k = int(at); oColor = vec4(uInk[k], hand(uHand[k], uFrom[k] + vOn.x * uCell, fract(at) - 0.5, 1.0 / uDots, 1.0 / uDots, 1.05 * max(1.0, uDots / 32.0)) * ends(vOn.x)); }`);
    const shape = gl.createVertexArray(), pixels = new Uint8Array(size[0] * size[1] * 4); gl.bindVertexArray(shape); RS.buffer(gl, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]));
    const at = program.place('aCorner'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.frame); gl.viewport(0, 0, ...size); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    program.use().set({ uInk: inks, uHand: hands, uFrom: new Float32Array(from), uCell: cell, uDots: dots }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.readPixels(0, 0, ...size, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null); gl.deleteTexture(target.texture); gl.deleteFramebuffer(target.frame); gl.deleteProgram(program.handle);
    return Array.from({ length: LAMPS }, (_, k) => { const canvas = Object.assign(document.createElement('canvas'), { width: size[0], height: dots }); canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer, k * size[0] * dots * 4, size[0] * dots * 4), size[0], dots), 0, 0); return canvas; });
  };

  Object.assign(RS, { WAVES, carried, under, atSea, smooth, WATER, HAND, HANDS, FALL, FLAT, Sea, LAMPS });
})(globalThis.RuledSea = globalThis.RuledSea || {});
