import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';

import { CopyTeam } from '@/components/CopyTeam';
import { Icon } from '@/components/Icon';
import { Asset, C, Chip, Empty, Header, Screen, TIER_COLOR } from '@/components/ui';
import { teamCode } from '@/lib/teamCode';
import { clearCache, comps, patch, roster, subscribeRealtime, type Comp } from '@/lib/tft';
import { glass, useDockPadding } from '@/components/Liquid';
import { useQuery } from '@/lib/useQuery';

const tiers = ['S', 'A', 'B', 'C', 'D', 'X'];
const normalize = (value: string) => value.trim().toLowerCase().replace(/['’]/g, '');

export default function CompsScreen() {
  const paddingBottom = useDockPadding();
  const compList = useQuery(comps);
  const units = useQuery(roster);
  const currentPatch = useQuery(patch);
  const [search, setSearch] = useState('');
  const [tier, setTier] = useState('');
  const { width } = useWindowDimensions();
  const columns = width >= 720 ? 2 : 1;
  const cardWidth = (Math.min(960, width) - 28 - 12 * (columns - 1)) / columns;

  useEffect(() => subscribeRealtime(), []);

  const available = useMemo(() => tiers.filter(t => compList.data?.some(c => c.tier === t)), [compList.data]);
  const list = useMemo(() => {
    const query = normalize(search);
    return (compList.data ?? []).filter(comp => {
      if (tier && comp.tier !== tier) return false;
      return !query || normalize(comp.title).includes(query) ||
        comp.finalComp.some(u => normalize(units.data?.get(u.apiName)?.name ?? u.apiName).includes(query));
    }).sort((a, b) => tiers.indexOf(a.tier) - tiers.indexOf(b.tier));
  }, [compList.data, units.data, search, tier]);

  return (
    <Screen loading={compList.loading && !compList.data}>
      <Header title="Đội hình" subtitle={`Mùa 19  ·  ${list.length} đội hình`} patch={currentPatch.data} />
      <View style={s.search}>
        <Icon name="search" color={C.dim} size={21} />
        <TextInput
          placeholder="Tìm đội hình hoặc tướng"
          placeholderTextColor={C.dim}
          accessibilityLabel="Tìm đội hình hoặc tướng"
          autoCorrect={false}
          value={search}
          onChangeText={setSearch}
          style={s.input}
        />
        {search ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Xóa tìm kiếm" hitSlop={10} onPress={() => setSearch('')}>
            <Icon name="close" color={C.dim} />
          </Pressable>
        ) : null}
      </View>
      <View style={s.filters}>
        {['', ...available].map(t => (
          <Chip key={t} label={t || 'Tất cả'} active={tier === t} onPress={() => setTier(t)} />
        ))}
      </View>
      {compList.error || units.error ? (
        <Pressable onPress={clearCache}><Text style={s.retry}>Không tải được dữ liệu mới. Chạm để thử lại.</Text></Pressable>
      ) : null}
      <FlatList
        key={columns + ':' + tier + ':' + search}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? s.columns : undefined}
        data={list}
        keyExtractor={comp => comp.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[s.list, { paddingBottom }]}
        refreshing={compList.loading || units.loading}
        onRefresh={clearCache}
        ListEmptyComponent={!compList.error ? <Empty text="Không tìm thấy đội hình" /> : undefined}
        renderItem={({ item }) => (
          <Lineup comp={item} units={units.data} width={cardWidth} />
        )}
      />
    </Screen>
  );
}

function Lineup({ comp, units, width }: {
  comp: Comp;
  units?: Awaited<ReturnType<typeof roster>>;
  width: number;
}) {
  const code = units ? teamCode(comp, units) : null;
  const names = [...new Set(comp.finalComp.map(u => u.apiName))].filter(n => units?.get(n)?.hexIndex);
  const size = Math.min(37, Math.floor((width - 28 - (names.length - 1) * 4) / Math.max(8, names.length)));
  const difficulty = comp.difficulty && { EASY: 'Dễ', MEDIUM: 'Trung bình', HARD: 'Khó' }[comp.difficulty];
  return (
    <View style={[s.card, { width }]}>
      <View style={s.top}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={comp.title}
          style={({ pressed }) => [s.comp, pressed && s.pressed]}
          onPress={() => router.push({ pathname: '/comp/[slug]', params: { slug: comp.compSlug } })}>
          <View>
            {comp.mainChampion ? (
              <Asset kind="champions/champion_icons" apiName={comp.mainChampion.apiName} size={46} radius={23} />
            ) : null}
            <View style={[s.badge, { backgroundColor: TIER_COLOR[comp.tier] }]}>
              <Text style={s.rank}>{comp.tier}</Text>
            </View>
          </View>
          <View style={s.info}>
            <Text style={s.name} numberOfLines={2}>{comp.title}</Text>
            <Text style={s.meta}>{[comp.style, difficulty].filter(Boolean).join('  ·  ')}</Text>
          </View>
        </Pressable>
        {code ? <CopyTeam key={code} title={comp.title} code={code} compact /> : null}
      </View>
      {names.length ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={'Xem bố trí ' + comp.title}
          onPress={() => router.push({ pathname: '/comp/[slug]', params: { slug: comp.compSlug } })}
          style={s.roster}>
          {names.map(name => <Asset key={name} kind="champions/champion_icons" apiName={name} size={size} radius={10} />)}
        </Pressable>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 13, marginHorizontal: 14,
    borderRadius: 26, ...glass },
  input: { minHeight: 45, flex: 1, minWidth: 0, color: C.text, fontSize: 15 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, paddingVertical: 12, gap: 7 },
  retry: { color: C.accent, padding: 14 },
  list: { paddingHorizontal: 14, gap: 11 },
  columns: { gap: 12 },
  card: { ...glass, padding: 12, borderRadius: 24 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  comp: { flexDirection: 'row', alignItems: 'center', gap: 13, flex: 1, minWidth: 0 },
  pressed: { opacity: 0.7 },
  badge: { position: 'absolute', right: -5, bottom: -4, borderRadius: 7, borderWidth: 2, borderColor: '#f5fbff',
    width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  rank: { fontSize: 12, fontWeight: '800', color: C.text },
  info: { flex: 1 },
  name: { color: C.text, fontSize: 16, fontWeight: '700', letterSpacing: -0.2 },
  meta: { color: C.dim, fontSize: 12, marginTop: 4 },
  roster: { flexDirection: 'row', gap: 4, paddingTop: 14 },
});
