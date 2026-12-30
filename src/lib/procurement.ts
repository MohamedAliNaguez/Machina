import type { EnquiryLocale } from './types';
export type GuideTool =
  'payload' | 'components' | 'unloading' | 'fleet' | 'comparison' | 'rfq' | 'silo';
export function toolSupportsCategory(tool: string, category: string) {
  return tool === 'silo'
    ? category === 'silos'
    : ['payload', 'components', 'unloading', 'fleet', 'comparison', 'rfq'].includes(tool) &&
        category === 'cement-bulker';
}

export interface FleetInputs {
  vehicles: number;
  deliveries: number;
  current: number;
  target: number;
  hourly: number;
  recoverable: number;
  investment: number;
}
export function estimateFleet(v: FleetInputs) {
  if (
    !Object.values(v).every(Number.isFinite) ||
    !Number.isInteger(v.vehicles) ||
    !Number.isInteger(v.deliveries) ||
    v.vehicles <= 0 ||
    v.deliveries <= 0 ||
    v.current <= 0 ||
    v.target <= 0 ||
    v.target > v.current ||
    v.hourly < 0 ||
    v.recoverable < 0 ||
    v.recoverable > 100 ||
    v.investment < 0
  )
    return undefined;
  const hours = (v.vehicles * v.deliveries * (v.current - v.target)) / 60;
  const timeValue = hours * v.hourly;
  const annualBenefit = (timeValue * v.recoverable) / 100;
  const totalInvestment = v.vehicles * v.investment;
  if (![hours, timeValue, annualBenefit, totalInvestment].every(Number.isFinite)) return undefined;
  const payback = annualBenefit > 0 ? (totalInvestment / annualBenefit) * 12 : undefined;
  return {
    hours,
    timeValue,
    annualBenefit,
    totalInvestment,
    payback: payback !== undefined && Number.isFinite(payback) ? payback : undefined,
  };
}
export interface PayloadInputs {
  volume: number;
  density: number;
  fill: number;
  tractor: number;
  trailer: number;
  gross: number;
}
export function estimatePayload(v: PayloadInputs) {
  if (
    !Object.values(v).every(Number.isFinite) ||
    v.volume <= 0 ||
    v.density <= 0 ||
    v.fill <= 0 ||
    v.fill > 100 ||
    v.tractor <= 0 ||
    v.trailer <= 0 ||
    v.gross <= v.tractor + v.trailer
  )
    return undefined;
  const volumeMass = (v.volume * v.density * v.fill) / 100;
  const weightMass = v.gross - v.tractor - v.trailer;
  if (!Number.isFinite(volumeMass)) return undefined;
  return {
    volumeMass,
    weightMass,
    ceiling: Math.min(volumeMass, weightMass),
    limiting: volumeMass < weightMass ? 'volume' : volumeMass > weightMass ? 'weight' : 'equal',
  };
}
export function estimateUnloading(payload: number, rate: number, handling: number) {
  if (
    ![payload, rate, handling].every(Number.isFinite) ||
    payload <= 0 ||
    rate <= 0 ||
    handling < 0
  )
    return undefined;
  const minutes = (payload / rate) * 60 + handling;
  return Number.isFinite(minutes) ? minutes : undefined;
}
export const rfqFields = [
  'material',
  'destination',
  'quantity',
  'payload',
  'tractor',
  'site',
  'power',
  'documents',
] as const;
const rfqText = {
  tr: {
    titles: [
      'Malzeme ve yoğunluk',
      'Hedef ülke / teslim yeri',
      'Adet ve zamanlama',
      'Hedef yük / hacim',
      'Çekici bilgileri',
      'Dolum ve boşaltma sahası',
      'Güç beslemesi',
      'Belgeler ve açık sorular',
    ],
    heading: 'ÇİMENTO SİLOBASI — TEKLİF TALEBİ',
    separator: ': ',
    missing: 'Teyit edilecek',
    closing:
      'Lütfen önerilen konfigürasyonu, dahil ekipmanı, istisnaları ve teslim sorumluluklarını belirtin.',
  },
  en: {
    titles: [
      'Material and bulk density',
      'Destination / delivery place',
      'Quantity and timing',
      'Target payload / volume',
      'Tractor details',
      'Loading and receiving site',
      'Power supply',
      'Documents and open questions',
    ],
    heading: 'CEMENT BULKER — REQUEST FOR QUOTATION',
    separator: ': ',
    missing: 'To confirm',
    closing:
      'Please identify the proposed configuration, included equipment, exclusions and delivery responsibilities.',
  },
  fr: {
    titles: [
      'Produit et densité apparente',
      'Pays / lieu de livraison',
      'Quantité et délai',
      'Charge utile / volume visés',
      'Tracteur',
      'Sites de chargement et de réception',
      'Alimentation électrique ou moteur',
      'Documents et questions en suspens',
    ],
    heading: 'CITERNE À CIMENT — DEMANDE DE DEVIS',
    separator: '\u00a0: ',
    missing: 'À confirmer',
    closing:
      'Merci de préciser la configuration proposée, les équipements inclus, les exclusions et les responsabilités de livraison.',
  },
  es: {
    titles: [
      'Material y densidad aparente',
      'País / lugar de entrega',
      'Cantidad y plazo',
      'Carga útil / volumen previstos',
      'Cabeza tractora',
      'Lugares de carga y de recepción',
      'Alimentación eléctrica o motor',
      'Documentos y preguntas pendientes',
    ],
    heading: 'CISTERNA DE CEMENTO — SOLICITUD DE COTIZACIÓN',
    separator: ': ',
    missing: 'Por confirmar',
    closing:
      'Indique la configuración propuesta, el equipamiento incluido, las exclusiones y las responsabilidades de entrega.',
  },
};
export function buildRfq(
  values: Partial<Record<(typeof rfqFields)[number], string>>,
  locale: EnquiryLocale,
) {
  const text = rfqText[locale];
  return [
    text.heading,
    ...rfqFields.map(
      (key, i) =>
        text.titles[i] + text.separator + (values[key]?.trim().slice(0, 300) || text.missing),
    ),
    text.closing,
  ].join('\n\n');
}
