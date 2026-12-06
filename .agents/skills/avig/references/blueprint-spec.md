# GAME_BLUEPRINT.md Specification

A blueprint is the engineering contract written before game code. It is a single Markdown file at the generated project root named exactly `GAME_BLUEPRINT.md`.

## Required structure

Exactly these seven level-2 headings, in order, with these titles:

```markdown
## 1. Video Forensics Summary
## 2. Chosen Game Infrastructure & Justification
## 3. State Machine & Reset Contract
## 4. Entity & Mechanics Matrix
## 5. Control & Input Mapping
## 6. Project File & Module Tree
## 7. Run & Build Contract
```

An optional level-1 title and frontmatter block may precede section 1. No other level-2 heading is allowed between them.

## Section requirements

### 1. Video Forensics Summary

- Source path or URL, duration, aspect ratio (two decimals), frame rate if known.
- Genre, perspective, camera behavior.
- Core loop as `Trigger -> Input -> Mechanics -> Feedback -> Progression -> Win/Fail`.
- Palette: 5–8 hex colors sampled from the video, each with a label.
- Timelines and states observed, with approximate durations.
- Confidence notes: `observed` vs `inferred`, plus timing confidence.

### 2. Chosen Game Infrastructure & Justification

Named decisions for: rendering/engine, physics layer, audio layer, asset pipeline, target runtime. Each decision gets a sentence tying it to a specific video observation. Then list exactly two alternatives, each with a reason it was not chosen. Include the runtime availability result from Phase 0.

### 3. State Machine & Reset Contract

- ASCII or fenced text state diagram containing `BOOT`, `TITLE`, `PLAYING`, `PAUSED`, `STAGE_CLEAR`, `GAME_OVER`, `RESTART` unless the video lacks a corresponding state; if absent, state why.
- Transition labels (input or condition) on every arrow.
- Reset contract: enumerate clearing of timers, `requestAnimationFrame` loops, event listeners, audio nodes, entity pools, particle pools, score/timer variables, and RNG seed. Name the single `reset()` entry point.

### 4. Entity & Mechanics Matrix

A Markdown table with columns: `Entity | Hitbox | State variables | Interactions | Spawn rule | Despawn rule`. At least one row for the player and one for each observed hazard/enemy.

### 5. Control & Input Mapping

Table with `Action | Primary input | Fallback input | Responsiveness note`. Include primary and fallback for every game action. State buffering/coyote windows when relevant, and touch target size for mobile.

### 6. Project File & Module Tree

Fenced text tree of the exact files to create, with a one-line purpose per module. Must include an entry for the core loop, state machine, input, physics, entities, renderer, audio, HUD, and a README.

### 7. Run & Build Contract

One or two exact commands to install (if needed) and launch. Must include the local URL or executable entry. Must state "verified" only after an actual smoke test; otherwise state "not yet verified".

## Validation rules

The validator (`src/lib/blueprint-validator.mjs`) checks:

- All seven headings present, in order, exactly once.
- Each section has at least 80 non-whitespace characters.
- No `TODO`, `TBD`, `FIXME`, `...`, or `placeholder` tokens in required sections.
- Fenced code blocks are balanced.
- Required keywords per section: section 1 contains an aspect ratio marker and a hex color; section 2 contains `Alternative`; section 3 contains `RESET` or `reset`; section 7 contains a fenced command block.

A blueprint failing any rule must be fixed before implementation starts.

## Worked examples

- `examples/blueprints/example-2d-arcade.blueprint.md`
- `examples/blueprints/example-3d-world.blueprint.md`
