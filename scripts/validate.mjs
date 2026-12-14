import { readFile, access, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

// ATHLETIX 5.2 : vérification du bundle web et des scripts de l'application.\nconst root = dirname(dirname(fileURLToPath(import.meta.url)));
const required = [
  'index.html', 'run.js', 'sw.js', 'calendar.js',
  'manifest.webmanifest', 'exercise-library.json',
  'athletix-37.svg', 'athletix-app-38.svg',
  'scripts/prepare-web.mjs', 'capacitor.config.ts'
];
for (const file of required) {
  try { await access(join(root, file)); }
  catch { throw new Error('Fichier requis manquant : ' + file); }
}

const index = await readFile(join(root, 'index.html'), 'utf8');
for (const token of [
  'id="mainMenu"', 'id="menuStrength"', 'id="menuRunning"',
  'id="running"', 'id="runPlan"', 'TON ORGANISATION · 5.2', 'id="runReminderButton"', 'id="runHistory"',
  'function go(id)', 'function exportData()', 'function importData(ev)',
  'run.js?v=5.2'
]) {
  if (!index.includes(token)) throw new Error('Élément ATHLETIX absent : ' + token);
}

const inlineScripts = [];
let remaining = index;
while (true) {
  const start = remaining.indexOf('<script');
  if (start < 0) break;
  remaining = remaining.slice(start + 7);
  const openEnd = remaining.indexOf('>');
  const closeStart = remaining.indexOf('</script>');
  if (openEnd < 0 || closeStart < 0) throw new Error('Balise script HTML incomplète.');
  const attributes = remaining.slice(0, openEnd);
  if (!attributes.includes('src=')) inlineScripts.push(remaining.slice(openEnd + 1, closeStart));
  remaining = remaining.slice(closeStart + 9);
}
if (!inlineScripts.length) throw new Error('Aucun script intégré trouvé dans index.html');

const temp = await mkdtemp(join(tmpdir(), 'athletix-check-'));
try {
  for (let i = 0; i < inlineScripts.length; i++) {
    const file = join(temp, 'inline-' + i + '.js');
    await writeFile(file, inlineScripts[i]);
    const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (result.status !== 0) throw new Error('Syntaxe JavaScript invalide dans index.html :\\n' + result.stderr);
  }
} finally {
  await rm(temp, { recursive: true, force: true });
}

for (const file of ['run.js', 'sw.js', 'calendar.js', 'scripts/prepare-web.mjs']) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error('Syntaxe invalide dans ' + file + ':\\n' + result.stderr);
}

JSON.parse(await readFile(join(root, 'manifest.webmanifest'), 'utf8'));
console.log('ATHLETIX 5.2 : contrôles statiques réussis.');
console.log('Scripts intégrés : ' + inlineScripts.length);
