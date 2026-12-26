import type { Localized, Machine } from '../lib/types';

const text = <T>(en: T, tr: T): Localized<T> => ({ en, tr });

export const fuelCategoryId = 'fuel-tankers-and-storage';

const tankerImages: Machine['images'] = [
  [
    'front-three-quarter',
    'Front three-quarter view of the fuel tanker trailer',
    'Akaryakıt tanker römorkunun ön çapraz görünümü',
    'Front three-quarter view',
    'Ön çapraz görünüm',
  ],
  [
    'side-detail',
    'Fuel tanker trailer side showing the chassis and axles',
    'Akaryakıt tanker römorkunun şasi ve dingillerini gösteren yan görünümü',
    'Chassis and axles',
    'Şasi ve dingiller',
  ],
  [
    'side-profile',
    'Side profile of the fuel tanker trailer',
    'Akaryakıt tanker römorkunun yan görünümü',
    'Side profile',
    'Yan görünüm',
  ],
].map(([angle, enAlt, trAlt, enLabel, trLabel]) => ({
  src: `/images/products/fuel/fuel-tanker-trailer-${angle}.webp`,
  alt: text(enAlt, trAlt),
  label: text(enLabel, trLabel),
  dimensions: { width: 1536, height: 1024 },
  illustrative: true,
  rightsStatus: 'pending',
}));

function storageTankImages(id: string, views: [string, string, string][]): Machine['images'] {
  return views.map(([angle, en, tr]) => ({
    src: `/images/products/fuel/${id}-${angle}.webp`,
    alt: text(en, tr),
    dimensions: { width: 1536, height: 1024 },
    illustrative: true,
    rightsStatus: 'pending',
  }));
}

const singleWallImages = storageTankImages('single-wall-fuel-storage-tank', [
  [
    'compact-dispenser',
    'Compact single-wall fuel tank with open dispenser cabinet',
    'Açık pompa dolaplı kompakt tek cidarlı akaryakıt tankı',
  ],
  [
    'compact-side',
    'Side view of the compact single-wall fuel tank',
    'Kompakt tek cidarlı akaryakıt tankının yan görünümü',
  ],
  [
    'compact-opposite-angle',
    'Opposite angle of the compact single-wall fuel tank',
    'Kompakt tek cidarlı akaryakıt tankının karşı açıdan görünümü',
  ],
  [
    'compact-hose-reel',
    'Compact single-wall tank with dispensing hose and reel',
    'Dolum hortumu ve makaralı kompakt tek cidarlı tank',
  ],
  [
    'ladder-and-dispenser',
    'Single-wall fuel tank with access ladder and red dispenser',
    'Erişim merdivenli ve kırmızı pompalı tek cidarlı akaryakıt tankı',
  ],
  [
    'dispenser-end',
    'End view of the single-wall fuel tank and its red dispenser',
    'Tek cidarlı akaryakıt tankı ve kırmızı pompasının uç görünümü',
  ],
  [
    'long-tank-side',
    'Three-quarter view of the longer single-wall tank and dispenser',
    'Uzun tek cidarlı tank ve pompanın çapraz görünümü',
  ],
]);

const doubleWallImages = storageTankImages('double-wall-fuel-storage-tank', [
  [
    'front-three-quarter',
    'Three-quarter view of the double-wall fuel storage tank',
    'Çift cidarlı akaryakıt depolama tankının çapraz görünümü',
  ],
  [
    'side-profile',
    'Side view showing the double-wall fuel tank body and supports',
    'Çift cidarlı akaryakıt tankının gövdesi ve destek ayaklarının yan görünümü',
  ],
  [
    'end-and-lifting-lug',
    'End view of the double-wall fuel tank showing the lifting lug',
    'Çift cidarlı akaryakıt tankının kaldırma kulağını gösteren uç görünümü',
  ],
  [
    'transport',
    'Double-wall fuel storage tank secured on a transport trailer',
    'Nakliye römorkuna sabitlenmiş çift cidarlı akaryakıt depolama tankı',
  ],
]);

const galleries: Partial<Record<string, Machine['images']>> = {
  'fuel-tanker-trailer': tankerImages,
  'single-wall-fuel-storage-tank': singleWallImages,
  'double-wall-fuel-storage-tank': doubleWallImages,
};

const spec = (en: string, tr: string, value: string): Machine['specs'][number] => ({
  label: text(en, tr),
  value,
});

const storageTankSpecs = [
  spec('Listed tank volume', 'Katalog tank hacmi', '5–200 m³'),
  spec('Orientation', 'Yerleşim', 'Horizontal or vertical'),
  spec('Steel grades', 'Çelik sınıfları', 'S235JR or S355JR'),
  spec('Listed design standard', 'Katalog tasarım standardı', 'EN 12285'),
];

export const fuelProducts: Machine[] = [
  {
    id: 'fuel-tanker-trailer',
    slug: text('fuel-tanker-trailer', 'akaryakit-tanker-romorku'),
    name: text('Fuel tanker trailer', 'Akaryakıt tanker römorku'),
    summary: text(
      'Road trailer for transporting fuel in bulk.',
      'Dökme akaryakıt taşımacılığı için tanker römorku.',
    ),
    specs: [
      spec('Listed tank volume', 'Katalog tank hacmi', '42,000–60,000 L'),
      spec('Filling method', 'Dolum yöntemi', 'Top filling'),
      spec('Listed thickness', 'Katalog kalınlığı', '4 mm'),
      spec('Steel grades', 'Çelik sınıfları', 'S235JR or S355JR'),
      spec('Axles', 'Dingil sayısı', '2–4'),
      spec('Suspension', 'Süspansiyon', 'Mechanical or air'),
      spec('Tyre arrangement', 'Lastik düzeni', 'Single or twin'),
    ],
    description: text(
      'A trailer for bulk fuel transport. Specify the fuel, target payload and loading and discharge arrangements when asking for a quote.',
      'Dökme akaryakıt taşımacılığı için tanker römorku. Teklif için yakıtı, hedef taşıma yükünü, dolum ve boşaltma düzenini belirtin.',
    ),
    applications: text(
      [
        'Fuel type and target payload',
        'Loading and discharge arrangements',
        'Destination and documentation requirements',
      ],
      [
        'Yakıt türü ve hedef taşıma yükü',
        'Dolum ve boşaltma düzeni',
        'Varış ülkesi ve belge gereksinimleri',
      ],
    ),
  },
  {
    id: 'single-wall-fuel-storage-tank',
    slug: text('single-wall-fuel-storage-tank', 'tek-cidarli-akaryakit-depolama-tanki'),
    name: text('Single-wall fuel storage tank', 'Tek cidarlı akaryakıt depolama tankı'),
    summary: text(
      'Single-wall tank for on-site fuel storage.',
      'Sahada akaryakıt depolamak için tek cidarlı tank.',
    ),
    specs: [spec('Tank construction', 'Tank yapısı', 'Single-wall'), ...storageTankSpecs],
    description: text(
      'A single-wall tank for stationary fuel storage. Share the site layout and any separate containment provisions when requesting a quote.',
      'Sabit akaryakıt depolaması için tek cidarlı tank. Teklif isterken saha yerleşimini ve ayrı ikincil muhafaza düzenini paylaşın.',
    ),
    applications: text(
      [
        'Fuel type and required storage capacity',
        'Installation location and available space',
        'Site containment and connection requirements',
      ],
      [
        'Yakıt türü ve depolama kapasitesi',
        'Kurulum yeri ve kullanılabilir alan',
        'İkincil muhafaza ve bağlantı gereksinimleri',
      ],
    ),
  },
  {
    id: 'double-wall-fuel-storage-tank',
    slug: text('double-wall-fuel-storage-tank', 'cift-cidarli-akaryakit-depolama-tanki'),
    name: text('Double-wall fuel storage tank', 'Çift cidarlı akaryakıt depolama tankı'),
    summary: text(
      'Double-wall tank for on-site fuel storage.',
      'Sahada akaryakıt depolamak için çift cidarlı tank.',
    ),
    specs: [spec('Tank construction', 'Tank yapısı', 'Double-wall'), ...storageTankSpecs],
    description: text(
      'A stationary fuel storage tank with double-wall construction. Include your containment and monitoring requirements in the enquiry.',
      'Çift cidarlı sabit akaryakıt depolama tankı. Teklifte ikincil muhafaza ve izleme gereksinimlerini belirtin.',
    ),
    applications: text(
      [
        'Fuel type and required storage capacity',
        'Installation location and available space',
        'Containment, monitoring and connection requirements',
      ],
      [
        'Yakıt türü ve depolama kapasitesi',
        'Kurulum yeri ve kullanılabilir alan',
        'İkincil muhafaza, izleme ve bağlantı gereksinimleri',
      ],
    ),
  },
].map<Machine>((product, index) => ({
  ...product,
  catalogueOrder: index + 1,
  categoryId: fuelCategoryId,
  model: product.name.en,
  kind: 'new',
  status: 'available',
  source: 'Catalogue listing',
  images: galleries[product.id] ?? [],
  sample: true,
  technicalReview: 'pending',
  published: ['en'],
  seoTitle: { en: product.name.en },
  seoDescription: { en: product.description.en },
  seoApproval: { en: 'pending' },
}));
