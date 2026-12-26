'use strict';
async function loadAtlas(size) {
  if (location.protocol !== 'file:' && window.Worker && window.OffscreenCanvas) {
    try {
      return await new Promise((ok, bad) => {
        let w = new Worker('src/atlas-worker.js');
        w.onerror = (e) => {
          w.terminate();
          bad(e);
        };
        w.onmessage = (e) => {
          w.terminate();
          ok(e.data);
        };
        w.postMessage(size);
      });
    } catch (e) {
      console.warn('Using synchronous texture generation', e);
    }
  }
  return atlas(size);
}
class Backend {
  constructor(canvas) {
    this.canvas = canvas;
    this.batches = {};
    this.objects = 0;
  }
  upload(name, groups) {
    let cache = (this.batches[name] ??= {});
    for (let key in meshData) {
      let count = 0;
      for (let g of groups) count += g.data[key]?.n || 0;
      let b = (cache[key] ??= {});
      b.count = count / MATLEN;
      if (!count) continue;
      if (!b.data || b.data.length < count) b.data = new Float32Array(Math.ceil(count * 1.25));
      let i = 0;
      for (let g of groups) {
        let block = g.data[key];
        if (block?.n) {
          b.data.set(block.a.subarray(0, block.n), i);
          i += block.n;
        }
      }
      this.transfer(key, b, b.data.subarray(0, count));
    }
  }
  visit(pass, fn) {
    for (let set of ['motion', 'near', 'far', 'horizon', 'sky']) {
      if (pass && (set === 'horizon' || set === 'sky' || (pass === 1 && set === 'far'))) continue;
      for (let shape in this.batches[set]) {
        let b = this.batches[set][shape];
        if (b.count) fn(b, this.geom[shape]);
      }
    }
  }
}
class GL extends Backend {
  async init(tex, config) {
    this.name = 'WebGL 2';
    const gl = (this.gl = this.canvas.getContext('webgl2', {
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    }));
    if (!gl) throw Error('WebGL 2 unavailable. Enable graphics acceleration and reload.');
    this.programs = [0, 1, 2].map((i) => {
      let p = gl.createProgram(),
        { vs, fs } = shaderSource(false, i);
      for (let [type, s] of [
        [gl.VERTEX_SHADER, vs],
        [gl.FRAGMENT_SHADER, fs],
      ]) {
        let shader = gl.createShader(type);
        gl.shaderSource(shader, s);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(p, shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
      gl.useProgram(p);
      gl.uniformBlockBinding(p, gl.getUniformBlockIndex(p, 'Scene'), 0);
      ['img', 'sa', 'sb'].forEach((x, j) => gl.uniform1i(gl.getUniformLocation(p, x), j));
      return p;
    });
    this.uniform = gl.createBuffer();
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, this.uniform);
    this.geom = {};
    for (let k in meshData) {
      let { v, i } = meshData[k],
        vert = gl.createBuffer(),
        ind = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vert);
      gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ind);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW);
      this.geom[k] = { vert, ind, num: i.length };
    }
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    this.img = gl.createTexture();
    this.maps = [];
    this.changeTexture(tex);
    this.shadows(config.shadow);
  }
  changeTexture({ size, layers }) {
    let g = this.gl,
      t = g.TEXTURE_2D_ARRAY;
    g.activeTexture(g.TEXTURE0);
    g.bindTexture(t, this.img);
    g.texImage3D(t, 0, g.RGBA8, size, size, layers.length, 0, g.RGBA, g.UNSIGNED_BYTE, null);
    layers.forEach((a, i) => g.texSubImage3D(t, 0, 0, 0, i, size, size, 1, g.RGBA, g.UNSIGNED_BYTE, a));
    g.generateMipmap(t);
    let ext = g.getExtension('EXT_texture_filter_anisotropic');
    if (ext) g.texParameterf(t, ext.TEXTURE_MAX_ANISOTROPY_EXT, 2);
  }
  shadows(q) {
    let g = this.gl,
      t = g.TEXTURE_2D;
    this.q = q;
    this.maps.forEach((m) => {
      g.deleteTexture(m.tex);
      g.deleteFramebuffer(m.fb);
    });
    this.maps = [0, 1].map((i) => {
      let size = i && q < 2 ? 4 : [4, 1024, 1536, 2048, 4096][q],
        tex = g.createTexture(),
        fb = g.createFramebuffer();
      g.activeTexture(g.TEXTURE1 + i);
      g.bindTexture(t, tex);
      g.texImage2D(t, 0, g.DEPTH_COMPONENT24, size, size, 0, g.DEPTH_COMPONENT, g.UNSIGNED_INT, null);
      for (let key of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(t, key, g.LINEAR);
      g.texParameteri(t, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE);
      g.texParameteri(t, g.TEXTURE_COMPARE_FUNC, g.LEQUAL);
      g.bindFramebuffer(g.FRAMEBUFFER, fb);
      g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, t, tex, 0);
      g.drawBuffers([g.NONE]);
      g.readBuffer(g.NONE);
      return { tex, fb, size };
    });
    g.bindFramebuffer(g.FRAMEBUFFER, null);
  }
  transfer(k, b, data) {
    let g = this.gl,
      { vert, ind } = this.geom[k];
    if (!b.vao) {
      b.vao = g.createVertexArray();
      g.bindVertexArray(b.vao);
      b.buf = g.createBuffer();
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ind);
      g.bindBuffer(g.ARRAY_BUFFER, vert);
      for (let i = 0; i < 8; i++) {
        if (i === 3) g.bindBuffer(g.ARRAY_BUFFER, b.buf);
        g.enableVertexAttribArray(i);
        g.vertexAttribPointer(
          i,
          [3, 3, 2, 4, 4, 4, 4, 4][i],
          g.FLOAT,
          false,
          i < 3 ? 32 : 80,
          i < 3 ? i * 12 : (i - 3) * 16
        );
        if (i >= 3) g.vertexAttribDivisor(i, 1);
      }
      g.bindVertexArray(null);
    }
    g.bindBuffer(g.ARRAY_BUFFER, b.buf);
    g.bufferData(g.ARRAY_BUFFER, data, g.DYNAMIC_DRAW);
  }
  draw(u, passes) {
    let g = this.gl;
    g.bindBuffer(g.UNIFORM_BUFFER, this.uniform);
    g.bufferData(g.UNIFORM_BUFFER, u, g.DYNAMIC_DRAW);
    for (let i of passes) {
      let m = this.maps[i - 1];
      g.bindFramebuffer(g.FRAMEBUFFER, m?.fb || null);
      g.viewport(0, 0, m?.size || g.drawingBufferWidth, m?.size || g.drawingBufferHeight);
      g.useProgram(this.programs[i]);
      g.clear(g.DEPTH_BUFFER_BIT | (!i ? g.COLOR_BUFFER_BIT : 0));
      this.visit(i, (b, mesh) => {
        g.bindVertexArray(b.vao);
        g.drawElementsInstanced(g.TRIANGLES, mesh.num, g.UNSIGNED_SHORT, 0, b.count);
      });
    }
  }
}
class GPU extends Backend {
  async init(tex, config, adapter) {
    this.name = 'WebGPU';
    let d = (this.d = await adapter.requestDevice()),
      B = GPUBufferUsage;
    this.format = navigator.gpu.getPreferredCanvasFormat();
    d.lost.then((info) => this.onLost?.(info.message));
    d.pushErrorScope('validation');
    this.uniform = d.createBuffer({ size: fields.length * 16, usage: B.UNIFORM | B.COPY_DST });
    this.geom = {};
    function buffer(src, usage) {
      let b = d.createBuffer({ size: (src.byteLength + 3) & ~3, usage, mappedAtCreation: true });
      new src.constructor(b.getMappedRange(), 0, src.length).set(src);
      b.unmap();
      return b;
    }
    for (let k in meshData) {
      let { v, i } = meshData[k];
      this.geom[k] = { vert: buffer(v, B.VERTEX), ind: buffer(i, B.INDEX), num: i.length };
    }
    this.sampler = d.createSampler({
      minFilter: 'linear',
      magFilter: 'linear',
      mipmapFilter: 'linear',
      addressModeU: 'repeat',
      addressModeV: 'repeat',
      maxAnisotropy: 2,
    });
    this.cmp = d.createSampler({ compare: 'less-equal', minFilter: 'linear', magFilter: 'linear' });
    this.msaa = config.preset === 'Eco' ? 1 : 4;
    this.pipes = await Promise.all(
      [0, 1, 2].map(async (i) => {
        let { vs, fs } = shaderSource(true, i);
        let shaders = [vs, fs].map((code) => d.createShaderModule({ code }));
        for (let shader of shaders) {
          let messages = (await shader.getCompilationInfo()).messages.filter((x) => x.type === 'error');
          if (messages.length) throw Error(messages.map((x) => x.lineNum + ' ' + x.message).join('\n'));
        }
        return d.createRenderPipelineAsync({
          layout: 'auto',
          vertex: {
            module: shaders[0],
            entryPoint: 'main',
            buffers: [
              {
                arrayStride: 32,
                attributes: [3, 3, 2].map((s, j) => ({
                  shaderLocation: j,
                  offset: j * 12,
                  format: 'float32x' + s,
                })),
              },
              {
                arrayStride: 80,
                stepMode: 'instance',
                attributes: [0, 1, 2, 3, 4].map((j) => ({
                  shaderLocation: j + 3,
                  offset: j * 16,
                  format: 'float32x4',
                })),
              },
            ],
          },
          fragment: { module: shaders[1], entryPoint: 'main', targets: i ? [] : [{ format: this.format }] },
          primitive: { cullMode: 'back' },
          multisample: { count: i ? 1 : this.msaa },
          depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
        });
      })
    );
    this.maps = [];
    this.changeTexture(tex);
    this.shadows(config.shadow);
    let error = await d.popErrorScope();
    if (error) throw Error(error.message);
    this.ctx = this.canvas.getContext('webgpu');
    this.ctx.configure({ device: d, format: this.format, alphaMode: 'opaque' });
  }
  changeTexture({ size, layers }) {
    let d = this.d,
      T = GPUTextureUsage;
    this.img?.destroy();
    this.img = d.createTexture({
      size: [size, size, layers.length],
      format: 'rgba8unorm',
      mipLevelCount: Math.log2(size) + 1,
      usage: T.TEXTURE_BINDING | T.COPY_DST,
    });
    for (let i = 0; i < layers.length; i++) {
      let a = layers[i];
      for (let w = size, m = 0; w >= 1; w >>= 1, m++) {
        d.queue.writeTexture({ texture: this.img, origin: [0, 0, i], mipLevel: m }, a, { bytesPerRow: w * 4 }, [
          w,
          w,
          1,
        ]);
        if (w === 1) break;
        let t = new Uint8Array(w * w);
        for (let y = 0; y < w; y += 2)
          for (let x = 0; x < w; x += 2)
            for (let c = 0; c < 4; c++) {
              let p = (y * w + x) * 4 + c;
              t[y * w + 2 * x + c] = (a[p] + a[p + 4] + a[p + 4 * w] + a[p + 4 * w + 4] + 2) >> 2;
            }
        a = t;
      }
    }
    if (this.maps.length) this.bind();
  }
  shadows(q) {
    this.q = q;
    this.maps.forEach((x) => x.destroy());
    this.maps = [0, 1].map((i) => {
      let w = i && q < 2 ? 4 : [4, 1024, 1536, 2048, 4096][q];
      return this.d.createTexture({
        size: [w, w],
        format: 'depth24plus',
        usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
      });
    });
    this.bind();
  }
  bind() {
    this.sets = this.pipes.map((p, i) => {
      let items = [{ buffer: this.uniform }, this.img.createView(), this.sampler];
      if (!i) items.push(...this.maps.map((x) => x.createView()), this.cmp);
      return this.d.createBindGroup({
        layout: p.getBindGroupLayout(0),
        entries: items.map((resource, binding) => ({ binding, resource })),
      });
    });
  }
  transfer(k, b, data) {
    if (!b.buf || b.buf.size < data.byteLength) {
      b.buf?.destroy();
      b.buf = this.d.createBuffer({
        size: b.data.byteLength,
        usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
      });
    }
    this.d.queue.writeBuffer(b.buf, 0, data);
  }
  draw(u, passes) {
    let d = this.d,
      frame = this.ctx.getCurrentTexture(),
      w = frame.width,
      h = frame.height;
    if (!this.depth || this.depth.width !== w || this.depth.height !== h) {
      let target = (format) =>
        d.createTexture({
          size: [w, h],
          sampleCount: this.msaa,
          format,
          usage: GPUTextureUsage.RENDER_ATTACHMENT,
        });
      this.depth?.destroy();
      this.multi?.destroy();
      this.depth = target('depth24plus');
      if (this.msaa > 1) this.multi = target(this.format);
    }
    d.queue.writeBuffer(this.uniform, 0, u);
    let enc = d.createCommandEncoder();
    for (let i of passes) {
      let color = {
        view: (this.multi || frame).createView(),
        loadOp: 'clear',
        storeOp: this.multi ? 'discard' : 'store',
      };
      if (this.multi) color.resolveTarget = frame.createView();
      let pass = enc.beginRenderPass({
        colorAttachments: i ? [] : [color],
        depthStencilAttachment: {
          view: (i ? this.maps[i - 1] : this.depth).createView(),
          depthLoadOp: 'clear',
          depthClearValue: 1,
          depthStoreOp: i ? 'store' : 'discard',
        },
      });
      pass.setPipeline(this.pipes[i]);
      pass.setBindGroup(0, this.sets[i]);
      this.visit(i, (b, m) => {
        pass.setVertexBuffer(0, m.vert);
        pass.setVertexBuffer(1, b.buf);
        pass.setIndexBuffer(m.ind, 'uint16');
        pass.drawIndexed(m.num, b.count);
      });
      pass.end();
    }
    d.queue.submit([enc.finish()]);
  }
}
async function renderer(canvas, config, tex, force = false) {
  if (!force && navigator.gpu) {
    try {
      const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
      if (adapter) {
        let gpu = new GPU(canvas);
        await gpu.init(tex, config, adapter);
        return gpu;
      }
    } catch (e) {
      console.warn('WebGPU initialization failed, retrying with WebGL', e);
    }
  }
  let gl = new GL(canvas);
  await gl.init(tex, config);
  return gl;
}
