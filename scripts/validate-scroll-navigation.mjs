import { readFile, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const index = await readFile(join(root, 'index.html'), 'utf8');
for (const token of [
  'function scrollAthletixPageTop()',
  'const pageChanged=window.athletixCurrentPageId!==id;',
  'if(pageChanged)scrollAthletixPageTop();',
  "behavior:'auto'",
  'document.scrollingElement',
  'requestAnimationFrame(()=>requestAnimationFrame(reset))'
]) {
  if (!index.includes(token)) throw new Error('Navigation scroll-to-top incomplet : ' + token);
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
const temp = await mkdtemp(join(tmpdir(), 'athletix-scroll-check-'));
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
console.log('ATHLETIX 7.20 : navigation scroll-to-top et syntaxe JavaScript validées.');
console.log('Scripts intégrés : ' + inlineScripts.length);
