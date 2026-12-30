import type { Content } from '../lib/types';

/**
 * Photo corrections the site applies to the published catalogue.
 * Files are matched by name, so replacing a photo in Sanity ends its correction.
 * Main images include workshop and yard background edits. The two LPG skid illustrations
 * are based on workshop references and keep `-illustration` in their names.
 */
interface PhotoReview {
  /** Shown first on the product page, on cards and in the enquiry form. */
  main?: string;
  mainCaption?: string;
  /** Hidden because of a visual fault or a repeated view. */
  hidden?: string[];
  /** Marked as an illustration; given to search engines only when a product has no real photo. */
  illustrative?: string[];
  /** Corrected copies in /images/products/retouched/: file name, width and height. */
  retouched?: Record<string, [file: string, width: number, height: number]>;
}

const coupling = 'f12f781c772a11a836235dfc502682bf4d7899e2';

export const photoReviews: Record<string, PhotoReview> = {
  'bnb-72-d': {
    main: 'bnb-72-d-front-detail',
    // Unreadable nameplate; frame resting on the fan guard.
    hidden: ['bnb-72-d-cover', 'bnb-72-d-front'],
    // Scribbled lettering smoothed; views cropped to leave out a front frame the model lacks.
    retouched: {
      'bnb-72-d-front-detail': ['bnb-72-d-main', 1448, 1086],
      'bnb-72-d-side': ['bnb-72-d-side', 1128, 752],
      'bnb-72-d-engine-side': ['bnb-72-d-engine-side', 1048, 699],
    },
  },
  'bnb-72-e': {
    // Frame resting on the fan guard; a front frame the model lacks.
    hidden: [
      '662b1a9cd831ceabc6ea132bd101cf2e2693906b',
      'a63ca889b6baf9aa9d8e387771f0efb68d4db1c8',
    ],
    retouched: {
      '0d1a2ec1e03dab87c46f9ed3ae5dd06b2875e35f': ['bnb-72-e-main', 1448, 965],
      e3d228be05a15e940c208d63a9599603051996ef: ['bnb-72-e-side', 1056, 704],
    },
  },
  'bnb-102-diesel': {
    // Square front frame, unlike the curved guard of the other views.
    hidden: [
      'bnb-102-d-square-frame-front',
      'bnb-102-d-square-frame-angle',
      'bnb-102-d-engine-angle',
    ],
    retouched: {
      'bnb-102-d-cover': ['bnb-102-diesel-main', 1448, 965],
      'bnb-102-d-side': ['bnb-102-d-side', 1140, 760],
    },
  },
  'bnb-102-electric': {
    // Square front frame; one nameplate is also unclear.
    hidden: ['bnb-102-e-front', 'bnb-102-e-frame-angle', 'bnb-102-e-motor-angle'],
    retouched: {
      'bnb-102-e-cover': ['bnb-102-electric-main', 1448, 965],
      'bnb-102-e-side': ['bnb-102-e-side', 1110, 740],
      'bnb-102-e-rear': ['bnb-102-e-rear', 1448, 1086],
    },
  },
  'single-wall-fuel-storage-tank': {
    main: '82ac41d2718bcbe8938eff6bb67bb65cc7f4d014',
    // Meaningless warning symbol; misspelt safety text.
    hidden: [
      '3c54447d0fe91d9fe7511b0c2f2ac6bb9cc03484',
      'c47b7e115f6285d7c73e303e81c5e064f9012eff',
    ],
    // The main photo retains the original safety markings.
    retouched: {
      '82ac41d2718bcbe8938eff6bb67bb65cc7f4d014': ['single-wall-fuel-storage-tank-main', 1200, 800],
      '88ce15a7d0d66d6904eeb79d41223c7cf00d4b5b': ['single-wall-tank-side', 1536, 1024],
      ae38e186b03e357e70c935e97f450b71b709dbf0: ['single-wall-tank-hose-reel', 1536, 1024],
      '293e7d4772162b87d5728ff4e700e0c0a916fed8': ['single-wall-tank-dispenser-end', 1536, 1024],
      bf452bc940a9956f1481b556cfb41ddfdb76f8c5: ['single-wall-tank-long', 1536, 1024],
    },
  },
  'v-type-silobas': {
    // Distracting lettering along the hose.
    hidden: ['66bcf9aab8b9a8be213cd7f5d0e60bc95c6addb6'],
    // Lettering removed from two views; the third is a closer crop.
    retouched: {
      a466a93c4244101dcde5e37f90f0aa4fae941955: ['v-type-silobas-main', 1536, 1024],
      '5ff74122abda99e408ce0298673b64a948b29753': ['v-type-side-profile', 1448, 1086],
      [coupling]: ['cement-bulker-outlet-coupling', 1375, 917],
    },
  },
  'w-type-silobas': {
    // Outdoor views.
    illustrative: [
      '0638111a688904bb26ef970bf56197881f690ee4',
      '0d97a22eb1b4e6b9a27c4ca5b3cf97e0aa6ed8b1',
      '842cd8f34d6c8a23fba1755e54074985ec0558ac',
      'c0d683e5852d66610b6d87bb7d5156e50051fa8e',
    ],
    // Registration number removed; coupling shown as a closer crop.
    retouched: {
      '0638111a688904bb26ef970bf56197881f690ee4': ['w-type-silobas-main', 1536, 1024],
      '0d97a22eb1b4e6b9a27c4ca5b3cf97e0aa6ed8b1': ['w-type-rear-angle', 1536, 1024],
      [coupling]: ['cement-bulker-outlet-coupling', 1375, 917],
    },
  },
  'lpg-semi-trailer': {
    // Pale rectangle on the tank blended in.
    retouched: {
      'lpg-semi-trailer-technicsan': ['lpg-semi-trailer-main', 1536, 1024],
      'lpg-semi-trailer-3-clean': ['lpg-semi-trailer-3', 1200, 800],
      'lpg-semi-trailer-4-clean': ['lpg-semi-trailer-4', 1200, 800],
    },
  },
  'silos-25-30-50': {
    illustrative: [
      '0e5e5708edee89d81d573c1039255d5400cbdfb4',
      '0a72351d963111b16abab7ae73d7a8f563c93dc0',
      '36e4d19e76125336046f1385251d93e214caca53',
      'ddfff0f08110be1938c08acb4778160bfbbb79af',
    ],
    retouched: {
      '0e5e5708edee89d81d573c1039255d5400cbdfb4': ['silos-25-30-50-main', 1448, 1086],
    },
  },
  'silos-75-100-125': {
    illustrative: [
      'adcbdaa734680f49e0efde6e3483dbca6753625c',
      'b1c1519875ac67a76cea1eca03821f6b5f50a5cd',
      '9ffe8e1d7b20c49caefce68ed6186493f85db106',
    ],
    retouched: {
      adcbdaa734680f49e0efde6e3483dbca6753625c: ['silos-75-100-125-main', 1448, 1086],
    },
  },
  'silos-500-1000': {
    illustrative: ['169385d9833523a2777ee013dfd146c0454589f6'],
    retouched: {
      '045eb50ee2badc074db5aee35368300938a03fbe': ['silos-500-1000-main', 1086, 1448],
    },
  },
  'silos-1000-2000': {
    illustrative: [
      '4e9d6ebce2cbdfdf34b846a0f1ab2cab95677565',
      '5e539c8f89e0881ae07cda6822c802313ea3055a',
    ],
    retouched: {
      '4e9d6ebce2cbdfdf34b846a0f1ab2cab95677565': ['silos-1000-2000-main', 1086, 1448],
    },
  },
  'silos-2000-2500-3000': {
    illustrative: [
      '01b4d9ff239aaa77e1de0848429a27d7c6f61b98',
      '6b76267ecda12a3272bf054d8bc155da8c43da1a',
      '8f420e880ef8d2ff35df7be0a8bfe5a9fcb9af60',
    ],
    retouched: {
      '01b4d9ff239aaa77e1de0848429a27d7c6f61b98': ['silos-2000-2500-3000-main', 1086, 1448],
    },
  },
  'custom-mixer': {
    retouched: {
      '58c46c62e1d102c2972b0f624e9d53b6e9e712fc': ['custom-mixer-main', 1440, 960],
    },
  },
  'double-wall-fuel-storage-tank': {
    retouched: {
      '351ca42e9c7ff01f2ec4178b781824522e16175f': [
        'double-wall-fuel-storage-tank-main',
        1536,
        1024,
      ],
    },
  },
  'fuel-tanker-trailer': {
    retouched: {
      '8d65b9eb7d215340e8fadc340edf7f2db5ad09d8': ['fuel-tanker-trailer-main', 1536, 1024],
    },
  },
  lightweight: {
    retouched: {
      f234f38765e02eda318cfb2152de8a54d5acde57: ['lightweight-main', 1440, 960],
    },
  },
  'lpg-bobtail': {
    retouched: {
      'lpg-bobtail-technicsan': ['lpg-bobtail-main', 1536, 1024],
    },
  },
  'lpg-bulk-storage-tank': {
    retouched: {
      'lpg-bulk-storage-tank-horizontal': ['lpg-bulk-storage-tank-main', 1447, 1087],
    },
  },
  'lpg-dispenser-skid-system': {
    retouched: {
      'lpg-dispenser-skid-illustration': ['lpg-dispenser-skid-system-illustration', 1200, 800],
    },
  },
  'lpg-domestic-tank': {
    // Near-identical repeats of the pair of tanks and the lifting lug.
    hidden: ['lpg-domestic-tank-3', 'lpg-domestic-tank-4'],
    retouched: {
      'lpg-domestic-tank-6': ['lpg-domestic-tank-main', 1200, 800],
    },
  },
  'lpg-scale-skid-system': {
    retouched: {
      'lpg-cylinder-filling-skid-illustration': ['lpg-scale-skid-system-illustration', 1200, 800],
    },
  },
  'lpg-vaporiser': {
    retouched: {
      'lpg-vaporiser-gallery-workshop-row': ['lpg-vaporiser-main', 1536, 1024],
    },
  },
  'semi-trailer-mixer': {
    retouched: {
      '4f82bf3cf1a4ee0570c28078610fdb746c3e44ff': ['semi-trailer-mixer-main', 1440, 960],
    },
  },
  'silos-150-200-250': {
    retouched: {
      '57bc77131ed26ac50f8dfa92908a0496dd45769d': ['silos-150-200-250-main', 1448, 1086],
    },
  },
  'silos-300-500': {
    retouched: {
      '753574e8fedc169336ae36dc9f41e6bff55162a3': ['silos-300-500-main', 530, 707],
    },
  },
  'standard-concrete-mixer': {
    mainCaption: 'Unpainted standard mixer drum on workshop rollers',
    hidden: ['e2b358ca3e059147842b0c3927397f8c45f58e25'],
    retouched: {
      '1cc57008c723c6c597615a5b03800068176f86be': ['standard-concrete-mixer-main', 1080, 720],
    },
  },
  'tunnel-mixer': {
    retouched: {
      '9c2867a761bc222f319080c93d90fb8d3b8976e6': ['tunnel-mixer-main', 1440, 960],
    },
  },
  'wet-system': {
    retouched: {
      '62960a9b094f359240f3ed51de9312940fa82ff4': ['wet-system-main', 1440, 960],
    },
  },
};

/** The file name without its size suffix or extension. */
const photoName = (src: string) =>
  (src.split(/[?#]/)[0].split('/').at(-1) ?? '').replace(/(?:-\d+x\d+)?\.\w+$/, '');

/** Hides, reorders, corrects and marks the reviewed photos. A product never loses its last photo. */
export function applyPhotoReview(machines: Content['machines']): Content['machines'] {
  return machines.map((machine) => {
    const review = photoReviews[machine.id];
    if (!review) return machine;
    const kept = machine.images.filter((image) => !review.hidden?.includes(photoName(image.src)));
    const images = (kept.length ? kept : machine.images).map((image) =>
      review.illustrative?.includes(photoName(image.src))
        ? { ...image, illustrative: true }
        : image,
    );
    const isMain = (image: (typeof images)[number]) => photoName(image.src) === review.main;
    const ordered = [...images.filter(isMain), ...images.filter((image) => !isMain(image))];
    return {
      ...machine,
      images: ordered.map((image) => {
        const copy = review.retouched?.[photoName(image.src)];
        if (!copy) return image;
        const [file, width, height] = copy;
        return {
          ...image,
          ...(review.mainCaption && file === machine.id + '-main'
            ? { alt: { ...image.alt, en: review.mainCaption }, label: { en: review.mainCaption } }
            : {}),
          src: `/images/products/retouched/${file}.webp`,
          dimensions: { width, height },
        };
      }),
    };
  });
}
