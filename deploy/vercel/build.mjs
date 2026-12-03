import { cpSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const directory = dirname(fileURLToPath(import.meta.url));
const source = resolve(directory, '../..');
const output = join(directory, 'public');
const { ASSET_FILES, CHARACTERS } = await import(pathToFileURL(join(source, 'src/roster.js')));
const { STAGES } = await import(pathToFileURL(join(source, 'src/stages.js')));
const files = new Set(['index.html']);
function add(file) {
  const normalized = relative(source, resolve(source, file));
  if (normalized.startsWith('..') || !normalized) throw new Error(`Invalid runtime path: ${file}`);
  if (files.has(normalized)) return;
  const path = join(source, normalized);
  if (!statSync(path).isFile()) throw new Error(`Missing runtime file: ${normalized}`);
  files.add(normalized);
  if (normalized.endsWith('.js')) {
    const code = readFileSync(path, 'utf8');
    for (const match of code.matchAll(/\bfrom\s*['"]([^'"]+)['"]/g)) {
      if (match[1].startsWith('.')) add(join(dirname(normalized), match[1].split(/[?#]/)[0]));
    }
  }
}
const html = readFileSync(join(source, 'index.html'), 'utf8');
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (!/^(?:data:|https?:|#|\.\/$)/.test(match[1])) add(match[1].split(/[?#]/)[0]);
}
// Ship the bundled font license with the font binaries.
add('assets/fonts/LICENSE.txt');
for (const file of Object.values(ASSET_FILES)) add(`assets/${file}.png`);
for (const character of Object.values(CHARACTERS)) add(character.boxart);
for (const stage of Object.values(STAGES)) add(`assets/${stage.file}.png`);
// Validate the entire manifest before replacing this generated build directory.
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
let bytes = 0;
for (const file of [...files].sort()) {
  mkdirSync(dirname(join(output, file)), { recursive: true });
  cpSync(join(source, file), join(output, file));
  bytes += statSync(join(source, file)).size;
}
console.log(`Static game built: ${files.size} files, ${(bytes / 1024 / 1024).toFixed(1)} MiB → deploy/vercel/public`);
