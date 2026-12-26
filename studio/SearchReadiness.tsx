import { useEffect, useState } from 'react';
import { Card, Stack, Text, Heading, Badge } from '@sanity/ui';
import { useClient } from 'sanity';
import {
  companySearchIssues,
  brandSearchIssues,
  categorySearchIssues,
  articleSearchIssues,
  productSearchIssues,
  isSupplierProductCandidate,
  isBrandGuideCandidate,
  supplierProductSearchIssues,
  seoIssues,
  frenchReleaseIssues,
} from '../src/lib/seo-policy';
import { localeNames, siteLocales } from '../src/lib/site-locales';
import type { Article, Category, Content, Machine, Settings } from '../src/lib/types';

export function SearchReadiness(props: { document: { displayed: Record<string, any> } }) {
  const doc = props.document.displayed;
  const client = useClient({ apiVersion: '2025-02-19' });
  const [settings, setSettings] = useState<Settings | null>(null);
  useEffect(() => {
    let active = true;
    client.fetch<Settings>('*[_id=="siteSettings"][0]').then((value) => {
      if (active) setSettings(value);
    });
    return () => {
      active = false;
    };
  }, [client]);
  const company = doc._type === 'siteSettings' ? (doc as Settings) : settings;
  const brandOnly = company?.searchReleaseMode === 'brand-only';
  const referenceCatalogue =
    brandOnly && doc._type === 'category' && doc.referenceSearchApproved === true;
  const supplierProduct =
    brandOnly && doc._type === 'newModel' && isSupplierProductCandidate(doc.id);
  const brandGuide = brandOnly && doc._type === 'article' && isBrandGuideCandidate(doc.id);
  const common = company
    ? (brandOnly ? brandSearchIssues : companySearchIssues)({ settings: company } as Content)
    : ['Loading company checks'];
  return (
    <Card padding={5}>
      <Stack style={{ gap: 32 }}>
        <Heading size={2}>Search readiness</Heading>
        <Text size={1}>
          Publishing and search approval are separate. The website also checks HTTPS and enquiry
          configuration at release. This panel never approves content automatically.
        </Text>
        {brandOnly && (
          <Text size={1}>
            The brand release covers Home, Contact and approved reference catalogue categories. The
            V-type cement bulker and BNB 72-E can also qualify through an individual supplier
            approval and technical review. The English cement bulker unloading guide can qualify
            once its authorship and technical review are recorded.
          </Text>
        )}
        <Badge tone="caution">
          Public dataset · keep confidential provenance outside this editor
        </Badge>
        {siteLocales
          .filter((locale) => locale === 'en' || doc._type === 'siteSettings')
          .map((locale) => {
            let issues = [...common];
            if (locale === 'fr') {
              issues.push(...frenchReleaseIssues(doc as Settings));
            } else {
              if (!brandOnly && !company?.about?.[locale]?.trim())
                issues.push('Add the approved company description');
              if (!brandOnly && !company?.privacyNotice?.[locale]?.trim())
                issues.push('Add the reviewed privacy notice');
              if (
                brandOnly &&
                !referenceCatalogue &&
                !supplierProduct &&
                !brandGuide &&
                doc._type !== 'siteSettings'
              )
                issues.push('This document is outside the current brand search release');
              if (doc._type === 'category')
                issues.push(...categorySearchIssues(doc as Category, locale, referenceCatalogue));
              else if (doc._type === 'article')
                issues.push(
                  ...articleSearchIssues(
                    {
                      ...doc,
                      imageAlt: doc.image?.alt,
                      published: doc.published || [],
                      sections: doc.sections || [],
                    } as Article,
                    locale,
                  ),
                );
              else if (['newModel', 'usedMachine'].includes(doc._type)) {
                issues.push(
                  ...productSearchIssues(
                    {
                      ...doc,
                      kind: doc._type === 'newModel' ? 'new' : 'used',
                      published: doc.published || [],
                      specs: doc.specs || [],
                      images: doc.images || [],
                    } as Machine,
                    locale,
                  ),
                );
                if (supplierProduct) issues.push(...supplierProductSearchIssues(doc as Machine));
              } else if (doc._type === 'siteSettings')
                for (const page of (brandOnly
                  ? ['home', 'contact']
                  : ['home', 'about', 'contact']) as ('home' | 'about' | 'contact')[]) {
                  issues.push(
                    ...seoIssues(doc.pageSeo?.[page], locale).map((issue) => `${page}: ${issue}`),
                  );
                  if (page === 'about' && !doc.historyApproved)
                    issues.push('about: Review the visible company history');
                }
            }
            return (
              <Stack key={locale} style={{ gap: 16 }}>
                <Heading size={1}>{localeNames[locale]}</Heading>
                <Badge tone={issues.length ? 'caution' : 'positive'}>
                  {issues.length
                    ? `${issues.length} pending checks`
                    : 'Content checks passed · deployment checks remain'}
                </Badge>
                {issues.map((issue, index) => (
                  <Text size={1} key={index}>
                    • {issue}
                  </Text>
                ))}
              </Stack>
            );
          })}
      </Stack>
    </Card>
  );
}
