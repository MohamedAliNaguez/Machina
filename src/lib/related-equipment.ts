import type { Locale, Machine } from './types';

export function relatedEquipment(product: Machine, machines: Machine[], locale: Locale) {
  const eligible = machines.filter(
    (item) => item.id !== product.id && item.published.includes(locale),
  );
  const curated = (product.relatedEquipment || []).flatMap((entry) => {
    const machine = eligible.find((item) => item.id === entry.productId);
    const relationship = entry.relationship?.[locale]?.trim();
    return machine && relationship ? [{ machine, relationship }] : [];
  });
  const unique = curated.filter(
    (item, index) => curated.findIndex((entry) => entry.machine.id === item.machine.id) === index,
  );
  if (product.relatedEquipment?.length) return unique.slice(0, 3);
  return eligible
    .filter((item) => item.categoryId === product.categoryId)
    .sort(
      (a, b) => (a.catalogueOrder ?? 1000) - (b.catalogueOrder ?? 1000) || a.id.localeCompare(b.id),
    )
    .slice(0, 3)
    .map((machine) => ({ machine, relationship: undefined }));
}
