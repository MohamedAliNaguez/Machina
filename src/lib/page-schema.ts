/** The products or guides a page lists, in the order visitors see them. */
export const itemList = (id: string, name: string, items: { name: string; url: string }[]) =>
  items.length
    ? [
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          '@id': id,
          name,
          numberOfItems: items.length,
          itemListElement: items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            url: item.url,
          })),
        },
      ]
    : [];

/** The latest of a guide's publication, its review and the last change to its page. */
export function modifiedDate(
  published: string | null | undefined,
  reviewed: string | null | undefined,
  pageChanged: string | undefined,
): string | undefined {
  if (!published) return undefined;
  return [reviewed, pageChanged].reduce<string>(
    (latest, date) => (date && Date.parse(date) >= Date.parse(latest) ? date : latest),
    published,
  );
}
