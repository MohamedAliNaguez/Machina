import { frenchFamilyNames } from './french-copy';
import type { CategoryAnswer } from '../lib/types';

export interface FrenchFamily {
  slug: string;
  name: string;
  /** Search result title and description. */
  title: string;
  description: string;
  heading: string;
  introduction: string;
  /** Advice that the English page shows for the cement bulker and compressor families. */
  selection?: { heading: string; text: string; linkText: string };
  /** The question that the English page answers after its products. */
  answer?: CategoryAnswer;
  sections: { heading: string; text: string }[];
  questions: { question: string; answer: string }[];
  requirements: string[];
}

/** Use French spacing without having to type invisible characters in the copy below. */
export const frenchSpacing = (text: string) =>
  text
    .replace(/ (?=[:;?!»%])/g, '\u00a0')
    .replace(/« /g, '«\u00a0')
    .replace(/(?<=\d) (?=\d{3}(?!\d))/g, '\u202f')
    .replace(
      /(?<=\d) (?=(?:t|m³|m²|mm|cm|m|kW|kWh|kg|km|L|tonnes|min|minutes|h|heures|mois|bar|MPa|kPa|psi|€|ch|jours|ans|essieux|trémies)(?![\p{L}\d]))/gu,
      '\u00a0',
    );

function spaced<T>(value: T): T {
  if (typeof value === 'string') return frenchSpacing(value) as T;
  if (Array.isArray(value)) return value.map(spaced) as T;
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, key === 'slug' ? item : spaced(item)]),
    ) as T;
  return value;
}

export const frenchFamilies: Record<string, FrenchFamily> = spaced({
  'cement-bulker': {
    slug: 'citernes-a-ciment',
    name: frenchFamilyNames['cement-bulker'],
    title: 'Citernes à ciment : semi-remorques types V et W',
    description:
      'Comparez les semi-remorques citernes à ciment de type V et W : volume, trémies et raccordement au silo. Demandez un devis pour le transport en vrac.',
    heading: 'Citernes à ciment et semi-remorques pour ciment en vrac',
    introduction:
      'Une citerne à ciment est une semi-remorque qui transporte le ciment en poudre, en vrac. Lors du dépotage pneumatique, l’air comprimé aide la poudre à s’écouler dans un flexible jusqu’au silo de réception.',
    selection: {
      heading: 'Comparer les citernes à ciment de type V et de type W',
      text: 'Le type V correspond à une citerne à une seule trémie. Étudiez le type W si vous devez comparer plusieurs nombres de trémies ou positions de sortie. Dimensionnez la citerne selon la charge utile possible avec votre tracteur et sur vos trajets. Vérifiez ensuite la sortie, la longueur du flexible et le raccordement au silo avant de choisir un compresseur.',
      linkText: 'Comparer les compresseurs pour citernes à ciment',
    },
    answer: {
      question: 'Qu’est-ce qu’une citerne à ciment ?',
      paragraphs: [
        'Une citerne à ciment est une semi-remorque à cuve fermée qui transporte le ciment en poudre, sans sacs. Tirée par un tracteur routier, elle est aussi appelée semi-remorque citerne pour ciment en vrac.',
        'Sur le site de livraison, un flexible relie la citerne au silo de réception. L’air fourni par un compresseur met la cuve sous pression, fluidise la poudre et la transporte dans le flexible jusqu’au silo. C’est le dépotage pneumatique.',
        'Les citernes à ciment se distinguent surtout par le volume de la cuve et par le nombre de trémies de dépotage, les sorties en forme d’entonnoir situées sous la cuve. Le type V a une seule trémie. Le type W est proposé avec différents nombres de trémies.',
      ],
    },
    sections: [
      {
        heading: 'Usage et véhicule',
        text: 'Indiquez le type de ciment transporté, le trajet prévu et le site de réception. Précisez le tracteur, l’attelage, les essieux souhaités et les documents exigés pour le véhicule dans le pays de destination. Demandez à l’équipe commerciale de confirmer par écrit la configuration proposée.',
      },
      {
        heading: 'Chargement, dépotage et contenu du devis',
        text: 'Décrivez vos installations de chargement et de dépotage, le parcours du flexible et le raccord du silo. Demandez la liste précise des équipements inclus, des options, des documents et des exclusions. Faites vérifier les besoins en air comprimé et en énergie sur votre installation réelle, sans supposer que tout est compatible.',
      },
    ],
    questions: [
      {
        question: 'Quelles informations fournir pour obtenir un devis ?',
        answer:
          'Le matériau, la charge utile ou le volume visé, le tracteur, la destination, les conditions de chargement et de dépotage, ainsi que les prestations attendues dans le devis.',
      },
    ],
    requirements: [
      'Matériau à transporter',
      'Capacité souhaitée',
      'Système de dépotage',
      'Pression de service et raccords',
    ],
  },
  'lpg-catalog': {
    slug: 'citernes-reservoirs-gpl',
    name: frenchFamilyNames['lpg-catalog'],
    title: 'Citernes GPL, réservoirs, skids et vaporiseurs',
    description:
      'Comparez les réservoirs de stockage GPL, semi-remorques citernes, camions-citernes, skids de remplissage de bouteilles et vaporiseurs selon l’usage.',
    heading: 'Citernes GPL, réservoirs de stockage et skids de remplissage',
    introduction:
      'Comparez les réservoirs de stockage GPL pour dépôts et petits sites, ainsi que les équipements de transport, de remplissage et de vaporisation du GPL.',
    sections: [
      {
        heading: 'Définir l’usage prévu',
        text: 'Précisez s’il s’agit de transporter le GPL, de le stocker sur site ou de remplir des bouteilles ou des véhicules. Indiquez le pays de destination, le produit et la capacité ou le débit nécessaires. Joignez les plans de raccordement disponibles. L’étude propre au site et les exigences applicables doivent être confirmées par des spécialistes qualifiés.',
      },
      {
        heading: 'Comparer l’ensemble du système',
        text: 'Demandez quels équipements sont inclus : réservoir, pompe, comptage, remplissage et commande. Précisez les besoins en énergie et désignez les responsables des travaux sur site, de la mise en service, du contrôle et des documents. La photo d’un produit ne prouve pas un agrément ou une certification.',
      },
    ],
    questions: [
      {
        question: 'Un même devis peut-il couvrir tous les usages du GPL ?',
        answer:
          'Non. L’usage, les exigences du pays de destination et les raccordements doivent être vérifiés pour chaque projet. Demandez une offre propre au vôtre, avec les documents correspondants.',
      },
    ],
    requirements: [
      'Usage prévu',
      'Configuration du produit',
      'Capacité nécessaire',
      'Documents techniques approuvés',
    ],
  },
  compressors: {
    slug: 'compresseurs-citerne-ciment',
    name: frenchFamilyNames.compressors,
    title: 'Compresseurs pour citernes à ciment',
    description:
      'Comparez les compresseurs électriques et diesel BNB 72 et BNB 102 pour le dépotage de citernes à ciment : débit d’air, pression et encombrement.',
    heading: 'Compresseurs pour citernes à ciment',
    introduction:
      'Comparez les compresseurs BNB électriques et diesel pour le dépotage pneumatique du ciment. Choisissez l’entraînement selon l’énergie disponible au point de dépotage, puis dimensionnez l’ensemble selon le débit d’air et la pression nécessaires.',
    selection: {
      heading: 'Choisir entre compresseur électrique et diesel',
      text: 'Privilégiez l’entraînement électrique si le point de dépotage dispose d’une alimentation adaptée. Sinon, étudiez la version diesel. Pour un même entraînement, le débit d’air publié du BNB 102 est supérieur à celui du BNB 72. Demandez le débit réellement fourni à votre pression de service, avec la sortie de votre citerne, la longueur du flexible, la hauteur et le raccordement de votre silo.',
      linkText: 'Comparer les citernes à ciment de type V et de type W',
    },
    sections: [
      {
        heading: 'Vérifier le besoin en air avant de choisir',
        text: 'Fournissez les caractéristiques des équipements raccordés et indiquez ceux qui fonctionnent en même temps. Précisez la qualité d’air requise et les réservoirs, traitements ou réseaux existants. Demandez les performances dans vos conditions de service, avec les unités et les conditions de référence.',
      },
      {
        heading: 'Installation et exploitation',
        text: 'Pour un compresseur électrique, indiquez l’alimentation disponible et le lieu d’installation. Pour un modèle diesel, décrivez les besoins de mobilité, le carburant et les contraintes du site. Dans les deux cas, demandez l’entretien prévu, les accès nécessaires et les équipements inclus dans le devis.',
      },
    ],
    questions: [
      {
        question: 'La puissance du moteur suffit-elle pour choisir un compresseur ?',
        answer:
          'Non. Le débit d’air, la pression, le rythme d’utilisation et les conditions de service doivent être étudiés ensemble. Demandez une sélection documentée pour votre usage.',
      },
    ],
    requirements: [
      'Pression de service nécessaire',
      'Débit d’air nécessaire',
      'Type d’entraînement',
      'Alimentation et conditions d’utilisation',
    ],
  },
  mixers: {
    slug: 'camions-malaxeurs-beton',
    name: frenchFamilyNames.mixers,
    title: 'Camions malaxeurs et toupies à béton',
    description:
      'Comparez les camions malaxeurs à béton standard, allégés, pour tunnel, sur mesure ou sur semi-remorque : capacité du tambour, châssis et déversement.',
    heading: 'Camions malaxeurs et toupies à béton',
    introduction:
      'Comparez les camions malaxeurs, aussi appelés toupies à béton, selon le volume livré, la charge utile du châssis et l’accès au chantier. Choisissez entre les versions voie humide, standard, allégée, semi-remorque, à profil bas ou sur mesure.',
    sections: [
      {
        heading: 'Châssis et capacité',
        text: 'Indiquez la marque, le modèle, l’empattement et la configuration des essieux du châssis, avec les plans disponibles. Demandez au fournisseur de distinguer le volume utile de béton du volume géométrique du tambour, et de préciser par écrit le montage et les poids retenus.',
      },
      {
        heading: 'Livraison du béton et équipements inclus',
        text: 'Décrivez les distances de livraison habituelles et l’accès au chantier. Faites confirmer l’entraînement, le circuit d’eau, les commandes et les goulottes de déversement, ainsi que le responsable du montage sur le châssis. Demandez les notices d’utilisation et d’entretien de la configuration réellement livrée.',
      },
    ],
    questions: [
      {
        question: 'Faut-il confirmer le châssis avant de commander ?',
        answer:
          'Oui. Communiquez les caractéristiques exactes du châssis et faites confirmer l’ensemble, y compris le montage et les exigences du pays de destination.',
      },
    ],
    requirements: [
      'Matériau à malaxer',
      'Volume de malaxage nécessaire',
      'Système de malaxage',
      'Entraînement et commandes',
    ],
  },
  silos: {
    slug: 'silos-a-ciment',
    name: frenchFamilyNames.silos,
    title: 'Silos à ciment de 25 à 3 000 tonnes',
    description:
      'Comparez sept groupes de silos à ciment, de 25 à 3 000 tonnes : stockage utile, remplissage, vidange et place disponible. Demandez un devis.',
    heading: 'Silos à ciment',
    introduction:
      'Comparez des solutions de stockage du ciment de 25 à 3 000 tonnes. Partez de votre consommation, du rythme des livraisons et de la réserve souhaitée, puis vérifiez l’implantation sur votre site et le raccordement à votre centrale à béton.',
    sections: [
      {
        heading: 'Capacité et remplissage du silo',
        text: 'Indiquez le matériau et les données de son fournisseur, le stockage utile visé et les livraisons prévues. Décrivez l’arrivée et la sortie du ciment, y compris les raccords et les équipements situés en aval. Demandez comment la capacité est définie dans l’offre et sur quelles hypothèses elle repose.',
      },
      {
        heading: 'Site et répartition des responsabilités',
        text: 'Précisez le lieu, la surface au sol, la hauteur maximale et les accès pour la livraison et le montage. Les fondations, la structure, l’instrumentation et les protections au remplissage demandent une étude propre au projet. Demandez qui fournit chaque élément, les notes de calcul, le montage et le contrôle.',
      },
    ],
    questions: [
      {
        question: 'La capacité nominale suffit-elle pour choisir un silo à ciment ?',
        answer:
          'Non. Vérifiez aussi le matériau, la définition du stockage utile, les raccords de remplissage et de vidange, les conditions du site et la répartition des études.',
      },
      {
        question: 'Ces silos conviennent-ils à d’autres matériaux que le ciment ?',
        answer:
          'Ce catalogue concerne le ciment et les matériaux en vrac dont l’usage a été confirmé. Pour tout autre matériau, demandez une étude séparée.',
      },
    ],
    requirements: [
      'Matériau à stocker',
      'Capacité de stockage nécessaire',
      'Mode de remplissage et de vidange',
      'Place disponible et plan du site',
    ],
  },
  'fuel-tankers-and-storage': {
    slug: 'citernes-cuves-carburant',
    name: frenchFamilyNames['fuel-tankers-and-storage'],
    title: 'Semi-remorques citernes et cuves à carburant',
    description:
      'Comparez les semi-remorques citernes à carburant et les cuves à carburant simple ou double paroi pour le transport en vrac et le stockage sur site.',
    heading: 'Semi-remorques citernes et cuves à carburant',
    introduction:
      'Choisissez une semi-remorque citerne pour livrer du carburant en vrac ou une cuve fixe pour le stocker sur site. Comparez les cuves simple paroi et double paroi selon les exigences de rétention et de surveillance de votre site.',
    sections: [
      {
        heading: 'Transport et stockage du carburant',
        text: 'Pour le transport, indiquez le carburant, la charge utile et le mode de chargement. Pour le stockage, précisez le carburant, la capacité et le lieu d’installation.',
      },
    ],
    questions: [
      {
        question: 'Cuve à carburant simple ou double paroi : laquelle demander ?',
        answer:
          'Indiquez les contraintes du site et vos exigences de rétention, afin que le devis porte sur le type de cuve adapté.',
      },
    ],
    requirements: [],
  },
});

/** Names and card summaries for every product in the English catalogue. */
export const frenchProducts: Record<string, { name: string; summary: string }> = spaced({
  'v-type-silobas': {
    name: 'Citerne à ciment type V',
    summary:
      'Citerne à ciment type V de 30, 34 ou 37 m³ pour le dépotage pneumatique vers un silo.',
  },
  'w-type-silobas': {
    name: 'Citerne à ciment type W',
    summary:
      'Semi-remorque citerne à ciment pour comparer plusieurs configurations de trémies et de sorties.',
  },
  'bnb-72-d': {
    name: 'Compresseur diesel BNB 72-D',
    summary:
      'Compresseur diesel pour dépoter le ciment lorsque le site n’a pas d’alimentation électrique adaptée.',
  },
  'bnb-72-e': {
    name: 'Compresseur électrique BNB 72-E',
    summary: 'Compresseur électrique pour le dépotage pneumatique des citernes à ciment.',
  },
  'bnb-102-diesel': {
    name: 'Compresseur diesel BNB 102-D',
    summary:
      'Compresseur diesel pour le dépotage du ciment, avec un débit d’air publié supérieur à celui du BNB 72-D.',
  },
  'bnb-102-electric': {
    name: 'Compresseur électrique BNB 102-E',
    summary:
      'Compresseur électrique pour le dépotage du ciment, avec un débit d’air publié supérieur à celui du BNB 72-E.',
  },
  'silos-25-30-50': {
    name: 'Silos à ciment 25 / 30 / 50 t',
    summary: 'Silos à ciment d’une capacité de 25, 30 et 50 tonnes.',
  },
  'silos-75-100-125': {
    name: 'Silos à ciment 75 / 100 / 125 t',
    summary:
      'Silos de 75, 100 et 125 tonnes pour équilibrer rythme des livraisons et réserve de ciment.',
  },
  'silos-150-200-250': {
    name: 'Silos à ciment 150 / 200 / 250 t',
    summary:
      'Silos de 150, 200 et 250 tonnes pour étudier ensemble le stockage et l’implantation sur le site.',
  },
  'silos-300-500': {
    name: 'Silos à ciment 300 / 500 t',
    summary:
      'Silos de 300 et 500 tonnes lorsque la réception du ciment et l’alimentation de la centrale déterminent l’implantation.',
  },
  'silos-500-1000': {
    name: 'Silos à ciment 1 000 t',
    summary:
      'Silos de 1 000 tonnes pour prévoir ensemble la capacité de stockage et le montage sur site.',
  },
  'silos-1000-2000': {
    name: 'Silos à ciment 2 000 t',
    summary:
      'Silos de 2 000 tonnes pour comparer un silo unique à un stockage réparti entre plusieurs silos.',
  },
  'silos-2000-2500-3000': {
    name: 'Silos à ciment 2 500 / 3 000 t',
    summary: 'Silos de 2 500 et 3 000 tonnes pour organiser le stockage à l’échelle du site.',
  },
  'wet-system': {
    name: 'Camion malaxeur à béton voie humide',
    summary:
      'Pour le béton mélangé à l’eau en centrale et maintenu en agitation pendant le trajet.',
  },
  lightweight: {
    name: 'Camion malaxeur à béton allégé',
    summary: 'Pour les projets où le poids du malaxeur limite la charge de béton sur le châssis.',
  },
  'standard-concrete-mixer': {
    name: 'Camion malaxeur à béton standard',
    summary:
      'Pour les flottes qui veulent le même châssis, le même entraînement et le même système de déversement.',
  },
  'semi-trailer-mixer': {
    name: 'Semi-remorque malaxeur à béton',
    summary: 'Malaxeur à béton sur châssis de semi-remorque, à atteler à un tracteur routier.',
  },
  'tunnel-mixer': {
    name: 'Malaxeur à béton pour tunnel',
    summary: 'Malaxeur à béton à profil bas pour les tunnels et les chantiers à hauteur limitée.',
  },
  'custom-mixer': {
    name: 'Malaxeur à béton sur mesure',
    summary:
      'Pour les projets qui imposent un châssis, un montage, un entraînement ou un déversement particulier.',
  },
  'lpg-dispenser-skid-system': {
    name: 'Skid GPL avec distributeur',
    summary:
      'Pour ravitailler des véhicules ou remplir des bouteilles à l’aide d’un distributeur avec compteur.',
  },
  'lpg-scale-skid-system': {
    name: 'Skid GPL avec bascule pour bouteilles',
    summary:
      'Pour remplir chaque bouteille de GPL jusqu’à un poids cible, contrôlé par une bascule.',
  },
  'lpg-semi-trailer': {
    name: 'Semi-remorque citerne GPL',
    summary: 'Pour le transport de GPL en vrac entre les dépôts et les sites de réception.',
  },
  'lpg-bobtail': {
    name: 'Camion-citerne GPL',
    summary:
      'Citerne GPL montée sur camion porteur pour la distribution locale et les livraisons aux clients.',
  },
  'lpg-bulk-storage-tank': {
    name: 'Réservoir de stockage GPL grande capacité',
    summary: 'Réservoir GPL fixe pour les dépôts et les sites livrés en vrac.',
  },
  'lpg-domestic-tank': {
    name: 'Citerne GPL domestique',
    summary: 'Citerne GPL fixe pour les habitations et les petits sites professionnels.',
  },
  'lpg-vaporiser': {
    name: 'Vaporiseur GPL',
    summary: 'Vaporiseur vertical qui transforme le GPL liquide en gaz.',
  },
  'fuel-tanker-trailer': {
    name: 'Semi-remorque citerne à carburant',
    summary: 'Pour livrer du carburant en vrac entre les terminaux et les sites de réception.',
  },
  'single-wall-fuel-storage-tank': {
    name: 'Cuve à carburant simple paroi',
    summary:
      'Cuve fixe en acier pour les sites qui prévoient une rétention séparée lorsqu’elle est exigée.',
  },
  'double-wall-fuel-storage-tank': {
    name: 'Cuve à carburant double paroi',
    summary:
      'Cuve fixe en acier à deux parois, avec un espace intermédiaire pour la détection des fuites.',
  },
});

export const frenchLpgGroups: Record<string, string> = {
  storage: 'Réservoirs de stockage GPL',
  transport: 'Transport du GPL',
  filling: 'Remplissage de GPL',
  vaporisation: 'Vaporisation du GPL',
};

export const frenchLpgStorage = {
  summary:
    'Comparez les réservoirs grande capacité, pour les dépôts et sites professionnels livrés en vrac, et les citernes domestiques, pour les habitations et les petits sites professionnels. Pour un devis, indiquez votre consommation de GPL, l’intervalle entre les livraisons, le pays d’installation et la place disponible.',
  quotes: {
    'lpg-bulk-storage-tank': 'Demander un devis pour un réservoir GPL grande capacité',
    'lpg-domestic-tank': 'Demander un devis pour une citerne GPL domestique',
  } as Partial<Record<string, string>>,
};
