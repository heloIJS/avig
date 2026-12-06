# AGENTS.md — AVIG repository rules

Read this before changing anything in this repository.

## Source of truth

`skills/avig/` is canonical. Never edit `.agents/skills/avig/` by hand. After any skill edit:

```sh
npm run sync
```

Commit the canonical change and the generated mirror in the same commit.

## Version locations

Keep one version across:

- `package.json`
- `.release-please-manifest.json` (`"."`)
- `.claude-plugin/plugin.json`
- `.claude-plugin/marketplace.json`
- `.codex-plugin/plugin.json`
- `.cursor-plugin/plugin.json`
- `skills/avig/SKILL.md` frontmatter
- `.agents/skills/avig/SKILL.md` frontmatter
- `.cursor-plugin/rules/avig.mdc` frontmatter

Bump through release-please, not by hand on feature branches.

## Commands

```sh
npm test              # node --test tests/*.test.mjs
npm run validate      # manifests, frontmatter, paths, blueprints
npm run sync:check    # canonical/mirror parity
npm run lint
npm run format:check
npm run deadcode
npm run duplication
npm run check:all
sh -n install.sh
python3 -m py_compile scripts/extract_frames.py
```

All must pass before opening a pull request.

## Commit messages

Conventional Commits only:

```text
feat(skill): add physics tier for vehicle drift
fix(validator): reject empty blueprint section
docs(matrix): clarify Roblox selection rule
chore(main): release avig 1.0.0
```

Release PR title pattern: `chore(main): release avig X.Y.Z`.

## Coding conventions

- Node 22 LTS, ESM (`.mjs`), zero runtime dependencies.
- Built-in `node:test` and `node:assert/strict`.
- No global installs required for tests.
- Keep CLI and libraries pure enough to test without network.
- Scripts degrade gracefully when optional tools are missing.
- Docs use LF endings and absolute repository paths in prose.
- No TODO stubs, dead links, or placeholder manifests.

## Change checklist

1. Edit canonical skill or source.
2. Run `npm run sync` when skill files changed.
3. Run `npm run check:all`.
4. Run `sh -n install.sh` and the Python compile check.
5. Verify no new broken relative path in any manifest.
6. Commit with a Conventional Commit message.
