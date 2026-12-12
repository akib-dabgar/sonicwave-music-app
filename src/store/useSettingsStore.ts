import {create} from 'zustand';
import {CACHE_KEYS, StorageCacheService} from '../services/StorageCacheService';
import type {AccentPresetKey, SortConfig, ThemePreference} from '../types';

interface PersistedSettings {
  themePreference: ThemePreference;
  accentPreset: AccentPresetKey;
  sortConfig: SortConfig;
}

const DEFAULT_SETTINGS: PersistedSettings = {
  themePreference: 'dark',
  accentPreset: 'sonicCoral',
  sortConfig: {field: 'dateAdded', direction: 'desc'},
};

const initialSettings = StorageCacheService.getJson<PersistedSettings>(
  CACHE_KEYS.PLAYER_SETTINGS,
  DEFAULT_SETTINGS,
);

const initialOnboarded = StorageCacheService.getBoolean(
  CACHE_KEYS.ONBOARDED,
  false,
);

interface SettingsState extends PersistedSettings {
  hasCompletedOnboarding: boolean;
  setThemePreference: (pref: ThemePreference) => void;
  setAccentPreset: (preset: AccentPresetKey) => void;
  setSortConfig: (config: SortConfig) => void;
  setHasCompletedOnboarding: (completed: boolean) => void;
}

function persistSettings(next: PersistedSettings): void {
  StorageCacheService.setJson(CACHE_KEYS.PLAYER_SETTINGS, next);
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...initialSettings,
  hasCompletedOnboarding: initialOnboarded,

  setThemePreference: themePreference => {
    set({themePreference});
    const {accentPreset, sortConfig} = get();
    persistSettings({themePreference, accentPreset, sortConfig});
  },

  setAccentPreset: accentPreset => {
    set({accentPreset});
    const {themePreference, sortConfig} = get();
    persistSettings({themePreference, accentPreset, sortConfig});
  },

  setSortConfig: sortConfig => {
    set({sortConfig});
    const {themePreference, accentPreset} = get();
    persistSettings({themePreference, accentPreset, sortConfig});
  },

  setHasCompletedOnboarding: hasCompletedOnboarding => {
    set({hasCompletedOnboarding});
    StorageCacheService.setBoolean(CACHE_KEYS.ONBOARDED, hasCompletedOnboarding);
  },
}));
