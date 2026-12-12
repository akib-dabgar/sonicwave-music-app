import {useMemo} from 'react';
import {useColorScheme} from 'react-native';
import {useSettingsStore} from '../store';
import {buildThemeColors, layout, radius, spacing, typography} from '../theme';

export function useAppTheme() {
  const systemScheme = useColorScheme();
  const themePreference = useSettingsStore(state => state.themePreference);
  const accentPreset = useSettingsStore(state => state.accentPreset);

  const isDark =
    themePreference === 'system'
      ? systemScheme !== 'light'
      : themePreference === 'dark';

  const colors = useMemo(
    () => buildThemeColors(isDark, accentPreset),
    [isDark, accentPreset],
  );

  return {
    isDark,
    colors,
    spacing,
    radius,
    layout,
    typography,
    themePreference,
    accentPreset,
  };
}
