// Builds the website with the real content, with almost none, and with everything. Run: npm test
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const top = fileURLToPath(new URL('..', import.meta.url));
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'cv-'));
after(() => fs.rmSync(work, { recursive: true, force: true }));

const real = JSON.parse(fs.readFileSync(path.join(top, 'from-portfolio/portfolio.json'), 'utf8'));
const node = (args, env) => spawnSync(process.execPath, args, { cwd: top, encoding: 'utf8', env: { ...process.env, CV_OFFLINE: '1', ...env } });

function build(name, data, pages) {
  const content = path.join(work, name, 'content');
  const out = path.join(work, name, 'dist');
  fs.cpSync(path.join(top, 'from-portfolio'), content, { recursive: true });
  fs.writeFileSync(path.join(content, 'portfolio.json'), JSON.stringify(data));
  const list = path.join(work, name, 'pages.json');
  fs.writeFileSync(list, JSON.stringify(pages ?? JSON.parse(fs.readFileSync(path.join(top, 'pages.json'), 'utf8'))));
  const run = node(['node_modules/astro/bin/astro.mjs', 'build'], { CV_CONTENT_DIR: content, CV_OUT_DIR: out, CV_PAGES: list });
  assert.equal(run.status, 0, `${run.stdout}${run.stderr}`.slice(-1500));
  for (const file of ['index.html', '404.html', 'resume.pdf', 'sitemap.xml', 'og/home.png', 'icon-96.png']) assert.ok(fs.existsSync(path.join(out, file)), `${file} was not built`);
  return fs.readFileSync(path.join(out, 'index.html'), 'utf8');
}

test('the real content', () => {
  const html = build('real', real);
  for (const p of real.projects.filter((x) => !x.hidden)) assert.ok(html.includes(p.title), p.title);
});

test('every page is the same résumé with its own video', () => {
  const { pages, portfolioOpen } = JSON.parse(fs.readFileSync(path.join(top, 'pages.json'), 'utf8'));
  build('pages', real);
  const plain = pages.map(({ path: address, video }) => {
    const html = fs.readFileSync(path.join(work, 'pages/dist', address, 'index.html'), 'utf8');
    const id = video.split('/').pop();
    assert.ok(html.includes(`data-player="${id}"`), `${address} plays ${id}`);
    assert.equal(/<a [^>]*arghya\.online/.test(html), portfolioOpen, 'links to the portfolio only while it is open');
    return html.replaceAll(id, '').replace(/<picture[^]*?<\/picture>/, '').replaceAll(`"${address}`, '"/').replaceAll(`arghyadeb.cv${address}`, 'arghyadeb.cv/');
  });
  for (const html of plain) assert.equal(html, plain[0]);
});

test('only a name, a line and an email', () => {
  const html = build('little', { version: 2, updated: '2026-01-01', person: { name: 'A Person', tagline: 'Short line.', email: 'a@example.com' }, site: { url: 'https://example.com' } }, { portfolioOpen: true, pages: [{ path: '/' }] });
  assert.ok(html.includes('href="https://example.com"'), 'the portfolio is open, so there are links to it');
  assert.ok(!html.includes('data-player='), 'no video, no player');
  assert.ok(!html.includes('>Projects<'), 'no projects, no heading');
});

test('hidden entries stay out, work experience shows', () => {
  const html = build('more', { ...real, projects: [{ id: 'x', title: 'Not public yet', hidden: true }, ...real.projects], experience: [{ id: 'j', title: 'Mentor', place: 'A club', detail: 'What I did' }] });
  assert.ok(!html.includes('Not public yet'));
  assert.ok(html.includes('Mentor'));
});

test('the content script keeps a newer copy and survives a missing portfolio', () => {
  const portfolio = path.join(work, 'portfolio');
  const target = path.join(work, 'copy');
  const put = (updated, tagline) => {
    fs.mkdirSync(path.join(portfolio, 'content/images'), { recursive: true });
    fs.mkdirSync(path.join(portfolio, 'public'), { recursive: true });
    fs.writeFileSync(path.join(portfolio, 'content/portfolio.json'), JSON.stringify({ updated, person: { name: 'A', email: 'a@example.com', tagline }, site: { url: 'https://example.com' } }));
    fs.writeFileSync(path.join(portfolio, 'public/resume.pdf'), 'pdf');
  };
  const run = (dir = portfolio) => node(['scripts/get-content.mjs'], { CV_PORTFOLIO_DIR: dir, CV_CONTENT_DIR: target, CV_REPOSITORY: 'http://127.0.0.1:9/' });
  const line = () => JSON.parse(fs.readFileSync(path.join(target, 'portfolio.json'), 'utf8')).person.tagline;

  assert.equal(run(path.join(work, 'nowhere')).status, 1, 'no portfolio and no copy: stop');
  put('2026-02-01', 'first'); assert.equal(run().status, 0); assert.equal(line(), 'first');
  put('2026-02-01', 'same day'); run(); assert.equal(line(), 'same day');
  put('2026-01-01', 'older'); run(); assert.equal(line(), 'same day');
  assert.equal(run(path.join(work, 'nowhere')).status, 0, 'no portfolio, but a copy: go on'); assert.equal(line(), 'same day');
});
