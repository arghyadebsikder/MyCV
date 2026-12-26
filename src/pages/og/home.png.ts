// The picture that shows when the CV website is shared.
import type { APIRoute } from 'astro';
import { loadContent } from '../../lib/content';
import { shareImage } from '../../lib/share';

export const GET: APIRoute = async ({ site }) =>
  new Response(await shareImage(`Resume of ${loadContent().person.name}`, site!.host), { headers: { 'Content-Type': 'image/png' } });
