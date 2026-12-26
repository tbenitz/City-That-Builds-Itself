// Run with node test/simulation.cjs. No network, bundler or packages required.
const { readFileSync } = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict'),
  path = require('node:path');
const scope = vm.createContext({ assert, console, structuredClone, performance });
for (const script of ['geometry', 'textures', 'world', 'models', 'city', 'build', 'storage', 'sound', 'ui']) {
  vm.runInContext(readFileSync(path.join(__dirname, '../src/' + script + '.js'), 'utf8'), scope, {
    filename: script + '.js',
  });
}
function test() {
  const config = { ...defaults, shift: 'Continuous', speed: 2400, priority: false, change: 0 };
  let w = newWorld(config),
    v = viewOf(w.cam, 16 / 9);
  assert.deepEqual(newWorld(config), w);
  assert.equal(w.blocks.filter((b) => b.project).length, 13);
  const first = w.blocks.find((b) => b.project?.id === 1);
  const task = first.project.tasks.find((t) => t.id === first.project.first);
  advance(w, 0.01, v);
  assert.equal(task.phase, 'working');
  assert.equal(task.key, 'beams');
  assert.equal(task.machine, 'Tower crane');
  assert.deepEqual(validated(JSON.parse(JSON.stringify(w))).config, w.config);
  assert.throws(() => validated({ version: 3, config: {} }));
  const crewCheck = new Set();
  function audit() {
    let hauling = 0;
    crewCheck.clear();
    for (let b of w.blocks)
      if (b.project) {
        let p = b.project,
          hoists = 0;
        for (let t of p.tasks) {
          if (t.phase === 'transit') hauling++;
          if (t.phase === 'working' || t.phase === 'built') {
            assert.ok(
              t.deps.every((i) => p.tasks[i].done === p.tasks[i].n),
              t.key + ' dependency'
            );
            if (t.material && t.phase === 'working') assert.equal(t.stock, t.n - t.done);
          }
          if (t.crew >= 0) {
            let id = t.trade + ':' + t.crew;
            assert.ok(!crewCheck.has(id), id);
            crewCheck.add(id);
            if (t.machine === 'Tower crane') hoists++;
          }
          assert.ok(t.done <= t.n && t.stock >= 0);
        }
        assert.ok(hoists <= 1);
        assert.equal(p.complete, p.tasks.filter((t) => t.phase === 'built').length);
      }
    assert.ok(hauling <= w.config.fleet);
  }
  let old = task.frac;
  w.config.wind = 20;
  advance(w, 0.02, v);
  assert.equal(task.frac, old);
  assert.equal(task.delay, 'Wind hold');
  w.config.wind = 1;
  let g = new Group();
  for (let j = 0; j < 4500; j++) {
    advance(w, 0.12, v);
    if (j % 30 === 0) audit();
    if (j % 200 === 0) {
      validated(JSON.parse(JSON.stringify(w)));
      for (let b of w.blocks)
        if (b.project) {
          site(g.reset(), b, w, 2, j % 400 ? 'Services' : '');
          for (let d of Object.values(g.data))
            assert.ok(d.a.subarray(0, d.n).every(Number.isFinite), 'non-finite instance attribute at ' + b.id);
        }
    }
  }
  assert.ok(w.finished > 13, 'director keeps scheduling');
  assert.ok(w.log.some((e) => e.mode === 'repair'));
  assert.ok(w.serial > 25);
  assert.ok(w.cars.every((a) => carPose(a).every(Number.isFinite)));
  for (let kind of Object.keys(typeNames)) {
    if (kind === 'vacant') continue;
    let b = w.blocks[0],
      p = startProject(w, b, kind, kind === 'home' ? 2 : kind === 'tower' ? 20 : 1, 'new', 'Test');
    for (let t of p.tasks) {
      t.done = t.n;
      t.phase = 'built';
    }
    site(g.reset(), b, w, 2, 'Frame');
    finishProject(w, b);
    cityBlock(b, w, 2);
  }
  console.log(
    'Passed dependency, stock, crew, crane, wind, geometry, import and redevelopment tests.',
    w.day,
    'days,',
    w.finished,
    'completed including fixtures.'
  );
}
vm.runInContext('(' + test.toString() + ')()', scope);
