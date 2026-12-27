import type { Localized } from '../lib/types';

export interface HistoryMilestone {
  id: string;
  year: string;
  title: Localized;
  description: Localized;
  x: number;
  y: number;
  radius: number;
  branch: string;
}

// Owner-supplied chronology, approved for publication by the owner on 27 December 2026.
export const companyHistory = {
  approved: true,
  milestones: [
    {
      id: 'foundation',
      year: '1972',
      title: { en: 'Casting and moulding', tr: 'Döküm ve kalıp üretimi' },
      description: {
        en: 'Company founded, beginning with casting and moulding.',
        tr: 'Şirket kuruldu ve döküm ile kalıp üretimine başladı.',
      },
      x: 650,
      y: 1010,
      radius: 240,
      branch: 'M650 1120 Q640 1060 650 1010',
    },
    {
      id: 'spare-parts',
      year: '1972–1992',
      title: { en: 'Spare parts', tr: 'Yedek parça üretimi' },
      description: {
        en: 'Spare parts for pressure machinery during the early years, through 1992.',
        tr: 'İlk yıllardan 1992’ye kadar basınç makineleri için yedek parça üretimi.',
      },
      x: 300,
      y: 700,
      radius: 280,
      branch: 'M640 1010 Q560 760 300 730',
    },
    {
      id: 'compressors',
      year: '1992',
      title: { en: 'Compressors', tr: 'Kompresörler' },
      description: { en: 'Compressor production begins.', tr: 'Kompresör üretimi başlıyor.' },
      x: 1020,
      y: 690,
      radius: 275,
      branch: 'M650 930 Q800 690 1020 730',
    },
    {
      id: 'bulkers-lpg',
      year: '1996',
      title: {
        en: 'Cement bulkers and LPG equipment',
        tr: 'Çimento silobasları ve LPG ekipmanları',
      },
      description: {
        en: 'Production expands to cement bulkers and LPG equipment.',
        tr: 'Üretim çimento silobaslarına ve LPG ekipmanlarına genişliyor.',
      },
      x: 330,
      y: 480,
      radius: 310,
      branch: 'M660 790 Q620 530 330 550',
    },
    {
      id: 'exports',
      year: '1999',
      title: { en: 'First exports', tr: 'İlk ihracat' },
      description: {
        en: 'The company begins exporting equipment.',
        tr: 'Şirket ekipman ihracatına başladı.',
      },
      x: 1020,
      y: 450,
      radius: 280,
      branch: 'M670 720 Q860 540 1020 540',
    },
    {
      id: 'mixers',
      year: '2002',
      title: { en: 'Concrete mixers', tr: 'Beton mikserleri' },
      description: {
        en: 'Concrete mixers join the production range.',
        tr: 'Beton mikserleri üretim yelpazesine katılıyor.',
      },
      x: 460,
      y: 245,
      radius: 285,
      branch: 'M700 630 Q700 350 460 350',
    },
    {
      id: 'silos',
      year: '2006',
      title: { en: 'Silos', tr: 'Silolar' },
      description: {
        en: 'The company begins making silos.',
        tr: 'Şirket silo üretimine başladı.',
      },
      x: 1030,
      y: 145,
      radius: 330,
      branch: 'M720 530 Q850 300 1030 270',
    },
  ] satisfies HistoryMilestone[],
};

export function validateHistoryApproval(history = companyHistory) {
  if (!history.approved)
    throw new Error('Launch blocked: review and approve the company history before publication.');
}
