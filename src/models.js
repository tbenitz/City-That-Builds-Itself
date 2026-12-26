'use strict';
const tire = 0x242526,
  iron = 0x4a5053,
  silver = 0xbec2bf,
  amber = 0xffae19,
  orange = 0xee5a16,
  blue = 0x246386,
  white = 0xf2f1e9,
  glass = 0x244551,
  lumber = 0xc38c54,
  concrete = 0xb7afa3;
const carPaint = [
  0xc4c6c5, 0xe2e4e2, 0x363a40, 0x21262f, 0xa63e2f, 0xe2e0d9, 0x354d6a, 0x62676b, 0x969794, 0x434750, 0xe5e2d4,
  0xc98f45,
];
function decal(g, x, y, z, w, h, m, i = 0, n = 8, col = white) {
  g.shape('card', x, y, z, w, h, 1, col, m, i, n);
}
function wheel(g, x, y, z, r, t, detail, thick = 0.29) {
  let s = Math.sign(z) || 1;
  g.rod([x, y, z - thick / 2], [x, y, z + thick / 2], r * 2, tire);
  if (detail > 1) {
    g.rod([x, y, z], [x, y, z + s * (thick * 0.5 + 0.024)], r * 1.19, silver);
    g.rod([x, y, z], [x, y, z + s * (thick * 0.5 + 0.041)], r * 0.48, iron);
    if (detail > 2)
      for (let j = 0; j < 5; j++) {
        let a = (j * TAU) / 5 + t / r;
        g.b(
          x + r * 0.44 * cos(a),
          y + r * 0.44 * sin(a),
          z + s * (thick * 0.5 + 0.031),
          r * 0.18,
          r * 0.18,
          0.022,
          iron
        );
      }
  }
}
function wheels(g, axles, track, r, t, detail) {
  for (let i of [-1, 1]) for (let x of axles) wheel(g, x, r, i * track, r, t, detail);
}
function passenger(g, type, seed, t, detail, night) {
  let paint = carPaint[seed % carPaint.length],
    tall = type === 'SUV',
    pickup = type === 'Pickup';
  let l = pickup ? 5.35 : tall ? 4.85 : 4.46,
    w = tall ? 1.94 : 1.84,
    h = tall || pickup ? 1.8 : 1.47;
  g.shape('hood', 0, 0.72, 0, l, 0.84, w, paint);
  g.shape(
    'cab',
    pickup ? 0.37 : -0.14,
    1.03 + (h - 1.03) * 0.5,
    0,
    pickup ? 2.32 : l * 0.68,
    h - 1.03,
    w * 0.95,
    glass,
    M.glass
  );
  g.b(pickup ? 0.2 : -0.34, h - 0.04, 0, pickup ? 1.45 : l * 0.34, 0.096, w * 0.78, paint);
  if (detail) {
    wheels(g, [-l * 0.305, l * 0.305], w * 0.44, tall || pickup ? 0.39 : 0.34, t, detail);
    g.b(l * 0.488, 0.65, 0, 0.085, 0.27, 1.12, tire);
    if (pickup) g.pad(-1.64, 1.13, 0, 1.72, 1.52, iron);
    for (let i of [-1, 1]) {
      g.b(l * 0.486, 0.79, i * 0.69, 0.09, 0.16, 0.39, white, night ? M.light : 0);
      g.b(-l * 0.49, 0.77, i * 0.7, 0.06, 0.21, 0.34, 0xc42c14, M.light);
      if (detail > 1) {
        g.b(-0.27, 1.13, i * w * 0.44, 0.12, h * 0.44, 0.1, paint);
        g.b(0.87, 1.15, i * w * 0.532, 0.23, 0.12, 0.23, paint);
        g.b(0.13, 0.93, i * w * 0.499, 0.27, 0.05, 0.035, silver);
        g.b(0, 0.32, i * w * 0.49, l * 0.52, 0.12, 0.07, iron);
      }
    }
  }
}
const vanKinds = ['Electrical van', 'Plumbing van', 'HVAC van', 'Cargo van', 'Roof van', 'Service van'];
function van(g, type, t, d, trade) {
  let k = trade ?? [8, 9, 10, 0, 5, 16][vanKinds.indexOf(type)],
    color = [0x24619a, 0x359077, 0xbc4a27, 0x99472b, 0x265372][k % 5];
  g.shape('van', 0, 1.39, 0, 5.72, 2.16, 2.09, white);
  g.shape('cab', 1.75, 1.81, 0, 1.93, 1.18, 2.11, glass, M.glass);
  g.b(-0.9, 1.6, 0, 3.89, 1.72, 2.12, white);
  g.b(2.79, 0.79, 0, 0.2, 0.4, 1.8, tire);
  wheels(g, [-1.78, 1.86], 0.95, 0.39, t, d);
  for (let i of [-1, 1]) {
    g.b(-0.84, 0.81, i * 1.065, 4.02, 0.25, 0.018, color);
    g.b(2.82, 1, i * 0.82, 0.09, 0.19, 0.37, white, M.light);
    g.b(-2.85, 1.36, 0.91 * i, 0.06, 0.83, 0.19, 0xb81c17);
    if (d > 0) {
      g.local(-0.88, i * 1.075, i < 0 ? PI : 0, (l) => decal(l, 0, 1.63, 0, 3.63, 0.8, M.service, k, 20));
      g.b(1.9, 1.65, i * 1.15, 0.12, 0.29, 0.24, tire);
      g.b(i * 1.55, 2.54, 0, 0.09, 0.13, 2, iron);
      if (k === 9 || k === 10)
        g.rod([-2.49, 2.75, i * 0.4], [1.95, 2.75, i * 0.4], k === 9 ? 0.19 : 0.31, silver);
      else g.b(-0.26, 2.7, i * 0.27, 4.59, 0.11, 0.09, k === 5 ? orange : silver);
    }
  }
  if (d && k !== 9 && k !== 10) for (let i = -2.4; i < 2.1; i += 0.38) g.b(i, 2.7, 0, 0.07, 0.06, 0.57, iron);
}
function tracks(g, x, z, L, t, d, w = 2.1) {
  for (let s of [-1, 1]) {
    let side = z + s * w * 0.5;
    g.b(x, 0.54, side, L, 0.87, 0.55, tire);
    if (d > 0)
      for (let i = 0; i < 5; i++)
        g.rod(
          [x + (i - 2) * L * 0.19, 0.48, side],
          [x + (i - 2) * L * 0.19, 0.48, side + s * 0.308],
          i % 4 === 0 ? 0.71 : 0.48,
          iron
        );
    if (d > 1)
      for (let a = 0; a < 14; a++)
        g.b(x + L * ((a + mod(t * 2, 1)) / 14 - 0.5), 0.94, side, L / 17, 0.12, 0.59, 0x50514f);
  }
}
function operatorCab(g, x, y, z, w = 1.3, h = 1.64, d = 1.24, col = amber) {
  g.b(x, y, z, w, h, d, glass, M.glass);
  g.b(x, y + h * 0.49, z, w + 0.13, 0.14, d + 0.11, col);
  for (let i of [-1, 1])
    for (let j of [-1, 1]) g.b(x + i * w * 0.47, y, z + j * d * 0.49, 0.093, h, 0.087, col);
  g.b(x, y - h * 0.38, z, w + 0.1, h * 0.27, d + 0.07, col);
}
function hydraulic(g, a, b, w = 0.15) {
  g.rod(a, b, w, silver);
  g.rod(a, lerp3(a, b, 0.6), w * 1.61, iron);
}
function excavator(g, type, t, d, goal) {
  let mini = type === 'Mini excavator',
    swing = sin(t * 0.76),
    yellow = mini ? 0xe9802a : amber;
  if (['Wheeled excavator', 'Backhoe'].includes(type)) wheels(g, [-1.15, 1.2], 1.12, 0.69, t, d);
  else tracks(g, 0, 0, mini ? 2.9 : 4.45, 0, d);
  if (type === 'Backhoe') {
    for (let s of [-1, 1]) g.beam([-0.5, 1.5, s], [-3.36, 0.68, s], 0.23, amber);
    g.local(-3.32, 0, PI, (o) => o.shape('bucket', 0, 0.68, 0, 1.13, 1.2, 2.6, iron));
    wheels(g, [-1.25], 1.22, 0.85, t, d);
  }
  g.cyl(0, 1.06, 0, 1.8, 0.45, iron);
  g.local(0, 0, swing * 0.48, (l) => {
    l.b(-0.32, 1.54, 0, mini ? 2.74 : 3.62, 0.83, 2.52, yellow);
    l.b(-1.55, 1.95, 0, 0.97, 0.43, 2.48, iron);
    operatorCab(l, 0.66, 2.48, 0.7, 1.64, 1.68, 1.06, iron);
    let A = [0.68, 1.87, -0.18],
      B = [2.1, 4.06 + sin(t) * 0.77, -0.18],
      C = [3.95 + cos(t) * 0.59, 3.76 + sin(t) * 1.15, -0.18],
      D = [4.14 + cos(t) * 1.82, 1.88 + sin(t) * 1.45, -0.18];
    l.beam(A, B, 0.66, yellow, 0.56);
    l.beam(B, C, 0.64, yellow, 0.5);
    l.beam(C, D, 0.45, yellow, 0.38);
    hydraulic(l, [1.51, 1.34, -0.18], B, 0.16);
    hydraulic(l, [2.29, B[1] + 0.35, -0.18], [C[0] + 0.21, C[1] + 0.41, -0.18]);
    hydraulic(l, [C[0] - 0.29, C[1], -0.18], [D[0] - 0.32, D[1], -0.18]);
    l.shape('bucket', D[0] - 0.06, D[1] - 0.08, -0.18, 1.13, 0.94, 1.21, iron);
    if (sin(t) > 0.3) l.ball(D[0] - 0.15, D[1] + 0.29, -0.18, 0.97, 0.5, 0.93, 0x7f5b39);
    if (d > 1) {
      for (let p of [A, B, C, D]) l.rod([p[0], p[1], -0.55], [p[0], p[1], 0.19], 0.22, 0x333333);
      for (let i = -2; i <= 2; i++) l.b(D[0] + 0.51, D[1] - 0.42, -0.18 + i * 0.23, 0.45, 0.14, 0.13, silver);
      for (let j = 0; j < 6; j++) l.b(-1.77 + 0.15 * j, 1.55, 1.28, 0.07, 0.46, 0.03, iron);
    }
  });
}
function truck(g, type, t, d, trade, target) {
  let dump = type.includes('Dump') || type === 'Articulated hauler',
    mixTruck = type === 'Concrete mixer',
    long = ['Semi', 'Lowboy', 'Equipment trailer'].includes(type),
    m = long ? 6 : 3.86;
  let col = dump
    ? amber
    : mixTruck
      ? white
      : type === 'Landscape truck'
        ? 0x43744a
        : type === 'Moving truck'
          ? orange
          : 0xd7d8cf;
  wheels(g, [-m + 0.41, -m + 1.57, 2.51], 1.05, 0.5, t, d);
  g.b(3.54 - m, 0.79, 0, m * 2.13, 0.48, 2.43, iron);
  g.shape('van', 2.45, 1.89, 0, 2.47, 2.06, 2.47, col);
  g.b(2.48, 2.37, 0, 2.38, 0.83, 2.52, glass, M.glass);
  g.b(2.4, 2.89, 0, 2.4, 0.18, 2.6, col);
  g.b(3.72, 1.22, 0, 0.08, 0.62, 1.42, tire);
  g.b(3.73, 0.85, 0, 0.15, 0.23, 2.56, silver);
  if (d > 0)
    for (let i of [-1, 1]) {
      g.b(3.73, 1.2, i * 0.98, 0.1, 0.26, 0.43, white, M.light);
      g.b(3, 2.35, i * 1.37, 0.14, 0.42, 0.24, tire);
    }
  if (type === 'Lowboy' || type === 'Equipment trailer') {
    let low = type === 'Lowboy',
      len = low ? 9.2 : 6.1;
    g.b(-len / 2, 0.91, 0, len, 0.24, 2.67, low ? amber : blue);
    for (let i of [-1, 1]) {
      g.beam([-len, 0.91, 1.03 * i], [-len - 0.53, 2.48, 1.03 * i], 0.46, iron, 0.35);
      g.b(-len / 2, 1.08, 1.25 * i, len, 0.18, 0.21, iron);
      wheel(g, -len + 1.28, 0.54, 1.16 * i, 0.54, 0, d);
    }
    if (low) {
      for (let j of [-1, 1])
        for (let i = 0; i < 5; i++) {
          let x = -8 + i * 1.48;
          g.beam([x, 1.14, j], [x + 1.48, 2.94, j], 0.13, amber);
          g.b(x, 2.1, j, 0.14, 2, 0.14, amber);
        }
      for (let z of [-1, 1]) for (let y of [1.15, 2.98]) g.b(-4.54, y, z, 7.64, 0.15, 0.15, amber);
    } else for (let i = -1; i <= 1; i++) g.rod([-6.1, 1.48, 0.64 * i], [0.45, 1.48, 0.64 * i], 0.63, silver);
    return;
  }
  if (mixTruck) {
    let a = [-3.58, 2.73, 0],
      b = [0.78, 1.91, 0];
    g.rod(a, b, 2.44, white, 'drum');
    for (let j = 0; j < 3; j++) {
      let v = t * 2 + (j * TAU) / 3;
      g.beam(
        [-2.65, 2.59 + cos(v) * 1.19, sin(v) * 1.19],
        [-0.37, 2.08 + cos(v + 0.5) * 1.16, sin(v + 0.5) * 1.16],
        0.27,
        blue,
        0.31
      );
    }
    g.beam([-3.38, 2.34, 0], [-4.68, 1.02, 0], 0.43, silver);
    return;
  }
  if (dump) {
    if (type === 'Articulated hauler') {
      wheels(g, [-3.11, -1.77, 2.52], 1.27, 0.81, t, d);
      g.b(2.62, 1.63, 0, 2.62, 0.76, 2.82, amber);
      g.b(3.96, 1.54, 0, 0.18, 0.86, 1.37, iron);
    }
    let h = 1.2 + Math.max(0, sin(t * 0.56)) * 1.32;
    g.beam([-3.9, 1.27, 0], [1, h, 0], 0.24, iron, 2.48);
    for (let j of [-1, 1]) {
      g.beam([-3.9, 1.91, j * 1.2], [1, h + 0.64, j * 1.2], 1.34, col, 0.12);
      if (d > 0)
        for (let i = 0; i < 7; i++)
          g.b(-3.7 + i * 0.72, 1.92 + ((h - 1.2) * i) / 7, j * 1.29, 0.095, 1.28, 0.11, 0xa46415);
    }
    g.b(-3.91, 1.91, 0, 0.16, 1.36, 2.54, col);
    g.ball(-1.55, 1.91 + (h - 1.2) * 0.48, 0, 4.41, 1.76, 2.31, 0x826345);
    return;
  }
  if (['Concrete pump', 'Knuckle boom', 'Mobile crane', 'Bucket truck'].includes(type)) {
    g.b(-1.35, 1.49, 0, 4.82, 1.13, 2.46, col);
    for (let i of [-1, 1]) g.b(-1, 0.91, i * 1.64, 0.35, 0.35, 1.72, iron);
    let a = [-1.4, 2.26, 0],
      b = [-2.81, 7.86 + sin(t), 0],
      p = target || [4.71, 4 + sin(t), 1.4];
    g.beam(a, b, 0.46, orange);
    g.beam(b, p, 0.36, orange);
    hydraulic(g, a, lerp3(b, p, 0.25));
    if (type === 'Bucket truck') g.b(...p, 1.3, 1.1, 1.3, white);
    else if (type === 'Mobile crane') {
      g.b(-3.34, 2.19, 0, 1.28, 1.59, 2.44, amber);
      g.beam(b, [5.13, 12, 0], 0.49, amber);
      g.rod([5.13, 12, 0], [5.13, 4.2 + sin(t), 0], 0.073, iron);
      g.b(5.13, 4.2 + sin(t), 0, 0.41, 0.52, 0.41, amber);
    } else g.rod(p, [p[0], p[1] - 1.5, p[2]], 0.15, tire);
    return;
  }
  if (['Box truck', 'Moving truck', 'Semi', 'Bus'].includes(type)) {
    let l = long ? 9.1 : 5.24;
    g.b(1.1 - l / 2, 2.36, 0, l, 2.66, 2.53, white, M.metal);
    for (let i of [-1, 1]) {
      g.b(1 - l / 2, 1.43, 1.28 * i, l, 0.31, 0.03, type === 'Moving truck' ? orange : blue);
      if (type === 'Bus') g.b(-1.36, 2.64, 1.28 * i, l, 0.96, 0.04, glass, M.glass);
    }
  } else {
    g.b(-1.52, 1.06, 0, 5.38, 0.28, 2.61, col);
    for (let j = 0; j < 5; j++)
      if (type === 'Landscape truck') g.ball(-j, 1.75, 0, 1.15, 1.27, 1.83, 0x728541);
      else g.b(-1.5, 1.44, (j - 2) * 0.46, 4.75, 0.48, 0.39, trade === 4 ? lumber : silver);
  }
}
function machine(g, type, t, d) {
  let loader = [
    'Wheel loader',
    'Skid steer',
    'Compact track loader',
    'Bulldozer',
    'Motor grader',
    'Scraper',
    'Trencher',
  ].includes(type);
  let roller = /roller/.test(type),
    lift = /lift|Telehandler|Forklift|crane/.test(type);
  if (type === 'Plate compactor' || type === 'Power trowel') {
    g.b(0, 0.28, 0, 0.83, 0.54, 0.76, amber);
    g.beam([0, 0.35, 0], [-0.8, 1.2, 0], 0.07, iron);
    return;
  }
  if (['Bulldozer', 'Asphalt paver', 'Compact track loader', 'Crawler crane', 'Milling machine'].includes(type))
    tracks(g, 0, 0, 3.9, t, d);
  else wheels(g, roller ? [-1.12] : [-1.1, 1.25], 1.04, 0.65, t, d);
  g.b(0, 1.24, 0, 4.04, 0.83, 2.36, amber);
  operatorCab(g, -0.49, 2.43, 0, 1.68, 1.85, 1.81);
  if (loader) {
    let x = type === 'Motor grader' ? 3.7 : 2.7,
      y = 0.58 + Math.max(0, sin(t)) * +(type !== 'Bulldozer') * 1.7;
    for (let j of [-1, 1]) {
      g.beam([-0.23, 1.54, j * 1.16], [x, y, j * 1.2], 0.25, amber);
      hydraulic(g, [1.16, 1.63, j * 1.06], [x, y + 0.2, j * 1.2]);
    }
    if (type === 'Scraper') {
      g.b(3.7, 1, 0, 3.51, 1.68, 3.07, amber);
      g.ball(3.7, 1.78, 0, 3.19, 0.76, 2.86, 0x955f37);
      wheels(g, [4.86], 1.34, 0.68, t, d);
    } else if (type === 'Trencher') g.beam([1.5, 1.45, 0], [3.2, 0, 0], 0.45, iron);
    else if (type === 'Bulldozer' || type === 'Motor grader') {
      g.b(x, 0.68, 0, 0.36, 1.28, 3.37, amber);
      g.b(x + 0.24, 0.15, 0, 0.39, 0.21, 3.5, silver);
      if (type === 'Motor grader') {
        g.b(3.56, 1.61, 0, 4.13, 0.36, 0.61, amber);
        wheels(g, [5.44], 1.31, 0.73, t, d);
      }
    } else g.shape('bucket', x, y, 0, 1.5, 1.18, 2.67, iron);
  } else if (roller) {
    if (type === 'Pneumatic roller') {
      for (let j = -2; j <= 2; j++) wheel(g, 1.42, 0.74, j * 0.56, 0.74, t, d, 0.51);
    } else g.rod([1.38, 0.8, -1.26], [1.38, 0.8, 1.26], 1.58, 0x737476);
  } else if (lift) {
    let y = 3.1 + sin(t * 0.74) * 1.53;
    if (type === 'Rough-terrain crane' || type === 'Crawler crane') {
      let p = [5.5, 9 + y, 0];
      g.beam([-1.7, 1.5, 0], p, 0.66, amber);
      g.beam(p, [5.5, y, 0], 0.058, iron);
      g.b(5.5, y, 0, 0.53, 0.69, 0.5, amber);
      g.b(-1.84, 2.28, 0, 1.57, 1.24, 3.1, iron);
    } else if (type === 'Scissor lift') {
      for (let i of [-1, 1]) g.beam([i * 1.43, 1.66, 0], [-i * 1.43, y + 2, 0], 0.18, silver);
      g.b(0, y + 2, 0, 3.57, 0.32, 2.19, orange);
    } else if (type === 'Telehandler') {
      let boom = [3.8, 1.8 + y, 0];
      g.beam([-1.92, 1.34, 0], boom, 0.51, amber);
      g.b(3.8, boom[1] - 0.64, 0, 0.21, 1.37, 1.45, iron);
      for (let s of [-1, 1]) g.b(4.51, boom[1] - 1.27, 0.57 * s, 1.49, 0.13, 0.13, iron);
    } else if (type === 'Forklift') {
      g.b(2, 2.1, 0, 0.23, 4.2, 1.56, iron);
      for (let z of [-0.56, 0.56]) g.b(2.53, y * 0.42, z, 1.61, 0.14, 0.15, iron);
    } else {
      g.beam([-1.1, 1.5, 0], [4, y + 2, 0], 0.45, amber);
      g.b(4, y + 1.8, 0, 1.12, 1.18, 1.7, white);
    }
  } else {
    g.b(1.71, 1.63, 0, 1.73, 1.23, 2.81, orange);
    g.b(-1.9, 0.34, 0, 1.23, 0.51, 3.28, iron);
    if (type === 'Striping truck') {
      g.cyl(0.76, 2.23, 0, 0.92, 1.23, white);
      g.b(-2, 0.46, 1.22, 0.69, 0.62, 0.29, amber);
      g.b(-2.21, 0.22, 1.37, 0.15, 0.24, 0.11, white);
    }
    if (type === 'Asphalt paver') g.ball(1.83, 2.15, 0, 1.66, 0.55, 2.4, tire);
    if (type === 'Street sweeper' || type === 'Milling machine') g.cyl(2, 0.19, 0, 1.55, 0.37, iron);
    if (type === 'Milling machine') {
      g.beam([1.51, 1.81, 0], [6.54, 3.41, 0], 0.32, iron, 1.36);
      for (let s of [-1, 1]) g.beam([1.51, 1.96, s * 0.7], [6.54, 3.56, s * 0.7], 0.26, amber);
    }
    if (type === 'Street sweeper') for (let s of [-1, 1]) g.cyl(1.87, 0.21, s * 1.34, 1.36, 0.32, iron);
  }
}
function vehicle(g, type, x, z, a, t, detail = 1, seed = 0, night = false, y = 0.15, trade, target) {
  g.local(
    x,
    z,
    a,
    (l) => {
      if (type === 'Bike') {
        wheels(l, [-0.65, 0.65], 0, 0.32, t, 0);
        l.b(0, 0.52, 0, 1.26, 0.16, 0.15, orange);
        person(l, 0, 0.29, 0, 0, t, seed, false, 1, 'ride');
        return;
      }
      if (['Sedan', 'Pickup', 'SUV'].includes(type)) passenger(l, type, seed, t, detail, night);
      else if (vanKinds.includes(type)) van(l, type, t, detail, trade);
      else if (type === 'Skid steer' || type === 'Compact track loader' || type === 'Mini excavator') {
        const compact = new Group();
        if (type === 'Mini excavator') excavator(compact, type, t, detail, target);
        else machine(compact, type, t, detail);
        let f = type === 'Mini excavator' ? 0.66 : 0.65;
        for (let key in compact.data) {
          let block = compact.data[key],
            a = block.a;
          for (let i = 0; i < block.n; i += MATLEN) {
            let v = (k) => [a[i + k] * f, a[i + k + 1] * f, a[i + k + 2] * f];
            l.put(
              key,
              ...v(12),
              v(0),
              v(4),
              v(8),
              Math.round(a[i + 16] * 255) * 65536 +
                Math.round(a[i + 17] * 255) * 256 +
                Math.round(a[i + 18] * 255),
              a[i + 11],
              a[i + 3],
              a[i + 7],
              a[i + 19]
            );
          }
        }
      } else if (/excavator|Backhoe/.test(type)) excavator(l, type, t, detail, target);
      else if (
        /truck|Flatbed|Semi|mixer|pump|hauler|Dump|Mobile crane|Lowboy|Equipment trailer|Bus|Knuckle boom/.test(
          type
        ) &&
        type !== 'Striping truck'
      )
        truck(l, type, t, detail, trade, target);
      else machine(l, type, t, detail);
    },
    y
  );
}
function person(g, x, y, z, a, t, seed, worker, d, action = 'walk', load = '') {
  let h = 0.94 + (seed % 9) * 0.016,
    skin = [0xdb9b72, 0xa36643, 0xe0af88, 0x794930][seed % 4],
    vest = worker ? (seed % 2 ? 0xff7219 : 0xe3ed39) : carPaint[(seed + 5) % 12],
    pants = seed % 2 ? 0x3a4854 : 0x2f3436;
  g.local(
    x,
    z,
    a,
    (l) => {
      let walk = action === 'walk' || action === 'carry',
        phase = t * 5.6 + seed,
        step = walk ? sin(phase) : 0;
      let kneel = action === 'roof' || action === 'kneel',
        reach = action === 'guide';
      let bend = kneel ? 0.43 + 0.15 * sin(phase * 0.45) : 0;
      let lean = walk ? 0.07 : reach ? 0.05 : 0.16 + 0.12 * sin(phase) + bend * 0.63,
        hip = 0.88 * h + abs(step) * 0.035 - bend * 0.76,
        head = hip + 0.75 * h - lean * 0.39;
      if (d < 1) {
        l.b(0, 0.5, 0, 0.28, 1, 0.29, pants);
        l.b(0, 1.19, 0, 0.34, 0.61, 0.46, vest);
        l.b(0, 1.63, 0, 0.29, 0.28, 0.3, worker ? amber : skin);
        return;
      }
      l.beam([0, hip - 0.06, 0], [lean, head - 0.18, 0], 0.31, vest, 0.47, 0, 'trunk');
      l.ball(lean, head, 0, 0.227, 0.29, 0.23, skin);
      if (worker) {
        l.cyl(lean, head + 0.11, 0, 0.35, 0.033, seed % 3 ? amber : white);
        l.ball(lean, head + 0.143, 0, 0.3, 0.17, 0.3, seed % 3 ? amber : white);
        l.b(lean * 0.51, hip + 0.18, 0, 0.34, 0.07, 0.43, white);
        l.b(0, hip, 0, 0.36, 0.086, 0.49, tire);
      } else l.ball(lean - 0.023, head + 0.08, 0, 0.24, 0.16, 0.25, seed % 2 ? 0x48362b : 0x99703d);
      for (let s of [-1, 1]) {
        let f = step * s,
          ankle = [
            f * 0.32 - (kneel && s < 0 ? 0.39 : 0),
            0.113 + Math.max(0, cos(phase) * s) * (walk ? 0.16 : 0),
            s * 0.14,
          ],
          knee = [0.09 + f * 0.19 + bend * 0.52, 0.46 + h * 0.01 - (s < 0 ? bend * 0.66 : 0), s * 0.12];
        l.beam([0, hip, s * 0.115], knee, 0.17, pants, 0.18);
        l.beam(knee, ankle, 0.15, pants, 0.15);
        l.b(ankle[0] + 0.052, ankle[1] - 0.048, s * 0.14, 0.264, 0.139, 0.164, 0x352d26);
        let hand = [
          lean + (walk ? -0.23 * f : 0.37),
          hip + (walk ? -0.02 : 0.16 + 0.21 * sin(phase + s)),
          s * 0.27,
        ];
        if (kneel) hand = [lean + 0.31, 0.28 + 0.117 * sin(phase + s), s * 0.21];
        if (reach) hand = [lean + 0.33, head + 0.17 + 0.22 * sin(phase * 0.4 + s), s * 0.53];
        if (action === 'carry' || action === 'ride') hand = [0.4, hip + 0.14, s * 0.32];
        let elbow = [lean - 0.07 + (walk ? -0.12 * f : 0.24), hip + 0.21 + (reach ? 0.36 : 0), s * 0.302];
        l.rod([lean, head - 0.28, s * 0.192], elbow, 0.137, worker ? 0x535f63 : vest);
        l.rod(elbow, hand, 0.114, worker ? 0x59666a : skin);
        if (d > 1) {
          l.ball(...hand, 0.126, 0.14, 0.12, worker ? iron : skin);
          if (s === 1 && worker && !walk && !reach) {
            l.b(hand[0], hand[1] + 0.123, 0.27, 0.31, 0.14, 0.094, orange);
            l.b(hand[0] + 0.09, hand[1] + 0.06, 0.27, 0.08, 0.19, 0.082, iron);
          }
        }
      }
      if (d > 1 && worker) {
        l.b(lean + 0.094, head + 0.016, 0, 0.073, 0.063, 0.215, 0x273942);
        l.b(0.051, hip - 0.026, 0.232, 0.18, 0.22, 0.12, 0x745438);
        for (let j of [-1, 1])
          l.beam([0.13, hip + 0.06, j * 0.123], [lean + 0.112, head - 0.28, j * 0.116], 0.036, 0xeae7bc, 0.058);
      }
      if (action === 'carry')
        l.b(
          0.42,
          hip + 0.18,
          0,
          0.13,
          load === 'Drywall' ? 0.97 : 0.15,
          1.72,
          load === 'Lumber' ? lumber : white
        );
    },
    y
  );
}
