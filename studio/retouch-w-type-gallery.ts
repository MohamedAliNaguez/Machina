import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { getCliClient } from 'sanity/cli';

const filenames = [
  'rear-three-quarter',
  'side-profile',
  'trailer-rear-angle',
  'tractor-left',
  'tractor-right',
  'top-walkway',
  'hatch-and-gauges',
  'pipework-and-valve',
].map((name) => `w-type-${name}.webp`);
const productId = 'product-w-type-silobas';
const client = getCliClient({ apiVersion: '2025-02-19' }).withConfig({ useCdn: false });
type Photo = { filename?: string; asset: { _type: 'reference'; _ref: string } } & Record<
  string,
  unknown
>;
type Product = { _id: string; _rev: string; images: Photo[] };

const documents = await client.fetch<Product[]>(
  '*[_id in [$id, $draft]]{_id, _rev, images[]{..., "filename": asset->originalFilename}}',
  { id: productId, draft: `drafts.${productId}` },
  { perspective: 'raw' },
);
if (
  !documents.some((doc) => doc._id === productId) ||
  documents.some((doc) =>
    filenames.some(
      (filename) => doc.images.filter((image) => image.filename === filename).length !== 1,
    ),
  )
) {
  throw new Error('Expected one matching gallery entry for each W-type retouch.');
}

await mkdir('../.local/sanity', { recursive: true });
await writeFile(
  `../.local/sanity/w-type-retouch-before-${Date.now()}.json`,
  JSON.stringify(documents, null, 2),
);
const assets = new Map<string, string>();
for (const filename of filenames) {
  const asset = await client.assets.upload(
    'image',
    await readFile(`../public/images/products/technicsan/${filename}`),
    { filename, extract: [] },
  );
  assets.set(filename, asset._id);
}

const transaction = client.transaction();
for (const doc of documents) {
  const images = doc.images.map(({ filename, ...image }) => {
    const assetId = filename && assets.get(filename);
    return assetId ? { ...image, asset: { _type: 'reference', _ref: assetId } } : image;
  });
  transaction.patch(doc._id, (patch) => patch.ifRevisionId(doc._rev).set({ images }));
}
await transaction.commit();
console.log('Replaced eight W-type gallery images and preserved gallery order and metadata.');
