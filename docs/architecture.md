# AVIG Architecture

AVIG has one canonical skill and four thin platform wrappers. The canonical skill lives in `skills/avig/`. Everything else is generated or validated from it.

## Layout

```text
skills/avig/                     single source of truth
  SKILL.md                       master workflow with YAML frontmatter
  references/                    four normative protocol documents
  templates/                     blueprint template
.agents/skills/avig/             exact synced mirror (generated)
.claude-plugin/plugin.json       Claude Code plugin manifest
.claude-plugin/marketplace.json  Claude marketplace entry
.codex-plugin/plugin.json        Codex plugin manifest
.cursor-plugin/plugin.json       Cursor plugin manifest
.cursor-plugin/rules/avig.mdc    Cursor rule with frontmatter
scripts/                         sync, validation, frame extraction
src/                             zero-dependency Node CLI and libraries
tests/                           node:test suites
```

## Sync contract

`skills/avig/` is authoritative. `scripts/sync-plugins.mjs` copies it byte-for-byte into `.agents/skills/avig/`. `sync-plugins.mjs --check` fails on any added, removed, or modified file. Run `npm run sync` after every skill edit. Commit both trees in the same commit.

Platform manifests do not duplicate workflow text. They declare the skill, version, entry points, and metadata. That keeps drift surface small.

## Version contract

Four places must agree on one semantic version:

1. `package.json` → `version`
2. `.release-please-manifest.json` → `["."]`
3. `.claude-plugin/plugin.json` → `version`
4. `.codex-plugin/plugin.json` → `version`
5. `.cursor-plugin/plugin.json` → `version`
6. `skills/avig/SKILL.md` frontmatter → `version:`
7. `.agents/skills/avig/SKILL.md` frontmatter → `version:`
8. `.cursor-plugin/rules/avig.mdc` frontmatter → `version:`

`marketplace.json` carries `version` plus plugin references. `scripts/validate-manifests.mjs` enforces all of them.

## Validation layers

| Layer | Tool | Catches |
| --- | --- | --- |
| JSON syntax | `validate-manifests.mjs` | malformed plugin and config JSON |
| Frontmatter | `manifest-checker.mjs` | missing `name`, `description`, `version`, `triggers` |
| Paths | `manifest-checker.mjs` | manifest references to missing files |
| Parity | `manifest-checker.mjs` | canonical vs `.agents` drift |
| Blueprint | `blueprint-validator.mjs` | incomplete generated blueprints |
| Duplication | `jscpd` config | copy-paste drift between docs |
| Unused code | `knip.json` | dead exports and files |
| Tests | `node --test tests/*.test.mjs` | behavior regressions |

## Runtime execution model

The skill runs inside a host agent. It does not install global tools. Frame extraction is optional and degrades gracefully. Generated games are local-first, self-contained, and never depend on AVIG at runtime.

## Release flow

Conventional Commits feed `release-please`. Release PR title pattern: `chore(main): release avig X.Y.Z`. Merging the PR bumps every version location through the sync script and manifests.
