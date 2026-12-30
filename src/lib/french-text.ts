import { frenchSpacing } from '../data/french-catalogue';
import site from '../data/french/site.json';
import products from '../data/french/products.json';
import catalogue from '../data/french/catalogue.json';
import unloading from '../data/french-guides/cement-bulker-unloading.json';
import checklist from '../data/french-guides/cement-bulker-checklist.json';
import bulkerTypes from '../data/french-guides/cement-bulker-types.json';
import silo from '../data/french-guides/cement-silo-capacity.json';
import { createLanguage } from './translated-text';

const months = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

/**
 * English to French text for every page. Site text comes first, so a short label in a guide
 * cannot change the meaning of the same label elsewhere.
 */
export const french = createLanguage({
  code: 'fr',
  sources: [site, products, catalogue, checklist, unloading, bulkerTypes, silo],
  spacing: frenchSpacing,
  number: (value) => value.replace(/,(?=\d{3})/g, '\u202f').replace('.', ','),
  words: {
    or: 'ou',
    to: 'à',
    and: 'et',
    hp: 'ch',
    rpm: 'tr/min',
    days: 'jours',
    tonnes: 'tonnes',
    tonne: 'tonne',
  },
  date: (day, month, year) => `${day === '1' ? '1er' : day} ${months[month]} ${year}`,
});
export const frenchText = french.text;
export const frenchValues = french.values;
