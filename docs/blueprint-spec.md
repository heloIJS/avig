# Blueprint Spec — Repository Guide

Normative spec: `skills/avig/references/blueprint-spec.md`. Template: `skills/avig/templates/GAME_BLUEPRINT.template.md`.

A generated project must contain `GAME_BLUEPRINT.md` before source code. Validator: `src/lib/blueprint-validator.mjs`, exposed through `node src/cli.mjs validate <path>`.

## Machine checks

- Seven level-2 headings in exact order: forensics, infrastructure, state machine, entities, controls, module tree, run contract.
- Each section carries at least 80 non-whitespace characters.
- Banned tokens inside required sections: `TODO`, `TBD`, `FIXME`, `placeholder`, and a literal triple dot.
- Fenced code blocks balanced.
- Section 1 has an aspect ratio token and a hex color.
- Section 2 uses the word `Alternative`.
- Section 3 mentions `reset`.
- Section 7 includes a fenced `sh` block.

## Design intent

The blueprint is consumed by humans and checked by machines. It forces the agent to commit to concrete numbers, named technologies, and a reset path. Vague statements fail review because they fail the validator.

## Examples

`examples/blueprints/example-2d-arcade.blueprint.md` shows a zero-build Canvas endless runner. `examples/blueprints/example-3d-world.blueprint.md` shows a Three.js third-person collect-and-return world. Both pass the validator and are the canonical fixtures for tests.
