// Local review values only. These never overwrite or publish Sanity documents.
import type { Article } from '../lib/types';
export const guidePresentationDrafts: Record<string, Pick<Article, 'cardTitle' | 'cardImage'>> = {
  'guide-cement-bulker-enquiry': {
    cardTitle: {
      en: 'Cement bulker quotation checklist',
      tr: 'Çimento silobası teklif kontrol listesi',
    },
    cardImage: {
      src: '/images/guides/covers/quotation-checklist.webp',
      alt: {
        en: 'TECHNICSAN quotation checklist with a cement bulker outline',
        tr: 'Çimento silobası çizimiyle TECHNICSAN teklif kontrol listesi',
      },
    },
  },
  'guide-cement-bulker-unloading': {
    cardTitle: {
      en: 'Cement unloading: performance & compressor selection',
      tr: 'Çimento boşaltma: performans ve kompresör seçimi',
    },
    cardImage: {
      src: '/images/guides/covers/unloading-system.webp',
      alt: {
        en: 'Pneumatic cement unloading system: compressor, tanker and receiving silo',
        tr: 'Pnömatik çimento boşaltma sistemi: kompresör, tanker ve alıcı silo',
      },
    },
  },
  'guide-cement-silo-capacity': {
    cardTitle: {
      en: 'Cement silo capacity & selection',
      tr: 'Çimento silosu kapasitesi ve seçimi',
    },
    cardImage: {
      src: '/images/guides/covers/silo-capacity.webp',
      alt: {
        en: 'Cement silo volume and usable inventory diagram',
        tr: 'Çimento silosu hacmi ve kullanılabilir stok diyagramı',
      },
    },
  },
};
