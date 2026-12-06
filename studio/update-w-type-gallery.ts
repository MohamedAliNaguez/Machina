import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { getCliClient } from 'sanity/cli';
import products from '../src/data/catalogue-products.json';
import type { Machine } from '../src/lib/types';

const productId = 'product-w-type-silobas';
const chassis = 'w-type-chassis-and-hoses.webp';
const underside = [
  'w-type-hopper-pipework.webp',
  'v-type-gallery-hopper.webp',
  'v-type-gallery-outlet-coupling.webp',
];
const hatch = 'w-type-open-hatch.webp';
const changes = [chassis, ...underside, hatch];
const client = getCliClient({ apiVersion: '2025-02-19' }).withConfig({ useCdn: false });

type GalleryPhoto = { _key: string; filename?: string } & Record<string, unknown>;
type Product = { _id: string; _rev: string; images: GalleryPhoto[] };

const documents = await client.fetch<Product[]>(
  '*[_id in [$id, $draft]]{_id, _rev, images[]{..., "filename": asset->originalFilename}}',
  { id: productId, draft: `drafts.${productId}` },
  { perspective: 'raw' },
);
if (
  !documents.some((document) => document._id === productId) ||
  documents.some(({ images }) =>
    [chassis, 'w-type-trailer-rear-angle.webp', 'w-type-pipework-and-valve.webp'].some(
      (filename) => images.filter((image) => image.filename === filename).length !== 1,
    ),
  )
) {
  throw new Error('Expected the existing W-type gallery and its insertion points.');
}

await mkdir('../.local/sanity', { recursive: true });
await writeFile(
  `../.local/sanity/w-type-gallery-before-${Date.now()}.json`,
  JSON.stringify(documents, null, 2),
);

const catalogue = (products as Machine[]).find((product) => product.id === 'w-type-silobas')!;
const uploads = new Map<string, GalleryPhoto>();
for (const filename of changes) {
  const photo = catalogue.images.find((image) => image.src.endsWith(`/${filename}`));
  if (!photo) throw new Error(`Gallery entry missing for ${filename}`);
  const asset = await client.assets.upload('image', await readFile(`../public${photo.src}`), {
    filename,
    extract: [],
  });
  uploads.set(filename, {
    _key: filename.replace('.webp', ''),
    _type: 'machineImage',
    alt: photo.alt,
    ...(photo.label ? { label: photo.label } : {}),
    illustrative: true,
    rightsStatus: 'pending',
    asset: { _type: 'reference', _ref: asset._id },
  });
}

const transaction = client.transaction();
for (const doc of documents) {
  const images = doc.images.flatMap(({ filename, ...image }) => {
    if (filename === chassis) return [{ ...image, ...uploads.get(chassis), _key: image._key }];
    if (filename && uploads.has(filename)) return [];
    if (filename === 'w-type-trailer-rear-angle.webp')
      return [...underside.map((name) => uploads.get(name)!), image];
    if (filename === 'w-type-pipework-and-valve.webp') return [uploads.get(hatch)!, image];
    return [image];
  });
  transaction.patch(doc._id, (patch) => patch.ifRevisionId(doc._rev).set({ images }));
}
await transaction.commit();
console.log('Updated the W-type gallery with four additional views and the revised chassis image.');
