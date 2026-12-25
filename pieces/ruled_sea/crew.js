/*
 * The crew: the friends as they are drawn for the sea, and their boats.
 *
 * A friend is drawn by the library, `PhyFriends.figure()`, from the side it is seen from, and laid on a sheet of its own that faces
 * the camera. With the picture go two more: the eyes and the lantern alone, which show in the dark, and which way the solids of
 * the friend face, from the depths that the library sorts them by. So a lamp can fall on a drawing, in strokes of the pencil,
 * and the drawing itself is never changed.
 */
(function (RS) {
  'use strict';
  const PF = globalThis.PhyFriends, { figure } = PF;

  const UNIT = 54; // Units of a friend to one rule.
  const SHEET = [-205, -245, 400]; // The left, the top and the side of the sheet a friend is drawn on, in its own units: a paw may be raised, and hold a lantern.
  const NORMALS = 64; // Places across at which it is known which way the drawing faces.

  /* ---- The lantern, a prop as the library's are: it hangs by its ring, which is at 0. */
  const stick = (fill, key, path, r) => ({ on: 'head', path, r, fill, key });
  PF.define('sea-lantern', {
    ground: 0, body: null, eyes: null, blush: null, palette: { fur: '#fbe3a0', frame: '#6b5a48', flame: '#f3b44a' },
    head: { c: [0, 33, 0], r: [15, 17, 15], cheeks: 0, muzzle: 0 },
    extras: [
      { on: 'head', at: [0, 35, 14], r: [5, 9, 3], fill: 'flame', key: 117 },
      stick('frame', 118, [[-11, 15, 0], [0, 14, 0], [11, 15, 0]], [3.2, 4.4, 3.2]), stick('frame', 118, [[-12, 50, 0], [0, 51, 0], [12, 50, 0]], [3.4, 4.6, 3.4]),
      stick('frame', 119, [[-9, 13, 0], [-6, 3, 0], [0, 0, 0], [6, 3, 0], [9, 13, 0]], [1.5, 1.5, 1.8, 1.5, 1.5]),
    ],
  });

  /** One friend's sheet: two pictures side by side on a canvas, and the way its solids face. */
  class Sheet {
    constructor(gl, id, size = 512) {
      Object.assign(this, { gl, id, size });
      this.canvas = Object.assign(document.createElement('canvas'), { width: size * 2, height: size });
      this.pen = this.canvas.getContext('2d');
      this.picture = RS.texture(gl, { size: [size * 2, size] });
      this.ways = RS.texture(gl, { size: [NORMALS, NORMALS] });
      this.data = new Uint8Array(NORMALS * NORMALS * 4);
      this.lamp = [0, 0, 0]; // Where its light is, in the friend's units.
    }

    /** Draws a pose, seen from the `view`, with the lantern hanging from its left paw if it has one to hold. */
    draw(pose, view, lantern = 0) {
      const { gl, pen, size, canvas } = this, k = size / SHEET[2], fig = figure(this.id, pose, view);
      let n = 0;
      const layers = fig.layers.map((layer) => ({ ...layer, items: fig.items.slice(n, n += layer.n) }));
      if (lantern && fig.at.handL) { // Before the paw that is closed on its ring, and after all that is behind it.
        const held = figure('sea-lantern', { roll: this.swing || 0 }, view), at = fig.at.handL, paw = layers.findIndex(({ name }) => name === 'handL');
        layers.splice(paw, 0, { name: 'lantern', box: [1, 1, 0, 0], items: held.items.map((item) => ({ ...item, bright: true, by: [at[0], at[1], lantern] })) });
        this.lamp = [at[0], at[1] + 33 * lantern, at[2]];
      } else if (pose.laptop) this.lamp = fig.frame.at([0, 84, 84]); // The screen, which lights whoever sits at it.
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, canvas.width, canvas.height);
      pen.lineJoin = pen.lineCap = 'round';
      const paint = (item, left, out) => {
        const path = (item.path ||= new Path2D(item.d));
        pen.save();
        pen.setTransform(k, 0, 0, k, left - SHEET[0] * k, -SHEET[1] * k);
        if (item.by) pen.transform(item.by[2], 0, 0, item.by[2], item.by[0], item.by[1]);
        if (item.clip) pen.clip(item.cut ||= new Path2D(item.clip));
        pen.globalCompositeOperation = out ? 'destination-out' : 'source-over';
        if (item.fill) { pen.fillStyle = item.fill; pen.fill(path); }
        pen.strokeStyle = item.line || item.fill; pen.lineWidth = item.width || 1.1; pen.stroke(path);
        pen.restore();
      };
      const items = layers.flatMap(({ items }) => items), shows = (item) => item.eye || item.bright, first = items.findIndex(shows);
      for (const item of items) paint(item, 0, false);
      if (first >= 0) { // What shows in the dark, less whatever lies over it.
        pen.save(); pen.beginPath(); pen.rect(size, 0, size, size); pen.clip();
        for (const item of items.slice(first)) paint(item, size, !shows(item));
        pen.restore();
      }
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.bindTexture(gl.TEXTURE_2D, this.picture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      this.face(layers);
      this.fig = fig;
    }

    /** Which way each place of the drawing faces: that of the uppermost solid there. */
    face(layers) {
      const { gl, data } = this, step = SHEET[2] / NORMALS, across = new Float32Array(NORMALS * NORMALS * 3);
      for (let j = 0, i = 0; j < NORMALS; j++) for (let l = 0; l < NORMALS; l++, i += 3) { // Beyond its solids, a drawing faces outward.
        const x = SHEET[0] + (l + 0.5) * step, y = SHEET[1] + (j + 0.5) * step - 10, n = Math.hypot(x, y, 70);
        across[i] = x / n; across[i + 1] = y / n; across[i + 2] = 70 / n;
      }
      for (const { depth, box, items } of layers) {
        if (!depth || !items.length || box[0] > box[2]) continue;
        const [l, r] = [box[0], box[2]].map((v) => Math.min(NORMALS - 1, Math.max(0, Math.floor((v - SHEET[0]) / step)))), [t, b] = [box[1], box[3]].map((v) => Math.min(NORMALS - 1, Math.max(0, Math.floor((v - SHEET[1]) / step))));
        for (let j = t; j <= b; j++) for (let c = l; c <= r; c++) {
          const x = SHEET[0] + (c + 0.5) * step, y = SHEET[1] + (j + 0.5) * step, d = depth(x, y);
          if (d === -Infinity) continue;
          let u = depth(x + 3, y), v = depth(x, y + 3);
          u = u === -Infinity ? d - depth(x - 3, y) : u - d; v = v === -Infinity ? d - depth(x, y - 3) : v - d;
          const p = Number.isFinite(u) ? Math.max(-4, Math.min(4, u / 3)) : 0, q = Number.isFinite(v) ? Math.max(-4, Math.min(4, v / 3)) : 0, n = Math.hypot(p, q, 1), i = (j * NORMALS + c) * 3;
          across[i] = -p / n; across[i + 1] = -q / n; across[i + 2] = 1 / n;
        }
      }
      for (let i = 0, k = 0; i < across.length; i += 3, k += 4) { data[k] = 127.5 + 127.5 * across[i]; data[k + 1] = 127.5 + 127.5 * across[i + 1]; data[k + 2] = 127.5 + 127.5 * across[i + 2]; data[k + 3] = 255; }
      gl.bindTexture(gl.TEXTURE_2D, this.ways);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, NORMALS, NORMALS, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    }
  }

  const MOST = 4; // Lamps that fall on one friend.
  const LIGHT = `
    uniform int uLamps; uniform vec4 uLamp[${MOST}]; uniform sampler2D uGrain; uniform float uNight; uniform vec3 uPaper, uCream;
    /** How much light falls at a point that faces 'n', with the edge of it in strokes: 0 in the dark and 1 in the light. */
    float light(vec3 at, vec3 n, float wrap) {
      float lit = 0.0;
      for (int i = 0; i < uLamps; i++) {
        vec3 to = uLamp[i].xyz - at; float d = length(to), reach = uLamp[i].w;
        if (d < reach) lit += (1.0 - d / reach) * clamp((dot(n, to / d) + wrap) / (1.0 + wrap), 0.0, 1.0);
      }
      return lit;
    }
    ${RS.FALL}`;

  const FRIEND = {
    vertex: `
      in vec2 aCorner; uniform mat4 uSeen; uniform vec3 uAt, uRight, uUp; uniform vec3 uSheet; uniform float uSize;
      out vec2 vOn; out vec3 vAt;
      void main() { vOn = aCorner; vec2 p = (uSheet.xy + aCorner * uSheet.z) * uSize; vAt = uAt + uRight * p.x - uUp * p.y; gl_Position = uSeen * vec4(vAt, 1.0); }`,
    fragment: `
      in vec2 vOn; in vec3 vAt; out vec4 oColor;
      uniform sampler2D uPicture, uWays; uniform vec3 uRight, uUp, uBack, uSheet; uniform float uShine;
      ${LIGHT}
      void main() {
        vec4 drawn = texture(uPicture, vec2(vOn.x * 0.5, vOn.y)), bright = texture(uPicture, vec2(vOn.x * 0.5 + 0.5, vOn.y));
        if (drawn.a < 0.004) discard;
        vec3 fur = drawn.rgb / drawn.a, w = normalize(texture(uWays, vOn).xyz * 2.0 - 1.0), n = normalize(uRight * w.x - uUp * w.y + uBack * w.z);
        // The pencil goes with the friend: its strokes are fixed to its own sheet.
        vec2 own = (uSheet.xy + vOn * uSheet.z), slant = mat2(0.766, -0.643, 0.643, 0.766) * own;
        vec4 grain = texture(uGrain, slant * vec2(0.0026, 0.0040));
        float hatch = grain.r, covers = clamp(1.12 - 0.62 * smoothstep(0.52, 0.86, 0.6 * hatch + 0.4 * grain.g), 0.0, 1.0);
        float lit = light(vAt + uBack * (w.z * 1.1 - 1.9), n, 0.42); // As if the lamp were a little nearer to us, so that a face is seldom cut in two.
        float on = max(1.0 - fall(uNight, hatch), smoothstep(-0.07, 0.07, lit * 1.9 - 0.16 - (hatch - 0.5) * 0.85));
        vec3 day = mix(uCream, fur, covers);
        vec3 unlit = mix(uPaper, fur * fur, 0.16);
        unlit = mix(uPaper * 0.93, unlit, covers);
        vec3 color = mix(unlit, day, on);
        if (bright.a > 0.004) { // An eye that is in the dark is as light as it can be, and its own color.
          vec3 eye = bright.rgb / bright.a; float top = max(max(eye.r, eye.g), eye.b);
          vec3 glint = eye / top * 0.96;
          color = mix(color, mix(glint, eye, max(on, 1.0 - uNight)), bright.a * mix(uShine, 1.0, max(on, 1.0 - uNight)));
        }
        oColor = vec4(color, 1.0) * drawn.a;
      }`,
  };

  /*
   * A boat folded from a sheet: the rim goes from tip to tip, out to the middle of each side, over a keel that is shorter than it. Each corner of the hull is
   * [x, y, z, the way it faces (3), its place on the sheet (2), which piece it is, how far it is from the three edges (3)].
   */
  const DECK = 0.62; // How high whoever is in it sits.
  const HULL = (() => {
    const long = 4.1, wide = 1.95, high = 1.28, tip = 2.45, keel = 2.35, deep = -0.75, points = [];
    const piece = (list, kind, sheet) => {
      const [a, b, c] = list, u = b.map((v, i) => v - a[i]), v = c.map((x, i) => x - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], size = Math.hypot(...n) || 1, last = list.length - 2;
      for (let i = 1; i <= last; i++) { // An edge that is no fold, but only where the piece is cut into triangles, is as far as can be from everywhere.
        const inner = [0, i < last ? 1 : 0, i > 1 ? 1 : 0].map((v, k) => (k === 1 ? (i < last ? 1 : 0) : v));
        [[list[0], [1, 0, 0]], [list[i], [0, 1, 0]], [list[i + 1], [0, 0, 1]]].forEach(([p, e]) => points.push(...p, ...n.map((q) => q / size), ...sheet(p), kind, ...e.map((v, k) => (inner[k] ? 1 : v))));
      }
    };
    for (const side of [1, -1]) {
      const bow = [-long, tip, 0], stern = [long, tip, 0], rim = [0, high, side * wide], front = [-keel, deep, 0], back = [keel, deep, 0];
      const left = ([x, y, z]) => [x * 0.9 + y * 0.42, y * 0.9 - x * 0.42 + z * 0.1 * side], right = ([x, y, z]) => [x * 0.9 - y * 0.42, y * 0.9 + x * 0.42 + z * 0.1 * side], level = ([x, y, z]) => [x, y + z * 0.3 * side];
      piece([bow, front, rim], 0, left); piece([front, back, rim], 1, level); piece([back, stern, rim], 2, right);
      const lay = ([x, , z]) => [x * 0.74, DECK, z * 0.74], inner = ([x, y, z]) => [x * 0.9 - y * 0.42, y + z];
      piece([bow, rim, lay(rim), lay(bow)], 3, inner); piece([rim, stern, lay(stern), lay(rim)], 3, inner);
      piece([lay(bow), lay(rim), lay(stern)], 4, inner);
    }
    return new Float32Array(points);
  })();

  const BOAT = {
    vertex: `
      in vec3 aAt, aWay; in vec2 aSheet; in float aPiece; in vec3 aEdge; uniform mat4 uSeen, uBoat; out vec3 vAt, vWay, vEdge; out vec2 vSheet; flat out float vPiece;
      void main() { vec4 p = uBoat * vec4(aAt, 1.0); vAt = p.xyz; vWay = mat3(uBoat) * aWay; vSheet = aSheet; vPiece = aPiece; vEdge = aEdge; gl_Position = uSeen * p; }`,
    fragment: `
      in vec3 vAt, vWay, vEdge; in vec2 vSheet; flat in float vPiece; out vec4 oColor;
      uniform vec3 uEye, uSheetColor, uSheetInk; uniform float uDots; uniform int uHand;
      ${LIGHT}
      ${RS.HAND}
      void main() {
        vec3 n = normalize(vWay), see = normalize(uEye - vAt);
        if (dot(n, see) < 0.0) n = -n;
        vec4 grain = texture(uGrain, mat2(0.766, -0.643, 0.643, 0.766) * vSheet * vec2(0.13, 0.21));
        float hatch = grain.r, covers = clamp(1.1 - 0.5 * smoothstep(0.5, 0.86, 0.6 * hatch + 0.4 * grain.g), 0.0, 1.0);
        vec3 sheet = mix(vec3(0.985, 0.976, 0.953), uSheetColor, covers * 0.94);
        float s = vSheet.y / 0.42, u = vSheet.x / 0.42, pv = length(vec2(dFdx(s), dFdy(s))) + 1e-5, pu = length(vec2(dFdx(u), dFdy(u))) + 1e-5;
        sheet = mix(sheet, uSheetInk, hand(uHand, u, fract(s + 0.5) - 0.5, pu, pv, 0.72 * uDots) * smoothstep(0.34, 0.16, pv) * (vPiece > 2.5 ? 0.35 : 0.85));
        // Each piece of the fold has a tone of its own, laid on in strokes.
        float tone = vPiece < 0.5 ? 0.10 : vPiece < 1.5 ? 0.02 : vPiece < 2.5 ? 0.22 : vPiece < 3.5 ? 0.34 : 0.62;
        sheet = mix(sheet, mix(uSheetInk * 0.55, vec3(0.36, 0.35, 0.37), 0.6), tone * (0.62 + 0.75 * smoothstep(0.35, 0.7, hatch)));
        vec3 e = vEdge / (fwidth(vEdge) + 1e-6);
        float fold = vPiece < 2.5 ? 1.0 - smoothstep(0.8 * uDots, 1.9 * uDots, min(e.x, min(e.y, e.z))) : 0.0;
        sheet = mix(sheet, mix(uSheetInk * 0.6, vec3(0.30, 0.29, 0.29), 0.55), fold * (0.55 + 0.4 * grain.b));
        float lit = light(vAt, n, 0.55);
        for (int i = 0; i < uLamps; i++) lit += 0.62 * smoothstep(6.5, 1.5, length(uLamp[i].xyz - vAt)); // Paper lets some of the light in it through.
        float on = max(1.0 - fall(uNight, hatch), smoothstep(-0.07, 0.07, lit * 1.9 - 0.16 - (hatch - 0.5) * 0.8));
        vec3 unlit = mix(uPaper, sheet * sheet, 0.17); unlit = mix(unlit, uPaper * 1.5, fold * 0.5);
        oColor = vec4(mix(unlit, sheet, on), 1.0);
      }`,
  };

  class Crew {
    constructor(gl, grain) {
      this.gl = gl; this.grain = grain;
      this.friend = RS.program(gl, FRIEND.vertex, FRIEND.fragment); this.boat = RS.program(gl, BOAT.vertex, BOAT.fragment);
      const shape = (program, data, parts) => {
        const all = gl.createVertexArray(), stride = parts.reduce((sum, [, n]) => sum + n, 0) * 4; gl.bindVertexArray(all); RS.buffer(gl, data);
        let from = 0; for (const [name, n] of parts) { const at = program.place(name); if (at >= 0) { gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, n, gl.FLOAT, false, stride, from); } from += n * 4; }
        gl.bindVertexArray(null); return all;
      };
      this.square = shape(this.friend, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), [['aCorner', 2]]);
      this.hull = shape(this.boat, HULL, [['aAt', 3], ['aWay', 3], ['aSheet', 2], ['aPiece', 1], ['aEdge', 3]]);
    }

    boats(list, shared) {
      const { gl, boat } = this;
      boat.use().set({ ...shared, uGrain: 0 }); RS.bind(gl, 0, this.grain);
      gl.bindVertexArray(this.hull);
      for (const { matrix, sheet, ink, hand, night, lamps } of list) { boat.set({ uBoat: matrix, uSheetColor: sheet, uSheetInk: ink, uHand: hand, uNight: night, ...lamps }); gl.drawArrays(gl.TRIANGLES, 0, HULL.length / 12); }
      gl.bindVertexArray(null);
    }

    /** The friends, back to front: each { sheet, at, right, up, back, size, night, lamps }, with `shine` for how much its eyes show in the dark. */
    friends(list, shared) {
      const { gl, friend } = this;
      friend.use().set({ ...shared, uGrain: 0, uPicture: 1, uWays: 2, uSheet: SHEET }); RS.bind(gl, 0, this.grain);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.bindVertexArray(this.square);
      for (const { sheet, at, right, up, back, size, night, shine = 1, lamps } of list) {
        friend.set({ uAt: at, uRight: right, uUp: up, uBack: back, uSize: size / UNIT, uNight: night, uShine: shine, ...lamps });
        RS.bind(gl, 1, sheet.picture); RS.bind(gl, 2, sheet.ways);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.bindVertexArray(null); gl.depthMask(true); gl.disable(gl.BLEND);
    }
  }

  Object.assign(RS, { UNIT, DECK, Sheet, Crew, CAST_LIGHT: MOST });
})(globalThis.RuledSea = globalThis.RuledSea || {});
