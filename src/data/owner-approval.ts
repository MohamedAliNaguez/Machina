/**
 * On 27 December 2026 the owner approved everything on the website for publication and for search in
 * English and French, and confirmed the rights to its photos and content. A page opens to search as
 * soon as its content is complete. This does not vouch for missing facts: illustrations stay marked
 * as illustrations, and manufacturing claims stay off in structured data.
 */
export const ownerApproval = {
  date: '2026-12-27',
  /** English addresses to keep out of search, for example '/en/products/bnb-72-e/'. */
  closedPages: [] as string[],
};

/** Release dates for guides whose Sanity record has none. */
export const guideReleaseDates: Partial<Record<string, string>> = {
  'guide-cement-bulker-enquiry': '2026-12-27',
  'guide-cement-silo-capacity': '2026-12-27',
};
