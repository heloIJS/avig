# Adaptive Infrastructure Matrix — Repository Guide

The agent's normative decision table is `skills/avig/references/adaptive-infrastructure-matrix.md`. It is a cascade, not a menu: rendering tier, simulation tier, platform tier, then audio and asset tier.

## Cascade summary

| Tier | Input signal | First decision |
| --- | --- | --- |
| A | Pixel/retro | Vanilla Canvas ESM; upgrade to Phaser/PixiJS/Godot only for tooling need |
| A | Vector/UI | Canvas 2D or SVG with Web Audio |
| A | Isometric/parallax | Three.js orthographic or layered Canvas |
| A | Stylized 3D | Three.js or Godot 4; Babylon/Unity/Roblox for target-specific needs |
| A | Shader-heavy | Three.js + GLSL or Godot shaders; Bevy/Macroquad for native Rust |
| A | Text/ASCII | Textual/Curses, Node CLI, Ratatui |
| B | Arcade motion | Custom fixed-timestep AABB/circle/SAT |
| B | Rigid bodies | Matter.js, Planck.js, Rapier, Godot Physics, Pymunk |
| B | Vehicles | Raycast suspension or Rapier3D / VehicleBody3D |
| B | Grid/turns | Pure deterministic state engine |
| B | Sand simulation | TypedArray grid with double buffering |
| C | 9:16 | Touch-first, 44 px targets, `touch-action: none` |
| C | Multiplayer shown | Separated transport, authoritative state |
| C | No network | LocalStorage or local save file |
| D | Default | Procedural audio and procedural assets |

## Local capability filter

`src/lib/env-detector.mjs` reports which runtimes exist. The agent narrows the matrix to stacks the user can launch now. When the ideal stack is absent, it offers the zero-build Web fallback and names the install step for the ideal one.

## Anti-lock-in rule

Nothing in this repository imports a game engine. Generated projects own their dependency manifests. AVIG only supplies decisions, blueprint structure, and verification discipline.
