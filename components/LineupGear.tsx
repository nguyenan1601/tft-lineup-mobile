import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { roster, type Comp } from '@/lib/tft';
import { localizeAsset } from '@/lib/vi';
import { Icon } from './Icon';
import { Asset, C } from './ui';

type Props = {
  comp: Comp;
  units?: Awaited<ReturnType<typeof roster>>;
  width: number;
  onOpen: () => void;
};

export function LineupGear({ comp, units, width, onOpen }: Props) {
  const [expanded, setExpanded] = useState(false);
  const { bottom } = useSafeAreaInsets();
  const lineup = [...new Map(comp.finalComp
    .filter(unit => units?.get(unit.apiName)?.hexIndex)
    .map(unit => [unit.apiName, unit])).values()];
  if (!lineup.length) return null;

  // Reserve the gaps between champions and between the three equipment slots.
  const slot = Math.min(56, (width - 4 * (lineup.length - 1)) / lineup.length);
  const size = Math.min(44, slot);
  const itemSize = (slot - 2) / 3;
  const equipped = lineup.filter(unit => unit.items.length);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={'Xem bố trí ' + comp.title}
        accessibilityHint="Nhấn giữ để xem trang bị đề xuất"
        onPress={onOpen}
        onLongPress={equipped.length ? () => setExpanded(true) : undefined}
        style={s.roster}>
        {lineup.map(unit => (
          <View key={unit.apiName} style={[s.unit, { width: slot }]}>
            <Asset kind="champions/champion_icons" apiName={unit.apiName} size={size} radius={size / 4} />
            {unit.items.length > 0 && (
              <View style={s.gear}>
                {unit.items.map((item, index) => (
                  <Asset key={item + index} kind="items" apiName={item} size={itemSize} radius={3} />
                ))}
              </View>
            )}
          </View>
        ))}
      </Pressable>
      {expanded && (
        <Modal transparent animationType="fade" onRequestClose={() => setExpanded(false)}>
          <View style={s.overlay}>
            <Pressable style={StyleSheet.absoluteFill} accessible={false} onPress={() => setExpanded(false)} />
            <View style={[s.sheet, { paddingBottom: Math.max(20, bottom) }]}>
              <View style={s.row}>
                <View style={s.info}>
                  <Text style={s.title}>Trang bị đề xuất</Text>
                  <Text style={s.text}>{comp.title}</Text>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel="Đóng" hitSlop={10} onPress={() => setExpanded(false)}>
                  <Icon name="close" color={C.text} size={26} />
                </Pressable>
              </View>
              <ScrollView>
                {equipped.map(unit => (
                  <View key={unit.apiName} style={s.group}>
                    <View style={s.row}>
                      <Asset kind="champions/champion_icons" apiName={unit.apiName} size={36} radius={18} />
                      <Text style={s.name}>{units?.get(unit.apiName)?.name}</Text>
                    </View>
                    {unit.items.map((item, index) => (
                      <View key={item + index} style={s.row}>
                        <Asset kind="items" apiName={item} size={32} />
                        <Text style={s.text}>{localizeAsset('items', item).name}</Text>
                      </View>
                    ))}
                  </View>
                ))}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}

const s = StyleSheet.create({
  roster: { flexDirection: 'row', gap: 4, paddingTop: 14 },
  unit: { alignItems: 'center', gap: 3 },
  gear: { flexDirection: 'row', gap: 1 },
  overlay: { flex: 1, backgroundColor: '#11294b66', justifyContent: 'flex-end', alignItems: 'center' },
  sheet: { backgroundColor: '#f2f9ff', borderTopLeftRadius: 28, borderTopRightRadius: 28,
    width: '100%', maxWidth: 540, maxHeight: '80%', padding: 20, gap: 14 },
  group: { gap: 8, paddingVertical: 12, borderTopWidth: 1, borderColor: '#cfdfef' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  info: { flex: 1, gap: 4 },
  title: { color: C.text, fontSize: 19, fontWeight: '700' },
  name: { color: C.accent, fontSize: 16, fontWeight: '700' },
  text: { color: C.text, fontSize: 15, flexShrink: 1 },
});
