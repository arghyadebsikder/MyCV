import { loadContent } from './content';

/** Address and attributes of a link. Everything outside this website opens in a tab of its own: <a {...link(url)}>. */
export function link(url: string, rel = '') {
  const own = new URL(import.meta.env.SITE);
  const to = new URL(url, own);
  if (!/^https?:$/.test(to.protocol) || to.host === own.host) return { href: url };
  return { href: url, target: '_blank', rel: `${rel} noopener`.trim() };
}

/** The address of a page on the portfolio: portfolio('/work/'). */
export const portfolio = (path: string) => new URL(path, loadContent().site.url).href;
