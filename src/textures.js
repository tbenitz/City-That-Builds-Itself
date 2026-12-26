'use strict';
// The same atlas builder runs in a worker or on the main thread for file://.
// Blue-keyed glazing becomes a reflectivity channel after rasterisation.
const tradeLabels = [
  'CIVIC  /  BUILD',
  'RIDGE  EARTH',
  'METRO  MIX',
  'PACIFIC  STEEL',
  'OAK  FRAMING',
  'ATLAS  ROOF',
  'WEST  SIDING',
  'FRONTIER  BRICK',
  'SKYLINE  ELECTRIC',
  'SUMMIT  PLUMBING',
  'HORIZON  HVAC',
  'LEVEL  DRYWALL',
  'COAST  PAINT',
  'UNION  FLOORS',
  'VISTA  GLASS',
  'WESTLINE  PAVING',
  'GRID  UTILITIES',
  'EVERGREEN',
  'DELTA  DEMO',
  'PEAK  LIFT',
];
function atlas(size = 512) {
  const c =
    typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(size, size) : document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d', { willReadFrequently: true }),
    R = random(98765),
    color = (a, b = 0) => {
      let v = floor(a + b * R());
      return 'rgb(' + v + ',' + v + ',' + v + ')';
    };
  const box = (x, y, w, h, col) => {
      g.fillStyle = col;
      g.fillRect(x, y, w, h);
    },
    line = (x, y, X, Y, w, col) => {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(X, Y);
      g.stroke();
    },
    circle = (x, y, r, col) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    };
  const layers = [];
  const N = 256,
    grid = new Float32Array(N * N);
  for (let i = 0; i < grid.length; i++) grid[i] = R() - 0.5;
  function val(x, y, n) {
    let i = floor(x),
      j = floor(y),
      a = smooth(x - i),
      b = smooth(y - j),
      i1 = (i + 1) % n,
      j1 = (j + 1) % n;
    return mix(mix(grid[i * N + j], grid[i1 * N + j], a), mix(grid[i * N + j1], grid[i1 * N + j1], a), b);
  }
  function windowPane(x, y, w, h, type = 0) {
    box(x - 3, y - 3, w + 6, h + 6, '#535251');
    box(x, y, w, h, 'rgb(18,' + floor(60 + R() * 110) + ',255)');
    if (R() < 0.34) box(x, y, w, h * (0.08 + R() * 0.52), 'rgb(90,135,251)');
    box(x, y, w, 3, '#343536');
    box(x, y + h - 2, w, 3, '#cacaca');
    if (type) {
      box(x + w / 2 - 1, y, 2, h, '#bcbebc');
      box(x, y + h * 0.32, w, 2, '#989898');
    }
  }
  function foliage(pine, shape) {
    g.clearRect(0, 0, 512, 512);
    let tips = [];
    const branch = (x, y, l, a, w, n) => {
      let X = x + cos(a) * l,
        Y = y + sin(a) * l;
      line(x, y, X, Y, w, '#493f32');
      line(x, y, X, Y, w * 0.35, '#89735b');
      if (n > 0) {
        for (let j = -1; j <= 1; j++)
          branch(
            X,
            Y,
            l * (0.45 + 0.25 * R()),
            a + j * (0.35 + 0.5 * R()) + R() * 0.36 - 0.18,
            w * 0.53,
            n - 1
          );
      } else tips.push([X, Y]);
    };
    if (pine) {
      line(256, 505, 256, 38, 14, '#453222');
      for (let i = 0; i < 135; i++) {
        let y = R() * 380;
        tips.push([256 + (R() - 0.5) * (0.79 * y + 20), y + 52]);
      }
    } else {
      line(256, 512, 256, 295, 15, '#534637');
      for (let i = 0; i < 8; i++)
        branch(256, 320 + R() * 70, 90 + R() * 68, -PI / 2 + (i / 7 - 0.5) * 2.14, 9, 3);
    }
    for (let [x, y] of tips) {
      let s = pine ? 17 + R() * 21 : 20 + R() * 35;
      x = clamp(x, s, 512 - s);
      y = clamp(y, s + 3, pine ? 455 : 420);
      let light = clamp(0.35 + R() * 0.55 + (260 - y) / 850 + (x - 260) / 1700, 0.22, 1.1);
      for (let i = 0; i < 120; i++) {
        let a = R() * TAU,
          r = Math.sqrt(R()) * s,
          xx = cos(a) * r,
          yy = sin(a) * r;
        let l = light * (0.76 - (yy / s) * 0.36 + R() * 0.36);
        let rgb = 'rgb(' + floor((shape ? 162 : 138) * l) + ',' + floor(176 * l) + ',' + floor(72 * l) + ')';
        circle(x + xx, y + yy, 1.5 + R() * 5.8, rgb);
      }
    }
  }
  for (let k = 0; k < 44; k++) {
    g.setTransform(size / 512, 0, 0, size / 512, 0, 0);
    g.globalAlpha = 1;
    box(0, 0, 512, 512, '#fff');
    let speck = 0,
      cloud = 0;
    if ([1, 2, 3, 4, 8, 27, 41].includes(k)) {
      box(0, 0, 512, 512, color(k === 2 ? 213 : 233));
      speck = k === 2 ? 62 : k === 3 ? 77 : 32;
      cloud = k === 1 ? 18 : k === 2 ? 24 : k === 3 ? 56 : 39;
      if (k === 1)
        for (let i = 0; i < 512; i += 128) {
          box(i, 0, 1, 512, '#bbbbbb');
          box(0, i, 512, 1, '#c3c3c3');
          for (let j = 0; j < 512; j += 128) circle(i + 7, j + 7, 1.5, '#7e7e7e');
        }
      if (k === 2 || k === 4 || k === 41)
        for (let i = 0; i < 45; i++) {
          let x = R() * 512,
            y = R() * 512;
          for (let j = 0; j < 6; j++) {
            let xx = x + R() * 11 - 5,
              yy = y + R() * 9;
            line(x, y, xx, yy, 0.5 + R(), '#a8a8a8');
            x = xx;
            y = yy;
          }
        }
      if (k === 8 || k === 41) for (let i = 0; i < 160; i++) box(R() * 512, 0, R() * 2, 512, color(185, 42));
      if (k === 3) for (let j = 0; j < 512; j += 128) box(j, 0, 64, 512, '#d7d7d7');
    }
    if (k === 5 || k === 6 || k === 24) {
      let b = k === 6,
        h = b ? 16 : 32,
        w = b ? 48 : k === 24 ? 512 : 64;
      box(0, 0, 512, 512, b ? '#fce9de' : '#494949');
      speck = 39;
      for (let y = 0; y < 512; y += h)
        for (let x = (((y / h) % 2) * -w) / 2; x < 512; x += w) {
          box(x, y, w - 1, h - 2, color(b ? 142 : 189, b ? 66 : 54));
          box(x, y + h - 4, w, 2, color(130, 52));
        }
    }
    if (k === 7 || k === 26) {
      for (let j = 0; j < 512; j += 16) {
        box(0, j, 512, 16, '#e3e3e3');
        box(0, j, 512, 5, '#bdbdbd');
        box(0, j, 512, 2, '#838383');
        box(0, j + 5, 512, 1, 'white');
      }
      speck = 14;
    }
    if ((k >= 13 && k <= 15) || k === 38 || k === 40) foliage(k === 15, k === 14);
    if (k === 16 || k === 17 || k === 18) {
      g.clearRect(0, 0, 512, 512);
      let w = k === 16 ? 19 : k === 17 ? 2 : 6;
      for (let x = -512; x <= 1024; x += k === 16 ? 512 : 48) {
        line(x, 0, x + 512, 512, w, '#ededed');
        line(x, 0, x - 512, 512, w, '#cccccc');
      }
      box(0, 0, 512, w, 'white');
      box(0, 512 - w, 512, w, '#ddd');
      box(0, 0, w, 512, '#eee');
    }
    if (k === 19) {
      for (let i = 0; i < 20; i++) box(i * 25.6, 0, 26, 512, i % 2 ? '#639146' : '#5b863d');
      for (let x = 56; x <= 457; x += 20) {
        box(x, 8, 1.8, 496, '#eeeece');
        for (let y = 0; y < 500; y += 10)
          if (y < 50 || y > 435 || abs(y - 246) < 8) box(x + 10, y, 1, 6, '#fff');
      }
      for (let x of [0, 456]) box(x, 0, 56, 512, '#36536a');
      for (let y of [8, 501]) box(0, y, 512, 3, '#eee');
      g.textAlign = 'center';
      g.font = 'bold 20px sans-serif';
      g.fillStyle = '#fff';
      for (let i = 1; i < 10; i++) g.fillText(Math.min(i, 10 - i) * 10, 56 + i * 40, 90);
      speck = 22;
    }
    if (k === 20) {
      for (let i = 0; i < 16; i++) box(i * 32, 0, 32, 512, i % 2 ? '#799949' : '#698e3c');
      g.beginPath();
      g.moveTo(256, 468);
      g.arc(256, 468, 409, -PI * 0.75, -PI * 0.25);
      g.closePath();
      g.fillStyle = '#5d8536';
      g.fill();
      g.save();
      g.translate(256, 460);
      g.rotate(-PI / 4);
      box(-12, -170, 182, 182, '#cd8950');
      box(13, -142, 129, 129, '#729340');
      circle(77, -77, 24, '#d5925f');
      for (let x of [0, 153]) for (let y of [-153, 0]) box(x - 5, y - 5, 10, 10, 'white');
      line(0, 0, 400, 0, 2, 'white');
      line(0, 0, 0, -400, 2, 'white');
      g.restore();
      speck = 23;
    }
    if (k === 23) {
      circle(256, 256, 246, '#70767c');
      circle(256, 256, 226, '#353c42');
      for (let i = 20; i < 230; i += 12) {
        g.strokeStyle = '#8b9293';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(256, 256, i, 0, TAU);
        g.stroke();
      }
      circle(256, 256, 46, '#979ca1');
    }
    if (k === 25) {
      box(0, 0, 512, 512, '#1d384d');
      for (let i = 0; i < 512; i += 64) {
        box(0, i, 512, 2, '#a6b3c4');
        box(i, 0, 2, 512, '#94a7c3');
      }
    }
    if ((k >= 28 && k <= 37) || k === 42) {
      let glass = k === 28 || k === 29 || k === 34 || k === 42;
      box(0, 0, 512, 512, color(233));
      speck = 9;
      if (k === 32 || k === 30) {
        for (let y = 0; y < 512; y += 4)
          for (let x = -8 * ((y / 4) % 2); x < 512; x += 16) box(x, y, 15, 3, color(145, 50));
      }
      let count = k === 37 ? 2 : 4;
      for (let y = 0; y < 512; y += 512 / count) {
        let h = 512 / count;
        if (k === 31 || k === 35 || k === 33) box(0, y + h * 0.86, 512, 6, '#a1a1a1');
        for (let x = 0; x < 512; x += h) {
          if (glass) {
            let gap = k === 29 ? 3 : 6;
            box(x, y, h, h, k === 29 ? '#565f65' : '#9ba4a7');
            windowPane(x + gap, y + gap, h - gap * 2, k === 42 ? h * 0.66 : h - gap * 2, k === 28 || k === 34);
            if (k === 34) box(x, y, 9, h, '#eee');
          } else {
            let w = ([31, 32].includes(k) ? 0.47 : k === 37 ? 0.38 : 0.74) * h;
            windowPane(x + (h - w) / 2, y + h * 0.15, w, h * (k === 37 ? 0.5 : 0.61), true);
            if (k === 35 || k === 30 || k === 31) {
              box(x + 3, y, 7, h, '#fff');
              box(x + 10, y, 4, h, '#929292');
              box(x, y + h * 0.8, h, 6, '#dadada');
            }
            if (k === 37)
              for (let j = 0; j < h; j += 11) box(x, y + j, (h - w) / 2 - 3, 11 > j ? 1 : 2, '#b7b7b7');
          }
        }
      }
    }
    if (k === 22 || k === 39 || k === 43) {
      let names =
        k === 39
          ? ['NORTHBANK', 'SKYLINE', 'SUMMIT', 'PIER  06', 'ATLAS', 'THE  ROW', 'METRO', 'OAK & CO.']
          : k === 22
            ? ['MARKET', 'COFFEE', 'PARKING', 'GALLERY', 'UNION BANK', 'MEDICAL', 'STATION', 'HARD HAT AREA']
            : tradeLabels;
      let h = 512 / names.length;
      for (let j = 0; j < names.length; j++) {
        let ink = ['#193553', '#b24c25', '#346446', '#163b4d', '#91342c'][j % 5];
        box(0, j * h, 512, h, k === 43 ? '#fff' : ink);
        g.fillStyle = k === 43 ? ink : '#fff';
        g.font = 'bold ' + floor(h * 0.7) + 'px sans-serif';
        g.textAlign = 'center';
        g.save();
        g.translate(256, (j + 0.75) * h);
        g.scale(k === 43 ? 2.35 : 1.15, 1);
        g.fillText(names[j], 0, 0, k === 43 ? 205 : 420);
        g.restore();
      }
    }
    let data = g.getImageData(0, 0, size, size).data;
    for (let i = 0; i < data.length; i += 4) {
      let x = ((i / 4) % size) / size,
        y = floor(i / 4 / size) / size;
      if (k === 21) {
        let a = 0;
        for (let n = 4; n <= 128; n *= 2) a += (val(x * n, y * n, n) * 4) / n;
        data[i] = 128 + a * 185;
        data[i + 1] = R() * 255;
        data[i + 2] = 128 + val(x * 32, y * 32, 32) * 255;
        continue;
      }
      if (data[i + 2] > 235 && data[i] < 110 && data[i + 1] < 200 && k >= 28 && k <= 42) {
        data[i + 2] = data[i + 1];
        data[i + 1] = data[i + 1];
        data[i] = data[i + 1];
        data[i + 3] = data[i] > 0 ? 0 : 255;
        continue;
      }
      if (!speck) continue;
      let v = speck * (R() - 0.5);
      if (cloud)
        v += cloud * (val(x * 4, y * 4, 4) + 0.65 * val(x * 16, y * 16, 16) + 0.4 * val(x * 64, y * 64, 64));
      data[i] += v;
      data[i + 1] += v;
      data[i + 2] += v;
    }
    layers.push(new Uint8Array(data.buffer));
  }
  return { size, layers };
}
