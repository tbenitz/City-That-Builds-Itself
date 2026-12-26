'use strict';
// Event-driven Web Audio. Distance and azimuth follow the crane camera.
class CityAudio {
  async toggle() {
    if (!this.ctx) {
      let c = (this.ctx = new AudioContext());
      this.out = c.createGain();
      this.out.connect(c.destination);
      this.noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
      let a = this.noise.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      this.beds = [105, 730, 4200, 230].map((hz, i) => {
        let f = c.createBiquadFilter(),
          s = c.createBufferSource(),
          g = c.createGain();
        g.gain.value = 0;
        s.buffer = this.noise;
        s.loop = true;
        f.type = i === 2 ? 'highpass' : 'lowpass';
        f.frequency.value = hz;
        s.connect(f).connect(g).connect(this.out);
        s.start();
        return g;
      });
      this.next = 0;
    }
    if (this.enabled) {
      await this.ctx.suspend();
      this.enabled = false;
    } else {
      await this.ctx.resume();
      this.enabled = true;
    }
  }
  pulse(hz, duration, amount, pan, noise = false, slide = 0.84) {
    let c = this.ctx,
      n = c.currentTime,
      g = c.createGain(),
      p = c.createStereoPanner(),
      f = c.createBiquadFilter(),
      s = noise ? c.createBufferSource() : c.createOscillator();
    p.pan.value = clamp(pan, -1, 1);
    f.frequency.value = hz * 1.35;
    if (noise) s.buffer = this.noise;
    else {
      s.type = hz < 190 ? 'triangle' : 'sine';
      s.frequency.value = hz;
      s.frequency.exponentialRampToValueAtTime(hz * slide, n + duration);
    }
    s.connect(f).connect(g).connect(p).connect(this.out);
    g.gain.setValueAtTime(0, n);
    g.gain.linearRampToValueAtTime(amount, n + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, n + duration);
    s.start();
    s.stop(n + duration);
  }
  update(w, v, pause) {
    if (!this.enabled) return;
    let c = w.config,
      now = this.ctx.currentTime;
    this.out.gain.setTargetAtTime(pause ? 0 : c.volume, now, 0.07);
    let [cloud, rain, snow, fog, wind] = w.conditions;
    let values = [
      c.cityVol * 0.49,
      c.rainVol * (c.wind + wind) * 0.012,
      c.rainVol * rain * 0.084,
      c.carsVol * c.traffic * 0.27,
    ];
    this.beds.forEach((b, i) => b.gain.setTargetAtTime(values[i], now, 0.4));
    if (pause || now < this.next) return;
    this.next = now + 0.16 + Math.random() * 0.32;
    let b = w.blocks.filter((b) => b.project && v.sees(b.x, b.z, 36));
    if (b.length) {
      let site = pick(Math.random, b),
        t = current(site.project)[0];
      if (t?.phase === 'working') {
        let pos = focusOf(site.project),
          q = v.project(pos),
          vol = clamp(((0.9 + w.cam.zoom * 0.28) * 60) / len(...axis(v.eye, pos)), 0.03, 0.9) * c.workVol;
        if (t.machine) this.pulse(t.machine.includes('crane') ? 158 : 74, 0.82, vol * 0.17, q[0]);
        if ([3, 4, 5, 7, 11].includes(t.trade))
          this.pulse(t.trade === 3 ? 1020 : 660, 0.14, vol * 0.32, q[0], true);
        if (t.trade === 8 || t.trade === 18) this.pulse(2400, 0.32, vol * 0.068, q[0], true);
        if ([1, 2, 15].includes(t.trade)) this.pulse(352, 0.79, vol * 0.32, q[0], true);
        if (t.machine && Math.random() < 0.093) this.pulse(910, 0.24, vol * 0.064, q[0], false, 1);
      }
    }
    if (Math.random() < c.traffic * 0.18) this.pulse(111, 1.47, c.carsVol * 0.04, sin(now), false, 0.51);
    if (w.clock > 6 && w.clock < 19 && rain < 0.4 && Math.random() < 0.071)
      this.pulse(1820, 0.38, c.cityVol * 0.024, cos(now), false, 1.5);
    if (rain > 0.92 && mod(w.real, 13.1) < 0.54) this.pulse(140, 2.94, c.rainVol * 0.89, 0.2, true);
  }
}
