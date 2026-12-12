import type { AccentPresetKey } from '../types';

export interface AccentPalette {
  key: AccentPresetKey;
  label: string;
  primary: string;
  secondary: string;
  soft: string;
  glow: string;
}

export const ACCENT_PRESETS: Record<AccentPresetKey, AccentPalette> = {
  sonicCoral: {
    key: 'sonicCoral',
    label: 'Sonic Coral',
    primary: '#FF3366',
    secondary: '#FF6B4A',
    soft: 'rgba(255, 51, 102, 0.16)',
    glow: 'rgba(255, 51, 102, 0.42)',
  },
  electricViolet: {
    key: 'electricViolet',
    label: 'Electric Violet',
    primary: '#8B5CF6',
    secondary: '#EC4899',
    soft: 'rgba(139, 92, 246, 0.16)',
    glow: 'rgba(139, 92, 246, 0.42)',
  },
  mintPulse: {
    key: 'mintPulse',
    label: 'Mint Pulse',
    primary: '#10B981',
    secondary: '#06B6D4',
    soft: 'rgba(16, 185, 129, 0.16)',
    glow: 'rgba(16, 185, 129, 0.42)',
  },
  amberGlow: {
    key: 'amberGlow',
    label: 'Amber Glow',
    primary: '#F59E0B',
    secondary: '#F97316',
    soft: 'rgba(245, 158, 11, 0.16)',
    glow: 'rgba(245, 158, 11, 0.42)',
  },
  cyanWave: {
    key: 'cyanWave',
    label: 'Cyan Wave',
    primary: '#06B6D4',
    secondary: '#3B82F6',
    soft: 'rgba(6, 182, 212, 0.16)',
    glow: 'rgba(6, 182, 212, 0.42)',
  },
};

export interface ThemeColors {
  background: string;
  backgroundElevated: string;
  surface: string;
  surfaceSecondary: string;
  glass: string;
  glassBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  divider: string;
  danger: string;
  success: string;
  warning: string;
  tabBarBg: string;
  miniPlayerBg: string;
  overlay: string;
  accent: string;
  accentSecondary: string;
  accentSoft: string;
  accentGlow: string;
  onAccent: string;
}

export const DARK_BASE = {
  background: '#07080D',
  backgroundElevated: '#0F111A',
  surface: '#141724',
  surfaceSecondary: '#1C2032',
  glass: 'rgba(20, 23, 36, 0.84)',
  glassBorder: 'rgba(255, 255, 255, 0.09)',
  textPrimary: '#F8FAFC',
  textSecondary: '#A8B1C7',
  textMuted: '#64748B',
  border: 'rgba(255, 255, 255, 0.08)',
  divider: 'rgba(255, 255, 255, 0.06)',
  danger: '#FB7185',
  success: '#34D399',
  warning: '#FBBF24',
  tabBarBg: 'rgba(11, 13, 21, 0.94)',
  miniPlayerBg: 'rgba(22, 26, 40, 0.92)',
  overlay: 'rgba(0, 0, 0, 0.65)',
  onAccent: '#FFFFFF',
};

export const LIGHT_BASE = {
  background: '#F6F7FB',
  backgroundElevated: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceSecondary: '#ECEFF6',
  glass: 'rgba(255, 255, 255, 0.88)',
  glassBorder: 'rgba(15, 23, 42, 0.08)',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  border: 'rgba(15, 23, 42, 0.08)',
  divider: 'rgba(15, 23, 42, 0.06)',
  danger: '#E11D48',
  success: '#059669',
  warning: '#D97706',
  tabBarBg: 'rgba(255, 255, 255, 0.95)',
  miniPlayerBg: 'rgba(255, 255, 255, 0.94)',
  overlay: 'rgba(15, 23, 42, 0.45)',
  onAccent: '#FFFFFF',
};

export function buildThemeColors(isDark: boolean, accentKey: AccentPresetKey): ThemeColors {
  const base = isDark ? DARK_BASE : LIGHT_BASE;
  const accent = ACCENT_PRESETS[accentKey] ?? ACCENT_PRESETS.sonicCoral;
  return {
    ...base,
    accent: accent.primary,
    accentSecondary: accent.secondary,
    accentSoft: accent.soft,
    accentGlow: accent.glow,
  };
}
