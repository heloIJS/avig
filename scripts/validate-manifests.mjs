import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkAll } from '../src/lib/manifest-checker.mjs';
import { validateBlueprint } from '../src/lib/blueprint-validator.mjs';

const root = process.cwd();
const results = checkAll(root);
const errors = [...results.errors];

const examples = [
  'examples/blueprints/example-2d-arcade.blueprint.md',
  'examples/blueprints/example-3d-world.blueprint.md',
];
for (const rel of examples) {
  const checked = validateBlueprint(readFileSync(join(root, rel), 'utf8'));
  if (!checked.ok) errors.push(...checked.errors.map((error) => `${rel}: ${error}`));
}

if (errors.length === 0) {
  console.log('Manifest validation passed: JSON, frontmatter, paths, sync, and blueprints are valid.');
} else {
  console.error('Manifest validation FAILED:');
  for (const error of errors) console.error(`  - ${error}`);
}
process.exitCode = errors.length === 0 ? 0 : 1;
