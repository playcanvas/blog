/**
 * Check the blog's media against the rules in AGENTS.md ("Media").
 *
 * Every file in `static/img/`:
 * - is used by a post, a component or the site config (no orphans)
 * - is not a byte-for-byte copy of another file
 * - if it is an MP4, is H.264 (Baseline, Main or High) with its index (`moov`)
 *   ahead of the media data, so it can start playing before it has downloaded
 *
 * Every `/img/` reference points at a file that exists, matching case, and no
 * media is kept under `blog/`.
 *
 * Media used only by posts dated `RULES_SINCE` or later, which older posts
 * don't share, must also follow the naming, format, size and audio rules
 * below, with social cards as 1200x630 JPEGs at `static/img/social/<slug>.jpg`,
 * and those posts must give images alt text, label their videos and mute and
 * inline any that autoplay. Older posts and their media are grandfathered.
 *
 * Usage: node scripts/check-media.mjs
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {imageSize} from 'image-size';

/**
 * Posts dated on or after this follow the rules for new media. It matches
 * REQUIRED_FROM in check-front-matter.mjs, so new posts have one start date.
 */
const RULES_SINCE = '2026-12-01';

const KiB = 1024;
const MiB = 1024 * KiB;

/** Largest image (JPEG, PNG, WebP or SVG) a new post may add. */
const MAX_IMAGE_BYTES = 500 * KiB;
/** Largest MP4 a new post may add. Longer or narrated videos go on YouTube. */
const MAX_VIDEO_BYTES = 5 * MiB;
/** Most new media a single post may add, in total. */
const MAX_POST_BYTES = 15 * MiB;
/** Longest edge, in pixels, of a new raster image or video. */
const MAX_EDGE = 1920;

/** Social cards live in static/img/social/<slug>.jpg; nothing else nests. */
const SOCIAL_DIR = 'social/';
const SOCIAL_CARD = {width: 1200, height: 630};

/** File types new posts may add. */
const IMAGE_TYPES = new Set(['.jpg', '.png', '.webp', '.svg']);
const VIDEO_TYPES = new Set(['.mp4']);

/** Lowercase words, digits and single hyphens, with at least two words. */
const NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)+$/;
/** Default names from screenshot and screen recording tools. */
const TOOL_PREFIX = /^(?:screenshot|screen-shot|screen-recording|screencast|kapture|cleanshot|untitled)(?:-|$)/;
/** Words that say nothing about what a file shows. */
const GENERIC_WORDS = new Set([
  'asset', 'capture', 'clip', 'copy', 'demo', 'example', 'file', 'final',
  'gif', 'image', 'img', 'movie', 'new', 'photo', 'pic', 'picture',
  'recording', 'screenshot', 'temp', 'test', 'tmp', 'video',
]);

/** H.264 profiles every browser decodes: Baseline, Main and High (8-bit). */
const H264_PROFILES = new Map([[66, 'Baseline'], [77, 'Main'], [100, 'High']]);

const MEDIA_EXTENSIONS = /\.(?:avif|gif|jpe?g|m4v|mov|mp4|pdf|png|svg|webm|webp)$/i;

const root = fileURLToPath(new URL('..', import.meta.url));
const imgDir = path.join(root, 'static', 'img');
const blogDir = path.join(root, 'blog');

/**
 * `/img/<file>` (or `img/<file>` in the site config) where a URL starts: after
 * a quote, bracket, `=`, `:` or whitespace, so other sites' `/img/` paths don't
 * match.
 */
const REFERENCE = /(?<=^|[\s"'`(=:,{[])\/?img\/([^\s"'`()<>{}[\]?#\\]+)/gm;

const errors = [];

/**
 * @param {string} file - Absolute path of the file the problem is in.
 * @param {string} message - What is wrong and how to fix it.
 * @param {number} [line] - 1-based line number, for text files.
 */
function report(file, message, line) {
  errors.push({file: path.relative(root, file).split(path.sep).join('/'), line, message});
}

/**
 * @param {string} dir - Directory to walk.
 * @returns {string[]} Absolute paths of every file below it.
 */
function walk(dir) {
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

/**
 * @param {string} text - File contents.
 * @param {number} index - Offset into the text.
 * @returns {number} The 1-based line the offset is on.
 */
function lineAt(text, index) {
  let line = 1;
  for (let i = text.indexOf('\n'); i !== -1 && i < index; i = text.indexOf('\n', i + 1)) {
    line++;
  }
  return line;
}

/**
 * @param {number} bytes - A size in bytes.
 * @returns {string} The size in KiB or MiB.
 */
function formatBytes(bytes) {
  return bytes >= MiB ? `${(bytes / MiB).toFixed(1)} MiB` : `${Math.ceil(bytes / KiB)} KiB`;
}

// ---------------------------------------------------------------------------
// MP4, PNG and WebP parsing: just enough to read codecs, tracks and animation.

/**
 * @param {Buffer} buf - Buffer holding ISO BMFF boxes.
 * @param {number} start - Offset of the first box.
 * @param {number} end - Offset just past the last box.
 * @yields {{type: string, start: number, end: number}} Each box's type and payload range.
 */
function* boxes(buf, start, end) {
  let pos = start;
  while (pos + 8 <= end) {
    let size = buf.readUInt32BE(pos);
    const type = buf.toString('latin1', pos + 4, pos + 8);
    let header = 8;
    if (size === 1) {
      size = Number(buf.readBigUInt64BE(pos + 8));
      header = 16;
    } else if (size === 0) {
      size = end - pos;
    }
    if (size < header || pos + size > end) {
      return;
    }
    yield {type, start: pos + header, end: pos + size};
    pos += size;
  }
}

/**
 * @param {Buffer} buf - Buffer holding ISO BMFF boxes.
 * @param {{start: number, end: number}} parent - The box to search.
 * @param {...string} types - Path of child box types to follow.
 * @returns {{type: string, start: number, end: number}|undefined} The box at the end of the path.
 */
function findBox(buf, parent, ...types) {
  let box = parent;
  for (const type of types) {
    box = [...boxes(buf, box.start, box.end)].find((child) => child.type === type);
    if (!box) {
      return undefined;
    }
  }
  return box;
}

/**
 * @param {string} file - Path of an MP4 file.
 * @returns {{error?: string, fastStart?: boolean, video?: {codec: string, profile?: number, width: number, height: number}, audio?: boolean}} What the checks need to know.
 */
function probeMp4(file) {
  const fd = fs.openSync(file, 'r');
  try {
    const fileSize = fs.fstatSync(fd).size;
    const head = Buffer.alloc(16);
    const top = [];
    for (let pos = 0; pos + 8 <= fileSize;) {
      fs.readSync(fd, head, 0, 16, pos);
      let size = head.readUInt32BE(0);
      let header = 8;
      if (size === 1) {
        size = Number(head.readBigUInt64BE(8));
        header = 16;
      } else if (size === 0) {
        size = fileSize - pos;
      }
      if (size < header) {
        break;
      }
      top.push({type: head.toString('latin1', 4, 8), start: pos + header, end: Math.min(pos + size, fileSize)});
      pos += size;
    }

    const moovIndex = top.findIndex((box) => box.type === 'moov');
    const mdatIndex = top.findIndex((box) => box.type === 'mdat');
    if (top[0]?.type !== 'ftyp' || moovIndex === -1) {
      return {error: 'is not a valid MP4 file'};
    }

    const moovBox = top[moovIndex];
    const moov = Buffer.alloc(moovBox.end - moovBox.start);
    fs.readSync(fd, moov, 0, moov.length, moovBox.start);

    const result = {fastStart: mdatIndex === -1 || moovIndex < mdatIndex, audio: false};
    for (const trak of boxes(moov, 0, moov.length)) {
      if (trak.type !== 'trak') {
        continue;
      }
      const hdlr = findBox(moov, trak, 'mdia', 'hdlr');
      const handler = hdlr && moov.toString('latin1', hdlr.start + 8, hdlr.start + 12);
      if (handler === 'soun') {
        result.audio = true;
      } else if (handler === 'vide' && !result.video) {
        const stsd = findBox(moov, trak, 'mdia', 'minf', 'stbl', 'stsd');
        // The first sample entry follows stsd's version, flags and entry count.
        const entry = stsd && boxes(moov, stsd.start + 8, stsd.end).next().value;
        if (entry) {
          // A visual sample entry holds 78 bytes of fields, then child boxes.
          const avcC = findBox(moov, {start: entry.start + 78, end: entry.end}, 'avcC');
          result.video = {
            codec: entry.type,
            profile: avcC ? moov[avcC.start + 1] : undefined,
            width: moov.readUInt16BE(entry.start + 24),
            height: moov.readUInt16BE(entry.start + 26),
          };
        }
      }
    }
    return result;
  } finally {
    fs.closeSync(fd);
  }
}

/**
 * @param {Buffer} buf - Contents of a PNG file.
 * @returns {boolean} Whether it is an animated PNG.
 */
function isAnimatedPng(buf) {
  for (let pos = 8; pos + 8 <= buf.length;) {
    const type = buf.toString('latin1', pos + 4, pos + 8);
    if (type === 'acTL') {
      return true;
    }
    if (type === 'IDAT') {
      return false;
    }
    pos += 12 + buf.readUInt32BE(pos);
  }
  return false;
}

/**
 * @param {Buffer} buf - Contents of a WebP file.
 * @returns {boolean} Whether it is an animated WebP.
 */
function isAnimatedWebp(buf) {
  for (let pos = 12; pos + 8 <= buf.length;) {
    const type = buf.toString('latin1', pos, pos + 4);
    if (type === 'ANIM' || type === 'ANMF' || (type === 'VP8X' && (buf[pos + 8] & 0x02))) {
      return true;
    }
    pos += 8 + buf.readUInt32LE(pos + 4) + (buf.readUInt32LE(pos + 4) & 1);
  }
  return false;
}

// ---------------------------------------------------------------------------
// Collect the media and everything that references it.

const mediaFiles = walk(imgDir).map((file) => path.relative(imgDir, file).split(path.sep).join('/'));
const mediaSet = new Set(mediaFiles);

/** @type {Map<string, {posts: Set<string>, legacy: boolean}>} */
const usage = new Map(mediaFiles.map((name) => [name, {posts: new Set(), legacy: false}]));

/** @type {{file: string, date: string|null, text: string}[]} */
const sources = [];
/** Each post's slug: its front matter `slug`, or its file name without the date. */
const slugOf = new Map();
for (const file of walk(blogDir)) {
  const rel = path.relative(blogDir, file);
  if (MEDIA_EXTENSIONS.test(file)) {
    report(file, 'media belongs in static/img/, referenced as /img/<file>');
  } else if (/\.(?:mdx?|ya?ml)$/.test(file)) {
    // Posts are blog/YYYY-MM-DD-slug.md or blog/YYYY-MM-DD-slug/index.md.
    const [, date = null, nameSlug] = rel.match(/^(\d{4}-\d{2}-\d{2})-([^\\/]+?)(?:\.mdx?)?(?:[\\/]|$)/) ?? [];
    const text = fs.readFileSync(file, 'utf8');
    const frontMatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
    const slug = frontMatter.match(/^slug:\s*['"]?([^'"\s]+)/m)?.[1] ?? nameSlug;
    if (date) {
      slugOf.set(file, slug);
    }
    sources.push({file, date, text});
  }
}
for (const file of [path.join(root, 'docusaurus.config.js'), ...walk(path.join(root, 'src'))]) {
  // src/remark holds build tooling whose comments show example paths.
  if (/\.(?:[cm]?js|jsx|tsx?|s?css)$/.test(file) && !file.includes(`${path.sep}remark${path.sep}`)) {
    sources.push({file, date: null, text: fs.readFileSync(file, 'utf8')});
  }
}

for (const {file, date, text} of sources) {
  for (const match of text.matchAll(REFERENCE)) {
    let name;
    try {
      name = decodeURIComponent(match[1].replace(/[.,;:!]+$/, ''));
    } catch {
      name = match[1];
    }
    const use = usage.get(name);
    if (!use) {
      const caseMatch = mediaFiles.find((media) => media.toLowerCase() === name.toLowerCase());
      report(file, caseMatch ?
        `/img/${name} has the wrong case: the file is /img/${caseMatch} (GitHub Pages is case-sensitive)` :
        `/img/${name} does not exist in static/img/`, lineAt(text, match.index));
    } else if (date && date >= RULES_SINCE) {
      use.posts.add(file);
    } else {
      use.legacy = true;
    }
  }
}

// ---------------------------------------------------------------------------
// Rules for all media.

const bySize = new Map();
for (const name of mediaFiles) {
  const file = path.join(imgDir, name);
  const {size} = fs.statSync(file);
  bySize.set(size, [...(bySize.get(size) ?? []), name]);

  const use = usage.get(name);
  if (!use.legacy && use.posts.size === 0) {
    report(file, 'is not used by any post: delete it, or reference it as /img/' + name);
  }

  if (/\.mp4$/i.test(name)) {
    const mp4 = probeMp4(file);
    if (mp4.error) {
      report(file, mp4.error);
    } else if (!mp4.video) {
      report(file, 'has no video track');
    } else {
      const {codec, profile} = mp4.video;
      if (codec !== 'avc1' && codec !== 'avc3') {
        report(file, `is ${codec}, not H.264: re-encode it with libx264 (see AGENTS.md)`);
      } else if (!H264_PROFILES.has(profile)) {
        report(file, `uses H.264 profile ${profile}, which not every browser plays: re-encode it with -pix_fmt yuv420p -profile:v high`);
      }
      if (!mp4.fastStart) {
        report(file, 'has its index after the video data, so it can\'t play until fully downloaded: ' +
          'ffmpeg -i in.mp4 -map 0 -c copy -movflags +faststart out.mp4');
      }
    }
  }
}

for (const names of bySize.values()) {
  if (names.length < 2) {
    continue;
  }
  const byHash = new Map();
  for (const name of names) {
    const hash = crypto.createHash('sha256').update(fs.readFileSync(path.join(imgDir, name))).digest('hex');
    byHash.set(hash, [...(byHash.get(hash) ?? []), name]);
  }
  // Keep the copy older posts already use, so the new one is the one to go.
  const rank = (name) => (usage.get(name).legacy ? 0 : usage.get(name).posts.size ? 1 : 2);
  for (const group of byHash.values()) {
    const [first, ...copies] = group.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
    for (const copy of copies) {
      report(path.join(imgDir, copy), `is identical to /img/${first}: reference that file instead and delete this one`);
    }
  }
}

// ---------------------------------------------------------------------------
// Rules for media that only new posts use.

const postBytes = new Map();
for (const [name, use] of usage) {
  if (use.legacy || use.posts.size === 0) {
    continue;
  }
  const file = path.join(imgDir, name);
  const ext = path.extname(name);
  const stem = path.basename(name, ext);
  const {size} = fs.statSync(file);
  for (const post of use.posts) {
    postBytes.set(post, (postBytes.get(post) ?? 0) + size);
  }

  const socialCard = name.startsWith(SOCIAL_DIR) && !name.slice(SOCIAL_DIR.length).includes('/');
  if (name.includes('/') && !socialCard) {
    report(file, `keep media directly in static/img/ (only social cards go in static/img/${SOCIAL_DIR})`);
  }
  if (socialCard) {
    let dimensions;
    try {
      dimensions = imageSize(fs.readFileSync(file));
    } catch {
      // Reported below with the other unreadable images.
    }
    if (ext !== '.jpg' || dimensions?.width !== SOCIAL_CARD.width || dimensions?.height !== SOCIAL_CARD.height) {
      report(file, `social cards must be ${SOCIAL_CARD.width}x${SOCIAL_CARD.height} JPEGs`);
    }
    const slugs = [...use.posts].map((post) => slugOf.get(post));
    if (!slugs.includes(stem)) {
      report(file, `name the social card after its post's slug: /img/${SOCIAL_DIR}${slugs[0]}.jpg`);
    }
  }
  if (!IMAGE_TYPES.has(ext) && !VIDEO_TYPES.has(ext)) {
    const hint = ext.toLowerCase() === '.gif' ? ': convert animations to MP4' :
      ext.toLowerCase() === '.jpeg' ? ': name it .jpg' : '';
    report(file, `new media must be .jpg, .png, .webp, .svg or .mp4, not ${ext || 'extensionless'}${hint}`);
  }
  if (!NAME_PATTERN.test(stem)) {
    report(file, 'name it <topic>-<subject> in lowercase words, digits and hyphens, e.g. supersplat-histogram' + ext.toLowerCase());
  } else if (TOOL_PREFIX.test(stem) || stem.split('-').every((word) => GENERIC_WORDS.has(word) || /^\d+$/.test(word))) {
    report(file, 'give it a name that says what it shows, e.g. supersplat-histogram' + ext.toLowerCase());
  }

  if (IMAGE_TYPES.has(ext)) {
    if (size > MAX_IMAGE_BYTES) {
      report(file, `is ${formatBytes(size)}, over the ${formatBytes(MAX_IMAGE_BYTES)} image limit: resize or recompress it (see AGENTS.md)`);
    }
    if (ext !== '.svg') {
      const buf = fs.readFileSync(file);
      let dimensions;
      try {
        dimensions = imageSize(buf);
      } catch {
        report(file, 'could not be read as an image');
      }
      if (dimensions && Math.max(dimensions.width, dimensions.height) > MAX_EDGE) {
        report(file, `is ${dimensions.width}x${dimensions.height}: scale it to at most ${MAX_EDGE} px on its longest edge`);
      }
      if ((ext === '.png' && isAnimatedPng(buf)) || (ext === '.webp' && isAnimatedWebp(buf))) {
        report(file, 'is animated: use an MP4 for animation');
      }
    }
  } else if (VIDEO_TYPES.has(ext)) {
    if (size > MAX_VIDEO_BYTES) {
      report(file, `is ${formatBytes(size)}, over the ${formatBytes(MAX_VIDEO_BYTES)} video limit: trim or re-encode it, or put it on YouTube`);
    }
    const mp4 = probeMp4(file);
    if (mp4.video && Math.max(mp4.video.width, mp4.video.height) > MAX_EDGE) {
      report(file, `is ${mp4.video.width}x${mp4.video.height}: scale it to at most ${MAX_EDGE} px on its longest edge`);
    }
    if (mp4.audio) {
      report(file, 'has an audio track: strip it with -an, or put a video with sound on YouTube');
    }
  }
}

for (const [post, bytes] of postBytes) {
  if (bytes > MAX_POST_BYTES) {
    report(post, `adds ${formatBytes(bytes)} of media, over the ${formatBytes(MAX_POST_BYTES)} a post may add: ` +
      'trim clips, reuse existing files or move videos to YouTube');
  }
}

// ---------------------------------------------------------------------------
// Markup rules for new posts.

for (const {file, date, text} of sources) {
  if (!date || date < RULES_SINCE) {
    continue;
  }
  for (const match of text.matchAll(/!\[([^\]]*)\]\(\s*<?([^)\s>]+)/g)) {
    const line = lineAt(text, match.index);
    if (!match[1].trim()) {
      report(file, 'give this image alt text: ![What it shows](/img/...)', line);
    }
    if (/^(?:https?:)?\/\//.test(match[2])) {
      report(file, `copy ${match[2]} into static/img/ instead of linking another site's image`, line);
    }
  }
  for (const match of text.matchAll(/<(img|video|source|iframe)\b[^>]*>/gs)) {
    const [tag, name] = match;
    const line = lineAt(text, match.index);
    const has = (attribute) => new RegExp(`\\s${attribute}(?=[\\s=/>])`, 'i').test(tag);
    const src = tag.match(/\s(?:src|poster)\s*=\s*\{?\s*["'`]([^"'`]+)/)?.[1];
    if (name !== 'iframe' && src && /^(?:https?:)?\/\//.test(src)) {
      report(file, `copy ${src} into static/img/ instead of linking another site's media`, line);
    }
    if (name === 'img' && !/\salt\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*'|\{)/.test(tag)) {
      report(file, 'give this <img> alt text', line);
    }
    if (name === 'video') {
      if (!has('aria-label') && !has('title')) {
        report(file, 'give this <video> an aria-label saying what it shows', line);
      }
      if (has('autoPlay') && !(has('muted') && has('playsInline'))) {
        report(file, 'autoplaying videos need muted and playsInline, or browsers won\'t autoplay them', line);
      }
    }
    if (name === 'iframe' && !(has('title') && /\sloading\s*=\s*["']lazy["']/.test(tag))) {
      report(file, 'give this <iframe> a title and loading="lazy"', line);
    }
  }
}

// ---------------------------------------------------------------------------

if (errors.length) {
  errors.sort((a, b) => a.file.localeCompare(b.file) || (a.line ?? 0) - (b.line ?? 0));
  for (const {file, line, message} of errors) {
    const location = line ? `${file}:${line}` : file;
    // On GitHub Actions, annotate the file in the pull request too.
    const annotation = process.env.GITHUB_ACTIONS === 'true' ?
      `::error file=${file}${line ? `,line=${line}` : ''}::` : '';
    console.error(`${annotation}${location}: ${message}`);
  }
  console.error(`\n${errors.length} media problem${errors.length === 1 ? '' : 's'}. See "Media" in AGENTS.md.`);
  process.exit(1);
}

console.log(`Media OK: ${mediaFiles.length} files in static/img/.`);
