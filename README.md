# arghyadeb.cv

The résumé of Arghya Deb Sikder (অর্ঘ্য দেব সিকদার) as a website of its own: the video résumé, the written résumé and the PDF.
It has the look of the portfolio at [www.arghya.online](https://www.arghya.online) and takes its words from there, so you never
write anything twice. Built with [Astro](https://astro.build), hosted for free on GitHub Pages.

The same résumé stands at these addresses. They differ only in the video and its cover:

| Address | Video |
|---|---|
| arghyadeb.cv, which opens the academic one | <https://youtu.be/VTBv2bdU4QM> |
| arghyadeb.cv/academic | <https://youtu.be/VTBv2bdU4QM> |
| arghyadeb.cv/general | <https://youtu.be/GYfmiySQSww> |
| arghyadeb.cv/onestudentonelaptop | <https://youtu.be/_hsmWgRZQCk> |

## See it on your computer

Double-click **`start-cv.bat`**. The first run installs what it needs, then your browser opens. From a terminal:

```
npm install
npm run dev
```

## Put it online (once)

A domain can belong to only one repository on GitHub, and until now `arghyadeb.cv` belonged to the portfolio. So it moves:

1. **This repository**, *Settings*, *Pages*: under *Build and deployment*, set *Source* to **GitHub Actions**.
2. Commit and push this folder. The *Actions* tab shows *Publish*; wait for the green tick.
3. **The portfolio repository**, *Settings*, *Pages*: press **Remove** next to the custom domain, then open the menu with the
   three dots at the top and choose **Unpublish site**. This does not touch www.arghya.online, which is on Vercel.
4. **This repository**, *Settings*, *Pages*: type `arghyadeb.cv` under *Custom domain* and press **Save**. Tick
   **Enforce HTTPS** as soon as GitHub lets you, which can take up to an hour.

Nothing changes where you bought the domain. Before step 4 the page looks broken at its `github.io` address, because it is made
for its own domain. If you pushed before step 1, the first run fails; open it under *Actions* and press *Re-run all jobs*.

## Change it

| What | Where |
|---|---|
| The addresses and their videos | Here, in `pages.json` |
| The cover of each video | Here, in `thumbnails/`: `academic`, `general` and `onestudentonelaptop` |
| Words, projects, results, skills | In the portfolio: `content/portfolio.json`, with its data form |
| The PDF | In the portfolio: `public/resume.pdf` |
| Portrait, tab icon, and the cover of a page that has none of its own | In the portfolio, with its data form |
| Layout and look | Here, in `src/` |
| The address | `astro.config.mjs`, `public/robots.txt`, the custom domain on GitHub, and *Address of the CV website* in the portfolio's form |

### While the portfolio is closed

www.arghya.online sends every visitor here for now. So `"portfolioOpen"` in `pages.json` is `false`, which leaves out every link to
the portfolio; they would only lead back here. To open the portfolio again:

1. In the portfolio, delete the `redirects` part of `vercel.json` (and the comma before it), then commit and push.
2. Here, set `"portfolioOpen"` to `true` in `pages.json`, then commit and push.

After every push the website is built and published again, in about two minutes. It also rebuilds every night at 03:17, Dhaka time,
to pick up changes in the portfolio. To have a change online at once: *Actions*, *Publish*, *Run workflow*.
GitHub switches the nightly run off after 60 days without a push here; the *Actions* tab then has a button to switch it on again.

## Where things are

```
pages.json          the addresses, their videos, and whether the portfolio is open
thumbnails/         the covers of the videos, named after the pages
from-portfolio/     copies of the portfolio's content; do not edit them here
scripts/            brings those copies up to date before every build
src/pages/          the résumé pages, "not found", the PDF, icons, share picture and sitemap
src/layouts/        everything around the content
src/components/     Opening (name and video), Written, Sheet (the résumé), Player, Header, Cord, Footer, ToTop
src/effects/        what moves: cord, theme (shared with the portfolio and other open tabs), scrolling, video player, lines and signature, back to the top
src/lib/            reading the content, pictures, pen letters
src/styles/         colours, sizes, letters, buttons
tests/              builds with real, little and extra content
.github/workflows/  publishes the website
```

The content comes from the folder `portfolio` next to this one. On GitHub, the workflow downloads the portfolio's repository
for it. If the portfolio cannot be read, the copy in `from-portfolio/` is used.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | The website on your computer, at http://localhost:4322 |
| `npm run build` | The finished website in `dist/` |
| `npm run content` | Only brings the content up to date |
| `npm run check` | Type check |
| `npm test` | Builds with real, little and extra content |

## Credits

Lettering: Hershey Simplex by A. V. Hershey, public domain. Typefaces: Anek Latin and Anek Bangla by Ek Type, SIL Open Font License.
Smooth scrolling: [Lenis](https://github.com/darkroomengineering/lenis), MIT.
