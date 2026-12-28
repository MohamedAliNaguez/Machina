// The owner confirmed on 28 December 2026 that TECHNICSAN can quote all of these figures.
// They do not establish the ratings or compliance of the photographed unit.
// Internal source: https://www.okt-trailer.com/w-tipi-yatay-silobas-semi-treyler

export const wTypeReferenceGroups = [
  {
    title: { en: 'Capacity and dimensions', tr: 'Kapasite ve ölçüler' },
    rows: [
      ['Geometric volume options', 'Geometrik hacim seçenekleri', '31, 34, 37, 40, 50, 56, 60 m³'],
      ['Discharge hoppers', 'Sevk hunisi', '1–5'],
      ['Maximum width', 'Azami genişlik', '2 550 mm'],
      ['Maximum height', 'Azami yükseklik', '3 850 mm'],
      ['Axle spacing', 'Dingil aralığı', '1 300–1 400 mm'],
      ['Kingpin height', 'Kingpin yüksekliği', '1 250–1 350 mm'],
      ['Unladen weight', 'Boş ağırlık', '4 300–8 350 kg'],
    ],
  },
  {
    title: { en: 'Vessel and discharge system', tr: 'Gövde ve boşaltma sistemi' },
    rows: [
      [
        'Vessel material options',
        'Gövde malzemesi seçenekleri',
        {
          en: 'Aluminium alloy, carbon steel or stainless steel',
          tr: 'Alüminyum alaşımı, karbon çeliği veya paslanmaz çelik',
        },
      ],
      [
        'Example bulk materials',
        'Örnek dökme malzemeler',
        { en: 'Cement, calcite and silica sand', tr: 'Çimento, kalsit ve silis kumu' },
      ],
      ['Operating temperature', 'İşletme sıcaklığı', { en: '−40 to +80 °C', tr: '−40 ile +80 °C' }],
      ['Operating pressure', 'İşletme basıncı', '2 bar'],
      ['Test pressure', 'Test basıncı', '3 bar'],
      ['Filling', 'Dolum', { en: 'Top loading through manholes', tr: 'Menhollerden üstten dolum' }],
      [
        'Vessel outlet and discharge line',
        'Gövde çıkışı ve boşaltma hattı',
        {
          en: 'DN 800 vessel outlet flange, DN 200 hopper and piping, rear or left-side discharge',
          tr: 'DN 800 gövde çıkış flanşı, DN 200 sevk hunisi ve borulama, arka veya sol yandan boşaltma',
        },
      ],
      [
        'Discharge equipment',
        'Boşaltma donanımı',
        {
          en: 'Pneumatic valves, camlock service covers, pressure gauges and a relief valve',
          tr: 'Pnömatik vanalar, kamloklu servis kapakları, manometreler ve emniyet valfi',
        },
      ],
      [
        'Compressor',
        'Kompresör',
        {
          en: 'Optional, with a vibration-isolated mount',
          tr: 'Titreşim sönümlemeli bağlantı platformuyla opsiyonel',
        },
      ],
    ],
  },
  {
    title: { en: 'Chassis and running gear', tr: 'Şasi ve yürüyen aksam' },
    rows: [
      [
        'Chassis',
        'Şasi',
        {
          en: 'Welded monobloc chassis with T-section profiles',
          tr: 'T profilli kaynaklı monoblok şasi',
        },
      ],
      ['Kingpin options', 'Kingpin seçenekleri', '2″ / 3.5″'],
      ['Axle rating', 'Dingil kapasitesi', { en: '9–12 t per axle', tr: 'Dingil başına 9–12 t' }],
      [
        'Suspension and brakes',
        'Süspansiyon ve frenler',
        {
          en: 'Mechanical or air suspension, drum or disc brakes, EBS/ABS',
          tr: 'Mekanik veya havalı süspansiyon, kampana veya disk fren, EBS/ABS',
        },
      ],
      [
        'Landing legs',
        'Destek ayakları',
        {
          en: 'Two-speed, 25 t dynamic and 50 t static per leg',
          tr: 'İki hızlı, ayak başına 25 t dinamik ve 50 t statik',
        },
      ],
      ['Rim sizes', 'Jant ölçüleri', '14.00 / 11.75 / 9.00 × 22.5'],
      [
        'Paint system',
        'Boya sistemi',
        {
          en: 'At least two epoxy primer coats and two acrylic finish coats',
          tr: 'En az iki kat epoksi astar ve iki kat akrilik son kat',
        },
      ],
    ],
  },
] as const;
