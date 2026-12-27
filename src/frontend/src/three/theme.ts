import {
  parseThemeId,
  type ColorPaletteId,
  type ThemeId,
} from '../components/AppShell';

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

const PALETTE_ACCENTS: Record<
  ColorPaletteId,
  { accent: string; glowDark: string; glowLight: string; darkBg: string; darkChassis: string; lightBg: string; lightChassis: string }
> = {
  terracotta: {
    accent: '#e2442d',
    glowDark: '#fb7185',
    glowLight: '#e2442d',
    darkBg: '#110a0c',
    darkChassis: '#221418',
    lightBg: '#fff8ed',
    lightChassis: '#f2e6d3',
  },
  ocean: {
    accent: '#0284c7',
    glowDark: '#38bdf8',
    glowLight: '#0284c7',
    darkBg: '#070d16',
    darkChassis: '#122033',
    lightBg: '#f0f7fa',
    lightChassis: '#d4ebf7',
  },
  emerald: {
    accent: '#10b981',
    glowDark: '#34d399',
    glowLight: '#059669',
    darkBg: '#06110d',
    darkChassis: '#13281f',
    lightBg: '#f1faf6',
    lightChassis: '#d1fae5',
  },
  plum: {
    accent: '#9333ea',
    glowDark: '#c084fc',
    glowLight: '#7e22ce',
    darkBg: '#0e0916',
    darkChassis: '#211834',
    lightBg: '#f7f4ff',
    lightChassis: '#e9d5ff',
  },
  slate: {
    accent: '#0f766e',
    glowDark: '#2dd4bf',
    glowLight: '#0f766e',
    darkBg: '#0b0e14',
    darkChassis: '#1b2029',
    lightBg: '#f4f6f9',
    lightChassis: '#dde3ec',
  },
  amber: {
    accent: '#d97706',
    glowDark: '#fbbf24',
    glowLight: '#d97706',
    darkBg: '#120d07',
    darkChassis: '#261c0f',
    lightBg: '#fffbeb',
    lightChassis: '#fde68a',
  },
};

export function getThreePalette(theme: ThemeId): ThreePalette {
  const { mode, palette } = parseThemeId(theme);
  const isDark = mode === 'dark';
  const cfg = PALETTE_ACCENTS[palette];
  const glow = isDark ? cfg.glowDark : cfg.glowLight;

  return {
    id: theme,
    isDark,
    bg: isDark ? cfg.darkBg : cfg.lightBg,
    surface: isDark ? '#11151e' : '#ffffff',
    ink: isDark ? '#f8fafc' : '#141821',
    accent: cfg.accent,
    accentGlow: glow,
    chassis: isDark ? cfg.darkChassis : cfg.lightChassis,
    chassisTrim: isDark ? '#475569' : '#94a3b8',
    desk: isDark ? cfg.darkBg : cfg.lightBg,
    ambient: isDark ? glow : '#f8fafc',
    keyLight: '#ffffff',
    rimLight: glow,
    success: isDark ? '#34d399' : '#047857',
    warning: isDark ? '#fbbf24' : '#d97706',
  };
}
