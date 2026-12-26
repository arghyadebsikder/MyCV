// What the CV says. It all comes from the portfolio: scripts/get-content.mjs copies its files into from-portfolio/
// before every build, and this file reads them.
import fs from 'node:fs';
import path from 'node:path';

interface Item { id: string; hidden?: boolean }
export interface Content {
  updated: string;
  person: {
    name: string; nameBangla?: string; tagline: string; email: string;
    location?: string; university?: string; photo?: string; videoResume?: string; videoCover?: string;
  };
  site: { url: string; logo?: string; cvUrl?: string };
  education: (Item & { title: string; place: string; period?: string; detail?: string })[];
  experience: (Item & { title: string; place?: string; period?: string; detail?: string })[];
  projects: (Item & { title: string; summary?: string; tools?: string[]; role?: string; team?: string[] })[];
  achievements: (Item & { title: string; result: string; date: string; dateLabel?: string })[];
  participation: (Item & { title: string; date?: string })[];
  profiles: (Item & { name: string; network?: string; handle: string; url: string; solved?: number; checked?: string })[];
  skills: (Item & { title: string; items: string[] })[];
  languages: (Item & { name: string; level?: string })[];
  links: (Item & { label: string; url: string })[];
}

export const CONTENT_DIR = path.resolve(process.env.CV_CONTENT_DIR || 'from-portfolio');
const LISTS = ['education', 'experience', 'projects', 'achievements', 'participation', 'profiles', 'skills', 'languages', 'links'] as const;

let saved: Content | null = null;

/** Keeps "5.0 / 5.0", "C / C++" and "GPA 5.0" on one line, wherever they are written. */
const knit = (value: any): any =>
  typeof value === 'string' ? value.replace(/ \/ /g, '\u00a0/\u00a0').replace(/\b(C?GPA) (?=\d)/g, '$1\u00a0')
  : Array.isArray(value) ? value.map(knit)
  : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, knit(v)]))
  : value;

export function loadContent(): Content {
  if (saved && !import.meta.env.DEV) return saved; // in dev, read again so that a change shows after a refresh
  const raw = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'portfolio.json'), 'utf8').replace(/^\uFEFF/, ''));
  for (const key of LISTS) raw[key] = (raw[key] ?? []).filter((x: Item) => !x.hidden);

  // A year written with a semester name ("Fall 2025") sorts by that semester.
  const when = ({ date = '', dateLabel = '' }: { date?: string; dateLabel?: string }) => {
    const month = /fall|autumn/i.test(dateLabel) ? '10' : /summer/i.test(dateLabel) ? '07' : /spring/i.test(dateLabel) ? '02' : '';
    return date.length === 4 && month ? `${date}-${month}` : date;
  };
  for (const key of ['achievements', 'participation']) raw[key].sort((a: any, b: any) => when(b).localeCompare(when(a)));

  saved = knit(raw) as Content;
  return saved;
}
