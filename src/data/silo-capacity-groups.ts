import { formatNumber } from '../lib/i18n';
import type { Locale } from '../lib/types';

// Keep existing catalogue routes and quote links stable as displayed capacities change.
export const siloCapacityGroups = [
  { id: '25-30-50', capacities: [25, 30, 50] },
  { id: '75-100-125', capacities: [75, 100, 125] },
  { id: '150-200-250', capacities: [150, 200, 250] },
  { id: '300-500', capacities: [300, 500] },
  { id: '500-1000', capacities: [1000] },
  { id: '1000-2000', capacities: [2000] },
  { id: '2000-2500-3000', capacities: [2500, 3000] },
];

export function siloCapacityLabel(capacities: number[], locale: Locale) {
  const parts = capacities.map((capacity) => formatNumber(capacity, locale));
  return parts.join(' / ') + ' t';
}
