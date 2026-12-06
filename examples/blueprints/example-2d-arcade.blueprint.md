# GAME_BLUEPRINT — Neon Dash Circuit (worked 2D arcade example)

Source video: `references/arcade-runner.mp4`
Generated: 2026-01-15
Target project: `games/arcade-runner`

## 1. Video Forensics Summary

- Duration: 41.2 s; aspect ratio: 16:9; frame rate: 60 fps.
- Genre and perspective: endless side-scrolling arcade runner, 2D side view, rigid follow camera, two parallax layers.
- Camera behavior: FOV not applicable; no zoom events; camera shakes for 6 frames on collision; background scrolls at 0.4x speed.
- Core loop: distance timer advances -> player taps or presses Space to jump -> runner clears saw obstacles -> impact particles and chime raise score -> scroll speed increases every 200 m -> collision with three hazards triggers game over.
- Palette sampled from video: `#10131c background`, `#f2f4ff track`, `#ff5a5f hazard`, `#4ad9c8 player`, `#ffd166 score text`.
- Timeline: BOOT 0.8 s, TITLE 3.4 s, PLAYING until failure, PAUSED on demand, GAME_OVER 4.0 s before prompt.
- Confidence: all listed values observed except camera smoothing, inferred from frame-to-frame drift; timing confidence high.
- Frame evidence: `.avig/contact-sheet.png`, frames at 00:00.0, 00:04.1, 00:10.3, 00:20.6, 00:31.0, 00:37.0.

## 2. Chosen Game Infrastructure & Justification

- Rendering / engine: Vanilla HTML5 Canvas with zero-build ES modules. Chosen because frames show crisp flat shapes with no shader work and no animation tooling requirement.
- Physics layer: custom fixed-timestep AABB solver. Chosen because the video shows axis-aligned runner collisions and a single jump arc.
- Audio layer: Web Audio oscillator synthesis with gesture unlock. Chosen because the reference cues are short chimes and impacts with no music bed.
- Asset pipeline: procedural canvas shapes and nearest-neighbor scaling. Chosen because the palette has five flat sampled colors.
- Target runtime: browser via Node static server; local availability from Phase 0: Node 22 present, Godot absent.
- Alternative 1: Phaser 3. Rejected because its scene and loader overhead adds no fidelity for a single-shape runner.
- Alternative 2: Godot 4 2D. Rejected because Godot is not installed locally and the browser fallback launches immediately.

## 3. State Machine & Reset Contract

```text
BOOT -> TITLE        [assets ready]
TITLE -> PLAYING     [Space or tap]
PLAYING -> PAUSED    [Escape or P]
PAUSED -> PLAYING    [resume input]
PLAYING -> GAME_OVER [third hazard hit]
GAME_OVER -> RESTART [R or tap retry]
RESTART -> PLAYING   [reset complete]
```

STAGE_CLEAR is absent because the reference is endless; the player goal is distance, not stage completion. Reset contract: `reset()` is the single entry point used by retry and quit-to-title. It clears every timer and interval, cancels the pending animation frame, unregisters all event listeners, disconnects all audio nodes, returns obstacles and particles to their pools, resets score and elapsed time to zero, rewrites the RNG seed to 1337, and rebuilds HUD text from defaults. No object holds a reference to the previous run.

## 4. Entity & Mechanics Matrix

| Entity | Hitbox | State variables | Interactions | Spawn rule | Despawn rule |
| --- | --- | --- | --- | --- | --- |
| Runner | AABB 28x48 | x, y, vy, grounded, hp | jump input, obstacle collision | at run start | on death or reset |
| Saw hazard | Circle r=18 | x, spin, speed | damages runner | every 1.2 s scaled by speed | passes left screen edge |
| Track tile | AABB 640x24 | x, pattern | supports landing | when previous tile exits | offscreen |
| Score particle | Circle r=3 | x, y, life | visual only | on successful jump | life reaches zero |

Mechanics: jump applies vy of -620 px/s with gravity 1800 px/s squared, giving a 2.1 body-height apex in 0.34 s. Input buffer is 100 ms and coyote time is 100 ms. Scroll speed rises by 12 px/s every 200 m. Hitstop lasts 5 frames on death.

## 5. Control & Input Mapping

| Action | Primary input | Fallback input | Responsiveness note |
| --- | --- | --- | --- |
| Jump | Space | click or tap anywhere | 100 ms input buffer |
| Pause | Escape or P | on-screen pause button | immediate state switch |
| Restart | R | on-screen retry button | calls reset() |
| Quit to title | Q | on-screen menu button | calls reset() then TITLE |

Mobile touch targets are 48 px. Pointer lock is not used. Coyote window is 100 ms. Buffered input window is 100 ms.

## 6. Project File & Module Tree

```text
games/arcade-runner/
  index.html                 entry document and canvas mount
  README.md                  run instructions and controls
  GAME_BLUEPRINT.md          this contract
  styles.css                 16:9 viewport centering
  src/
    main.js                  bootstrap and canvas sizing
    core/loop.js             fixed timestep accumulator with dt clamp
    core/state.js            state machine and reset()
    core/input.js            keyboard, pointer, touch mapping
    core/physics.js          AABB and circle collision
    core/rng.js              seeded random source, seed 1337
    entities/runner.js       player factory
    entities/hazards.js      saw spawn and pooling
    entities/particles.js    burst pool
    render/camera.js         parallax and shake
    render/renderer.js       palette-locked draw calls
    audio/synth.js           jump, impact, score cues
    ui/hud.js                distance and score text
```

## 7. Run & Build Contract

```sh
cd games/arcade-runner
npx serve . -l 4173
```

Open `http://localhost:4173`. Verification status: verified with `npx serve` HTTP 200 and a headless smoke test recorded in `AUDIT.md`.
