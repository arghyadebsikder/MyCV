// The PDF is the one of the portfolio, so there is only one to replace: public/resume.pdf over there.
import fs from 'node:fs';
import path from 'node:path';
import type { APIRoute } from 'astro';
import { CONTENT_DIR } from '../lib/content';

export const GET: APIRoute = () =>
  new Response(new Uint8Array(fs.readFileSync(path.join(CONTENT_DIR, 'resume.pdf'))), { headers: { 'Content-Type': 'application/pdf' } });
