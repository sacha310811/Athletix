import { mkdir, copyFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const root = process.cwd();
const out = join(root, 'www');
const files = [
  'index.html',
  'calendar.js',
  'run.js',
  'exercise-library.json',
  'manifest.webmanifest',
  'athletix-37.svg',
  'athletix-app-38.svg'
];

await mkdir(out, { recursive: true });
for (const file of files) {
  const destination = join(out, file);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(join(root, file), destination);
}
console.log(`ATHLETIX web files copied to ${out}`);
