// The portrait and the covers of the videos, resized when the site is built and served from /media/.
import path from 'node:path';
import sharp from 'sharp';
import { CONTENT_DIR, loadContent } from './content';
import { COVERS, loadPages } from './pages';

const WIDTHS = [480, 960, 1600];

// Served as AVIF, with WebP for browsers that cannot show AVIF.
const FORMATS = { avif: { quality: 55, effort: 2 }, webp: { quality: 76, smartSubsample: true } };

/** Covers of single pages are in thumbnails/, everything else comes from the portfolio. */
export const imagePath = (name: string) =>
  name.startsWith('thumbnails/') ? path.join(COVERS, name.slice('thumbnails/'.length)) : path.join(CONTENT_DIR, 'images', name);
const stem = (name: string) => name.replace(/[./]/g, '_');

async function sizes(name: string) {
  const meta = await sharp(imagePath(name)).metadata();
  const turned = (meta.orientation ?? 1) >= 5;
  const [width, height] = turned ? [meta.height!, meta.width!] : [meta.width!, meta.height!];
  return { ratio: height / width, widths: [...WIDTHS.filter((w) => w < width), Math.min(width, WIDTHS[WIDTHS.length - 1])] };
}

export async function picture(name: string) {
  const { ratio, widths } = await sizes(name);
  const width = widths[widths.length - 1];
  const list = (type: string) => widths.map((w) => `/media/${stem(name)}-${w}.${type} ${w}w`).join(', ');
  return { src: `/media/${stem(name)}-${width}.webp`, srcset: list('webp'), avif: list('avif'), width, height: Math.round(ratio * width) };
}

/** Every file that has to be made, for getStaticPaths. */
export async function mediaFiles() {
  const names = [...new Set([loadContent().person.photo, ...loadPages().map((p) => p.cover)].filter((name) => name !== undefined))];
  const files = names.map(async (name) => (await sizes(name)).widths.map((width) => ({ params: { file: `${stem(name)}-${width}` }, props: { name, width } })));
  return (await Promise.all(files)).flat();
}

export async function encode(name: string, width: number, format: keyof typeof FORMATS) {
  const image = sharp(imagePath(name)).rotate().resize({ width, withoutEnlargement: true });
  return new Uint8Array(await image[format](FORMATS[format]).toBuffer());
}
