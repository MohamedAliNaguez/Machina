/** French equipment family names, keyed by catalogue family. Every family needs an entry. */
export const frenchFamilyNames: Record<string, string> = {
  'cement-bulker': 'Citernes pour ciment en vrac',
  'lpg-catalog': 'Équipements pour GPL',
  compressors: 'Compresseurs',
  mixers: 'Camions malaxeurs à béton',
  silos: 'Silos',
  'fuel-tankers-and-storage': 'Citernes routières et cuves à carburant',
};

/** Guide headings, also used by the enquiry form. Without one, the form shows the family instead. */
export const frenchGuideTitles: Record<string, string> = {
  'guide-cement-bulker-enquiry':
    'Acheter une citerne à ciment : charge utile, configuration et demande de devis',
  'guide-cement-bulker-types': 'Citerne à ciment type V ou type W : comment choisir',
  'guide-cement-silo-capacity':
    'Capacité d’un silo à ciment : calcul du stock, des livraisons et du volume',
  'guide-cement-bulker-unloading':
    'Déchargement des citernes à ciment : choix du compresseur, débit et coûts d’exploitation',
};

/** What French links to a guide say. */
export const frenchGuideLinks: Record<string, string> = {
  'guide-cement-bulker-unloading':
    'Guide du dépotage des citernes à ciment et du choix du compresseur',
  'guide-cement-bulker-enquiry': 'Liste des informations pour un devis de citerne à ciment',
  'guide-cement-bulker-types': 'Citerne à ciment type V ou type W : comment choisir',
  'guide-cement-silo-capacity': 'Guide de choix de la capacité d’un silo à ciment',
};
