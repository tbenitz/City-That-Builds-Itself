'use strict';
// Automatic and pinned snapshots are separate, so opening a second city
// cannot overwrite a manual save. IndexedDB stays primary, OPFS is a mirror.
const storeCity = {
  async db() {
    if (!this.handle)
      this.handle = new Promise((resolve, reject) => {
        let req = indexedDB.open('skyline-camera', 1);
        req.onupgradeneeded = () => req.result.createObjectStore('cities');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    return this.handle;
  },
  async request(slot, value) {
    let db = await this.db();
    return new Promise((ok, fail) => {
      let t = db.transaction('cities', value ? 'readwrite' : 'readonly'),
        s = t.objectStore('cities');
      let req = value ? s.put(value, slot) : s.get(slot);
      t.oncomplete = () => ok(req.result);
      t.onabort = t.onerror = () => fail(t.error);
    });
  },
  async opfs(slot, value) {
    const root = await navigator.storage.getDirectory();
    let entry = await root.getFileHandle('skyline-' + slot + '.json', { create: !!value });
    if (!value) return JSON.parse(await (await entry.getFile()).text());
    let writer = await entry.createWritable();
    await writer.write(JSON.stringify(value));
    await writer.close();
  },
  async save(slot, w) {
    const copy = structuredClone(w);
    copy.saved = Date.now();
    const results = await Promise.allSettled([this.request(slot, copy), this.opfs(slot, copy)]);
    if (results.every((r) => r.status === 'rejected'))
      throw Error('Browser storage is unavailable. Use Export instead.');
  },
  async get(slot) {
    let results = await Promise.allSettled([this.request(slot), this.opfs(slot)]);
    let w = results
      .map((r) => r.value)
      .filter((a) => a?.version === 3)
      .sort((a, b) => b.saved - a.saved)[0];
    if (w) return w;
  },
  export(w) {
    let u = URL.createObjectURL(new Blob([JSON.stringify(w)], { type: 'application/json' }));
    let a = document.createElement('a');
    a.href = u;
    a.download = 'Skyline-Day-' + w.day + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1500);
  },
};
function validated(raw) {
  const fail = () => {
    throw Error('This file is not a compatible SKYLINE save.');
  };
  if (
    !raw ||
    raw.version !== 3 ||
    !raw.config ||
    !raw.cam ||
    !Array.isArray(raw.blocks) ||
    raw.blocks.length > 2000 ||
    !Array.isArray(raw.cars) ||
    raw.cars.length > 1200 ||
    !Array.isArray(raw.log) ||
    raw.log.length > 200 ||
    !Array.isArray(raw.conditions) ||
    raw.conditions.length !== 5
  )
    fail();
  let c = raw.config;
  for (let k in defaults)
    if (typeof c[k] !== typeof defaults[k] || (typeof c[k] === 'number' && !Number.isFinite(c[k]))) fail();
  if (
    !Object.hasOwn(weatherTypes, c.weather) ||
    !Object.hasOwn(presets, c.preset) ||
    ![256, 512].includes(c.textures) ||
    ![0, 1, 2, 3, 4].includes(c.shadow)
  )
    fail();
  for (let rows of Object.values(options))
    for (let [k, label, min, max] of rows) {
      if (typeof min === 'number' && (c[k] < min || c[k] > max)) fail();
      if (Array.isArray(min) && !min.includes(c[k])) fail();
    }
  for (let v of [
    ...Object.values(raw.cam),
    raw.day,
    raw.real,
    raw.clock,
    raw.dev,
    raw.drive,
    raw.anim,
    ...raw.conditions,
  ])
    if (!Number.isFinite(v)) fail();
  if (
    !Object.hasOwn(modes, c.mode) ||
    typeof c.seed !== 'string' ||
    c.seed.length > 48 ||
    raw.conditions.some((x) => abs(x) > 50)
  )
    fail();
  if (
    !speeds.includes(c.speed) ||
    raw.cam.zoom < 1 ||
    raw.cam.zoom > 80 ||
    raw.cam.fov < 20 ||
    raw.cam.fov > 80
  )
    fail();
  for (let b of raw.blocks) {
    if (
      !Object.hasOwn(typeNames, b.kind) ||
      !Number.isInteger(b.floors) ||
      b.floors > 90 ||
      b.floors < 1 ||
      b.id !== b.i + ',' + b.j ||
      abs(b.i) > 20 ||
      abs(b.j) > 20
    )
      fail();
    if (b.project) {
      let p = b.project;
      if (
        !Object.hasOwn(typeNames, p.kind) ||
        !Number.isInteger(p.floors) ||
        p.floors < 1 ||
        p.floors > 72 ||
        !p.site ||
        !Array.isArray(p.tasks) ||
        p.tasks.length > 1400
      )
        fail();
      p.site = projectSite(b, p.kind);
      if (
        p.previous &&
        (!Number.isInteger(p.previous.floors) ||
          p.previous.floors > 90 ||
          p.previous.floors < 1 ||
          !Object.hasOwn(typeNames, p.previous.kind))
      )
        fail();
      let expected = { kind: p.kind, mode: p.mode, floors: p.floors };
      plan(expected);
      if (expected.tasks.length !== p.tasks.length) fail();
      for (let [i, t] of p.tasks.entries()) {
        let e = expected.tasks[i];
        if (
          e.key !== t.key ||
          !Number.isInteger(t.done) ||
          t.done < 0 ||
          t.done > e.n ||
          !Number.isInteger(t.stock) ||
          t.stock < 0 ||
          t.stock > e.n ||
          !Number.isInteger(t.workers) ||
          t.workers < 0 ||
          t.workers > 24 ||
          !Number.isFinite(t.frac)
        )
          fail();
        for (let k of [
          'key',
          'label',
          'trade',
          'material',
          'n',
          'sec',
          'machine',
          'deps',
          'level',
          'id',
          'indoor',
        ])
          t[k] = e[k];
      }
    }
  }
  return raw;
}
