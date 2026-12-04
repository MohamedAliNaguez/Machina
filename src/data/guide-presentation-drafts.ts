// Local review values only. These never overwrite or publish Sanity documents.
import type { Article } from '../lib/types';
export const guidePresentationDrafts: Record<string, Pick<Article, 'cardTitle' | 'cardImage'>> = {
  'guide-cement-bulker-enquiry': {
    cardTitle: {
      en: 'Cement bulker quotation checklist',
      tr: 'Çimento silobası teklif kontrol listesi',
    },
    cardImage: {
      src: '/images/guides/covers/quotation-trailer.webp',
      alt: {
        en: 'White cement bulker trailer seen from the rear quarter',
        tr: 'Arka çapraz açıdan görülen beyaz çimento silobası',
      },
    },
  },
  'guide-cement-bulker-unloading': {
    cardTitle: {
      en: 'Cement unloading: performance & compressor selection',
      tr: 'Çimento boşaltma: performans ve kompresör seçimi',
    },
    cardImage: {
      src: '/images/guides/covers/unloading-compressor.webp',
      alt: {
        en: 'Close-up of a cement bulker compressor, valve and control panel',
        tr: 'Çimento silobasının kompresörü, vanası ve kontrol paneli yakın planda',
      },
    },
  },
  'guide-cement-silo-capacity': {
    cardTitle: {
      en: 'Cement silo capacity & selection',
      tr: 'Çimento silosu kapasitesi ve seçimi',
    },
    cardImage: {
      src: '/images/guides/covers/silo-installation.webp',
      alt: {
        en: 'Three cement silos on a steel frame beside a crane',
        tr: 'Vinç yanında çelik platform üzerindeki üç çimento silosu',
      },
    },
  },
};
