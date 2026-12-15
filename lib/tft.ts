import { localizeComp } from './vi';

const SITE = 'https://tftacademy.com';
const ASSETS = 'https://assets.tftacademy.com';
const PB = 'https://api.tftacademy.com';

export type Unit = { apiName: string; stars: number; items: string[]; boardIndex?: number };
export type Comp = {
  id: string;
  title: string;
  tier: 'S' | 'A' | 'B' | 'C' | 'D' | 'X';
  compSlug: string;
  set: number;
  style: string | null;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | null;
  isPublic: boolean;
  mainChampion: { apiName: string; cost: number } | null;
  finalComp: Unit[];
  earlyComp: Unit[];
  altBuilds: Unit[];
  maxCap: (Unit & { predecessors: string[] })[];
  augments: { apiName: string }[];
  carousel: { apiName: string }[];
  tips: { stage: string; tip: string }[];
  augmentsTip: string | null;
};
export type Tierlists = Record<string, string[]>;
export type Asset = { apiName: string; name: string; description?: string; tier?: number };

const cache = new Map<string, Promise<unknown>>();
function get<T>(url: string): Promise<T> {
  if (!cache.has(url)) {
    const p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      return r.json();
    });
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return cache.get(url) as Promise<T>;
}

/** Reload after a realtime event / pull-to-refresh. */
export function clearCache() {
  cache.clear();
  version++;
  listeners.forEach((l) => l(version));
}
let version = 0;
const listeners = new Set<(v: number) => void>();
export function subscribeVersion(l: (v: number) => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}
export const getVersion = () => version;

export const icon = (kind: 'champions/champion_icons' | 'items' | 'augments', apiName: string) =>
  `${ASSETS}/${kind}/${apiName}.webp`;

export const comps = () =>
  get<{ guides: Comp[] }>(`${SITE}/api/tierlist/comps`).then((d) =>
    d.guides.filter((c) => c.isPublic && c.set === 19).map(localizeComp),
  );

export const itemTiers = () =>
  get<{ items_tierlists: { set: number; type: string; tier: Tierlists; updated: string }[] }>(
    `${SITE}/api/tierlist/items`,
  ).then((d) => {
    const latest = new Map<string, Tierlists>();
    const rows = d.items_tierlists
      .filter((r) => r.set === 19)
      .sort((a, b) => b.updated.localeCompare(a.updated));
    for (const row of rows) if (!latest.has(row.type)) latest.set(row.type, row.tier);
    return [...latest]
      .map(([type, tier]) => ({ type, tier }))
      .filter((t) => Object.values(t.tier).some((names) => names.length));
  });

export type AugGroup = { set: number; stage: string; augmenttier: number; tier: Tierlists };
export const augmentGroups = () =>
  get<{ augments_tierlists: AugGroup[] }>(`${SITE}/api/tierlist/augments`).then((d) =>
    d.augments_tierlists.filter((r) => r.set === 19),
  );

export const items = () =>
  get<{ items: Asset[] }>(`${SITE}/api/assets/items?set=19`).then((d) => d.items);
export const augments = () =>
  get<{ augments: Asset[] }>(`${SITE}/api/assets/augments?set=19`).then((d) =>
    d.augments.filter((a) => !a.tier || a.tier > 0),
  );

export type Champion = Asset & {
  cost: number; recommendedItems: string[]; role: string; hexIndex: string; set: number;
};
export const roster = async () => {
  const data = await get<{ champions: Champion[] }>(`${SITE}/api/assets/champions?set=19`);
  return new Map(data.champions.map((c) => [c.apiName, c]));
};
export const champions = async () =>
  [...(await roster()).values()].filter((c) => c.recommendedItems.length > 0);

export const patch = () =>
  get<{ items: { patch: string; updated: string }[] }>(
    `${PB}/api/collections/patch/records?perPage=1&sort=-created`,
  ).then((d) => d.items[0]?.patch ?? '');

/** PocketBase realtime (SSE): any change to comps/patch triggers a reload. */
export function subscribeRealtime() {
  const ctrl = new AbortController();
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  (async () => {
    while (!ctrl.signal.aborted) {
      try {
        const res = await fetch(`${PB}/api/realtime`, {
          headers: { Accept: 'text/event-stream' },
          signal: ctrl.signal,
        });
        if (!res.ok || !res.body) throw new Error(`sse ${res.status}`);
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = '';
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const parts = buf.split('\n\n');
          buf = parts.pop() ?? '';
          for (const part of parts) {
            const event = /^event:\s*(.+)$/m.exec(part)?.[1];
            if (event === 'PB_CONNECT') {
              const clientId = JSON.parse(/^data:(.+)$/m.exec(part)?.[1] ?? '{}').clientId;
              if (clientId)
                fetch(`${PB}/api/realtime`, {
                  method: 'POST',
                  headers: { 'content-type': 'application/json' },
                  body: JSON.stringify({
                    clientId,
                    subscriptions: [
                      'patch/*',
                      'better_guides/*',
                      'items_tierlist/*',
                      'augments_tierlist/*',
                    ],
                  }),
                }).catch(() => {});
            } else if (event) clearCache();
          }
        }
      } catch {}
      if (ctrl.signal.aborted) break;
      await sleep(5000);
    }
  })();
  return () => ctrl.abort();
}
