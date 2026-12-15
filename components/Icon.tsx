import Svg, { Path } from 'react-native-svg';

const paths = {
  teams: 'M12 2 21 7 12 12 3 7Z M3 12l9 5 9-5 M3 17l9 5 9-5',
  sword: 'M20.8 3.2 20 9 10 17 7 14 15 4Z M4 12l8 8 M7.8 16.2 3 21 M2 20l2 2',
  gem: 'M12 2 21 7v10l-9 5-9-5V7Z M12 7l3.5 5-3.5 5-3.5-5Z',
  hero: 'M4 20v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1 M16 6.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M9 16l3 3 3-3',
  search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z M16 16l5 5',
  close: 'M6 6l12 12 M6 18 18 6',
  copy: 'M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2',
  check: 'M4 12l5 5L20 6',
  back: 'M14 5l-7 7 7 7',
  hex: 'M12 1 22 6.5v11L12 23 2 17.5v-11Z',
};

export type IconName = keyof typeof paths;

export function Icon({ name, color, size = 22, active = false }: {
  name: IconName;
  color: string;
  size?: number;
  active?: boolean;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={paths[name]} stroke={color} strokeWidth={name === 'hex' ? 0.55 : active ? 2.2 : 1.8}
        strokeLinecap="round" strokeLinejoin="round" fill={active ? color : 'none'} fillOpacity={0.16} />
    </Svg>
  );
}

export function Crest({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path fill="#65EAD1" d="M20 1 37 10.5 30 14.5 20 9 10 14.5 3 10.5Z"/>
      <Path fill="#38BEAE" d="M3 14 10 18 10 25 18.5 30V38L3 29Z"/>
      <Path fill="#65EAD1" d="M37 14 30 18 30 25 21.5 30V38L37 29Z"/>
      <Path fill="#FFCE79" d="M20 12 26 20 20 28 14 20Z"/>
    </Svg>
  );
}
