/*
 * What is over the sea: the sky, the rain, and the small things that fly, fall and float about a boat.
 */
(function (RS) {
  'use strict';

  const SKY = `
    in vec2 vOn; out vec4 oColor;
    uniform vec3 uRight, uUp, uAhead, uDay, uDark, uDayRule, uDarkRule, uMargin, uMoonAt; uniform vec2 uLens; uniform float uDots, uNight, uStorm, uMoon, uStars, uTime, uMorning, uBearing, uRain;
    uniform sampler2D uGrain;
    float chance(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    ${RS.FALL}
    void main() {
      vec2 on = vOn * 2.0 - 1.0; vec3 way = normalize(uAhead + uRight * on.x * uLens.x + uUp * on.y * uLens.y);
      float up = asin(clamp(way.y, -1.0, 1.0)), round = atan(way.x, -way.z), pixel = uLens.y * 2.0 / float(textureSize(uGrain, 0).x) * 0.7;
      vec2 sheet = vec2(round, up), slant = mat2(0.766, -0.643, 0.643, 0.766) * sheet;
      vec4 grain = texture(uGrain, slant * vec2(1.3, 1.9)), broad = texture(uGrain, slant * vec2(0.35, 0.55) + vec2(uTime * 0.0012, 0.0));
      float hatch = 0.6 * grain.r + 0.4 * broad.r;
      // The morning rubs the graphite off from the horizon up.
      float night = fall(uNight, hatch) * smoothstep(-0.06, 0.06, up - uMorning * 1.4 + 0.30 + (hatch - 0.5) * 0.5);
      vec3 paper = mix(uDay, uDark, night), lead = mix(uDayRule, uDarkRule, night);
      // Cloud, in strokes that lie the way of the pencil.
      float cloud = uStorm * smoothstep(0.46, 0.74, 0.55 * broad.b + 0.35 * texture(uGrain, sheet * vec2(0.22, 0.5) + uTime * 0.0009).b + 0.25 * smoothstep(0.0, 0.5, up));
      vec3 color = mix(paper, lead, cloud * smoothstep(0.40, 0.66, grain.r + 0.18 * cloud) * mix(0.75, 0.42, night));
      // Rain far off hangs from the cloud to the horizon.
      float curtain = texture(uGrain, slant * vec2(0.9, 1.7) + vec2(uTime * 0.55, 0.0)).r * 0.62 + 0.38 * broad.b;
      color = mix(color, mix(uDayRule, vec3(0.80, 0.80, 0.78), night), uRain * smoothstep(0.30, 0.0, up) * smoothstep(0.50, 0.62, curtain) * 0.8);
      // Stars are where a point of the rubber has touched the sheet.
      vec2 cell = floor(sheet * 34.0), star = (cell + 0.2 + 0.6 * vec2(chance(cell), chance(cell + 9.0))) / 34.0;
      float size = (0.55 + 1.1 * pow(chance(cell + 5.0), 6.0)) * uDots, seen = step(0.62, chance(cell + 2.0)) * smoothstep(0.02, 0.10, up);
      vec2 off = (sheet - star) / fwidth(sheet);
      color = mix(color, vec3(0.93, 0.92, 0.88), (1.0 - smoothstep(size, size + 0.9, length(off))) * seen * uStars * night * (1.0 - cloud) * (0.55 + 0.45 * sin(uTime * (0.6 + chance(cell + 3.0)) + cell.x)));
      // The moon is a hole punched in the sheet, with the ring that mends one round it.
      float d = acos(clamp(dot(way, uMoonAt), -1.0, 1.0)), px = fwidth(d) + 1e-5, veil = smoothstep(0.42, 0.62, hatch * 0.6 + uMoon * 0.75 - 0.15);
      float ring = (1.0 - smoothstep(0.0, px, d - 0.066)) * smoothstep(0.0, px, d - 0.034), hole = 1.0 - smoothstep(0.0, px, d - 0.038);
      color = mix(color, uDark * 1.55 + 0.02 * grain.r, ring * veil * night * step(0.01, uMoon));
      color = mix(color, vec3(0.984, 0.960, 0.890) - 0.05 * smoothstep(0.55, 0.8, texture(uGrain, sheet * 3.0).b) , hole * veil * night * step(0.01, uMoon));
      // The margin goes on up the sheet, over the horizon.
      float m = abs(round - uBearing) / fwidth(round);
      color = mix(color, mix(uMargin, uMargin * 0.72, night), (1.0 - smoothstep(0.5 * uDots, 1.5 * uDots, m)) * (1.0 - 0.75 * uStorm) * (0.55 + 0.45 * grain.g) * (1.0 - hole * veil * night * step(0.01, uMoon)));
      color *= 1.0 - 0.05 * (texture(uGrain, gl_FragCoord.xy / 512.0 / uDots).g - 0.5);
      oColor = vec4(color, 1.0);
    }`;

  const RAIN = {
    vertex: `
      in vec2 aCorner; in vec4 aSeed; uniform float uTime, uRain, uAspect, uDots; uniform vec2 uSize, uDrift; out float vAlong; out float vNear;
      void main() { // Strokes on the glass between us and the sea, that fall the way of the pencil.
        float near = 0.35 + 0.65 * aSeed.z, fall = fract(aSeed.y + uTime * (0.75 + 1.1 * near)), side = fract(aSeed.x + uDrift.x * near - fall * 0.42 / uAspect);
        vec2 slope = normalize(vec2(-0.643, -0.766)), over = vec2(-slope.y, slope.x), run = slope * (0.045 + 0.10 * near) * uSize.y;
        vec2 at = vec2(side * 1.3 - 0.1, 1.15 - fall * 1.35) * uSize, p = at + run * aCorner.y + over * (aCorner.x - 0.5) * (1.6 + near) * uDots;
        vAlong = aCorner.y; vNear = near * step(aSeed.w, uRain);
        gl_Position = vec4(p / uSize * 2.0 - 1.0, 0.0, 1.0);
      }`,
    fragment: 'in float vAlong, vNear; out vec4 oColor; uniform vec3 uInk; void main() { float a = 0.55 * vNear * smoothstep(0.0, 0.25, vAlong) * smoothstep(1.0, 0.7, vAlong); oColor = vec4(uInk, 1.0) * a; }',
  };

  // The small things, each a mark of the pencil on a square of its own.
  const BITS = ['stroke', 'ring', 'diamond', 'leaf', 'flake', 'gull', 'fish', 'dot', 'moon', 'petal', 'plane'];
  const BIT = {
    vertex: `
      in vec2 aCorner; in vec4 aAt; in vec4 aTurn; in vec4 aInk; uniform mat4 uSeen; uniform vec3 uRight, uUp; out vec2 vOn; out vec4 vInk; flat out int vKind; flat out float vFlap;
      void main() { vOn = aCorner * 2.0 - 1.0; float c = cos(aTurn.x), s = sin(aTurn.x); vec2 p = mat2(c, s, -s, c) * (vOn * vec2(aTurn.z, 1.0)) * aAt.w;
        vInk = aInk; vKind = int(aTurn.y); vFlap = aTurn.w; gl_Position = uSeen * vec4(aAt.xyz + uRight * p.x + uUp * p.y, 1.0); }`,
    fragment: `
      in vec2 vOn; in vec4 vInk; flat in int vKind; flat in float vFlap; out vec4 oColor; uniform sampler2D uGrain;
      float arm(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, w = b - a; return length(q - w * clamp(dot(q, w) / dot(w, w), 0.0, 1.0)); }
      void main() {
        vec2 p = vOn; float px = fwidth(p.y) + 1e-4, thin = max(0.09, px * 0.9), d = 1.0;
        if (vKind == 0) d = abs(p.x) + 0.55 * abs(p.y) * abs(p.y) - 0.5;
        else if (vKind == 1) d = abs(length(p) - 0.86) - thin * 0.7;
        else if (vKind == 2) d = (abs(p.x) * 1.35 + abs(p.y) - 0.9) * 0.7;
        else if (vKind == 3) { d = max(length(p - vec2(0.62, 0.0)), length(p + vec2(0.62, 0.0))) - 1.05; d = max(d, -(abs(p.x) - thin * 0.5) + step(0.1, p.y)); d = min(d, max(abs(p.x) - thin * 0.55, max(p.y - 0.1, -1.0 - p.y))); }
        else if (vKind == 4) { for (int i = 0; i < 3; i++) { float a = float(i) * 1.0472; vec2 w = vec2(cos(a), sin(a)); d = min(d, arm(p, -w * 0.9, w * 0.9) - thin * 0.7); vec2 t = vec2(-w.y, w.x); for (float k = -1.0; k < 2.0; k += 2.0) { d = min(d, arm(p, w * 0.5 * k, (w * 0.78 + t * 0.24) * k) - thin * 0.6); d = min(d, arm(p, w * 0.5 * k, (w * 0.78 - t * 0.24) * k) - thin * 0.6); } } }
        else if (vKind == 5) { float x = abs(p.x), y = p.y - vFlap * (0.55 * sin(x * 2.4) - 0.1); d = max(abs(y - 0.10 * (1.0 - x)) - 0.10 * (1.0 - x) - 0.03, x - 0.96); }
        else if (vKind == 6) { vec2 q = p; q.y += 0.12 * sin(q.x * 3.0 + vFlap * 6.0); float body = max(abs(q.y) - 0.42 * (1.0 - q.x * q.x * 2.2), abs(q.x - 0.05) - 0.62); float tail = max(abs(q.y) - (-q.x - 0.48) * 1.1, max(-q.x - 0.98, q.x + 0.48)); d = min(body, tail) * 0.7; d = max(d, 0.055 - length(q - vec2(0.42, 0.07))); }
        else if (vKind == 7) d = length(p) - 0.62;
        else if (vKind == 8) d = max(length(p) - 0.9, 0.78 - length(p - vec2(0.42, 0.10)));
        else if (vKind == 9) d = length(vec2(p.x * 1.6, p.y + 0.5 * p.x * p.x)) - 0.8;
        else { d = max(max(p.y - 0.5 * (1.0 - p.x) * 0.9, -p.y - 0.12 * (1.0 - p.x)), -p.x - 0.9); d = max(d, -abs(p.y + 0.02) + thin * 0.3); }
        float a = (1.0 - smoothstep(-px, px, d)) * vInk.a * (0.72 + 0.28 * smoothstep(0.3, 0.6, texture(uGrain, gl_FragCoord.xy / 260.0).r));
        if (a < 0.01) discard;
        oColor = vec4(vInk.rgb, 1.0) * a;
      }`,
  };

  const MOST = 420, STROKES = 260;

  class Weather {
    constructor(gl, grain) {
      this.gl = gl; this.grain = grain; this.bits = [];
      this.sky = RS.program(gl, RS.FLAT.replace('0.0, 1.0); }', '0.9999, 1.0); }'), SKY); this.rain = RS.program(gl, RAIN.vertex, RAIN.fragment); this.bit = RS.program(gl, BIT.vertex, BIT.fragment);
      this.corners = RS.buffer(gl, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]));
      const square = (program, add) => { const all = gl.createVertexArray(); gl.bindVertexArray(all); gl.bindBuffer(gl.ARRAY_BUFFER, this.corners); const at = program.place('aCorner'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0); add?.(); gl.bindVertexArray(null); return all; };
      const each = (program, name, stride, from) => { const at = program.place(name); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 4, gl.FLOAT, false, stride, from); gl.vertexAttribDivisor(at, 1); };
      this.whole = square(this.sky);
      let seed = 5; const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      this.drops = square(this.rain, () => { RS.buffer(gl, Float32Array.from({ length: STROKES * 4 }, random)); each(this.rain, 'aSeed', 16, 0); });
      this.data = new Float32Array(MOST * 12);
      this.flock = square(this.bit, () => { this.list = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.list); gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW); each(this.bit, 'aAt', 48, 0); each(this.bit, 'aTurn', 48, 16); each(this.bit, 'aInk', 48, 32); });
    }

    /** Runs a program over the whole of what is drawn into. The program is set by whoever asks. */
    square() { const { gl } = this; gl.bindVertexArray(this.whole); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null); }

    drawSky(values) {
      const { gl } = this;
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false);
      this.sky.use().set({ ...values, uGrain: 0 }); RS.bind(gl, 0, this.grain); this.square();
      gl.depthMask(true); gl.depthFunc(gl.LESS);
    }

    drawRain(values) {
      if (values.uRain < 0.01) return;
      const { gl } = this;
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      this.rain.use().set(values); gl.bindVertexArray(this.drops); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, STROKES); gl.bindVertexArray(null);
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    }

    /**
     * Lets something go: { kind, at: [x, y, z], by: [x, y, z] its speed, falls, drag, size, grows, ink: [r, g, b], turn, spins, lasts, after, flaps, float }.
     * What `floats` stays on the water, whose height `under(x, z)` gives. It is seen from `after` seconds on, for as long as it `lasts`.
     */
    let(bit) { if (this.bits.length < MOST) this.bits.push({ by: [0, 0, 0], falls: 0, drag: 0, size: 0.3, grows: 0, turn: 0, spins: 0, lasts: 2, after: 0, flaps: 0, wide: 1, age: 0, ...bit, at: bit.at.slice() }); }

    step(dt, under) {
      for (const b of this.bits) {
        if ((b.after -= dt) > 0) continue;
        b.age += dt; b.by[1] -= b.falls * dt;
        const slow = Math.exp(-b.drag * dt);
        for (let i = 0; i < 3; i++) { b.by[i] *= slow; b.at[i] += b.by[i] * dt; }
        if (b.sways) b.at[0] += Math.sin(b.age * b.sways + b.turn * 3) * dt * 0.9;
        if (b.floats) b.at[1] = under(b.at[0], b.at[2]) + b.floats;
        b.turn += b.spins * dt; b.size += b.grows * dt;
      }
      this.bits = this.bits.filter((b) => b.age < b.lasts);
    }

    drawBits(values) {
      const { gl, data, bits } = this; let n = 0;
      for (const b of bits) {
        if (b.after > 0) continue;
        const k = b.age / b.lasts, seen = Math.min(1, k * 8) * Math.min(1, (1 - k) * 3);
        data.set([...b.at, b.size, b.along ? Math.atan2(b.by[1], b.by[0]) - (b.kind === 'stroke' ? Math.PI / 2 : 0) : b.turn, BITS.indexOf(b.kind), b.wide, b.flaps ? Math.sin(b.age * b.flaps + b.size * 40) : 0, ...b.ink, seen * (b.faint ?? 1)], n++ * 12);
      }
      if (!n) return;
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.list); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, n * 12));
      this.bit.use().set({ ...values, uGrain: 0 }); RS.bind(gl, 0, this.grain);
      gl.bindVertexArray(this.flock); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.bindVertexArray(null);
      gl.depthMask(true); gl.disable(gl.BLEND);
    }
  }

  Object.assign(RS, { Weather });
})(globalThis.RuledSea = globalThis.RuledSea || {});
