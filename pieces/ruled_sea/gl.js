/*
 * A little WebGL2: programs, buffers, and textures that are drawn into. Nothing here knows about the sea.
 */
(function (RS) {
  'use strict';

  const BESIDE = 'KHR_parallel_shader_compile'; // It has to be asked for before the first program is made.
  /** The context of a canvas, or null where the browser has none. */
  RS.context = (canvas) => { const gl = canvas.getContext('webgl2', { antialias: false, depth: false, alpha: true, preserveDrawingBuffer: false }); gl?.getExtension(BESIDE); return gl; };

  /** Whether WebGL is drawn by the processor, where the machine has no graphics card that a browser trusts. */
  RS.soft = (gl) => { const info = gl.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); };

  const making = new Set(); // Programs that nobody has used yet.
  /**
   * A program from its two sources, with its uniforms by name: `program.set({ uTime: 1, uAt: [0, 1] })`. It is asked nothing until it is first used, so that all
   * of them are made at once and beside the page, where the driver can (`RS.made`): one after another they stop the page for the better part of a second.
   */
  RS.program = function program(gl, vertex, fragment, defines = {}) {
    const head = `#version 300 es\nprecision highp float;\nprecision highp int;\n${Object.entries(defines).map(([k, v]) => `#define ${k} ${v}\n`).join('')}`;
    const compile = (kind, source) => {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, head + source);
      gl.compileShader(shader);
      return shader;
    };
    const handle = gl.createProgram(), parts = [compile(gl.VERTEX_SHADER, vertex), compile(gl.FRAGMENT_SHADER, fragment)], places = [...new Set(vertex.match(/\ba[A-Z]\w*/g))];
    for (const part of parts) gl.attachShader(handle, part);
    places.forEach((name, i) => gl.bindAttribLocation(handle, i, name));
    gl.linkProgram(handle);
    making.add(handle);
    let uniforms = null;
    const read = () => {
      making.delete(handle);
      if (!gl.getProgramParameter(handle, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error([...parts.map((part) => gl.getShaderInfoLog(part)), gl.getProgramInfoLog(handle)].filter(Boolean).join('\n'));
      const count = gl.getProgramParameter(handle, gl.ACTIVE_UNIFORMS); uniforms = {};
      for (let i = 0; i < count; i++) {
        const { name, type, size } = gl.getActiveUniform(handle, i), short = name.replace(/\[0\]$/, '');
        uniforms[short] = { at: gl.getUniformLocation(handle, name), type, size };
      }
    };
    const put = {
      [gl.FLOAT]: (u, v) => (u.size > 1 ? gl.uniform1fv(u.at, v) : gl.uniform1f(u.at, v)), [gl.FLOAT_VEC2]: (u, v) => gl.uniform2fv(u.at, v), [gl.FLOAT_VEC3]: (u, v) => gl.uniform3fv(u.at, v), [gl.FLOAT_VEC4]: (u, v) => gl.uniform4fv(u.at, v),
      [gl.INT]: (u, v) => (u.size > 1 ? gl.uniform1iv(u.at, v) : gl.uniform1i(u.at, v)), [gl.SAMPLER_2D]: (u, v) => gl.uniform1i(u.at, v), [gl.FLOAT_MAT4]: (u, v) => gl.uniformMatrix4fv(u.at, false, v), [gl.FLOAT_MAT3]: (u, v) => gl.uniformMatrix3fv(u.at, false, v),
    };
    return {
      handle, place: (name) => places.indexOf(name),
      use() { if (!uniforms) read(); gl.useProgram(handle); return this; },
      /** Sets the uniforms it has, and passes over the names it has not. */
      set(values) { for (const name in values) { const u = uniforms[name]; if (u) put[u.type](u, values[name]); } return this; },
    };
  };

  /** Waits until all the programs are made, without stopping the page. */
  RS.made = async (gl) => { const beside = gl.getExtension(BESIDE); if (beside) while (!gl.isContextLost() && [...making].some((handle) => !gl.getProgramParameter(handle, beside.COMPLETION_STATUS_KHR))) await new Promise((done) => { requestAnimationFrame(done); }); };

  RS.buffer = (gl, data, kind = gl.ARRAY_BUFFER) => { const buffer = gl.createBuffer(); gl.bindBuffer(kind, buffer); gl.bufferData(kind, data, gl.STATIC_DRAW); return buffer; };

  /** A texture: from a canvas if there is a `source`, else empty and `size` across. */
  RS.texture = function texture(gl, { size: [w, h] = [1, 1], source = null, format = [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE], wrap = gl.CLAMP_TO_EDGE, mip = false, near = false }) {
    const handle = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, handle);
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, ...format, source); else gl.texImage2D(gl.TEXTURE_2D, 0, format[0], w, h, 0, format[1], format[2], null);
    const filter = near ? gl.NEAREST : gl.LINEAR;
    for (const [name, value] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : filter]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return handle;
  };

  /** A texture with a frame of its own to be drawn into. */
  RS.target = function target(gl, options) {
    const texture = RS.texture(gl, options), frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    const whole = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { texture, frame, size: options.size, whole };
  };

  /**
   * What the scene is drawn into, with smooth edges: `open(w, h)` before it, and `show()` to put it on the canvas. The canvas could smooth its own edges, but then,
   * on some machines, whole frames come out with nothing drawn on the sea (NVIDIA, OpenGL, about one in three hundred). Four samples look no smoother than two on
   * this paper, and take twice the memory.
   */
  RS.glass = function glass(gl) {
    const frame = gl.createFramebuffer(), color = gl.createRenderbuffer(), depth = gl.createRenderbuffer(); let size = [0, 0];
    return {
      open(w, h) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
        if (w === size[0] && h === size[1]) return;
        size = [w, h];
        for (const [buffer, format, at] of [[color, gl.RGBA8, gl.COLOR_ATTACHMENT0], [depth, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { gl.bindRenderbuffer(gl.RENDERBUFFER, buffer); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 2, format, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, buffer); }
      },
      show() { gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null); gl.blitFramebuffer(0, 0, ...size, 0, 0, ...size, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); },
    };
  };

  /**
   * How finely a canvas is drawn, in its pixels to one of the page: as finely as the screen, but no more than `most` pixels in all. A machine that falls
   * behind gets a coarser picture, and not a slower one, and a finer one again once it keeps up; what it could not keep up with it tries again later each time.
   * `share` is what it begins with, of that.
   */
  RS.pace = function pace(most, share = 1) {
    let late = 16, since = 0, patience = 3;
    return {
      ratio(wide, tall) { return Math.min(globalThis.devicePixelRatio || 1, Math.sqrt(most / (wide * tall))) * share; },
      /** Told how many milliseconds a frame took, it says whether the ratio has changed. */
      took(ms) {
        late += (Math.min(ms, 100) - late) * 0.05; since += ms / 1000;
        const least = late > 36 ? 0.3 : 0.5; // A phone that saves its battery shows thirty frames a second, however coarse they are.
        if (late > 21 && share > least && since > 0.6) { share = Math.max(least, share * Math.min(0.85, Math.sqrt(17 / late))); patience = Math.min(60, patience * 2); } else if (late < 18 && share < 1 && since > patience) share = Math.min(1, share / 0.82); else return false;
        late = 17; since = 0;
        return true;
      },
    };
  };

  RS.bind = (gl, unit, texture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, texture); };

  // Matrices by columns, as WebGL takes them.
  RS.perspective = (tall, aspect, near, far) => { const f = 1 / Math.tan(tall / 2), d = near - far; return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / d, -1, 0, 0, (2 * far * near) / d, 0]; };
  RS.multiply = (a, b) => { const out = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return out; };
})(globalThis.RuledSea = globalThis.RuledSea || {});
