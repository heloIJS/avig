import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function runCli(args) {
  return spawnSync(process.execPath, ['src/cli.mjs', ...args], {
    cwd: root,
    encoding: 'utf8',
    timeout: 45000,
    windowsHide: true,
  });
}

test('doctor reports local runtimes', () => {
  const result = runCli(['doctor']);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /AVIG environment report/);
  assert.match(result.stdout, /node/);
});

test('validate reports manifest parity', () => {
  const result = runCli(['validate']);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /AVIG validation passed/);
});

test('validate accepts a valid blueprint file', () => {
  const result = runCli(['validate', 'examples/blueprints/example-2d-arcade.blueprint.md']);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Blueprint valid/);
});

test('sync --check passes from CLI', () => {
  const result = runCli(['sync', '--check']);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Sync check passed/);
});

test('unknown command exits non-zero', () => {
  const result = runCli(['nonsense']);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Unknown command/);
});

test('version flag prints package version', () => {
  const result = runCli(['--version']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), 'avig 1.0.0');
});
