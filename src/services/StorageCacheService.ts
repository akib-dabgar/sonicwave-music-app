import {createMMKV, type MMKV} from 'react-native-mmkv';
import AsyncStorage from '@react-native-async-storage/async-storage';

class MemoryFallbackStorage {
  private map = new Map<string, string>();

  getString(key: string): string | undefined {
    return this.map.get(key);
  }

  set(key: string, value: string): void {
    this.map.set(key, value);
    AsyncStorage.setItem(key, value).catch(() => {});
  }

  remove(key: string): boolean {
    const existed = this.map.delete(key);
    AsyncStorage.removeItem(key).catch(() => {});
    return existed;
  }

  clearAll(): void {
    this.map.clear();
    AsyncStorage.clear().catch(() => {});
  }
}

type StorageBackend = Pick<MMKV, 'getString' | 'set' | 'remove' | 'clearAll'>;

let storageInstance: StorageBackend | null = null;

function getStorage(): StorageBackend {
  if (storageInstance) {
    return storageInstance;
  }
  try {
    storageInstance = createMMKV({id: 'sonicwave-storage'});
  } catch {
    storageInstance = new MemoryFallbackStorage();
  }
  return storageInstance;
}

export const CACHE_KEYS = {
  TRACKS: 'sonicwave.library.tracks.v1',
  PLAYLISTS: 'sonicwave.library.playlists.v1',
  FAVORITES: 'sonicwave.library.favorites.v1',
  RECENT_IDS: 'sonicwave.library.recent.v1',
  PLAY_STATS: 'sonicwave.library.stats.v1',
  LAST_TRACK_ID: 'sonicwave.player.lastTrackId.v1',
  PLAYER_SETTINGS: 'sonicwave.settings.v1',
  ONBOARDED: 'sonicwave.app.onboarded.v1',
  LAST_SCAN_AT: 'sonicwave.library.lastScanAt.v1',
} as const;

export const StorageCacheService = {
  getJson<T>(key: string, fallback: T): T {
    try {
      const raw = getStorage().getString(key);
      if (!raw) {
        return fallback;
      }
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },

  setJson<T>(key: string, value: T): void {
    try {
      getStorage().set(key, JSON.stringify(value));
    } catch (error) {
      console.warn('[StorageCacheService] Failed to persist key:', key, error);
    }
  },

  getString(key: string): string | undefined {
    return getStorage().getString(key);
  },

  setString(key: string, value: string): void {
    getStorage().set(key, value);
  },

  getBoolean(key: string, fallback = false): boolean {
    const raw = getStorage().getString(key);
    if (raw === undefined) {
      return fallback;
    }
    return raw === 'true';
  },

  setBoolean(key: string, value: boolean): void {
    getStorage().set(key, value ? 'true' : 'false');
  },

  remove(key: string): void {
    getStorage().remove(key);
  },

  clearAll(): void {
    getStorage().clearAll();
  },
};
