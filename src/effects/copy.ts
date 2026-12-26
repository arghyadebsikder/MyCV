// The "Copy email" button.
const copy = document.querySelector<HTMLButtonElement>('[data-copy]');
if (copy && navigator.clipboard) {
  copy.hidden = false;
  const label = copy.querySelector('[data-copy-label]')!;
  let timer = 0;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.copy!);
      copy.classList.add('is-done');
      label.textContent = 'Copied';
    } catch {
      label.textContent = 'Copy did not work';
    }
    clearTimeout(timer);
    timer = window.setTimeout(() => { copy.classList.remove('is-done'); label.textContent = 'Copy email'; }, 2200);
  });
}
export {};
