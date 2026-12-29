import { useColorScheme } from 'react-native';

/** All colours live here, so a screen never contains a colour code of its own. */
const light = {
  background: '#F5F6F1',
  surface: '#FFFFFF',
  border: '#D9DDD3',
  text: '#1B2A25',
  textMuted: '#55635D',
  primary: '#1F6F54',
  onPrimary: '#FFFFFF',
  primarySoft: '#E0EFE8',
  onPrimarySoft: '#17553F',
  dueSoft: '#FCEBD3',
  onDueSoft: '#7A3E05',
  danger: '#A8322A',
};

export type Theme = typeof light;

const dark: Theme = {
  background: '#101714',
  surface: '#1A2420',
  border: '#33423B',
  text: '#EDF3EF',
  textMuted: '#A5B5AD',
  primary: '#6FCBA6',
  onPrimary: '#0C2A1E',
  primarySoft: '#1F3D32',
  onPrimarySoft: '#A9E5CB',
  dueSoft: '#45300F',
  onDueSoft: '#F7CD93',
  danger: '#FF9A90',
};

export const themes = { light, dark };

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 10, md: 16, pill: 999 } as const;
export const fontSize = { small: 13, body: 16, title: 20, display: 28 } as const;

/** Smallest comfortable tap area, in points. */
export const TAP_SIZE = 48;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}
