# Contributing to AVIG

## Setup

```sh
git clone https://github.com/heloIJS/avig.git
cd avig
nvm use
npm install --ignore-scripts
npm test
```

Node 22 LTS is pinned in `.nvmrc`. No runtime dependencies are installed by default.

## Workflow

1. Fork and create a topic branch from `main`.
2. Read `AGENTS.md`.
3. Make changes. Edit `skills/avig/` only; never hand-edit the mirror.
4. Run `npm run sync` if skill files changed.
5. Run `npm run check:all`, `sh -n install.sh`, and `python3 -m py_compile scripts/extract_frames.py`.
6. Commit with Conventional Commits.
7. Open a pull request describing the video trait or bug the change addresses.

## Commit format

```text
<type>(<scope>): <imperative summary>

feat(skill): add rhythm-game beat clock guidance
fix(cli): handle missing blueprint argument
docs(audit): clarify evidence standard
```

Allowed types: `feat`, `fix`, `perf`, `refactor`, `docs`, `test`, `build`, `ci`, `chore`.

## Adding an infrastructure option

Update both `skills/avig/references/adaptive-infrastructure-matrix.md` and `docs/adaptive-infrastructure-matrix.md`. Add a video signal, a primary choice, and the evidence needed to select it. Do not add a default that overrides observed evidence.

## Adding a blueprint rule

Update `skills/avig/references/blueprint-spec.md`, `src/lib/blueprint-validator.mjs`, `skills/avig/templates/GAME_BLUEPRINT.template.md`, both worked examples, and `tests/blueprint-validator.test.mjs` in the same change.

## Releases

Release-please opens `chore(main): release avig X.Y.Z` PRs. Do not edit version files directly on feature branches.

## Code of conduct

Be direct, respectful, and evidence-driven. No marketing language in docs. No slop comments.
