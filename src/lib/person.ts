// Who this is, for search engines (schema.org Person). The portfolio says the same with the same @id, so that both
// websites are understood as one person.
import { loadContent } from './content';
import { portfolio } from './link';
import { picture } from './media';
import { portfolioOpen } from './pages';

export async function personData(description: string) {
  const { person, site, education, languages, skills, links, profiles } = loadContent();
  return {
    '@type': 'Person',
    '@id': portfolio('/#person'),
    name: person.name,
    alternateName: person.nameBangla || undefined,
    description,
    email: `mailto:${person.email}`,
    url: portfolioOpen ? site.url : import.meta.env.SITE,
    image: person.photo ? new URL((await picture(person.photo)).src, import.meta.env.SITE).href : undefined,
    alumniOf: education.filter((e) => /university/i.test(e.place)).map((e) => ({ '@type': 'CollegeOrUniversity', name: e.place })),
    address: person.location || undefined,
    knowsLanguage: languages.map((l) => l.name),
    knowsAbout: skills.flatMap((s) => s.items),
    sameAs: [...new Set([...links.map((l) => l.url), ...profiles.map((p) => p.url)])],
  };
}
