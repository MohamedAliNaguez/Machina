import type { Localized, Machine } from '../lib/types';

const labels: Record<string, Localized> = {
  'v-type-gallery-front-angle': { en: 'Front angle', tr: 'Ön çapraz' },
  'v-type-gallery-side-profile': { en: 'Side profile', tr: 'Yan görünüm' },
  'v-type-gallery-rear-angle': { en: 'Rear angle', tr: 'Arka çapraz' },
  'v-type-gallery-axles': { en: 'Axles and wheels', tr: 'Aks ve tekerlekler' },
  'v-type-gallery-top-walkway': { en: 'Loading hatches', tr: 'Dolum kapakları' },
  'v-type-gallery-control-panel': { en: 'Control panel', tr: 'Kumanda paneli' },
  'v-type-gallery-hopper': { en: 'Hopper', tr: 'Sevk hunisi' },
  'v-type-gallery-discharge-pipe': { en: 'Discharge pipe', tr: 'Boşaltma borusu' },
  'v-type-gallery-outlet-coupling': { en: 'Outlet coupling', tr: 'Çıkış kaplini' },
  'v-type-gallery-chassis': { en: 'Chassis', tr: 'Şasi' },
  'v-type-gallery-tank-skin': { en: 'Tank surface', tr: 'Tank yüzeyi' },
  'v-type-gallery-wheel-hub': { en: 'Wheel hub', tr: 'Tekerlek göbeği' },
  'v-type-gallery-mudguard': { en: 'Mudguard', tr: 'Çamurluk' },
  'v-type-gallery-connections': { en: 'Connection block', tr: 'Bağlantı bloğu' },
  'v-type-gallery-underframe-lines': { en: 'Underframe lines', tr: 'Şasi altı hatları' },
  'w-type-rear-three-quarter': { en: 'Trailer overview', tr: 'Römork görünümü' },
  'w-type-side-profile': { en: 'Side profile', tr: 'Yan görünüm' },
  'w-type-rear': { en: 'Rear view', tr: 'Arka görünüm' },
  'w-type-trailer-rear-angle': { en: 'Rear ladder', tr: 'Arka merdiven' },
  'w-type-tractor-left': { en: 'With tractor, left', tr: 'Çekicili, sol' },
  'w-type-tractor-right': { en: 'With tractor, right', tr: 'Çekicili, sağ' },
  'w-type-chassis-and-hoses': { en: 'Chassis and hoses', tr: 'Şasi ve hortumlar' },
  'w-type-top-walkway': { en: 'Top walkway', tr: 'Üst platform' },
  'w-type-hatch-and-gauges': { en: 'Hatch and gauges', tr: 'Kapak ve manometreler' },
  'w-type-pipework-and-valve': { en: 'Front compressor', tr: 'Ön kompresör' },
};

export function bulkerPhotoLabel(image: Machine['images'][number]) {
  const filename = image.originalFilename ?? image.src.split('/').pop();
  return filename ? labels[filename.replace(/\.webp$/, '')] : undefined;
}
