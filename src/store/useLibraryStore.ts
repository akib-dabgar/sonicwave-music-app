import {create} from 'zustand';
import {CACHE_KEYS, StorageCacheService} from '../services/StorageCacheService';
import type {AudioTrack, Playlist} from '../types';

const initialTracks = StorageCacheService.getJson<AudioTrack[]>(
  CACHE_KEYS.TRACKS,
  [],
);
const initialFavorites = StorageCacheService.getJson<string[]>(
  CACHE_KEYS.FAVORITES,
  [],
);
const initialRecent = StorageCacheService.getJson<string[]>(
  CACHE_KEYS.RECENT_IDS,
  [],
);
const initialPlaylists = StorageCacheService.getJson<Playlist[]>(
  CACHE_KEYS.PLAYLISTS,
  [],
);

interface LibraryState {
  tracks: AudioTrack[];
  favoriteIds: string[];
  recentTrackIds: string[];
  playlists: Playlist[];
  isScanning: boolean;
  scanError: string | null;
  lastScanAt: number | null;

  setTracks: (tracks: AudioTrack[]) => void;
  addImportedTracks: (imported: AudioTrack[]) => void;
  removeTrack: (trackId: string) => void;
  updateTrackDuration: (trackId: string, duration: number) => void;
  recordTrackPlay: (trackId: string) => void;
  toggleFavorite: (trackId: string) => boolean;
  createPlaylist: (name: string, description?: string) => Playlist;
  deletePlaylist: (playlistId: string) => void;
  addTrackToPlaylist: (playlistId: string, trackId: string) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  setIsScanning: (scanning: boolean) => void;
  setScanError: (error: string | null) => void;
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  tracks: initialTracks,
  favoriteIds: initialFavorites,
  recentTrackIds: initialRecent,
  playlists: initialPlaylists,
  isScanning: false,
  scanError: null,
  lastScanAt: StorageCacheService.getJson<number | null>(
    CACHE_KEYS.LAST_SCAN_AT,
    null,
  ),

  setTracks: tracks => {
    const now = Date.now();
    StorageCacheService.setJson(CACHE_KEYS.TRACKS, tracks);
    StorageCacheService.setJson(CACHE_KEYS.LAST_SCAN_AT, now);
    set({tracks, lastScanAt: now, scanError: null});
  },

  addImportedTracks: imported => {
    if (imported.length === 0) {
      return;
    }
    const existing = get().tracks;
    const byUrl = new Map(existing.map(t => [t.url, t]));
    for (const item of imported) {
      byUrl.set(item.url, item);
    }
    const merged = Array.from(byUrl.values()).sort(
      (a, b) => b.dateAdded - a.dateAdded,
    );
    StorageCacheService.setJson(CACHE_KEYS.TRACKS, merged);
    set({tracks: merged});
  },

  removeTrack: trackId => {
    const nextTracks = get().tracks.filter(t => t.id !== trackId);
    const nextFavs = get().favoriteIds.filter(id => id !== trackId);
    const nextRecent = get().recentTrackIds.filter(id => id !== trackId);
    const nextPlaylists = get().playlists.map(pl => ({
      ...pl,
      trackIds: pl.trackIds.filter(id => id !== trackId),
    }));

    StorageCacheService.setJson(CACHE_KEYS.TRACKS, nextTracks);
    StorageCacheService.setJson(CACHE_KEYS.FAVORITES, nextFavs);
    StorageCacheService.setJson(CACHE_KEYS.RECENT_IDS, nextRecent);
    StorageCacheService.setJson(CACHE_KEYS.PLAYLISTS, nextPlaylists);

    set({
      tracks: nextTracks,
      favoriteIds: nextFavs,
      recentTrackIds: nextRecent,
      playlists: nextPlaylists,
    });
  },

  updateTrackDuration: (trackId, duration) => {
    if (!duration || duration <= 0) {
      return;
    }
    const current = get().tracks;
    const target = current.find(t => t.id === trackId);
    if (!target || Math.abs((target.duration || 0) - duration) < 1) {
      return;
    }
    const nextTracks = current.map(t =>
      t.id === trackId ? {...t, duration} : t,
    );
    StorageCacheService.setJson(CACHE_KEYS.TRACKS, nextTracks);
    set({tracks: nextTracks});
  },

  recordTrackPlay: trackId => {
    const now = Date.now();
    const nextTracks = get().tracks.map(t =>
      t.id === trackId
        ? {...t, playCount: (t.playCount || 0) + 1, lastPlayedAt: now}
        : t,
    );
    const dedupedRecent = [
      trackId,
      ...get().recentTrackIds.filter(id => id !== trackId),
    ].slice(0, 25);

    StorageCacheService.setJson(CACHE_KEYS.TRACKS, nextTracks);
    StorageCacheService.setJson(CACHE_KEYS.RECENT_IDS, dedupedRecent);
    set({tracks: nextTracks, recentTrackIds: dedupedRecent});
  },

  toggleFavorite: trackId => {
    const current = get().favoriteIds;
    const exists = current.includes(trackId);
    const next = exists
      ? current.filter(id => id !== trackId)
      : [trackId, ...current];
    StorageCacheService.setJson(CACHE_KEYS.FAVORITES, next);
    set({favoriteIds: next});
    return !exists;
  },

  createPlaylist: (name, description) => {
    const now = Date.now();
    const playlist: Playlist = {
      id: `pl_${now}_${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim(),
      description: description?.trim() || undefined,
      trackIds: [],
      createdAt: now,
      updatedAt: now,
    };
    const next = [playlist, ...get().playlists];
    StorageCacheService.setJson(CACHE_KEYS.PLAYLISTS, next);
    set({playlists: next});
    return playlist;
  },

  deletePlaylist: playlistId => {
    const next = get().playlists.filter(p => p.id !== playlistId);
    StorageCacheService.setJson(CACHE_KEYS.PLAYLISTS, next);
    set({playlists: next});
  },

  addTrackToPlaylist: (playlistId, trackId) => {
    const next = get().playlists.map(pl => {
      if (pl.id !== playlistId || pl.trackIds.includes(trackId)) {
        return pl;
      }
      return {
        ...pl,
        trackIds: [...pl.trackIds, trackId],
        updatedAt: Date.now(),
      };
    });
    StorageCacheService.setJson(CACHE_KEYS.PLAYLISTS, next);
    set({playlists: next});
  },

  removeTrackFromPlaylist: (playlistId, trackId) => {
    const next = get().playlists.map(pl => {
      if (pl.id !== playlistId) {
        return pl;
      }
      return {
        ...pl,
        trackIds: pl.trackIds.filter(id => id !== trackId),
        updatedAt: Date.now(),
      };
    });
    StorageCacheService.setJson(CACHE_KEYS.PLAYLISTS, next);
    set({playlists: next});
  },

  setIsScanning: isScanning => set({isScanning}),
  setScanError: scanError => set({scanError}),
}));
