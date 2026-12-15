import { Tabs } from 'expo-router';
import { useWindowDimensions, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dockHeight, FrostedDock } from '@/components/Liquid';
import { Icon, type IconName } from '@/components/Icon';
import { C } from '@/components/ui';

const tabIcon = (name: IconName) => function TabIcon({ focused, color }: { focused: boolean; color: ColorValue }) {
  return <Icon name={name} color={String(color ?? C.dim)} size={24} active={focused} />;
};

export default function TabLayout() {
  const { bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const inset = Math.max(10, (width - 530) / 2);
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: C.accent,
      tabBarInactiveTintColor: C.dim,
      tabBarLabelPosition: 'below-icon',
      tabBarHideOnKeyboard: true,
      tabBarBackground: () => <FrostedDock width={width - inset * 2} />,
      tabBarItemStyle: { borderRadius: 28 },
      tabBarStyle: {
        position: 'absolute', bottom: Math.max(12, bottom), left: inset, right: inset,
        height: dockHeight, padding: 5, paddingBottom: 5, paddingHorizontal: 5, borderRadius: dockHeight / 2,
        backgroundColor: 'transparent', borderColor: C.line, borderWidth: 1, borderTopWidth: 1,
        boxShadow: '0 6px 24px #1f458c35',
      },
      tabBarLabelStyle: { fontSize: 12, lineHeight: 17, fontWeight: '600' },
      sceneStyle: { backgroundColor: C.bg },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Đội hình', tabBarIcon: tabIcon('teams') }} />
      <Tabs.Screen name="items" options={{ title: 'Trang bị', tabBarIcon: tabIcon('sword') }} />
      <Tabs.Screen name="augments" options={{ title: 'Nâng cấp', tabBarIcon: tabIcon('gem') }} />
      <Tabs.Screen name="bis" options={{ title: 'Tướng', tabBarIcon: tabIcon('hero') }} />
    </Tabs>
  );
}
