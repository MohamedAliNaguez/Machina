import { frenchSpacing } from './french-catalogue';
import type { FrenchPage } from './french-products';

export interface FrenchGuide extends FrenchPage {
  /** French figure for each English figure, by its repository path and its published Sanity path. */
  figures: Record<string, string>;
}

/** Uploading a new English figure to Sanity changes its asset, and the French check then asks for a new one. */
const figure = (english: string, asset: string, french: string) => {
  const file = `/images/guides/fr/${french}.webp`;
  return {
    [`/images/guides/${english}.webp`]: file,
    [`/images/orvo6y9t/production/${asset}-2400x1600.webp`]: file,
  };
};

/** French guide pages. Their text is in french-guides/. Keep slugs stable. */
export const frenchGuides: Partial<Record<string, FrenchGuide>> = {
  'guide-cement-bulker-unloading': {
    slug: 'depotage-citerne-ciment-choix-compresseur',
    title: frenchSpacing('Dépotage du ciment : quel compresseur choisir ?'),
    description: frenchSpacing(
      'Dépotage pneumatique du ciment : comparez les compresseurs à la pression de service et calculez le temps de dépotage et son coût pour votre flotte.',
    ),
    figures: {
      ...figure(
        'pneumatic-unloading-system',
        '469605df33eb7c01940a36deb3fb74779e735266',
        'systeme-depotage-pneumatique-ciment',
      ),
      ...figure(
        'discharge-rate-turnaround',
        '6fe83ecb242428de488ce4d92b43c1a9aee3f9f5',
        'temps-depotage-citerne-ciment',
      ),
      ...figure(
        'annual-fleet-time',
        'cca1072ba21ed5da87d21286b1f3808e67a619ac',
        'temps-libere-flotte-citernes',
      ),
    },
  },
  'guide-cement-bulker-enquiry': {
    slug: 'acheter-citerne-a-ciment-devis',
    title: frenchSpacing('Acheter une citerne à ciment : guide et devis'),
    description: frenchSpacing(
      'Estimez la charge utile, comparez les citernes à ciment et préparez votre demande de devis : tracteur, chargement, dépotage et livraison.',
    ),
    figures: {},
  },
  'guide-cement-bulker-types': {
    slug: 'citerne-a-ciment-type-v-ou-type-w',
    title: frenchSpacing('Citerne à ciment type V ou W : comment choisir ?'),
    description: frenchSpacing(
      'Comparez les citernes à ciment type V et type W : volume, trémies, matériau et poids à vide. Voyez quand une cuve plus grande transporte plus de ciment.',
    ),
    figures: {},
  },
  'guide-cement-silo-capacity': {
    slug: 'capacite-silo-a-ciment-calcul',
    title: frenchSpacing('Capacité d’un silo à ciment en tonnes et m³ : calcul'),
    description: frenchSpacing(
      'Calculez votre consommation de ciment, planifiez les livraisons et comparez les silos, le stock utile et l’installation pour votre centrale à béton.',
    ),
    figures: {
      ...figure(
        'silo-usable-inventory',
        'b4860bbc38387db46e6207e258fd2a565bd38eeb',
        'stock-utile-silo-ciment',
      ),
      ...figure(
        'silo-demand-delivery',
        '173ac44a5670542a1c8749ab6e790a4ca09c034f',
        'stock-cible-livraison-silo',
      ),
      ...figure(
        'silo-density-sensitivity',
        'e9b467a9086586b81fd61552da32d1f6d397c148',
        'densite-ciment-capacite-silo',
      ),
    },
  },
};
