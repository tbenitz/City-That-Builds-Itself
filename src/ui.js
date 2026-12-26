'use strict';
const $ = (id) => document.getElementById(id);
const icons = {
  pause:
    '<rect fill="currentColor" stroke="none" x="5" y="3" width="5" height="18" rx="1.5"/><rect fill="currentColor" stroke="none" x="14" y="3" width="5" height="18" rx="1.5"/>',
  play: '<path fill="currentColor" d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z"/>',
  up: '<path d="m5 15 7-7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  camera: '<rect x="2" y="5.5" width="14" height="13" rx="3"/><path d="M16 10l6-3.5v11L16 14Z"/>',
  focus:
    '<path d="M8 3H5Q3 3 3 5V8M16 3H19Q21 3 21 5V8M8 21H5Q3 21 3 19V16M16 21H19Q21 21 21 19V16"/><circle cx="12" cy="12" r="4"/>',
  minus: '<path d="M4 12H20"/>',
  plus: '<path d="M4 12H20M12 4V20"/>',
  mute: '<path d="M11 4 5.5 9H2v6h3.5L11 20zM16 9l6 6m0-6-6 6"/>',
  sound: '<path d="M11 4 5.5 9H2v6h3.5L11 20zM15 8a6 6 0 0 1 0 8M18 4.8a10 10 0 0 1 0 14.4"/>',
  settings:
    '<path d="M9.4 4.6 10.1 2h3.8l.7 2.6 2.4 1.38 2.62-.62 1.92 3.29-1.89 2.01v2.73l1.89 2.01-1.92 3.29-2.62-.62-2.4 1.38-.7 2.55h-3.8l-.7-2.55L7 18.07l-2.62.62-1.92-3.29 1.89-2.01v-2.73L2.46 8.65l1.92-3.29L7 5.98z"/><circle cx="12" cy="12" r="3.5"/>',
  expand: '<path d="M3 9V4H8M16 4H21V9M3 15v5h5M21 15v5h-5"/>',
  shrink: '<path d="M8 4v5H3M16 4v5h5M8 20v-5H3M16 20v-5h5"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon: '<path d="M20.5 15.5A9 9 0 0 1 9 3.5a9 9 0 1 0 11.5 12Z"/>',
  cloud: '<path d="M7 19h10a4.6 4.6 0 1 0-.5-9.2A6.4 6.4 0 0 0 4 11a4 4 0 0 0 3 8Z"/>',
  part: '<path d="M11.7 11a4.4 4.4 0 1 0-5 4M7 3V1M1 6l1 1M14 5l1.5-1.5M12 20h6a4 4 0 1 0-1-7.8 5 5 0 0 0-9 1 3.5 3.5 0 0 0 1 6.8Z"/>',
  rain: '<path d="M5 15a4 4 0 0 1-1-7 6 6 0 0 1 12-.5 4.5 4.5 0 0 1 3 8M9 14l-2 5M14 14l-3 7M17 17l-1 3"/>',
};
const icon = (k) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.75" aria-hidden="true">' +
  icons[k] +
  '</svg>';
const speeds = [1, 2, 5, 10, 30, 60, 120, 600, 2400];
const modes = { Orbit: 'Slow orbit', Fixed: 'Fixed crane', Highlights: 'Highlights', Manual: 'Manual' };
const options = {
  Camera: [
    ['rotation', 'Orbit speed', 0.05, 3, 0.05, '°/s'],
    ['direction', 'Direction', [1, -1]],
    ['height', 'Camera height', 24, 210, 1, ' m'],
    ['tilt', 'Tilt', -84, 18, 1, '°'],
    ['fov', 'Field of view', 32, 68, 1, '°'],
    ['zoomSpeed', 'Zoom speed', 0.25, 3, 0.25, '×'],
    ['maxZoom', 'Zoom limit', 4, 60, 1, '×'],
    ['smoothing', 'Smoothing', 0.05, 1, 0.05, ' s'],
    ['manual', 'Allow dragging'],
    ['sway', 'Wind movement'],
    ['hide', 'Hide idle controls'],
  ],
  Graphics: [
    ['preset', 'Graphics preset', Object.keys(presets)],
    ['resolution', 'Resolution', ['Adaptive', 'Native', '720p', '1080p', '1440p', '2160p']],
    ['fps', 'Target frame rate', [15, 24, 30, 45, 60]],
    ['detail', 'Building detail', 1, 4, 1],
    ['people', 'Worker detail', 1, 4, 1],
    ['vehicles', 'Vehicle detail', 1, 4, 1],
    ['textures', 'Texture size', [256, 512]],
    ['shadow', 'Shadows', 0, 4, 1],
    ['reflection', 'Reflections', 0, 2, 1],
    ['trees', 'Tree density', 0, 2, 0.1, '×'],
    ['distance', 'View distance', 600, 1900, 50, ' m'],
    ['atmosphere', 'Atmospheric effects'],
    ['exposure', 'Exposure', 0.6, 1.5, 0.05, '×'],
  ],
  World: [
    ['seed', 'Seed', 'text'],
    ['size', 'City radius', 8, 16, 1, ' blocks'],
    ['downtown', 'Downtown density', 0.5, 1.8, 0.1, '×'],
    ['suburbs', 'Suburban density', 0.6, 1.4, 0.1, '×'],
    ['industry', 'Industry', 0, 1.2, 0.1, '×'],
    ['parks', 'Park frequency', 0, 0.32, 0.005],
    ['towers', 'High-rise frequency', 0.3, 1.4, 0.1, '×'],
    ['sports', 'Sports fields', 0, 0.2, 0.01],
    ['roads', 'Local streets', 0, 1, 1],
    ['terrain', 'Mountain height', 0, 2, 0.1, '×'],
    ['developed', 'Existing development', 0.5, 1, 0.01],
  ],
  Work: [
    ['projects', 'Target projects', 3, 30, 1],
    ['frequency', 'Start frequency', 0.1, 4, 0.1, '×'],
    ['renewal', 'Renovation rate', 0, 1, 0.01],
    ['demolition', 'Demolition rate', 0, 1, 0.01],
    ['companies', 'Firms per trade', 1, 6, 1],
    ['workers', 'Workers per firm', 1, 10, 1],
    ['fleet', 'Vehicles per type', 1, 16, 1],
    ['delivery', 'Delivery speed', 0.25, 4, 0.25, '×'],
    ['shortage', 'Supply delay risk', 0, 1, 0.01],
    ['duration', 'Task duration', 0.25, 4, 0.25, '×'],
    ['shift', 'Work shifts', ['Day', 'Extended', 'Continuous']],
    ['trades', 'Concurrent trades', 1, 6, 1],
    ['priority', 'Keep lifts watchable'],
  ],
  Activity: [
    ['traffic', 'Traffic', 0, 1.5, 0.1, '×'],
    ['pedestrians', 'Pedestrians', 0, 2, 0.1, '×'],
    ['residential', 'Residential', 0, 1.5, 0.1, '×'],
    ['commerce', 'Commercial', 0, 1.5, 0.1, '×'],
    ['recreation', 'Recreation', 0, 1.5, 0.1, '×'],
    ['vehicleSpeed', 'Vehicle speed', 0.1, 2, 0.1, '×'],
    ['workerSpeed', 'Worker speed', 0.1, 2, 0.1, '×'],
  ],
  Weather: [
    ['clock', 'Time of day', 0, 23.99, 0.01],
    ['daySpeed', 'Day cycle', 0, 5, 0.05, '×'],
    ['weather', 'Weather', Object.keys(weatherTypes)],
    ['season', 'Season', ['Spring', 'Summer', 'Autumn', 'Winter']],
    ['change', 'Change frequency', 0, 4, 0.1, '×'],
    ['weatherSpeed', 'Transition speed', 0.1, 3, 0.1, '×'],
    ['wind', 'Wind', 0, 24, 1, ' m/s'],
    ['fog', 'Extra fog', 0, 1, 0.01],
    ['clouds', 'Cloud cover', 0, 1, 0.01],
  ],
  Audio: [
    ['volume', 'Master', 0, 1, 0.01],
    ['cityVol', 'City ambience', 0, 1, 0.01],
    ['rainVol', 'Weather', 0, 1, 0.01],
    ['workVol', 'Construction', 0, 1, 0.01],
    ['carsVol', 'Traffic', 0, 1, 0.01],
  ],
  Saves: [['autoSave', 'Automatic saving']],
};
const escapeText = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (a) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[a]
  );
let panel = '',
  tab = 'Camera',
  pop = '',
  selected = '',
  layer = '',
  draft = {},
  toastTimer,
  idle = 0,
  clean = false,
  manualSave = false;
const audio = new CityAudio();
const button = (label, id, cls = '') =>
  '<button class="' + cls + '" data-act="' + id + '">' + label + '</button>';
const caption = (text, back = false) =>
  '<div class="title"><h2>' + text + '</h2>' + button(icon('close'), 'close') + '</div>';
const stat = (k, v) => '<div class="stat"><span>' + k + '</span><strong>' + escapeText(v) + '</strong></div>';
const pad2 = (x) => String(floor(x)).padStart(2, '0');
const fmtTime = (t, secs = false) =>
  pad2(t) + ':' + pad2((t * 60) % 60) + (secs ? ':' + pad2((t * 3600) % 60) : '');
function notify(msg) {
  clearTimeout(toastTimer);
  $('toast').hidden = false;
  $('toast').textContent = msg;
  toastTimer = setTimeout(() => ($('toast').hidden = true), 3100);
}
function wake() {
  idle = performance.now();
  if (!clean) $('overlay').classList.remove('dim');
}
function closeAll() {
  panel = '';
  pop = '';
  layer = '';
  dirty = true;
  $('panel').hidden = true;
  $('pop').hidden = true;
  document.querySelectorAll('[data-open]').forEach((e) => e.classList.remove('on'));
  wake();
}
function labelValue(k, v, s = '') {
  return k === 'clock'
    ? fmtTime(v)
    : ['developed', 'parks', 'sports', 'renewal', 'demolition', 'shortage', 'volume', 'clouds', 'fog'].includes(
          k
        ) || k.endsWith('Vol')
      ? Math.round(v * 100) + '%'
      : +Number(v).toFixed(2) + s;
}
function makeRows(rows) {
  return rows
    .map(([k, label, a, b, step, suffix]) => {
      let c = world.config,
        V =
          { clock: world.clock, height: target.y, tilt: (target.pitch * 180) / PI, fov: target.fov }[k] ??
          draft[k] ??
          c[k];
      let control = '';
      if (a === 'text')
        control = '<input data-pref="' + k + '" type="text" maxlength="48" value="' + escapeText(V) + '">';
      else if (Array.isArray(a))
        control =
          '<select data-pref="' +
          k +
          '">' +
          a
            .map(
              (x) =>
                '<option ' +
                (x === V ? 'selected' : '') +
                ' value="' +
                x +
                '">' +
                (k === 'direction'
                  ? x === 1
                    ? 'Clockwise'
                    : 'Counterclockwise'
                  : k === 'preset'
                    ? { Eco: 'Chromebook Eco', Balanced: 'Chromebook Balanced', Cinematic: '4K Cinematic' }[
                        x
                      ] || x
                    : k === 'resolution' && x === '2160p'
                      ? '4K · 2160p'
                      : x) +
                '</option>'
            )
            .join('') +
          '</select>';
      else if (a !== undefined)
        control =
          '<input type="range" data-pref="' +
          k +
          '" data-suffix="' +
          (suffix || '') +
          '" min="' +
          a +
          '" max="' +
          b +
          '" step="' +
          step +
          '" value="' +
          V +
          '" style="--val:' +
          (100 * (V - a)) / (b - a) +
          '%"><output>' +
          labelValue(k, V, suffix) +
          '</output>';
      else control = '<input data-pref="' + k + '" type="checkbox" ' + (V ? 'checked' : '') + '>';
      return '<label class="row"><span>' + label + '</span>' + control + '</label>';
    })
    .join('');
}
function settings() {
  let main =
    caption('Settings') +
    '<div class="tabs">' +
    Object.keys(options)
      .map((k) => button(k, 'tab-' + k, k === tab ? 'on' : ''))
      .join('') +
    '</div>' +
    makeRows(options[tab]);
  if (tab === 'Graphics') main += '<div id="info"></div>';
  if (tab === 'World')
    main +=
      '<p>These choices apply to the next city. Save this one first to keep a copy.</p><div class="actions">' +
      button('Build new city', 'build', 'primary') +
      '</div>';
  if (tab === 'Camera')
    main +=
      '<div class="actions">' +
      button('Home view', 'home') +
      button('Hide interface', 'clean') +
      '</div><p>Drag to pan. Scroll or pinch to zoom. Select a worksite to inspect it. Space pauses, H hides or restores controls, and F toggles fullscreen.</p>';
  if (tab === 'Work')
    main +=
      '<p>Existing assignments finish normally when you lower a limit. The day shift runs from 06:00 to 19:30. Road crews can work overnight.</p>';
  if (tab === 'Weather')
    main +=
      '<p>Set the day cycle to zero to hold the light steady. Set change frequency to zero to keep the weather.</p>';
  if (tab === 'Audio')
    main += '<div class="actions">' + button(audio.enabled ? 'Mute audio' : 'Enable audio', 'audio') + '</div>';
  if (tab === 'Saves') {
    main +=
      stat('City seed', world.config.seed) +
      stat('Completed projects', world.finished || world.log.length) +
      '<p>Your manual save is separate from automatic resume. Export a copy before clearing browser data.</p><div class="actions">' +
      button('Save city', 'save', 'primary') +
      button('Load city', 'load') +
      '</div><div class="actions">' +
      button('Export JSON', 'export') +
      button('Import JSON', 'import') +
      '</div><div class="actions">' +
      button('New city', 'new') +
      button('Reset city', 'reset') +
      '</div>';
    if (world.log.length)
      main +=
        '<h3>Recent history</h3>' +
        world.log
          .slice(0, 8)
          .map((e) => stat('Day ' + e.day, e.title))
          .join('');
  }
  $('panel').innerHTML = main;
}
function siteList() {
  let list = world.blocks.filter((b) => b.project).sort((a, b) => a.project.id - b.project.id);
  $('panel').innerHTML =
    caption('Active projects') +
    '<p>Select a project for a close view of the work.</p>' +
    list
      .map((b) => {
        let p = b.project,
          t = current(p)[0],
          active = t?.phase === 'working';
        return (
          '<button class="project" data-act="site-' +
          b.id +
          '"><span>' +
          escapeText(p.title) +
          '<em>' +
          escapeText(t?.label || typeNames[p.kind]) +
          '</em></span><span class="tag ' +
          (active ? 'run' : '') +
          '">' +
          (active ? 'Working' : 'Waiting') +
          '</span></button>'
        );
      })
      .join('');
}
function inspectText() {
  let b = world.blocks.find((b) => b.id === selected),
    p = b?.project;
  if (!p) return '<p>Work is complete. The city has reopened this site.</p>';
  let active = current(p),
    t = active[0],
    next = t && p.tasks.find((a) => a.phase === 'pending' && a.deps.includes(t.id));
  let rem = (p.tasks.reduce((n, t) => n + (t.n - t.done - t.frac) * t.sec, 0) * world.config.duration) / 3600;
  let info =
    '<span class="eyebrow">' +
    typeNames[p.kind] +
    (p.floors > 1 ? ' · ' + p.floors + ' floors' : '') +
    '</span>';
  if (!t) return info;
  info +=
    '<div class="stage"><span class="eyebrow">' +
    (t.level ? 'Floor ' + t.level + ' · ' : '') +
    t.done +
    ' of ' +
    t.n +
    ' installed</span><strong>' +
    escapeText(t.label) +
    '</strong><small class="' +
    (t.delay ? '' : 'running') +
    '">' +
    escapeText(t.delay || 'In progress') +
    '</small></div>';
  info +=
    stat('Contractor', t.crew < 0 ? 'Unassigned' : tradeLabels[t.trade] + (t.crew ? ' ' + (t.crew + 1) : '')) +
    stat(
      'Workers on site',
      active.reduce((a, t) => a + (t.phase === 'working' ? t.workers : 0), 0)
    ) +
    stat('Equipment', t.machine || 'Hand tools');
  if (t.material) info += stat('Stock on site', t.stock + ' · ' + t.material);
  if (next) info += stat('Up next', next.label);
  info += stat('Work remaining', '~' + Math.ceil(rem) + ' trade hours');
  if (active.length > 1)
    info +=
      '<h3>Other trades</h3>' +
      active
        .slice(1)
        .map((a) => stat(a.label, a.delay || 'Floor ' + (a.level || 1)))
        .join('');
  return info;
}
function inspection() {
  let p = world.blocks.find((b) => b.id === selected)?.project;
  $('panel').innerHTML =
    caption(escapeText(p?.title || 'Complete')) +
    '<div id="work">' +
    inspectText() +
    '</div><h3>Inspection view</h3><div class="tabs">' +
    ['Exterior', 'Frame', 'Services', 'Recent']
      .map((k) => button(k, 'layer-' + k, (layer || 'Exterior') === k ? 'on' : ''))
      .join('') +
    '</div><div class="actions">' +
    button('All projects', 'sites') +
    button('Center site', 'site-' + selected) +
    '</div>';
}
function openPanel(k) {
  let toggle = panel === k && k !== 'inspect';
  closeAll();
  if (toggle) return;
  panel = k;
  $('panel').hidden = false;
  $(k === 'inspect' ? 'sites' : k).classList.add('on');
  if (k === 'settings') settings();
  else if (k === 'sites') siteList();
  else inspection();
  $('panel').scrollTop = 0;
}
function openPop(k) {
  let toggle = pop === k;
  closeAll();
  if (toggle) return;
  pop = k;
  let el = $('pop'),
    a = $(k === 'time' ? 'clock' : k);
  a.classList.add('on');
  el.className = 'glass ' + k;
  el.hidden = false;
  let c = world.config;
  if (k === 'time') {
    el.style.left = '';
    el.innerHTML =
      '<small>Time & weather</small>' +
      makeRows(options.Weather.slice(0, 4)) +
      '<div class="actions">' +
      button('Environment settings', 'weather') +
      '</div>';
    return;
  }
  el.innerHTML =
    k === 'speed'
      ? '<small>Development speed</small>' +
        speeds
          .map((n) =>
            button(
              n === 1 ? 'Real time' : n === 2400 ? 'Accelerated · 2400×' : n + '×',
              'speed-' + n,
              'choice ' + (c.speed === n ? 'active' : '')
            )
          )
          .join('')
      : '<small>Crane camera</small>' +
        Object.entries(modes)
          .map(([k, v]) => button(v, 'mode-' + k, 'choice ' + (k === c.mode ? 'active' : '')))
          .join('') +
        '<small>Observation</small>' +
        button('Home view', 'home', 'choice') +
        button('View projects', 'sites', 'choice') +
        button('Hide interface   ·   H', 'clean', 'choice');
  let r = a.getBoundingClientRect();
  el.style.left = clamp(r.left + r.width / 2 - 116, 10, innerWidth - 242) + 'px';
}
function setWeather(v) {
  let c = world.config;
  c.weather = v;
  c.clouds = weatherTypes[v][0];
  if (paused) world.conditions = weatherTypes[v].slice();
  world.nextSky = world.dev + 11000 / Math.max(0.1, c.change);
  let slider = document.querySelector('[data-pref=clouds]');
  if (slider) {
    slider.value = c.clouds;
    slider.nextElementSibling.textContent = labelValue('clouds', c.clouds);
  }
}
function changePref(e) {
  let input = e.target,
    k = input.dataset.pref;
  if (!k) return;
  let c = world.config,
    v =
      input.type === 'checkbox'
        ? input.checked
        : input.type === 'range' || typeof c[k] === 'number'
          ? +input.value
          : input.value;
  if (input.type === 'range') {
    input.nextElementSibling.textContent = labelValue(k, v, input.dataset.suffix);
    input.style.setProperty('--val', (100 * (v - input.min)) / (input.max - input.min) + '%');
  }
  if (panel === 'settings' && tab === 'World') {
    draft[k] = v;
    return;
  }
  if (k === 'clock') world.clock = v;
  else if (k === 'height') {
    target.y = v;
    lookAt = null;
  } else if (k === 'tilt') {
    target.pitch = (v * PI) / 180;
    manual();
  } else if (k === 'fov') target.fov = v;
  else if (k === 'weather') setWeather(v);
  else c[k] = v;
  if (k === 'clouds' && paused) world.conditions[0] = v;
  if (k === 'maxZoom') target.zoom = Math.min(target.zoom, v);
  if (k === 'preset') {
    Object.assign(c, quality(v));
    settings();
  }
  if (k === 'textures' || k === 'preset') refreshAtlas();
  if (['preset', 'resolution', 'fps'].includes(k)) resize();
  if (['preset', 'shadow'].includes(k)) api?.shadows(c.shadow);
  if (['detail', 'preset', 'trees', 'distance', 'roads', 'residential', 'commerce'].includes(k)) rebuild = true;
  dirty = true;
  updateSmall();
}
function updateSmall() {
  let c = world.config,
    cam = world.cam;
  $('timeText').textContent = fmtTime(world.clock, true);
  $('day').textContent = 'DAY ' + pad2(world.day);
  let weather = world.conditions,
    ic =
      weather[1] > 0.2
        ? 'rain'
        : weather[0] > 0.72
          ? 'cloud'
          : world.clock < 6 || world.clock >= 18.6
            ? 'moon'
            : weather[0] > 0.32
              ? 'part'
              : 'sun';
  if ($('weatherIcon').dataset.icon !== ic) {
    $('weatherIcon').innerHTML = icon(ic);
    $('weatherIcon').dataset.icon = ic;
  }
  $('clock').title = c.weather + ' · Time and weather';
  $('speedText').textContent = c.speed + '×';
  $('modeText').textContent = modes[c.mode];
  $('factor').textContent = cam.zoom.toFixed(1) + '×';
  if (document.activeElement !== $('zoom')) $('zoom').value = (1000 * Math.log(cam.zoom)) / Math.log(c.maxZoom);
  $('zoom').style.setProperty('--val', $('zoom').value / 10 + '%');
  if (panel === 'inspect' && $('work')) $('work').innerHTML = inspectText();
  let info = $('info');
  if (info && api)
    info.textContent =
      api.name +
      '  ·  ' +
      canvas.width +
      ' × ' +
      canvas.height +
      '  ·  ' +
      (fps ? fps.toFixed(1) + ' fps' : 'Measuring…');
}
function pausedState() {
  $('pause').innerHTML = icon(paused ? 'play' : 'pause');
  $('pause').title = paused ? 'Resume' : 'Pause';
  $('pause').setAttribute('aria-label', $('pause').title);
  $('live').textContent = paused ? 'PAUSED' : 'LIVE';
  $('live').classList.toggle('paused', paused);
}
async function toggleAudio() {
  try {
    await audio.toggle();
    $('sound').innerHTML = icon(audio.enabled ? 'sound' : 'mute');
    $('sound').title = audio.enabled ? 'Mute sound' : 'Enable sound';
    $('sound').setAttribute('aria-label', $('sound').title);
    if (tab === 'Audio' && panel === 'settings') settings();
  } catch (e) {
    notify('This browser could not start audio.');
  }
}
function toggleFull() {
  (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(
    () => notify('Fullscreen unavailable here. Try the browser fullscreen key.')
  );
}
function observation() {
  closeAll();
  clean = !clean;
  $('overlay').classList.toggle('dim', clean);
  $('toast').hidden = true;
}
async function act(k) {
  const c = world.config;
  if (k === 'close') closeAll();
  else if (k === 'sites') openPanel('sites');
  else if (k === 'weather') {
    tab = 'Weather';
    openPanel('settings');
  } else if (k === 'home') {
    home();
    closeAll();
  } else if (k === 'clean') observation();
  else if (k === 'audio') await toggleAudio();
  else if (k.startsWith('mode-')) {
    c.mode = k.slice(5);
    highlightAt = 0;
    closeAll();
  } else if (k.startsWith('speed-')) {
    c.speed = +k.slice(6);
    closeAll();
  } else if (k.startsWith('tab-')) {
    tab = k.slice(4);
    settings();
    $('panel').scrollTop = 0;
  } else if (k.startsWith('layer-')) {
    layer = k.slice(6);
    if (layer === 'Exterior') layer = '';
    inspection();
  } else if (k.startsWith('site-')) {
    let b = world.blocks.find((b) => b.id === k.slice(5));
    if (b?.project) {
      selected = b.id;
      centerOn(b, true);
      openPanel('inspect');
    } else siteList();
  } else if (k === 'new') {
    tab = 'World';
    draft = { seed: 'Union ' + Math.floor(1000 + Math.random() * 9000) };
    settings();
  } else if (k === 'import') $('import').click();
  else if (k === 'export') storeCity.export(world);
  else if (k === 'save') {
    try {
      await storeCity.save('pinned', world);
      notify('City saved on this device');
    } catch (e) {
      notify(e.message);
    }
  } else if (['load', 'reset', 'build'].includes(k)) {
    let msg =
      k === 'load' ? 'Load your manual save?' : k === 'reset' ? 'Restart this seed?' : 'Build a new city?';
    $('panel').innerHTML =
      caption(msg) +
      '<p>This replaces the current city and its automatic resume point. Your manual save stays available.</p><div class="actions">' +
      button('Cancel', 'cancel') +
      button('Continue', 'confirm-' + k, 'primary') +
      '</div>';
  } else if (k === 'cancel') settings();
  else if (k.startsWith('confirm-')) {
    try {
      if (k === 'confirm-load') {
        let saved = await storeCity.get('pinned');
        if (!saved) throw Error('No manual save yet.');
        swapWorld(validated(saved));
      } else swapWorld(newWorld({ ...c, ...(k === 'confirm-build' ? draft : {}), mode: 'Orbit' }));
      draft = {};
      notify('City ready');
    } catch (e) {
      settings();
      notify(e.message);
    }
  }
  updateSmall();
  dirty = true;
}
function bindUI() {
  document.querySelectorAll('[data-icon]').forEach((e) => (e.innerHTML = icon(e.dataset.icon)));
  document.querySelectorAll('[aria-label]').forEach((e) => {
    if (e.tagName === 'BUTTON') e.title = e.getAttribute('aria-label');
  });
  document.querySelectorAll('[data-open]').forEach(
    (e) =>
      (e.onclick = () => {
        let k = e.dataset.open;
        if (['settings', 'sites'].includes(k)) openPanel(k);
        else openPop(k);
      })
  );
  $('pause').onclick = () => {
    paused = !paused;
    pausedState();
    dirty = true;
  };
  $('full').onclick = toggleFull;
  $('sound').onclick = toggleAudio;
  $('overlay').addEventListener('click', (e) => {
    let el = e.target.closest('[data-act]');
    if (el) act(el.dataset.act);
  });
  $('overlay').addEventListener('input', changePref);
  $('zoom').oninput = (e) => setZoom(world.config.maxZoom ** (e.target.value / 1000));
  $('zoom').onchange = () => $('zoom').blur();
  $('out').onclick = () => setZoom(target.zoom / 1.28);
  $('in').onclick = () => setZoom(target.zoom * 1.28);
  $('factor').onclick = () => setZoom(1);
  $('import').onchange = async (e) => {
    try {
      let f = e.target.files[0];
      if (!f) return;
      if (f.size > 16000000) throw Error('Save file is too large.');
      let w = validated(JSON.parse(await f.text()));
      if (confirm('Replace the current city with this file?')) {
        swapWorld(w);
        notify('Imported city');
      }
    } catch (err) {
      notify('Unable to import. Choose a SKYLINE JSON export.');
    } finally {
      e.target.value = '';
    }
  };
  document.onfullscreenchange = () => {
    $('full').innerHTML = icon(document.fullscreenElement ? 'shrink' : 'expand');
    resize();
  };
  document.addEventListener('keydown', (e) => {
    wake();
    if (e.key === 'Escape') {
      if (clean) observation();
      else closeAll();
      return;
    }
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === ' ') {
      e.preventDefault();
      $('pause').click();
    }
    if (e.key === 'h' || e.key === 'H') observation();
    if (e.key === 'f' || e.key === 'F') toggleFull();
    if (e.key === 'Home') home();
    if (['+', '=', '-'].includes(e.key)) setZoom(target.zoom * (e.key === '-' ? 0.8 : 1.25));
    if (e.key.startsWith('Arrow')) {
      manual();
      target.yaw += ((e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0) * 0.096) / target.zoom;
      target.pitch = clamp(
        target.pitch + ((e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0) * 0.066) / target.zoom,
        -1.48,
        0.32
      );
      dirty = true;
    }
  });
  window.addEventListener('pointermove', wake);
  window.addEventListener('pointerdown', wake);
  window.addEventListener('resize', resize);
  pausedState();
  wake();
}
function bindCamera() {
  let pointers = new Map(),
    start = null;
  let span = () => {
    let [a, b] = pointers.values();
    return Math.max(4, len(a.x - b.x, a.y - b.y));
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (clean) {
      observation();
      return;
    }
    let close = pop || panel;
    closeAll();
    pointers.set(e.pointerId, e);
    canvas.setPointerCapture(e.pointerId);
    start = !close && pointers.size === 1 ? [e.x, e.y] : null;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId) || !world.config.manual) return;
    let a = pointers.get(e.pointerId),
      s = pointers.size > 1 ? span() : 1;
    pointers.set(e.pointerId, e);
    if (pointers.size > 1) {
      setZoom((target.zoom * span()) / s);
      start = null;
      return;
    }
    if (start && len(start[0] - e.x, start[1] - e.y) < 4) return;
    start = null;
    manual();
    let factor = (2 * Math.tan((target.fov * PI) / 360)) / (innerHeight * target.zoom);
    target.yaw -= (e.x - a.x) * factor;
    target.pitch = clamp(target.pitch + (e.y - a.y) * factor, -1.48, 0.32);
    dirty = true;
  });
  canvas.addEventListener('pointerup', (e) => {
    pointers.delete(e.pointerId);
    if (start && len(start[0] - e.x, start[1] - e.y) < 5) {
      let b = pickSite(e.x, e.y);
      if (b) {
        selected = b.id;
        centerOn(b, true);
        openPanel('inspect');
      }
    }
    start = null;
  });
  canvas.addEventListener('pointercancel', (e) => {
    pointers.delete(e.pointerId);
    start = null;
  });
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      wake();
      setZoom(target.zoom * Math.exp(-clamp(e.deltaY, -220, 220) * 0.00168 * world.config.zoomSpeed));
    },
    { passive: false }
  );
  canvas.ondblclick = () => {
    if (!panel) setZoom(target.zoom * 1.72);
  };
}
