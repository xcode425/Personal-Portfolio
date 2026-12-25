import { cp, mkdir, readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceRoot = path.resolve(projectRoot, '..', '02-项目素材');
const assetRoot = path.join(projectRoot, 'public', 'assets');
const portfolio = JSON.parse(await readFile(path.join(projectRoot, 'data', 'portfolio.json'), 'utf8'));
const slots = portfolio.pages.flatMap((page) => page.imageSlots.map((slot) => ({ ...slot, pageId: page.id })));
const referenced = new Set(slots.map((slot) => slot.assetPath).filter(Boolean));
const missing = [];
const copied = [];

await mkdir(assetRoot, { recursive: true });

for (const slot of slots) {
  if (!slot.assetPath) {
    missing.push(`${slot.slotId}: assetPath is null`);
    continue;
  }
  const relativePath = path.normalize(slot.assetPath);
  if (path.isAbsolute(relativePath) || relativePath.startsWith('..') || relativePath.split(path.sep).includes('..')) {
    missing.push(`${slot.slotId}: unsafe assetPath ${slot.assetPath}`);
    continue;
  }
  const sourcePath = path.join(sourceRoot, relativePath);
  const destinationPath = path.join(assetRoot, relativePath);
  try {
    if (!(await stat(sourcePath)).isFile()) throw new Error('not a file');
    await mkdir(path.dirname(destinationPath), { recursive: true });
    await cp(sourcePath, destinationPath, { force: true });
    copied.push(`${slot.slotId} <- ${slot.assetPath}`);
  } catch {
    missing.push(`${slot.slotId}: missing ${path.relative(sourceRoot, sourcePath)}`);
  }
}

async function walk(directory) {
  let entries;
  try { entries = await readdir(directory, { withFileTypes: true }); } catch { return []; }
  const files = [];
  for (const entry of entries) {
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(absolutePath));
    else if (entry.isFile()) files.push(path.relative(sourceRoot, absolutePath));
  }
  return files;
}

const allSourceFiles = await walk(sourceRoot);
const unmapped = allSourceFiles.filter((file) => !referenced.has(file));
const report = [
  'Portfolio asset sync report',
  `Source folder: ${sourceRoot}`,
  `Mapped slots: ${slots.length}`,
  `Copied files: ${copied.length}`,
  '',
  'Copied',
  ...(copied.length ? copied : ['(none)']),
  '',
  'Missing or unmapped slots',
  ...(missing.length ? missing : ['(none)']),
  '',
  'Unmapped source files',
  ...(unmapped.length ? unmapped : ['(none)']),
].join('\n');

console.log(report);
await mkdir(path.join(projectRoot, '02-产出'), { recursive: true });
await (await import('node:fs/promises')).writeFile(path.join(projectRoot, '02-产出', 'asset-sync-report.txt'), report, 'utf8');
