import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { spanishPages, spanishPageSearch } from '../src/data/spanish-pages';
import { spanishGuideFigures } from '../src/data/spanish-guides';
import { productTypeIds } from '../src/data/product-types';
import { repositoryContent } from '../src/data/repository';
import { url } from '../src/lib/i18n';
import { l, numberFormat, scriptLocale } from '../src/lib/localize';
import { spanishSpacing } from '../src/lib/spanish-spacing';
import { spanish, spanishText, spanishValues } from '../src/lib/spanish-text';
import { translateHtml, visibleText } from '../src/lib/translated-html';

test('every family, product, guide and page has its own Spanish address and search text', () => {
  const { machines, articles } = repositoryContent;
  assert.deepEqual(Object.keys(spanishPages.categories).sort(), [...productTypeIds].sort());
  for (const { id } of machines.filter((machine) => machine.id !== 'silo-tank'))
    assert.ok(spanishPages.machines[id], id);
  for (const { id } of articles.filter((article) => !article.sample))
    assert.ok(spanishPages.guides[id], id);
  const groups = Object.values(spanishPages).map((group) => Object.values(group));
  for (const group of groups) {
    const slugs = group.map((page) => page!.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  }
  const pages = [...groups.flat(), ...Object.values(spanishPageSearch)].map((page) => page!);
  for (const field of ['title', 'description'] as const)
    assert.equal(new Set(pages.map((page) => page[field])).size, pages.length, field);
  for (const { title, description } of pages) {
    assert.ok(`${title} | TECHNICSAN`.length <= 65, title);
    assert.ok(description.length >= 110 && description.length <= 165, description);
  }
});

test('Spanish addresses use Spanish section names', () => {
  assert.equal(url('es'), '/es/');
  assert.equal(url('es', 'machines'), '/es/productos/');
  assert.equal(url('es', 'about'), '/es/nosotros/');
  assert.equal(url('es', 'categories', 'silos-de-cemento'), '/es/categorias/silos-de-cemento/');
  assert.equal(url('es', 'machines', 'lpg-bobtail'), '/en/products/lpg-bobtail/');
});

test('Spanish text keeps figures and never guesses a translation', () => {
  assert.equal(spanishText('A sentence nobody has translated yet.'), undefined);
  // A contact address is the same in every language; a sentence around it is not.
  assert.equal(spanishText('Write to hi@technicsan.com about cement.'), undefined);
  assert.equal(spanishText('hi@technicsan.com'), 'hi@technicsan.com');
  assert.equal(spanishText('+90 532 712 24 17'), '+90 532 712 24 17');
  assert.equal(spanishText('Reviewed: 1 May 2031'), 'Revisado: 1 de mayo de 2031');
  assert.equal(spanishText('View all 12 images'), 'Ver las 12 imágenes');
  assert.equal(spanishText('10,200 L/min'), '10\u202f200\u00a0L/min');
  assert.equal(spanishText('1,500 × 1,000 mm'), '1500 × 1000\u00a0mm');
  assert.equal(spanishText('2.5 or 3 bar'), '2,5 o 3\u00a0bar');
  assert.equal(spanishText('BNB 72-E'), 'BNB 72-E');
  assert.equal(spanishSpacing('26 250 € y 50 %'), '26\u202f250\u00a0€ y 50\u00a0%');
  const options = { link: (href: string) => href, figures: true };
  assert.deepEqual(spanishValues({ inLanguage: 'en', name: 'Close' }, options), {
    inLanguage: 'es',
    name: 'Cerrar',
  });
});

test('Spanish pages translate text, attributes and links but keep marked English', () => {
  const html = translateHtml(
    '<form data-locale="en"><a href="/en/contact/" hreflang="en" aria-label="Close">Close</a><span lang="en">Close</span></form>',
    { link: (href) => (href === '/en/contact/' ? '/es/contacto/' : href), figures: true },
    spanish,
  );
  assert.equal(
    html,
    '<form data-locale="es"><a href="/es/contacto/" aria-label="Cerrar">Cerrar</a><span lang="en">Close</span></form>',
  );
  assert.ok(visibleText(html).includes('Cerrar'));
});

test('every Spanish guide figure exists', () => {
  const figures = Object.entries(spanishGuideFigures);
  assert.equal(figures.length, 12);
  for (const [, file] of figures) assert.ok(existsSync(`public${file}`), file);
});

test('scripts write Spanish numbers and messages', () => {
  const number = numberFormat('es', { maximumFractionDigits: 2 });
  assert.deepEqual([1125, 10200, 74.074].map(number), ['1125', '10\u202f200', '74,07']);
  assert.equal(l('es', 'tr', 'en', 'fr', 'es'), 'es');
  assert.equal(l('es', 'tr', 'en', 'fr'), 'en');
  assert.equal(scriptLocale('es'), 'es');
  assert.equal(scriptLocale('de'), 'en');
});
