import React from 'react';
import {
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {
  Check,
  FolderPlus,
  Moon,
  Palette,
  RefreshCw,
  Shield,
  Sun,
  Trash2,
} from 'lucide-react-native';
import {AppHeader, AppText, GlassCard} from '../components';
import {useAppTheme, useLibraryScanner} from '../hooks';
import {PermissionService, StorageCacheService} from '../services';
import {usePlayerStore, useSettingsStore} from '../store';
import {ACCENT_PRESETS} from '../theme';
import type {AccentPresetKey, ThemePreference} from '../types';

const THEME_MODES: Array<{key: ThemePreference; label: string}> = [
  {key: 'dark', label: 'Dark'},
  {key: 'light', label: 'Light'},
  {key: 'system', label: 'System'},
];

export const SettingsScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const {colors, radius, spacing, themePreference, accentPreset} =
    useAppTheme();
  const {scanLibrary, importFilesFromPicker, isScanning} = useLibraryScanner();

  const setThemePreference = useSettingsStore(
    state => state.setThemePreference,
  );
  const setAccentPreset = useSettingsStore(state => state.setAccentPreset);
  const showToast = usePlayerStore(state => state.showToast);

  const handleClearCache = () => {
    StorageCacheService.clearAll();
    showToast('Cache cleared — rescanning library');
    scanLibrary();
  };

  return (
    <View
      style={[
        styles.root,
        {backgroundColor: colors.background, paddingTop: insets.top},
      ]}>
      <AppHeader
        title="Settings"
        subtitle="Appearance, library & storage"
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: spacing.md,
          paddingBottom: insets.bottom + 32,
          gap: 16,
        }}>
        {/* Theme Mode */}
        <GlassCard style={styles.card}>
          <View style={styles.sectionTitle}>
            {themePreference === 'light' ? (
              <Sun size={18} color={colors.accent} />
            ) : (
              <Moon size={18} color={colors.accent} />
            )}
            <AppText variant="subtitle">Theme Mode</AppText>
          </View>
          <View style={styles.modeRow}>
            {THEME_MODES.map(mode => {
              const active = themePreference === mode.key;
              return (
                <TouchableOpacity
                  key={mode.key}
                  onPress={() => setThemePreference(mode.key)}
                  style={[
                    styles.modePill,
                    {
                      backgroundColor: active
                        ? colors.accent
                        : colors.surfaceSecondary,
                      borderRadius: radius.md,
                    },
                  ]}>
                  <AppText
                    variant="caption"
                    tone={active ? 'onAccent' : 'secondary'}>
                    {mode.label}
                  </AppText>
                </TouchableOpacity>
              );
            })}
          </View>
        </GlassCard>

        {/* Accent Color Presets */}
        <GlassCard style={styles.card}>
          <View style={styles.sectionTitle}>
            <Palette size={18} color={colors.accent} />
            <AppText variant="subtitle">Accent Palette</AppText>
          </View>
          <View style={styles.accentGrid}>
            {(Object.keys(ACCENT_PRESETS) as AccentPresetKey[]).map(key => {
              const preset = ACCENT_PRESETS[key];
              const selected = accentPreset === key;
              return (
                <TouchableOpacity
                  key={key}
                  onPress={() => setAccentPreset(key)}
                  style={[
                    styles.accentChip,
                    {
                      backgroundColor: colors.surfaceSecondary,
                      borderColor: selected ? preset.primary : colors.border,
                      borderRadius: radius.md,
                    },
                  ]}>
                  <View
                    style={[
                      styles.colorDot,
                      {backgroundColor: preset.primary},
                    ]}>
                    {selected ? <Check size={12} color="#FFFFFF" /> : null}
                  </View>
                  <AppText variant="caption">{preset.label}</AppText>
                </TouchableOpacity>
              );
            })}
          </View>
        </GlassCard>

        {/* Library & Storage Actions */}
        <GlassCard style={styles.card}>
          <AppText variant="subtitle" style={styles.sectionPad}>
            Library & Permissions
          </AppText>

          <SettingsRow
            icon={<RefreshCw size={18} color={colors.accent} />}
            label={isScanning ? 'Scanning Library...' : 'Rescan Device Audio'}
            onPress={scanLibrary}
          />
          <SettingsRow
            icon={<FolderPlus size={18} color={colors.textPrimary} />}
            label="Import Audio from Files"
            onPress={importFilesFromPicker}
          />
          <SettingsRow
            icon={<Shield size={18} color={colors.textPrimary} />}
            label="Manage System Permissions"
            onPress={() => PermissionService.openAppSettings()}
          />
          <SettingsRow
            icon={<Trash2 size={18} color={colors.danger} />}
            label="Clear Cached Metadata"
            danger
            onPress={handleClearCache}
          />
        </GlassCard>

        <View style={styles.footer}>
          <AppText variant="caption" tone="muted">
            SonicWave v1.0.0 • Offline Audio Engine
          </AppText>
        </View>
      </ScrollView>
    </View>
  );
};

const SettingsRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  danger?: boolean;
  onPress: () => void;
}> = ({icon, label, danger, onPress}) => (
  <TouchableOpacity
    activeOpacity={0.78}
    onPress={onPress}
    style={styles.settingsRow}>
    {icon}
    <AppText variant="bodyBold" tone={danger ? 'danger' : 'primary'}>
      {label}
    </AppText>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  card: {
    gap: 12,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionPad: {
    marginBottom: 4,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modePill: {
    flex: 1,
    paddingVertical: 11,
    alignItems: 'center',
  },
  accentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  accentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1.2,
  },
  colorDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
});
