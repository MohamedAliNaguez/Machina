import type { Content } from '../lib/types';

/**
 * Photo corrections the site applies to the published catalogue.
 * Files are matched by name, so replacing a photo in Sanity ends its correction.
 */
interface PhotoReview {
  /** Shown first on the product page, on cards and in the enquiry form. */
  main?: string;
  /** Not shown: the drawing has a fault a buyer could be misled by. */
  hidden?: string[];
  /** Shown with the image icon and left out of the photos given to search engines. */
  illustrative?: string[];
}

export const photoReviews: Record<string, PhotoReview> = {
  'bnb-72-d': {
    main: 'bnb-72-d-front-detail',
    // Unreadable nameplate; frame resting on the fan guard.
    hidden: ['bnb-72-d-cover', 'bnb-72-d-front'],
  },
  'bnb-72-e': {
    // Frame resting on the fan guard.
    hidden: ['662b1a9cd831ceabc6ea132bd101cf2e2693906b'],
  },
  'bnb-102-electric': {
    // Nameplate mixes English and Turkish.
    hidden: ['bnb-102-e-frame-angle'],
  },
  'single-wall-fuel-storage-tank': {
    main: '82ac41d2718bcbe8938eff6bb67bb65cc7f4d014',
    // Meaningless warning symbol; misspelt safety text.
    hidden: [
      '3c54447d0fe91d9fe7511b0c2f2ac6bb9cc03484',
      'c47b7e115f6285d7c73e303e81c5e064f9012eff',
    ],
  },
  'silos-500-1000': { illustrative: ['169385d9833523a2777ee013dfd146c0454589f6'] },
  'silos-1000-2000': {
    illustrative: [
      '4e9d6ebce2cbdfdf34b846a0f1ab2cab95677565',
      '5e539c8f89e0881ae07cda6822c802313ea3055a',
    ],
  },
  'silos-2000-2500-3000': {
    illustrative: [
      '01b4d9ff239aaa77e1de0848429a27d7c6f61b98',
      '6b76267ecda12a3272bf054d8bc155da8c43da1a',
      '8f420e880ef8d2ff35df7be0a8bfe5a9fcb9af60',
    ],
  },
};

/** The file name without its size suffix or extension. */
const photoName = (src: string) =>
  (src.split(/[?#]/)[0].split('/').at(-1) ?? '').replace(/(?:-\d+x\d+)?\.\w+$/, '');

/** Hides, reorders and marks the reviewed photos. A product never loses its last photo. */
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
    return {
      ...machine,
      images: [...images.filter(isMain), ...images.filter((image) => !isMain(image))],
    };
  });
}
