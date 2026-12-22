/*
 * Motion: what a scene needs between one pose and the next. Everything here is a function of time and
 * keeps nothing, so a film can be shot in any order and a page can be dragged back and forth.
 *
 *   const { track, turns, poses, during, gait, follow, gaze, swing, blend } = PhyFriends.motion;
 *   const x = track([0, -400], [1.2, 0, 'out']);          // numbers or lists of numbers, eased into each key
 *   const q = turns([0, { yaw: 70 }], [0.9, null, 'soft', [[1, 0, 0], -360]]);  // a somersault
 */
(function (PF) {
  'use strict';
  const { RAD, clamp, mix, smooth, add, cross, quat, unturn } = PF.space;

  const EASE = {
    soft: (u) => u * u * (3 - 2 * u), line: (u) => u, in: (u) => u * u, out: (u) => u * (2 - u),
    over: (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2, // Past the mark and back.
  };
  const between = (a, b, u) => (Array.isArray(a) ? (b.length > a.length ? b : a).map((_, i) => between(a[i] ?? 0, b[i] ?? 0, u)) : mix(a, b, u));

  /** The two keys round a time, and how far it is from one to the other. */
  function segment(keys, t) {
    if (t <= keys[0][0]) return [keys[0], keys[0], 0];
    const i = keys.findIndex(([at]) => at > t);
    if (i < 0) return [keys[keys.length - 1], keys[keys.length - 1], 0];
    return [keys[i - 1], keys[i], EASE[keys[i][2] || 'soft']((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]))];
  }
  /** A value over time, from keys [time, value, ease into it]. */
  const track = (...keys) => (t) => { const [a, b, u] = segment(keys, t); return between(a[1], b[1], u); };

  /**
   * An orientation over time, from keys [time, angles, ease, spin]. A `spin` of [axis, degrees] turns the
   * friend that far about an axis of its own (x through its ears, y down its back, z out of its face) in
   * place of going to the angles by the shorter way; it may be more than a whole turn.
   */
  function turns(...keys) {
    const list = [];
    for (const [t, to, ease, spin] of keys) {
      const from = list.length ? list[list.length - 1][1] : null;
      list.push([t, spin ? quat.mul(from, quat.about(...spin)) : quat.from(to), ease, spin]);
    }
    return (t) => { const [a, b, u] = segment(list, t); return b[3] && a !== b ? quat.mul(a[1], quat.about(b[3][0], b[3][1] * u)) : quat.slerp(a[1], b[1], u); };
  }

  /** 1 from a to b, fading in and out over `fade`. */
  const during = (t, a, b, fade = 0.12) => smooth(a, a + fade, t) * (1 - smooth(b - fade, b, t));

  const wish = (arm) => (arm?.to !== undefined ? { k: 1, ...arm } : { to: arm, k: arm ? 1 : 0 });
  const plain = (v) => v && typeof v === 'object' && !Array.isArray(v), REST = { strength: 1 };

  /** Two poses crossed: numbers mix, a missing one counting as it does in a pose and a missing arm as one at rest; names change over half way. */
  function blend(a = {}, b = {}, k) {
    if (k <= 0) return a;
    if (k >= 1) return b;
    const out = {};
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const [p, r] = [a[key], b[key]], one = p ?? r;
      if (key === 'arms') {
        out.arms = {};
        for (const side of ['L', 'R']) {
          const [from, to] = [wish(p?.[side]), wish(r?.[side])], both = typeof from.to === typeof to.to && typeof from.to !== 'string'; // Two points, or a block's two angles.
          if (from.k || to.k) out.arms[side] = { to: both ? between(from.to, to.to, k) : (from.k && k < 0.5) || !to.k ? from.to : to.to, k: mix(from.k, to.k, k) };
        }
      } else if (key === 'q') out.q = quat.slerp(p || quat.from(a), r || quat.from(b), k);
      else if (key === 'feel' || typeof one === 'string') out[key] = k < 0.5 ? p : r;
      else if (typeof one === 'number') out[key] = mix(p ?? REST[key] ?? 0, r ?? REST[key] ?? 0, k);
      else if (Array.isArray(one)) out[key] = between(p ?? [], r ?? [], k);
      else if (plain(one)) out[key] = blend(p, r, k);
    }
    return out;
  }

  /** A pose over time, from keys [time, pose, ease into it]. */
  const poses = (...keys) => (t) => { const [a, b, u] = segment(keys, t); return blend(a[1], b[1], u); };

  /** One feeling after another, from [time, name] keys: each crosses the last, and its mark shows for a moment on one `side`. */
  function moods(t, keys, side = 1) {
    const fade = (from) => smooth(from, from + 0.16, t), last = keys.filter(([from]) => t >= from).pop();
    return {
      feel: keys.map(([from, name], i) => [name, fade(from) * (keys[i + 1] ? 1 - fade(keys[i + 1][0]) : 1)]),
      mark: { side, k: last ? during(t, last[0] + 0.04, last[0] + 0.85, 0.14) : 0 },
    };
  }
  /** How far the eyes are shut, for a blink at each of the times. */
  const blinks = (t, ...times) => Math.max(0, ...times.map((at) => during(t, at, at + 0.15, 0.07)));

  /** The height of a leap from a to b. */
  const arc = (t, a, b, height) => { const u = clamp((t - a) / (b - a), 0, 1); return 4 * u * (1 - u) * height; };
  const pair = (p) => ({ L: p, R: p }), READY = { crouch: 26, lean: { pitch: -20 }, arms: pair([54, 96, -36]), head: { pitch: 18 } };
  const LAUNCH = { crouch: -10, lean: { pitch: 5 }, arms: pair([66, 16, 30]), legs: { L: [0, 10, -12, -34], R: [0, 10, -4, -34] }, head: { pitch: 8 } };
  const REACH = { arms: pair([88, 66, 10]), legs: { L: [4, 6, 10, 8], R: [4, 6, 2, 8] } };
  const LANDING = { crouch: 29, lean: { pitch: -13 }, arms: { L: [86, 86, 10], R: [86, 82, 10] }, legs: pair([8, 0, 0]), head: { pitch: 7 } };
  /** A leap from a to b as a body does it, with `shape` for what it does in the air: a pose at any time. */
  const leap = (a, b, shape) => poses([a - 0.36, {}], [a - 0.1, READY], [a + 0.04, LAUNCH], [a + 0.24, shape], [b - 0.24, shape], [b - 0.03, REACH], [b + 0.1, LANDING], [b + 0.42, {}]);

  /** Poses laid over one another: numbers add up, and of anything else (an arm, a leg, a feeling) the last one given holds. */
  const layer = (...poses) => poses.reduce((a, b) => {
    const out = { ...a };
    for (const [key, v] of Object.entries(b)) out[key] = key === 'arms' ? { L: v?.L ?? a.arms?.L, R: v?.R ?? a.arms?.R } : typeof v === 'number' ? (a[key] || 0) + v : plain(v) && plain(a[key]) ? layer(a[key], v) : v ?? a[key];
    return out;
  }, {});

  /**
   * Walking, skipping and running, by the distance gone and not by the clock, so that a foot on the ground
   * stays where it was put. `stride` is the ground covered by a left and a right step; each foot is down
   * for `down` of that (more than half walks, less leaves the ground), and `share` fades it in and out.
   */
  function gait(gone, { stride = 110, down = 0.55, lift = 15, bounce = 16, arms = 1, share = 1 } = {}) {
    const step = (phase) => {
      const p = phase - Math.floor(phase), reach = (stride * down) / 2;
      if (p < down) return [0, 0, reach * (1 - (2 * p) / down), mix(14, 0, clamp(p / (down * 0.25), 0, 1)) - 26 * smooth(0.72 * down, down, p)];
      const s = (p - down) / (1 - down);
      return [0, -lift * Math.sin(s * Math.PI), -reach * Math.cos(s * Math.PI), mix(-26, 14, smooth(0.1, 0.9, s))];
    };
    const phase = gone / stride, half = (2 * phase) % 1, air = Math.max(0, 1 - 2 * down);
    const aloft = air ? clamp((half - 2 * down) / air, 0, 1) : 0, landed = air ? clamp(half / (2 * down), 0, 1) : half;
    const hand = (p) => { const a = 46 * Math.cos(2 * Math.PI * p) * arms * RAD; return [45 - 5 * Math.abs(Math.sin(a)), 66 + 41 * Math.cos(a), 6 - 46 * Math.sin(a)]; };
    const scale = (v) => v.map((x) => x * share), sway = Math.sin(2 * Math.PI * (phase - 0.05));
    return {
      legs: { L: scale(step(phase)), R: scale(step(phase + 0.5)) },
      arms: { L: { to: hand(phase), k: share }, R: { to: hand(phase + 0.5), k: share } }, // Each arm with the other side's leg.
      up: share * (air ? bounce * 4 * aloft * (1 - aloft) : 0),
      crouch: share * (air ? 8 * Math.sin(landed * Math.PI) : 5 * Math.cos(landed * 2 * Math.PI) - 2),
      lean: { yaw: 7 * sway * share, roll: 2.5 * sway * share },
    };
  }

  /**
   * What hangs loose is held back by the air: the pose of the ears and the tail of a friend that moves at
   * `speed` and turns at `spin` (units and radians a second, along and about its own axes). `give` is how loose.
   */
  function trail(speed, spin, { give = 1, reach = 34 } = {}) {
    const at = (point) => add(speed, cross(spin, point)), soft = (v) => reach * Math.tanh((v * give * 0.055) / reach);
    const [ex, ey, ez] = at([0, -150, -10]), [tx, ty, tz] = at([60, 90, -60]);
    return {
      ears: { L: [soft(-ey - ex), soft(ez)], R: [soft(-ey + ex), soft(ez)] },
      tail: { yaw: soft(tz * 0.8 + tx * 0.5), pitch: soft(ty * 0.4), roll: soft(-ty * 0.9) },
    };
  }

  /** The same for a friend whose way through a scene is `state(t)` = { x, up, z, q }: they answer a moment late. */
  function follow(state, t, loose) {
    let speed = [0, 0, 0], spin = [0, 0, 0];
    for (const [late, share] of [[0.05, 0.5], [0.1, 0.32], [0.17, 0.18]]) {
      const d = 1 / 60, a = state(t - late - d), b = state(t - late + d), m = quat.rows(b.q), k = share / (2 * d);
      speed = add(speed, unturn(m, [b.x - a.x, (a.up || 0) - (b.up || 0), (b.z || 0) - (a.z || 0)]), k);
      spin = add(spin, unturn(m, quat.log(quat.mul(b.q, quat.back(a.q)))), k * RAD);
    }
    return trail(speed, spin, loose);
  }

  /** The turn of the head, for a friend at `from` whose body faces `yaw`, that looks at `to`; both { x, up, z }. */
  function gaze(from, to, yaw = 0, { most = 58, open = 170 } = {}) {
    const dx = to.x - from.x, dz = (to.z || 0) - (from.z || 0) + open; // `open` keeps the face towards the reader.
    const far = Math.hypot(dx, dz), heed = smooth(0, 120, far); // Somebody straight behind, or in the same place, is nowhere to look.
    let turn = Math.atan2(dx, dz) / RAD - yaw;
    turn -= 360 * Math.round(turn / 360);
    turn = clamp(turn, -most, most) * (1 - smooth(110, 175, Math.abs(turn))) * heed;
    const rise = (Math.atan2((to.up || 0) - (from.up || 0), far) / RAD) * heed;
    return { yaw: turn, pitch: clamp(rise, -20, 28) };
  }

  /** A pendulum let go: degrees at t, dying away. */
  const swing = (t, { by = 14, every = 1.5, fades = 2.4 } = {}) => (t < 0 ? 0 : by * Math.exp(-t / fades) * Math.sin((t / every) * 2 * Math.PI));

  /** Limp in the air: the legs hang together and trail a swing of `rate` degrees a second; `squirm` paddles them, `beat` radians a second. */
  function hang(t, { rate = 0, squirm = 0, beat = 19 } = {}) {
    const trail = clamp(rate * 0.16, -16, 16), kick = (p) => Math.sin(t * beat + p) * squirm;
    const leg = (side, p) => [-3 - trail * side, 7 - 9 * Math.max(0, kick(p)), -4 + 20 * kick(p), -24 + 20 * kick(p)];
    return { legs: { L: leg(1, 0), R: leg(-1, Math.PI) }, crouch: -5, tail: { pitch: -8, roll: 22 - trail } };
  }

  PF.motion = { EASE, track, turns, poses, during, moods, blinks, arc, leap, blend, layer, gait, trail, follow, gaze, swing, hang };
})(globalThis.PhyFriends);
