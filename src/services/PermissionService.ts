import {Platform} from 'react-native';
import {
  check,
  checkNotifications,
  openSettings,
  PERMISSIONS,
  request,
  requestNotifications,
  RESULTS,
  type Permission,
  type PermissionStatus,
} from 'react-native-permissions';

export type MediaPermissionState =
  | 'granted'
  | 'denied'
  | 'blocked'
  | 'unavailable';

function mapPermissionResult(status: PermissionStatus): MediaPermissionState {
  switch (status) {
    case RESULTS.GRANTED:
    case RESULTS.LIMITED:
      return 'granted';
    case RESULTS.BLOCKED:
      return 'blocked';
    case RESULTS.UNAVAILABLE:
      return 'unavailable';
    case RESULTS.DENIED:
    default:
      return 'denied';
  }
}

function getAudioReadPermission(): Permission {
  if (Platform.OS === 'android') {
    const apiLevel =
      typeof Platform.Version === 'number'
        ? Platform.Version
        : parseInt(String(Platform.Version), 10) || 33;

    return apiLevel >= 33
      ? PERMISSIONS.ANDROID.READ_MEDIA_AUDIO
      : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;
  }

  return PERMISSIONS.IOS.MEDIA_LIBRARY;
}

export const PermissionService = {
  async checkMediaPermission(): Promise<MediaPermissionState> {
    if (Platform.OS !== 'android' && Platform.OS !== 'ios') {
      return 'granted';
    }
    try {
      const permission = getAudioReadPermission();
      const status = await check(permission);
      return mapPermissionResult(status);
    } catch {
      return 'denied';
    }
  },

  async requestMediaPermission(): Promise<MediaPermissionState> {
    if (Platform.OS !== 'android' && Platform.OS !== 'ios') {
      return 'granted';
    }
    try {
      const permission = getAudioReadPermission();
      const current = await check(permission);
      if (current === RESULTS.GRANTED || current === RESULTS.LIMITED) {
        return 'granted';
      }
      if (current === RESULTS.BLOCKED) {
        return 'blocked';
      }
      const next = await request(permission);
      return mapPermissionResult(next);
    } catch {
      return 'denied';
    }
  },

  async ensureNotificationPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return true;
    }
    const apiLevel =
      typeof Platform.Version === 'number'
        ? Platform.Version
        : parseInt(String(Platform.Version), 10) || 33;
    if (apiLevel < 33) {
      return true;
    }
    try {
      const {status} = await checkNotifications();
      if (status === RESULTS.GRANTED) {
        return true;
      }
      const requested = await requestNotifications(['alert', 'sound']);
      return requested.status === RESULTS.GRANTED;
    } catch {
      return false;
    }
  },

  async openAppSettings(): Promise<void> {
    await openSettings();
  },
};
