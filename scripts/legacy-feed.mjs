// The Jekyll blog published its Atom feed at /feed.xml. Docusaurus writes it to
// /atom.xml, so keep a copy at the old address for readers still subscribed to
// it. GitHub Pages can't redirect, and plugin postBuild hooks run in parallel
// with the blog plugin's feed writer, so this runs as a step after the build.
import {copyFile} from 'node:fs/promises';

const outDir = process.argv[2] ?? 'build';
await copyFile(`${outDir}/atom.xml`, `${outDir}/feed.xml`);
console.log(`Copied ${outDir}/atom.xml to ${outDir}/feed.xml`);
