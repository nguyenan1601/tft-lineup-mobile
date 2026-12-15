import { memo, useId } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePathname } from 'expo-router';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

export const glass = {
  backgroundColor: 'rgba(255,255,255,0.59)',
  borderColor: 'rgba(255,255,255,0.92)',
  borderWidth: 1,
  boxShadow: '0 5px 15px rgba(35,73,132,0.09), inset 0 1px 3px rgba(255,255,255,0.8)',
} as const;

export const dockHeight = 68;
export function useDockPadding() {
  const { bottom } = useSafeAreaInsets();
  return dockHeight + Math.max(bottom, 12) + 18;
}

const routes = ['/', '/items', '/augments', '/bis'];

export function FrostedDock({ width }: { width: number }) {
  const active = Math.max(0, routes.indexOf(usePathname()));
  const slot = (width - 12) / routes.length;
  const position = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(active * slot, { stiffness: 300, damping: 25 }) }],
  }));
  return (
    <View style={styles.frost}>
      {Platform.OS !== 'android' && (
        <BlurView intensity={65} tint="light" style={StyleSheet.absoluteFill} />
      )}
      <Animated.View style={[styles.lens, { width: slot }, position]} />
    </View>
  );
}

// A single static layer behind the list keeps scrolling independent of SVG rendering.
export const Liquid = memo(function Liquid() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const paint = (key: string) => `url(#${id}${key})`;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 390 844" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id+'sky'} x1="0%" y1="0%" x2="75%" y2="100%">
            <Stop stopColor="#eafaff" />
            <Stop offset=".31" stopColor="#b6e9fa" />
            <Stop offset=".68" stopColor="#e3e2ff" />
            <Stop offset="1" stopColor="#b5e6f9" />
          </LinearGradient>
          <LinearGradient id={id+'wave'} x1="10%" y1="10%" x2="90%" y2="68%">
            <Stop stopColor="#82d6fa" />
            <Stop offset=".32" stopColor="#a7bfff" />
            <Stop offset=".55" stopColor="#dacbff" />
            <Stop offset=".79" stopColor="#b4e5ff" />
            <Stop offset="1" stopColor="#7ddcd9" />
          </LinearGradient>
          <LinearGradient id={id+'shine'} x1="0%" y1="0%" x2="10%" y2="100%">
            <Stop stopColor="#fff" stopOpacity=".96" />
            <Stop offset=".48" stopColor="#fff" stopOpacity=".06" />
            <Stop offset="1" stopColor="#fff" stopOpacity=".6" />
          </LinearGradient>
          <RadialGradient id={id+'bubble'} cx="50%" cy="50%" r="50%">
            <Stop stopColor="#e6f5ff" stopOpacity=".1" />
            <Stop offset=".76" stopColor="#d4ebff" stopOpacity=".24" />
            <Stop offset=".92" stopColor="#fcffff" stopOpacity=".76" />
            <Stop offset="1" stopColor="#91c1f3" stopOpacity=".5" />
          </RadialGradient>
        </Defs>
        <Rect width="390" height="844" fill={paint('sky')} />
        <Path d="M72 -30C229 43 106 211 427 105V-30Z" fill={paint('wave')} />
        <Path d="M108 -22C213 18 172 143 319 120S410 26 426 25V97C217 241 156 104 153 61Z"
          fill={paint('shine')} stroke="#ffffff90" />
        <Circle cx="255" cy="31" r="44" fill={paint('bubble')} />
        <Circle cx="219" cy="67" r="8" fill={paint('bubble')} />
        <Path d="M-10 253Q178 380 259 263T460 183V380C143 373 220 606 -10 620Z" fill={paint('wave')} opacity=".65" />
        <Path d="M-30 392C194 568 221 307 422 310C204 349 143 595 -30 481Z" fill={paint('shine')} />
        <Path d="M-40 772C121 757 267 446 436 576V884H-40Z" fill={paint('wave')} />
        <Path d="M-10 760C180 706 271 491 415 581C243 558 285 757 -10 811Z" fill={paint('shine')} />
        <Circle cx="68" cy="710" r="85" fill={paint('bubble')} />
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({
  lens: {
    position: 'absolute', top: 5, left: 5, bottom: 5, borderRadius: 30,
    backgroundColor: '#c2e3ffde', borderWidth: 1, borderColor: '#ffffffdd',
    boxShadow: '0 2px 6px #19488920, inset 0 2px 5px #ffffffba',
  },
  frost: {
    ...StyleSheet.absoluteFill, overflow: 'hidden', borderRadius: dockHeight / 2,
    backgroundColor: Platform.OS === 'android' ? '#f6fbfff5' : '#f6fbff99',
  },
});
