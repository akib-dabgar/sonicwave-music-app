import {useEffect, useMemo} from 'react';
import TrackPlayer, {
  Event,
  usePlaybackState,
  useProgress,
  useTrackPlayerEvents,
} from 'react-native-track-player';
import {useLibraryStore, usePlayerStore} from '../store';
import type {AudioTrack} from '../types';

export function useTrackProgress() {
  const progress = useProgress(500);
  const currentTrackId = usePlayerStore(state => state.currentTrackId);
  const updateTrackDuration = useLibraryStore(
    state => state.updateTrackDuration,
  );

  useEffect(() => {
    if (currentTrackId && progress.duration > 1) {
      updateTrackDuration(currentTrackId, progress.duration);
    }
  }, [currentTrackId, progress.duration, updateTrackDuration]);

  return progress;
}

export function useTrackPlayerSync() {
  const playbackState = usePlaybackState();
  const syncPlaybackState = usePlayerStore(state => state.syncPlaybackState);
  const syncActiveTrack = usePlayerStore(state => state.syncActiveTrack);
  const recordTrackPlay = useLibraryStore(state => state.recordTrackPlay);

  useEffect(() => {
    if (playbackState.state !== undefined) {
      syncPlaybackState(playbackState.state);
    }
  }, [playbackState.state, syncPlaybackState]);

  useTrackPlayerEvents([Event.PlaybackActiveTrackChanged], async event => {
    if (event.type === Event.PlaybackActiveTrackChanged) {
      const trackId =
        (event.track?.id as string | undefined) ??
        ((await TrackPlayer.getActiveTrack())?.id as string | undefined);
      if (trackId) {
        syncActiveTrack(trackId);
        recordTrackPlay(trackId);
      }
    }
  });
}

export function usePlayerControls() {
  const tracks = useLibraryStore(state => state.tracks);
  const favoriteIds = useLibraryStore(state => state.favoriteIds);
  const toggleFavorite = useLibraryStore(state => state.toggleFavorite);

  const currentTrackId = usePlayerStore(state => state.currentTrackId);
  const isPlaying = usePlayerStore(state => state.isPlaying);
  const isShuffle = usePlayerStore(state => state.isShuffle);
  const repeatMode = usePlayerStore(state => state.repeatMode);
  const playbackSpeed = usePlayerStore(state => state.playbackSpeed);
  const sleepTimer = usePlayerStore(state => state.sleepTimer);
  const queue = usePlayerStore(state => state.queue);

  const playTrackFromList = usePlayerStore(state => state.playTrackFromList);
  const togglePlayPause = usePlayerStore(state => state.togglePlayPause);
  const skipToNext = usePlayerStore(state => state.skipToNext);
  const skipToPrevious = usePlayerStore(state => state.skipToPrevious);
  const seekTo = usePlayerStore(state => state.seekTo);
  const toggleShuffle = usePlayerStore(state => state.toggleShuffle);
  const cycleRepeatMode = usePlayerStore(state => state.cycleRepeatMode);
  const setPlaybackSpeed = usePlayerStore(state => state.setPlaybackSpeed);
  const addToQueueNext = usePlayerStore(state => state.addToQueueNext);
  const startSleepTimer = usePlayerStore(state => state.startSleepTimer);
  const cancelSleepTimer = usePlayerStore(state => state.cancelSleepTimer);
  const showToast = usePlayerStore(state => state.showToast);

  const currentTrack: AudioTrack | null = useMemo(() => {
    if (!currentTrackId) {
      return tracks[0] ?? null;
    }
    return (
      tracks.find(t => t.id === currentTrackId) ??
      queue.find(t => t.id === currentTrackId) ??
      tracks[0] ??
      null
    );
  }, [currentTrackId, tracks, queue]);

  const isCurrentFavorite = useMemo(
    () => (currentTrack ? favoriteIds.includes(currentTrack.id) : false),
    [currentTrack, favoriteIds],
  );

  const toggleCurrentFavorite = () => {
    if (!currentTrack) {
      return;
    }
    const added = toggleFavorite(currentTrack.id);
    showToast(added ? 'Added to Favorites' : 'Removed from Favorites');
  };

  return {
    currentTrack,
    isCurrentFavorite,
    isPlaying,
    isShuffle,
    repeatMode,
    playbackSpeed,
    sleepTimer,
    queue,
    playTrackFromList,
    togglePlayPause,
    skipToNext,
    skipToPrevious,
    seekTo,
    toggleShuffle,
    cycleRepeatMode,
    setPlaybackSpeed,
    addToQueueNext,
    startSleepTimer,
    cancelSleepTimer,
    toggleCurrentFavorite,
  };
}
