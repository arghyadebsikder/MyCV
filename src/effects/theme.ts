// Switching between light and dark. The new colours spread out in a circle from the given point.
const root = document.documentElement;
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let running: ViewTransition | null = null;

export const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches);

/** The colour of the browser's own bar on phones follows the page. */
function paintBar() {
  const colour = getComputedStyle(root).getPropertyValue('--bg').trim();
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', colour));
}

export async function switchTheme(x: number, y: number) {
  const apply = () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    paintBar();
  };
  if (reduced.matches || !document.startViewTransition) { apply(); return; }

  // Pulled again while the colours still spread: that spread ends at once and the new one starts.
  running?.skipTransition();
  root.classList.add('theme-spread');
  const change = running = document.startViewTransition(apply);
  try {
    await change.ready;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.animate(
      { clipPath: [`circle(6px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
      // The circle sets off at once and arrives softly.
      { duration: 850, easing: 'cubic-bezier(.3, .45, .2, 1)', pseudoElement: '::view-transition-new(root)', fill: 'both' },
    );
    await change.finished;
  } catch {
    // The browser skipped the animation, for example because the tab went to the background. The theme itself has changed.
  } finally {
    if (running === change) { root.classList.remove('theme-spread'); running = null; }
  }
}

if (root.dataset.theme) paintBar();
