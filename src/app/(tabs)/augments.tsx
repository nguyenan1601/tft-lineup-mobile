import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { C, Chip, Detail, Empty, Header, Screen, TierSection } from '@/components/ui';
import { augments, augmentGroups, clearCache } from '@/lib/tft';
import { useDockPadding } from '@/components/Liquid';
import { localizeAsset } from '@/lib/vi';
import { useQuery } from '@/lib/useQuery';

const TIERS = ['S', 'A', 'B', 'C', 'D'];
const STAGES = ['All', '2-1', '3-2', '4-2'];

export default function AugmentsScreen() {
  const paddingBottom = useDockPadding();
  const groups = useQuery(augmentGroups);
  const meta = useQuery(augments);
  const [stage, setStage] = useState('All');
  const [level, setLevel] = useState(1);

  const byName = useMemo(
    () => new Map((meta.data ?? []).map((a) => [a.apiName, a])),
    [meta.data],
  );
  const tierlist = groups.data?.find((g) => g.stage === stage && g.augmenttier === level)?.tier;
  const tiers = TIERS.filter((t) => tierlist?.[t]?.length);

  return (
    <Screen loading={groups.loading && !groups.data}>
      <Header title="Nâng cấp" subtitle={`Mùa 19 · Theo vòng và bậc`} />
      <ScrollView horizontal style={{ flexGrow: 0, flexShrink: 0 }} showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
        {STAGES.map((st) => (
          <Chip key={st} label={st === 'All' ? 'Tất cả' : st} active={st === stage} onPress={() => setStage(st)} />
        ))}
        <View style={s.sep} />
        {[1, 2, 3].map((lv) => (
          <Chip key={lv} label={`Bậc ${lv}`} active={lv === level} onPress={() => setLevel(lv)} />
        ))}
      </ScrollView>
      <ScrollView
        contentContainerStyle={{ padding: 12, paddingBottom }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={clearCache} tintColor={C.accent} />}>
        {groups.error ? <Empty text="Không tải được nâng cấp. Kéo xuống để thử lại." /> : !tiers.length ? <Empty text="Không có dữ liệu cho lựa chọn này" /> : null}
        {tiers.map((tier) => (
          <TierSection key={tier} tier={tier} count={tierlist![tier].length}>
            {tierlist![tier].map((apiName) => (
              <Detail
                key={apiName}
                asset={localizeAsset('augments', apiName, byName.get(apiName))}
                kind="augments"
              />
            ))}
          </TierSection>
        ))}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  chips: { gap: 8, paddingHorizontal: 16, paddingBottom: 4, alignItems: 'center' },
  sep: { width: 1, height: 20, backgroundColor: C.line },
});
