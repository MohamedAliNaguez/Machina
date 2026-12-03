import type { Localized } from './types';

export interface ApprovedProductModel {
  approved: true;
  src: string;
  hotspots?: {
    position: string;
    normal: string;
    orbit?: string;
    photo?: string;
    title: Localized;
    description: Localized;
  }[];
}

// Add only reviewed, exportable GLB assets in public/models. The rejected trial is never used.
const models: Record<string, ApprovedProductModel> = {};

type PreviewModel = Omit<ApprovedProductModel, 'approved'> & { approved: false };

const wTypeIllustration: PreviewModel = {
  approved: false,
  src: '/models/technicsan-w-type-bulker-illustration.glb',
  hotspots: [
    {
      position: '4.96m 2.88m 0.82m',
      normal: '1 0 0.4',
      orbit: '57deg 70deg 3.8m',
      photo: 'w-type-trailer-rear-angle.webp',
      title: { en: 'Rear access ladder', tr: 'Arka erişim merdiveni' },
      description: {
        en: 'The rear ladder leads to the side walkway along the top of the tank.',
        tr: 'Arka merdiven, tankın üst kısmındaki yan yürüme platformuna ulaşır.',
      },
    },
    {
      position: '0m 4.18m 0m',
      normal: '0 1 0',
      orbit: '-15deg 26deg 2.3m',
      photo: 'w-type-hatch-and-gauges.webp',
      title: { en: 'Loading hatches', tr: 'Dolum kapakları' },
      description: {
        en: 'Three round loading hatches are visible along the crown.',
        tr: 'Tankın üstünde üç yuvarlak dolum kapağı görülür.',
      },
    },
    {
      position: '-1.81m 1.49m 1.38m',
      normal: '0 0 1',
      orbit: '9deg 79deg 2.6m',
      photo: 'w-type-chassis-and-hoses.webp',
      title: { en: 'Pipework and valves', tr: 'Boru hattı ve vanalar' },
      description: {
        en: 'The side assembly illustrates the pipework, hoses and shut-off handles visible in the gallery.',
        tr: 'Yan grupta galeride görülen boru hattı, hortumlar ve vana kolları gösterilir.',
      },
    },
    {
      position: '2.54m 0.61m 1.38m',
      normal: '0 0 1',
      orbit: '21deg 82deg 2.9m',
      photo: 'w-type-chassis-and-hoses.webp',
      title: { en: 'Wheel assembly', tr: 'Tekerlek grubu' },
      description: {
        en: 'Follow the rim, hub and tyre tread on the centre axle.',
        tr: 'Orta akstaki jantı, göbeği ve lastik sırtını inceleyin.',
      },
    },
    {
      position: '-5.04m 1.89m 0.28m',
      normal: '-1 0 0.4',
      orbit: '-58deg 69deg 2.5m',
      photo: 'w-type-pipework-and-valve.webp',
      title: { en: 'Front compressor', tr: 'Ön kompresör' },
      description: {
        en: 'Inspect the finned housing and the air line at the front of the trailer.',
        tr: 'Römorkun ön kısmındaki kanatlı gövdeyi ve hava hattını inceleyin.',
      },
    },
  ],
};

export function getProductModel(id: string): ApprovedProductModel | PreviewModel | undefined {
  if (id === 'w-type-silobas') {
    return wTypeIllustration;
  }
  const model = models[id];
  return model?.approved && /^\/models\/[a-z\d/_-]+\.glb$/i.test(model.src) ? model : undefined;
}
