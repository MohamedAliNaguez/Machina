import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { getCliClient } from 'sanity/cli';

const filename = 'w-type-pipework-and-valve.webp';
const productId = 'product-w-type-silobas';
const client = getCliClient({ apiVersion: '2025-02-19' }).withConfig({ useCdn: false });

type Product = {
  _id: string;
  _rev: string;
  images: ({ _key: string; asset: { _type: 'reference'; _ref: string } } & Record<
    string,
    unknown
  >)[];
  matchingImages: string[];
};

const documents = await client.fetch<Product[]>(
  '*[_id in [$id, $draft]]{..., "matchingImages": images[asset->originalFilename == $filename]._key}',
  { id: productId, draft: `drafts.${productId}`, filename },
  { perspective: 'raw' },
);
if (
  !documents.some((doc) => doc._id === productId) ||
  documents.some((doc) => doc.matchingImages?.length !== 1)
) {
  throw new Error('Expected one matching pipework photo in each existing W-type document.');
}

await mkdir('../.local/sanity', { recursive: true });
await writeFile(
  `../.local/sanity/w-type-pipework-before-${Date.now()}.json`,
  JSON.stringify(documents, null, 2),
);
const asset = await client.assets.upload(
  'image',
  await readFile(`../public/images/products/technicsan/${filename}`),
  { filename, extract: [] },
);

const transaction = client.transaction();
for (const doc of documents) {
  const images = doc.images.map((image) =>
    image._key === doc.matchingImages[0]
      ? { ...image, asset: { _type: 'reference' as const, _ref: asset._id } }
      : image,
  );
  transaction.patch(doc._id, (patch) => patch.ifRevisionId(doc._rev).set({ images }));
}
await transaction.commit();
console.log('Replaced the W-type pipework image in Sanity.');
