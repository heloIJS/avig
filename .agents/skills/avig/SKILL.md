---
name: avig
description: Anything Video Into Game. Reverse-engineer any reference video into a faithful, runnable, playable game using video-adaptive game infrastructure. Use when a user supplies a game clip, gameplay recording, motion concept, or screen capture and wants a playable game rebuilt from it.
version: 1.0.0
triggers:
  - video to game
  - turn this video into a game
  - recreate game from video
  - build a game like this clip
  - reverse engineer gameplay video
  - remake this gameplay
  - video ke game
  - bikin game dari video
  - analyze gameplay footage and build it
---

# AVIG — Anything Video Into Game

Turn reference video into a working game. Never guess the stack from habit. Read the video, derive facts, pick infrastructure that fits those facts, write a blueprint, confirm scope with the user, then build and audit.

## Non-negotiable rules

1. **Video first, stack second.** No engine, framework, or language is chosen before Phase 1 evidence exists.
2. **Blueprint before code.** Do not write game source until `GAME_BLUEPRINT.md` exists and passes `node src/cli.mjs validate` style section checks.
3. **Q&A gate before implementation.** Ask at most four multiple-choice questions with an explicit Custom option. Follow the user's answer even when it contradicts the recommendation.
4. **Zero broken references.** Never emit a path to a `.png`, `.glb`, `.mp3`, font, or library that does not exist. Generate procedural substitutes or bundle the asset.
5. **Self-contained audio.** Ship procedural Web Audio (or engine-native synthesis) SFX by default. No remote audio URLs.
6. **No AI-slop styling.** Do not add dark neon-purple gradients, glowing borders, or marketing landing pages around the game unless the reference video actually has them. Copy the observed palette, typography tone, framing, and HUD density.
7. **Local-first.** No backend unless the video shows multiplayer/co-op/leaderboards or the user requests it.
8. **Audit before delivery.** Run all 8 points of `references/fidelity-audit.md` and report results with evidence.
9. **No IP transfer.** Reproduce mechanics and feel, not copyrighted art, music, characters, or logos. See `DISCLAIMER.md`.

## Phase 0 — Capability and runtime discovery

1. Ask the host agent whether it can inspect the referenced video natively (multimodal frame sampling). If yes, sample frames at the timestamps below.
2. If native inspection is missing or exact timing matters, run:
   ```sh
   python3 scripts/extract_frames.py --video <path> --out .avig/frames --interval 0.5 --sheet
   ```
   Graceful degradation: if Python or FFmpeg is missing, continue with whatever frames the agent can see and record the limitation in the blueprint. Never block the run.
3. Inspect available runtimes:
   ```sh
   node scripts/cli-wrapper.mjs doctor   # or: node src/cli.mjs doctor
   ```
   Record which of Node, Python, FFmpeg, Godot, Rust, Unity, Roblox Studio are present. Recommend only stacks the user can run now; name any install prerequisite explicitly.
4. Create the artifact root `.avig/` inside the target project. Keep raw frames out of version control.

## Phase 1 — Forensic video decomposition

Extract engineering facts, not adjectives. Use `references/video-forensics-protocol.md`. Produce these seven records:

1. **Genre, perspective, camera** — genre label, 2D/2.5D/3D, FOV estimate, follow smoothing, parallax layers, zoom events, screen shake triggers.
2. **Core loop** — `Trigger -> Input -> Mechanics -> Feedback -> Progression -> Win/Fail` as one concrete sentence chain.
3. **Timeline and state transitions** — boot, title, active play, pause, stage clear, game over, restart; include observed durations and transitions.
4. **Entity and system inventory** — player, enemies, hazards, projectiles, terrain, props, spawners; AI states and spawn/despawn rules.
5. **Physics, timing, game feel** — gravity value or jump arc duration, hitstop frames, knockback, cooldowns, easing, particle bursts.
6. **Visual DNA and HUD** — sampled hex palette (5–8 colors), lighting/mood, HUD corners, typography category, exact aspect ratio.
7. **Audio cues** — movement, impact, pickup, UI, ambience/rhythm timing in beats or seconds.

Rules: sample at least `0s, 10%, 25%, 50%, 75%, 90%` of duration plus every visible state change. Mark every inference as `observed` or `inferred`. If two frames disagree, record both.

## Phase 2 — Blueprint-first engineering

Write `GAME_BLUEPRINT.md` at the project root from `templates/GAME_BLUEPRINT.template.md`. Validate mentally against `references/blueprint-spec.md`; the seven required sections are:

1. Video Forensics Summary
2. Chosen Game Infrastructure & Justification
3. State Machine & Reset Contract
4. Entity & Mechanics Matrix
5. Control & Input Mapping
6. Project File & Module Tree
7. Run & Build Contract

The infrastructure section must name the primary engine/physics/audio/asset layers, justify each against a specific video observation, and list two viable alternatives with the reason each lost. The reset contract must explicitly state that timers, listeners, audio nodes, entity pools, and RNG seeds are cleared on restart.

Selection logic lives in `references/adaptive-infrastructure-matrix.md`. Apply it as a decision cascade:

- **Rendering tier** from dimension and visual treatment (pixel/retro, vector/motion, isometric, 3D stylized, shader-heavy, terminal).
- **Simulation tier** from physical behavior (deterministic arcade, rigid body, vehicle, grid/turn-based, cellular automata).
- **Platform tier** from aspect ratio and input (16:9 desktop keyboard/mouse, 9:16 touch, 1:1 arcade, gamepad; WebSocket/WebRTC only when the video shows networking).
- **Audio/asset tier** default to procedural synthesis and generated textures/meshes; add asset hooks only when the user supplies files.

## Phase 3 — Adaptive Q&A gate

Ask once, maximum four questions, multiple choice, each with a final **Custom** option. Show the recommended option first and name the actual stack:

1. **Infrastructure / engine stack** — A) `<recommended named stack>` (recommended), B) lightweight zero-build Web fallback (HTML5 Canvas / Three.js), C) native/engine alternative (Godot 4 / Pygame / Roblox Luau / Rust / Unity), D) Custom.
2. **Gameplay scope** — A) faithful one-stage or endless arcade vertical slice (recommended), B) multi-level progression with escalating difficulty, C) remix/sandbox with tweakable parameters, D) Custom.
3. **Controls and viewport** — A) match exact video aspect ratio and native input (recommended), B) desktop keyboard/mouse plus responsive mobile touch, C) Custom.
4. **Visual and audio strategy** — A) 100% self-contained procedural graphics and synthesized SFX (recommended), B) faithful visual upgrade with custom asset hooks, C) Custom.

If the user says "just build it" or declines questions, take all recommended defaults and state that assumption in the blueprint. Do not ask again.

## Phase 4 — Modular implementation

Build modules with hard boundaries, adapted to the chosen stack:

```
Core loop (fixed timestep, dt clamp) -> State machine -> Input
  -> Simulation/physics -> Entities -> Renderer/camera -> Audio -> HUD
```

- Fixed timestep `1/60` with accumulator; clamp frame delta to `0.1s` to avoid spiral of death.
- Input buffering (~100 ms) and coyote time (~100 ms) only where the video shows platforming precision.
- Pure state for grid/turn-based games; renderer reads state, never mutates it.
- Procedural audio unlock on first user gesture; wrap `AudioContext` creation in `try/catch`.
- Canvas/DOM/3D resources disposed on state exit; one `reset()` path used by restart and stage clear.
- Deterministic RNG seed stored in state so replays and restarts match.
- No CDN-only dependencies unless the chosen stack requires them; prefer local zero-build ESM.
- Provide the exact run command inside the project README and inside the blueprint section 7.

## Phase 5 — 8-point audit

Run `references/fidelity-audit.md` before claiming completion. Report a table with score `/10` per point and one line of evidence. If any point scores below 7, fix it or state the concrete blocker. Verification evidence must be an executed command (smoke test, headless launch, or build) plus its observed result — never "looks fine".

## Artifacts produced

| Artifact | Location | Purpose |
| --- | --- | --- |
| Extracted frames | `.avig/frames/` | Forensic evidence (gitignored) |
| Contact sheet | `.avig/contact-sheet.png` | Rapid visual scan (gitignored) |
| Blueprint | `GAME_BLUEPRINT.md` | Engineering contract before code |
| Game source | stack-specific tree | Playable result |
| Audit report | `AUDIT.md` | 8-point verification record |

See `docs/artifact-format-guide.md` in the repository root for the full format.

## Failure handling

| Situation | Action |
| --- | --- |
| No video accessible | Ask for path/URL; do not invent a game. |
| FFmpeg missing | Use native inspection; note degraded timing confidence. |
| Ambiguous genre | List the top two readings in the blueprint, build the dominant one. |
| User stack unavailable locally | Say which install step is needed; offer the zero-build fallback. |
| Conflicting user answer | User wins; record the deviation in the blueprint. |
