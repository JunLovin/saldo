import { useColorScheme } from 'react-native';

const palettes = {
  dark: {
    background: '#0B0B0F',
    surface: '#17171C',
    border: '#26262D',
    text: '#F2F2F5',
    muted: '#8E8E99',
    accent: '#7CE0A3',
    onAccent: '#0B0B0F',
    negative: '#FF7A7A',
  },
  light: {
    background: '#F7F7F9',
    surface: '#FFFFFF',
    border: '#E4E4EA',
    text: '#111114',
    muted: '#6B6B76',
    accent: '#1F9D5B',
    onAccent: '#FFFFFF',
    negative: '#D64545',
  },
} as const;

export type Palette = { [K in keyof typeof palettes.dark]: string };

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = { md: 14, lg: 22 } as const;

export function useTheme(): Palette {
  return palettes[useColorScheme() === 'light' ? 'light' : 'dark'];
}

export function useIsDark(): boolean {
  return useColorScheme() !== 'light';
}
