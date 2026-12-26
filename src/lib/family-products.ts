import { siloCapacityGroups } from '../data/silo-capacity-groups';
import { lpgGroups } from '../data/lpg-buying';
import type { Locale, Machine } from './types';

const capacityOrder = new Map(siloCapacityGroups.map(({ id }, index) => [`silos-${id}`, index]));
const lpgOrder = new Map(
  lpgGroups.flatMap((group) => group.products).map((id, index) => [id, index]),
);

export function familyProducts(machines: Machine[], family: string, locale: Locale) {
  const products = machines.filter(
    (product) => product.categoryId === family && product.published.includes(locale),
  );
  const order =
    family === 'silos' ? capacityOrder : family === 'lpg-catalog' ? lpgOrder : undefined;
  if (!order) return products;
  return products.toSorted(
    (a, b) => (order.get(a.id) ?? order.size) - (order.get(b.id) ?? order.size),
  );
}
