import TrackPlayer, {State} from 'react-native-track-player';
import {create} from 'zustand';
import {mapRepeatMode, toTrackPlayerItem} from '../services/PlaybackService';
import {CACHE_KEYS, StorageCacheService} from '../services/StorageCacheService';
import type {AudioTrack, PlaybackSpeed, RepeatModeType, SleepTimerState} from '../types';
import {useLibraryStore} from './useLibraryStore';

function shuffleList<T>(items: T[], keepFirstId?: string): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  if (keepFirstId) {
    const idx = copy.findIndex(
      item => (item as unknown as AudioTrack).id === keepFirstId,
    );
    if (idx > 0) {
      const [selected] = copy.splice(idx, 1);
      copy.unshift(selected);
    }
  }
  return copy;
}

const initialLastTrackId =
  StorageCacheService.getString(CACHE_KEYS.LAST_TRACK_ID) ?? null;

interface PlayerState {
  queue: AudioTrack[];
  originalQueue: AudioTrack[];
  currentTrackId: string | null;
  isPlaying: boolean;
  isShuffle: boolean;
  repeatMode: RepeatModeType;
  playbackSpeed: PlaybackSpeed;
  sleepTimer: SleepTimerState;
  isPlayerReady: boolean;
  toastMessage: string | null;

  setIsPlayerReady: (ready: boolean) => void;
  restoreLastTrack: (tracks: AudioTrack[]) => Promise<void>;
  playTrackFromList: (track: AudioTrack, list: AudioTrack[]) => Promise<void>;
  togglePlayPause: () => Promise<void>;
  skipToNext: () => Promise<void>;
  skipToPrevious: () => Promise<void>;
  seekTo: (seconds: number) => Promise<void>;
  toggleShuffle: () => Promise<void>;
  cycleRepeatMode: () => Promise<void>;
  setPlaybackSpeed: (speed: PlaybackSpeed) => Promise<void>;
  addToQueueNext: (track: AudioTrack) => Promise<void>;
  startSleepTimer: (minutes: number) => void;
  cancelSleepTimer: () => void;
  syncActiveTrack: (trackId: string | null) => void;
  syncPlaybackState: (state: State) => void;
  showToast: (message: string) => void;
  clearToast: () => void;
}

let sleepTimeoutId: ReturnType<typeof setTimeout> | null = null;
let toastTimeoutId: ReturnType<typeof setTimeout> | null = null;

export const usePlayerStore = create<PlayerState>((set, get) => ({
  queue: [],
  originalQueue: [],
  currentTrackId: initialLastTrackId,
  isPlaying: false,
  isShuffle: false,
  repeatMode: 'off',
  playbackSpeed: 1,
  sleepTimer: {active: false, endsAt: null, durationMinutes: null},
  isPlayerReady: false,
  toastMessage: null,

  setIsPlayerReady: isPlayerReady => set({isPlayerReady}),

  restoreLastTrack: async tracks => {
    if (tracks.length === 0 || !get().isPlayerReady) {
      return;
    }
    const lastId = get().currentTrackId;
    const matchIndex = lastId
      ? tracks.findIndex(t => t.id === lastId)
      : 0;
    const targetIndex = matchIndex >= 0 ? matchIndex : 0;
    const targetTrack = tracks[targetIndex];

    try {
      const activeQueue = await TrackPlayer.getQueue();
      if (activeQueue.length === 0) {
        await TrackPlayer.add(tracks.map(toTrackPlayerItem));
        if (targetIndex > 0) {
          await TrackPlayer.skip(targetIndex);
        }
      }
      set({
        queue: tracks,
        originalQueue: tracks,
        currentTrackId: targetTrack.id,
      });
    } catch (error) {
      console.warn('[usePlayerStore] restoreLastTrack failed:', error);
    }
  },

  playTrackFromList: async (track, list) => {
    const sourceList = list.length > 0 ? list : [track];
    const orderedQueue = get().isShuffle
      ? shuffleList(sourceList, track.id)
      : sourceList;

    const index = Math.max(
      0,
      orderedQueue.findIndex(item => item.id === track.id),
    );

    try {
      await TrackPlayer.reset();
      await TrackPlayer.add(orderedQueue.map(toTrackPlayerItem));
      if (index > 0) {
        await TrackPlayer.skip(index);
      }
      await TrackPlayer.setRepeatMode(mapRepeatMode(get().repeatMode));
      await TrackPlayer.setRate(get().playbackSpeed);
      await TrackPlayer.play();

      StorageCacheService.setString(CACHE_KEYS.LAST_TRACK_ID, track.id);
      useLibraryStore.getState().recordTrackPlay(track.id);

      set({
        queue: orderedQueue,
        originalQueue: sourceList,
        currentTrackId: track.id,
        isPlaying: true,
      });
    } catch (error) {
      console.warn('[usePlayerStore] playTrackFromList failed:', error);
      get().showToast('Unable to play this audio file.');
    }
  },

  togglePlayPause: async () => {
    try {
      const playbackState = await TrackPlayer.getPlaybackState();
      if (playbackState.state === State.Playing) {
        await TrackPlayer.pause();
        set({isPlaying: false});
        return;
      }

      const activeQueue = await TrackPlayer.getQueue();
      if (activeQueue.length === 0) {
        const allTracks = useLibraryStore.getState().tracks;
        if (allTracks.length > 0) {
          await get().playTrackFromList(allTracks[0], allTracks);
        }
        return;
      }

      await TrackPlayer.play();
      set({isPlaying: true});
    } catch (error) {
      console.warn('[usePlayerStore] togglePlayPause failed:', error);
    }
  },

  skipToNext: async () => {
    try {
      await TrackPlayer.skipToNext();
      await TrackPlayer.play();
      set({isPlaying: true});
    } catch {
      const queue = get().queue;
      if (queue.length > 0) {
        await get().playTrackFromList(queue[0], queue);
      }
    }
  },

  skipToPrevious: async () => {
    try {
      const {position} = await TrackPlayer.getProgress();
      if (position > 3) {
        await TrackPlayer.seekTo(0);
        return;
      }
      await TrackPlayer.skipToPrevious();
      await TrackPlayer.play();
      set({isPlaying: true});
    } catch {
      await TrackPlayer.seekTo(0).catch(() => {});
    }
  },

  seekTo: async seconds => {
    try {
      await TrackPlayer.seekTo(Math.max(0, seconds));
    } catch (error) {
      console.warn('[usePlayerStore] seekTo failed:', error);
    }
  },

  toggleShuffle: async () => {
    const nextShuffle = !get().isShuffle;
    const currentId = get().currentTrackId;
    const baseList =
      get().originalQueue.length > 0
        ? get().originalQueue
        : useLibraryStore.getState().tracks;

    const nextQueue = nextShuffle
      ? shuffleList(baseList, currentId ?? undefined)
      : [...baseList];

    set({isShuffle: nextShuffle, queue: nextQueue});
    get().showToast(nextShuffle ? 'Shuffle enabled' : 'Shuffle disabled');

    try {
      if (nextQueue.length > 0) {
        const currentProgress = await TrackPlayer.getProgress();
        const wasPlaying = get().isPlaying;
        const idx = currentId
          ? Math.max(
              0,
              nextQueue.findIndex(t => t.id === currentId),
            )
          : 0;
        await TrackPlayer.reset();
        await TrackPlayer.add(nextQueue.map(toTrackPlayerItem));
        await TrackPlayer.skip(idx);
        if (currentProgress.position > 0) {
          await TrackPlayer.seekTo(currentProgress.position);
        }
        if (wasPlaying) {
          await TrackPlayer.play();
        }
      }
    } catch {
      // Queue rebuild failure shouldn't break UI state
    }
  },

  cycleRepeatMode: async () => {
    const order: RepeatModeType[] = ['off', 'queue', 'track'];
    const current = get().repeatMode;
    const next = order[(order.indexOf(current) + 1) % order.length];
    set({repeatMode: next});

    const label =
      next === 'off'
        ? 'Repeat off'
        : next === 'queue'
          ? 'Repeat all'
          : 'Repeat current track';
    get().showToast(label);

    try {
      await TrackPlayer.setRepeatMode(mapRepeatMode(next));
    } catch {
      // Ignore if player isn't initialized yet
    }
  },

  setPlaybackSpeed: async speed => {
    set({playbackSpeed: speed});
    get().showToast(`Playback speed ${speed}x`);
    try {
      await TrackPlayer.setRate(speed);
    } catch {
      // Ignore if player isn't initialized yet
    }
  },

  addToQueueNext: async track => {
    try {
      const activeIndex = await TrackPlayer.getActiveTrackIndex();
      const insertAt =
        activeIndex !== undefined && activeIndex >= 0 ? activeIndex + 1 : 0;
      await TrackPlayer.add(toTrackPlayerItem(track), insertAt);

      const updatedQueue = [...get().queue];
      updatedQueue.splice(insertAt, 0, track);
      set({queue: updatedQueue});
      get().showToast(`"${track.title}" will play next`);
    } catch {
      get().showToast('Could not add track to queue');
    }
  },

  startSleepTimer: minutes => {
    if (sleepTimeoutId) {
      clearTimeout(sleepTimeoutId);
      sleepTimeoutId = null;
    }
    const endsAt = Date.now() + minutes * 60_000;
    set({
      sleepTimer: {active: true, endsAt, durationMinutes: minutes},
    });
    get().showToast(`Sleep timer set for ${minutes} min`);

    sleepTimeoutId = setTimeout(async () => {
      await TrackPlayer.pause().catch(() => {});
      set({
        isPlaying: false,
        sleepTimer: {active: false, endsAt: null, durationMinutes: null},
      });
      get().showToast('Sleep timer ended — playback paused');
      sleepTimeoutId = null;
    }, minutes * 60_000);
  },

  cancelSleepTimer: () => {
    if (sleepTimeoutId) {
      clearTimeout(sleepTimeoutId);
      sleepTimeoutId = null;
    }
    set({
      sleepTimer: {active: false, endsAt: null, durationMinutes: null},
    });
    get().showToast('Sleep timer cancelled');
  },

  syncActiveTrack: trackId => {
    if (!trackId) {
      return;
    }
    StorageCacheService.setString(CACHE_KEYS.LAST_TRACK_ID, trackId);
    set({currentTrackId: trackId});
  },

  syncPlaybackState: state => {
    set({isPlaying: state === State.Playing});
  },

  showToast: toastMessage => {
    if (toastTimeoutId) {
      clearTimeout(toastTimeoutId);
    }
    set({toastMessage});
    toastTimeoutId = setTimeout(() => {
      set({toastMessage: null});
      toastTimeoutId = null;
    }, 2400);
  },

  clearToast: () => {
    if (toastTimeoutId) {
      clearTimeout(toastTimeoutId);
      toastTimeoutId = null;
    }
    set({toastMessage: null});
  },
}));
