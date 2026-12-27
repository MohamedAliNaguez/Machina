import { frenchFamilies } from '../data/french-catalogue';
import { frenchGuides } from '../data/french-guides';
import { frenchProductPages } from '../data/french-products';
import { isFrenchPath, url } from './i18n';
import { withBase } from './paths';
import type { Content } from './types';

/** Every English page address with its French counterpart. */
export function frenchRoutes(content: Content): Map<string, string> {
  const routes = new Map([
    [url('en'), url('fr')],
    ...(['machines', 'guides', 'about', 'contact', 'privacy'] as const).map(
      (section): [string, string] => [url('en', section), url('fr', section)],
    ),
  ]);
  for (const category of content.categories)
    if ((category.published ?? ['en']).includes('en') && frenchFamilies[category.id])
      routes.set(
        url('en', 'categories', category.slug.en),
        url('fr', 'categories', frenchFamilies[category.id].slug),
      );
  for (const machine of content.machines)
    if (machine.published.includes('en') && frenchProductPages[machine.id])
      routes.set(
        url('en', 'machines', machine.slug.en),
        url('fr', 'machines', frenchProductPages[machine.id]!.slug),
      );
  for (const article of content.articles)
    if (article.published.includes('en') && frenchGuides[article.id])
      routes.set(
        url('en', 'guides', article.slug.en),
        url('fr', 'guides', frenchGuides[article.id]!.slug),
      );
  return routes;
}

/** The same page in the other language, when it exists. */
export function languageAlternate(content: Content, pathname: string): string | undefined {
  const routes = frenchRoutes(content);
  if (!isFrenchPath(pathname)) return routes.get(pathname);
  return [...routes].find(([, french]) => french === pathname)?.[0];
}

const figures = Object.assign({}, ...Object.values(frenchGuides).map((guide) => guide!.figures));

/** Points an English page or guide figure, relative or absolute, at its French version. */
export function frenchLink(routes: Map<string, string>) {
  return (href: string) => {
    const [, origin, path, rest] = href.match(/^(https?:\/\/[^/]+)?([^?#]*)(.*)$/s)!;
    if (figures[path])
      return `${origin && !origin.endsWith('sanity.io') ? origin : ''}${withBase(figures[path])}`;
    const french = routes.get(path);
    return french ? `${origin ?? ''}${french}${rest}` : href;
  };
}
