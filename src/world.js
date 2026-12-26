'use strict';
const presets = {
  Eco: [1, 1, 1, 256, 1, 0, 0.6, 820, 24, 'Adaptive'],
  Balanced: [2, 2, 2, 512, 2, 1, 1, 1250, 30, 'Adaptive'],
  High: [3, 3, 3, 512, 3, 2, 1.2, 1500, 45, 'Native'],
  Ultra: [4, 4, 4, 512, 4, 2, 1.55, 1750, 60, 'Native'],
  Cinematic: [4, 4, 4, 512, 4, 2, 1.55, 1850, 24, '2160p'],
};
function quality(p) {
  return Object.fromEntries(
    [
      'detail',
      'people',
      'vehicles',
      'textures',
      'shadow',
      'reflection',
      'trees',
      'distance',
      'fps',
      'resolution',
    ].map((k, i) => [k, presets[p][i]])
  );
}
const defaults = {
  seed: 'Union 47',
  size: 12,
  downtown: 1,
  suburbs: 1,
  industry: 1,
  parks: 0.085,
  towers: 1,
  sports: 0.04,
  roads: 1,
  terrain: 1,
  developed: 0.91,
  projects: 13,
  frequency: 1,
  renewal: 0.38,
  demolition: 0.31,
  companies: 2,
  workers: 6,
  fleet: 6,
  delivery: 1,
  shortage: 0.07,
  duration: 1,
  shift: 'Day',
  trades: 3,
  traffic: 1,
  pedestrians: 1,
  residential: 1,
  commerce: 1,
  recreation: 1,
  speed: 60,
  vehicleSpeed: 1,
  workerSpeed: 1,
  daySpeed: 0.5,
  weatherSpeed: 1,
  priority: true,
  weather: 'Partly cloudy',
  season: 'Summer',
  change: 1,
  wind: 3,
  fog: 0,
  clouds: 0.48,
  exposure: 1,
  volume: 1,
  cityVol: 0.38,
  rainVol: 0.54,
  workVol: 0.72,
  carsVol: 0.45,
  mode: 'Orbit',
  rotation: 0.19,
  direction: 1,
  smoothing: 0.27,
  sway: false,
  zoomSpeed: 1,
  maxZoom: 30,
  manual: true,
  preset: 'Balanced',
  ...quality('Balanced'),
  atmosphere: true,
  autoSave: true,
  hide: true,
};
const startCam = () => ({ x: 12, y: 65, z: 18, yaw: 0.174, pitch: -0.214, zoom: 1, fov: 49 });
const weatherTypes = {
  Sunny: [0.13, 0, 0, 0, 0],
  'Partly cloudy': [0.48, 0, 0, 0, 0],
  Overcast: [0.94, 0, 0, 0.12, 1],
  'Light rain': [0.84, 0.28, 0, 0.19, 2],
  'Heavy rain': [0.98, 0.85, 0, 0.32, 5],
  Thunderstorm: [1, 1, 0, 0.5, 13],
  Fog: [0.79, 0, 0, 0.93, 0],
  'Light snow': [0.78, 0, 0.3, 0.25, 1],
  'Heavy snow': [0.9, 0, 0.78, 0.39, 5],
  Blizzard: [1, 0, 1, 0.88, 17],
  Windy: [0.47, 0, 0, 0.07, 14],
};
const typeNames = {
  tower: 'Office tower',
  mid: 'Apartments',
  home: 'House',
  park: 'Park',
  field: 'Football field',
  diamond: 'Ballpark',
  factory: 'Warehouse',
  road: 'Street renewal',
  walk: 'Sidewalk',
  shop: 'Retail',
  vacant: 'Open lot',
  utility: 'Water main',
};
const isStreet = (k) => ['road', 'utility', 'walk'].includes(k),
  isGreen = (k) => ['park', 'field', 'diamond'].includes(k);
const streetNames = [
  'Pearl',
  'Walnut',
  'Union',
  'Colfax',
  'Broadway',
  'Arch',
  'Monroe',
  'Summit',
  'Market',
  'Larimer',
  'Alder',
  'Orchard',
  'Lincoln',
  'Cherry',
  'Hudson',
  '15th',
  'Logan',
  'Speer',
  'Welton',
];
function newWorld(config) {
  let seed = hash(config.seed),
    randomGen = random(seed),
    r = randomGen,
    B = [],
    N = config.size;
  let w = {
    version: 3,
    config: { ...config },
    cam: startCam(),
    clock: 16.03,
    day: 1,
    dev: 0,
    real: 0,
    anim: 0,
    drive: 0,
    next: 0,
    nextSky: 10000,
    wet: 0,
    snow: 0,
    conditions: weatherTypes[config.weather].slice(),
    blocks: B,
    log: [],
    cars: [],
    serial: 0,
    crews: {},
    rand: seed,
  };
  for (let j = -N; j <= N; j++)
    for (let i = -N; i <= N; i++) {
      if (j === -4) continue;
      let key = i + ',' + j,
        x = i * 96,
        z = j * 96,
        d = len((i - 2) * 1.08, j + 7),
        urban = d < 2.8 * config.downtown,
        fringe = d < 5.1 * config.downtown || len(i, j) < 3.1,
        industrial = ((i < -2 && j < 2 && j >= -3) || (j > 5 && i > 0)) && r() < config.industry * 0.88;
      let kind = urban
        ? r() < 0.79 * config.towers
          ? 'tower'
          : 'mid'
        : industrial
          ? 'factory'
          : fringe
            ? pick(r, ['mid', 'mid', 'shop', 'mid', 'shop'])
            : 'home';
      if (r() < config.parks) kind = 'park';
      else if (r() < config.sports && !urban) kind = r() > 0.5 ? 'field' : 'diamond';
      let floors =
        kind === 'tower'
          ? floor((14 + 30 * r()) * clamp(1.42 - d * 0.24, 0.55, 1.4))
          : kind === 'mid'
            ? floor(3 + r() * (fringe ? 8 : 4))
            : kind === 'home'
              ? 1 + (r() < 0.57)
              : 1;
      let b = {
        id: key,
        i,
        j,
        x,
        z,
        seed: floor(r() * 4294967295),
        kind: r() > config.developed ? 'vacant' : kind,
        zone: kind,
        floors,
        age: r() * 36,
        rev: 0,
        project: null,
        road: 0,
      };
      if (!i && !j) {
        b.kind = 'mid';
        b.floors = 4;
      }
      if (key === '3,-6') {
        b.kind = 'tower';
        b.floors = 32;
        b.landmark = 1;
      }
      if (key === '-1,-6') {
        b.kind = 'tower';
        b.floors = 25;
        b.landmark = 2;
      }
      if (key === '-2,-5') {
        b.kind = 'mid';
        b.floors = 10;
      }
      if (key === '1,-3') {
        b.kind = 'tower';
        b.floors = 16;
      }
      if (key === '0,-2') b.kind = 'park';
      if (key === '-1,-2') {
        b.kind = 'mid';
        b.floors = 7;
      }
      if (key === '2,-3') b.kind = 'diamond';
      if (key === '2,-1') b.kind = 'home';
      if (key === '1,0') b.kind = 'home';
      if (key === '-1,0') {
        b.kind = 'mid';
        b.floors = 6;
      }
      if (key === '0,-3') {
        b.kind = 'mid';
        b.floors = 6;
      }
      B.push(b);
    }
  let starters = [
    ['0,-1', 'tower', 22, 'beams', 10, 'Union Square', 'new'],
    ['1,-1', 'home', 2, 'shingles', 0, 'Willow House', 'new'],
    ['1,-2', 'mid', 12, 'columns', 6, 'Market Lofts', 'new'],
    ['0,-2', 'road', 1, 'asphalt', 0, 'Market Avenue', 'repair'],
    ['-1,-1', 'factory', 1, 'remove', 0, 'Foundry Works', 'demolish'],
    ['2,-2', 'field', 1, 'turf', 0, 'East Athletic Club', 'new'],
    ['-1,-3', 'park', 1, 'plant', 0, 'Cottonwood Park', 'new'],
    ['2,0', 'home', 2, 'electric', 1, 'Maple Court', 'new'],
    ['-2,1', 'tower', 17, 'glaze', 4, 'Northline Center', 'new'],
    ['0,2', 'walk', 1, 'paving', 0, 'Pearl Promenade', 'repair'],
    ['2,2', 'mid', 5, 'slab', 0, 'Cedar Place', 'new'],
    ['-2,-2', 'utility', 1, 'pipe', 0, 'Walnut Water', 'repair'],
    ['1,-6', 'tower', 39, 'beams', 23, 'Grand Exchange', 'new'],
  ];
  for (let [key, kind, f, task, level, title, mode] of starters.slice(0, config.projects)) {
    let b = B.find((b) => b.id === key);
    if (!b) continue;
    if (!isStreet(kind)) {
      b.kind = mode === 'demolish' ? 'factory' : 'vacant';
      b.zone = kind;
      b.floors = f;
    }
    startProject(w, b, kind, f, mode, title, task, level);
  }
  seedTraffic(w);
  return w;
}
function drawRandom(w) {
  w.rand = (Math.imul(w.rand, 1664525) + 1013904223) >>> 0;
  return w.rand / 4294967296;
}
function projectSite(b, k) {
  let h = k === 'home',
    street = isStreet(k);
  return {
    x: b.x + (h ? -13 : 0),
    z: b.z + (street ? (k === 'walk' ? 40 : 48) : h ? 9 : 0),
    w: h ? 13 : street ? 72 : k === 'factory' ? 49 : k === 'mid' ? 32 : 37,
    d: h ? 10 : street ? 7 : k === 'factory' ? 33 : k === 'mid' ? 25 : 30,
    floorH: h ? 3.05 : k === 'factory' ? 9.5 : k === 'tower' ? 3.95 : 3.55,
  };
}
const trades = [
  'General',
  'Earthwork',
  'Concrete',
  'Steel',
  'Carpentry',
  'Roofing',
  'Exterior',
  'Masonry',
  'Electrical',
  'Plumbing',
  'Mechanical',
  'Drywall',
  'Painting',
  'Flooring',
  'Glazing',
  'Roadworks',
  'Utilities',
  'Landscape',
  'Demolition',
  'Lifting',
];
// A package has a predecessor list. Its integer cursor is the number of
// installed pieces. Remaining stock is reserved only for that package.
function plan(p) {
  let tasks = (p.tasks = []),
    tail = [],
    home = p.kind === 'home',
    hall = p.kind === 'factory',
    street = isStreet(p.kind);
  const add = (key, label, trade, material, n, sec, machine = '', deps = tail, level = 0, indoor = false) => {
    let id = tasks.length;
    tasks.push({
      key,
      label,
      trade,
      material,
      n,
      sec,
      machine,
      deps,
      level,
      indoor,
      id,
      done: 0,
      frac: 0,
      stock: 0,
      phase: 'pending',
      delay: '',
      workers: 0,
      crew: -1,
      arrive: 0,
      transit: 0,
    });
    tail = [id];
    return id;
  };
  add('survey', 'Survey & stake', 0, 'Stakes', 4, 72);
  if (p.mode === 'demolish') {
    add('disconnect', 'Isolate services', 16, '', 3, 110, 'Bucket truck');
    add('strip', 'Strip windows & cladding', 18, '', 8, 160, 'Boom lift');
    add('remove', 'Dismantle structural bays', 18, '', 12, 290, 'Tracked excavator');
    add('haul', 'Sort & haul debris', 18, '', 6, 200, 'Dump truck');
  }
  if (p.mode === 'renew') {
    add('strip', 'Remove old windows', 14, '', 8, 150, 'Boom lift');
    add('replace', 'Refit insulated glazing', 14, 'Windows', 8, 200, 'Boom lift');
    add('coat', 'Repaint exterior', 12, 'Paint', 8, 160, 'Scissor lift');
    add('reroof', 'Replace roof membrane', 5, 'Membrane', 8, 165, 'Telehandler');
    add('plant', 'New street trees', 17, 'Trees', 6, 120, 'Landscape truck');
    return;
  }
  if (street) {
    let sidewalk = p.kind === 'walk';
    add('mill', 'Cut existing surface', 15, '', 12, 105, sidewalk ? 'Mini excavator' : 'Milling machine');
    add('dig', 'Excavate service trench', 1, '', 12, 115, 'Wheeled excavator');
    add('pipe', 'Set pipe & drainage', 16, 'Pipes', 12, 137, 'Trencher');
    add('test', 'Test connections', 16, '', 2, 110);
    add('gravel', 'Spread gravel base', 15, 'Gravel', 12, 88, 'Motor grader');
    add('compact', 'Compact subgrade', 15, '', 12, 62, sidewalk ? 'Plate compactor' : 'Drum roller');
    if (sidewalk) {
      add('forms', 'Install curb forms', 4, 'Lumber', 12, 55);
      add('paving', 'Pour sidewalk panels', 2, 'Concrete', 12, 99, 'Concrete mixer');
      add('finish', 'Float & cut joints', 2, '', 12, 65, 'Power trowel');
      add('cure', 'Cure sidewalk', 0, '', 1, 450);
    } else {
      add('asphalt', 'Lay asphalt', 15, 'Asphalt', 12, 100, 'Asphalt paver');
      add('roll', 'Roll new asphalt', 15, '', 12, 68, 'Pneumatic roller');
      add('line', 'Apply lane markings', 15, 'Paint', 12, 71, 'Striping truck');
    }
    add('open', 'Sweep & reopen', 15, '', 4, 60, 'Street sweeper');
    return;
  }
  add('clear', 'Clear & grade', 1, '', 8, 110, 'Bulldozer');
  add('dig', 'Excavate', 1, '', 8, 133, home ? 'Backhoe' : 'Tracked excavator');
  add('pipe', 'Connect utilities', 16, 'Pipes', 5, 110, 'Trencher');
  if (isGreen(p.kind)) {
    add('grade', 'Shape terrain', 1, 'Topsoil', 8, 115, 'Scraper');
    add('soil', 'Prepare topsoil', 17, 'Topsoil', 10, 130, 'Wheel loader');
    add('paths', 'Lay paths', 15, 'Gravel', 10, 105, 'Compact track loader');
    add('turf', 'Roll out turf', 17, 'Turf', 14, 120, 'Skid steer');
    if (p.kind !== 'park') {
      add(
        'lines',
        p.kind === 'field' ? 'Stripe field' : 'Grade infield & baselines',
        15,
        'Paint',
        10,
        120,
        'Striping truck'
      );
      add('seats', 'Install bleachers', 3, 'Steel', 10, 138, 'Mobile crane');
      add('goals', 'Fixtures & stadium lights', 8, 'Light poles', 6, 150, 'Bucket truck');
    }
    add('plant', 'Plant trees', 17, 'Trees', 18, 155, 'Landscape truck');
    add('bench', 'Place benches & fences', 4, 'Lumber', 8, 110, 'Pickup');
    return;
  }
  if (p.kind === 'tower') add('piles', 'Drive foundation piles', 1, 'Steel', 12, 230, 'Crawler crane');
  add('forms', 'Set foundation forms', 4, 'Plywood', 8, 94, 'Pickup');
  add('rebar', 'Tie rebar', 2, 'Rebar', 10, 102, 'Knuckle boom');
  add('slab', 'Pour foundation', 2, 'Concrete', 8, 159, 'Concrete pump');
  add('cure', 'Cure foundation', 0, '', 1, 660);
  if (!home && !hall) add('mast', 'Assemble tower crane', 19, 'Crane sections', 7, 205, 'Mobile crane');
  let structural = tail,
    finish = [];
  const services = (l, deps) => {
    let e = add('electric', 'Route conduits', 8, 'Cable', 5, 165, 'Electrical van', deps, l, true);
    let a = add('plumb', 'Connect water lines', 9, 'Pipes', 4, 190, 'Plumbing van', deps, l, true);
    let m = add('hvac', 'Hang supply ducts', 10, 'Ducts', 4, 183, 'HVAC van', deps, l, true);
    add('inspect', 'Inspect rough-in', 0, '', 1, 154, '', [a, e, m], l, true);
    add('insulate', 'Fit insulation', 11, 'Insulation', 6, 132, '', tail, l, true);
    add('drywall', 'Hang drywall', 11, 'Drywall', 8, 125, '', tail, l, true);
    add('paint', 'Finish walls', 12, 'Paint', 5, 92, '', tail, l, true);
    finish.push(add('flooring', 'Install flooring', 13, 'Flooring', 5, 144, '', tail, l, true));
  };
  for (let l = 1; l <= p.floors; l++) {
    if (home) {
      add('joist', 'Set floor joists', 4, 'Lumber', 14, 74, '', structural, l);
      add('deck', 'Lay subfloor', 4, 'Plywood', 6, 92, 'Forklift', tail, l);
      add('stud', 'Raise framed walls', 4, 'Lumber', 12, 123, '', tail, l);
      add('partition', 'Frame partitions', 4, 'Lumber', 4, 94, 'Material truck', tail, l);
      structural = tail;
    } else {
      if (!hall) add('core', 'Cast lift core', 2, 'Concrete', 4, 147, 'Concrete pump', structural, l);
      add(
        'columns',
        'Set columns',
        3,
        'Steel',
        12,
        155,
        hall ? 'Mobile crane' : 'Tower crane',
        hall ? structural : tail,
        l
      );
      add(
        'beams',
        hall ? 'Hoist roof trusses' : 'Hoist steel beams',
        3,
        'Steel',
        17,
        188,
        hall ? 'Mobile crane' : 'Tower crane',
        tail,
        l
      );
      add('deck', 'Lay deck panels', 3, 'Steel deck', 6, 142, hall ? 'Rough-terrain crane' : '', tail, l);
      if (!hall) {
        add('pour', 'Pour floor slab', 2, 'Concrete', 6, 126, 'Concrete pump', tail, l);
        add('cure', 'Cure floor slab', 0, '', 1, 376, '', tail, l);
      }
      structural = tail;
      add(
        'glaze',
        hall ? 'Install metal siding' : 'Set curtain wall',
        14,
        hall ? 'Siding' : 'Windows',
        20,
        147,
        'Boom lift',
        structural,
        l
      );
      services(l, tail);
    }
  }
  if (home) {
    add('truss', 'Set roof trusses', 4, 'Lumber', 9, 145, 'Telehandler', structural);
    add('roof', 'Nail roof sheathing', 5, 'Plywood', 8, 100);
    add('felt', 'Roll underlayment', 5, 'Membrane', 6, 112);
    add('shingles', 'Install shingle courses', 5, 'Shingles', 24, 129, 'Roof van');
    add('cap', 'Install ridge & gutters', 5, 'Flashing', 4, 107);
    add('glaze', 'Install doors & windows', 14, 'Windows', 10, 116, 'Box truck');
    let sealed = tail;
    finish.push(add('siding', 'Apply siding & trim', 6, 'Siding', 20, 105, 'Scissor lift'));
    for (let l = 1; l <= p.floors; l++) services(l, sealed);
  } else {
    add('roof', 'Waterproof roof', 5, 'Membrane', 8, 182, '', structural);
    add('plantroom', 'Set rooftop equipment', 10, 'HVAC', 5, 162, hall ? 'Mobile crane' : 'Tower crane');
    finish.push(...tail);
    if (!hall) finish.push(add('lower', 'Remove tower crane', 19, '', 7, 174, 'Mobile crane', [...finish]));
  }
  add('backfill', 'Backfill perimeter', 1, 'Soil', 5, 120, 'Articulated hauler', finish);
  add('drive', 'Pour apron & walks', 2, 'Concrete', 6, 122, 'Concrete mixer', tail);
  add('plant', 'Finish landscaping', 17, 'Trees', 8, 151, 'Landscape truck');
  add('open', 'Clean & hand over', 0, '', 3, 110, home ? 'Moving truck' : 'Street sweeper');
}
function startProject(w, b, kind, floors, mode, title, task, level) {
  const p = (b.project = {
    id: ++w.serial,
    kind,
    floors,
    mode,
    title,
    site: projectSite(b, kind),
    previous: { kind: b.kind, floors: b.floors },
    started: w.dev,
    tasks: [],
    complete: 0,
  });
  plan(p);
  if (task) {
    let t = p.tasks.find((t) => t.key === task && t.level === level);
    if (t) {
      function ready(a) {
        if (a.done === a.n) return;
        a.deps.forEach((i) => ready(p.tasks[i]));
        a.done = a.n;
        a.phase = 'built';
        p.complete++;
      }
      t.deps.forEach((i) => ready(p.tasks[i]));
      if (kind === 'mid' || kind === 'tower') {
        for (let a of p.tasks) if (a.level > 0 && a.level <= level - 5) ready(a);
        let f = p.tasks.find((a) => a.key === 'glaze' && a.level === level - 4);
        if (f) ready(f);
      }
      t.done = task === 'beams' ? 7 : floor(t.n * 0.38);
      t.frac = task === 'beams' ? 0.49 : 0.31;
      t.stock = t.n - t.done;
      t.phase = 'ready';
      p.first = t.id;
    }
  }
  b.rev++;
  return p;
}
function current(p) {
  return p.tasks
    .filter((t) => t.phase !== 'pending' && t.phase !== 'built')
    .sort(
      (a, b) => (b.phase === 'working') - (a.phase === 'working') || (b.id === p.first) - (a.id === p.first)
    );
}
function finishProject(w, b) {
  let p = b.project;
  if (isStreet(p.kind)) {
    b.road++;
    b.patched = p.kind;
  } else {
    b.kind = p.kind;
    b.zone = p.kind;
    b.floors = p.floors;
    b.age = 0;
    b.assembled = p.mode !== 'renew' || !!b.assembled;
    b.paint = (b.paint || 0) + 1;
  }
  if (p.mode === 'renew') {
    b.coat = (b.coat || 0) + 1;
  } else if (!isStreet(p.kind)) {
    delete b.landmark;
  }
  w.finished = (w.finished || 0) + 1;
  w.log.unshift({ day: w.day, title: p.title, kind: p.kind, mode: p.mode, id: b.id, dev: w.dev });
  w.log.length = Math.min(150, w.log.length);
  b.project = null;
  b.rev++;
  b.last = w.dev;
  w.next = w.dev + 90 / w.config.frequency;
}
function director(w, view) {
  let c = w.config,
    r = () => drawRandom(w),
    active = w.blocks.filter((b) => b.project);
  if (active.length >= c.projects || w.dev < w.next) return;
  let visible = active.filter((b) => view.sees(b.x, b.z, 28, 70)).length,
    local = visible < Math.ceil(c.projects * 0.52);
  let candidates = w.blocks.filter(
    (b) =>
      !b.project &&
      (b.i || b.j) &&
      (!b.last || w.dev - b.last > 6000) &&
      len(b.x - w.cam.x, b.z - w.cam.z) < (local ? 470 : 890) &&
      (!local || view.sees(b.x, b.z, 30, 55))
  );
  if (!candidates.length) candidates = w.blocks.filter((b) => !b.project && (b.i || b.j));
  if (!candidates.length) return;
  let b = candidates.sort(
    (a, b) => b.age + (b.kind === 'vacant' ? 28 : 0) - (a.age + (a.kind === 'vacant' ? 28 : 0))
  )[floor(r() * Math.min(9, candidates.length))];
  let k = b.zone,
    f = b.floors,
    m = 'new';
  if (r() < 0.25 && b.j !== -5) {
    k = pick(r, ['walk', 'road', 'utility']);
    m = 'repair';
  } else if (b.kind !== 'vacant') {
    if (!isGreen(k) && r() < c.demolition) {
      m = 'demolish';
      if (k === 'shop' && r() < 0.72) k = 'mid';
      if (k === 'mid' && r() < 0.3) k = 'tower';
    } else if (!isGreen(k) && r() < c.renewal) {
      m = 'renew';
    } else if (isGreen(k)) k = pick(r, ['park', 'field', 'diamond']);
    else {
      k = pick(r, ['walk', 'road', 'utility']);
      m = 'repair';
    }
  }
  if (m === 'renew') k = b.kind;
  if (b.j === -5 && isStreet(k)) {
    k = 'walk';
  }
  if (m !== 'renew')
    f =
      k === 'tower'
        ? 16 + floor(r() * 19)
        : k === 'mid'
          ? 4 + floor(r() * 7)
          : k === 'home'
            ? 1 + floor(r() * 2)
            : 1;
  let title =
    pick(r, streetNames) +
    ' ' +
    {
      home: 'Residence',
      tower: 'Tower',
      factory: 'Works',
      mid: 'Place',
      shop: 'Market',
      park: 'Gardens',
      field: 'Field',
      diamond: 'Diamond',
      road: 'Avenue',
      walk: 'Walk',
      utility: 'Main',
    }[k];
  startProject(w, b, k, f, m, title);
  w.next = w.dev + 200 / c.frequency;
}
function shiftOpen(w, p, t) {
  const s = w.config.shift;
  return (
    s === 'Continuous' ||
    isStreet(p.kind) ||
    t.key === 'cure' ||
    (s === 'Extended' ? w.clock >= 5 && w.clock < 22 : w.clock >= 6 && w.clock < 19.5)
  );
}
function schedule(w, dt, dev, view) {
  let c = w.config,
    [cloud, rain, snow, fog, wind] = w.conditions;
  let projects = w.blocks.filter((b) => b.project).sort((a, b) => a.project.id - b.project.id);
  let avail = {},
    used = {},
    cargo = 0;
  for (let b of projects)
    for (let t of b.project.tasks) {
      if (t.phase === 'transit') cargo++;
      if (t.crew >= 0) {
        used[t.trade + ':' + t.crew] = true;
        if (t.machine) avail[t.machine] = (avail[t.machine] || 0) + 1;
      }
    }
  for (let b of projects) {
    let p = b.project,
      live = current(p);
    for (let t of p.tasks) {
      if (live.length >= c.trades) break;
      if (t.phase !== 'pending' || !t.deps.every((i) => p.tasks[i].phase === 'built')) continue;
      t.phase = t.material ? 'order' : 'ready';
      live.push(t);
    }
    for (let t of live) {
      let m = t.machine,
        need = Math.min(
          c.workers,
          t.key === 'cure' ? 0 : t.indoor ? 3 : t.trade === 3 ? 7 : t.key === 'shingles' ? 3 : 5
        );
      let release = () => {
        if (t.crew >= 0) {
          delete used[t.trade + ':' + t.crew];
          if (m) avail[m]--;
          t.crew = -1;
          t.workers = 0;
        }
      };
      t.delay = '';
      if (t.phase === 'order') {
        if (cargo >= c.fleet) {
          t.delay = 'Awaiting delivery truck';
          continue;
        }
        t.late = drawRandom(w) < c.shortage;
        t.transit = (210 + drawRandom(w) * 170 + (t.late ? 850 : 0)) / c.delivery;
        t.arrive = t.transit;
        t.phase = 'transit';
        cargo++;
      }
      if (t.phase === 'transit') {
        t.arrive -= dev;
        if (t.arrive > 0) {
          t.delay = (t.late ? 'Supplier delay · ' : 'Delivery · ') + t.material;
          continue;
        }
        t.stock = t.n - t.done;
        cargo--;
        t.phase = 'ready';
      }
      let hold = !shiftOpen(w, p, t)
        ? 'Off shift'
        : !t.indoor && wind + c.wind > 13 && /crane|lift/i.test(m)
          ? 'Wind hold'
          : !t.indoor && rain > 0.62 && [2, 5, 12, 15].includes(t.trade)
            ? 'Rain hold'
            : !t.indoor && snow > 0.87 && t.trade === 5
              ? 'Snow hold'
              : '';
      if (hold) {
        release();
        t.phase = 'ready';
        t.delay = hold;
        continue;
      }
      if (t.phase === 'ready') {
        if (m === 'Tower crane' && live.some((a) => a !== t && a.crew >= 0 && a.machine === m)) {
          t.delay = 'Crane occupied';
          continue;
        }
        if (m && (avail[m] || 0) >= c.fleet) {
          t.delay = 'Waiting for ' + m.toLowerCase();
          continue;
        }
        let j = 0;
        while (used[t.trade + ':' + j]) j++;
        if (j >= c.companies) {
          t.delay = 'Waiting for ' + trades[t.trade].toLowerCase() + ' crew';
          continue;
        }
        t.crew = j;
        used[t.trade + ':' + j] = true;
        t.workers = need;
        if (m) avail[m] = (avail[m] || 0) + 1;
        let key = t.trade + ':' + j,
          last = w.crews[key] || [0, 0];
        t.from = last;
        t.arrive = t.transit =
          p.first === t.id || !need ? 0 : Math.min(540, len(last[0] - b.x, last[1] - b.z) * 0.64 + 32);
        w.crews[key] = [b.x, b.z];
        t.phase = 'dispatch';
      }
      if (t.phase === 'dispatch') {
        t.arrive -= dev;
        if (t.arrive > 0) {
          t.delay = 'Crew en route';
          continue;
        }
        t.phase = 'working';
      }
      if (t.phase !== 'working') continue;
      if (t.material && t.stock <= 0) {
        release();
        t.phase = 'order';
        continue;
      }
      let step =
        (dev / (t.sec * c.duration)) *
        (t.indoor ? 1 : 1 - snow * 0.56 - rain * 0.21) *
        (!need ? 1 : Math.min(1.32, t.workers / 3.5));
      if (c.priority) step = Math.min(step, dt * (/crane/i.test(m) ? 0.23 : 0.84));
      t.frac += step;
      let inc = Math.min(t.n - t.done, floor(t.frac), t.material ? t.stock : Infinity);
      if (inc) {
        t.frac -= inc;
        t.done += inc;
        if (t.material) t.stock -= inc;
        p.recent = t.id;
        p.recentTime = w.dev;
        if (t.done >= t.n) {
          release();
          t.phase = 'built';
          t.frac = 0;
          p.complete++;
        }
      }
    }
    if (p.complete === p.tasks.length) finishProject(w, b);
  }
  director(w, view);
}
function signal(i, j, time) {
  return mod(time + mod(i * 3 + j * 7, 13), 26);
}
function seedTraffic(w) {
  let r = () => drawRandom(w);
  for (let j = -4; j <= 4; j++)
    for (let i = -4; i <= 4; i++)
      for (let dir = 0; dir < 4; dir++) {
        if (j === -4 && dir % 2 && i % 3 !== 0) continue;
        let truck = i < -2 ? 0.34 : 0.09;
        w.cars.push({
          i,
          j,
          dir,
          s: r() * 72 + 6,
          v: 3 + r() * 8,
          turn: 0,
          model:
            r() < truck
              ? pick(r, ['Box truck', 'Semi', 'Pickup'])
              : pick(r, ['Sedan', 'Sedan', 'SUV', 'SUV', 'Sedan', 'Bus', 'Pickup', 'Cargo van', 'Bike']),
          seed: floor(r() * 10000),
          use: r(),
        });
      }
}
const steps = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
function carPose(a) {
  let [dx, dz] = steps[a.dir],
    x = a.i * 96 + 48,
    z = a.j * 96 + 48;
  let dir = (a.dir * PI) / 2;
  if (!a.turn || a.s < 85) {
    let lane = a.diverted && !dz ? -1.85 * dx : 2.5;
    return [x + dx * a.s - dz * lane, z + dz * a.s + dx * lane, dir];
  }
  let [X, Z] = steps[mod(a.dir + a.turn, 4)],
    t = clamp((a.s - 85) / 18);

  let cx = x + 96 * dx,
    cz = z + 96 * dz;
  let bez = (a, b, c) => mix(mix(a, b, t), mix(b, c, t), t);
  return [
    bez(cx - 11 * dx - 2.5 * dz, cx - 2.5 * (dz + Z), cx + 7 * X - 2.5 * Z),
    bez(cz - 11 * dz + 2.5 * dx, cz + 2.5 * (dx + X), cz + 7 * Z + 2.5 * X),
    dir + (t * a.turn * PI) / 2,
  ];
}
function traffic(w, dt) {
  let c = w.config,
    closed = new Set(),
    lanes = new Map();
  for (let b of w.blocks)
    if (b.project && ['road', 'utility'].includes(b.project.kind)) closed.add(b.i + ',' + b.j);
  let night = w.clock < 5.8 || w.clock > 21.5;
  let blocked = (i, j, d) =>
    d % 2 ? (d === 1 ? j : j - 1) === -5 && i % 3 !== 0 : closed.has((d === 0 ? i + 1 : i) + ',' + j);
  for (let a of w.cars) {
    a.active = a.use < c.traffic * 0.84 * (night ? 0.4 : 1) * (a.j >= 0 ? c.residential : c.commerce);
    if (!a.active) continue;
    // At a new closure, re-route vehicles which have not entered the work zone.
    // A vehicle already in the segment clears the site via the adjacent lane.
    if (blocked(a.i, a.j, a.dir) && a.s < 8) {
      let option = [1, -1, 2].map((k) => mod(k + a.dir, 4)).find((d) => !blocked(a.i, a.j, d));
      if (option !== undefined) {
        a.dir = option;
        a.chosen = false;
        a.turn = 0;
      }
    }
    a.diverted = blocked(a.i, a.j, a.dir);
    let key = a.i + ',' + a.j + ',' + a.dir;
    if (!lanes.has(key)) lanes.set(key, []);
    lanes.get(key).push(a);
  }
  for (let lane of lanes.values()) {
    lane.sort((a, b) => b.s - a.s);
    let ahead = 1e3;
    for (let a of lane) {
      let [dx, dz] = steps[a.dir],
        i = a.i + dx,
        j = a.j + dz;
      if (a.s > 57 && !a.chosen) {
        let force = blocked(i, j, a.dir) || abs(i) > 5 || abs(j) > 5;
        a.turn = force || drawRandom(w) < 0.28 ? (drawRandom(w) < 0.63 ? 1 : -1) : 0;
        if (blocked(i, j, mod(a.dir + a.turn, 4))) a.turn = -a.turn;
        if (blocked(i, j, mod(a.dir + a.turn, 4))) a.turn = 2;
        a.chosen = true;
      }
      let phase = signal(i, j, w.drive),
        red = a.dir % 2 ? phase < 13 || phase > 24 : phase > 11;
      let stop = Math.min(
        ahead - (a.model === 'Bus' || a.model === 'Semi' ? 11 : 7),
        red && a.s < 84 ? 83 : 120
      );
      let target = Math.min(
        a.model === 'Bike' ? 5 : a.turn && a.s > 77 ? 7 : 10 + (a.seed % 5),
        Math.max(0, (stop - a.s) * 1.5)
      );
      a.v += clamp(target - a.v, -8 * dt, 3 * dt);
      a.s += Math.max(0, Math.min(a.v * dt, stop - a.s));
      ahead = a.s;
      if (a.s >= (a.turn ? 103 : 96)) {
        a.i = i;
        a.j = j;
        a.dir = mod(a.dir + a.turn, 4);
        a.turn = 0;
        a.chosen = false;
        a.s -= 96;
        if (abs(i) > 5 || abs(j) > 5) {
          a.i = clamp(i, -5, 5);
          a.j = clamp(j, -5, 5);
          a.dir = abs(i) > 5 ? (i > 0 ? 2 : 0) : j > 0 ? 3 : 1;
          a.s = 8;
        }
      }
    }
  }
}
function advance(w, dt, v) {
  let c = w.config,
    dev = dt * c.speed;
  w.real += dt;
  w.drive += dt * c.vehicleSpeed;
  w.anim += dt * c.workerSpeed;
  w.dev += dev;
  w.clock += (dev * c.daySpeed) / 3600;
  if (w.clock >= 24) {
    w.day += floor(w.clock / 24);
    w.clock %= 24;
    for (let b of w.blocks) b.age += 1 / 365;
  }
  if (w.dev >= w.nextSky && c.change > 0) {
    c.weather = pick(
      () => drawRandom(w),
      Object.keys(weatherTypes).filter((x) => c.season === 'Winter' || !/snow|Blizzard/i.test(x))
    );
    c.clouds = weatherTypes[c.weather][0];
    w.nextSky = w.dev + (5800 + drawRandom(w) * 11400) / c.change;
  }
  let target = weatherTypes[c.weather];
  for (let j = 0; j < 5; j++)
    w.conditions[j] = mix(w.conditions[j], j ? target[j] : c.clouds, 1 - Math.exp(-dt * c.weatherSpeed * 0.6));
  w.wet = clamp(w.wet + dt * (w.conditions[1] * 0.14 - 0.017));
  w.snow = clamp(w.snow + dt * (w.conditions[2] * 0.084 - 0.004 - w.conditions[1] * 0.015));
  schedule(w, dt, dev, v);
  traffic(w, dt * c.vehicleSpeed);
}
