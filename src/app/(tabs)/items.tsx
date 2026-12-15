import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet } from 'react-native';

import { C, Chip, Detail, Empty, Header, Screen, TierSection } from '@/components/ui';
import { clearCache, itemTiers, items } from '@/lib/tft';
import { useDockPadding } from '@/components/Liquid';
import { localizeAsset } from '@/lib/vi';
import { useQuery } from '@/lib/useQuery';

const TIERS = ['S', 'A', 'B', 'C', 'D', 'X'];
const TIER_ORDER = ['craftables', 'radiants', 'ornns', 'emblems'];
const LABEL: Record<string, string> = {
  craftables: 'Ghép được',
  radiants: 'Ánh sáng',
  ornns: 'Tạo tác',
  emblems: 'Ấn',
};

export default function ItemsScreen() {
  const paddingBottom = useDockPadding();
  const types = useQuery(itemTiers);
  const meta = useQuery(items);
  const [type, setType] = useState<string>();

  const ordered = useMemo(
    () =>
      (types.data ?? [])
        .slice()
        .sort((a, b) => TIER_ORDER.indexOf(a.type) - TIER_ORDER.indexOf(b.type)),
    [types.data],
  );
  const active = type ?? ordered[0]?.type;
  const tierlist = ordered.find((t) => t.type === active)?.tier;
  const byName = useMemo(() => new Map((meta.data ?? []).map((i) => [i.apiName, i])), [meta.data]);
  const groups = TIERS.filter((t) => tierlist?.[t]?.length);

  return (
    <Screen loading={types.loading && !types.data}>
      <Header title="Xếp hạng trang bị" subtitle={`Mùa 19 · Chạm trang bị để xem chi tiết`} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={s.chips}>
        {(ordered ?? []).map((t) => (
          <Chip key={t.type} label={LABEL[t.type] ?? t.type} active={t.type === active} onPress={() => setType(t.type)} />
        ))}
      </ScrollView>
      <ScrollView
        contentContainerStyle={{ padding: 12, paddingBottom }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={clearCache} tintColor={C.accent} />}>
        {types.error ? <Empty text="Không tải được bảng trang bị. Kéo xuống để thử lại." /> : null}
        {groups.map((tier) => (
          <TierSection key={tier} tier={tier} count={tierlist![tier].length}>
            {tierlist![tier].map((apiName) => (
              <Detail key={apiName} asset={localizeAsset('items', apiName, byName.get(apiName))} kind="items" />
            ))}
          </TierSection>
        ))}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  chips: { gap: 8, paddingHorizontal: 16, paddingBottom: 6 },
});
