import { existsSync, mkdirSync, readdirSync, rmSync, copyFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { checkAll, checkSkillParity } from '../src/lib/manifest-checker.mjs';

const CANONICAL = 'skills/avig';
const MIRROR = '.agents/skills/avig';

function listFiles(dir, base = dir) {
  const found = [];
  if (!existsSync(dir)) return found;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) found.push(...listFiles(full, base));
    else found.push(relative(base, full).replace(/\\/g, '/'));
  }
  return found.sort();
}

export function syncSkill(root = process.cwd()) {
  const source = join(root, CANONICAL);
  const target = join(root, MIRROR);
  if (!existsSync(source)) throw new Error(`Canonical skill missing: ${CANONICAL}`);
  mkdirSync(target, { recursive: true });
  const files = listFiles(source);
  let written = 0;
  for (const file of files) {
    const destination = join(target, file);
    mkdirSync(join(destination, '..'), { recursive: true });
    copyFileSync(join(source, file), destination);
    written += 1;
  }
  for (const extra of listFiles(target).filter((file) => !files.includes(file))) {
    rmSync(join(target, extra), { force: true });
  }
  const remaining = checkSkillParity(root);
  return { written, errors: remaining };
}

export function runSync(root = process.cwd(), checkOnly = false) {
  if (checkOnly) {
    const result = checkAll(root);
    return {
      ok: result.ok,
      lines: result.ok
        ? ['Sync check passed: canonical skill, mirror, manifests, and versions agree.']
        : ['Sync check FAILED:', ...result.errors.map((error) => `  - ${error}`)],
    };
  }
  const synced = syncSkill(root);
  const result = checkAll(root);
  const errors = [...synced.errors, ...result.errors];
  return {
    ok: errors.length === 0,
    lines: [
      `Synced ${synced.written} files from ${CANONICAL} to ${MIRROR}.`,
      ...(errors.length === 0
        ? ['Manifest and version checks passed.']
        : ['Checks FAILED:', ...errors.map((error) => `  - ${error}`)]),
    ],
  };
}

const invokedDirectly =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  const checkOnly = process.argv.includes('--check');
  const result = runSync(process.cwd(), checkOnly);
  console.log(result.lines.join('\n'));
  process.exitCode = result.ok ? 0 : 1;
}
