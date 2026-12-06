import { spawnSync } from 'node:child_process';

const isWindows = process.platform === 'win32';

export const DEFAULT_RUNTIMES = [
  { name: 'node', command: 'node', args: ['--version'] },
  { name: 'npm', command: isWindows ? 'npm.cmd' : 'npm', args: ['--version'] },
  {
    name: 'python',
    command: isWindows ? 'py' : 'python3',
    args: isWindows ? ['-3', '--version'] : ['--version'],
  },
  { name: 'ffmpeg', command: 'ffmpeg', args: ['-version'] },
  { name: 'godot', command: 'godot', args: ['--version'] },
  { name: 'rust', command: 'rustc', args: ['--version'] },
  { name: 'cargo', command: 'cargo', args: ['--version'] },
  { name: 'unity', command: 'Unity', args: ['--version'] },
  { name: 'roblox-studio', command: 'RobloxStudioBeta', args: ['--version'] },
];

function commandExists(command) {
  const result = isWindows
    ? spawnSync('where', [command], { encoding: 'utf8', timeout: 3000 })
    : spawnSync('sh', ['-c', `command -v ${command}`], { encoding: 'utf8', timeout: 3000 });
  return !result.error && result.status === 0;
}

export function probeRuntime(definition) {
  if (!commandExists(definition.command)) return { available: false, version: null };
  const useCmd = isWindows && definition.command.endsWith('.cmd');
  const command = useCmd ? 'cmd.exe' : definition.command;
  const args = useCmd ? ['/c', definition.command, ...definition.args] : definition.args;
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    timeout: 3000,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const output = `${result.stdout || ''}${result.stderr || ''}`.trim();
  const firstLine = output.split(/\r?\n/)[0] || '';
  return { available: true, version: result.status === 0 ? firstLine.slice(0, 120) : null };
}

export function detectRuntimes(definitions = DEFAULT_RUNTIMES) {
  return definitions.map((definition) => {
    const probe = probeRuntime(definition);
    return {
      name: definition.name,
      command: definition.command,
      available: probe.available,
      version: probe.version,
    };
  });
}

export function formatDoctorReport(items) {
  const lines = ['AVIG environment report', ''];
  for (const item of items) {
    const state = item.available ? 'OK     ' : 'MISSING';
    lines.push(`${state} ${item.name.padEnd(14)} ${item.version || item.command}`);
  }
  const found = items.filter((item) => item.available).map((item) => item.name);
  lines.push('', `Detected: ${found.join(', ') || 'none'}`);
  lines.push('Browser fallback needs only Node. Frame extraction needs Python and FFmpeg.');
  return lines.join('\n');
}
