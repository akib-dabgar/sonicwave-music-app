import React, {useEffect} from 'react';
import {StatusBar, StyleSheet} from 'react-native';
import BootSplash from 'react-native-bootsplash';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {ToastBanner} from './src/components';
import {useAppTheme, useLibraryScanner} from './src/hooks';
import {useTrackPlayerSync} from './src/hooks/usePlayerControls';
import {RootNavigator} from './src/navigation';
import {PermissionService, setupTrackPlayer} from './src/services';
import {useLibraryStore, usePlayerStore, useSettingsStore} from './src/store';

const SonicWaveShell: React.FC = () => {
  const {isDark} = useAppTheme();
  const {scanLibrary} = useLibraryScanner();
  const setIsPlayerReady = usePlayerStore(state => state.setIsPlayerReady);
  const restoreLastTrack = usePlayerStore(state => state.restoreLastTrack);
  const hasCompletedOnboarding = useSettingsStore(
    state => state.hasCompletedOnboarding,
  );

  useTrackPlayerSync();

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      const ready = await setupTrackPlayer();
      if (!mounted) {
        return;
      }
      setIsPlayerReady(ready);

      const cachedTracks = useLibraryStore.getState().tracks;
      if (ready && cachedTracks.length > 0) {
        await restoreLastTrack(cachedTracks);
      }

      if (hasCompletedOnboarding) {
        const perm = await PermissionService.checkMediaPermission();
        if (perm === 'granted') {
          await scanLibrary();
          const refreshed = useLibraryStore.getState().tracks;
          if (ready && refreshed.length > 0) {
            await restoreLastTrack(refreshed);
          }
        }
      }
    };

    bootstrap().finally(() => {
      BootSplash.hide({fade: true}).catch(() => {});
    });

    return () => {
      mounted = false;
    };
  }, [hasCompletedOnboarding, restoreLastTrack, scanLibrary, setIsPlayerReady]);

  return (
    <>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <RootNavigator />
      <ToastBanner />
    </>
  );
};

export default function App(): React.JSX.Element {
  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <SonicWaveShell />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
