/**
 * Fail if the production build is too big for GitHub Pages, whose published
 * sites may be no larger than 1 GB. Run it after `npm run build`.
 *
 * Usage: node scripts/check-build-size.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const MiB = 1024 * 1024;

/** GitHub Pages' published site limit. */
const LIMIT_BYTES = 1024 * MiB;

const buildDir = fileURLToPath(new URL('../build', import.meta.url));

if (!fs.existsSync(buildDir)) {
  console.error('No build/ directory: run npm run build first.');
  process.exit(1);
}

let total = 0;
for (const entry of fs.readdirSync(buildDir, {recursive: true, withFileTypes: true})) {
  if (entry.isFile()) {
    // Node 18 calls parentPath `path`.
    total += fs.statSync(path.join(entry.parentPath ?? entry.path, entry.name)).size;
  }
}

const used = `${(total / MiB).toFixed(0)} MiB of the ${LIMIT_BYTES / MiB} MiB GitHub Pages limit`;
if (total > LIMIT_BYTES) {
  const annotation = process.env.GITHUB_ACTIONS === 'true' ? '::error::' : '';
  console.error(`${annotation}The build is ${used}. Shrink or remove media (see "Media" in AGENTS.md).`);
  process.exit(1);
}

console.log(`Build size OK: ${used} (${((LIMIT_BYTES - total) / MiB).toFixed(0)} MiB left).`);
