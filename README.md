# PRISM: Knot Light Show

Rehman Khalid · Computer Graphics Project 3

[Launch the application](https://khalidmrmr.github.io/Computer_Graphic_project_3/) · [Illustrated documentation and demo](https://khalidmrmr.github.io/Computer_Graphic_project_3/guide.html)

## Run locally

Use Node.js and run `node server.cjs`, then open http://127.0.0.1:8017/. Do not open index.html through file:// because shaders and OBJ data load asynchronously. No build step or npm dependencies are needed.

## Starter lineage

The instructor-provided BLINK starter supplies unchanged helpers.js, obj-loader.js, and lib/gl-matrix-min.js. main.js follows its async loading, VAO, OrbitCamera, and drawElements structure, extending it with a custom knot, four shader programs, two-light Blinn–Phong illumination, generated texture maps, and choreography. gl-matrix is a math library, not a graphics framework.

## Source map

- main.js: startup, model upload, textures, uniforms, controls, animation
- shaders/basic.vert: world/view/projection and inverse-transpose normal transformation
- shaders/{lit,contour,iridescent,wire}.frag: separately compiled programs
- tools/generate-knot.cjs: reproducible original model generator (node tools/generate-knot.cjs)
- models/knot.obj: 22,400 triangles; a closed (2,3) knot
- recorder.js: optional real-canvas tour recorder with feature detection
- guide.html: design sketch, screenshots, graphics explanation, demo, credits, and future work

## Controls

Drag: orbit. Shift/right-drag: pan. Wheel: zoom. R: reset. Space: pause. Focus the canvas for arrow-key orbit and +/- zoom. Four tabs expose surface, lighting, experimental shaders, and a 48-second performance. Reduced-motion preference disables autoplay.

## Credits and disclosure

Instructor BLINK starter and bundled gl-matrix 3.4.3 (MIT notice retained). The assignment credits Claude Code for the starter. OpenAI Codex assisted with this project's implementation and documentation. Geometry and texture functions are original to this project. Demo audio is explicitly labeled Windows synthetic speech; it is not the student's recorded voice. See guide.html for the full disclosure and an optional personal voiceover script.

## Limits

No cast shadows, music synchronization, or physically based rendering. WebGL2 is required. The local recording POST endpoint exists only in server.cjs, bound to loopback; GitHub Pages serves static files.
