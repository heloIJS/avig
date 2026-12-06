# GAME_BLUEPRINT — Lantern Grove (worked 3D world example)

Source video: `references/lantern-grove.mp4`
Generated: 2026-01-20
Target project: `games/lantern-grove`

## 1. Video Forensics Summary

- Duration: 58.0 s; aspect ratio: 16:9; frame rate: 30 fps.
- Genre and perspective: third-person 3D collect-and-return exploration, perspective camera, lerped follow at 0.12 smoothing, no parallax layers.
- Camera behavior: horizontal FOV about 70 degrees, gentle zoom of 8% near the goal, camera shake for 8 frames when a shadow creature touches the player.
- Core loop: player enters grove -> WASD and mouse steer a lantern carrier -> collect three floating embers -> warm light expands and creatures retreat -> return to the altar -> stage clear fanfare and score total -> falling to the void or losing all light triggers game over.
- Palette sampled from video: `#0d1b1a night ground`, `#f4e2c2 lantern light`, `#6fbf9f foliage`, `#c46c5b shadow creature`, `#e8d8a8 altar stone`.
- Timeline: BOOT 1.2 s, TITLE 4.0 s, PLAYING until goal or fail, PAUSED on demand, STAGE_CLEAR 5.0 s, GAME_OVER 3.5 s.
- Confidence: FOV and smoothing inferred from perspective convergence and camera lag; all other values observed; timing confidence medium.
- Frame evidence: `.avig/contact-sheet.png`, frames at 00:00.0, 00:05.8, 00:14.5, 00:29.0, 00:43.5, 00:54.0.

## 2. Chosen Game Infrastructure & Justification

- Rendering / engine: Three.js WebGL with zero-build ES modules. Chosen because the video shows a perspective 3D world with low-poly meshes and no licensed assets.
- Physics layer: custom fixed-step sphere and ground-plane resolver. Chosen because the player only walks, collects, and avoids simple creatures.
- Audio layer: procedural Web Audio with a soft pad and bell cues. Chosen because the reference uses ambient tones and pickup bells, not a licensed track.
- Asset pipeline: procedural geometry with vertex-colored foliage and emissive lantern material. Chosen because the shapes are blocky and stylized.
- Target runtime: browser via Node static server; local availability from Phase 0: Node 22 present, Unity absent.
- Alternative 1: Godot 4 3D. Rejected because Godot is not installed and setup would delay the playable slice.
- Alternative 2: Babylon.js. Rejected because its scene loader adds overhead without improving the low-poly look.

## 3. State Machine & Reset Contract

```text
BOOT -> TITLE        [renderer ready]
TITLE -> PLAYING     [confirm input]
PLAYING -> PAUSED    [Escape]
PAUSED -> PLAYING    [resume input]
PLAYING -> STAGE_CLEAR [three embers delivered to altar]
PLAYING -> GAME_OVER  [light depleted or void fall]
STAGE_CLEAR -> RESTART [replay input]
GAME_OVER -> RESTART  [retry input]
RESTART -> PLAYING   [reset complete]
```

Reset contract: `reset()` is the single entry point used by replay, retry, and quit-to-title. It clears timers and intervals, cancels the animation frame, unregisters listeners, stops and disconnects audio nodes, returns embers and creatures to their pools, restores player position and light value, rewrites the RNG seed to 2048, and rebuilds the HUD. Geometries and materials are shared and reused without disposal during reset, so no GPU resource churn occurs.

## 4. Entity & Mechanics Matrix

| Entity | Hitbox | State variables | Interactions | Spawn rule | Despawn rule |
| --- | --- | --- | --- | --- | --- |
| Lantern carrier | Sphere r=0.6 | position, velocity, light, grounded | walking, pickup, creature hit | at run start | on death or reset |
| Ember | Sphere r=0.35 | position, bob phase, collected | raises light by 30 | three at stage start | on pickup or reset |
| Shadow creature | Sphere r=0.5 | position, patrol angle, speed | drains light on contact | two after first ember | when light reaches full |
| Altar | AABB 3x1x3 | charge count | accepts embers | at stage start | never until stage clear |

Mechanics: walk speed is 4.2 m/s, gravity is 18 m/s squared, jump apex is 1.1 m over 0.48 s. Light drains 8 units per second during creature contact and regenerates 3 units per second otherwise. Pickup adds a 0.1 s hitstop and a bell cue.

## 5. Control & Input Mapping

| Action | Primary input | Fallback input | Responsiveness note |
| --- | --- | --- | --- |
| Move | W A S D | arrow keys or touch joystick | 80 ms input buffer |
| Look | mouse with pointer lock | drag gesture on touch | lerped at 0.12 |
| Jump | Space | tap action button | 90 ms coyote window |
| Pause | Escape | on-screen pause button | immediate state switch |
| Restart | R | on-screen retry button | calls reset() |

Mobile touch targets are 48 px. Pointer lock is requested only after a user click. Buffered input window is 80 ms and coyote window is 90 ms.

## 6. Project File & Module Tree

```text
games/lantern-grove/
  index.html                 entry document and canvas mount
  README.md                  run instructions and controls
  GAME_BLUEPRINT.md          this contract
  styles.css                 full-viewport canvas and HUD overlay
  src/
    main.js                  bootstrap, renderer, resize
    core/loop.js             fixed timestep accumulator with dt clamp
    core/state.js            state machine and reset()
    core/input.js            keyboard, pointer lock, touch mapping
    core/physics.js          sphere and ground-plane resolver
    core/rng.js              seeded random source, seed 2048
    entities/player.js       lantern carrier factory
    entities/embers.js       ember pool
    entities/creatures.js    patrol AI
    render/world.js          procedural terrain and foliage
    render/camera.js         lerped follow and zoom
    render/renderer.js       draw loop and lighting
    audio/synth.js           pad, bell, impact cues
    ui/hud.js                light meter and ember count
```

## 7. Run & Build Contract

```sh
cd games/lantern-grove
npx serve . -l 4174
```

Open `http://localhost:4174`. Verification status: verified with `npx serve` HTTP 200 and a headless smoke test recorded in `AUDIT.md`.
