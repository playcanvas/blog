/**
 * Serve Markdown images and asset links straight from `static/`.
 *
 * Docusaurus copies everything in `static/` into the build verbatim, and by
 * default it also runs every Markdown image (`![](/img/a.png)`) and asset link
 * (`[slides](/img/a.pdf)`) that points into `static/` through webpack, which
 * emits a second, hashed copy under `/assets/`. A legacy click-to-enlarge image
 * (`[![](/img/a.png)](/img/a.png)`) even ships three times. For a media-heavy
 * blog that is hundreds of MB of duplicates.
 *
 * This plugin rewrites those URLs with Docusaurus's `pathname://` escape hatch
 * so they reference the copy `static/` already ships, and adds the intrinsic
 * width and height that Docusaurus would otherwise put on images, so pages
 * still reserve space for them while they load. It must run before the default
 * remark plugins (`beforeDefaultRemarkPlugins`).
 */
import fs from 'node:fs';
import path from 'node:path';
import {imageSizeFromFile} from 'image-size/fromFile';

/**
 * @param {unknown} url - The URL of a Markdown image or link.
 * @param {string} staticDir - Absolute path of the site's static directory.
 * @returns {string|null} The file the URL resolves to in `static/`, if any.
 */
function resolveStaticFile(url, staticDir) {
  if (typeof url !== 'string' || !url.startsWith('/') || url.startsWith('//')) {
    return null;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(url.split(/[?#]/)[0]);
  } catch {
    return null;
  }

  const filePath = path.join(staticDir, pathname);
  return fs.statSync(filePath, {throwIfNoEntry: false})?.isFile() ? filePath : null;
}

/**
 * @param {any} node - An mdast image node.
 * @param {string} filePath - The image file in `static/`.
 */
async function addIntrinsicSize(node, filePath) {
  try {
    const {width, height} = await imageSizeFromFile(filePath);
    if (width && height) {
      node.data = {
        ...node.data,
        hProperties: {...node.data?.hProperties, width, height},
      };
    }
  } catch {
    // Leave the image unsized, as Docusaurus does for files it can't read.
  }
}

/**
 * @param {{staticDir: string}} options - Plugin options.
 * @returns {(tree: any) => Promise<void>} The remark transformer.
 */
export default function staticAssetPaths({staticDir}) {
  return async (tree) => {
    const pending = [];

    const visit = (node) => {
      if (node.type === 'image' || node.type === 'link') {
        const filePath = resolveStaticFile(node.url, staticDir);
        if (filePath) {
          node.url = `pathname://${node.url}`;
          if (node.type === 'image') {
            pending.push(addIntrinsicSize(node, filePath));
          }
        }
      }
      node.children?.forEach(visit);
    };

    visit(tree);
    await Promise.all(pending);
  };
}
