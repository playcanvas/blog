// Checks the front matter that controls how posts look in search results and
// when shared on social media:
//
// - Posts dated on or after REQUIRED_FROM need a `description` (at most
//   MAX_DESCRIPTION characters, the length search engines show) and an `image`.
//   Without them, Docusaurus falls back to the post's first paragraph and the
//   site-wide social card.
// - Any post that sets `image` must point at a file that exists in static/.
import {readdir, readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';

const REQUIRED_FROM = '2026-12-01';
const MAX_DESCRIPTION = 160;

const unquote = (value) => value.trim().replace(/^(['"])(.*)\1$/, '$2');

const errors = [];
const files = (await readdir('blog')).filter((f) => /^\d{4}-\d{2}-\d{2}-.*\.mdx?$/.test(f));

for (const file of files) {
  const source = await readFile(`blog/${file}`, 'utf8');
  const frontMatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const field = (name) => {
    const match = frontMatter.match(new RegExp(`^${name}:(.*)$`, 'm'));
    return match ? unquote(match[1]) : '';
  };
  const description = field('description');
  const image = field('image');

  if (image && !/^https?:\/\//.test(image) && !existsSync(`static${image}`)) {
    errors.push(`${file}: image ${image} does not exist in static/`);
  }

  if (file.slice(0, 10) < REQUIRED_FROM) {
    continue;
  }
  if (!description) {
    errors.push(`${file}: add a description (at most ${MAX_DESCRIPTION} characters)`);
  } else if (description.length > MAX_DESCRIPTION) {
    errors.push(`${file}: description is ${description.length} characters, keep it to ${MAX_DESCRIPTION}`);
  }
  if (!image) {
    errors.push(`${file}: add an image for social cards (1200x630 JPEG, e.g. /img/social/<slug>.jpg)`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Front matter OK in ${files.length} posts`);
