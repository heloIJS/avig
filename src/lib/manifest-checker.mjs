import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const MANIFEST_FILES = [
  'package.json',
  '.release-please-manifest.json',
  '.claude-plugin/plugin.json',
  '.claude-plugin/marketplace.json',
  '.codex-plugin/plugin.json',
  '.cursor-plugin/plugin.json',
];

const PLUGIN_MANIFESTS = [
  '.claude-plugin/plugin.json',
  '.claude-plugin/marketplace.json',
  '.codex-plugin/plugin.json',
  '.cursor-plugin/plugin.json',
];

const PATH_KEYS = new Set(['skills', 'rules', 'commands', 'agents', 'source', 'entry', 'path']);

export function readJson(root, rel) {
  const full = join(root, rel);
  if (!existsSync(full)) throw new Error(`Missing file: ${rel}`);
  return JSON.parse(readFileSync(full, 'utf8'));
}

export function parseFrontmatter(text) {
  const errors = [];
  const lines = text.split(/\r?\n/);
  if (lines[0] !== '---') {
    return { frontmatter: {}, body: text, errors: ['Missing opening YAML frontmatter delimiter'] };
  }
  const end = lines.indexOf('---', 1);
  if (end === -1) {
    return { frontmatter: {}, body: text, errors: ['Missing closing YAML frontmatter delimiter'] };
  }
  const frontmatter = {};
  let currentKey = null;
  for (let i = 1; i < end; i += 1) {
    const raw = lines[i];
    if (raw.trim() === '') continue;
    const listMatch = raw.match(/^\s+-\s+(.+?)\s*$/);
    if (listMatch && currentKey) {
      if (!Array.isArray(frontmatter[currentKey])) frontmatter[currentKey] = [];
      frontmatter[currentKey].push(unquote(listMatch[1]));
      continue;
    }
    const pair = raw.match(/^([A-Za-z_][\w-]*):\s*(.*?)\s*$/);
    if (!pair) {
      errors.push(`Malformed frontmatter line ${i + 1}: ${raw}`);
      continue;
    }
    currentKey = pair[1];
    const value = pair[2];
    if (value === '') {
      frontmatter[currentKey] = '';
    } else if (value.startsWith('[') && value.endsWith(']')) {
      frontmatter[currentKey] = value
        .slice(1, -1)
        .split(',')
        .map((part) => unquote(part.trim()))
        .filter(Boolean);
    } else {
      frontmatter[currentKey] = unquote(value);
    }
  }
  return { frontmatter, body: lines.slice(end + 1).join('\n'), errors };
}

function unquote(value) {
  const trimmed = String(value).trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function walkFiles(dir, base = dir) {
  const found = [];
  if (!existsSync(dir)) return found;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      found.push(...walkFiles(full, base));
    } else {
      found.push(relative(base, full).replace(/\\/g, '/'));
    }
  }
  return found.sort();
}

export function checkJsonFiles(root) {
  const errors = [];
  const parsed = {};
  for (const rel of MANIFEST_FILES) {
    try {
      parsed[rel] = readJson(root, rel);
    } catch (error) {
      errors.push(`Invalid JSON in ${rel}: ${error.message}`);
    }
  }
  return { errors, parsed };
}

export function checkFrontmatter(root) {
  const errors = [];
  const versions = {};
  const skillPaths = ['skills/avig/SKILL.md', '.agents/skills/avig/SKILL.md'];
  for (const rel of skillPaths) {
    const full = join(root, rel);
    if (!existsSync(full)) {
      errors.push(`Missing skill file: ${rel}`);
      continue;
    }
    const { frontmatter, errors: parseErrors } = parseFrontmatter(readFileSync(full, 'utf8'));
    errors.push(...parseErrors.map((message) => `${rel}: ${message}`));
    for (const key of ['name', 'description', 'version', 'triggers']) {
      if (!frontmatter[key]) errors.push(`${rel}: missing frontmatter key '${key}'`);
    }
    if (Array.isArray(frontmatter.triggers) && frontmatter.triggers.length === 0) {
      errors.push(`${rel}: triggers list is empty`);
    }
    versions[rel] = frontmatter.version;
  }
  const rulePath = '.cursor-plugin/rules/avig.mdc';
  if (!existsSync(join(root, rulePath))) {
    errors.push(`Missing cursor rule: ${rulePath}`);
  } else {
    const { frontmatter, errors: parseErrors } = parseFrontmatter(readFileSync(join(root, rulePath), 'utf8'));
    errors.push(...parseErrors.map((message) => `${rulePath}: ${message}`));
    for (const key of ['description', 'version', 'triggers']) {
      if (!frontmatter[key]) errors.push(`${rulePath}: missing frontmatter key '${key}'`);
    }
    versions[rulePath] = frontmatter.version;
  }
  return { errors, versions };
}

export function collectVersions(root, parsed, frontmatterVersions) {
  const versions = { ...frontmatterVersions };
  if (parsed['package.json']) versions['package.json'] = parsed['package.json'].version;
  const release = parsed['.release-please-manifest.json'];
  if (release) versions['.release-please-manifest.json'] = release['.'];
  for (const rel of PLUGIN_MANIFESTS) {
    if (parsed[rel]) versions[rel] = parsed[rel].version;
  }
  return versions;
}

export function checkVersionParity(versions) {
  const errors = [];
  const entries = Object.entries(versions).filter(([, value]) => value !== undefined);
  if (entries.length === 0) return errors;
  const expected = entries[0][1];
  for (const [rel, value] of entries) {
    if (value === undefined) errors.push(`Missing version in ${rel}`);
    else if (value !== expected) errors.push(`Version drift in ${rel}: ${value} != ${expected}`);
  }
  return errors;
}

export function checkManifestPaths(root, parsed) {
  const errors = [];
  for (const rel of PLUGIN_MANIFESTS) {
    const manifest = parsed[rel];
    if (!manifest) continue;
    for (const [key, value] of Object.entries(manifest)) {
      if (!PATH_KEYS.has(key)) continue;
      const values = Array.isArray(value) ? value : [value];
      for (const item of values) {
        if (typeof item !== 'string') {
          errors.push(`${rel}: '${key}' contains a non-string path`);
          continue;
        }
        const target = resolve(root, item.replace(/^\.\//, ''));
        if (!existsSync(target)) errors.push(`${rel}: broken path '${item}' in '${key}'`);
      }
    }
    for (const plugin of manifest.plugins || []) {
      if (typeof plugin?.source === 'string') {
        const target = resolve(root, plugin.source.replace(/^\.\//, ''));
        if (!existsSync(target)) errors.push(`${rel}: broken plugin source '${plugin.source}'`);
      }
    }
  }
  return errors;
}

export function checkSkillParity(root) {
  const errors = [];
  const canonical = join(root, 'skills/avig');
  const mirror = join(root, '.agents/skills/avig');
  if (!existsSync(mirror)) return ['Missing synced skill directory: .agents/skills/avig'];
  const canonicalFiles = walkFiles(canonical);
  const mirrorFiles = walkFiles(mirror);
  for (const file of canonicalFiles) {
    if (!mirrorFiles.includes(file)) {
      errors.push(`Sync drift: .agents/skills/avig/${file} missing`);
      continue;
    }
    const a = readFileSync(join(canonical, file), 'utf8');
    const b = readFileSync(join(mirror, file), 'utf8');
    if (a !== b) errors.push(`Sync drift: .agents/skills/avig/${file} differs from canonical`);
  }
  for (const file of mirrorFiles) {
    if (!canonicalFiles.includes(file)) errors.push(`Sync drift: extra file .agents/skills/avig/${file}`);
  }
  return errors;
}

export function checkAll(root = process.cwd()) {
  const errors = [];
  const { errors: jsonErrors, parsed } = checkJsonFiles(root);
  const { errors: frontErrors, versions: frontVersions } = checkFrontmatter(root);
  errors.push(...jsonErrors, ...frontErrors);
  errors.push(...checkVersionParity(collectVersions(root, parsed, frontVersions)));
  errors.push(...checkManifestPaths(root, parsed));
  errors.push(...checkSkillParity(root));
  return { errors, ok: errors.length === 0 };
}
