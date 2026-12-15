import { copyCode } from '@/lib/copyCode';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from './Icon';
import { C } from './ui';

export function CopyTeam({ code, title, compact = false }: {
  code: string | null;
  title: string;
  compact?: boolean;
}) {
  const [status, setStatus] = useState<'idle' | 'busy' | 'success' | 'error'>('idle');

  useEffect(() => {
    if (status !== 'success') return;
    const timer = setTimeout(() => setStatus('idle'), 3000);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    if (!code || status === 'busy') return;
    setStatus('busy');
    try {
      setStatus(await copyCode(code) ? 'success' : 'error');
    } catch {
      setStatus('error');
    }
  }

  const copied = status === 'success';
  const label = copied ? 'Đã chép' : status === 'busy' ? 'Đang chép…' :
    compact ? 'Sao chép' : 'Sao chép đội hình';

  return (
    <View style={!compact && s.panel}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label + ' · ' + title}
        disabled={!code || status === 'busy'}
        onPress={copy}
        style={({ pressed }) => [
          s.button, compact && s.small, copied && s.success, (pressed || !code) && s.dim,
        ]}>
        <Icon name={copied ? 'check' : 'copy'} color={compact && !copied ? C.accent : '#fff'} size={20} />
        {!compact ? <Text accessibilityLiveRegion="polite" style={s.label}>{label}</Text> : null}
      </Pressable>
      {status === 'error' && code ? (
        <View style={[s.fallback, compact && { maxWidth: 130 }]}>
          <Text accessibilityRole="alert" style={s.hint}>Không chép được. Nhấn giữ mã để sao chép thủ công.</Text>
          <Text selectable style={s.code}>{code}</Text>
        </View>
      ) : null}
      {!compact && code ? (
        <Text style={s.hint}>Vào ĐTCL → Lập đội hình → Dán mã. Mã chỉ lưu tướng, không gồm vị trí, sao hay trang bị.</Text>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  panel: { gap: 8 },
  button: { flexDirection: 'row', gap: 9, minHeight: 48, justifyContent: 'center', alignItems: 'center', borderRadius: 28, backgroundColor: C.accent,
    borderWidth: 1, borderColor: C.line, boxShadow: '0 4px 10px #005eb128, inset 0 3px 7px #80bdff77' },
  small: { backgroundColor: '#d4eaffc9', width: 44, minHeight: 44, boxShadow: '0 3px 7px #1e67be1a, inset 0 2px 4px #ffffffdb' },
  success: { backgroundColor: '#00785f' },
  dim: { opacity: 0.5 },
  label: { color: '#fff', fontSize: 14, fontWeight: '800' },
  fallback: { gap: 6, marginVertical: 6 },
  code: { color: C.text, fontSize: 13 },
  hint: { color: C.dim, fontSize: 13, lineHeight: 19 },
});
