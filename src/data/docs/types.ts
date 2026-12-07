export interface DocCallout {
  type: 'tip' | 'note' | 'warn';
  title?: string;
  text: string;
}

export interface DocSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: { headers: string[]; rows: string[][] };
  code?: { label: string; body: string };
  callout?: DocCallout | string;
}

export interface DocContent {
  slug: string;
  category: string;
  title: string;
  description: string;
  lead: string;
  sections: DocSection[];
}
