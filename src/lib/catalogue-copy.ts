import type { Locale } from './types';

export function photoCaption(text: string, alt: string) {
  if (/^(?:Edited (?:reference )?image|Düzenlenmiş (?:referans )?görsel)$/i.test(text))
    return cataloguePhotoDescription(alt);
  return cataloguePhotoDescription(text);
}

export function cataloguePhotoDescription(text: string) {
  return text
    .replace(/^(?:Illustration of |Temsili )/i, '')
    .replace(
      /^(?:Reference photograph|Referans fotoğraf|Shared hardware reference also shown in the V-type gallery):\s*/i,
      '',
    )
    .replace(/^Reference collage\b/i, 'Collage')
    .replace(/\s+·\s+(?:Reference image|Referans görsel)$/i, '')
    .replace(/\s+reference$/i, '')
    .replace(/\s+\((?:illustrative|temsili)\)$/i, '')
    .replace(/^OKT Trailer reference view of /i, 'View of ')
    .replace(/^OKT Trailer referans görünümü: /i, '');
}

export function catalogueSummary(text: string, locale: Locale) {
  if (locale === 'tr') return text.replace(/referans kapasite grubu/gi, 'kapasite grubu');
  return text.replace(
    /^Cement storage options (?:for projects )?in the (.+) reference (?:capacity )?group\.$/,
    'Cement storage capacities: $1.',
  );
}

export function specificationLabel(text: string) {
  return text
    .replace(/^Reference capacity group$/i, 'Capacity group')
    .replace(/^Reference design basis$/i, 'Design basis')
    .replace(/^Minimum reference mixer weight/i, 'Minimum mixer weight')
    .replace(/^Source-listed volume — technical review pending$/i, 'Vessel volume');
}
