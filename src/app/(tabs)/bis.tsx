import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { Asset, C, Chip, Empty, Header, Screen } from '@/components/ui';
import { champions, clearCache } from '@/lib/tft';
import { glass, useDockPadding } from '@/components/Liquid';
import { useQuery } from '@/lib/useQuery';

const ROLES: Record<string, string> = {
  All: 'Tất cả', Tank: 'Đỡ đòn', Marksman: 'Xạ thủ', Caster: 'Pháp sư',
  Fighter: 'Đấu sĩ', Assassin: 'Sát thủ', Specialist: 'Chuyên gia',
};

export default function BisScreen() {
  const paddingBottom = useDockPadding();
  const champs = useQuery(champions);
  const [role, setRole] = useState('All');

  const list = useMemo(() => {
    const all = (champs.data ?? []).slice().sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));
    return role === 'All'
      ? all
      : all.filter((c) => c.role?.toLowerCase().includes(role.toLowerCase()));
  }, [champs.data, role]);

  return (
    <Screen loading={champs.loading && !champs.data}>
      <Header title="Trang bị theo tướng" subtitle={`Mùa 19 · ${list.length} tướng`} />
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={Object.keys(ROLES)}
        keyExtractor={(r) => r}
        style={{ flexGrow: 0, flexShrink: 0 }}
        contentContainerStyle={s.chips}
        renderItem={({ item }) => (
          <Chip label={ROLES[item]} active={item === role} onPress={() => setRole(item)} />
        )}
      />
      <FlatList
        data={list}
        keyExtractor={(c) => c.apiName}
        contentContainerStyle={{ padding: 12, paddingBottom }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={clearCache} tintColor={C.accent} />}
        ListEmptyComponent={champs.error ? <Empty text="Không tải được danh sách tướng. Kéo xuống để thử lại." /> : undefined}
        renderItem={({ item }) => (
          <View style={s.row}>
            <Asset kind="champions/champion_icons" apiName={item.apiName} size={44} radius={22} />
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{item.name}</Text>
              <Text style={s.meta}>
                {item.cost} vàng{item.role ? ` · ${ROLES[item.role.split(" ").pop()!] ?? item.role}` : ''}
              </Text>
            </View>
            <View style={s.slots}>
              {item.recommendedItems.slice(0, 3).map((it, i) => (
                <Asset key={it + i} kind="items" apiName={it} size={30} radius={6} />
              ))}
            </View>
          </View>
        )}
      />
    </Screen>
  );
}

const s = StyleSheet.create({
  chips: { gap: 8, paddingHorizontal: 16, paddingBottom: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    ...glass,
    borderRadius: 20,
    padding: 10,
    marginBottom: 8,
  },
  name: { color: C.text, fontSize: 15, fontWeight: '700' },
  meta: { color: C.dim, fontSize: 11, marginTop: 1 },
  slots: { maxWidth: '43%', flexWrap: 'wrap', justifyContent: 'flex-end', flexDirection: 'row', gap: 4 },
});
