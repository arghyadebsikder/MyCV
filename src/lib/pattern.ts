// Contour lines drawn by code, behind the cover of the video.
function rnd(seed: string) {
  let h = 2166136261;
  for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
}

/** Contour lines from a seed: the same video always gets the same drawing. */
export function pattern(id: string, w = 640, h = 260): string {
  const r = rnd(id);
  const a = [r() * 6, r() * 6, r() * 6];
  const f = [1 + r() * 3, 2 + r() * 4];
  const rows = 18;
  const STEP = 12;
  let paths = '';
  for (let i = 0; i < rows; i++) {
    const y0 = ((i + 1) * h) / (rows + 1) + h * 0.08;
    let d = '';
    let px = 0, py = 0;
    for (let x = 0; x <= w + STEP - 1; x += STEP) {
      const at = Math.min(x, w);
      const t = at / w;
      const env = Math.exp(-(((t - 0.5 - 0.22 * Math.sin(a[0] + i * 0.09)) * 3.2) ** 2));
      const y = Math.round(Math.max(1, Math.min(h - 1, y0 - env * (h * 0.2) * (Math.sin(f[0] * t * 6.3 + a[1] + i * 0.22) * 0.5 + 0.5) * (0.6 + 0.4 * Math.sin(f[1] * t * 6.3 + a[2])))));
      // relative moves keep the page small
      d += x ? `${at - px} ${y - py} ` : `M0 ${y}l`;
      px = at; py = y;
    }
    paths += `<path d="${d.trim().replace(/ -/g, '-')}" pathLength="1"/>`;
  }
  return svg(`0 0 ${w} ${h}`, paths, 1.4, 'preserveAspectRatio="none"');
}

const svg = (viewBox: string, body: string, width = 2, extra = '') =>
  `<svg viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" ${extra}>${body}</svg>`;
