// The icon of the browser tab: the picture chosen for the portfolio, else the drawn letter A in public/favicon.svg.
// The background is always clear; only phones get paper behind it, because they would fill a clear background with black.
import fs from 'node:fs';
import sharp from 'sharp';
import { loadContent } from './content';
import { imagePath } from './media';

const PAPER = '#f8f3e7';
const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };

export async function iconPng(size: number, solid = false): Promise<Buffer> {
  const { logo } = loadContent().site;
  if (logo) {
    const room = solid ? Math.round(size * 0.1) : 0;
    const icon = sharp(imagePath(logo)).rotate().resize(size - 2 * room, size - 2 * room, { fit: 'contain', background: CLEAR })
      .extend({ top: room, bottom: room, left: room, right: room, background: CLEAR });
    return (solid ? sharp(await icon.png().toBuffer()).flatten({ background: PAPER }) : icon).png().toBuffer();
  }
  const svg = fs.readFileSync('public/favicon.svg', 'utf8');
  // Phones round the corners themselves, so there the colour runs to the edge.
  return sharp(Buffer.from(solid ? svg.replace(/ rx="\d+"/, '') : svg), { density: 600 }).resize(size, size).png().toBuffer();
}
