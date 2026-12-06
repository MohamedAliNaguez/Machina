import { formatNumber } from '../lib/i18n';
import type { Locale } from '../lib/types';

// Reference groupings from the Ünal-İş silo catalogue.
export const siloCapacityGroups = [
  [25, 30, 50],
  [75, 100, 125],
  [150, 200, 250],
  [300, 500],
  [500, 1000],
  [1000, 2000],
  [2000, 2500, 3000],
].map((capacities) => ({ id: capacities.join('-'), capacities }));

export function siloCapacityLabel(capacities: number[], locale: Locale) {
  const parts = capacities.map((capacity) => formatNumber(capacity, locale));
  return parts.join(parts.length === 2 ? '–' : ' / ') + ' t';
}
