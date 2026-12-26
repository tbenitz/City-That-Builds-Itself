'use strict';
let world = newWorld({ ...defaults }),
  target = { ...world.cam },
  canvas = $('city'),
  api,
  regions,
  view,
  fx = $('weatherFx').getContext('2d');
let paused = false,
  rebuild = false,
  dirty = true,
  highlightAt = 0,
  highlightIndex = -1,
  lookAt = null,
  ready = false,
  retired = false;
let lastFrame = 0,
  lastMeasure = 0,
  frames = 0,
  fps = 0,
  lastUI = 0,
  lastSave = 0,
  lastAdapt = 0,
  adaptive = 1,
  lastShadow = 0,
  texSize = 0,
  versionTex = 0,
  animHandle = 0;
const moving = new Group();
const forceGL = location.search.includes('webgl');
function resize() {
  let c = world.config,
    scale = c.resolution === 'Adaptive' ? adaptive : devicePixelRatio;
  let w = Math.round(innerWidth * scale),
    h = Math.round(innerHeight * scale);
  if (c.resolution.endsWith('p')) {
    h = parseInt(c.resolution);
    w = Math.round((h * 16) / 9);
  }
  let limit = Math.min(1, 8192 / w, 8192 / h);
  w = Math.round(w * limit);
  h = Math.round(h * limit);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  // Preserve perspective for non-16:9 displays, even with a fixed render preset.
  let fxCanvas = $('weatherFx');
  fxCanvas.width = innerWidth;
  fxCanvas.height = innerHeight;
  dirty = true;
}
function manual() {
  world.config.mode = 'Manual';
  lookAt = null;
  updateSmall();
}
function setZoom(n) {
  manual();
  target.zoom = clamp(n, 1, world.config.maxZoom);
  dirty = true;
}
function home() {
  manual();
  target = startCam();
  selected = '';
  world.config.mode = 'Orbit';
  dirty = true;
}
function pickSite(x, y) {
  if (!view) return;
  let nx = (2 * x) / innerWidth - 1,
    ny = 1 - (2 * y) / innerHeight,
    best = null,
    score = Infinity;
  for (let b of world.blocks) {
    let p = b.project;
    if (!p) continue;
    let [X, Y, Z] = focusOf(p),
      s = p.site;
    let [xx, yy, depth] = view.project([X, Y * 0.55, Z]);
    if (depth < 1) continue;
    let horizontal = (Math.max(14, s.w * 0.72) + s.d * 0.24) / (depth * view.tx),
      vertical = (Math.max(6, Y * 0.71) + s.d * 0.3) / (depth * view.t);
    let dist = ((nx - xx) / horizontal) ** 2 + ((ny - yy) / vertical) ** 2;
    if (dist < 1.27 && dist < score) {
      best = b;
      score = dist;
    }
  }
  return best;
}
function centerOn(b, inspect = false) {
  let p = b.project,
    S = p.site,
    goal = focusOf(p),
    dx = goal[0] - target.x,
    dz = goal[2] - target.z;
  let yaw = Math.atan2(dx, -dz),
    count = topLevel(p);
  if (inspect) {
    manual();
    yaw = abs(S.x - world.cam.x) < 6 ? 0.34 : yaw;
    let range = isStreet(p.kind) ? 57 : p.kind === 'home' ? 27 : isGreen(p.kind) ? 72 : 55;
    // Local inspection cameras are mounted above the work, clear of adjacent blocks.
    target.x = goal[0] - sin(yaw) * range;
    target.z = goal[2] + cos(yaw) * range;
    target.y = goal[1] + (isStreet(p.kind) ? 35 : isGreen(p.kind) ? 42 : p.kind === 'home' ? 13 : 23);
    target.fov = 49;
  }
  let ray = axis([target.x, target.y, target.z], goal);
  target.yaw = Math.atan2(ray[0], -ray[2]);
  target.pitch = Math.atan2(ray[1], len(ray[0], ray[2]));
  target.zoom = clamp((len(...ray) * 0.75) / Math.max(S.w * 0.9, 14), 1, inspect ? 2.4 : 4.6);
  if (inspect) {
    target.yaw += Math.atan((0.17 * innerWidth) / innerHeight / target.zoom);
    target.zoom = clamp(target.zoom * 0.95, 1, 2);
  }
  lookAt = goal;
  dirty = true;
}
function panCamera(dt) {
  let c = world.config,
    cam = world.cam;
  if (!paused && c.mode === 'Orbit') {
    target.yaw += (dt * c.direction * c.rotation * PI) / 180;
    lookAt = null;
  }
  if (!paused && c.mode === 'Highlights' && world.real >= highlightAt) {
    let jobs = world.blocks.filter((b) => b.project && current(b.project).some((a) => a.phase === 'working'));
    if (!jobs.length) jobs = world.blocks.filter((b) => b.project);
    jobs.sort((a, b) => a.project.id - b.project.id);
    if (jobs.length) {
      highlightIndex = (highlightIndex + 1) % jobs.length;
      centerOn(jobs[highlightIndex]);
    }
    highlightAt = world.real + 18;
  }
  let a = 1 - Math.exp(-dt / (c.mode === 'Highlights' ? 1.9 : c.smoothing));
  let changed = false;
  for (let k of Object.keys(target)) {
    let d = k === 'yaw' ? angle(target[k] - cam[k]) : target[k] - cam[k];
    if (abs(d) > 1e-5) {
      cam[k] += d * a;
      changed = true;
    } else cam[k] = target[k];
  }
  let pose = { ...cam };
  if (c.sway) {
    pose.yaw += sin(world.real * 1.8) * 0.00006 * c.wind;
    pose.pitch += sin(world.real * 2.1) * 0.000045 * c.wind;
  }
  view = viewOf(pose, innerWidth / innerHeight);
  return changed;
}
function effects() {
  let w = world,
    c = w.config,
    [cloud, rain, snow, fog, wind] = w.conditions,
    W = fx.canvas.width,
    H = fx.canvas.height;
  fx.clearRect(0, 0, W, H);
  if (c.atmosphere) {
    let shade = fx.createRadialGradient(W * 0.5, H * 0.47, H * 0.28, W * 0.5, H * 0.5, Math.max(W, H) * 0.69);
    shade.addColorStop(0, '#00000000');
    shade.addColorStop(1, '#111c2a45');
    fx.fillStyle = shade;
    fx.fillRect(0, 0, W, H);
    if (rain + snow > 0.01) {
      let n = (rain + snow) * ((W * H) / 1350),
        r = random(48091);
      fx.strokeStyle = 'rgba(219,237,255,' + (0.16 + 0.14 * rain) + ')';
      fx.fillStyle = '#eef5ffbb';
      fx.beginPath();
      for (let j = 0; j < n; j++) {
        let f = r() + 0.26,
          x = mod(r() * W + w.real * (c.wind + wind) * f * 12, W),
          y = mod(r() * H + w.real * (rain > snow ? 710 : 88) * f, H);
        if (rain > snow) {
          fx.moveTo(x, y);
          fx.lineTo(x + (c.wind + wind) * 0.18 * f, y + 12 * f);
        } else {
          fx.moveTo(x, y);
          fx.arc(x + sin(w.real + j) * 4, y, 0.36 + 1.73 * f, 0, TAU);
        }
      }
      if (rain > snow) fx.stroke();
      else fx.fill();
    }
    if (w.clock < 6.2 || w.clock > 18.3) {
      fx.globalCompositeOperation = 'lighter';
      for (let b of w.blocks)
        if (view.sees(b.x, b.z, 71, 100) && len(w.cam.x - b.x, w.cam.z - b.z) < 410) {
          let [x, y, d] = view.project([b.x + 41, 9, b.z + 39]);
          if (d < 1 || abs(x) > 1 || abs(y) > 1) continue;
          let xx = ((1 + x) * W) / 2,
            yy = ((1 - y) * H) / 2,
            r = clamp((1380 / d) * w.cam.zoom, 3, 32);
          let bloom = fx.createRadialGradient(xx, yy, 0, xx, yy, r);
          bloom.addColorStop(0, '#fff1bc8c');
          bloom.addColorStop(0.27, '#ffbd6933');
          bloom.addColorStop(1, '#ff963600');
          fx.fillStyle = bloom;
          fx.fillRect(xx - r, yy - r, 2 * r, 2 * r);
        }
      fx.globalCompositeOperation = 'source-over';
    }
  }
}
async function refreshAtlas() {
  let s = world.config.textures,
    t = ++versionTex;
  if (!api || texSize === s) return;
  let tex = await loadAtlas(s);
  if (t !== versionTex) return;
  texSize = s;
  api.changeTexture(tex);
  dirty = true;
}
async function autoSave() {
  if (!ready || !world.config.autoSave) return;
  try {
    await storeCity.save('resume', world);
  } catch (e) {
    if (!retired) {
      retired = true;
      notify('Auto-save is unavailable here. Export JSON to keep this city.');
    }
  }
}
function swapWorld(w) {
  world = w;
  target = { ...w.cam };
  closeAll();
  selected = '';
  paused = false;
  lookAt = null;
  pausedState();
  // Ridge coordinates have their own mesh, so rebuild the device buffers on a new terrain seed.
  changeTerrain();
  regions = new Regions(world, api, land);
  api.shadows(w.config.shadow);
  refreshAtlas();
  adaptive = 1;
  resize();
  highlightAt = 0;
  lastFrame = 0;
  dirty = true;
  autoSave();
}
let land;
function changeTerrain() {
  land = landscape(world);
  if (!api) return;
  let { v, i } = meshData.ridge,
    m = api.geom.ridge;
  if (api.gl) {
    let g = api.gl;
    g.bindBuffer(g.ARRAY_BUFFER, m.vert);
    g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW);
  } else {
    m.vert.destroy();
    m.vert = api.d.createBuffer({ size: v.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
    api.d.queue.writeBuffer(m.vert, 0, v);
  }
}
function render(now) {
  let c = world.config,
    dt = lastFrame ? (now - lastFrame) / 1000 : 0.016;
  if (dt < 1 / c.fps - 0.002 && !dirty && lastFrame) return;
  lastFrame = now;
  let elapsed = clamp(dt, 0.001, 0.15),
    changed = panCamera(elapsed);
  if (!paused) advance(world, elapsed, view);
  if (!paused || dirty || changed || regions.queued) {
    regions.update(world, view, selected, rebuild);
    rebuild = false;
    movingScene(moving, world, view, selected, layer);
    api.upload('motion', [moving]);
    let passes = [0];
    if (c.shadow && world.clock >= 5.65 && world.clock <= 18.4) {
      if (dirty || changed || now - lastShadow > 83 || regions.dirty) {
        passes.unshift(1);
        if (c.shadow >= 2) passes.unshift(2);
        lastShadow = now;
      }
    }
    api.draw(atmosphere(world, view, api, lookAt), passes);
    effects();
    dirty = false;
    regions.dirty = false;
    frames++;
  }
  audio.update(world, view, paused);
  if (now - lastMeasure > 1600) {
    fps = (frames * 1000) / (now - lastMeasure);
    frames = 0;
    if (!paused && c.resolution === 'Adaptive' && lastMeasure && now - lastAdapt > 2800) {
      let next = clamp(
        adaptive + (fps < c.fps * 0.69 ? -0.12 : fps >= c.fps * 0.92 ? 0.05 : 0),
        0.52,
        Math.min(devicePixelRatio, 1.25)
      );
      if (Math.abs(next - adaptive) > 0.005) {
        adaptive = next;
        resize();
      }
      lastAdapt = now;
    }
    lastMeasure = now;
  }
  if (now - lastUI > 220) {
    updateSmall();
    lastUI = now;
    if (
      now - idle > 12000 &&
      !panel &&
      !pop &&
      c.hide &&
      !paused &&
      !document.activeElement?.matches('input,select')
    )
      $('overlay').classList.add('dim');
  }
  if (now - lastSave > 18000 && !paused) {
    lastSave = now;
    autoSave();
  }
}
function loop(now) {
  try {
    if (!document.hidden) render(now);
    animHandle = requestAnimationFrame(loop);
  } catch (error) {
    fail(error);
  }
}
function fail(e) {
  console.error(e);
  $('waiting').hidden = false;
  $('waiting').innerHTML = '<span>' + escapeText(e.message || e) + '</span>';
}
async function initGraphics(gl = false) {
  ready = false;
  resize();
  changeTerrain();
  let tex = await loadAtlas(world.config.textures);
  texSize = tex.size;
  api = await renderer(canvas, world.config, tex, gl);
  regions = new Regions(world, api, land);
  api.onLost = async () => {
    if (!ready) return;
    ready = false;
    cancelAnimationFrame(animHandle);
    try {
      let next = canvas.cloneNode(false);
      canvas.replaceWith(next);
      canvas = next;
      api = null;
      bindCamera();
      await initGraphics(true);
      notify('Resumed with WebGL 2');
    } catch (e) {
      fail(e);
    }
  };
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault();
      api.onLost();
    },
    { once: true }
  );
  lastFrame = 0;
  dirty = true;
  render(performance.now());
  ready = true;
  $('waiting').hidden = true;
  wake();
  animHandle = requestAnimationFrame(loop);
}
async function boot() {
  let restored = await storeCity.get('resume');
  if (restored)
    try {
      world = validated(restored);
      target = { ...world.cam };
    } catch {
      notify('Could not open the last city. Starting a fresh view.');
    }
  if (!restored && window.matchMedia('(prefers-reduced-motion: reduce)').matches) world.config.mode = 'Fixed';
  bindUI();
  bindCamera();
  updateSmall();
  await initGraphics(forceGL);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) autoSave();
    else {
      lastFrame = 0;
      wake();
    }
  });
  window.addEventListener('pagehide', autoSave);
}
boot().catch(fail);
