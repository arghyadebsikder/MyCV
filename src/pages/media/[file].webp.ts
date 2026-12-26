import type { APIRoute } from 'astro';
import { encode, mediaFiles } from '../../lib/media';

export const getStaticPaths = mediaFiles;

export const GET: APIRoute = async ({ props }) =>
  new Response(await encode(props.name, props.width, 'webp'), { headers: { 'Content-Type': 'image/webp' } });
