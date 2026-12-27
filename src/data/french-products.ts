import { frenchSpacing } from './french-catalogue';

export interface FrenchPage {
  slug: string;
  /** Search result title and description. */
  title: string;
  description: string;
}
const page = (slug: string, title: string, description: string): FrenchPage => ({
  slug,
  title: frenchSpacing(title),
  description: frenchSpacing(description),
});

/** French product pages. Names and card summaries are in french-catalogue.ts. Keep slugs stable. */
export const frenchProductPages: Partial<Record<string, FrenchPage>> = {
  'v-type-silobas': page(
    'citerne-a-ciment-type-v',
    'Citerne à ciment type V de 30, 34 ou 37 m³',
    'Comparez les semi-remorques citernes à ciment type V de 30, 34 et 37 m³ pour le dépotage pneumatique. Précisez charge utile et raccord du silo pour un devis.',
  ),
  'w-type-silobas': page(
    'citerne-a-ciment-type-w',
    'Citerne à ciment type W de 31 à 60 m³',
    'Comparez les semi-remorques citernes à ciment type W de 31 à 60 m³, avec une à cinq trémies : matériaux de la cuve, charges à l’essieu et sorties.',
  ),
  'bnb-72-d': page(
    'compresseur-diesel-bnb-72-d',
    'Compresseur diesel BNB 72-D pour citerne à ciment',
    'Compresseur diesel BNB 72-D pour dépoter le ciment sans alimentation électrique : pression de service, poids installé et dimensions du châssis.',
  ),
  'bnb-72-e': page(
    'compresseur-electrique-bnb-72-e',
    'Compresseur électrique BNB 72-E pour ciment',
    'Demandez un devis pour le compresseur électrique BNB 72-E de citerne à ciment. Vérifiez pression, débit d’air, alimentation électrique et montage.',
  ),
  'bnb-102-diesel': page(
    'compresseur-diesel-bnb-102-d',
    'Compresseur diesel BNB 102-D pour citerne à ciment',
    'Compresseur diesel BNB 102-D pour le dépotage du ciment : consultez le débit d’air publié, la pression de service et les exigences d’installation.',
  ),
  'bnb-102-electric': page(
    'compresseur-electrique-bnb-102-e',
    'Compresseur électrique BNB 102-E pour ciment',
    'Compresseur électrique BNB 102-E pour le dépotage pneumatique du ciment : moteur de 22 kW, débit d’air publié et alimentation électrique du site.',
  ),
  'silos-25-30-50': page(
    'silos-a-ciment-25-30-50-tonnes',
    'Silos à ciment de 25, 30 et 50 tonnes',
    'Comparez les silos à ciment de 25, 30 et 50 tonnes : stock utilisable, place disponible sur le site, raccords de remplissage et hauteur sous la sortie.',
  ),
  'silos-75-100-125': page(
    'silos-a-ciment-75-100-125-tonnes',
    'Silos à ciment de 75, 100 et 125 tonnes',
    'Comparez les silos à ciment de 75, 100 et 125 tonnes selon la taille des livraisons, le stock de réserve, la capacité utile et l’emprise au sol.',
  ),
  'silos-150-200-250': page(
    'silos-a-ciment-150-200-250-tonnes',
    'Silos à ciment de 150, 200 et 250 tonnes',
    'Comparez les silos à ciment de 150, 200 et 250 tonnes : stockage par type de ciment, implantation des silos et raccordement à la centrale à béton.',
  ),
  'silos-300-500': page(
    'silos-a-ciment-300-500-tonnes',
    'Silos à ciment de 300 et 500 tonnes',
    'Comparez les silos à ciment de 300 et 500 tonnes selon le stockage utile, le rythme des livraisons, le débit d’extraction et l’alimentation de la centrale.',
  ),
  'silos-500-1000': page(
    'silo-a-ciment-1000-tonnes',
    'Silo à ciment de 1 000 tonnes',
    'Silo à ciment de 1 000 tonnes : prévoyez le stockage utile, la livraison et le montage du silo, les fondations et les raccordements à la centrale.',
  ),
  'silos-1000-2000': page(
    'silo-a-ciment-2000-tonnes',
    'Silo à ciment de 2 000 tonnes',
    'Comparez un silo à ciment de 2 000 tonnes à une implantation à plusieurs silos : séparation des stocks, transferts simultanés et installation.',
  ),
  'silos-2000-2500-3000': page(
    'silos-a-ciment-2500-3000-tonnes',
    'Silos à ciment de 2 500 et 3 000 tonnes',
    'Comparez les silos à ciment de 2 500 et 3 000 tonnes : stock par silo, débit d’alimentation de la centrale, ordre de montage et phases du projet.',
  ),
  'wet-system': page(
    'camion-malaxeur-beton-voie-humide',
    'Camion malaxeur à béton voie humide',
    'Camion toupie voie humide pour béton prêt à l’emploi : comparez la capacité nominale et le volume géométrique de la cuve, puis vérifiez le châssis.',
  ),
  lightweight: page(
    'camion-malaxeur-beton-allege',
    'Camion malaxeur à béton allégé',
    'Comparez un camion malaxeur à béton allégé à votre remplissage nominal : poids du malaxeur monté, tare complète du camion et charges à l’essieu admises.',
  ),
  'standard-concrete-mixer': page(
    'camion-malaxeur-beton-standard',
    'Camion malaxeur à béton standard',
    'Camion malaxeur standard pour vos commandes de flotte : capacité de la cuve, montage, entraînement hydraulique et goulottes selon le châssis choisi.',
  ),
  'semi-trailer-mixer': page(
    'semi-remorque-malaxeur-beton',
    'Semi-remorque malaxeur à béton',
    'Comparez les semi-remorques malaxeurs à béton : capacité nominale de la cuve, tare complète, charge au pivot d’attelage et entraînement par le tracteur.',
  ),
  'tunnel-mixer': page(
    'malaxeur-beton-tunnel',
    'Malaxeur à béton à profil bas pour tunnel',
    'Malaxeur à béton à profil bas pour tunnels et chantiers étroits : vérifiez la hauteur de circulation, la hauteur de chargement et la zone de déversement.',
  ),
  'custom-mixer': page(
    'malaxeur-beton-sur-mesure',
    'Malaxeur à béton sur mesure',
    'Définissez un malaxeur à béton sur mesure selon le volume par gâchée, le châssis ou le bâti, l’entraînement, la hauteur de chargement et le déversement.',
  ),
  'lpg-dispenser-skid-system': page(
    'skid-gpl-distributeur',
    'Skid GPL avec distributeur et compteur',
    'Skid GPL avec distributeur pour ravitailler des véhicules ou remplir des bouteilles : réservoir, postes de distribution, type de pistolet et débit.',
  ),
  'lpg-scale-skid-system': page(
    'skid-gpl-remplissage-bouteilles-bascule',
    'Skid GPL à bascule pour remplir des bouteilles',
    'Skid GPL à bascule pour remplir les bouteilles au poids net visé : formats de bouteilles, types de robinets, système de pesage et cadence horaire.',
  ),
  'lpg-semi-trailer': page(
    'semi-remorque-citerne-gpl',
    'Semi-remorque citerne GPL de 42 à 60 m³',
    'Comparez les semi-remorques citernes GPL de 42 à 60 m³ pour les livraisons en vrac : tracteur, charge utile autorisée et équipement de transfert.',
  ),
  'lpg-bobtail': page(
    'camion-citerne-gpl-bobtail',
    'Camion-citerne GPL (bobtail) de 7 à 34 m³',
    'Comparez les camions-citernes GPL de 7 à 34 m³ : châssis porteur, entraînement de la pompe, transfert au dépôt et livraison au compteur chez le client.',
  ),
  'lpg-bulk-storage-tank': page(
    'reservoir-stockage-gpl',
    'Réservoirs de stockage GPL de 10 à 200 m³',
    'Comparez les réservoirs GPL de 10 à 200 m³, aériens ou enterrés : orientation de la cuve, stock utilisable et raccordements pour votre dépôt.',
  ),
  'lpg-domestic-tank': page(
    'citerne-gpl-domestique',
    'Citernes GPL domestiques de 1 à 10 m³',
    'Citernes GPL domestiques de 1 à 10 m³ pour habitations et petits sites professionnels : installation, accès pour la livraison et besoin en gaz.',
  ),
  'lpg-vaporiser': page(
    'vaporiseur-gpl',
    'Vaporiseur GPL vertical',
    'Choisissez un vaporiseur GPL vertical selon le débit de gaz en kg/h, la pression en aval et la source de chaleur disponible sur votre site.',
  ),
  'fuel-tanker-trailer': page(
    'semi-remorque-citerne-carburant',
    'Semi-remorque citerne à carburant',
    'Semi-remorque citerne pour la livraison de carburant en vrac : volume des compartiments, charge utile, raccords de chargement et de dépotage, tracteur.',
  ),
  'single-wall-fuel-storage-tank': page(
    'cuve-carburant-simple-paroi',
    'Cuve à carburant simple paroi en acier',
    'Comparez les cuves à carburant simple paroi en acier : volume utile, implantation, distribution et rétention séparée à prévoir sur le site.',
  ),
  'double-wall-fuel-storage-tank': page(
    'cuve-carburant-double-paroi',
    'Cuve à carburant double paroi en acier',
    'Comparez les cuves à carburant double paroi en acier : volume utile, implantation, distribution, détection des fuites et raccordement de l’alarme.',
  ),
};

/** Search text for the other French pages. Home and Contact can also be edited in Sanity. */
export const frenchPageSearch: Partial<Record<string, Omit<FrenchPage, 'slug'>>> = {
  home: {
    title: 'Catalogue d’équipements industriels',
    description:
      'Découvrez les équipements TECHNICSAN pour le transport en vrac, le stockage, le mélange et l’air comprimé.',
  },
  contact: {
    title: 'Contacter le service commercial',
    description: 'Contactez TECHNICSAN pour présenter votre projet ou demander un devis.',
  },
  machines: {
    title: 'Citernes, silos, malaxeurs et compresseurs',
    description:
      'Tous les équipements TECHNICSAN : citernes à ciment, réservoirs GPL, compresseurs, camions malaxeurs, silos à ciment et cuves à carburant.',
  },
  guides: {
    title: 'Guides de choix d’équipements industriels',
    description:
      'Guides pratiques : informations à fournir pour une citerne à ciment, choix du compresseur de dépotage et calcul de la capacité d’un silo à ciment.',
  },
  about: {
    title: 'Histoire et équipements de TECHNICSAN',
    description:
      'Découvrez l’histoire de TECHNICSAN, des compresseurs et citernes à ciment jusqu’aux équipements GPL, malaxeurs à béton et silos.',
  },
  privacy: {
    title: 'Notice de confidentialité',
    description:
      'Quelles informations TECHNICSAN recueille dans les demandes commerciales, comment elles sont utilisées et qui contacter pour vos données.',
  },
};
