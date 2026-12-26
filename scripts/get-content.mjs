// Brings the content of the CV from the portfolio into from-portfolio/. Runs by itself before "npm run dev" and
// "npm run build".
//
// It reads the portfolio folder next to this one; on GitHub, the workflow puts one in place. Where there is no such
// folder it reads the portfolio's repository. If neither can be read, or it is older than what is here, the copy that
// is already in from-portfolio/ stays.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPOSITORY = process.env.CV_REPOSITORY || 'https://raw.githubusercontent.com/arghyadebsikder/portfolio/main/';
const top = fileURLToPath(new URL('..', import.meta.url));
const neighbour = path.resolve(top, process.env.CV_PORTFOLIO_DIR || '../portfolio');
const target = path.resolve(top, process.env.CV_CONTENT_DIR || 'from-portfolio');
const saved = path.join(target, 'portfolio.json');

const here = fs.existsSync(path.join(neighbour, 'content/portfolio.json'));
const from = here ? neighbour : REPOSITORY;
const read = async (file) => {
  if (here) return fs.readFileSync(path.join(neighbour, file));
  const res = await fetch(new URL(file, REPOSITORY), { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`${file}: the answer was ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
};
const parse = (bytes) => JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/, ''));

try {
  const json = await read('content/portfolio.json');
  const data = parse(json);
  if (!data.person?.name || !data.person.email || !data.site?.url) throw new Error('portfolio.json has no name, email or website address');

  const old = fs.existsSync(saved) ? parse(fs.readFileSync(saved)) : null;
  if (old && String(data.updated) < String(old.updated)) {
    console.log(`The portfolio (${data.updated}) is older than the copy in from-portfolio (${old.updated}). The copy stays.`);
  } else {
    // Everything is read before anything is written, so the copy is never half old and half new.
    const files = [['portfolio.json', json], ['resume.pdf', await read('public/resume.pdf')]];
    for (const name of new Set([data.person.photo, data.person.videoCover, data.site.logo].filter(Boolean))) {
      if (path.basename(name) !== name) throw new Error(`"${name}" is not the name of a picture`);
      files.push([`images/${name}`, await read(`content/images/${name}`)]);
    }
    fs.mkdirSync(path.join(target, 'images'), { recursive: true });
    for (const [name, bytes] of files) {
      const file = path.join(target, name);
      if (!fs.existsSync(file) || !fs.readFileSync(file).equals(bytes)) fs.writeFileSync(file, bytes);
    }
    console.log(`Content taken from ${from} (updated ${data.updated}).`);
  }
} catch (e) {
  if (!fs.existsSync(saved)) {
    console.error(`The portfolio could not be read from ${from} (${e.message}), and there is no copy in from-portfolio.`);
    process.exit(1);
  }
  console.warn(`The portfolio could not be read from ${from} (${e.message}). The copy in from-portfolio is used.`);
}
