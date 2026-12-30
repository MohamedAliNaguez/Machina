import site from '../data/spanish/site.json';
import families from '../data/spanish/families.json';
import products from '../data/spanish/products.json';
import catalogue from '../data/spanish/catalogue.json';
import unloading from '../data/spanish/cement-bulker-unloading.json';
import checklist from '../data/spanish/cement-bulker-checklist.json';
import bulkerTypes from '../data/spanish/cement-bulker-types.json';
import silo from '../data/spanish/cement-silo-capacity.json';
import { spanishSpacing } from './spanish-spacing';
import { createLanguage } from './translated-text';

const months = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

/** English to Spanish text for every page: names, descriptions, search text, guides and tools. */
export const spanish = createLanguage({
  code: 'es',
  sources: [site, families, products, catalogue, checklist, unloading, bulkerTypes, silo],
  spacing: spanishSpacing,
  // Spanish groups digits from 10 000 up, with a space.
  number: (value) => {
    const [whole, decimals] = value.split('.');
    const digits = whole.replaceAll(',', '');
    return (
      (digits.length < 5 ? digits : whole.replaceAll(',', '\u202f')) +
      (decimals ? `,${decimals}` : '')
    );
  },
  words: {
    or: 'o',
    to: 'a',
    and: 'y',
    hp: 'hp',
    rpm: 'rpm',
    days: 'días',
    tonnes: 'toneladas',
    tonne: 'tonelada',
  },
  date: (day, month, year) => `${day} de ${months[month]} de ${year}`,
});
export const spanishText = spanish.text;
export const spanishValues = spanish.values;
