import {useCallback, useMemo} from 'react';
import {
  MediaScannerService,
  PermissionService,
  type MediaPermissionState,
} from '../services';
import {
  useLibraryStore,
  usePlayerStore,
  useSettingsStore,
} from '../store';
import type {
  AlbumGroup,
  ArtistGroup,
  AudioTrack,
  FolderGroup,
  SortConfig,
} from '../types';

export function sortTracks(tracks: AudioTrack[], config: SortConfig): AudioTrack[] {
  const factor = config.direction === 'asc' ? 1 : -1;
  return [...tracks].sort((a, b) => {
    switch (config.field) {
      case 'title':
        return a.title.localeCompare(b.title) * factor;
      case 'artist':
        return a.artist.localeCompare(b.artist) * factor;
      case 'duration':
        return ((a.duration || 0) - (b.duration || 0)) * factor;
      case 'dateAdded':
      default:
        return ((a.dateAdded || 0) - (b.dateAdded || 0)) * factor;
    }
  });
}

export function useLibraryScanner() {
  const tracks = useLibraryStore(state => state.tracks);
  const favoriteIds = useLibraryStore(state => state.favoriteIds);
  const recentTrackIds = useLibraryStore(state => state.recentTrackIds);
  const playlists = useLibraryStore(state => state.playlists);
  const isScanning = useLibraryStore(state => state.isScanning);
  const scanError = useLibraryStore(state => state.scanError);

  const setTracks = useLibraryStore(state => state.setTracks);
  const addImportedTracks = useLibraryStore(state => state.addImportedTracks);
  const removeTrack = useLibraryStore(state => state.removeTrack);
  const setIsScanning = useLibraryStore(state => state.setIsScanning);
  const setScanError = useLibraryStore(state => state.setScanError);

  const sortConfig = useSettingsStore(state => state.sortConfig);
  const showToast = usePlayerStore(state => state.showToast);

  const scanLibrary = useCallback(async (): Promise<MediaPermissionState> => {
    setIsScanning(true);
    setScanError(null);
    try {
      const permission = await PermissionService.checkMediaPermission();
      const existing = useLibraryStore.getState().tracks;
      const scanned = await MediaScannerService.scanDeviceLibrary(existing);
      setTracks(scanned);
      return permission;
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Failed to scan audio library';
      setScanError(msg);
      return 'denied';
    } finally {
      setIsScanning(false);
    }
  }, [setIsScanning, setScanError, setTracks]);

  const importFilesFromPicker = useCallback(async () => {
    try {
      const imported = await MediaScannerService.importAudioFiles();
      if (imported.length > 0) {
        addImportedTracks(imported);
        showToast(
          `Imported ${imported.length} ${imported.length === 1 ? 'track' : 'tracks'}`,
        );
      }
      return imported;
    } catch {
      showToast('Could not import audio files');
      return [];
    }
  }, [addImportedTracks, showToast]);

  const deleteTrack = useCallback(
    async (track: AudioTrack) => {
      try {
        await MediaScannerService.deleteLocalFile(track);
        removeTrack(track.id);
        showToast('Track deleted from device');
        return true;
      } catch {
        showToast('Unable to delete file (permission restricted)');
        return false;
      }
    },
    [removeTrack, showToast],
  );

  const sortedTracks = useMemo(
    () => sortTracks(tracks, sortConfig),
    [tracks, sortConfig],
  );

  const favoriteTracks = useMemo(() => {
    const byId = new Map(tracks.map(t => [t.id, t]));
    return favoriteIds
      .map(id => byId.get(id))
      .filter((t): t is AudioTrack => Boolean(t));
  }, [tracks, favoriteIds]);

  const recentTracks = useMemo(() => {
    const byId = new Map(tracks.map(t => [t.id, t]));
    return recentTrackIds
      .map(id => byId.get(id))
      .filter((t): t is AudioTrack => Boolean(t));
  }, [tracks, recentTrackIds]);

  const recentlyAddedTracks = useMemo(
    () => [...tracks].sort((a, b) => b.dateAdded - a.dateAdded).slice(0, 20),
    [tracks],
  );

  const mostPlayedTracks = useMemo(
    () =>
      [...tracks]
        .filter(t => t.playCount > 0)
        .sort((a, b) => b.playCount - a.playCount)
        .slice(0, 20),
    [tracks],
  );

  const albums = useMemo<AlbumGroup[]>(() => {
    const map = new Map<string, AlbumGroup>();
    for (const track of tracks) {
      const key = track.album || 'Unknown Album';
      const current = map.get(key);
      if (current) {
        current.trackCount += 1;
        current.totalDuration += track.duration || 0;
        current.trackIds.push(track.id);
        if (!current.artwork && track.artwork) {
          current.artwork = track.artwork;
        }
      } else {
        map.set(key, {
          id: key,
          name: key,
          artist: track.artist || 'Unknown Artist',
          artwork: track.artwork,
          trackCount: 1,
          totalDuration: track.duration || 0,
          trackIds: [track.id],
        });
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [tracks]);

  const artists = useMemo<ArtistGroup[]>(() => {
    const map = new Map<
      string,
      ArtistGroup & {albumSet: Set<string>}
    >();
    for (const track of tracks) {
      const key = track.artist || 'Unknown Artist';
      const current = map.get(key);
      if (current) {
        current.trackCount += 1;
        current.trackIds.push(track.id);
        current.albumSet.add(track.album);
        current.albumCount = current.albumSet.size;
      } else {
        const albumSet = new Set([track.album]);
        map.set(key, {
          id: key,
          name: key,
          artwork: track.artwork,
          trackCount: 1,
          albumCount: albumSet.size,
          trackIds: [track.id],
          albumSet,
        });
      }
    }
    return Array.from(map.values())
      .map(({albumSet: _ignored, ...rest}) => rest)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [tracks]);

  const folders = useMemo<FolderGroup[]>(() => {
    const map = new Map<string, FolderGroup>();
    for (const track of tracks) {
      const key = track.folderPath || track.folderName;
      const current = map.get(key);
      if (current) {
        current.trackCount += 1;
        current.trackIds.push(track.id);
      } else {
        map.set(key, {
          id: key,
          name: track.folderName || 'Library',
          path: track.folderPath,
          trackCount: 1,
          trackIds: [track.id],
        });
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [tracks]);

  return {
    tracks,
    sortedTracks,
    favoriteTracks,
    recentTracks,
    recentlyAddedTracks,
    mostPlayedTracks,
    playlists,
    albums,
    artists,
    folders,
    isScanning,
    scanError,
    scanLibrary,
    importFilesFromPicker,
    deleteTrack,
  };
}
