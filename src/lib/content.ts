import { sectionComplete } from './guides';
import { toolSupportsCategory } from './procurement';
import { repositoryContent } from '../data/repository';
import { companySearchIssues, brandSearchIssues } from './seo';
import { verifySearchTransport } from './search-transport';
import delivery from '../data/enquiry-delivery.json';
import { validateEnquirySetup } from './launch-enquiries';
import { resolveEnquiryProvider } from './enquiry-provider';
import { sampleContent } from '../data/sample';
import { guideReleaseDates } from '../data/owner-approval';
import { applyPhotoReview } from '../data/photo-review';
import { productTypeIds } from '../data/product-types';
import type { Content, Locale } from './types';
import { sanityConfig, sanityContentQuery } from './sanity';

const buildEnv = import.meta.env ?? {};
export const isDraftPreview = buildEnv.SANITY_PREVIEW === 'true';
export const launchReady = buildEnv.PUBLIC_LAUNCH_READY === 'true';
const allowStalePreview = buildEnv.DEV && !isDraftPreview && !launchReady;
const pinPublishedPreview = allowStalePreview && buildEnv.SANITY_PIN_PUBLISHED_CONTENT === 'true';
class SanityUnavailableError extends Error {}

let pending: Promise<Content> | undefined;
let cached: Content | undefined;
let refreshAt = 0;

export function getContent(): Promise<Content> {
  // Production builds and automated browser reviews use a consistent content snapshot.
  if (pending) return pending;
  if (cached && (!buildEnv.DEV || pinPublishedPreview || Date.now() < refreshAt)) {
    return Promise.resolve(cached);
  }

  pending = load()
    .then((content) => {
      cached = content;
      refreshAt = Date.now() + 2000;
      return content;
    })
    .catch((error) => {
      if (!allowStalePreview || !cached || !(error instanceof SanityUnavailableError)) throw error;
      refreshAt = Date.now() + 10000;
      console.warn(
        'Sanity is temporarily unavailable. Using the last validated content for the local preview.',
      );
      return cached;
    })
    .finally(() => {
      pending = undefined;
    });
  return pending;
}
async function load(): Promise<Content> {
  if (launchReady) await verifySearchTransport(buildEnv.PUBLIC_SITE_URL || '');
  const source = buildEnv.CONTENT_SOURCE || 'sanity';
  const provider =
    resolveEnquiryProvider({
      hosting: buildEnv.PUBLIC_HOSTING || 'local',
      provider: buildEnv.PUBLIC_ENQUIRY_PROVIDER,
    }) === 'formspree'
      ? 'formspree'
      : 'cloudflare';
  if (launchReady)
    validateEnquirySetup({
      hosting: buildEnv.PUBLIC_HOSTING || '',
      provider: buildEnv.PUBLIC_ENQUIRY_PROVIDER,
      formId: buildEnv.PUBLIC_FORMSPREE_FORM_ID ?? delivery.formspreeFormId,
    });
  if (source === 'repository') {
    if (isDraftPreview)
      throw new Error('Repository content does not support Sanity draft previews.');
    validateContent(repositoryContent, launchReady, { enquiryProvider: provider });
    return applyOwnerApproval({
      ...repositoryContent,
      machines: repositoryContent.machines
        .filter((machine) => machine.id !== 'silo-tank')
        .sort((a, b) => (a.catalogueOrder ?? 1000) - (b.catalogueOrder ?? 1000)),
    });
  }
  if (source !== 'sanity' && source !== 'sample') throw new Error('Unknown content source.');
  if (source === 'sample') {
    if (launchReady)
      throw new Error('Launch blocked: sample content cannot be published as a live company.');
    validateContent(sampleContent, false);
    return sampleContent;
  }
  const project = buildEnv.SANITY_PROJECT_ID || sanityConfig.projectId;
  const dataset = buildEnv.SANITY_DATASET || sanityConfig.dataset;
  if (!project || !/^[a-z0-9]+$/.test(project))
    throw new Error('A valid SANITY_PROJECT_ID is required.');
  if (isDraftPreview && !buildEnv.SANITY_READ_TOKEN)
    throw new Error('Draft previews require an authenticated SANITY_READ_TOKEN.');
  if (isDraftPreview && launchReady) throw new Error('Draft previews must never be launch-ready.');
  const endpoint = new URL(
    `https://${project}.api.sanity.io/v2025-02-19/data/query/${encodeURIComponent(dataset)}`,
  );
  endpoint.searchParams.set('query', sanityContentQuery);
  endpoint.searchParams.set('perspective', isDraftPreview ? 'drafts' : 'published');
  let response: Response;
  try {
    response = await fetch(endpoint, {
      headers: buildEnv.SANITY_READ_TOKEN
        ? { Authorization: `Bearer ${buildEnv.SANITY_READ_TOKEN}` }
        : {},
      signal: AbortSignal.timeout(allowStalePreview && cached ? 4000 : 20000),
    });
  } catch (error) {
    throw new SanityUnavailableError('Could not connect to Sanity for the website content.', {
      cause: error,
    });
  }
  if (response.status === 429 || response.status >= 500)
    throw new SanityUnavailableError(`Sanity content unavailable (${response.status}).`);
  if (!response.ok)
    throw new Error(`Sanity content unavailable (${response.status}). No sample fallback used.`);
  const { result }: { result: Content } = await response.json();
  addRepositoryListings(result, isDraftPreview);
  validateContent(result, launchReady, { enquiryProvider: provider });
  result.categories.sort(
    (a: Content['categories'][number], b: Content['categories'][number]) =>
      productTypeIds.indexOf(a.id) - productTypeIds.indexOf(b.id),
  );
  result.machines.sort(
    (a: Content['machines'][number], b: Content['machines'][number]) =>
      (a.catalogueOrder ?? 1000) - (b.catalogueOrder ?? 1000),
  );
  // Draft previews show Sanity's photos exactly as they are being edited.
  if (!isDraftPreview) result.machines = applyPhotoReview(result.machines);
  return applyOwnerApproval(result);
}
/** Applies the owner's standing approval, so finished pages need no approval of their own. */
export function applyOwnerApproval(content: Content): Content {
  return {
    ...content,
    machines: content.machines.map((machine) => ({
      ...machine,
      sample: false,
      images: machine.images.map((image) => ({ ...image, rightsStatus: 'approved' as const })),
    })),
    articles: content.articles.map((article) => ({
      ...article,
      sample: false,
      author: article.author || content.settings.name,
      publishedAt: article.publishedAt || guideReleaseDates[article.id],
    })),
  };
}
/** Fills in the listings, photos and specifications the repository holds for Sanity's products. */
export function addRepositoryListings(result: Content, draftPreview = false) {
  // Keep the repository listings available until the corresponding CMS records are published.
  const bnb102Ids = ['bnb-102-diesel', 'bnb-102-electric'];
  if (Array.isArray(result?.machines)) {
    const knownIds = new Set(result.machines.map((machine) => machine.id));
    result.machines.push(
      ...repositoryContent.machines.filter(
        (machine) => bnb102Ids.includes(machine.id) && !knownIds.has(machine.id),
      ),
    );
    for (const id of ['bnb-72-d', 'bnb-72-e', ...bnb102Ids]) {
      const machine = result.machines.find((item) => item.id === id);
      const local = repositoryContent.machines.find((item) => item.id === id);
      if (
        local?.images.some((image) => !image.placeholder) &&
        machine?.images?.every((image) => image.placeholder)
      ) {
        machine.images = local.images;
      }
      // Use the model-specific supplier tables until reviewed specifications are published in Sanity.
      if (local && machine && machine.technicalReview !== 'approved') machine.specs = local.specs;
    }
    // LPG photos live in the repository. Draft previews show photos added in Sanity instead.
    const lpgProducts = new Map(
      repositoryContent.machines
        .filter((machine) => machine.categoryId === 'lpg-catalog')
        .map((machine) => [machine.id, machine]),
    );
    for (const machine of result.machines) {
      if (machine.categoryId !== 'lpg-catalog') continue;
      const local = lpgProducts.get(machine.id);
      if (!local) continue;
      if (!draftPreview || !machine.images?.length) machine.images = local.images;
      if (!draftPreview && machine.technicalReview !== 'approved') machine.specs = local.specs;
    }
  }
}
export function validateContent(
  value: Content,
  live: boolean,
  options: { enquiryProvider?: 'cloudflare' | 'formspree' } = {},
) {
  if (
    !value?.settings ||
    !Array.isArray(value.machines) ||
    !Array.isArray(value.categories) ||
    !Array.isArray(value.articles) ||
    !Array.isArray(value.brands)
  )
    throw new Error('Content is incomplete.');
  if (
    value.categories.length !== productTypeIds.length ||
    productTypeIds.some((id) => !value.categories.some((category) => category.id === id))
  )
    throw new Error('Catalogue must contain exactly the approved TECHNICSAN product types.');
  if (live) {
    const issues =
      value.settings.searchReleaseMode === 'brand-only'
        ? brandSearchIssues(value)
        : companySearchIssues(value);
    if (options.enquiryProvider !== 'formspree' && !value.settings.turnstileSiteKey)
      issues.push('Configure the enquiry challenge');
    if (issues.length) throw new Error(`Launch blocked: ${issues.join('; ')}.`);
  }
  const ids = new Set<string>();
  for (const item of [...value.machines, ...value.categories, ...value.articles]) {
    if (!item.id || ids.has(item.id)) throw new Error('Content IDs must be unique.');
    ids.add(item.id);
    if (!item.slug?.en) throw new Error(`Missing English slug on ${item.id}.`);
    for (const slug of Object.values(item.slug))
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`Invalid slug on ${item.id}.`);
    if (
      item.seoApproval &&
      Object.values(item.seoApproval).some((status) => !['pending', 'approved'].includes(status))
    )
      throw new Error(`Invalid search approval on ${item.id}.`);
  }
  for (const category of value.categories) {
    for (const locale of (category.published ?? (['en'] as Locale[])).filter(
      (code) => code !== 'tr',
    ))
      if (
        !['en', 'tr'].includes(locale) ||
        !category.name?.[locale] ||
        !category.description?.[locale]
      )
        throw new Error(`Incomplete ${locale} category ${category.id}.`);
  }
  for (const machine of value.machines) {
    if (
      machine.relatedEquipment &&
      (machine.relatedEquipment.length > 3 ||
        new Set(machine.relatedEquipment.map((entry) => entry.productId)).size !==
          machine.relatedEquipment.length ||
        machine.relatedEquipment.some(
          (entry) =>
            entry.productId === machine.id ||
            !value.machines.some((item) => item.id === entry.productId) ||
            !entry.relationship ||
            !(['en', 'tr'] as const).some(
              (locale) =>
                typeof entry.relationship?.[locale] === 'string' &&
                entry.relationship[locale]!.trim(),
            ),
        ))
    )
      throw new Error(`Invalid related equipment on ${machine.id}.`);
    if (
      !machine.published?.length ||
      !Array.isArray(machine.images) ||
      !Array.isArray(machine.specs) ||
      !machine.source ||
      !value.categories.some((c) => c.id === machine.categoryId)
    )
      throw new Error(`Incomplete machine ${machine.id}.`);
    if (
      machine.kind === 'used' &&
      (machine.year === undefined || machine.hours === undefined || !machine.condition)
    )
      throw new Error(`Missing used-machine facts on ${machine.id}.`);
    if (
      !['new', 'used'].includes(machine.kind) ||
      !['available', 'reserved', 'sold'].includes(machine.status)
    )
      throw new Error(`Invalid machine lifecycle on ${machine.id}.`);
    for (const locale of machine.published.filter((code) => code !== 'tr')) {
      if (
        !['tr', 'en'].includes(locale) ||
        !machine.name[locale] ||
        !machine.summary?.[locale] ||
        !machine.description?.[locale] ||
        !machine.applications?.[locale]?.length ||
        (machine.kind === 'used' && !machine.condition?.[locale]) ||
        machine.images.some((i) => !i.alt?.[locale]) ||
        machine.specs.some((s) => !s.label?.[locale] || !s.value)
      )
        throw new Error(`Incomplete ${locale} translation on ${machine.id}.`);
      if (
        !(
          value.categories.find((c) => c.id === machine.categoryId)?.published ?? ['en', 'tr']
        ).includes(locale)
      )
        throw new Error(`Publish the ${locale} category before ${machine.id}.`);
    }
    if (
      machine.images.some((i) => !safeMediaUrl(i.src)) ||
      (machine.brochure &&
        !safeMediaUrl(machine.brochure.url) &&
        !safeExternalUrl(machine.brochure.url))
    )
      throw new Error(`Invalid media URL on ${machine.id}.`);
    if (
      machine.reference &&
      (!safeExternalUrl(machine.reference.url) ||
        !machine.reference.publisher ||
        !/^\d{4}-\d{2}-\d{2}$/.test(machine.reference.retrievedAt) ||
        !['pending', 'approved'].includes(machine.reference.reviewStatus))
    )
      throw new Error(`Invalid product reference ${machine.id}.`);
    if (
      machine.images.some(
        (image) =>
          image.sourceUrl &&
          (!safeExternalUrl(image.sourceUrl) ||
            !image.credit ||
            !['pending', 'approved'].includes(image.rightsStatus || '')),
      )
    )
      throw new Error(`Invalid image attribution ${machine.id}.`);
    if (
      machine.specificationTable &&
      (!machine.specificationTable.columns.length ||
        !machine.specificationTable.rows.length ||
        machine.specificationTable.rows.some(
          (row) =>
            !row.label.en ||
            row.values.length !== machine.specificationTable!.columns.length ||
            row.values.some((cell) => !cell),
        ))
    )
      throw new Error(`Invalid specification table ${machine.id}.`);
  }
  for (const article of value.articles) {
    if (
      article.cardImage &&
      (!safeMediaUrl(article.cardImage.src) ||
        article.published.some(
          (locale) => locale !== 'tr' && !article.cardImage?.alt?.[locale]?.trim(),
        ))
    )
      throw new Error(`Invalid editorial cover on ${article.id}.`);
    const tools = (article.sections || []).flatMap((s) => (s.tool ? [s.tool] : []));
    if (tools.some((tool) => !toolSupportsCategory(tool, article.categoryId)))
      throw new Error(
        `Interactive tool does not support category ${article.categoryId}: ${article.id}.`,
      );
    if (new Set(tools).size !== tools.length)
      throw new Error(`Duplicate interactive tool in article ${article.id}.`);
    if (!article.published?.length || !article.sections?.length || !safeMediaUrl(article.image))
      throw new Error(`Incomplete article ${article.id}.`);
    for (const locale of article.published.filter((code) => code !== 'tr'))
      if (
        !article.title?.[locale] ||
        !article.excerpt?.[locale] ||
        article.sections.some((s) => !sectionComplete(s, locale))
      )
        throw new Error(`Incomplete ${locale} article ${article.id}.`);
    if (article.sources?.some((source) => !source.title || !safeExternalUrl(source.url)))
      throw new Error(`Invalid article source ${article.id}.`);
  }
  for (const group of [value.machines, value.categories, value.articles])
    for (const locale of ['tr', 'en'] as Locale[]) {
      const slugs = group.map((item) => item.slug[locale]).filter(Boolean);
      if (new Set(slugs).size !== slugs.length) throw new Error(`Duplicate ${locale} slugs.`);
    }
}
function safeMediaUrl(value: string) {
  return (
    typeof value === 'string' &&
    (value.startsWith('/images/') || /^https:\/\/cdn\.sanity\.io\//.test(value))
  );
}
function safeExternalUrl(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}
