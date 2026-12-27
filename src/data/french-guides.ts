import { frenchSpacing } from './french-catalogue';

export interface FrenchGuide {
  slug: string;
  /** Search result title and description. */
  title: string;
  description: string;
  /** Images with French labels, in the order the English figures appear. */
  figures: string[];
  /**
   * Set this to the release date once the owner approves the French text. Without it the guide stays
   * in local previews: release builds leave it out and link to the English guide.
   */
  publishedAt?: string;
}

/** French guide pages. Their headings are in french-copy.ts and their text in french-guides/. */
export const frenchGuides: Partial<Record<string, FrenchGuide>> = {
  'guide-cement-bulker-unloading': {
    slug: 'depotage-citerne-ciment-choix-compresseur',
    title: frenchSpacing('Dépotage du ciment : quel compresseur choisir ?'),
    description: frenchSpacing(
      'Dépotage pneumatique du ciment : comparez les compresseurs à la pression de service et calculez le temps de dépotage et son coût pour votre flotte.',
    ),
    publishedAt: '2026-12-27',
    figures: [
      '/images/guides/fr/systeme-depotage-pneumatique-ciment.webp',
      '/images/guides/fr/temps-depotage-citerne-ciment.webp',
      '/images/guides/fr/temps-libere-flotte-citernes.webp',
    ],
  },
};
