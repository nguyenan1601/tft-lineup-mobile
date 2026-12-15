import type { Asset, Comp } from '../tft';
import augments from './augments.json';
import items from './items.json';
import titles from './titles.json';
import tips from './tips.json';

// Set 19, patch 19.1c. Names and augment text follow Riot Data Dragon 16.24.1 vi_VN.
// Match advice by source text so changed guides never display outdated instructions.
const titleMap: Record<string, string> = titles;
const tipMap: Record<string, string> = tips;
export const styles: Record<string, string> = {
  '4-Cost Fast 8': 'Lên 8 nhanh · Tướng 4 vàng',
  'Fast 9': 'Lên cấp 9 nhanh',
  '1-Cost Reroll': 'Tướng 1 vàng lên 3 sao',
  '2-Cost Reroll': 'Tướng 2 vàng lên 3 sao',
  '3-Cost Reroll': 'Tướng 3 vàng lên 3 sao',
};

function translateTip(text: string) {
  return tipMap[text.trim().replace(/\s+/g, ' ')] ?? text;
}

export function localizeComp(comp: Comp) {
  return {
    ...comp,
    originalTitle: comp.title,
    title: titleMap[comp.title] ?? comp.title,
    style: comp.style && (styles[comp.style] ?? comp.style),
    tips: comp.tips.map(({ stage, tip }) => ({
      stage: stage.replace(/^Stage (\d+)$/, 'Giai đoạn $1'),
      tip: translateTip(tip),
    })),
    augmentsTip: comp.augmentsTip && translateTip(comp.augmentsTip),
  };
}

const catalog: Record<'items' | 'augments', Partial<Record<string, Pick<Asset, 'name' | 'description'>>>> = {
  items, augments,
};

export function localizeAsset(kind: keyof typeof catalog, apiName: string, original?: Asset): Asset {
  const translation = catalog[kind][apiName];
  if (translation) return { apiName, ...translation };
  return original ?? { apiName, name: 'Đang tải thông tin…' };
}
