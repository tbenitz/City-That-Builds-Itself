'use strict';
const brickColors = [0xa46045, 0xbd8264, 0xd1b49a, 0xa58e7d, 0xe5dac6, 0xd0b8a2, 0xf3eddb, 0x8b7770, 0xf3dfc2];
function tree(g, x, z, h, seed = 1, d = 1, y = 0.16) {
  const m = seed % 6 === 0 ? M.pine : seed % 3 === 0 ? M.leaf2 : M.leaf,
    wide = m === M.pine ? h * 0.61 : h * (0.76 + (seed % 5) * 0.058);
  const col = [0xe2edca, 0xc0d4b1, 0xaec791, 0xffefac, 0xcad2a3, 0xc1d397][seed % 6];
  g.local(
    x,
    z,
    seed * 1.71,
    (l) => {
      for (let j = 0; j < (d > 1 ? 3 : 2); j++)
        l.local(0, 0, j * (d > 1 ? PI / 3 : PI / 2), (a) => a.shape('card', 0, h * 0.5, 0, wide, h, 1, col, m));
      if (d > 1) {
        l.cyl(0, h * 0.18, 0, h * 0.034, h * 0.37, 0x594534);
        for (let i = 0; i < 3; i++)
          l.rod(
            [0, h * 0.23, 0],
            [h * 0.18 * cos(i * 2.1), h * 0.53, h * 0.18 * sin(i * 2.1)],
            h * 0.014,
            0x564537
          );
      }
    },
    y
  );
}
function vent(g, x, y, z, w, d, h, fine) {
  g.b(x, y + h * 0.5, z, w, h, d, 0xb4b5ae, M.metal, 1, 0.4);
  g.b(x, y + h + 0.033, z, w + 0.06, 0.085, d + 0.06, 0xe2e2d7);
  if (fine)
    for (let i of [-1, 1])
      g.pad(x + w * 0.24 * i, y + h + 0.088, z, w * 0.44, Math.min(d * 0.92, w * 0.44), 0xbfc2c1, M.plate);
}
function parapet(g, x, y, z, w, d, col, h = 0.52, s = 0.21) {
  for (let i of [-1, 1]) {
    g.b(x, y + h / 2, z + i * d * 0.5, w, h, s, col);
    g.b(x + i * w * 0.5, y + h / 2, z, s, h, d, col);
  }
}
function roofPlant(g, x, y, z, w, d, l, r) {
  g.pad(x, y + 0.022, z, w - 0.1, d - 0.1, 0x898987, M.stone, w / 7, d / 7);
  if (l > 0) parapet(g, x, y, z, w, d, 0xc4bfb7);
  let count = l ? 2 + floor(r() * 4) : 1;
  g.b(x - w * 0.16, y + 1.45, z - d * 0.15, w * 0.32, 2.9, d * 0.26, 0xb5b3ab, M.metal, 1, 0.4);
  for (let i = 0; i < count; i++)
    vent(g, x + w * 0.26, y + 0.04, z + (i / count - 0.4) * d * 0.76, w * 0.19, d * 0.126, 1.2, l > 1);
  if (l > 0) {
    g.b(x + w * 0.06, y + 0.39, z, 0.62, 0.56, d * 0.67, 0xbbbdbf);
    g.b(x - w * 0.09, y + 0.41, z + d * 0.3, w * 0.32, 0.4, 0.6, 0xced0cf);
    if (r() < 0.35)
      g.b(x - w * 0.18, y + 0.59, z + d * 0.16, w * 0.34, 0.28, d * 0.21, 0xf0f0f0, M.solar, 3, 1);
  }
}
function blockBuilding(g, x, z, w, d, f, r, l, tower = false, variant) {
  let m =
    variant ??
    (tower
      ? pick(r, [M.blue, M.office, M.hotel, M.gridwall, M.band, M.condo])
      : pick(r, [M.brickwall, M.loft, M.hotel, M.apt, M.condo, M.office]));
  let tint = pick(r, brickColors),
    fh = tower ? 3.87 : 3.43,
    h = f * fh,
    base = Math.min(h * 0.4, 4.2),
    glassWall = [M.blue, M.office, M.gridwall, M.band].includes(m);
  if (glassWall) tint = pick(r, [0xa7b6bb, 0xbbc0ba, 0x859297, 0xbcced1, 0xd1c6b3]);
  let style = r(),
    steps = tower && f > 18 && style < 0.67 ? 3 : 1,
    curved = tower && style > 0.91;
  let sx = w,
    sz = d,
    y = 0.16;
  if (l) {
    g.b(x, base / 2 + y, z, w + 0.25, base, d + 0.26, 0xb7c3c4, M.shop, Math.round(w / 3) / 4, 0.25, 0.86);
    g.b(x, y + base, z, w + 0.71, 0.3, d + 0.72, 0xe2dfd5);
    for (let j of [-1, 1])
      for (let i = -2; i <= 2; i++)
        g.b(x + i * w * 0.215, y + base * 0.5, z + j * (d * 0.5 + 0.1), 0.49, base, 0.63, tint);
    g.b(x, y + 3.23, z + d * 0.5 + 1.04, w * 0.48, 0.21, 2.31, iron);
    if (!tower) {
      decal(g, x, y + 3.57, z + d * 0.5 + 2.205, w * 0.32, 0.81, M.sign, f % 7);
    }
  } else base = 0;
  for (let step = 0; step < steps; step++) {
    let top = steps === 1 ? h : h * [0.54, 0.88, 1][step],
      yy = y + base,
      H = top - base;
    let repeat = Math.max(0.25, Math.round(sx / (glassWall ? 2.11 : 3.36)) / 4),
      v = Math.max(0.25, Math.round(H / fh) / 4);
    g.shape(
      curved ? 'round' : 'box',
      x,
      yy + H * 0.5,
      z,
      sx,
      H,
      sz,
      tint,
      m,
      curved ? repeat * 3.14 : repeat,
      v
    );
    if (!curved) {
      g.b(x, y + top, z, sx + 0.29, 0.44, sz + 0.29, glassWall ? 0x939fa4 : 0xddd6c9);
      if ((l > 0 || tower) && style < 0.87) {
        for (let side of [-1, 1]) {
          for (let j of [-1, 1])
            g.b(x + side * sx * 0.493, yy + H / 2, z + j * sz * 0.493, 0.64, H, 0.64, tint);
          if (style < 0.35 || (!tower && m !== M.brickwall))
            g.b(x + side * sx * 0.33, yy + H * 0.5, z, 1.54, H + 0.42, sz + 0.93, tint, M.stone, 1, 4);
          if (l > 0 && !tower && m === M.condo)
            for (let j = 0; j < f - 1; j++) {
              g.b(x + side * w * 0.25, yy + 0.6 + j * fh, z + d * 0.5 + 0.66, w * 0.26, 0.22, 1.52, white);
              g.b(
                x + side * w * 0.25,
                yy + 1.16 + j * fh,
                z + d * 0.5 + 1.38,
                w * 0.26,
                0.87,
                0.087,
                glass,
                M.glass
              );
            }
        }
        if (tower && style < 0.6)
          for (let j = 0; j < 3; j++) g.b(x, yy + H * (0.34 + j * 0.22), z, sx + 0.44, 0.48, sz + 0.44, tint);
      }
    }
    if (step !== steps - 1) {
      base = top;
      sx *= 0.81;
      sz *= 0.85;
    }
  }
  if (tower && style < 0.32) {
    g.b(x, y + h + 4, z, sx * 0.61, 8, sz * 0.65, 0xbec4c5, M.gridwall, 1.5, 0.5);
    g.b(x, y + h + 10, z, sx * 0.44, 5, sz * 0.48, 0xc4c5c3);
    g.cyl(x, y + h + 23, z, 0.54, 24, 0xd2d0c8);
    g.cyl(x, h + 35, z, 0.96, 1, 0xff2415, M.light);
  } else if (!curved && (l || tower)) roofPlant(g, x, y + h + 0.28, z, sx, sz, l, r);
  if (tower && l > 0 && style > 0.5 && !curved)
    decal(g, x, y + h - 3, z + sz * 0.5 + 0.16, sx * 0.47, 2.5, M.logo, f % 8);
}
function pitched(g, x, y, z, w, d, h, col, mat = M.roof) {
  let span = len(w * 0.54, h);
  for (let s of [-1, 1])
    g.beam(
      [x, y + h, z],
      [x + s * w * 0.54, y, z],
      0.18,
      col,
      d + 0.94,
      mat,
      mat === M.roof ? 'box' : 'box',
      d / 5,
      span / 5
    );
  g.b(x, y + h + 0.05, z, 0.35, 0.19, d + 0.95, col);
}
function cottage(g, x, z, a, f, r, l) {
  g.local(x, z, a, (o) => {
    let w = 9 + r() * 3,
      d = 9 + r() * 4,
      h = f * 2.87,
      roof = pick(r, [0x775044, 0x534e4e, 0x49494b, 0x805947, 0x696361, 0x786454]),
      tint = pick(r, brickColors);
    o.b(0, h * 0.5 + 0.18, 0, w, h, d, tint, M.house, 1.5, f * 0.5);
    o.shape('gable', 0, h + 1.4, 0, w, 2.5, d, tint, M.siding);
    pitched(o, 0, h + 0.11, 0, w, d, 2.61, roof);
    if (l > 0) {
      for (let side of [-1, 1]) {
        o.b(side * w * 0.5, h * 0.5 + 0.23, d * 0.5, 0.18, h, 0.19, white);
        o.b(side * w * 0.54, h + 0.1, 0, 0.19, 0.17, d + 0.86, white);
        for (let f0 = 0; f0 < f; f0++)
          for (let n = 0; n < 3; n++) {
            let zz = ((n - 1) * d) / 3;
            o.b(side * (w * 0.5 + 0.05), 1.22 + f0 * 2.87, zz, 0.08, 0.12, d * 0.196, white);
          }
        o.b(side * (w * 0.5 + 0.49), 0.41, 0, 0.22, 0.42, d * 1.38, 0x667135);
      }
      o.b(2, 1.62, d * 0.38, 5.3, 2.86, 6.61, tint, M.siding);
      o.b(2, 1.36, d * 0.38 + 3.32, 4.61, 2.33, 0.12, white, M.garage);
      o.pad(2, 0.19, d * 0.38 + 6.27, 5.6, 6.05, 0xc6bfb6, M.stone);
      pitched(o, 2, 3.09, d * 0.38, 5.4, 6.68, 1.48, roof);
      for (let s of [-1, 1])
        o.beam([s * w * 0.535, h + 0.1, d * 0.5 + 0.42], [0, h + 2.82, d * 0.5 + 0.42], 0.16, white, 0.14);
      o.b(-1.46, 1.3, d * 0.5 + 0.02, 1.19, 2.28, 0.16, 0x633a2b);
      o.b(-2.31, 2.69, d * 0.5 + 0.82, 4.32, 0.25, 2.3, white);
      o.b(-3.81, h + 1.27, -2.45, 0.88, 3, 0.9, 0x8f5743, M.brick);
      for (let s of [-1, 1]) o.b(-2.34 + s * 1.75, 1.35, d * 0.5 + 1.8, 0.19, 2.47, 0.18, white);
    }
  });
}
function industry(g, x, z, r, l) {
  g.b(x, 5.13, z, 46, 10, 33, 0xc6c3b9, M.metal, 3, 1);
  g.b(x, 10.24, z, 47, 0.41, 34, 0xd7d6d0, M.stone, 4, 4);
  for (let j = 0; j < 5; j++) {
    g.b(x - 16 + j * 8, 2.48, z + 16.55, 4.92, 4.54, 0.24, iron, M.garage);
    g.b(x - 16 + j * 8, 5, z + 16.81, 5.25, 0.21, 1.39, blue);
    g.b(x - 16 + j * 8, 10.7, z, 3.55, 0.76, 25, 0xb9c6c6, M.glass);
  }
  if (r() > 0.46)
    for (let j = 0; j < 2; j++) {
      g.cyl(x + 15 - j * 5, 13, z - 7, 2.35, 26, 0xb6aaa0);
      g.cyl(x + 15 - j * 5, 23, z - 7, 2.41, 1.52, 0xb74426);
    }
  if (l) vehicle(g, 'Semi', x - 8, z + 24, PI / 2, 0, l, 48);
}
function garden(g, x, z, l, r, density, n = 22) {
  g.pad(x, 0.172, z, 76, 76, 0x8aab55, M.grass, 5, 5);
  for (let a of [0, PI / 2])
    g.local(x, z, a, (l) => {
      l.pad(0, 0.187, 0, 74, 3, 0xd5c5ae, M.stone, 13, 1);
      for (let i of [-1, 1]) l.pad(i * 22, 0.184, 0, 2.5, 64, 0xd1b994, M.stone, 1, 11);
    });
  g.cyl(x, 0.39, z, 12, 0.52, 0xd4c8b4);
  g.cyl(x, 0.66, z, 11.2, 0.12, 0x57899c, M.river);
  g.cyl(x, 1.15, z, 1, 1.15, white);
  g.cyl(x, 1.69, z, 4.4, 0.22, white);
  for (let j = 0; j < n * density; j++) {
    let xx = (r() - 0.5) * 68,
      zz = (r() - 0.5) * 68;
    if (abs(xx) > 3 && abs(zz) > 3) tree(g, x + xx, z + zz, 6 + r() * 8, j, l);
  }
  if (l) {
    for (let i = 0; i < 7; i++) bench(g, x + i * 8 - 24, z + 2.65);
    g.pad(x + 12, 0.22, z + 13, 14, 17, 0xc19465, M.dirt);
    for (let j of [-1, 1])
      for (let k of [-1, 1]) {
        g.cyl(x + 11 + j * 1.7, 1.88, z + 12 + k * 1.32, 0.14, 3.7, blue);
        g.cyl(x + 14 + j * 2.1, 1.93, z + 17 + k * 0.9, 0.12, 3.84, orange);
      }
    g.b(x + 11, 2, z + 12, 4, 0.24, 3.1, orange);
    g.shape('gable', x + 11, 4.42, z + 12, 4.34, 1.47, 3.46, 0xcb4931);
    g.beam([x + 11, 2, z + 10.5], [x + 11, 0.33, z + 6.2], 0.12, amber, 1.2);
    g.b(x + 14, 3.81, z + 17, 4.4, 0.16, 0.16, iron);
    for (let i of [-1, 1]) {
      g.b(x + 14 + i, 0.79, z + 17, 1, 0.13, 0.48, 0x348cbc);
      for (let k of [-1, 1]) g.b(x + 14 + i + 0.41 * k, 2.28, z + 17, 0.046, 3, 0.046, iron);
    }
  }
}
function bench(g, x, z) {
  g.b(x, 0.63, z, 2.3, 0.12, 0.58, lumber, M.wood);
  g.b(x, 0.95, z + 0.25, 2.3, 0.53, 0.12, lumber);
  for (let s of [-1, 1]) g.b(x + s * 0.87, 0.37, z, 0.13, 0.48, 0.49, iron);
}
function sports(g, kind, amount = 10, goals = 6) {
  for (let i = 0; i < amount; i++) {
    let side = i % 2 ? 1 : -1,
      h = 1 + floor(i / 2) * 0.71;
    g.b(0, h / 2 + 0.15, (26 + floor(i / 2) * 1.7) * side, 57, h, 1.8, 0xa3a2a0);
    g.b(0, h + 0.18, (26 + floor(i / 2) * 1.7) * side, 57, 0.32, 1.36, i % 3 === 0 ? white : blue);
  }
  for (let i = 0; i < goals; i++) {
    if (i < 2) {
      let x = i ? 34 : -34;
      g.cyl(x, 1.8, 0, 0.21, 3.63, amber);
      g.b(x, 3.52, 0, 0.14, 0.16, 5.8, amber);
      for (let j of [-1, 1]) g.cyl(x, 6, j * 2.9, 0.13, 5.1, amber);
    } else {
      let x = i % 2 ? 30 : -30,
        z = i < 4 ? 32 : -32;
      g.cyl(x, 8.65, z, 0.37, 17, silver);
      g.b(x, 17, z, 4.7, 1.81, 0.7, white, M.light);
    }
  }
}
function lamp(g, x, z, a, signalPost = false) {
  g.local(x, z, a, (l) => {
    l.cyl(0, 4.41, 0, 0.17, 8.8, iron);
    l.beam([0, 8.59, 0], [2.1, 9.03, 0], 0.107, iron);
    l.b(2.1, 9, 0, 0.83, 0.18, 0.42, 0xffdfab, M.light);
    if (signalPost) {
      l.b(3.35, 6.1, 0, 7.46, 0.14, 0.14, iron);
      l.b(6, 5.45, 0, 0.64, 1.56, 0.39, tire);
    }
  });
}
function roadBase(g, b, l, c) {
  let r = random(b.seed + 199);
  for (let dir of [0, 1])
    g.local(0, 0, (dir * PI) / 2, (o) => {
      let z = dir ? -48 : 48;
      o.pad(0, 0.032, z, 96, 14, 0x5e6062, M.road, 8, 1);
      for (let s of [-1, 1]) {
        o.pad(0, 0.048, z + s * 0.14, 80, 0.11, 0xf6c271);
        o.pad(0, 0.052, z + s * 5.14, 80, 0.11, 0xe3e1d6);
        if (l > 0) {
          for (let k = 0; k < 8; k++) o.pad(36 - k * 10, 0.055, z + s * 3.71, 3, 0.105, white);
          for (let k = 0; k < 11; k++) o.pad(38 * s, 0.058, z - 6.4 + k * 1.28, 3.2, 0.53, 0xdcdad1);
          o.b(0, 0.12, z - s * 7.14, 82, 0.24, 0.26, 0xb5afa6);
          if (c.roads >= 1) o.pad(0, 0.053, z + s * 5.86, 69, 1.09, 0x627d74, M.road, 5, 1);
          if (l > 1)
            for (let k of [-24, 0, 24])
              if (r() < 0.36 * c.residential)
                vehicle(o, 'Sedan', k, z + s * 6.05, s > 0 ? 0 : PI, 0, 1, floor(r() * 90), false, 0.055);
        }
      }
    });
  g.b(0, 0.056, 0, 82, 0.201, 82, 0xbdbab2, M.stone, 9, 9);
  if (l > 0) {
    for (let a = 0; a < 4; a++)
      g.local(0, 0, (PI / 2) * a, (o) => {
        lamp(o, 39, 39, 0, a % 2 === 0);
        lamp(o, -10, 39, PI / 2);
        if (l > 1 && a === 0) {
          o.b(-16, 1.84, 39, 5.86, 0.16, 2.05, blue);
          o.b(-16, 1.07, 38.16, 5.46, 1.7, 0.1, glass, M.glass);
        }
      });
  }
  if (b.road) {
    let walk = b.patched === 'walk';
    g.pad(
      0,
      walk ? 0.19 : 0.067,
      walk ? 40 : 50.25,
      72,
      walk ? 2 : 4.5,
      walk ? 0xbab8b3 : 0x43464a,
      walk ? M.stone : M.road,
      9,
      1
    );
    if (!walk) for (let k = 0; k < 8; k++) g.pad(k * 9 - 32, 0.074, 51.68, 3.22, 0.13, white);
  }
}
function cityBlock(b, w, l) {
  let c = w.config,
    r = random((b.seed + (b.coat || 0) * 71) >>> 0),
    g = new Group(b.x, b.z, 73),
    k = b.kind,
    p = b.project,
    h = b.floors;
  g.frame(b.x, b.z);
  roadBase(g, b, l, c);
  let works = p && !isStreet(p.kind),
    built = b.assembled && !works;
  let lawn = k === 'home' || k === 'park' || (works && p.kind === 'home');
  if (lawn) g.pad(0, 0.167, 0, 76, 76, 0x829950, M.grass, 5, 5);
  if (b.landmark && !works && !built && k === 'tower') {
    let y = h * 3.82;
    if (b.landmark === 1) {
      for (let i of [-1, 1]) {
        let ht = (i < 0 ? 1 : 0.84) * y;
        g.shape('round', 8 * i, ht * 0.5, 0, 27, ht, 34, 0xc8e2e9, M.blue, 9, ht / 15);
        for (let a = 0; a < 12; a++) {
          let x = 8 * i + 13.54 * cos((a * PI) / 6),
            z = 17 * sin((a * PI) / 6);
          g.b(x, ht * 0.5 + 0.4, z, 0.25, ht + 0.8, 0.29, 0xa5c0cc);
        }
        g.shape('round', 8 * i, ht + 0.48, 0, 27.81, 1.37, 34.36, white);
        g.b(8 * i, ht + 2.01, 0, 10, 3.41, 11, silver, M.metal);
      }
    } else {
      blockBuilding(g, 0, 0, 34, 28, h, r, 1, true, M.gridwall);
      for (let x of [-1, 1]) {
        g.b(x * 14, y * 0.53, 0, 2.5, y * 1.06, 29, white, M.stone, 1, 10);
        g.beam([x * 14, y * 1.06, 0], [x * 3.7, y * 1.23, 0], 1.8, silver, 3.5);
        g.cyl(x * 3.7, y * 1.17, 0, 0.57, y * 0.26, white);
      }
    }
    blockBuilding(g, 0, 28, 57, 12, 3, r, l, false, M.apt);
  } else if (works || built) {
    let kind = works ? p.kind : k;
    if (kind === 'home') {
      for (let i of [-1, 1])
        for (let j of [-1, 1])
          if (i > 0 || j < 0) {
            cottage(g, i * 20, j * 20, j > 0 ? 0 : PI, 1 + (r() > 0.45), r, l);
            if (l) {
              g.pad(i * 20 + j * 2, 0.202, j * 34, 5.62, 8.65, 0xbab2a8, M.stone, 1, 2);
              g.pad(i * 20 - j * 2, 0.202, j * 32, 1.19, 12.44, 0xd1c9bd, M.stone);
              if (i === 1) vehicle(g, 'SUV', i * 20 + j * 2, j * 31, j * PI * 0.5, 0, l, i + 7, false, 0.21);
              g.b(i * 20, 0.91, j * 9, 26, 1.41, 0.21, 0xbfa78f, M.wood, 5, 1);
              for (let k of [-1, 1]) {
                tree(g, i * 20 + 8 * k, j * 11, 8 + k, j + 13 * k + 14, l);
                g.b(i * 20 + 8 * k, 0.78, j * 21, 0.33, 1.27, 24, 0xb49e84, M.wood, 1, 6);
              }
            }
          }
    }
    if (built) builtSite(g, b, w, l);
  } else if (k === 'tower' || k === 'mid') {
    let downtown = k === 'tower',
      count = downtown ? (r() > 0.6 ? 2 : 1) : r() < 0.58 ? 4 : 2;
    if (!b.i && !b.j) count = 1;
    for (let i = 0; i < count; i++) {
      let x = count === 1 ? 0 : i % 2 ? 19 : -19,
        z = count === 4 ? (i < 2 ? -18 : 18) : (r() - 0.5) * 10;
      let f = i === 0 ? h : Math.max(2, floor(h * (r() * 0.85 + 0.36)));
      let width = count === 1 ? 31 + r() * 16 : 23 + r() * 8,
        depth = count === 4 ? 22 + r() * 8 : 29 + r() * 13;
      blockBuilding(g, x, z, width, depth, f, r, l, downtown);
    }
    if (count === 1 && b.i !== 0) blockBuilding(g, -7, 29, 47, 11, 2, r, l, false, M.loft);
  } else if (k === 'home') {
    let n = clamp(Math.round(c.suburbs * 3), 2, 4);
    for (let i = 0; i < n; i++)
      for (let j of [-1, 1]) {
        let x = ((i + 0.5) * 74) / n - 37,
          z = j * (21 + r() * 3);
        cottage(g, x, z, j < 0 ? PI : 0, 1 + (r() > 0.61), r, l);
        if (l && r() < 0.55 * c.residential) vehicle(g, 'SUV', x + j * 2, z + j * 11, PI / 2, 0, 1, i + 5);
      }
    if (l)
      for (let i = 0; i < n; i++)
        for (let j of [-1, 1]) {
          let x = ((i + 0.5) * 74) / n - 37;
          g.pad(x - 1.86 * j, 0.202, 33 * j, 1.28, 11, 0xc4b9aa, M.stone);
          g.b(x + 7, 0.75, 21 * j, 0.17, 1.22, 23, 0xbca789, M.wood, 1, 5);
          tree(g, x + 6.6, 11 * j, 6 + i, i * 11 + 2, l);
        }
    if (c.roads >= 1) {
      g.pad(0, 0.18, 0, 72, 6.6, 0x737175, M.road, 7, 1);
      g.cyl(31, 0.187, 0, 13, 0.022, 0x605e5c, M.road);
    }
  } else if (k === 'factory') industry(g, 0, 0, r, l);
  else if (k === 'shop') {
    blockBuilding(g, 0, -11, 57, 32, 2 + floor(r() * 2), r, l, false, pick(r, [M.loft, M.brickwall, M.apt]));
    g.pad(0, 0.18, 21, 63, 24, 0x636465, M.road, 5, 2);
    if (l)
      for (let i = 0; i < 20; i++) {
        g.pad(-30 + i * 3, 0.2, 28, 0.11, 7, white);
        if (r() < 0.51 * c.commerce) vehicle(g, 'Sedan', -28.52 + i * 3, 28, PI / 2, 0, 1, i);
      }
  } else if (k === 'park') garden(g, 0, 0, l, r, c.trees, l ? 32 : 16);
  else if (isGreen(k)) {
    g.pad(0, 0.2, 0, 76, 49, white, k === 'field' ? M.pitch : M.ball);
    sports(g, k);
  } else g.pad(0, 0.17, 0, 78, 78, 0xb09b7d, M.dirt, 9, 9);
  let n = floor((l > 0 ? 7 : 3) * c.trees);
  for (let j = 0; j < 4; j++)
    g.local(0, 0, j * PI * 0.5, (o) => {
      for (let i = 0; i < n; i++) {
        let x = ((i + 0.5) * 68) / n - 34 + r() * 2;
        if (works && j === 0 && abs(x) < 19) continue;
        let h = 6 + r() * 7;
        if (r() < (k === 'factory' ? 0.3 : 0.87)) tree(o, x, 36.9, h, i + j * 17, l);
      }
    });
  return g;
}
function landscape(w) {
  let g = new Group(),
    r = random(hash(w.config.seed) + 553),
    N = w.config.size,
    e = N * 96 + 48;
  // Ridge bands with a multi-octave radial height function, beyond the suburbs.
  mesh('ridge', (face) => {
    let R = 420,
      J = 12;
    function point(i, j) {
      let a = (TAU * i) / R,
        D = e + 320 + j * 184 + sin(a * 7) * 160;
      let h =
        (sin(a * 7 + j * 0.57) * 0.4 +
          cos(a * 13 - j * 0.24) * 0.29 +
          sin(a * 24 + j * 0.6) * 0.15 +
          sin(a * 59 + j) * 0.08 +
          sin(a * 87 - j * 0.68) * 0.046 +
          cos(a * 167) * 0.034 +
          1.27) *
          j *
          10 *
          w.config.terrain -
        13;
      return [sin(a) * D, h, cos(a) * D];
    }
    for (let i = 0; i < R; i++)
      for (let j = 0; j < J; j++) {
        let a = point(i, j),
          b = point(i + 1, j),
          c = point(i + 1, j + 1),
          d = point(i, j + 1);
        face([a, d, b]);
        face([d, c, b]);
      }
  });
  g.shape('ridge', 0, 0, 0, 1, 1, 1, 0x516763, M.grass);
  g.pad(0, -0.21, 0, 9400, 9400, 0x647250, M.grass, 470, 470);
  g.pad(0, -0.054, -384, 2 * e, 96, 0x396475, M.river);
  for (let j of [-1, 1]) {
    g.b(0, 0.31, -384 + j * 42, 2 * e, 1.2, 2.4, 0xb2ab9b, M.stone, 80, 1);
    g.pad(0, 0.04, -384 + j * 48, 2 * e, 14, 0x656366, M.road, 140, 1);
  }
  for (let i = -N; i <= N; i++)
    if (i % 3 === 0)
      g.local(i * 96 + 48, -384, 0, (l) => {
        l.b(0, 0.013, 0, 14, 0.085, 86, 0x686868, M.road, 1, 10);
        for (let k of [-1, 1]) {
          l.b(k * 6.87, 0.52, 0, 0.29, 1.13, 86, silver);
          l.pad(k * 0.17, 0.08, 0, 0.15, 88, amber);
          for (let z of [-27, 27]) {
            l.b(7 * k, 8.8, z, 1.53, 17.7, 2, 0xe1e1d9);
            for (let j = -3; j <= 3; j++) l.rod([7 * k, 17.42, z], [7 * k, 0.87, z + j * 5.38], 0.102, silver);
            l.b(0, 15.7, z, 14, 0.88, 1.12, 0xcfccc4);
          }
        }
      });
  for (let j = 0; j < 1750; j++) {
    let a = r() * TAU,
      x = sin(a),
      z = cos(a),
      d = (e + 25) / Math.max(abs(x), abs(z)) + r() * 490,
      H = 6 + 23 * r() ** 3;
    g.b(x * d, H / 2 - 1, z * d, 11 + r() * 18, H, 14 + r() * 19, pick(r, brickColors), M.apt, 2, H / 14);
  }
  return g;
}
class Regions {
  constructor(w, api, land = landscape(w)) {
    this.api = api;
    this.cache = new Map();
    this.queued = true;
    let sky = new Group();
    sky.shape('sky', 0, 0, 0, 1, 1, 1, white, -1);

    api.upload('horizon', [land]);
    api.upload('sky', [sky]);
    this.last = 0;
  }
  update(w, v, inspect, force = false) {
    let now = performance.now(),
      c = w.config;
    if (!this.queued && !force && now - this.last < 260) return;
    this.last = now;
    this.queued = false;
    let near = [],
      far = [],
      ids = [],
      n = 0;
    let blocks = w.blocks
      .filter(
        (b) => v.sees(b.x, b.z, 98, Math.max(60, b.floors * 4)) || len(b.x - w.cam.x, b.z - w.cam.z) < 240
      )
      .map((b) => [b, len(b.x - w.cam.x, b.z - w.cam.z)])
      .sort((a, b) => a[1] - b[1]);
    for (let [b, D] of blocks) {
      if (D > c.distance && b.kind !== 'tower' && !b.project && D > 1250) continue;
      let m = D / (Math.min(w.cam.zoom, 5) ** 0.64 * c.detail * 0.54 * clamp(c.distance / 1250, 0.58, 1.34)),
        lod = m < 160 ? 2 : m < 342 ? 1 : 0;
      let entry = this.cache.get(b.id);
      if (!entry || entry.rev !== b.rev || entry.lod !== lod || force) {
        if (!force && entry && n > 3 && entry.rev === b.rev) this.queued = true;
        else {
          entry = { lod, rev: b.rev, g: cityBlock(b, w, lod) };
          this.cache.set(b.id, entry);
          n++;
        }
      }
      ids.push(b.id + '_' + entry.lod);
      entry.seen = now;
      (D < 326 ? near : far).push(entry.g);
    }
    for (let [k, e] of this.cache) if (now - e.seen > 18000) this.cache.delete(k);
    let key = ids.join('|');
    if (n || key !== this.key) {
      this.api.upload('near', near);
      this.api.upload('far', far);
      this.key = key;
      this.dirty = true;
    }
  }
}
function atmosphere(w, v, api, focus) {
  let c = w.config,
    hr = w.clock,
    angle = ((hr - 6) * PI) / 12,
    alt = sin(angle),
    day = smooth((alt + 0.14) / 0.42),
    warm = 1 - smooth((alt - 0.08) / 0.62);
  let sun = unit([cos(angle) * 0.86, Math.max(0.13, 0.85 * alt), 0.48 + sin(angle) * 0.18]),
    sx = unit(cross([0, 1, 0], sun)),
    sy = cross(sun, sx);
  let [cloud, rain, snow, fog, wind] = w.conditions,
    dim = 1 - smooth((cloud - 0.55) / 0.47) * 0.95;
  let power = day * dim,
    light = scale(lerp3([0.89, 0.836, 0.686], [0.93, 0.493, 0.22], warm), power);
  let fill = lerp3([0.128, 0.154, 0.218], [0.448, 0.51, 0.598], day);
  fill = scale(fill, 1 + day * (1 - dim) * 0.34);
  let sky = lerp3([0.017, 0.038, 0.103], lerp3([0.097, 0.354, 0.66], [0.51, 0.57, 0.66], cloud ** 2), day);
  let haze = lerp3([0.104, 0.152, 0.229], lerp3([0.71, 0.804, 0.92], [1, 0.73, 0.513], warm * dim), day);
  if (c.atmosphere && w.conditions[1] > 0.92 && mod(w.real, 13.1) < 0.15) fill = scale(fill, 2.4);
  let center = focus || along(v.eye, v.F, clamp(-v.eye[1] / Math.min(-0.01, v.F[1]), 58, 185)),
    half = clamp(162 / Math.sqrt(w.cam.zoom), 32, 160);
  let q = c.shadow,
    fogK = (0.00059 + fog * 0.0045 + c.fog * 0.006 + rain * 0.00075) * (c.atmosphere ? 1 : 0.39);
  let target = along(v.eye, v.F, 330);
  const vals = [
    v.eye,
    [...v.R, 1 / v.tx],
    [...v.U, 1 / v.t],
    v.F,
    [...sun, day],
    sx,
    sy,
    [...center, half],
    [...target, 515],
    light,
    fill,
    haze,
    sky,
    [w.real, cloud, fogK, c.exposure],
    [
      w.wet,
      w.snow,
      c.wind + wind,
      c.season === 'Autumn' ? 1 : c.season === 'Winter' ? 0.78 : c.season === 'Spring' ? -0.17 : 0,
    ],
    [q, c.reflection, 1.94 / [1, 1024, 1536, 2048, 4096][q], 0],
  ];
  return new Float32Array(vals.flatMap((a) => [a[0], a[1], a[2], a[3] || 0]));
}
