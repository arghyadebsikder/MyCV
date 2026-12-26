# arghyadeb.cv

- The video résumé and the written résumé, at four addresses that differ only in video and cover (`pages.json`, `thumbnails/`). `/` and `/academic/` are the same page; change both together. Keep them the same otherwise. `portfolioOpen: false` there leaves out links to the portfolio while www.arghya.online redirects here (its `vercel.json`). Every fact comes from the portfolio (the folder `portfolio` next to this one). Never edit `from-portfolio/`: `scripts/get-content.mjs` writes over it. Do not invent content.
- The look is the portfolio's: see its `DESIGN.md`. Tokens, player, cord and header started as copies of the portfolio's files; when one is fixed there, check the one here.
- Someone who opens a CV wants to read it at once, so there is no opening animation. Nothing may change suddenly either.
- Smooth scrolling is Lenis 1.3.27 (pinned) in `src/effects/smooth-scroll.ts` with `src/styles/smooth-scroll.css`; the menu calls `SmoothScroll.lock(reason)` and `unlock(reason)`.
- Published by `.github/workflows/publish.yml` on GitHub Pages. A `CNAME` file has no effect there; the domain is set in the repository's settings.
