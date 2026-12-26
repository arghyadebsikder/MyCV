// How many problems are solved on Codeforces and VJudge: counted there when the site is built. If a site cannot be
// reached, the number in the portfolio's file is used.
import { loadContent, type Content } from './content';

type Profile = Content['profiles'][number];
const get = async (url: string) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`it answered ${res.status}`);
  return res.json() as Promise<any>;
};

const COUNT: Record<string, (handle: string) => Promise<number>> = {
  async codeforces(handle) {
    const { result } = await get(`https://codeforces.com/api/user.status?handle=${handle}`);
    const right = result.filter((s: any) => s.verdict === 'OK');
    return new Set(right.map((s: any) => `${s.problem.contestId ?? s.problem.problemsetName}-${s.problem.index}`)).size;
  },
  async vjudge(handle) {
    const { acRecords } = await get(`https://vjudge.net/user/solveDetail/${handle}`);
    return Object.values<unknown[]>(acRecords ?? {}).reduce((sum, list) => sum + list.length, 0);
  },
};

export function judges(): Promise<Profile[]> {
  return Promise.all(loadContent().profiles.filter((p) => p.network !== 'github').map(async (p) => {
    const count = COUNT[p.network ?? ''];
    if (!count || process.env.CV_OFFLINE) return p;
    try {
      const solved = await count(encodeURIComponent(p.handle));
      return solved ? { ...p, solved, checked: new Date().toISOString().slice(0, 10) } : p;
    } catch (e) {
      console.warn(`${p.name} could not be read (${(e as Error).message}). Using the number in portfolio.json.`);
      return p;
    }
  }));
}
