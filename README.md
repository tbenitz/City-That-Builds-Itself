# SKYLINE — The City That Builds Itself

An autonomous 3D construction camera for the browser. Follow a steel lift, watch a crew roof a house, or leave the crane slowly turning over the river. The default city starts with 600 simulated blocks and 13 projects at different stages.

## Run

Open `index.html` in current Chrome or Edge. Keep the `src` directory next to it. The site has no build step, package installation, third-party asset host, backend, or API key. On GitHub Pages, use the root of `main` as the publishing source. A secure origin is recommended for WebGPU, local storage and background texture generation. Local files use synchronous texture generation where worker access is restricted.

For local development, run `python3 -m http.server 8000` at the project root and open [localhost](http://localhost:8000/). Append `?webgl` to test WebGL 2 explicitly.

## Camera controls

| Action | Control |
| --- | --- |
| Look around | Drag or press the arrow keys |
| Zoom | Scroll, pinch, use the slider or press + and − |
| Inspect construction | Select a worksite or use the focus icon beside the camera menu |
| Follow ongoing work | Choose Highlights from the camera menu |
| Return to the main crane | Press Home or choose Home view |
| Pause development | Space |
| Time, weather and seasons | Select the clock |
| Fullscreen | F |
| Hide or restore controls | H, Escape to restore, or tap the hidden view |
| Sound | Speaker button, initially muted |
| Resume, export or import | Settings → Saves |

Development starts at 60×. Workers, cars, weather transitions and the daylight clock have separate speed controls. The default daylight clock progresses at half the development rate. Set the clock rate to zero for a fixed sun angle. Choose **Work → Continuous** to run regular shifts through the night. A high wind or severe rain can still suspend certain outdoor operations. Change **Weather → Change frequency** to zero to hold the selected conditions.

**Keep lifts watchable** limits how fast individual installations finish, even at 2400×. Disable it to prioritize development speed. Work remaining in the inspector adds the duration of outstanding packages. Simultaneous trades, weather holds, dispatch and delivery delays affect the actual finish time.

## What runs

- A seeded district generator places buildings, houses, industrial parcels, parks, athletic fields, a river, bridges and streets. A director assigns future construction, maintenance, demolition and street work to existing blocks. The simulation keeps running as the camera moves. The world pauses while the tab is hidden.
- Projects use task graphs. Individual packages reserve trade crews and equipment, wait for predecessors, order stock, model travel delays and consume delivered units. Tower levels can be at different stages. The rendering code reads installed counts and fractional progress directly from those packages.
- Original procedural meshes represent structural bays, service runs, timber framing, roofing, cladding, paving, landscaping, workers and equipment. Crane rotation, trolley reach, cable length and load placement follow the current member. The inspector offers exterior, structure, service and recent-work views. What appears in each view depends on the stage.
- Both renderers use instancing, shared material arrays, mipmaps, view-dependent geometry, sunlight, two shadow ranges at higher settings, reflective glazing, procedural clouds, fog, weather and night lighting. Web Audio synthesizes ambient layers and directional work sounds.
- Automatic resume and a separate manual save use IndexedDB and an OPFS mirror where available. The app tries both stores and reads the newest successful copy. Exported JSON includes city state, active tasks, camera, settings and traffic. Use export before moving between browser profiles or origins. Starting another city replaces automatic resume.

## Graphics and scope

Start with **Chromebook Balanced**. Choose **Chromebook Eco** if the camera stutters. The graphics panel reports the current drawing-buffer dimensions and frame rate. Native tracks display pixel density. Adaptive varies the pixel count. Fixed modes request 1280 × 720, 1920 × 1080, 2560 × 1440 or 3840 × 2160. The browser and GPU determine usable performance and allocation limits.

This is a procedural simulation with a finite street network and ongoing parcel reuse. It approximates construction methods and equipment motion. Related vehicles share chassis and attachment geometry. Some trades install sections in batches, and building handover switches to a lighter occupied model. Weather, seasonal appearance, reflections, surface relief and atmospheric light use real-time approximations. The scene does not include a scanned photoreal asset library, full construction physics, screen-space ray tracing, a volumetric cloud solver, detailed interiors for every occupied building or a complete traffic microsimulation. Crew routing models dispatch time and final approach. Traffic uses lanes, signal phases, spacing and basic diversions. These simplifications can cause occasional overlaps.

## Check the simulation

Run `node test/simulation.cjs` with a current Node.js installation. The dependency-free test advances multiple days and checks seeded generation, predecessor ordering, materials, exclusive crew and hoist allocation, weather delays, numerical geometry, save validation, handover and redevelopment.

Source is split between simulation (`world.js`), scene construction (`city.js`, `build.js`, `models.js`), rendering (`geometry.js`, `textures.js`, `atlas-worker.js`, `shading.js`, `renderer.js`) and the browser application (`app.js`, `ui.js`, `screen.css`, `sound.js`, `storage.js`).
