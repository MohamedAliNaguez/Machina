import { fuelCategoryId } from '../data/fuel-products';
import { vTypeReferenceGroups } from '../data/v-type-reference';
import { wTypeReferenceGroups } from '../data/w-type-reference';
import { languages } from './languages';
import type { EnquiryLocale, Machine } from './types';

/** A row label with the specification names it may be published under. */
interface RowDefinition {
  en: string;
  fr: string;
  specs: string[];
}
interface TableDefinition {
  heading: { en: string; fr: string };
  /** Compare a few long specifications side by side, or list many products one per line. */
  layout: 'specifications' | 'products';
  rows: RowDefinition[];
}
export interface FamilyComparison {
  heading: string;
  layout: TableDefinition['layout'];
  products: string[];
  rows: { label: string; cells: { product: string; value?: string }[] }[];
}

const row = (en: string, fr: string, ...specs: string[]): RowDefinition => ({
  en,
  fr,
  specs: specs.length ? specs : [en],
});

const tables: Partial<Record<string, TableDefinition>> = {
  'cement-bulker': {
    heading: {
      en: 'V-type and W-type cement bulker specifications',
      fr: 'Caractéristiques des citernes à ciment de type V et W',
    },
    layout: 'specifications',
    rows: [
      row('Tank volume options', 'Volumes de citerne', 'Geometric volume options'),
      row('Discharge hoppers', 'Trémies de dépotage'),
      row('Tank material', 'Matériau de la citerne', 'Vessel material', 'Vessel material options'),
      row('Unladen weight', 'Poids à vide'),
      row('Operating pressure', 'Pression de service'),
      row('Test pressure', 'Pression d’épreuve'),
      row('Maximum width', 'Largeur maximale'),
      row('Maximum height', 'Hauteur maximale'),
    ],
  },
  compressors: {
    heading: {
      en: 'BNB 72 and BNB 102 compressor specifications',
      fr: 'Caractéristiques des compresseurs BNB 72 et BNB 102',
    },
    layout: 'specifications',
    rows: [
      row('Drive', 'Entraînement'),
      row('Airflow', 'Débit d’air', 'Listed flow rate'),
      row('Operating pressure', 'Pression de service'),
      row('Motor power', 'Puissance du moteur'),
      row('Motor speed', 'Vitesse du moteur'),
      row('Weight', 'Poids'),
      row('Overall dimensions (L × W × H)', 'Dimensions hors tout (L × l × H)'),
      row('Skid dimensions (L × W)', 'Dimensions du châssis (L × l)'),
    ],
  },
  'lpg-catalog': {
    heading: {
      en: 'LPG tank and equipment sizes',
      fr: 'Volumes des réservoirs et équipements GPL',
    },
    layout: 'products',
    rows: [
      row('Tank volume', 'Volume du réservoir', 'Tank volume', 'Listed vessel volume'),
      row(
        'Use or installation',
        'Usage ou installation',
        'Application',
        'Configuration',
        'Installation',
        'Orientation',
      ),
      row('Design code options', 'Codes de conception possibles'),
    ],
  },
  [fuelCategoryId]: {
    heading: {
      en: 'Fuel tanker and storage tank sizes',
      fr: 'Volumes des citernes et cuves à carburant',
    },
    layout: 'products',
    rows: [
      row('Tank volume', 'Volume', 'Listed tank volume'),
      row(
        'Construction or filling',
        'Construction ou remplissage',
        'Tank construction',
        'Filling method',
      ),
      row('Steel grades', 'Nuances d’acier'),
    ],
  },
};

type Specification = { label: string; value: string };
const bulkerSpecifications = (
  groups: typeof vTypeReferenceGroups | typeof wTypeReferenceGroups,
): Specification[] =>
  groups.flatMap(({ rows }) =>
    rows.map(([label, , value]) => ({
      label,
      value: (typeof value === 'string' ? value : value.en).replace(/(\d) (?=\d{3}(?!\d))/g, '$1,'),
    })),
  );
const specifications = (product: Machine): Specification[] =>
  product.id === 'v-type-silobas'
    ? bulkerSpecifications(vTypeReferenceGroups)
    : product.id === 'w-type-silobas'
      ? bulkerSpecifications(wTypeReferenceGroups)
      : product.specs.map(({ label, value }) => ({ label: label.en, value }));

/**
 * One table of the specifications already published on a family's product pages. A specification that
 * a product does not publish stays undefined, and rows that no product publishes are left out.
 */
export function familyComparison(
  family: string,
  products: Machine[],
  locale: EnquiryLocale,
): FamilyComparison | undefined {
  const table = tables[family];
  if (!table || locale === 'tr') return;
  // Spanish labels come from the Spanish text files, as on the rest of its pages.
  const translate = (text: string) =>
    locale === 'en' ? text : (languages[locale].text(text) ?? text);
  const rows = table.rows
    .map(({ en, fr, specs }) => ({
      label: locale === 'fr' ? fr : translate(en),
      cells: products.map((product) => {
        const published = specifications(product);
        const value = specs
          .map((name) => published.find(({ label }) => label === name)?.value)
          .find((found) => found !== undefined);
        return {
          product: product.id,
          value: value && translate(value),
        };
      }),
    }))
    .filter(({ cells }) => cells.some(({ value }) => value !== undefined));
  // A single product or specification compares nothing.
  if (products.length < 2 || rows.length < 2) return;
  return {
    heading: locale === 'fr' ? table.heading.fr : translate(table.heading.en),
    layout: table.layout,
    products: products.map(({ id }) => id),
    rows,
  };
}

const US_GALLONS_PER_CUBIC_METRE = 264.172;

/** The published example sizes of a tank in the units buyers search with. */
export function lpgTankSizes(sizes: string | undefined) {
  const whole = (value: number) => Math.round(value).toLocaleString('en-GB');
  return (sizes?.match(/\d+(?:\.\d+)?(?=[^³]*m³)/g) ?? []).map(Number).map((volume) => ({
    cubicMetres: `${volume} m³`,
    litres: `${whole(volume * 1000)} L`,
    gallons: `${whole(volume * US_GALLONS_PER_CUBIC_METRE)} US gal`,
  }));
}
