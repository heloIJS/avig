# Adaptive Infrastructure Matrix

The matrix selects infrastructure from video evidence. Apply the four tiers in order. Pick the first row whose signal matches the video; then let later tiers refine libraries and runtime.

## Tier A — Dimension and rendering

| Video signal | Primary choices | Secondary choices | Evidence required |
| --- | --- | --- | --- |
| 2D pixel / retro / crisp arcade | Vanilla HTML5 Canvas ESM (zero build) | Phaser 3, PixiJS, Godot 4 2D, Pygame/Arcade | Sharp edges, low color count, tile grid |
| 2D vector / motion graphic / UI puzzle | Canvas 2D + Web Audio, SVG DOM | Godot 4, Phaser 3 | Smooth curves, flat shapes, text-led layout |
| 2.5D isometric / pseudo-3D / parallax | Three.js orthographic, Canvas layered renderer | PixiJS isometric, Godot 4 | Fixed camera angle or depth layers |
| 3D low-poly / stylized / blocky / FPS/TPS | Three.js WebGL/WebGPU, Godot 4 3D | Babylon.js, Unity C#, Roblox Studio Luau | Perspective, depth cues, camera orbit |
| Heavy shaders / procedural worlds | Three.js + GLSL, Godot 4 shaders | Rust Bevy / Macroquad | Refraction, noise terrain, post FX |
| Terminal / text / ASCII roguelike | Python Textual/Curses, Node CLI | Rust Ratatui | Glyph grid, monospace, no sprites |

**Roblox rule:** choose Roblox Studio/Luau only when the video looks like a Roblox experience (blocky avatars, Roblox UI, Studio-style placement) or the user targets Roblox.

## Tier B — Physics and simulation

| Video signal | Primary choices | Notes |
| --- | --- | --- |
| Deterministic arcade / platformer / top-down | Custom fixed-timestep AABB / circle / SAT solver | Add coyote time, input buffer, one-way platforms if observed |
| Rigid body / ragdoll / destructible / stacking | Matter.js, Planck.js, Rapier 2D/3D, Godot Physics, Pymunk | Restore state on reset; never keep stale bodies |
| Vehicle / drift / flight | Raycast suspension custom model, Rapier3D, Godot VehicleBody3D | Tune grip/slip from observed drift angle |
| Grid / turn-based / card / strategy / match-3 | Pure deterministic state engine, renderer separate | Enables undo, AI opponent, replay |
| Cellular automata / particle sandbox / falling sand | `Uint8Array` / `Float32Array` grid + `ImageData` blit or WebGL compute | Double-buffer the grid; fixed update |

Default to deterministic custom physics over a heavy engine when the video shows simple arcade motion and the runtime already has a renderer.

## Tier C — Platform, input, network

| Video signal | Decision |
| --- | --- |
| 16:9 desktop, keyboard/mouse | Fixed canvas or responsive viewport capped at observed ratio; pointer lock for FPS |
| 9:16 portrait, touch | Touch/swipe handlers, virtual joystick, large hit targets (>= 44px), `touch-action: none` |
| 1:1 arcade | Square viewport centered, keyboard plus tap |
| Ultrawide | Letterbox or extend background only; keep gameplay field exact |
| Gamepad visible | Gamepad API polling with keyboard fallback |
| Live multiplayer / co-op / leaderboards shown | Transport layer separated from game state; WebSocket or WebRTC; authoritative server rules; local split-screen if same-device |
| No networking visible | Local-first: LocalStorage or local save file; no server |

## Tier D — Audio and assets

| Video signal | Decision |
| --- | --- |
| Any, default | Procedural Web Audio SFX, engine-native synthesis, or generated waveforms; unlock on first gesture |
| Music/rhythm video | Beat clock derived from BPM; all cues scheduled against that clock |
| Supplied audio files | Drop-in asset hooks with local paths only; verify files exist before referencing |
| Pixel/retro art | Generate spritesheets procedurally or with nearest-neighbor scaling |
| Vector/UI art | Draw shapes in Canvas/SVG; no external images |
| 3D art | Procedural geometry and materials; optional GLB hook only if file exists |
| Photoreal or licensed art | Do not copy; use stylized substitutes and note the deviation |

## Decision cascade example

Video: 9:16 portrait, flat vector shapes, falling blocks stacking, swipe input, chime SFX.

- Tier A: 2D vector -> Canvas 2D + Web Audio.
- Tier B: stacking -> Matter.js (or deterministic grid if blocks snap).
- Tier C: 9:16 -> touch swipe, virtual joystick only if horizontal control exists, no network.
- Tier D: flat shapes and chime -> procedural shapes and oscillator SFX.

Result: zero-build Canvas 2D game with Matter.js vendored locally, touch-first, self-contained audio.

## Conflict resolution

1. User's explicit answer overrides the matrix.
2. Local runtime availability overrides preference; name the install step if a better stack is unavailable.
3. Scope answer (vertical slice vs multi-level) overrides asset complexity.
4. Record every override in blueprint section 2 with one sentence of justification.
