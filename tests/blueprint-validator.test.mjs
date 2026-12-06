import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import { readFileSync } from 'node:fs';
import { validateBlueprint, REQUIRED_SECTIONS } from '../src/lib/blueprint-validator.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(root, rel), 'utf8');

test('template passes the schema', () => {
  const result = validateBlueprint(read('skills/avig/templates/GAME_BLUEPRINT.template.md'));
  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
});

test('worked 2D blueprint passes the schema', () => {
  const result = validateBlueprint(read('examples/blueprints/example-2d-arcade.blueprint.md'));
  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
});

test('worked 3D blueprint passes the schema', () => {
  const result = validateBlueprint(read('examples/blueprints/example-3d-world.blueprint.md'));
  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
});

test('missing sections are reported', () => {
  const text = `# Draft\n\n## ${REQUIRED_SECTIONS[0]}\nSome content without anything else in the document at all.\n`;
  const result = validateBlueprint(text);
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((error) => error.includes('Expected 7 level-2 sections')));
});

test('banned tokens and missing run command fail validation', () => {
  const source = read('skills/avig/templates/GAME_BLUEPRINT.template.md');
  const broken = source.replace('Alternative 1:', 'TODO Alternative 1:');
  const result = validateBlueprint(broken);
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((error) => error.includes('banned token')));
});

test('section order is enforced', () => {
  const source = read('skills/avig/templates/GAME_BLUEPRINT.template.md');
  const parts = source.split(/^## /m);
  const swapped = [parts[0], parts[2], parts[1], ...parts.slice(3)].join('## ');
  const result = validateBlueprint(swapped);
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((error) => error.includes('Section 1 title')));
});
