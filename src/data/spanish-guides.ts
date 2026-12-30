/** English guide figures, by repository path and published Sanity path, with their Spanish versions. */
const figure = (english: string, asset: string, spanish: string) => {
  const file = `/images/guides/es/${spanish}.webp`;
  return {
    [`/images/guides/${english}.webp`]: file,
    [`/images/orvo6y9t/production/${asset}-2400x1600.webp`]: file,
  };
};

/** Uploading a new English figure to Sanity changes its asset, and the Spanish check then asks for a new one. */
export const spanishGuideFigures: Record<string, string> = {
  ...figure(
    'pneumatic-unloading-system',
    '469605df33eb7c01940a36deb3fb74779e735266',
    'sistema-descarga-neumatica-cemento',
  ),
  ...figure(
    'discharge-rate-turnaround',
    '6fe83ecb242428de488ce4d92b43c1a9aee3f9f5',
    'tiempo-descarga-cisterna-cemento',
  ),
  ...figure(
    'annual-fleet-time',
    'cca1072ba21ed5da87d21286b1f3808e67a619ac',
    'tiempo-liberado-flota-cisternas',
  ),
  ...figure(
    'silo-usable-inventory',
    'b4860bbc38387db46e6207e258fd2a565bd38eeb',
    'existencias-utiles-silo-cemento',
  ),
  ...figure(
    'silo-demand-delivery',
    '173ac44a5670542a1c8749ab6e790a4ca09c034f',
    'demanda-entrega-silo-cemento',
  ),
  ...figure(
    'silo-density-sensitivity',
    'e9b467a9086586b81fd61552da32d1f6d397c148',
    'densidad-cemento-capacidad-silo',
  ),
};
