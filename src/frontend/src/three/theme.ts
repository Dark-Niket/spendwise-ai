import type { ThemeId } from '../components/AppShell';

export interface ThreePalette {
  id: ThemeId;
  isDark: boolean;
  bg: string;
  surface: string;
  ink: string;
  accent: string;
  accentGlow: string;
  chassis: string;
  chassisTrim: string;
  desk: string;
  ambient: string;
  keyLight: string;
  rimLight: string;
  success: string;
  warning: string;
}

export const THREE_PALETTES: Record<ThemeId, ThreePalette> = {
  'dark-graphite': {
    id: 'dark-graphite',
    isDark: true,
    bg: '#0b0d11',
    surface: '#141820',
    ink: '#f1f3f5',
    accent: '#3b82f6',
    accentGlow: '#60a5fa',
    chassis: '#1b2029',
    chassisTrim: '#3a4252',
    desk: '#0d1016',
    ambient: '#94a3b8',
    keyLight: '#f8fafc',
    rimLight: '#60a5fa',
    success: '#34d399',
    warning: '#eab308',
  },
  'dark-ink': {
    id: 'dark-ink',
    isDark: true,
    bg: '#080d16',
    surface: '#0f1724',
    ink: '#edf2f7',
    accent: '#0ea5e9',
    accentGlow: '#38bdf8',
    chassis: '#142033',
    chassisTrim: '#314766',
    desk: '#09101c',
    ambient: '#7dd3fc',
    keyLight: '#f1f5f9',
    rimLight: '#38bdf8',
    success: '#34d399',
    warning: '#fbbf24',
  },
  'light-paper': {
    id: 'light-paper',
    isDark: false,
    bg: '#fff8ed',
    surface: '#fffcf6',
    ink: '#4a2518',
    accent: '#e2442d',
    accentGlow: '#f6bd45',
    chassis: '#f2e6d3',
    chassisTrim: '#713d2c',
    desk: '#f8f0e2',
    ambient: '#fff8ed',
    keyLight: '#fffaf0',
    rimLight: '#e2442d',
    success: '#2e6b47',
    warning: '#f6bd45',
  },
  'light-swiss': {
    id: 'light-swiss',
    isDark: false,
    bg: '#f4f6f9',
    surface: '#ffffff',
    ink: '#0f172a',
    accent: '#0f766e',
    accentGlow: '#14b8a6',
    chassis: '#dde3ec',
    chassisTrim: '#8b99ad',
    desk: '#e8edf4',
    ambient: '#f1f5f9',
    keyLight: '#ffffff',
    rimLight: '#14b8a6',
    success: '#047857',
    warning: '#d97706',
  },
};

export function getThreePalette(theme: ThemeId): ThreePalette {
  return THREE_PALETTES[theme] ?? THREE_PALETTES['dark-graphite'];
}
