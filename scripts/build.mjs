import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');

await fs.rm(out, { recursive: true, force: true });
await fs.mkdir(out, { recursive: true });
await fs.copyFile(path.join(root, 'index.html'), path.join(out, 'index.html'));
for (const file of ['tree3d.js', 'groundfx.js', 'features.js', 'features.css']) {
  try { await fs.copyFile(path.join(root, file), path.join(out, file)); } catch {}
}
try {
  await fs.cp(path.join(root, 'vendor'), path.join(out, 'vendor'), { recursive: true });
} catch {}
await fs.writeFile(path.join(out, 'robots.txt'), 'User-agent: *\nAllow: /\n');
console.log('Built ./dist');
