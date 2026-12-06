import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import { mkdtempSync, cpSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { checkSkillParity } from '../src/lib/manifest-checker.mjs';
import { runSync } from '../scripts/sync-plugins.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('canonical skill and mirrored skill are byte-identical', () => {
  assert.deepEqual(checkSkillParity(root), []);
  const canonical = readFileSync(join(root, 'skills/avig/SKILL.md'), 'utf8');
  const mirror = readFileSync(join(root, '.agents/skills/avig/SKILL.md'), 'utf8');
  assert.equal(canonical, mirror);
});

test('sync check passes at repository root', () => {
  const result = runSync(root, true);
  assert.equal(result.ok, true);
  assert.match(result.lines[0], /passed/);
});

test('drift detection reports modified mirror files', () => {
  const sandbox = mkdtempSync(join(tmpdir(), 'avig-sync-'));
  try {
    cpSync(join(root, 'skills/avig'), join(sandbox, 'skills/avig'), { recursive: true });
    cpSync(join(root, '.agents/skills/avig'), join(sandbox, '.agents/skills/avig'), { recursive: true });
    const target = join(sandbox, '.agents/skills/avig/SKILL.md');
    writeFileSync(target, `${readFileSync(target, 'utf8')}\ndrift\n`, 'utf8');
    const errors = checkSkillParity(sandbox);
    assert.ok(errors.some((error) => error.includes('differs from canonical')));
  } finally {
    rmSync(sandbox, { recursive: true, force: true });
  }
});
