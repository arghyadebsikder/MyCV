import type { APIRoute } from 'astro';
import { loadContent } from '../lib/content';

export const GET: APIRoute = ({ site }) =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site!.href}</loc><lastmod>${loadContent().updated}</lastmod></url>\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml' },
  });
