import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import {
  checkAll,
  checkFrontmatter,
  checkJsonFiles,
  checkManifestPaths,
  checkVersionParity,
  collectVersions,
} from '../src/lib/manifest-checker.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('all plugin and config JSON files parse', () => {
  const { errors, parsed } = checkJsonFiles(root);
  assert.deepEqual(errors, []);
  assert.equal(Object.keys(parsed).length, 6);
});

test('all version declarations agree', () => {
  const { parsed } = checkJsonFiles(root);
  const { versions } = checkFrontmatter(root);
  const collected = collectVersions(root, parsed, versions);
  assert.deepEqual(checkVersionParity(collected), []);
  assert.equal(collected['package.json'], '1.0.0');
});

test('manifest relative paths resolve', () => {
  const { parsed } = checkJsonFiles(root);
  assert.deepEqual(checkManifestPaths(root, parsed), []);
});

test('full manifest check passes', () => {
  const result = checkAll(root);
  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
});
