import { useEffect, useState } from 'react';
import { Card, Stack, Text, Heading, Badge } from '@sanity/ui';
import { useClient } from 'sanity';
import {
  companySearchIssues,
  brandSearchIssues,
  categorySearchIssues,
  articleSearchIssues,
  productSearchIssues,
} from '../src/lib/seo-policy';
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
  const issues = company
    ? (company.searchReleaseMode === 'brand-only' ? brandSearchIssues : companySearchIssues)({
        settings: company,
      } as Content)
    : ['Loading company checks'];
  if (doc._type === 'category') issues.push(...categorySearchIssues(doc as Category, 'en'));
  else if (doc._type === 'article')
    issues.push(
      ...articleSearchIssues(
        {
          ...doc,
          author: doc.author || company?.name,
          imageAlt: doc.image?.alt,
          published: doc.published || [],
          sections: doc.sections || [],
        } as Article,
        'en',
      ),
    );
  else if (['newModel', 'usedMachine'].includes(doc._type))
    issues.push(
      ...productSearchIssues(
        {
          ...doc,
          kind: doc._type === 'newModel' ? 'new' : 'used',
          published: doc.published || [],
          specs: doc.specs || [],
          images: doc.images || [],
        } as Machine,
        'en',
      ),
    );
  return (
    <Card padding={5}>
      <Stack style={{ gap: 32 }}>
        <Heading size={2}>Search readiness</Heading>
        <Text size={1}>
          The owner approved every page for search on 27 December 2026. A page opens to Google in
          English and French at the next website update, once its content is complete and its French
          text is written.
        </Text>
        <Badge tone="caution">
          Public dataset · keep confidential provenance outside this editor
        </Badge>
        <Badge tone={issues.length ? 'caution' : 'positive'}>
          {issues.length ? `${issues.length} to complete` : 'Content complete'}
        </Badge>
        {issues.map((issue, index) => (
          <Text size={1} key={index}>
            • {issue}
          </Text>
        ))}
      </Stack>
    </Card>
  );
}
