const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "2025" -> "2025", "2025-10" -> "October 2025", "2025-10-21" -> "21 October 2025" */
export function formatDate(date?: string, label?: string): string {
  if (label) return label;
  if (!date) return '';
  const [y, m, d] = date.split('-');
  if (!m) return y;
  return `${d ? `${+d}\u00a0` : ''}${MONTHS[+m - 1]} ${y}`; // the day stays with its month at the end of a line
}

/** The date of something in a line of text, left out when it is only a year that its name already has. */
export const dateFor = (title: string, date?: string, label?: string) => {
  const when = formatDate(date, label);
  return /^\d{4}$/.test(when) && title.includes(when) ? '' : when;
};

export const sentenceList = (items: string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

export const youtubeId = (url?: string) =>
  url?.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/)?.[1] ?? '';
