import { DOC_SLUG_ALIASES, type Locale } from './site';
import type { DocContent } from './docs/types';
import { DOCS_EN_PART1 } from './docs/en-part1';
import { DOCS_EN_PART2 } from './docs/en-part2';
import { DOCS_ZH_PART1 } from './docs/zh-part1';
import { DOCS_ZH_PART2 } from './docs/zh-part2';

export type { DocCallout, DocContent, DocSection } from './docs/types';

export const DOCS_EN: Record<string, DocContent> = {
  ...DOCS_EN_PART1,
  ...DOCS_EN_PART2,
};

export const DOCS_ZH: Record<string, DocContent> = {
  ...DOCS_ZH_PART1,
  ...DOCS_ZH_PART2,
};

export function resolveDoc(slug: string, locale: Locale): DocContent {
  const canonical = DOC_SLUG_ALIASES[slug] ?? slug;
  const map = locale === 'zh' ? DOCS_ZH : DOCS_EN;
  return map[canonical] ?? map.quickstart;
}
