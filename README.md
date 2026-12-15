# The Astral Trash Museum of Art

An independent browser-based WebXR museum for computational art by Astral Trash (Merry) and future scenic worlds. Built for Quest 2 first, with a desktop and touch preview. No dependency on Sporelight or Stratamancy.

## Run
Serve this repository over HTTPS (for example GitHub Pages from main / root, or a static Netlify deploy with publish directory "."). No build step. Three.js is pinned to 0.160.1 and loaded from jsDelivr. The CDN must be reachable. Open in Quest Browser and select Enter VR.

## Controls
- VR: left thumbstick movement, right thumbstick 30-degree snap turning; trigger enters doors or teleports to the floor; hold trigger and move across an interactive work to manipulate its UV coordinates; grip resets the pointed-at interactive work or last interacted work; left Y returns to the atrium, right B recenters the current position and orientation, right A toggles seated height compensation (xr-standard gamepad face button indices 4/5). Browser/system recenter remains available. Door signs are selectable. Floor teleport and room travel use short neutral fades.
- Desktop: WASD/arrows, pointer drag to look (or drag on interactive artwork to manipulate it), click to select/teleport, R resets the last interacted artwork. The toolbar controls pace, snap-turn increment for VR, seated mode, recentering and return to the atrium.
- Touch: drag to look, on-screen direction buttons, tap to select.
- Flat browser recording is experimental; immersive recording is not yet implemented. Headset system capture can be used independently.

## Design contract
Architecture is a walkable graphite architectural drawing: equal-RGB grayscale, extremely faint aged-paper grain, architectural edges and construction lines, fine crosshatching and stable world-space graphite ornament. No warm/cool tint. Artwork and tiny green interactive indicators are the only deliberate color. Interactive works are scattered naturally among passive exhibits, not separated into an interaction zone. Green indicates that an artwork supports input, not that its expensive shader is necessarily running.

## Prototype status
- Grand atrium, independent collection rooms, selectable doors, basic exhibit frames, placards, pencil-like materials, and refined architectural drafting details.
- Five original-engine ITSAMOIRE exhibits replace the Interference placeholders, and a dedicated Optical Liar wing includes four original-kernel works (two interactive, two passive). Five original-shader Linoleumancy works replace the Ornament placeholders; five original two-pass More Noise Candy works replace Noise & Chroma placeholders. Five original-kernel Phosphor Candy Oracle studies replace Prismatic placeholders. Remaining collections contain demonstration studies and one static SVG demonstration. See SOURCE_ART.md for provenance and limitations. The separate catalog.js defines exhibit types, curated seeds, attribution, frames, interactivity, aspect ratios, and collection assignment. Galleries automatically paginate in groups of five.
- Single renderer, one active room, explicit resource disposal, one nearby live shader or video at a time, static previews elsewhere.
- Framed shaders render once into a shared offscreen texture for both eyes. `shader-engine.js` implements the adapter and render pipeline; `quality.js` sets artwork update caps of 15/24/30 FPS and maximum edges of 256/384/512 pixels, plus poster-only fallback, distance-dependent sizing and hysteretic quality changes. These are provisional, not measured headset capabilities. Image loading and muted loop-video support are implemented; a real MP4/WebM asset has not been tested. Only one nearby shader or video is active; distant video decoders are released and failed media uses its poster or a neutral placeholder.
- Short neutral fades cover room changes and teleports. Virtual locomotion and teleport destinations respect room bounds and basic atrium obstacles. Seated height compensation and viewer-relative recentering are implemented. Physical boundary handling remains the headset's responsibility. Detailed collision, architecture polish, XR-native recording controls and environmental worlds remain planned.
- No headset or browser runtime testing has been performed yet. Verify performance, locomotion, interaction, shader compilation, and resource lifetime on Quest 2 before expanding.

## Roadmap
1. Verify first playable build and comfort controls.
2. Graphite architectural refinement committed; navigation, comfort controls and transition UX committed; headset verification remains outstanding.
3. Modular collection/exhibit catalog and image/loop support committed. Browser and Quest playback still need verification.
4. Shared offscreen shader pipeline and interaction adapter committed. Quality governor and mock-renderer tests passed; GPU profiling and actual WebXR testing remain outstanding.
5. Initial source integration committed: ITSAMOIRE passive exhibits, Optical Liar interactive/passive works, Linoleumancy decorative exhibits, More Noise Candy Strata Relief works, and Phosphor Candy Oracle optical/ecological studies. Additional source engines and curated exports remain in progress.
6. Sculptures, immersive installations, independent scenic worlds.
7. Manual XR visit recording and favorite artwork states.

## Add artwork
Edit `catalog.js` and add one exhibit record per piece. Store local image/MP4 files and optional posters under `art/`. See the catalog comments for the required fields. MP4 with H.264 is a practical first format to test on Quest; external media requires compatible CORS headers. Set `aspect` to the artwork's native width/height ratio. Use `gallery`, `float`, or `ink` frames. Media is always passive; only supported live shader engines may show the green marker. Add a poster for a loop so it looks good before activation. Remaining placeholder studies are explicitly labeled demonstrations; the ITSAMOIRE collection contains source-derived museum-selected variations attributed to Astral Trash (Merry). The `experimental` collection's second gallery contains the image demo.

## Shader adapters
Register each audited engine in `shader-engine.js` and allow its ID in `catalog.js`. The adapter owns create/update/input/reset/dispose, with normalized UV input events (`start`, `move`, `end`). Materials should emit linear RGB into the shared render texture. Only the focused shader is rendered; inactive exhibits show their previews. The shared target belongs to the renderer, not the room, and must not be disposed when leaving a gallery. Continuous input respects the same update cap. Future engines that need feedback buffers or per-eye immersive rendering require a different adapter path. The 17 quality/pipeline checks cover pure logic and mocked rendering; five ITSAMOIRE exhibit checks additionally cover original-index and preview correspondence, animation phase, and mocked disposal. Neither set verifies actual shader compilation or real headset performance.

Optical Liar uses the original mathematical stimulus kernels, adapted for GLSL3 and the shared render target. Hold trigger and drag to move a phase singularity; grip restores its curated state. Its passive pieces have no interaction marker. Immutable shader-derived previews are baked gradually and released on room unload. The 24 source/catalog/adapter/mock-renderer checks pass; no real WebGL or headset validation has been performed.

Linoleumancy uses the full original procedural pattern shader with museum-selected recipes. Two interactive pieces map horizontal trigger-drag to motif blend and vertical trigger-drag to warp; grip restores the curated composition. Three pieces are passive. The 30 static and mock adapter checks cover source equality, all 78 uniform declarations, resolution, animation phase, gesture permission and reset/disposal. Actual WebGL shader compilation and Quest 2 performance remain unverified.

More Noise Candy's Strata Relief adapter renders an original scalar field into a half-float intermediate texture, then runs its original Colorama pigment pass. Two interactive exhibits map horizontal gestures to palette phase and vertical gestures to field warp. This is not the full 3D sculpture engine. Optional prepass hooks preserve renderer state, including XR; unsupported half-float render targets fall back safely. The 37 integration checks use source comparisons and mocked renderer resources, not actual GPU compilation or headset benchmarks.

Phosphor Candy Oracle's museum adapter combines the original Garden ecology, spectral/glyph mathematics and Anatomy/Prism optical kernels with a reduced 24×24 museum host. It evolves while focused at a bounded four simulation updates per second; two interactive exhibits allow warp/scale gestures and deterministic reset. The full source simulation and optical history are not included. Fifty source/logic/mock adapter checks passed; actual WebGL shader compilation and Quest 2 performance remain unverified. See SOURCE_ART.md for the exact scope.

## VR refinement / regression checks

Raise the left controller to show the wrist easel; use the right controller tip to tap it. Aim at an exhibit before opening the menu, then select Inspect art or Back to view. The menu also exposes recenter, movement pace, gallery paging and recording. On desktop use I/O for inspection/return. Imported still images use a 512px baseline and a single nearby higher-resolution texture, bounded by original image dimensions. Browser canvas recording is best-effort: immersive XR framebuffer capture is browser-dependent; use the headset's native capture if necessary.

Run dependency-free syntax and math regression checks using Node 22: `node --experimental-default-type=module tests/smoke.mjs`. These do not replace a physical headset test.
