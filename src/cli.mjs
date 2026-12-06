#!/usr/bin/env node
import { readFileSync, existsSync, mkdirSync, copyFileSync, statSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { checkAll } from './lib/manifest-checker.mjs';
import { validateBlueprint } from './lib/blueprint-validator.mjs';
import { detectRuntimes, formatDoctorReport } from './lib/env-detector.mjs';
import { runSync } from '../scripts/sync-plugins.mjs';

const HELP = `AVIG CLI — Anything Video Into Game

Usage: node src/cli.mjs <command> [options]

Commands:
  setup     Install the canonical skill into an agent directory
  doctor    Report local runtimes used for infrastructure selection
  validate  Check manifests and sync, or validate one GAME_BLUEPRINT.md
  sync      Mirror the canonical skill and check version parity
  help      Show this message

Options:
  --target agents|claude|codex|cursor|all   setup target (default: agents)
  --root <path>                             repository root (default: cwd)
  --force                                   overwrite existing setup files
  --check                                   check sync without writing
  --version, -v                             print version
`;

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

function packageVersion(root) {
  return JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
}

export function setup(root, target, force = false) {
  const source = join(root, 'skills/avig');
  if (!existsSync(source)) return { ok: false, lines: [`Canonical skill missing: ${join(root, 'skills/avig')}`] };
  const targets = target === 'all'
    ? ['agents', 'claude', 'codex', 'cursor']
    : [target];
  if (!['agents', 'claude', 'codex', 'cursor'].includes(target) && target !== 'all') {
    return { ok: false, lines: [`Unknown target: ${target}`] };
  }
  const lines = [];
  let written = 0;
  let skipped = 0;
  for (const name of targets) {
    const destination = name === 'agents'
      ? join(root, '.agents/skills/avig')
      : join(root, `.${name}/skills/avig`);
    mkdirSync(destination, { recursive: true });
    for (const file of listFiles(source)) {
      const targetFile = join(destination, file);
      if (existsSync(targetFile) && !force) {
        skipped += 1;
        continue;
      }
      mkdirSync(join(targetFile, '..'), { recursive: true });
      copyFileSync(join(source, file), targetFile);
      written += 1;
    }
    lines.push(`${name}: ${destination}`);
  }
  lines.push(`Installed ${written} file(s), skipped ${skipped} existing file(s).`);
  if (skipped > 0 && !force) lines.push('Use --force to replace existing files.');
  return { ok: true, lines };
}

function optionValue(args, flag) {
  const index = args.indexOf(flag);
  if (index === -1 || index + 1 >= args.length) return null;
  return args[index + 1];
}

export function main(argv = process.argv.slice(2)) {
  const command = argv[0] || 'help';
  const root = optionValue(argv, '--root') || process.cwd();
  if (argv.includes('--version') || argv.includes('-v')) {
    console.log(`avig ${packageVersion(root)}`);
    return 0;
  }

  if (command === 'help' || command === '--help' || command === '-h') {
    console.log(HELP);
    return 0;
  }

  if (command === 'doctor') {
    console.log(formatDoctorReport(detectRuntimes()));
    return 0;
  }

  if (command === 'sync') {
    const result = runSync(root, argv.includes('--check'));
    console.log(result.lines.join('\n'));
    return result.ok ? 0 : 1;
  }

  if (command === 'setup') {
    const result = setup(root, optionValue(argv, '--target') || 'agents', argv.includes('--force'));
    console.log(result.lines.join('\n'));
    return result.ok ? 0 : 1;
  }

  if (command === 'validate') {
    const blueprint = argv[1] && !argv[1].startsWith('-') ? argv[1] : null;
    if (blueprint) {
      if (!existsSync(blueprint)) {
        console.error(`Blueprint not found: ${blueprint}`);
        return 1;
      }
      const result = validateBlueprint(readFileSync(blueprint, 'utf8'));
      if (result.ok) console.log(`Blueprint valid: ${blueprint}`);
      else {
        console.error(`Blueprint invalid: ${blueprint}`);
        for (const error of result.errors) console.error(`  - ${error}`);
      }
      return result.ok ? 0 : 1;
    }
    const result = checkAll(root);
    if (result.ok) console.log('AVIG validation passed: manifests, frontmatter, paths, and skill sync agree.');
    else {
      console.error('AVIG validation FAILED:');
      for (const error of result.errors) console.error(`  - ${error}`);
    }
    return result.ok ? 0 : 1;
  }

  console.error(`Unknown command: ${command}`);
  console.error(HELP);
  return 1;
}

const invokedDirectly = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) process.exitCode = main();
