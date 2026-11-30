import { Product } from '../interfaces/product';

/**
 * Conditions are products in the Conditions category whose description is written as
 * "Label: text" lines, for example:
 *
 *   Description: Clogged pores that cause pimples and inflammation.
 *   Recommended Herbs: Aloe Vera, Turmeric, Neem.
 *   Country of origin: Africa, Asia, India.
 *   Preparation Steps: Boil or steep 1 tsp for 10 minutes. Drink 1-2 times daily.
 *   Safety: Generally safe.
 *   Contraindications: Avoid during pregnancy.
 *
 * Known labels are pulled into their own fields; any other line is kept in `extra`.
 */
export interface ConditionContent {
  description: string;
  remedies: string[];
  origin: string;
  preparation: string;
  safety: string;
  contraindications: string;
  extra: { label: string; text: string }[];
}

type KnownField = Exclude<keyof ConditionContent, 'extra'>;

const LABELS: { field: KnownField; prefixes: string[] }[] = [
  { field: 'description', prefixes: ['description', 'about', 'overview'] },
  {
    field: 'remedies',
    prefixes: ['recommended herbs', 'recommended remedies', 'remedies', 'herbs'],
  },
  { field: 'origin', prefixes: ['country of origin', 'origin'] },
  { field: 'preparation', prefixes: ['preparation', 'how to prepare', 'how to make'] },
  { field: 'safety', prefixes: ['safety'] },
  { field: 'contraindications', prefixes: ['contraindication'] },
];

export function parseCondition(description: string | null | undefined): ConditionContent {
  const content: ConditionContent = {
    description: '',
    remedies: [],
    origin: '',
    preparation: '',
    safety: '',
    contraindications: '',
    extra: [],
  };

  const lines = (description ?? '')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  for (const line of lines) {
    const separator = line.indexOf(':');
    const label = separator > 0 && separator <= 40 ? line.slice(0, separator).trim() : '';
    // "Preparation Steps: (How to make and use): boil..." -> drop the "(...):" hint.
    const text = (label ? line.slice(separator + 1) : line)
      .trim()
      .replace(/^\([^)]*\)\s*:?\s*/, '');
    const known = label
      ? LABELS.find(({ prefixes }) => prefixes.some((p) => label.toLowerCase().startsWith(p)))
      : undefined;

    if (!known) {
      // A first unlabeled line works as the description.
      if (!label && !content.description) {
        content.description = text;
      } else {
        content.extra.push({ label, text });
      }
    } else {
      const field = known.field;
      if (field === 'remedies') {
        content.remedies.push(...splitList(text));
      } else {
        content[field] = content[field] ? `${content[field]} ${text}` : text;
      }
    }
  }

  return content;
}

function splitList(text: string): string[] {
  return text
    .split(/,|;|\band\b/i)
    .map((item) => item.trim().replace(/\.$/, '').trim())
    .filter(Boolean);
}

function normalize(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Remedy lookup by name, also by the name without/inside parentheses: "Boswellia (Frankincense)". */
export function buildRemedyIndex(remedies: Product[]): Map<string, Product> {
  const index = new Map<string, Product>();
  const add = (key: string, remedy: Product) => {
    const normalized = normalize(key);
    if (normalized && !index.has(normalized)) {
      index.set(normalized, remedy);
    }
  };
  for (const remedy of remedies) {
    add(remedy.name, remedy);
    add(remedy.name.replace(/\([^)]*\)/g, ''), remedy);
    for (const inner of remedy.name.match(/\(([^)]*)\)/g) ?? []) {
      add(inner.slice(1, -1), remedy);
    }
  }
  return index;
}

export function findRemedy(index: Map<string, Product>, name: string): Product | undefined {
  return index.get(normalize(name)) ?? index.get(normalize(name.replace(/\([^)]*\)/g, '')));
}
