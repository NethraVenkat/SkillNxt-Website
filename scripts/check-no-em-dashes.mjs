import { readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const extensions = new Set(['.js', '.jsx', '.mjs', '.json', '.html', '.css', '.svg', '.xml', '.md', '.txt', '.webmanifest']);
const pattern = new RegExp(String.fromCodePoint(0x2014) + '|&(?:mdash|#0*8212|#x0*2014);?|\\\\u(?:2014|\\{2014\\})|\\\\2014(?:\\s|(?=[^0-9a-f])|$)', 'gi');

async function files(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map(entry => {
    const name = join(directory, entry.name);
    return entry.isDirectory() ? files(name) : extensions.has(extname(name)) ? [name] : [];
  }))).flat();
}

const candidates = [join(root, 'index.html'), ...(await Promise.all(['src', 'public', 'server', 'scripts'].map(name => files(join(root, name))))).flat()];
const findings = [];
for (const name of candidates) {
  // The checker contains spellings it is intended to detect, not website copy.
  if (name === fileURLToPath(import.meta.url)) continue;
  const content = await readFile(name, 'utf8');
  for (const match of content.matchAll(pattern)) {
    findings.push(`${name.slice(root.length)}:${content.slice(0, match.index).split('\n').length}`);
  }
}
if (findings.length) {
  console.error(`Found ${findings.length} prohibited punctuation occurrence(s):\n${findings.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`PASS: zero em dashes in ${candidates.length - 1} application, public asset, server, and verification files.`);
}
