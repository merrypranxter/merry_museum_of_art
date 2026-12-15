# Merry Museum of Art

An independent browser-based WebXR museum for Merrypranxter's computational art and future scenic worlds. Built for Quest 2 first, with a desktop and touch preview. No dependency on Sporelight or Stratamancy.

## Run
Serve this repository over HTTPS (for example GitHub Pages from main / root, or a static Netlify deploy with publish directory "."). No build step. Three.js is pinned to 0.160.1 and loaded from jsDelivr. The CDN must be reachable. Open in Quest Browser and select Enter VR.

## Controls
- VR: left thumbstick movement, right thumbstick 30-degree snap turning; trigger selects doors/art or teleports to the floor; grip resets the last selected/nearby interactive work; left controller Y (standard XR gamepad button index 3) returns to the atrium. Browser/system recenter remains available.
- Desktop: WASD/arrows, pointer drag to look, click to select/teleport.
- Touch: drag to look, on-screen direction buttons, tap to select.
- Flat browser recording is experimental; immersive recording is not yet implemented. Headset system capture can be used independently.

## Design contract
Architecture is a walkable graphite architectural drawing: equal-RGB grayscale, extremely faint aged-paper grain, architectural edges and construction lines, fine crosshatching and stable world-space graphite ornament. No warm/cool tint. Artwork and tiny green interactive indicators are the only deliberate color. Interactive works are scattered naturally among passive exhibits, not separated into an interaction zone. Green indicates that an artwork supports input, not that its expensive shader is necessarily running.

## Prototype status
- Grand atrium, independent collection rooms, selectable doors, basic exhibit frames, placards, pencil-like materials, and refined architectural drafting details.
- Placeholder original mathematical studies only; no existing art repositories imported yet.
- Single renderer, one active room, explicit resource disposal, one nearby live shader at a time, static previews elsewhere, basic low-frame-rate fallback.
- Prototype shader executes directly on a framed mesh; offscreen single-render texture scheduling, video/still import, exhibit manifests and calibrated adaptive quality are next.
- Scene transitions are immediate. True collision, seated height/recenter controls, architecture polish, XR-native recording controls, and environmental worlds remain planned.
- No headset or browser runtime testing has been performed yet. Verify performance, locomotion, interaction, shader compilation, and resource lifetime on Quest 2 before expanding.

## Roadmap
1. Verify first playable build and comfort controls.
2. Graphite architectural refinement committed; hall layout, headset verification and transition UX remain in progress.
3. Modular collection/exhibit manifest and image/loop support.
4. One shared offscreen shader pipeline, custom interaction adapters, profiling.
5. Audit and selectively integrate original shader engines and curated exports.
6. Sculptures, immersive installations, independent scenic worlds.
7. Manual XR visit recording and favorite artwork states.
