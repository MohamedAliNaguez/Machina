import { existsSync } from 'node:fs';
import { readdir, readFile, rm } from 'node:fs/promises';

const reference = /\/images\/products\/[^"'\s()&\\?#,<>]+/g;

/** The original a resized copy belongs to, so `cover-640.webp` is grouped with `cover.webp`. */
function original(path, exists) {
  const candidate = path.replace(/-\d{3,4}(\.\w+)$/, '$1');
  return candidate !== path && exists(candidate) ? candidate : path;
}

/** Product images in a finished build that no page or stylesheet uses. */
export async function unusedProductImages(dist = 'dist') {
  if (!existsSync(`${dist}/images/products`)) return [];
  const list = async (folder) =>
    (await readdir(folder, { recursive: true, withFileTypes: true }))
      .filter((entry) => entry.isFile())
      .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll('\\', '/'));
  const images = (await list(`${dist}/images/products`)).map((file) => file.slice(dist.length));
  const known = new Set(images);
  const exists = (path) => known.has(path);
  const used = new Set();
  // Scripts are left out: the lightbox bundles the widths of every image, shown or not.
  for (const file of (await list(dist)).filter((name) => /\.(?:html|css)$/.test(name)))
    for (const [path] of (await readFile(file, 'utf8')).matchAll(reference))
      used.add(original(path, exists));
  return images.filter((path) => !used.has(original(path, exists))).sort();
}

export async function removeUnusedProductImages(dist = 'dist') {
  const unused = await unusedProductImages(dist);
  await Promise.all(unused.map((path) => rm(`${dist}${path}`)));
  return unused;
}
