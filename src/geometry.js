'use strict';
// Right-handed coordinates, in metres. Geometry is instanced with a 3-column
// basis, translation, surface ID, repeat, tint and ambient visibility.
const PI = Math.PI,
  TAU = PI * 2,
  sin = Math.sin,
  cos = Math.cos,
  abs = Math.abs,
  floor = Math.floor,
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t)),
  mod = (x, m) => ((x % m) + m) % m,
  angle = (a) => mod(a + PI, TAU) - PI,
  len = Math.hypot,
  pick = (r, a) => a[floor(r() * a.length)];
function hash(s) {
  let h = 2166136261;
  for (let c of String(s)) h = Math.imul(h ^ c.charCodeAt(), 16777619);
  return h >>> 0;
}
function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function unit(a) {
  let l = len(...a) || 1;
  return a.map((x) => x / l);
}
function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
function axis(a, b) {
  return b.map((x, i) => x - a[i]);
}
const scale = (v, n) => v.map((x) => x * n),
  plus = (a, b) => a.map((x, i) => x + b[i]),
  along = (p, v, t) => plus(p, scale(v, t)),
  lerp3 = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const meshData = {};
function mesh(name, build) {
  const a = [],
    idx = [];
  function face(p, n, uv) {
    let i = a.length / 8;
    let norm = n || unit(cross(axis(p[0], p[1]), axis(p[0], p[2])));
    for (let j = 0; j < p.length; j++)
      a.push(
        ...p[j],
        ...(Array.isArray(norm[0]) ? norm[j] : norm),
        ...(uv || [
          [0, 1],
          [1, 1],
          [1, 0],
          [0, 0],
        ])[j]
      );
    for (let j = 2; j < p.length; j++) idx.push(i, i + j - 1, i + j);
  }
  build(face);
  meshData[name] = { v: new Float32Array(a), i: new Uint16Array(idx) };
}
function prism(name, path, shrink = 1) {
  mesh(name, (f) => {
    let edge = (j, k) => [path[j][0], path[j][1], k * 0.5 * mix(1, shrink, path[j][1] + 0.5)];
    for (const k of [1, -1]) {
      let p = path.map((_, j) => edge(j, k));
      if (k < 0) p.reverse();
      f(
        p,
        [0, 0, k],
        p.map(([x, y]) => [x + 0.5, 0.5 - y])
      );
    }
    for (let j = 0; j < path.length; j++) {
      let n = (j + 1) % path.length;
      f(
        [edge(j, -1), edge(n, -1), edge(n, 1), edge(j, 1)],
        null,
        j === 3
          ? [
              [0, 0],
              [0, 1],
              [1, 1],
              [1, 0],
            ]
          : [
              [1, 1],
              [1, 0],
              [0, 0],
              [0, 1],
            ]
      );
    }
  });
}
prism('box', [
  [-0.5, -0.5],
  [0.5, -0.5],
  [0.5, 0.5],
  [-0.5, 0.5],
]);
prism('gable', [
  [-0.5, -0.5],
  [0.5, -0.5],
  [0, 0.5],
]);
prism(
  'hood',
  [
    [-0.48, -0.5],
    [0.48, -0.5],
    [0.5, 0.04],
    [0.44, 0.34],
    [-0.38, 0.5],
    [-0.5, 0.21],
  ],
  0.95
);
prism(
  'cab',
  [
    [-0.5, -0.5],
    [0.5, -0.5],
    [0.19, 0.39],
    [0.09, 0.5],
    [-0.26, 0.48],
    [-0.37, 0.28],
  ],
  0.84
);
prism(
  'van',
  [
    [-0.5, -0.5],
    [0.5, -0.5],
    [0.49, -0.14],
    [0.36, 0.31],
    [0.3, 0.49],
    [-0.46, 0.5],
    [-0.5, 0.41],
  ],
  0.94
);
prism('bucket', [
  [-0.5, 0.5],
  [-0.46, -0.25],
  [-0.25, -0.5],
  [0.5, -0.44],
  [0.13, 0.26],
]);
prism(
  'trunk',
  [
    [-0.5, -0.5],
    [0.5, -0.5],
    [0.33, 0.5],
    [-0.33, 0.5],
  ],
  0.72
);
mesh('card', (f) => {
  let p = [
    [-0.5, -0.5, 0],
    [0.5, -0.5, 0],
    [0.5, 0.5, 0],
    [-0.5, 0.5, 0],
  ];
  f(p);
  f([p[1], p[0], p[3], p[2]]);
});
mesh('plane', (f) =>
  f([
    [-0.5, 0, 0.5],
    [0.5, 0, 0.5],
    [0.5, 0, -0.5],
    [-0.5, 0, -0.5],
  ])
);
mesh('sky', (f) =>
  f([
    [-1, -1, 0],
    [1, -1, 0],
    [1, 1, 0],
    [-1, 1, 0],
  ])
);
function lathe(name, steps, section, flat = false) {
  mesh(name, (f) => {
    let p = (j, i) => [
      cos((i * TAU) / steps) * section[j][0],
      section[j][1],
      sin((i * TAU) / steps) * section[j][0],
    ];
    let n = (j, i) => unit([cos((i * TAU) / steps), section[j][2] || 0, sin((i * TAU) / steps)]);
    for (let j = 0; j < section.length - 1; j++)
      for (let i = 0; i < steps; i++) {
        let cap = section[j][1] === section[j + 1][1],
          v = j / (section.length - 1);
        f(
          [p(j, i), p(j + 1, i), p(j + 1, i + 1), p(j, i + 1)],
          cap ? [0, j === 0 ? -1 : 1, 0] : flat ? null : [n(j, i), n(j + 1, i), n(j + 1, i + 1), n(j, i + 1)],
          [
            [i / steps, 1 - v],
            [i / steps, 1 - v - 1 / (section.length - 1)],
            [(i + 1) / steps, 1 - v - 1 / (section.length - 1)],
            [(i + 1) / steps, 1 - v],
          ]
        );
      }
  });
}
lathe('pipe', 10, [
  [0, -0.5],
  [0.5, -0.5],
  [0.5, 0.5],
  [0, 0.5],
]);
lathe('cone', 9, [
  [0, -0.5],
  [0.5, -0.5],
  [0.09, 0.5],
  [0, 0.5],
]);
lathe('orb', 9, [
  [0, -0.5, -8],
  [0.3, -0.4, -1.3],
  [0.48, -0.15, -0.3],
  [0.48, 0.15, 0.3],
  [0.3, 0.4, 1.3],
  [0, 0.5, 8],
]);
lathe('drum', 14, [
  [0, -0.5],
  [0.32, -0.5],
  [0.5, -0.21],
  [0.49, 0.1],
  [0.22, 0.5],
  [0, 0.5],
]);
lathe(
  'round',
  24,
  [
    [0, -0.5],
    [0.5, -0.5],
    [0.5, 0.5],
    [0, 0.5],
  ],
  true
);
const M = {
  plain: 0,
  stone: 1,
  road: 2,
  grass: 3,
  dirt: 4,
  roof: 5,
  brick: 6,
  metal: 7,
  wood: 8,
  glass: 9,
  lit: 10,
  light: 11,
  river: 12,
  leaf: 13,
  leaf2: 14,
  pine: 15,
  girder: 16,
  fence: 17,
  grid: 18,
  pitch: 19,
  ball: 20,
  noise: 21,
  sign: 22,
  plate: 23,
  siding: 24,
  solar: 25,
  garage: 26,
  wall: 27,
  office: 28,
  blue: 29,
  loft: 30,
  hotel: 31,
  brickwall: 32,
  apt: 33,
  gridwall: 34,
  condo: 35,
  shop: 36,
  house: 37,
  trees: 38,
  logo: 39,
  treeLine: 40,
  soil: 41,
  band: 42,
  service: 43,
};
const MATLEN = 20;
class Group {
  constructor(x = 0, z = 0, r = 40) {
    this.x = x;
    this.z = z;
    this.r = r;
    this.data = {};
    this.reset();
  }
  reset() {
    this.n = 0;
    this.X = this.Z = this.Y = this.a = this.s = 0;
    this.c = 1;
    this.fade = 1;
    this.tint = null;
    for (let k in this.data) this.data[k].n = 0;
    return this;
  }
  frame(x, z, a = 0, y = 0) {
    this.X = x;
    this.Z = z;
    this.Y = y;
    this.c = cos(a);
    this.s = sin(a);
    this.a = a;
    return this;
  }
  local(x, z, a, fn, y = 0) {
    let { X, Z, Y, c, s, a: t } = this;
    this.frame(X + x * c - z * s, Z + x * s + z * c, t + a, Y + y);
    fn(this);
    this.frame(X, Z, t, Y);
  }
  put(shape, x, y, z, A, B, C, color, mat = 0, u = 1, v = 1, ao = 1) {
    let buf = (this.data[shape] ??= { a: new Float32Array(MATLEN * 24), n: 0 });
    let i = buf.n,
      a = buf.a,
      c = this.c,
      s = this.s;
    if (i + MATLEN > a.length) {
      let t = new Float32Array(a.length * 2);
      t.set(a);
      a = buf.a = t;
    }
    buf.n += MATLEN;
    this.n++;
    a[i++] = A[0] * c - A[2] * s;
    a[i++] = A[1];
    a[i++] = A[0] * s + A[2] * c;
    a[i++] = u;
    a[i++] = B[0] * c - B[2] * s;
    a[i++] = B[1];
    a[i++] = B[0] * s + B[2] * c;
    a[i++] = v;
    a[i++] = C[0] * c - C[2] * s;
    a[i++] = C[1];
    a[i++] = C[0] * s + C[2] * c;
    a[i++] = mat;
    a[i++] = this.X + x * c - z * s;
    a[i++] = y + this.Y;
    a[i++] = this.Z + x * s + z * c;
    a[i++] = mod(x * 7.171 + z * 17.41 + this.X * 0.19 + this.Z * 0.3 + y * 1.29, 41);
    let col = this.tint ?? color;
    a[i++] = ((col >> 16) & 255) / 255;
    a[i++] = ((col >> 8) & 255) / 255;
    a[i++] = (col & 255) / 255;
    a[i] = ao * this.fade;
  }
  shape(sh, x, y, z, w, h, d, col, mat, u, v, ao) {
    this.put(sh, x, y, z, [w, 0, 0], [0, h, 0], [0, 0, d], col, mat, u, v, ao);
  }
  b(x, y, z, w, h, d, col, mat = 0, u = 1, v = 1, ao = 1) {
    this.shape('box', x, y, z, w, h, d, col, mat, u, v, ao);
  }
  pad(x, y, z, w, d, col, mat = 0, u = 1, v = 1, ao = 1) {
    this.shape('plane', x, y, z, w, 1, d, col, mat, u, v, ao);
  }
  cyl(x, y, z, w, h, col, mat = 0) {
    this.shape('pipe', x, y, z, w, h, w, col, mat);
  }
  ball(x, y, z, w, h, d, col, mat = 0) {
    this.shape('orb', x, y, z, w, h, d, col, mat);
  }
  beam(a, b, w, col, d = w, m = 0, sh = 'box', u = 1, v = 1) {
    let B = axis(a, b);
    if (len(...B) < 0.0001) return;
    let A = unit(cross(B, abs(B[2]) < 0.99 * len(...B) ? [0, 0, 1] : [1, 0, 0]));
    this.put(sh, ...lerp3(a, b, 0.5), scale(A, w), B, scale(unit(cross(A, B)), d), col, m, u, v);
  }
  rod(a, b, w, col, sh = 'pipe', mat = 0) {
    this.beam(a, b, w, col, w, mat, sh);
  }
}
// Camera basis and projection are shared by the renderer, picker and LOD pass.
function viewOf(cam, aspect) {
  let { x, y, z, yaw, pitch, zoom } = cam,
    ct = cos(pitch),
    st = sin(pitch),
    R = [cos(yaw), 0, sin(yaw)],
    F = [sin(yaw) * ct, st, -cos(yaw) * ct],
    U = cross(R, F),
    t = Math.tan((cam.fov * PI) / 360) / zoom;
  let eye = [x, y, z],
    tx = t * aspect;
  return {
    R,
    U,
    F,
    eye,
    t,
    tx,
    project(p) {
      let q = axis(eye, p),
        d = dot(F, q);
      return [dot(R, q) / (tx * d), dot(U, q) / (t * d), d];
    },
    ray(nx, ny) {
      return unit(along(along(F, R, nx * tx), U, ny * t));
    },
    sees(x, z, r = 50, h = 150) {
      let dx = x - eye[0],
        dz = z - eye[2],
        depth = dx * sin(yaw) - dz * cos(yaw);
      let far = depth * ct + Math.max(-y * st, (h - y) * st) + r;
      return (
        far > 0 &&
        abs(dx * R[0] + dz * R[2]) < far * tx + r &&
        -depth * st - y * ct - r < far * t &&
        -depth * st + (h - y) * ct + r > -far * t
      );
    },
  };
}
