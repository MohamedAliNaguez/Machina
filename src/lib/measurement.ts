import { productTypeIds } from '../data/product-types';
import { defaultSiteLocale, siteLocales } from './site-locales';
export type Interaction =
  | 'enquiry_success'
  | 'phone_click'
  | 'whatsapp_click'
  | 'email_click'
  | 'brochure_click'
  | 'page_view'
  | 'guide_product_click';
export function measurementPayload(language: string, path: string, family?: string) {
  return {
    language: siteLocales.find((locale) => locale === language) ?? defaultSiteLocale,
    page_path: path.split(/[?#]/)[0],
    ...(family && productTypeIds.includes(family) ? { product_family: family } : {}),
  };
}
