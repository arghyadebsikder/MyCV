// The written résumé: the pen rules a line for each part as you reach it, and signs the sheet at the end.
const page = document.querySelector<HTMLElement>('[data-paper]');
const button = page?.querySelector<HTMLButtonElement>('[data-print]');
if (button) { button.hidden = false; button.addEventListener('click', () => print()); }

if (page && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const signature = page.querySelector<HTMLElement>('[data-signature]');
  const strokes = [...(signature?.querySelectorAll<SVGPathElement>('path') ?? [])];
  strokes.forEach((s) => { s.style.strokeDasharray = '1.02'; s.style.strokeDashoffset = '1.02'; s.style.opacity = '0'; });

  const sign = () => {
    const lengths = strokes.map((s) => Number(s.dataset.len) || 1);
    const speed = 2600 / lengths.reduce((a, b) => a + b, 0);
    let at = 200;
    strokes.forEach((s, i) => {
      const time = lengths[i] * speed;
      s.animate([{ strokeDashoffset: 1.02, opacity: 1 }, { strokeDashoffset: 0, opacity: 1 }], { duration: time, delay: at, fill: 'forwards' });
      at += time;
    });
  };

  page.classList.add('is-live');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      if (e.target === signature) sign(); else e.target.classList.add('is-in');
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  page.querySelectorAll('.paper section').forEach((s) => io.observe(s));
  if (signature) io.observe(signature);
}
export {};
