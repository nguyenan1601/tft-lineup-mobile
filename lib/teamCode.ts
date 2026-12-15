import type { Champion, Comp } from './tft';

// Team Planner v2 stores ten distinct champion IDs, with 000 for unused slots.
export function teamCode(
  comp: Pick<Comp, 'set' | 'finalComp'>,
  roster: ReadonlyMap<string, Pick<Champion, 'hexIndex' | 'cost' | 'set'>>,
): string | null {
  if (comp.set !== 19) return null;
  const ids = new Set<string>();
  for (const { apiName } of comp.finalComp) {
    const unit = roster.get(apiName);
    if (!unit || unit.set !== comp.set) return null;
    // Instruments and Infernal Idol appear on the board but have no planner ID.
    if (unit.cost === 0 && unit.hexIndex === '') continue;
    const id = unit.hexIndex;
    if (typeof id !== 'string' || !/^[0-9a-f]{3}$/i.test(id) || id === '000') return null;
    ids.add(id.toLowerCase());
  }
  if (!ids.size || ids.size > 10) return null;
  return `02${[...ids].join('').padEnd(30, '0')}TFTSet${comp.set}`;
}
