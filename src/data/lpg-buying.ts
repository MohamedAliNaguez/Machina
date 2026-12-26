import type { Localized } from '../lib/types';

export const lpgGroups = [
  {
    id: 'filling',
    title: { en: 'Filling', tr: 'Dolum' },
    products: ['lpg-dispenser-skid-system', 'lpg-scale-skid-system'],
  },
  {
    id: 'transport',
    title: { en: 'Transport', tr: 'Taşıma' },
    products: ['lpg-semi-trailer', 'lpg-bobtail'],
  },
  {
    id: 'storage',
    title: { en: 'Storage', tr: 'Depolama' },
    products: ['lpg-bulk-storage-tank', 'lpg-domestic-tank'],
  },
  {
    id: 'vaporisation',
    title: { en: 'Vaporisation', tr: 'Buharlaştırma' },
    products: ['lpg-vaporiser'],
  },
];

export const lpgStorageQuoteLabels: Partial<Record<string, string>> = {
  'lpg-bulk-storage-tank': 'Request a bulk LPG tank quote',
  'lpg-domestic-tank': 'Request a smaller LPG tank quote',
};

interface BuyingDetails {
  summary: Localized;
  enquiry: Localized<string[]>;
  alternative?: { id: string; text: Partial<Localized> };
  cardImageAlt?: string;
}

export const lpgBuying: Partial<Record<string, BuyingDetails>> = {
  'lpg-dispenser-skid-system': {
    summary: {
      en: 'Choose this skid for vehicle refuelling or cylinder filling through a metered dispenser.',
      tr: 'Araçlara otogaz vermek veya sayaçlı dispenserle tüp doldurmak için bu sistemi seçin.',
    },
    alternative: {
      id: 'lpg-scale-skid-system',
      text: {
        en: 'Filling cylinders by weight? View the scale skid',
        tr: 'Tüpleri tartarak mı dolduracaksınız? Terazili sistemi inceleyin',
      },
    },
    enquiry: {
      en: [
        'Autogas dispensing, cylinder filling or both',
        'Number of dispensing points and target throughput per point',
        'Vehicle coupling or cylinder valve types, and required storage volume',
      ],
      tr: [
        'Otogaz ikmali, tüp dolumu veya her ikisi',
        'Dolum noktası sayısı ve hedef kapasite',
        'Varsa tüp boyutları ve gerekli depolama hacmi',
      ],
    },
  },
  'lpg-scale-skid-system': {
    summary: {
      en: 'Choose this skid when each cylinder is filled to a target weight using a scale.',
      tr: 'Her tüp teraziyle hedef ağırlığa kadar doldurulacaksa bu sistemi seçin.',
    },
    alternative: {
      id: 'lpg-dispenser-skid-system',
      text: {
        en: 'Need vehicle refuelling or metered dispensing? View the dispenser skid',
        tr: 'Araçlara otogaz veya sayaçlı dolum mu gerekiyor? Dispenserli sistemi inceleyin',
      },
    },
    enquiry: {
      en: [
        'Cylinder sizes and target fill weights',
        'Target cylinders per hour and number of filling positions',
        'Cylinder valve types, scale preference and required storage volume',
      ],
      tr: [
        'Tüp boyutları ve hedef dolum ağırlıkları',
        'Saatlik hedef tüp adedi ve dolum noktası sayısı',
        'Dijital veya mekanik terazi tercihi ve gerekli depolama hacmi',
      ],
    },
  },
  'lpg-semi-trailer': {
    summary: {
      en: 'LPG tanker semi-trailer for bulk transfers between depots and receiving sites.',
      tr: 'Çekiciyle LPG taşımaya yönelik 42–60 m³ tank seçenekleri.',
    },
    alternative: {
      id: 'lpg-bobtail',
      text: { en: 'Planning deliveries with a rigid truck? Compare the LPG bobtail' },
    },
    enquiry: {
      en: [
        'Target LPG payload and country of operation',
        'Tractor make and model, coupling and axle requirements',
        'Loading and receiving connections, and trailer-mounted or site transfer equipment',
      ],
      tr: [
        'Gerekli tank hacmi ve kullanım ülkesi',
        'Çekici marka ve modeli ile tercih edilen aks düzeni',
        'Depolar arası transfer veya sayaçlı teslimat',
      ],
    },
  },
  'lpg-bobtail': {
    summary: {
      en: 'LPG tank body for rigid trucks making local distribution runs and customer deliveries.',
      tr: 'LPG dağıtımı için kamyon üzerine monte edilen 7–34 m³ tank seçenekleri.',
    },
    alternative: {
      id: 'lpg-semi-trailer',
      text: { en: 'Moving bulk LPG with a tractor unit? Compare the LPG semi-trailer' },
    },
    enquiry: {
      en: [
        'Target LPG load and country of operation',
        'Truck chassis make, model and wheelbase',
        'Transfer or metered delivery, hose reach and available pump drive',
      ],
      tr: [
        'Gerekli tank hacmi ve kullanım ülkesi',
        'Kamyon şasisinin marka, model ve dingil mesafesi',
        'Teslimat yöntemi ve hidrolik veya elektrikli pompa tercihi',
      ],
    },
  },
  'lpg-bulk-storage-tank': {
    summary: {
      en: 'Stationary LPG storage for depots and sites that receive bulk deliveries.',
      tr: 'Dökme LPG depolama için 10–200 m³ tank seçenekleri.',
    },
    alternative: {
      id: 'lpg-domestic-tank',
      text: { en: 'Sizing storage for a smaller site? Compare the domestic LPG tank' },
    },
    enquiry: {
      en: [
        'Usable LPG inventory, refill schedule and installation country',
        'Above-ground or buried installation, orientation and available space',
        'Liquid and vapour connections to existing site equipment',
      ],
      tr: [
        'Gerekli depolama hacmi ve kurulum ülkesi',
        'Toprak üstü veya yer altı kurulumu',
        'Yatay veya dikey yerleşim ve kullanılabilir saha alanı',
      ],
    },
  },
  'lpg-domestic-tank': {
    summary: {
      en: 'Stationary LPG storage for homes and smaller commercial sites.',
      tr: 'Küçük LPG tesisleri için 1–10 m³ tank seçenekleri.',
    },
    alternative: {
      id: 'lpg-bulk-storage-tank',
      text: { en: 'Planning depot or bulk site storage? Compare the bulk LPG tank' },
    },
    enquiry: {
      en: [
        'Intended use, target refill interval and peak vapour demand if known',
        'Above-ground or buried installation',
        'Available space, delivery access and installation country',
      ],
      tr: [
        'Gerekli tank hacmi ve kullanım amacı',
        'Toprak üstü veya yer altı kurulumu',
        'Saha alanı, teslimat erişimi ve kurulum ülkesi',
      ],
    },
  },
  'lpg-vaporiser': {
    summary: {
      en: 'Vertical vaporiser for supplying LPG vapour from a liquid LPG feed.',
      tr: 'LPG buharı beslemek için dikey ünite. Seçimi kg/sa cinsinden gereken buharlaştırma debisine göre yapın.',
    },
    enquiry: {
      en: [
        'Continuous and peak vapour demand in kg/h if known',
        'Available energy source and installation country',
        'Downstream equipment and its required inlet pressure',
      ],
      tr: [
        'kg/sa cinsinden gerekli buharlaştırma debisi',
        'Mevcut enerji kaynağı ve kurulum ülkesi',
        'Beslenecek ekipman ve gerekli giriş basıncı',
      ],
    },
  },
};
