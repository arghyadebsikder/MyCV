// The pages of this website. They are the same résumé; only the video and its cover differ. The list is in pages.json,
// the covers are in thumbnails/.
import fs from 'node:fs';
import path from 'node:path';
import { loadContent } from './content';

export interface ResumePage { path: string; video?: string; cover?: string }

export const COVERS = path.resolve('thumbnails');
const settings = JSON.parse(fs.readFileSync(path.resolve(process.env.CV_PAGES || 'pages.json'), 'utf8').replace(/^\uFEFF/, '')) as {
  portfolioOpen: boolean;
  pages: { path: string; video?: string; thumbnail?: string }[];
};

/** Off while www.arghya.online sends its visitors here: a link to it would only lead back to this website. */
export const portfolioOpen = settings.portfolioOpen;

export function loadPages(): ResumePage[] {
  const { videoResume, videoCover } = loadContent().person;
  const files = fs.existsSync(COVERS) ? fs.readdirSync(COVERS) : [];
  return settings.pages.map(({ path: address, video, thumbnail }) => {
    const own = thumbnail && files.find((f) => /\.(webp|jpe?g|png)$/i.test(f) && path.parse(f).name.toLowerCase() === thumbnail.toLowerCase());
    return { path: address, video: video || videoResume, cover: own ? `thumbnails/${own}` : videoCover };
  });
}
