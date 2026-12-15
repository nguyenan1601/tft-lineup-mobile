import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { glass, Liquid } from '@/components/Liquid';
import { Icon } from '@/components/Icon';
import { CopyTeam } from '@/components/CopyTeam';
import { teamCode } from '@/lib/teamCode';
import { Asset, C, Empty, TIER_COLOR } from '@/components/ui';
import { clearCache, comps, roster, type Unit } from '@/lib/tft';
import { useQuery } from '@/lib/useQuery';

const ROWS = 4;
const COLS = 7;

export default function CompDetail() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const units = useQuery(roster);
  const all = useQuery(comps);
  const { width } = useWindowDimensions();
  const comp = all.data?.find((c) => c.compSlug === slug);

  if (!comp) {
    return (
      <SafeAreaView style={s.screen}>
        <Back />
        {all.error ? <Retry /> : <Empty text={all.loading ? "Đang tải…" : "Không tìm thấy đội hình"} />}
      </SafeAreaView>
    );
  }

  const cell = (Math.min(width, 540) - 38) / (COLS + 0.5);
  const code = units.data ? teamCode(comp, units.data) : null;
  const names = [...new Set(comp.finalComp.map(u => units.data?.get(u.apiName))
    .filter(c => c?.hexIndex).map(c => c?.name))];
  const board = Array.from({ length: ROWS * COLS }, (_, i) =>
    comp.finalComp.find((u) => u.boardIndex === i),
  );

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <Liquid />
      <Back title={comp.title} tier={comp.tier} />
      <ScrollView contentContainerStyle={s.body}>
        {code ? (
          <CopyTeam key={code} code={code} title={comp.title} />
        ) : units.error ? <Retry /> : (
          <Text style={s.meta}>{units.loading ? 'Đang tải mã tướng…' : 'Không thể tạo mã hợp lệ cho đội hình này.'}</Text>
        )}
        {names.length ? <Text style={s.names}>{names.join(' · ')}</Text> : null}
        <Block title="Bố trí đội hình">
          <View style={s.board}>
            {Array.from({ length: ROWS }, (_, r) => (
              <View key={r} style={[s.boardRow, { marginLeft: r % 2 ? cell / 2 : 0 }]}>
                {board.slice(r * COLS, r * COLS + COLS).map((unit, i) => (
                  <View key={i} style={[s.cell, { width: cell }]}>
                    {unit ? <UnitIcon unit={unit} size={cell * 0.75} /> : (
                      <Icon name="hex" color="#41617B" active size={cell * 0.94} />
                    )}
                  </View>
                ))}
              </View>
            ))}
          </View>
        </Block>
        <Text style={s.meta}>
          {[comp.style, comp.difficulty && { EASY: 'Dễ', MEDIUM: 'Trung bình', HARD: 'Khó' }[comp.difficulty], `Mùa ${comp.set}`].filter(Boolean).join(' · ')}
        </Text>

        <Block title="Nâng cấp">
          <View style={[s.row, s.augments]}>
            {comp.augments.map((a) => (
              <Asset key={a.apiName} kind="augments" apiName={a.apiName} size={40} />
            ))}
          </View>
        </Block>

        <Block title="Ưu tiên đi chợ">
          <View style={s.row}>
            {comp.carousel.map((a) => (
              <Asset key={a.apiName} kind="items" apiName={a.apiName} size={36} />
            ))}
          </View>
        </Block>

        <Block title="Đầu trận">
          <UnitRow units={comp.earlyComp} />
        </Block>

        {comp.maxCap.length ? (
          <Block title="Đội hình tối đa">
            <UnitRow units={comp.maxCap} />
          </Block>
        ) : null}

        {comp.altBuilds.length ? (
          <Block title="Phương án khác">
            <UnitRow units={comp.altBuilds} />
          </Block>
        ) : null}

        {comp.tips.length ? (
          <Block title="Mẹo theo giai đoạn">
            <View style={{ gap: 10 }}>
              {comp.tips.map((t) => (
                <View key={t.stage + t.tip} style={s.tip}>
                  <Text style={s.tipStage}>{t.stage}</Text>
                  <Text style={s.tipText}>{t.tip.trim()}</Text>
                </View>
              ))}
            </View>
          </Block>
        ) : null}

        {comp.augmentsTip ? (
          <Block title="Lưu ý nâng cấp">
            <Text style={s.tipText}>{comp.augmentsTip.trim()}</Text>
          </Block>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function Retry() {
  return <Pressable onPress={clearCache}><Text style={s.names}>Không tải được dữ liệu. Chạm để thử lại.</Text></Pressable>;
}

function Back({ title, tier }: { title?: string; tier?: string }) {
  return (
    <View style={s.header}>
      <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={() => router.canGoBack() ? router.back() : router.replace("/")} style={s.back}>
        <Icon name="back" color={C.text} size={25} />
      </Pressable>
      {tier ? (
        <View style={[s.tierChip, { backgroundColor: TIER_COLOR[tier] ?? C.dim }]}>
          <Text style={s.tierChipText}>{tier}</Text>
        </View>
      ) : null}
      <Text style={s.title} numberOfLines={1}>
        {title ?? 'Đội hình'}
      </Text>
    </View>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View>
      <Text style={s.blockTitle}>{title}</Text>
      {children}
    </View>
  );
}

function UnitRow({ units }: { units: Unit[] }) {
  return (
    <View style={s.row}>
      {units.map((u, i) => (
        <UnitIcon key={u.apiName + i} unit={u} size={44} />
      ))}
    </View>
  );
}

function UnitIcon({ unit, size }: { unit: Unit; size: number }) {
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <View>
        <Asset kind="champions/champion_icons" apiName={unit.apiName} size={size} radius={size / 4} />
        {unit.stars === 3 ? <Text style={s.stars}>★★★</Text> : null}
      </View>
      <View style={[s.items, { minHeight: size * 0.34 }]}>
        {unit.items.slice(0, 3).map((it, i) => (
          <Asset key={it + i} kind="items" apiName={it} size={size * 0.34} radius={3} />
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  body: { width: '100%', maxWidth: 660, alignSelf: 'center', padding: 12, paddingBottom: 40, gap: 16 },
  screen: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12 },
  back: { width: 44, height: 44, ...glass, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  tierChip: { width: 24, height: 24, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  tierChipText: { color: '#0a0a0c', fontWeight: '900', fontSize: 13 },
  title: { color: C.text, fontSize: 18, fontWeight: '800', flex: 1 },
  names: { color: C.text, lineHeight: 21, fontWeight: '600' },
  board: { alignSelf: 'center', ...glass, borderRadius: 22, padding: 6 },
  boardRow: { flexDirection: 'row' },
  cell: { aspectRatio: 0.9, alignItems: 'center', justifyContent: 'center', padding: 4 },
  meta: { color: C.dim, fontSize: 13 },
  blockTitle: { color: C.accent, fontSize: 15, fontWeight: '700', marginBottom: 8 },
  augments: { backgroundColor: '#203759eb', padding: 10, borderRadius: 20, alignSelf: 'flex-start' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'flex-start' },
  items: { flexDirection: 'row', gap: 1 },
  stars: { position: 'absolute', bottom: -6, alignSelf: 'center', fontSize: 8, color: '#ffd700', backgroundColor: '#273963', borderRadius: 4 },
  tip: { ...glass, borderRadius: 18, padding: 14 },
  tipStage: { color: C.gold, fontSize: 11, fontWeight: '800', marginBottom: 3 },
  tipText: { color: C.dim, fontSize: 13, lineHeight: 19 },
});
