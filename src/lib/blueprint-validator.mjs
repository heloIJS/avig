export const REQUIRED_SECTIONS = [
  '1. Video Forensics Summary',
  '2. Chosen Game Infrastructure & Justification',
  '3. State Machine & Reset Contract',
  '4. Entity & Mechanics Matrix',
  '5. Control & Input Mapping',
  '6. Project File & Module Tree',
  '7. Run & Build Contract',
];

const BANNED = [
  { pattern: /\bTODO\b/i, label: 'TODO' },
  { pattern: /\bTBD\b/i, label: 'TBD' },
  { pattern: /\bFIXME\b/i, label: 'FIXME' },
  { pattern: /\bplaceholder\b/i, label: 'placeholder' },
  { pattern: /\.\.\./, label: 'triple dot' },
];

export function splitSections(text) {
  const lines = text.split(/\r?\n/);
  const headings = [];
  lines.forEach((line, index) => {
    const match = line.match(/^##\s+(.+?)\s*$/);
    if (match) headings.push({ title: match[1], index });
  });
  const sections = headings.map((heading, position) => {
    const start = heading.index + 1;
    const end = position + 1 < headings.length ? headings[position + 1].index : lines.length;
    return { title: heading.title, body: lines.slice(start, end).join('\n') };
  });
  return { headings, sections };
}

export function validateBlueprint(text) {
  const errors = [];
  const { headings, sections } = splitSections(text);
  const titles = headings.map((heading) => heading.title);

  if (titles.length !== REQUIRED_SECTIONS.length) {
    errors.push(`Expected ${REQUIRED_SECTIONS.length} level-2 sections, found ${titles.length}`);
  }
  REQUIRED_SECTIONS.forEach((expected, index) => {
    if (titles[index] !== expected) {
      errors.push(`Section ${index + 1} title must be '${expected}', found '${titles[index] ?? '<missing>'}'`);
    }
  });
  for (const title of new Set(titles)) {
    if (titles.filter((item) => item === title).length > 1) errors.push(`Duplicate section: '${title}'`);
  }

  const fences = (text.match(/^```/gm) || []).length;
  if (fences % 2 !== 0) errors.push('Unbalanced fenced code blocks');

  for (const section of sections) {
    const compact = section.body.replace(/\s/g, '');
    if (compact.length < 80) {
      errors.push(`Section '${section.title}' has too little content (${compact.length} chars)`);
    }
    for (const banned of BANNED) {
      if (banned.pattern.test(section.body)) {
        errors.push(`Section '${section.title}' contains banned token '${banned.label}'`);
      }
    }
  }

  const byTitle = Object.fromEntries(sections.map((section) => [section.title, section.body]));

  const forensics = byTitle[REQUIRED_SECTIONS[0]] || '';
  if (!/\d+:\d+/.test(forensics)) errors.push('Section 1 needs an aspect ratio token such as 16:9');
  if (!/#[0-9a-fA-F]{6}\b/.test(forensics)) errors.push('Section 1 needs a sampled hex color');

  const infrastructure = byTitle[REQUIRED_SECTIONS[1]] || '';
  if (!/Alternative/i.test(infrastructure)) errors.push('Section 2 needs two named alternatives');

  const state = byTitle[REQUIRED_SECTIONS[2]] || '';
  if (!/reset/i.test(state)) errors.push('Section 3 needs the reset contract');

  const run = byTitle[REQUIRED_SECTIONS[6]] || '';
  if (!/```(sh|bash|shell)\s*\n[\s\S]*?```/.test(run)) {
    errors.push('Section 7 needs a fenced sh command block');
  }

  return { ok: errors.length === 0, errors, sections };
}
