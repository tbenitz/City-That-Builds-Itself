importScripts('geometry.js', 'textures.js');
onmessage = (e) => {
  const tex = atlas(e.data);
  postMessage(
    tex,
    tex.layers.map((a) => a.buffer)
  );
};
