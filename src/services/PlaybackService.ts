import TrackPlayer, {
  AndroidAudioContentType,
  AppKilledPlaybackBehavior,
  Capability,
  Event,
  IOSCategory,
  IOSCategoryMode,
  IOSCategoryOptions,
  RepeatMode,
  State,
} from 'react-native-track-player';
import type {AudioTrack, RepeatModeType} from '../types';

let isPlayerInitialized = false;
let wasPausedByTransientDuck = false;

export async function setupTrackPlayer(): Promise<boolean> {
  if (isPlayerInitialized) {
    return true;
  }

  try {
    await TrackPlayer.setupPlayer({
      autoHandleInterruptions: true,
      iosCategory: IOSCategory.Playback,
      iosCategoryMode: IOSCategoryMode.Default,
      iosCategoryOptions: [
        IOSCategoryOptions.AllowAirPlay,
        IOSCategoryOptions.AllowBluetooth,
        IOSCategoryOptions.AllowBluetoothA2DP,
      ],
      androidAudioContentType: AndroidAudioContentType.Music,
    });

    await TrackPlayer.updateOptions({
      android: {
        appKilledPlaybackBehavior:
          AppKilledPlaybackBehavior.ContinuePlayback,
        alwaysPauseOnInterruption: true,
      },
      capabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.SkipToNext,
        Capability.SkipToPrevious,
        Capability.SeekTo,
        Capability.Stop,
      ],
      compactCapabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.SkipToNext,
        Capability.SkipToPrevious,
      ],
      notificationCapabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.SkipToNext,
        Capability.SkipToPrevious,
        Capability.SeekTo,
        Capability.Stop,
      ],
      progressUpdateEventInterval: 1,
    });

    isPlayerInitialized = true;
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.toLowerCase().includes('already been initialized')) {
      isPlayerInitialized = true;
      return true;
    }
    console.warn('[PlaybackService] setupTrackPlayer failed:', error);
    return false;
  }
}

export async function playbackService(): Promise<void> {
  TrackPlayer.addEventListener(Event.RemotePlay, () => {
    TrackPlayer.play();
  });

  TrackPlayer.addEventListener(Event.RemotePause, () => {
    TrackPlayer.pause();
  });

  TrackPlayer.addEventListener(Event.RemoteStop, () => {
    TrackPlayer.stop();
  });

  TrackPlayer.addEventListener(Event.RemoteNext, () => {
    TrackPlayer.skipToNext().catch(() => {});
  });

  TrackPlayer.addEventListener(Event.RemotePrevious, () => {
    TrackPlayer.skipToPrevious().catch(() => {});
  });

  TrackPlayer.addEventListener(Event.RemoteSeek, event => {
    TrackPlayer.seekTo(event.position);
  });

  TrackPlayer.addEventListener(Event.RemoteJumpForward, async event => {
    const {position} = await TrackPlayer.getProgress();
    await TrackPlayer.seekTo(position + event.interval);
  });

  TrackPlayer.addEventListener(Event.RemoteJumpBackward, async event => {
    const {position} = await TrackPlayer.getProgress();
    await TrackPlayer.seekTo(Math.max(0, position - event.interval));
  });

  TrackPlayer.addEventListener(Event.RemoteDuck, async event => {
    if (event.permanent) {
      wasPausedByTransientDuck = false;
      await TrackPlayer.pause();
      return;
    }

    if (event.paused) {
      const playbackState = await TrackPlayer.getPlaybackState();
      if (playbackState.state === State.Playing) {
        wasPausedByTransientDuck = true;
        await TrackPlayer.pause();
      }
      return;
    }

    if (wasPausedByTransientDuck) {
      wasPausedByTransientDuck = false;
      await TrackPlayer.play();
    }
  });

  TrackPlayer.addEventListener(Event.PlaybackError, event => {
    console.warn('[PlaybackService] Playback error:', event);
  });
}

export function mapRepeatMode(mode: RepeatModeType): RepeatMode {
  switch (mode) {
    case 'track':
      return RepeatMode.Track;
    case 'queue':
      return RepeatMode.Queue;
    case 'off':
    default:
      return RepeatMode.Off;
  }
}

export function toTrackPlayerItem(track: AudioTrack) {
  return {
    id: track.id,
    url: track.url,
    title: track.title,
    artist: track.artist,
    album: track.album,
    genre: track.genre,
    duration: track.duration > 0 ? track.duration : undefined,
    artwork: track.artwork,
  };
}
