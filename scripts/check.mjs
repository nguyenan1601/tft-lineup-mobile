// Runnable check for the data layer: node scripts/check.mjs
import titles from '../lib/vi/titles.json' with { type: 'json' };
import tips from '../lib/vi/tips.json' with { type: 'json' };
import itemsVi from '../lib/vi/items.json' with { type: 'json' };
import augmentsVi from '../lib/vi/augments.json' with { type: 'json' };
import { teamCode } from '../lib/teamCode.ts';

const SITE = 'https://tftacademy.com';
const PB = 'https://api.tftacademy.com';
const ok = (cond, msg) => {
  if (!cond) throw new Error('FAIL: ' + msg);
  console.log('ok -', msg);
};
const json = (u) => fetch(u).then((r) => r.json());

const { guides } = await json(`${SITE}/api/tierlist/comps`);
const comps = guides.filter((c) => c.isPublic && c.set === 19);
ok(comps.length > 0, `comps set19 public = ${comps.length}`);
ok(comps.every((c) => c.tier && c.compSlug && c.finalComp.length), 'every comp has tier/slug/finalComp');
ok(new Set(comps.map((c) => c.compSlug)).size === comps.length, 'compSlug unique (used as route param)');

for (const comp of comps) {
  if (!titles[comp.title]) throw new Error('Missing Vietnamese title: ' + comp.title);
  for (const text of [...comp.tips.map(t => t.tip), comp.augmentsTip].filter(Boolean)) {
    if (!tips[text.trim().replace(/\s+/g, ' ')]) throw new Error('Missing Vietnamese tip: ' + comp.compSlug);
  }
}
ok(comps.every(c => c.tips.every(t => /^Stage \d+$/.test(t.stage))), 'Vietnamese stage labels and guide coverage');
for (const [kind, translations] of [['items', itemsVi], ['augments', augmentsVi]]) {
  const assets = (await json(SITE + '/api/assets/' + kind + '?set=19'))[kind];
  const missing = assets.filter(a => {
    const vi = translations[a.apiName];
    return !vi?.name || !vi.description?.trim();
  });
  ok(!missing.length, kind + ' Vietnamese coverage ' + assets.length + ', missing: ' +
    missing.map(a => a.apiName).join(', '));
}

const { items_tierlists } = await json(`${SITE}/api/tierlist/items`);
const latest = new Map();
for (const row of items_tierlists.filter((r) => r.set === 19).sort((a, b) => b.updated.localeCompare(a.updated)))
  if (!latest.has(row.type)) latest.set(row.type, row.tier);
const types = [...latest].filter(([, tier]) => Object.values(tier).some((n) => n.length));
ok(types.length >= 2, `item types with tiers = ${types.map(([t]) => t).join('/')}`);

const { augments_tierlists } = await json(`${SITE}/api/tierlist/augments`);
const set19 = augments_tierlists.filter((r) => r.set === 19);
const key = (stage, level) => set19.find((r) => r.stage === stage && r.augmenttier === level);
ok(key('All', 1) && key('2-1', 2) && key('4-2', 3), 'augment stage x level matrix has the chips we show');

const { champions } = await json(`${SITE}/api/assets/champions?set=19`);
const roster = new Map(champions.map(c => [c.apiName, c]));
const encode = (...names) => teamCode({
  set: 19, finalComp: names.map(apiName => ({ apiName })),
}, roster);

// Published Set 19 example from https://tftez.gg/guides/team-codes/
const sample = ['Annie', 'Ashe', 'Lulu', 'Syndra', 'Taric', 'Yorick', 'Zac', 'Ziggs'];
ok(encode(...sample.map(name => 'DA_' + name + '19')) ===
  '023f03f241642e43043f442444000000TFTSet19', 'planner v2 reference code');
ok(encode('DA_Annie19', 'DA_Annie19', 'TFT19_Maracas') ===
  '023f0' + '0'.repeat(27) + 'TFTSet19', 'deduplicate and omit props');
ok(encode() === null && encode('DA_Annie19', 'unknown') === null, 'reject incomplete boards');
ok(encode(...champions.filter(c => c.hexIndex).slice(0, 11).map(c => c.apiName)) === null,
  'reject more than ten unique champions');
for (const comp of comps) {
  const code = teamCode(comp, roster);
  if (!/^02[0-9a-f]{30}TFTSet19$/.test(code)) throw new Error('Invalid code for ' + comp.title);
  const expected = new Set(comp.finalComp.filter(u => roster.get(u.apiName).cost > 0).map(u => u.apiName));
  const decoded = code.slice(2, 32).match(/.../g).filter(id => id !== '000')
    .map(id => champions.find(c => c.hexIndex.toLowerCase() === id)?.apiName);
  if (decoded.length !== expected.size || !decoded.every(name => expected.delete(name)))
    throw new Error('Planner mismatch for ' + comp.title);
}
console.log('ok - team codes round trip for ' + comps.length + ' comps');
const bis = champions.filter((c) => c.recommendedItems.length > 0);
ok(bis.length > 50, `BIS champions = ${bis.length}`);

const patch = (await json(`${PB}/api/collections/patch/records?perPage=1&sort=-created`)).items[0];
ok(/^\d+\.\d+/.test(patch.patch), `patch = ${patch.patch}`);

const [id, ctrl] = await (async () => {
  const ctrl = new AbortController();
  const res = await fetch(`${PB}/api/realtime`, { headers: { Accept: 'text/event-stream' }, signal: ctrl.signal });
  ok(res.ok && /text\/event-stream/.test(res.headers.get('content-type') ?? ''), 'realtime SSE stream opens');
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  while (!/event:PB_CONNECT/.test(buf)) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
  }
  return [JSON.parse(/event:PB_CONNECT\ndata:(\{.*\})/.exec(buf)?.[1] ?? '{}').clientId, ctrl];
})();
ok(!!id, 'realtime handshake returns server clientId');
const sub = await fetch(`${PB}/api/realtime`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ clientId: id, subscriptions: ['patch/*', 'better_guides/*'] }),
});
ok(sub.status === 204, `realtime subscribe -> ${sub.status}`);
ctrl.abort();

const icon = await fetch(`https://assets.tftacademy.com/champions/champion_icons/${comps[0].mainChampion.apiName}.webp`, { method: 'HEAD' });
ok(icon.status === 200, 'champion icon url pattern resolves');
console.log('\nall checks passed');
