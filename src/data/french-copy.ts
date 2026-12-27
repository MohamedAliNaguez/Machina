/** French equipment family names, keyed by catalogue family. Every family needs an entry. */
export const frenchFamilyNames: Record<string, string> = {
  'cement-bulker': 'Citernes pour ciment en vrac',
  'lpg-catalog': 'Équipements pour GPL',
  compressors: 'Compresseurs',
  mixers: 'Camions malaxeurs à béton',
  silos: 'Silos',
  'fuel-tankers-and-storage': 'Citernes routières et cuves à carburant',
};

/** Guides are published in English only. Without a title here, the form shows the family instead. */
export const frenchGuideTitles: Record<string, string> = {
  'guide-cement-bulker-unloading':
    'Déchargement des citernes à ciment : choix du compresseur, débit et coûts d’exploitation',
};
