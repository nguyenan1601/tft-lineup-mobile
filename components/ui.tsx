import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { glass, Liquid } from './Liquid';
import { Crest, Icon } from './Icon';
import { icon } from '@/lib/tft';

export const C = {
  bg: '#DCF3FF',
  card: glass.backgroundColor,
  line: glass.borderColor,
  text: '#102747',
  dim: '#405678',
  accent: '#1357B7',
  gold: '#935010',
};

export const TIER_COLOR: Record<string, string> = {
  S: '#FF8995', A: '#FFD486', B: '#73DFC2', C: '#8FB9FF', D: '#CAA4FB', X: '#C2CADA',
};

export function Header({ title, subtitle, patch }: { title: string; subtitle: string; patch?: string }) {
  return (
    <View style={s.header}>
      <View style={s.logo}><Crest size={33} /></View>
      <View style={{ flex: 1 }}>
        <Text accessibilityRole="header" style={s.title}>{title}</Text>
        <Text style={s.subtitle}>{subtitle}</Text>
      </View>
      {patch ? <View style={s.patch}>
        <View style={s.dot} />
        <Text style={s.version}>{patch}</Text>
      </View> : null}
    </View>
  );
}

/** asset: champions -> 'champions/champion_icons' */
export function Asset({
  kind,
  apiName,
  size = 44,
  radius = 8,
  dim = false,
}: {
  kind: 'champions/champion_icons' | 'items' | 'augments';
  apiName: string;
  size?: number;
  radius?: number;
  dim?: boolean;
}) {
  return (
    <Image
      source={{ uri: icon(kind, apiName) }}
      style={{ width: size, height: size, borderRadius: radius, opacity: dim ? 0.35 : 1 }}
      resizeMode="contain"
    />
  );
}

export function Screen({ children, loading }: { children: ReactNode; loading?: boolean }) {
  return (
    <View style={s.canvas}>
      <Liquid />
      <SafeAreaView style={s.screen} edges={['top']}>
        {loading ? <ActivityIndicator color={C.accent} style={{ marginTop: 40 }} /> : children}
      </SafeAreaView>
    </View>
  );
}

export function TierSection({
  tier,
  count,
  children,
}: {
  tier: string;
  count: number;
  children: ReactNode;
}) {
  const color = TIER_COLOR[tier] ?? C.dim;
  return (
    <View style={s.tierBlock}>
      <View style={s.tierHeader}>
        <View style={[s.tierBadge, { backgroundColor: color }]}>
          <Text style={s.tierLetter}>{tier}</Text>
        </View>
        <View style={s.rule} />
        <Text style={s.tierCount}>{count}</Text>
      </View>
      <View style={s.tierBody}>{children}</View>
    </View>
  );
}

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} onPress={onPress} style={[s.chip, active && s.chipActive]}>
      <Text style={[s.chipText, active && s.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

/** Bottom-sheet style detail for a single asset (item / augment). */
export function Detail({
  asset,
  kind = 'items',
  size = 44,
}: {
  asset: { apiName: string; name: string; description?: string };
  kind?: 'items' | 'augments';
  size?: number;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={asset.name} style={[s.tile, kind === 'augments' && s.augment]} onPress={() => setOpen(true)}>
        <Asset kind={kind} apiName={asset.apiName} size={size} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={s.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={s.sheet} onPress={() => {}}>
            <View style={s.tierHeader}>
              <Asset kind={kind} apiName={asset.apiName} />
              <Text style={s.sheetTitle}>{asset.name}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Đóng" hitSlop={10} onPress={() => setOpen(false)}>
                <Icon name="close" color={C.dim} />
              </Pressable>
            </View>
            <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
              <Text style={s.sheetBody}>{stripTags(asset.description ?? '')}</Text>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const stripTags = (html: string) => html.replace(/<[^>]+>/g, '').replace(/\n{3,}/g, '\n\n').trim();

export function Empty({ text }: { text: string }) {
  return <Text style={{ color: C.dim, textAlign: 'center', marginTop: 40 }}>{text}</Text>;
}

const s = StyleSheet.create({
  canvas: { flex: 1, backgroundColor: C.bg },
  screen: { flex: 1, width: '100%', maxWidth: 960, alignSelf: 'center' },
  logo: { width: 48, height: 48, borderRadius: 18, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#163c69', borderWidth: 1, borderColor: C.line, boxShadow: '0 4px 9px #27599940, inset 0 3px 8px #80bcf966' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 16, paddingVertical: 18 },
  title: { color: C.text, fontSize: 25, letterSpacing: -0.6, fontWeight: '700' },
  subtitle: { color: C.dim, fontSize: 13, marginTop: 3 },
  patch: { flexDirection: 'row', alignItems: 'center', gap: 7, ...glass, paddingVertical: 6, paddingHorizontal: 11, borderRadius: 20 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#008766' },
  version: { color: C.accent, fontSize: 13, fontWeight: '700' },
  tierBlock: { marginBottom: 22, gap: 12 },
  tierHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rule: { flex: 1, height: 1, backgroundColor: '#6995c466' },
  tierBadge: { width: 28, height: 26, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  tierLetter: { color: C.text, fontWeight: '800', fontSize: 16 },
  tierBody: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tierCount: { fontSize: 13, color: C.dim, fontWeight: '600' },
  tile: { ...glass, padding: 3, borderRadius: 14 },
  augment: { backgroundColor: '#203759e6' },
  chip: {
    paddingHorizontal: 14, minHeight: 38, justifyContent: 'center', alignItems: 'center',
    borderRadius: 24, ...glass,
  },
  chipActive: { backgroundColor: C.accent, borderColor: '#ffffffb8', boxShadow: '0 3px 8px #1253c638, inset 0 3px 7px #8ac8ff88' },
  chipText: { color: C.dim, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  backdrop: { flex: 1, backgroundColor: '#11294b66', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#f2f9fffa',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    paddingBottom: 34,
    gap: 12,
    borderTopWidth: 1,
    borderColor: C.line,
  },
  sheetTitle: { flex: 1, color: C.text, fontSize: 18, fontWeight: '800' },
  sheetBody: { color: C.dim, fontSize: 14, lineHeight: 20 },
});
