# AVIG

<p align="center">
  <img src="assets/icon.svg" width="112" alt="AVIG geometric play-mark logo">
</p>

<h3 align="center">Anything Video Into Game</h3>

<p align="center">
  Turn gameplay footage into a faithful, playable game.<br>
  Let the video choose the engine. Keep the blueprint. Ship the evidence.
</p>

<p align="center">
  <a href="https://github.com/heloIJS/avig/actions/workflows/ci.yml"><img src="https://github.com/heloIJS/avig/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="https://github.com/heloIJS/avig/releases"><img src="https://img.shields.io/github/v/release/heloIJS/avig?display_name=tag&color=4ad9c8" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-f4e2c2.svg" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/runtime-zero--dependency-111418.svg" alt="Zero runtime dependencies">
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#how-avig-works">How it works</a> ·
  <a href="#install">Install</a> ·
  <a href="#cli">CLI</a> ·
  <a href="docs/architecture.md">Architecture</a>
</p>

---

**One video. Right-fit infrastructure. Playable result.**

AVIG is an open-source agent skill and zero-dependency Node CLI for `.agents`, Claude Code, OpenAI Codex, and Cursor. It adapts to the reference instead of forcing one engine or game template.

## Quick start

```sh
npx skills add heloIJS/avig --skill avig
```

Choose your coding agent when prompted. Or install directly for one agent:

```sh
npx skills add heloIJS/avig --skill avig --agent claude-code
```

Then prompt your agent:

```text
Use the avig skill on ./clips/gameplay.mp4. Build the game in ./games/my-game.
```

AVIG inspects the clip, drafts `GAME_BLUEPRINT.md` before source code, confirms scope, builds the game, then records an evidence-based audit.

## How AVIG works

| Phase | Result |
| --- | --- |
| **Inspect** | Concrete facts: camera, loop, states, entities, physics, palette, audio |
| **Choose** | Rendering, physics, input, runtime, and asset strategy fit to the clip |
| **Blueprint** | State machine, reset contract, entity matrix, module tree, launch command |
| **Build** | Modular game with local-first behavior and procedural assets by default |
| **Audit** | Eight-point fidelity, runtime, restart, audio, and verification report |

### No hardcoded engine

| Reference | Possible fit |
| --- | --- |
| Crisp 2D arcade | Canvas, Phaser, PixiJS, Godot 2D, Pygame |
| Vector puzzle or UI mini-game | Canvas, SVG, Web Audio, Godot |
| Isometric or parallax | Three.js orthographic, layered Canvas, PixiJS |
| Stylized 3D or FPS | Three.js, Babylon.js, Godot, Unity, Roblox Studio |
| Physics sandbox | Matter.js, Rapier, Godot Physics, Pymunk |
| Grid strategy or match-3 | Deterministic state engine, renderer kept separate |
| Falling sand or cellular simulation | TypedArray grid, ImageData, WebGL compute |
| ASCII roguelike | Textual, Curses, Node CLI, Ratatui |

Video evidence and locally available runtimes decide. User choice wins.

## Install

### Claude Code

```sh
npx skills add heloIJS/avig --skill avig --agent claude-code
```

Or add the marketplace in Claude Code:

```text
/plugin marketplace add ./avig/.claude-plugin/marketplace.json
/plugin install avig
```

### OpenAI Codex

```sh
npx skills add heloIJS/avig --skill avig --agent codex
```

### Cursor

```sh
npx skills add heloIJS/avig --skill avig --agent cursor
```

### `.agents`-compatible runners

Run the general command and select your agent interactively:

```sh
npx skills add heloIJS/avig --skill avig
```

The skills CLI installs into the detected agent's standard skill directory. Use `--global` to install for your user instead of the current project.

### Install repository files manually

```sh
git clone https://github.com/heloIJS/avig.git
cd avig
sh install.sh --target all
```

The installer preserves existing files unless `--force` is passed.

### AVIG CLI from a local clone

```sh
node src/cli.mjs doctor
node src/cli.mjs validate
```

## Optional frame extraction

Native video inspection works when the host agent supports it. For exact frame timing, use FFmpeg:

```sh
python3 scripts/extract_frames.py --video clips/gameplay.mp4 --out .avig/frames --interval 0.5 --sheet
```

If FFmpeg or Python is missing, AVIG degrades gracefully. It does not block the build.

## CLI

```sh
node src/cli.mjs doctor
node src/cli.mjs validate
node src/cli.mjs validate path/to/GAME_BLUEPRINT.md
node src/cli.mjs sync
node src/cli.mjs setup --target agents
```

| Command | Purpose |
| --- | --- |
| `doctor` | Detect Node, Python, FFmpeg, Godot, Rust, Unity, Roblox |
| `validate` | Check manifests, paths, sync parity, or a game blueprint |
| `sync` | Mirror canonical skill and check version agreement |
| `setup` | Safely install skill into an agent directory |

## Built for trustworthy results

- **Blueprint before code.** Make scope and architecture inspectable.
- **Procedural by default.** No broken image, model, font, or audio links.
- **Local-first.** No backend unless the reference calls for networking.
- **Faithful, not flashy.** No unrelated neon makeover or marketing wrapper.
- **Evidence, not claims.** Runtime checks and eight-point audit before delivery.
- **Respect IP.** Recreate mechanics, not protected art, music, characters, or logos.

## Development

```sh
npm test
npm run validate
npm run sync:check
npm run check:all
```

Node's built-in test runner. Zero runtime dependencies. See [`AGENTS.md`](AGENTS.md) and [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Repository map

| Path | Purpose |
| --- | --- |
| `skills/avig/` | Canonical skill source |
| `.agents/skills/avig/` | Generated, byte-identical mirror |
| `.claude-plugin/`, `.codex-plugin/`, `.cursor-plugin/` | Platform integration |
| `src/` and `scripts/` | CLI, validators, sync, frame extraction |
| `docs/` | Architecture, protocols, audit, artifact contracts |
| `examples/` | Worked blueprints and game CI workflow |

<p align="center">
  <sub>MIT licensed · Built for agents that build games from what they see</sub>
</p>

## What it does

1. **Looks at the video** natively or through optional FFmpeg frame extraction.
2. **Writes down facts**: genre, camera, loop, states, entities, physics numbers, sampled hex palette, audio cues.
3. **Picks infrastructure dynamically** from a decision matrix: Canvas, Phaser, PixiJS, Three.js, Godot, Unity, Roblox Luau, Pygame, Rust, Textual, and more.
4. **Writes `GAME_BLUEPRINT.md`** before code, with a state machine, entity matrix, input map, module tree, and run command.
5. **Asks up to four questions** so you control stack, scope, viewport, and asset strategy.
6. **Builds the game** with separated systems and procedural graphics/audio by default.
7. **Audits 8 points** and reports evidence in `AUDIT.md`.

Nothing is forced. If the clip is a 9:16 touch puzzle, AVIG builds a touch-first Canvas game. If it is a 3D low-poly world, AVIG picks a 3D renderer. If it is an ASCII roguelike, AVIG picks a terminal stack.

## Install

### Claude Code

```sh
git clone https://github.com/avig-community/avig.git
cd avig
sh install.sh --target claude
```

Or add the marketplace source in Claude Code:

```text
/plugin marketplace add ./avig/.claude-plugin/marketplace.json
/plugin install avig
```

### OpenAI Codex

```sh
sh install.sh --target codex
```

The Codex manifest is `.codex-plugin/plugin.json`; the skill sits at `skills/avig/SKILL.md`.

### Cursor

```sh
sh install.sh --target cursor
```

This installs `.cursor/skills/avig/` and `.cursor/rules/avig.mdc`. The rule frontmatter contains the description and trigger phrases.

### `.agents` runners

```sh
sh install.sh --target agents
```

This mirrors the canonical skill into `.agents/skills/avig/`. Use `--target all` to install everywhere. Add `--force` to replace existing files.

### From source with npm

```sh
npm install -g avig
avig doctor
avig validate
```

## Use it

Point your agent at a clip:

```text
Use the avig skill on ./clips/arcade-runner.mp4. Build the game in ./games/runner.
```

The agent will follow the five phases in `skills/avig/SKILL.md`. Optional frame extraction:

```sh
python3 -m pip install opencv-python
python3 scripts/extract_frames.py --video clips/arcade-runner.mp4 --out .avig/frames --interval 0.5 --sheet
```

FFmpeg is preferred when installed. Without either backend the script exits clearly and the agent continues with native inspection.

## CLI

```sh
node src/cli.mjs help
node src/cli.mjs doctor
node src/cli.mjs validate
node src/cli.mjs validate path/to/GAME_BLUEPRINT.md
node src/cli.mjs sync
node src/cli.mjs setup --target agents
```

| Command | Purpose |
| --- | --- |
| `doctor` | Show Node, Python, FFmpeg, Godot, Rust, Unity, Roblox availability |
| `validate` | Check manifests, frontmatter, paths, sync, and blueprint sections |
| `sync` | Mirror canonical skill and verify version parity |
| `setup` | Install into an agent directory without destructive overwrite |

## Repository map

| Path | Role |
| --- | --- |
| `skills/avig/` | Single source of truth for the skill |
| `.agents/skills/avig/` | Generated exact mirror |
| `.claude-plugin/`, `.codex-plugin/`, `.cursor-plugin/` | Platform manifests |
| `scripts/` | Sync, validation, frame extraction |
| `src/` | CLI and reusable libraries |
| `docs/` | Architecture and protocol guides |
| `examples/` | Worked blueprints and a game-project CI template |
| `tests/` | `node:test` suites |

Read `docs/architecture.md` for the sync and version contracts.

## Development

```sh
npm test
npm run validate
npm run sync:check
npm run check:all
```

Tests use the built-in `node --test` runner. No runtime dependencies are required.

## Safety and scope

AVIG reproduces mechanics and feel. It does not copy copyrighted art, music, characters, or logos. Read `DISCLAIMER.md` and `SECURITY.md` before running extracted media or generated scripts.

## License

MIT. See `LICENSE`.
