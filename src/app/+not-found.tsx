import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { C } from '@/components/ui';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Không tìm thấy trang' }} />
      <View style={styles.container}>
        <Text style={styles.title}>Trang này không tồn tại.</Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Về danh sách đội hình</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: C.bg },
  title: { fontSize: 20, fontWeight: 'bold', color: C.text },
  link: { marginTop: 15, paddingVertical: 15 },
  linkText: { fontSize: 14, color: C.gold },
});
