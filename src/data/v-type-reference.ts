export const vTypeReferenceUrl = 'https://www.okt-trailer.com/v-tipi-yatay-silobas-semi-treyler';

export const vTypeReferenceGroups = [
  {
    title: { en: 'Capacity and dimensions', tr: 'Kapasite ve ölçüler' },
    rows: [
      ['Geometric volume options', 'Geometrik hacim seçenekleri', '30, 34, 37 m³'],
      ['Discharge hoppers', 'Sevk hunisi', '1'],
      ['Maximum width', 'Azami genişlik', '2 550 mm'],
      ['Maximum height', 'Azami yükseklik', '3 850 mm'],
      ['Axle spacing', 'Dingil aralığı', '1 300–1 400 mm'],
      ['Kingpin height', 'Kingpin yüksekliği', '1 250–1 350 mm'],
      ['Unladen weight', 'Boş ağırlık', '6 700–8 000 kg'],
    ],
  },
  {
    title: { en: 'Vessel and discharge system', tr: 'Gövde ve boşaltma sistemi' },
    rows: [
      ['Vessel material', 'Gövde malzemesi', { en: 'Carbon steel', tr: 'Karbon çeliği' }],
      ['Design basis listed by OKT', 'OKT’nin belirttiği tasarım standardı', 'AD 2000'],
      ['Operating temperature', 'İşletme sıcaklığı', { en: '−40 to +80 °C', tr: '−40 ile +80 °C' }],
      ['Operating pressure', 'İşletme basıncı', '2 bar'],
      ['Test pressure', 'Test basıncı', '3 bar'],
      ['Filling', 'Dolum', { en: 'Top loading through manholes', tr: 'Menhollerden üstten dolum' }],
      [
        'Discharge line',
        'Boşaltma hattı',
        {
          en: 'DN 200, with rear or left-side outlet options',
          tr: 'DN 200, arka veya sol yan çıkış seçeneği',
        },
      ],
      [
        'Discharge equipment',
        'Boşaltma donanımı',
        {
          en: 'Pneumatic discharge valve, camlock service cover, gauges and relief valve',
          tr: 'Pnömatik boşaltma vanası, kamloklu servis kapağı, manometreler ve emniyet valfi',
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
        { en: 'Welded steel monobloc chassis', tr: 'Kaynaklı çelik monoblok şasi' },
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
      ['Rim sizes', 'Jant ölçüleri', '11.75 / 9.00 × 22.5'],
      [
        'Tyre options',
        'Lastik seçenekleri',
        {
          en: '385/65 R22.5 single or 315/80 R22.5 dual',
          tr: '385/65 R22.5 tek veya 315/80 R22.5 çift',
        },
      ],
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
