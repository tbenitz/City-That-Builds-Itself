'use strict';
const steel = 0x99543c,
  guard = 0xf77018;
function packageMap(p) {
  let by = {};
  for (let t of p.tasks) by[t.key + t.level] = t;
  return (k, z = 0) => by[k + z] || { done: 0, n: 1, frac: 0 };
}
function amount(t) {
  return (t.done + t.frac) / t.n;
}
function topLevel(p) {
  let f = 0;
  for (let t of p.tasks) if (t.level > f && (t.done || t.frac)) f = t.level;
  return f;
}
function focusOf(p) {
  let t = current(p)[0],
    l = topLevel(p),
    s = p.site;
  let y = p.kind === 'home' ? l * s.floorH * 0.74 + 1 : (t?.level || l) * s.floorH * 0.93 + 2;
  return [s.x, y, s.z];
}
function towerMember(s, k, l, i) {
  let { w, d, floorH: h } = s,
    y = (l - 1) * h + 0.63;
  if (k === 'columns')
    return [(((i % 4) - 1.5) * w) / 3, y + h * 0.5, (floor(i / 4) - 1) * d * 0.5, 0.53, h, 0.54];
  if (i < 9) return [(((i % 3) - 1) * w) / 3, y + h - 0.29, ((floor(i / 3) - 1) * d) / 2, w / 3, 0.63, 0.38];
  i -= 9;
  return [(((i % 4) - 1.5) * w) / 3, y + h - 0.29, (floor(i / 4) - 0.5) * d * 0.5, 0.38, 0.63, d / 2];
}
function girder(g, a, l) {
  let [x, y, z, w, h, d] = a,
    col = w < 1 && d < 1 ? 0xb1694b : steel;
  if (l === 0) g.b(...a, col);
  else if (w < 1 && d < 1) {
    g.b(x, y, z, w * 0.35, h, d, col);
    for (let i of [-1, 1]) g.b(x + i * w * 0.42, y, z, 0.09, h, d, col);
    g.b(x, y + h * 0.45, z, w + 0.13, 0.36, d + 0.13, 0x784331);
    if (l > 1)
      for (let j of [-1, 1])
        for (let i of [-1, 1]) g.cyl(x + i * 0.25, y - h / 2 + 0.05, z + j * 0.22, 0.08, 0.153, silver);
  } else {
    g.b(x, y, z, w < 1 ? 0.12 : w, h, d < 1 ? 0.12 : d, col);
    for (let i of [-1, 1]) g.b(x, y + i * h * 0.44, z, w, 0.108, d, 0xb7704e);
  }
}
// Hoist from the staging strip, slew under load, lower, disconnect and rewind.
function towerCrane(g, p, Q, w, l) {
  let s = p.site,
    climb = topLevel(p),
    mast = Q('mast'),
    lower = Q('lower'),
    pct = amount(mast) * (1 - amount(lower));
  if (pct <= 0) return;
  let X = -s.w * 0.5 - 5.7,
    Z = 7,
    h = (24 + climb * s.floorH) * pct,
    paint = p.kind === 'tower' ? 0xffb111 : 0xf17d15;
  let task = p.tasks.find((t) => t.machine === 'Tower crane' && t.phase === 'working');
  let t = task?.frac || 0,
    dest =
      task && task.key !== 'plantroom'
        ? towerMember(s, task.key, task.level, task.done)
        : [4, climb * s.floorH + 1, 0, 2, 1.22, 2];
  let B = dest.slice(0, 3),
    A = [-7, 1.2 + dest[4] * 0.5, s.d * 0.5 + 6],
    L = [B[0] - X, B[2] - Z];
  let rot0 = Math.atan2(A[2] - Z, A[0] - X),
    rot1 = Math.atan2(...L.slice().reverse()),
    out = smooth((t - 0.31) / 0.32),
    back = smooth((t - 0.86) / 0.14),
    slew = out - back;
  let az = task ? mix(rot0, rot1, slew) : -0.24 + 0.12 * sin(p.id);
  let dist = task ? mix(len(A[0] - X, A[2] - Z), len(...L), slew) : 30;
  let raised = h - 9;
  let hook = task
    ? mix(mix(A[1] + 3, raised + 3, smooth((t - 0.045) / 0.26)), B[1] + 3, smooth((t - 0.63) / 0.19) - back)
    : h - 9.8;
  if (task && t < 0.045) hook = mix(raised + 3, A[1] + 3, smooth(t / 0.045));
  g.local(X, Z, 0, (o) => {
    o.b(0, 0.72, 0, 6.53, 1.29, 6.53, concrete, M.stone);
    for (let i of [-1, 1]) for (let j of [-1, 1]) o.b(i * 1.22, h / 2, j * 1.22, 0.23, h, 0.23, paint);
    for (let y = 1.25; y < h - 1.5; y += 3.08)
      for (let k = 0; k < 4; k++)
        o.local(0, 0, k * PI * 0.5, (r) => {
          r.b(0, y, 1.22, 2.44, 0.15, 0.15, paint);
          r.beam([-1.2, y, 1.22], [1.2, y + 3.08, 1.22], 0.132, paint);
          if (l) r.beam([1.2, y, 1.22], [-1.2, y + 3.08, 1.22], 0.112, paint);
        });
    if (pct < 0.78) return;
    o.b(0, h - 2.2, 0, 4.41, 0.38, 4.18, paint);
    o.cyl(0, h - 1.55, 0, 3.56, 1.23, iron);
    o.local(0, 0, az, (r) => {
      const L = 54;
      r.b(-8, h, 0, 19, 1.21, 3.1, paint);
      r.b(-14, h - 0.83, 0, 5.92, 2.87, 3.43, 0xb3aba0, M.stone);
      for (let i = 0; i < 5; i++) r.b(-16.54 + i * 1.17, h - 0.64, 0, 0.09, 3.3, 3.56, 0x635e54);
      r.b(-8, h + 1.12, 0, 5.22, 1.79, 2.78, 0xf7edd9);
      decal(r, -8, h + 1.21, 1.407, 5.1, 1.29, M.logo, 1);
      operatorCab(r, 1.95, h - 0.49, 1.7, 2.54, 2.29, 1.64, white);
      r.b(0, h - 0.9, 0, 5, 0.29, 5.27, paint);
      for (let j of [-1, 1]) {
        r.b(L * 0.5, h, j * 1.02, L, 0.25, 0.26, paint);
        r.beam([-2.02, h, j * 1.12], [-1.21, h + 9.51, 0], 0.31, paint);
        r.beam([3.27, h, j * 1.12], [-1.21, h + 9.51, 0], 0.28, paint);
        r.beam([-1.21, h + 9.51, 0], [-16.94, h + 0.54, j * 1.11], 0.125, iron);
        for (let x of [21, 46]) r.beam([-1.21, h + 9.51, 0], [x, h + 1.78, j * 0.16], 0.097, iron);
        for (let i = 0; i < 27; i++) {
          let top = [i * 2 + 1, h + 1.79, 0],
            col = i >= 24 ? (i % 2 ? white : orange) : paint;
          r.beam([i * 2, h, j], top, 0.143, col);
          r.beam(top, [i * 2 + 2, h, j], 0.143, col);
          if (l && j > 0) r.b(i * 2, h, 0, 0.136, 0.16, 2.15, paint);
        }
      }
      r.b(L * 0.5, h + 1.79, 0, L, 0.225, 0.22, paint);
      r.b(0, h + 9.61, 0, 3.21, 0.42, 0.71, paint);
      r.cyl(-1.12, h + 10.08, 0, 0.33, 0.66, 0xff2812, M.light);
      r.b(dist, h - 0.27, 0, 2.4, 0.53, 2.41, iron);
      r.b(dist, h - 0.55, 0, 1.88, 0.31, 2.13, paint);
      let sway = task ? sin(PI * out) * sin(w.real * 3) * 0.21 : sin(w.real * 0.6) * 0.13;
      for (let j of [-1, 1])
        r.beam([dist + 0.54 * j, h - 0.7, 0], [dist + 0.21 * j, hook, sway], 0.063, 0x29231d);
      r.b(dist, hook, sway, 0.84, 0.79, 0.49, amber);
      r.rod([dist, hook - 0.16, sway], [dist, hook - 0.79, sway], 0.14, iron);
      if (task && t >= 0.045 && t < 0.86) {
        r.local(dist, sway, -az, (F) => {
          let a = [0, hook - 3, 0, ...dest.slice(3)];
          for (let i of [-1, 1])
            F.beam([0, hook - 0.69, 0], [a[3] * i * 0.34, hook - 3 + a[4] * 0.43, a[5] * i * 0.34], 0.05, iron);
          if (task.key === 'plantroom') F.b(...a, silver, M.metal);
          else girder(F, a, 2);
        });
      }
    });
  });
}
function warningRail(g, x, y, z, w, d) {
  for (let j of [-1, 1]) {
    for (let h of [0.32, 0.98]) {
      g.b(x, y + h, z + (j * d) / 2, w, 0.08, 0.07, guard);
      g.b(x + (j * w) / 2, y + h, z, 0.08, 0.08, d, guard);
    }
    for (let i = 0; i <= 6; i++) {
      g.b(x + w * (i / 6 - 0.5), y + 0.57, z + (j * d) / 2, 0.071, 1.21, 0.08, amber);
      g.b(x + (j * w) / 2, y + 0.57, z + d * (i / 6 - 0.5), 0.08, 1.21, 0.071, amber);
    }
  }
}
function workAt(g, t, i, fn, inspect, p) {
  if (inspect === 'Recent' && p.recent === t.id && i === t.done - 1) g.tint = 0x54fff6;
  fn();
  g.tint = null;
}
function interiors(g, Q, f, h, y, w, d, inspect, l) {
  if (!l && !inspect) return;
  let highlight = inspect === 'Services';
  for (let k of ['electric', 'plumb', 'hvac']) {
    let t = Q(k, f),
      c = k === 'electric' ? 0xffb629 : k === 'plumb' ? 0x318bd6 : 0xa3b8bc;
    for (let i = 0; i < t.done; i++) {
      let z = d * (i / t.n - 0.4);
      if (k === 'hvac') g.b(0, y + h - 0.58, z, w * 0.79, 0.36, 0.64, c, M.metal);
      else {
        let x = (k === 'electric' ? -0.31 : 0.29) * w;
        g.rod([x, y + 0.1, z], [x, y + h - 0.67, z], highlight ? 0.21 : 0.104, c);
        g.rod([x, y + h - 0.67, z], [0, y + h - 0.67, z], 0.13, c);
        if (k === 'electric') g.b(x, y + 1.06, z, 0.28, 0.34, 0.24, iron);
      }
    }
  }
  if (inspect === 'Frame' || highlight) return;
  for (let k of ['insulate', 'drywall', 'paint', 'flooring']) {
    let t = Q(k, f);
    for (let i = 0; i < t.done; i++) {
      if (k === 'flooring') g.pad(0, y + 0.082, d * (i / 5 - 0.4), w - 0.56, d / 5, lumber, M.wood, 3, 2);
      else
        g.b(
          (i / t.n - 0.5 + 0.5 / t.n) * w * 0.77,
          y + h * 0.43,
          k === 'paint' ? 0.214 : k === 'drywall' ? 0.13 : 0,
          (w * 0.77) / t.n,
          h * 0.86,
          0.09,
          k === 'paint' ? white : k === 'drywall' ? 0xc7bdb0 : 0xd09a7f
        );
    }
  }
}
function towerWork(g, p, Q, world, l, inspect) {
  const { w, d, floorH: h } = p.site,
    top = topLevel(p),
    hall = p.kind === 'factory';
  for (let f = 1; f <= top; f++) {
    let y = (f - 1) * h + 0.63,
      cap = y + h,
      G = Q('glaze', f),
      co = Q('core', f);
    if (!inspect && G.done === 20 && f < top - 3) {
      g.b(0, y + h / 2, 0, w + 0.66, h, d + 0.66, 0xd6d9d4, M.office, 3, 0.25);
      g.b(0, cap - 0.12, 0, w + 1, 0.26, d + 1, 0xaaa8a0);
      continue;
    }
    for (let i = 0; i < co.done; i++)
      g.b(i % 2 ? 2.15 : -2.15, y + h / 2, floor(i / 2) ? 2.34 : -2.34, 4.29, h, 4.66, 0xa29d94, M.stone);
    for (let k of ['columns', 'beams']) {
      let a = Q(k, f);
      for (let i = 0; i < a.done + (a.phase === 'working' && a.frac >= 0.86); i++)
        workAt(g, a, i, () => girder(g, towerMember(p.site, k, f, i), f >= top - 1 ? l : 0), inspect, p);
    }
    for (let k of ['deck', 'pour']) {
      let a = Q(k, f);
      for (let i = 0; i < a.done; i++) {
        let xx = (w * ((i % 3) - 1)) / 3,
          zz = (floor(i / 3) - 0.5) * d * 0.5;
        g.b(
          xx,
          cap - (k === 'deck' ? 0.185 : 0.017),
          zz,
          w / 3 + 0.22,
          0.17,
          d * 0.5 + 0.26,
          k === 'deck' ? 0x979a99 : 0xc9bfb0,
          k === 'deck' ? M.metal : M.stone,
          2,
          2
        );
      }
    }
    if (!inspect || inspect === 'Recent')
      for (let i = 0; i < G.done; i++) {
        let side = floor(i / 5),
          W = side % 2 ? d : w,
          D = side % 2 ? w : d;
        g.local(0, 0, (side * PI) / 2, (a) => {
          let x = W * ((i % 5) / 5 - 0.4);
          a.b(
            x,
            y + h * 0.48,
            D / 2 + 0.34,
            W / 5 - 0.027,
            h * 0.97,
            0.26,
            hall ? 0xbabbb8 : 0xc6d2d5,
            hall ? M.metal : M.office,
            0.75,
            0.25
          );
          a.b(x, y + h * 0.92, D / 2 + 0.482, W / 5, 0.42, 0.16, 0x8d989c);
        });
      }
    interiors(g, Q, f, h, y, w, d, inspect, l);
    if (Q('deck', f).done >= 6 && f >= top - 3 && l && f < p.floors) {
      warningRail(g, 0, cap + 0.04, 0, w + 0.61, d + 0.61);
      for (let j = 0; j < 8; j++) {
        let dx = ((j % 4) - 1.5) * w * 0.22;
        g.b(dx, cap + 0.2, -d * 0.33, 0.96, 0.31, 3.42, j % 2 ? steel : lumber);
        if (l > 1) g.b(dx, cap + 0.41, -d * 0.33, 0.91, 0.16, 3.42, j % 2 ? steel : lumber);
      }
      for (let j = 0; j < 4; j++)
        g.local(0, 0, (j * PI) / 2, (r) => {
          let W = j % 2 ? d : w,
            D = j % 2 ? w : d;
          r.b(0, cap - 0.19, D * 0.5 + 0.48, W + 0.6, 0.32, 0.09, 0xe69a49, M.wood, 8, 1);
          if (f === top - 2) r.b(0, cap + 0.62, D * 0.5 + 0.48, W + 0.6, 0.91, 0.08, 0xb74f22, M.fence, 8, 1);
        });
    }
    if (f === top && co.done >= 2) {
      g.b(0, cap + 0.55, 0, 8.75, 1.14, 9.56, 0xbda789, M.wood);
      for (let i = 0; i < 13; i++)
        for (let j of [-1, 1]) g.b(i * 0.67 - 4, cap + 1.47, 4.56 * j, 0.064, 2.46, 0.06, steel);
    }
  }
  let y = top * h + 0.73;
  for (let i = 0; i < Q('roof').done; i++)
    g.pad(0, y + 0.02, d * (i / 8 - 0.4375), w, d / 8, 0x4a5050, M.roof, 4, 1);
  for (let i = 0; i < Q('plantroom').done; i++) vent(g, (i - 2) * 5.42, y, -4, 4, 3, 2, l);
  if (top && l) {
    let Y = (top - 1) * h + 0.8;
    for (let j of [-1, 1]) {
      for (let k = 0; k < 4; k++) g.b(-w * 0.31, Y + 0.125 + k * 0.221, j * d * 0.268, 4.8, 0.19, 0.23, steel);
      g.b(6.73, Y + 0.22, j * 5.41, 2, 0.34, 0.95, orange);
      g.b(6.73, Y + 0.43, j * 5.41, 1.94, 0.09, 0.89, iron);
      for (let i = 0; i < 3; i++)
        g.cyl(7.1 + i * 0.39, Y + 0.23, j * 6.6, 0.32, 0.46, i === 2 ? orange : white);
    }
    let length = Math.min(27, top * h);
    g.b(w / 2 + 0.86, top * h - length * 0.5, 2, 1.2, length, 2.6, 0xad6332, M.fence, 2, length / 2);
    for (let j of [-1, 1]) g.b(w / 2 + 0.84, top * h * 0.5, 2 + j * 1.28, 0.12, top * h, 0.13, iron);
    g.b(
      w / 2 + 1.16,
      (top * h - 4) * (0.5 + 0.45 * sin(world.real * 0.18)) + 1.43,
      2,
      1.67,
      2.42,
      2.8,
      guard,
      M.metal,
      1,
      0.6
    );
    for (let k = 0; k < 3; k++)
      g.b(-7 + k * 4.8, Y + 0.19, d * 0.27, 2.58, 0.32, 1.42, k % 2 ? concrete : lumber, M.wood);
  }
  if (!hall) towerCrane(g, p, Q, world, l);
}
function houseWork(g, p, Q, l, inspect) {
  let { w, d, floorH: h } = p.site,
    top = topLevel(p);
  for (let f = 1; f <= top; f++) {
    let y = (f - 1) * h + 0.62;
    for (let i = 0; i < Q('joist', f).done; i++) g.b(w * (i / 13 - 0.5), y + 0.1, 0, 0.126, 0.2, d, lumber);
    for (let i = 0; i < Q('deck', f).done; i++)
      g.b(w * (i / 6 - 0.4167), y + 0.24, 0, w / 6, 0.083, d, 0xcb9f63, M.wood);
    let studs = Q('stud', f);
    for (let i = 0; i < studs.done + (studs.frac > 0.02); i++) {
      let a = (floor(i / 3) * PI) / 2,
        W = (floor(i / 3) % 2 ? d : w) / 3,
        D = floor(i / 3) % 2 ? w : d;
      g.local(0, 0, a, (o) => {
        let x = ((i % 3) - 1) * W,
          z = D * 0.5,
          H = h - 0.29,
          v = i < studs.done ? PI * 0.5 : smooth(studs.frac) * PI * 0.5;
        o.b(x, y + 0.29, z, W, 0.14, 0.16, lumber);
        o.b(x, y + 0.29 + sin(v) * H, z - cos(v) * H, W, 0.15, 0.16, lumber);
        for (let j = 0; j <= 7; j++)
          if (j < 3 || j > 4)
            o.beam(
              [x + W * (j / 7 - 0.5), y + 0.29, z],
              [x + W * (j / 7 - 0.5), y + 0.29 + H * sin(v), z - H * cos(v)],
              0.108,
              lumber,
              0.16
            );
        for (let j of [0.87, 2.35]) o.b(x, y + j, z, W * 0.48, 0.145, 0.155, lumber);
      });
    }
    for (let i = 0; i < Q('partition', f).done; i++)
      for (let j = 0; j < 5; j++) g.b((i - 1.5) * 2.51, y + h / 2, j * 0.61 - 2, 0.12, h, 0.12, lumber);
    interiors(g, Q, f, h, y, w, d, inspect, l);
  }
  let Y = top * h + 0.62;
  for (let i = 0; i < Q('truss').done; i++) {
    let z = d * (i / 8 - 0.5);
    g.b(0, Y, z, w, 0.21, 0.17, lumber);
    for (let s of [-1, 1]) {
      g.beam([s * w * 0.54, Y, z], [0, Y + 3.13, z], 0.18, lumber, 0.18);
      g.beam([s * w * 0.27, Y + 1.55, z], [0, Y, z], 0.12, lumber, 0.12);
    }
  }
  if (!inspect || inspect === 'Recent') {
    for (let key of ['roof', 'felt', 'shingles']) {
      let t = Q(key),
        n = t.n / 2;
      for (let i = 0; i < t.done; i++) {
        let j = i % n,
          s = i < n ? -1 : 1,
          a = j / n,
          b = (j + 1) / n,
          y = Y + (key === 'shingles' ? 0.33 : key === 'felt' ? 0.26 : 0.15);
        let H = (m) => [w * s * 0.55 * (1 - m), y + m * 3.15, 0];
        if (key === 'shingles' && l > 1) {
          for (let v = 0; v < 20; v++) {
            let A = H(a),
              B = H(b + 0.01);
            A[2] = B[2] = ((v - 9.5) * (d + 0.6)) / 20;
            g.beam(A, B, 0.077, 0x584d45, (d + 0.6) / 20 - 0.01, M.roof);
          }
        } else
          g.beam(
            H(a),
            H(b),
            0.09,
            key === 'roof' ? lumber : key === 'felt' ? iron : 0x63554f,
            d + 0.68,
            key === 'roof' ? M.wood : M.roof,
            2,
            0.08
          );
      }
    }
    if (Q('cap').done) {
      g.b(0, Y + 3.5, 0, 0.26, 0.18, d + 0.75, iron);
      for (let s of [-1, 1]) {
        g.b(w * 0.55 * s, Y + 0.18, 0, 0.21, 0.2, d + 0.74, silver);
        g.cyl(w * 0.5 * s, Y / 2, 4.97, 0.16, Y, silver);
      }
    }
    if (Q('siding').done > 10) g.shape('gable', 0, Y + 1.56, 0, w, 3.13, d, 0xe8d5b7, M.siding);
    if (Q('glaze').done) g.b(0, 1.83, 5.19, 1.54, 2.44, 0.25, 0x6a3e2e);
    for (let i = 0; i < Q('glaze').done; i++) {
      let x = (((i % 5) - 2) * w) / 5,
        s = i < 5 ? 1 : -1;
      for (let f = 0; f < top; f++) g.b(x, f * h + 2.36, s * (d * 0.5 + 0.13), 1.44, 1.44, 0.14, glass, M.lit);
    }
    for (let i = 0; i < Q('siding').done; i++) {
      let j = floor(i / 5),
        W = j % 2 ? d : w,
        D = j % 2 ? w : d;
      g.local(0, 0, (j * PI) / 2, (o) =>
        o.b(
          (((i % 5) - 2) * W) / 5,
          0.62 + top * h * 0.5,
          D * 0.5 + 0.081,
          W / 5,
          h * top,
          0.13,
          0xe8d5b7,
          M.house,
          0.5,
          top * 0.5
        )
      );
    }
  }
}
function cone(g, x, z) {
  g.b(x, 0.14, z, 0.52, 0.095, 0.52, tire);
  g.shape('cone', x, 0.55, z, 0.43, 0.83, 0.43, orange);
  g.cyl(x, 0.62, z, 0.218, 0.151, white);
}
function roadWork(g, p, Q, world, l, inspect) {
  let sidewalk = p.kind === 'walk',
    z = sidewalk ? 0 : 2.25,
    width = sidewalk ? 2.4 : 4.5,
    y = sidewalk ? 0.299 : 0.1;
  for (let j = 0; j < 12; j++) {
    let x = j * 6 - 33,
      col = 0,
      mat = M.road,
      paint = false;
    if (Q('mill').done > j) col = 0x775945;
    if (Q('dig').done > j) col = 0x3d3024;
    if (Q('gravel').done > j) {
      col = 0x9c958a;
      mat = M.dirt;
    }
    if (Q('asphalt').done > j || Q('paving').done > j) {
      col = sidewalk ? 0xd8d5cc : 0x323336;
      mat = sidewalk ? M.stone : M.road;
    }
    if (col) g.pad(x, y, z, 5.982, width, col, mat);
    if (Q('pipe').done > j && (Q('gravel').done <= j || inspect === 'Services'))
      g.rod([x - 3, y + 0.32, z], [x + 3, y + 0.32, z], 0.691, blue);
    if (Q('line').done > j) g.pad(x, y + 0.013, z - 2.12, 5.92, 0.15, amber);
    if (Q('forms').done > j && Q('open').done === 0)
      for (let s of [-1, 1]) g.b(x, y + 0.061, z + (s * width) / 2, 6, 0.132, 0.11, lumber);
    cone(g, x, z + width * 0.5 + 0.32);
    cone(g, x, z - width * 0.5 - 0.37);
  }
  for (let t of current(p)) {
    if (!t.machine || t.phase !== 'working') continue;
    let x = ((t.done + t.frac) / t.n - 0.5) * 72;
    if (['asphalt', 'paving', 'gravel', 'line', 'mill'].includes(t.key) && t.frac > 0.02) {
      g.pad(
        x - 3 * t.frac,
        y + 0.012,
        t.key === 'line' ? z - 2.12 : z,
        t.frac * 6,
        t.key === 'line' ? 0.15 : width,
        { paving: concrete, gravel: 0x928675, line: amber, mill: 0x775945, asphalt: 0x323336 }[t.key],
        M.road
      );
    }
    vehicle(g, t.machine, x, z, 0, world.drive, l, 1, false, y + 0.016);
    for (let j = 0; j < t.workers; j++)
      person(g, x - 3.5 - j * 1.51, y + 0.04, z + (j % 2 ? 1 : -1), 0, world.anim + j, j, true, l, 'work');
  }
}
function greenWork(g, p, Q, w, l) {
  let r = random(p.id),
    field = p.kind !== 'park';
  g.pad(0, 0.19, 0, 75, 73, 0x9f7755, M.dirt, 6, 6);
  for (let i = 0; i < Q('soil').done; i++) g.pad((i - 4.5) * 7.4, 0.22, 0, 7.41, 68, 0x997755, M.soil);
  for (let i = 0; i < Q('paths').done; i++) g.pad((i - 4.5) * 7.4, 0.23, 0, 7.41, 4.6, concrete, M.stone);
  for (let i = 0; i < Q('turf').done; i++) {
    let x = 74 * (i / 14 - 13 / 28);
    if (field) g.pad(x, 0.24, 0, 5.34, 48, 0x79a54f, M.grass);
    else for (let j of [-1, 1]) g.pad(x, 0.24, 18 * j, 5.34, 31, 0x79a54f, M.grass);
  }
  if (field) {
    if (Q('lines').done)
      g.pad(
        0,
        0.26,
        0,
        74,
        48,
        white,
        p.kind === 'field' ? M.pitch : M.ball,
        1,
        1,
        0.64 + 0.036 * Q('lines').done
      );
    sports(g, p.kind, Q('seats').done, Q('goals').done);
  }
  for (let i = 0; i < Q('plant').done; i++)
    tree(g, (r() - 0.5) * 62, (i % 2 ? 1 : -1) * (field ? 31 : 6 + r() * 21), 6 + r() * 4, i, l);
  for (let i = 0; i < Q('bench').done; i++) bench(g, i * 8 - 29, field ? 26 : 3);
}
function builtSite(g, b, w, l) {
  let kind = b.kind,
    f = b.floors,
    s = projectSite(b, kind),
    r = random(b.seed + 35);
  if (isGreen(kind)) {
    if (kind === 'park') garden(g, 0, 0, l, r, w.config.trees);
    else {
      g.pad(0, 0.21, 0, 74, 48, white, kind === 'field' ? M.pitch : M.ball);
      sports(g, kind);
    }
    return;
  }
  g.local(s.x - b.x, s.z - b.z, 0, (o) => {
    if (kind === 'home') {
      let H = f * 3.05 + 0.62;
      o.b(0, 0.41, 0, 13, 0.45, 10, concrete, M.stone);
      o.b(0, H / 2 + 0.27, 0, 13, 3.05 * f, 10, 0xe8d5b7, M.house, 2.5, f * 0.5);
      o.shape('gable', 0, H + 1.57, 0, 13, 3.14, 10, 0xe8d5b7, M.siding);
      pitched(o, 0, H + 0.32, 0, 13.1, 10, 3.14, 0x63554f);
      o.b(0, 1.83, 5.08, 1.54, 2.44, 0.25, 0x6a3e2e);
      for (let m of [-1, 1]) o.b(m * 0.97, 1.74, 6.07, 0.158, 2.79, 0.15, white);
      o.b(0, 3.22, 5.71, 2.37, 0.21, 1.77, 0xf2e5d1);
      if (l) vehicle(o, 'Sedan', 2, 11, PI / 2, 0, l, b.seed % 12);
    } else if (kind === 'factory') industry(o, 0, 0, r, l);
    else {
      let y = f * s.floorH;
      o.b(0, 0.63 + y * 0.5, 0, s.w + 0.68, y, s.d + 0.68, 0xd6d9d4, M.office, 3, f / 4);
      for (let i = 0; i <= f; i++) o.b(0, 0.53 + i * s.floorH, 0, s.w + 1, 0.26, s.d + 1, 0xaaa8a0);
      roofPlant(o, 0, y + 0.8, 0, s.w, s.d, l, r);
      o.b(0, 4.4, s.d / 2 + 1.53, 16, 0.56, 4, iron);
    }
    for (let i of [-1, 1])
      for (let j = 0; j < 4; j++) tree(o, i * (s.w * 0.5 + 4), j * 6 - 7, 5 + Math.min(b.age, 5), j, l);
    o.pad(0, 0.21, s.d * 0.5 + 7, 8, 14, concrete, M.stone, 1, 2);
  });
}
function dismantle(g, p, Q, w, l) {
  let cnt = Q('remove'),
    k = cnt.done,
    renew = p.mode === 'renew',
    n = p.previous?.floors || 1;
  let old = projectSite({ x: 0, z: 0 }, p.previous?.kind || p.kind);
  let H = old.floorH * n,
    W = old.w,
    D = old.d;
  for (let i = 0; i < 12; i++) {
    let x = W * (0.4583 - (i % 4) / 4),
      z = ((1 - floor(i / 4)) * D) / 3;
    if (i < k) {
      if (Q('haul').done * 2 <= i)
        for (let j = 0; j < 7; j++)
          g.shape(
            'bucket',
            x + cos(j * 5) * 3,
            0.58,
            z + sin(j * 3) * 3,
            2.2,
            1 + j * 0.17,
            2.6,
            0x85786a,
            M.stone
          );
      continue;
    }
    let h = H * (i === k ? 1 - smooth(cnt.frac) * 0.98 : 1);
    let mat = Q('strip').done > i * 0.66 && Q('replace').done <= i * 0.66 ? M.brick : renew ? M.apt : M.loft;
    g.b(
      x,
      0.17 + h / 2,
      z,
      W / 4 - 0.04,
      h,
      D / 3 - 0.05,
      Q('coat').done > i * 0.66 ? 0xf6dfbe : 0xb09684,
      mat,
      1,
      Math.max(0.5, n / 4)
    );
    g.b(x, h + 0.36, z, W / 4, 0.37, D / 3, Q('reroof').done > i * 0.66 ? iron : 0x76706b, M.roof, 2, 2);
  }
  if (renew) {
    for (let i of [-1, 1])
      for (let y = 1; y < H; y += 3) {
        g.b(0, y, i * (D / 2 + 1.23), W, 0.12, 1.42, lumber);
        for (let x = -W / 2; x <= W / 2; x += 4) {
          g.b(x, y + 0.76, i * (D / 2 + 1.84), 0.12, 3.05, 0.12, silver);
          g.beam([x, y, i * (D / 2 + 1.84)], [x + 4, y + 3, i * (D / 2 + 1.84)], 0.084, iron);
        }
      }
  }
  if (!renew && cnt.phase === 'working') {
    let x = W * (0.4583 - (k % 4) / 4),
      z = ((1 - floor(k / 4)) * D) / 3;
    vehicle(g, 'Tracked excavator', x, z + 7, -PI / 2, w.anim, l);
    for (let j = 0; j < 29; j++) {
      let t = mod(w.real * 1.61 + j * 0.53, 1);
      g.b(x + sin(j * 56) * t * 4, 0.81 + 7 * (1 - t * t), z + cos(j * 2) * t * 4, 0.44, 0.42, 0.45, concrete);
    }
  }
}
function fence(g, x, z, w, d, l, H) {
  for (let i = 0; i < 4; i++)
    g.local(x, z, (i * PI) / 2, (o) => {
      let W = i % 2 ? d : w,
        Z = (i % 2 ? w : d) * 0.5;
      if (!i) {
        for (let j of [-1, 1])
          o.b(j * (W / 4 + 2.6), 1.26, Z, W * 0.5 - 5.2, 2.17, 0.1, 0x365162, M.metal, 4, 0.7);
      } else o.b(0, 1.26, Z, W, 2.17, 0.1, 0x375462, M.metal, 6, 0.7);
      if (l)
        for (let a = -W * 0.5; a <= W * 0.5; a += 4.5)
          if (i || abs(a) > 5.2) o.b(a, 1.36, Z, 0.103, 2.5, 0.19, silver);
    });
  decal(g, x - 10, 1.5, z + d * 0.5 + 0.08, 6.6, 1.35, M.sign, 7);
  decal(g, x + 10, 1.5, z + d * 0.5 + 0.08, 6.6, 1.35, M.logo, 1);
  if (l) for (let i = -3; i <= 3; i++) cone(g, x + i * 1.52, z + d * 0.5 + 1.07);
}
function logistics(g, p, Q, w, l, inspect) {
  let home = p.kind === 'home',
    green = isGreen(p.kind),
    { w: W, d: D, floorH: h } = p.site,
    base = home ? 15 : 34,
    depth = home ? 16 : 34;
  if (l && !green) {
    let soil = 0x967752;
    for (let j of [-1, 1]) {
      g.pad(j * 0.95, 0.251, depth - 5.8, 0.39, 11.72, soil, M.soil, 1, 3);
      g.pad(j * (base - 4.13), 0.25, 1, 1.2, depth * 1.63, soil, M.dirt, 1, 9);
      if (!home) {
        for (let n = 0; n < 3; n++) g.b(j * 26, 0.42 + n * 0.32, 4, 6.4, 0.31, 1.86, lumber, M.wood);
        for (let i = 0; i < 6; i++)
          g.rod(
            [j * 23, 0.52 + (i % 2) * 0.32, 8 + 0.36 * floor(i / 2)],
            [j * 28, 0.52 + (i % 2) * 0.32, 8 + 0.36 * floor(i / 2)],
            0.34,
            silver
          );
        for (let k = 0; k < 6; k++)
          g.ball(
            j * (base - 6) + cos(k * 2.4) * 1.3,
            0.44,
            -28 + sin(k * 2.4) * 1.29,
            3 + k * 0.36,
            1.4 + k * 0.14,
            2.49,
            0x8d6a48,
            M.dirt
          );
      }
    }
    let count = Q('clear').n - Q('clear').done;
    for (let i = 0; i < count; i++)
      g.ball(W * (i / 8 - 0.43), 0.34, -0.13 * D, 3.55, 1.98, 5.15, 0x84603b, M.dirt);
    if (!home && (w.clock >= 18.5 || w.clock < 6)) {
      for (let s of [-1, 1]) {
        g.cyl(s * 25, 3.9, 20, 0.17, 7.8, iron);
        g.b(s * 25, 7.82, 20, 2.8, 0.93, 0.55, 0xffe7a3, M.light);
      }
    }
  }
  if (!green) {
    fence(g, 0, 0, base * 2, depth * 2, l);
    if (!home) {
      for (let z of [-20, -13]) {
        g.b(27, 1.72, z, 9.82, 3.07, 5.11, 0xd8d5c9, M.metal, 3, 1);
        g.b(27, 3.33, z, 10, 0.19, 5.46, 0xb7b6b0);
        for (let x = 24; x < 32; x += 2.43) g.b(x, 1.88, z + 2.56, 1.33, 1.22, 0.11, glass, M.glass);
      }
      for (let i = 0; i < 3; i++) {
        g.b(-27 + i * 2, 1.42, 28, 1.68, 2.55, 1.64, blue, M.metal);
        g.b(-27 + i * 2, 2.8, 28, 1.76, 0.23, 1.7, white);
      }
      for (let j of [-1, 1]) {
        g.b(-26, 1.4, j * 17, 10, 2.53, 3.14, j === 1 ? orange : blue, M.metal, 3, 1);
        for (let i = 0; i < 5; i++) g.b(-24, 0.48 + i * 0.24, -10, 8, 0.22, 0.72, steel);
      }
      g.b(23, 1.1, 25, 5.81, 1.91, 2.52, 0x3c664d, M.metal);
    }
    if (home && Q('truss').done) {
      for (let s of [-1, 1])
        g.beam([2 + s * 0.42, 0.1, 8], [2 + s * 0.42, h * p.floors + 0.65, 5.5], 0.109, silver);
      for (let j = 0; j < 16; j++) {
        let t = j / 16;
        g.b(2, mix(0.2, h * p.floors + 0.57, t), 8 - 2.5 * t, 0.86, 0.07, 0.07, silver);
      }
    }
  }
  let live = current(p);
  for (let i = 0; i < live.length; i++) {
    let t = live[i],
      k = t.key,
      level = t.level,
      Y = level ? (level - 1) * h + 0.74 : 0.29;
    let travel = t.phase === 'transit' || t.phase === 'dispatch',
      delivery = t.phase === 'transit',
      m = t.machine;
    let slot = home ? 11.8 : 28.4,
      z = home ? 11 - i * 7 : 27 - i * 6.6;
    if (t.stock > 0) {
      let n = Math.min(9, t.stock),
        col =
          {
            Lumber: lumber,
            Plywood: 0xb79972,
            Steel: steel,
            Pipes: silver,
            Shingles: iron,
            Concrete: concrete,
            Trees: 0x6b8739,
            Cable: amber,
          }[t.material] || 0xdac8a1;
      for (let j = 0; j < n; j++)
        g.b(home ? -10 : -8, 0.41 + j * 0.158, z, m === 'Tower crane' ? 9.6 : 3.2, 0.15, 1.54, col);
      g.b(home ? -10 : -8, 0.29, z, 3.82, 0.21, 1.81, lumber);
    }
    if (travel || (t.phase === 'working' && t.workers)) {
      let v = delivery
        ? t.material === 'Concrete'
          ? 'Concrete mixer'
          : t.material === 'Trees'
            ? 'Landscape truck'
            : t.material === 'Steel'
              ? 'Flatbed'
              : t.material === 'Soil'
                ? 'Dump truck'
                : t.material === 'Crane sections'
                  ? 'Lowboy'
                  : t.material === 'Light poles'
                    ? 'Equipment trailer'
                    : 'Box truck'
        : m || 'Pickup';
      let pos = travel ? clamp(t.arrive / (t.transit || 1)) : 0;
      let x = home ? slot : slot * 0.52,
        Z = z + pos * (home ? 21 : 18);
      if (travel) {
        x = mix(x, 0, smooth(pos * 2));
        Z = mix(z, depth + 8, smooth(pos));
        vehicle(g, v, x, Z, -PI / 2, w.drive, l, i, false, 0.25, t.trade);
      } else if (v !== 'Tower crane' && k !== 'remove') {
        let grading = ['clear', 'dig', 'soil', 'turf', 'paths', 'gravel', 'line'].includes(k);
        if (grading) {
          x = (amount(t) - 0.5) * (green ? 62 : W);
          Z = green ? 11 : 0;
        } else if (/pump|crane|lift/i.test(v)) {
          x = home ? 10 : W / 2 + 4.87;
          Z = 1;
        }
        let nozzle = v === 'Concrete pump' ? [x + 2, Y + 2.4, ((t.done % 3) - 1) * D * 0.29] : null;
        vehicle(g, v, x, Z, grading ? 0 : PI, w.drive, l, i, false, 0.26, t.trade, nozzle);
      }
    }
    if (t.phase !== 'working') continue;
    if (t.machine === 'Tower crane' && l && t.workers > 2) {
      vehicle(g, 'Flatbed', -7, D / 2 + 6, 0, 0, l, 1, false, 0.24, 3);
      vehicle(g, 'Forklift', 15, 24, PI, w.drive, l, 2, false, 0.25);
      for (let n = 0; n < 2; n++)
        person(
          g,
          -11 + n * 5,
          0.31,
          D / 2 + 8.2,
          -PI / 2,
          w.anim + n,
          n + 7,
          true,
          l,
          n === 0 ? 'guide' : 'work'
        );
    }
    for (
      let j = 0;
      j < t.workers - (t.machine === 'Tower crane' && l && t.workers > 2 ? Math.min(2, t.workers - 1) : 0);
      j++
    ) {
      let s = j % 2 ? 1 : -1,
        x = (j * 0.18 - 0.31) * W,
        zz = D * 0.5 + 1.7,
        y = 0.31,
        job = 'work',
        a = PI;
      if (level) {
        zz = ((j % 2) - 0.41) * D * 0.67;
        y = Y;
        if (k === 'columns' || k === 'beams') {
          let v = towerMember(p.site, k, level, t.done);
          x = clamp(v[0] + s * (0.84 + floor(j / 2) * 1.71), -W * 0.47, W * 0.47);
          zz = clamp(v[2] + s * 1.13, -D * 0.46, D * 0.46);
        }
        if (k === 'glaze') {
          zz = D * 0.46;
          a = PI / 2;
        }
        if (abs(x) < 5.1 && abs(zz) < 5.3) zz = 5.71 * s;
        if (k === 'beams' || k === 'columns') {
          if (j === 0) {
            job = 'guide';
            a = -PI * 0.5;
          } else if (j === 1 || j === 4) job = 'kneel';
          if (j >= 4) {
            x = (j === 4 ? 1 : -1) * W * 0.34;
            zz = 2.55;
            job = 'guide';
          }
          if (j === 2) {
            x = -W * 0.36 + mod(w.anim * 1.2, 9);
            zz = 7.02;
            job = 'carry';
            a = 0;
          }
        }
        if (home) y += 0.19;
      } else if (['roof', 'cap', 'felt', 'shingles', 'truss', 'plantroom'].includes(k)) {
        y = p.floors * h + 0.84;
        if (home) {
          let f = (amount(t) * 2) % 1;
          x = clamp(W * 0.5 * (1 - f) + j * 0.36, 0.51, W * 0.48) * (amount(t) < 0.5 ? -1 : 1);
          y += 3.12 * (1 - abs(x) / (W * 0.55)) + 0.14;
          zz = D * (j * 0.26 - 0.35);
          job = j === 1 ? 'work' : 'roof';
          a = j === 1 ? PI / 2 : 0;
        } else zz = 3;
      } else if (green) {
        x = (amount(t) - 0.5) * 60 + s * 2;
        zz = 7 + j * 1.36;
      }
      if (j === 2 && !level && !green && y < 1) {
        let t0 = mod(w.anim * 0.08 + i * 0.3, 1);
        x = -5 + 8 * t0;
        zz = depth - 4;
        a = 0;
        job = 'carry';
      }
      person(g, x, y, zz, a, w.anim + j, j + t.trade, true, l, job, t.material);
    }
  }
  if (inspect === 'Services') {
    for (let j = 0; j < 3; j++)
      g.rod([-W / 2, 0.52, -5 + j], [W / 2, 0.52, -5 + j], 0.48, [blue, orange, 0x4aae8c][j]);
  }
}
function site(g, b, w, l, inspect) {
  let p = b.project,
    s = p.site,
    Q = packageMap(p);
  g.frame(s.x, s.z);
  if (isStreet(p.kind)) {
    roadWork(g, p, Q, w, l, inspect);
    return;
  }
  let home = p.kind === 'home',
    W = s.w,
    D = s.d;
  g.pad(0, 0.214, 0, home ? 30 : 68, home ? 32 : 68, 0xb18e67, M.dirt, 6, 6);
  if (p.mode === 'renew' || (p.mode === 'demolish' && Q('haul').done < 6)) dismantle(g, p, Q, w, l);
  else if (isGreen(p.kind)) greenWork(g, p, Q, w, l);
  else {
    for (let i = 0; i < Q('clear').done; i++) g.pad(W * (i / 8 - 0.4375), 0.228, 0, W / 8, D, 0x96724e, M.soil);
    for (let i = 0; i < Q('dig').done; i++) g.pad(W * (i / 8 - 0.4375), 0.232, 0, W / 8, D, 0x5a4432, M.dirt);
    if (!Q('cure').done) {
      for (let i = 0; i < Q('piles').done; i++)
        g.cyl((((i % 4) - 1.5) * W) / 3, 0.51, (floor(i / 4) - 1) * D * 0.5, 0.84, 0.7, iron);
      if (Q('forms').done) parapet(g, 0, 0.21, 0, W, D, lumber, 0.47);
      for (let i = 0; i < Q('pipe').done; i++) g.rod([-W / 2, 0.43, i - 2], [W / 2, 0.43, i - 2], 0.31, blue);
      for (let i = 0; i < Q('rebar').done; i++) {
        g.b(((i - 4.5) * W) / 10, 0.52, 0, 0.082, 0.082, D, steel);
        g.b(0, 0.51, ((i - 4.5) * D) / 10, W, 0.083, 0.083, steel);
      }
    }
    for (let i = 0; i < Q('slab').done; i++)
      g.b(W * (i / 8 - 0.4375), 0.43, 0, W / 8, 0.41, D, concrete, M.stone, 1, 3);
    if (home) houseWork(g, p, Q, l, inspect);
    else towerWork(g, p, Q, w, l, inspect);
    for (let j = 0; j < Q('backfill').done; j++)
      g.pad(((j - 2) * W) / 5, 0.27, -D / 2 - 1, W / 5, 1.92, 0x977957, M.dirt);
    if (Q('drive').done) g.pad(0, 0.36, D / 2 + 4, 8 * amount(Q('drive')), 8, white, M.stone);
    for (let i = 0; i < Q('plant').done; i++)
      tree(g, (W * 0.5 + 3) * (i % 2 ? 1 : -1), floor(i / 2) * 4 - 6, 6, i, l);
  }
  logistics(g, p, Q, w, l, inspect);
}
function movingScene(g, w, v, selected, layer) {
  g.reset();
  let night = w.clock < 6 || w.clock >= 18.5,
    c = w.config;
  for (let b of w.blocks) {
    let s = b.project?.site,
      D = len(b.x - w.cam.x, b.z - w.cam.z),
      area = D / Math.min(w.cam.zoom, 6);
    if (s && v.sees(s.x, s.z, 82, b.project.floors * 4 + 40))
      site(g, b, w, area < 94 * c.detail ? 2 : area < 250 * c.detail ? 1 : 0, selected === b.id ? layer : '');
    if (area > 340 || !v.sees(b.x, b.z, 77, 19) || D > 610) continue;
    g.frame(b.x, b.z);
    let green = signal(b.i, b.j, w.drive) < 11;
    for (let j of [1, -1]) g.b(45 * j, 5.56, 39 * j, 0.43, 0.43, 0.49, green ? 0x4afb89 : 0xff3014, M.light);
    let park = isGreen(b.kind) && !s,
      people = Math.min(19, floor((park ? 10 * c.recreation : 5) * c.pedestrians * (night ? 0.22 : 1)));
    for (let i = 0; i < people; i++) {
      let a = PI * 0.5 * (i % 4),
        x = mod(w.anim * (1 + i * 0.08) + i * 34 + (b.seed % 83), 92) - 46,
        z = park && i > 4 ? 1 : 39.44;
      if (x > 40 && signal(b.i, b.j, w.drive) > 11) x = 40;
      if (s && s.z === b.z + 40 && i % 4 === 0) z = 37;
      let X = x * cos(a) - z * sin(a),
        Z = x * sin(a) + z * cos(a);
      person(g, X, 0.21, Z, a, w.anim + i, i, false, area < 70 * c.people ? 1 : 0);
    }
  }
  g.frame(0, 0);
  for (let a of w.cars)
    if (a.active) {
      let [x, z, yaw] = carPose(a);
      if (!v.sees(x, z, 9, 5)) continue;
      let d = len(x - w.cam.x, z - w.cam.z) / Math.min(5, w.cam.zoom);

      vehicle(
        g,
        a.model,
        x,
        z,
        yaw,
        a.s,
        d < 45 * c.vehicles ? 3 : d < 110 * c.vehicles ? 2 : d < 230 * c.vehicles ? 1 : 0,
        a.seed,
        night,
        0.069
      );
    }
  return g;
}
