# GAME_BLUEPRINT — <game title>

Source video: `<path or URL>`
Generated: `<date>`
Target project: `<project root>`

## 1. Video Forensics Summary

- Duration: `<seconds>`; aspect ratio: `<16:9 or 9:16 or 1:1>`; frame rate: `<value or unknown>`.
- Genre and perspective: `<genre>`, `<2D / 2.5D / 3D>`, camera `<rigid / lerped follow / orbit>`, parallax layers `<count>`.
- Camera behavior: FOV `<estimate>`, zoom triggers `<list>`, shake triggers `<list>`.
- Core loop: `<Trigger> -> <Input> -> <Mechanics> -> <Feedback> -> <Progression> -> <Win/Fail>`.
- Palette sampled from video: `#10131c background`, `#f2f4ff primary`, `#ff5a5f accent`, `#4ad9c8 hazard`, `#ffd166 text`; replace each sample with the hex observed in your video.
- Timeline: BOOT `<duration>`, TITLE `<duration>`, PLAYING `<duration>`, STAGE_CLEAR `<duration>`, GAME_OVER `<duration>`.
- Confidence: mark each claim `observed` or `inferred`; timing confidence `<high / medium / low>`.
- Frame evidence: `<paths to sampled frames or contact sheet>`.

## 2. Chosen Game Infrastructure & Justification

- Rendering / engine: `<named engine and version>`. Chosen because `<specific video observation>`.
- Physics layer: `<named solver>`. Chosen because `<observed motion or interaction>`.
- Audio layer: `<named synthesis approach>`. Chosen because `<observed or expected cue set>`.
- Asset pipeline: `<procedural canvas / SVG sprite / procedural mesh / verified local assets>`. Chosen because `<observed art style>`.
- Target runtime: `<browser / Godot / Python / Unity / Roblox>`; local availability from Phase 0: `<result>`.
- Alternative 1: `<stack>`. Rejected because `<reason tied to video or runtime>`.
- Alternative 2: `<stack>`. Rejected because `<reason tied to video or runtime>`.

## 3. State Machine & Reset Contract

```text
BOOT -> TITLE        [assets ready]
TITLE -> PLAYING     [confirm input]
PLAYING -> PAUSED    [pause input]
PAUSED -> PLAYING    [resume input]
PLAYING -> STAGE_CLEAR [goal reached]
PLAYING -> GAME_OVER  [fail condition]
STAGE_CLEAR -> PLAYING [next stage input]
GAME_OVER -> RESTART  [retry input]
RESTART -> PLAYING   [reset complete]
```

Reset contract: `reset()` is the single entry point used by retry, stage restart, and quit-to-title. It clears all timers and intervals, cancels the pending animation frame, unregisters every added event listener, stops and disconnects every audio node, returns entities and particles to their pools, resets score and elapsed time, rewrites the RNG seed to its initial value, and rebuilds HUD text from defaults. No object holds a reference to a previous run.

## 4. Entity & Mechanics Matrix

| Entity | Hitbox | State variables | Interactions | Spawn rule | Despawn rule |
| --- | --- | --- | --- | --- | --- |
| Player | `<AABB / circle / none>` | `<position, velocity, hp, cooldown>` | `<inputs, collisions, pickups>` | `<at run start>` | `<on death or reset>` |
| `<enemy or hazard>` | `<shape>` | `<state, timer, speed>` | `<damage, avoidance>` | `<spawn condition>` | `<despawn condition>` |
| `<projectile or prop>` | `<shape>` | `<velocity, lifetime>` | `<hit, bounce>` | `<trigger>` | `<offscreen or timeout>` |

Mechanics: `<name>` uses `<rule>` with `<cooldown or duration>`; `<name>` uses `<rule>`. Values come from the forensic measurements in section 1.

## 5. Control & Input Mapping

| Action | Primary input | Fallback input | Responsiveness note |
| --- | --- | --- | --- |
| Move | `<keys or swipe>` | `<touch joystick or arrows>` | `<buffer window>` |
| Jump / primary action | `<key or tap>` | `<button>` | `<coyote window>` |
| Pause | `<Escape / P>` | `<on-screen button>` | `<immediate state switch>` |
| Restart | `<R or confirm>` | `<on-screen button>` | `<calls reset()>` |

Mobile touch targets are at least 44 px. Pointer lock is used only for a first-person reference. Buffered input window is `<ms>`; coyote window is `<ms>`.

## 6. Project File & Module Tree

```text
<project root>/
  index.html                 entry document and canvas mount
  README.md                  run instructions and controls
  GAME_BLUEPRINT.md          this contract
  src/
    main.js                  bootstrap and canvas sizing
    core/loop.js             fixed timestep accumulator with dt clamp
    core/state.js            state machine and reset()
    core/input.js            keyboard, pointer, touch, gamepad mapping
    core/physics.js          collision and integration
    core/rng.js              seeded deterministic random source
    entities/                entity factories and pools
    render/camera.js         follow, zoom, shake, aspect handling
    render/renderer.js       all draw calls
    audio/synth.js           procedural cues and gesture unlock
    ui/hud.js                score, lives, timer, messages
  styles.css                 viewport and HUD layout
```

## 7. Run & Build Contract

```sh
cd <project root>
<install command if required>
<launch command>
```

Open `<local URL or executable target>`. Verification status: `<not yet verified / verified with command output recorded in AUDIT.md>`.
