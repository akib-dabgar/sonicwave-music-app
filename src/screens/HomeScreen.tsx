import React, {useMemo, useState} from 'react';
import {
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {
  AudioWaveform,
  FolderPlus,
  Play,
  RefreshCw,
  Settings,
  Shuffle,
  Sparkles,
} from 'lucide-react-native';
import {
  AppText,
  ArtworkViewer,
  EmptyState,
  GlassCard,
  IconButton,
  TrackListItem,
  TrackOptionsSheet,
} from '../components';
import {
  useAppTheme,
  useLibraryScanner,
  usePlayerControls,
} from '../hooks';
import type {RootStackParamList} from '../navigation/types';
import {useLibraryStore, usePlayerStore} from '../store';
import type {AudioTrack} from '../types';

export const HomeScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {width} = useWindowDimensions();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {colors, radius, spacing, layout} = useAppTheme();

  const {
    tracks,
    recentTracks,
    favoriteTracks,
    recentlyAddedTracks,
    isScanning,
    scanLibrary,
    importFilesFromPicker,
  } = useLibraryScanner();

  const {currentTrack, isPlaying, playTrackFromList} = usePlayerControls();
  const favoriteIds = useLibraryStore(state => state.favoriteIds);
  const toggleFavorite = useLibraryStore(state => state.toggleFavorite);
  const showToast = usePlayerStore(state => state.showToast);

  const [selectedOptionsTrack, setSelectedOptionsTrack] =
    useState<AudioTrack | null>(null);

  const quickPicks = useMemo(() => {
    const combined = [...favoriteTracks, ...recentlyAddedTracks];
    const unique = new Map<string, AudioTrack>();
    for (const item of combined) {
      if (!unique.has(item.id)) {
        unique.set(item.id, item);
      }
      if (unique.size >= 6) {
        break;
      }
    }
    return Array.from(unique.values());
  }, [favoriteTracks, recentlyAddedTracks]);

  const cardWidth = (width - spacing.md * 2 - 12) / 2;
  const bottomSpacer =
    layout.tabBarHeight +
    (currentTrack ? layout.miniPlayerHeight + 22 : 16) +
    insets.bottom;

  const handleShuffleAll = () => {
    if (tracks.length === 0) {
      return;
    }
    const randomTrack = tracks[Math.floor(Math.random() * tracks.length)];
    playTrackFromList(randomTrack, tracks);
  };

  return (
    <View style={[styles.root, {backgroundColor: colors.background}]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 10,
          paddingBottom: bottomSpacer,
        }}
        refreshControl={
          <RefreshControl
            refreshing={isScanning}
            onRefresh={() => {
              scanLibrary();
            }}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }>
        {/* Top Brand Header */}
        <View style={[styles.header, {paddingHorizontal: spacing.md}]}>
          <View style={styles.brandRow}>
            <LinearGradient
              colors={[colors.accent, colors.accentSecondary]}
              style={styles.logoBadge}>
              <AudioWaveform size={20} color="#FFFFFF" />
            </LinearGradient>
            <View>
              <AppText variant="title">SonicWave</AppText>
              <AppText variant="micro" tone="secondary">
                {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'} offline
              </AppText>
            </View>
          </View>

          <View style={styles.headerActions}>
            <IconButton
              size={38}
              variant="surface"
              onPress={importFilesFromPicker}
              accessibilityLabel="Import audio files">
              <FolderPlus size={18} color={colors.textPrimary} />
            </IconButton>
            <IconButton
              size={38}
              variant="surface"
              onPress={scanLibrary}
              accessibilityLabel="Rescan library">
              <RefreshCw size={17} color={colors.textPrimary} />
            </IconButton>
            <IconButton
              size={38}
              variant="surface"
              onPress={() => navigation.navigate('Settings')}
              accessibilityLabel="Open settings">
              <Settings size={18} color={colors.textPrimary} />
            </IconButton>
          </View>
        </View>

        {tracks.length === 0 ? (
          <EmptyState
            icon={<AudioWaveform size={34} color={colors.accent} />}
            title="Your SonicWave Library is Empty"
            description={
              Platform.OS === 'ios'
                ? 'Import MP3, M4A, FLAC, or WAV files directly from the Apple Files app or iCloud Drive.'
                : 'Scan your device storage to discover local audio tracks or import files directly.'
            }
            actionLabel={
              Platform.OS === 'ios' ? 'Import from Files' : 'Scan Device Audio'
            }
            onAction={
              Platform.OS === 'ios' ? importFilesFromPicker : scanLibrary
            }
          />
        ) : (
          <>
            {/* Hero Playback Actions */}
            <View
              style={[styles.heroActions, {paddingHorizontal: spacing.md}]}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => playTrackFromList(tracks[0], tracks)}
                style={styles.heroBtnWrap}>
                <LinearGradient
                  colors={[colors.accent, colors.accentSecondary]}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 1}}
                  style={[styles.heroBtn, {borderRadius: radius.lg}]}>
                  <Play size={18} color="#FFFFFF" fill="#FFFFFF" />
                  <AppText variant="bodyBold" tone="onAccent">
                    Play All
                  </AppText>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleShuffleAll}
                style={[
                  styles.heroBtnWrap,
                  styles.heroBtnSecondary,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: radius.lg,
                  },
                ]}>
                <Shuffle size={18} color={colors.accent} />
                <AppText variant="bodyBold">Shuffle Mix</AppText>
              </TouchableOpacity>
            </View>

            {/* Recently Played Horizontal Strip */}
            {recentTracks.length > 0 ? (
              <View style={styles.section}>
                <View
                  style={[
                    styles.sectionHeader,
                    {paddingHorizontal: spacing.md},
                  ]}>
                  <AppText variant="subtitle">Recently Played</AppText>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{
                    paddingHorizontal: spacing.md,
                    gap: 12,
                  }}>
                  {recentTracks.slice(0, 10).map(item => (
                    <TouchableOpacity
                      key={item.id}
                      activeOpacity={0.84}
                      onPress={() => playTrackFromList(item, recentTracks)}
                      style={[
                        styles.recentCard,
                        {
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          borderRadius: radius.lg,
                        },
                      ]}>
                      <ArtworkViewer
                        artwork={item.artwork}
                        seed={item.id}
                        size={124}
                        borderRadius={14}
                        isPlaying={currentTrack?.id === item.id && isPlaying}
                      />
                      <AppText
                        variant="bodyBold"
                        numberOfLines={1}
                        style={styles.recentTitle}>
                        {item.title}
                      </AppText>
                      <AppText variant="caption" tone="secondary" numberOfLines={1}>
                        {item.artist}
                      </AppText>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            ) : null}

            {/* Quick Picks Grid */}
            <View style={[styles.section, {paddingHorizontal: spacing.md}]}>
              <View style={styles.sectionHeader}>
                <View style={styles.titleWithIcon}>
                  <Sparkles size={16} color={colors.accent} />
                  <AppText variant="subtitle">Quick Picks</AppText>
                </View>
              </View>
              <View style={styles.quickGrid}>
                {quickPicks.map(item => {
                  const isActive = currentTrack?.id === item.id;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      activeOpacity={0.82}
                      onPress={() => playTrackFromList(item, tracks)}
                      style={{width: cardWidth}}>
                      <GlassCard
                        padded={false}
                        style={[
                          styles.quickCard,
                          isActive && {borderColor: colors.accent},
                        ]}>
                        <ArtworkViewer
                          artwork={item.artwork}
                          seed={item.id}
                          size={44}
                          borderRadius={10}
                          iconSize={18}
                        />
                        <View style={styles.quickMeta}>
                          <AppText
                            variant="caption"
                            tone={isActive ? 'accent' : 'primary'}
                            numberOfLines={1}>
                            {item.title}
                          </AppText>
                          <AppText
                            variant="micro"
                            tone="muted"
                            numberOfLines={1}>
                            {item.artist}
                          </AppText>
                        </View>
                      </GlassCard>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Latest Tracks */}
            <View style={[styles.section, {paddingHorizontal: spacing.md}]}>
              <View style={styles.sectionHeader}>
                <AppText variant="subtitle">Recently Added</AppText>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('CollectionDetail', {
                      title: 'Recently Added',
                      subtitle: `${recentlyAddedTracks.length} tracks`,
                      trackIds: recentlyAddedTracks.map(t => t.id),
                    })
                  }>
                  <AppText variant="caption" tone="accent">
                    See All
                  </AppText>
                </TouchableOpacity>
              </View>

              {recentlyAddedTracks.slice(0, 8).map(track => (
                <TrackListItem
                  key={track.id}
                  track={track}
                  isActive={currentTrack?.id === track.id}
                  isPlaying={isPlaying}
                  isFavorite={favoriteIds.includes(track.id)}
                  onPress={item =>
                    playTrackFromList(item, recentlyAddedTracks)
                  }
                  onLongPress={setSelectedOptionsTrack}
                  onPressOptions={setSelectedOptionsTrack}
                  onToggleFavorite={item => {
                    const added = toggleFavorite(item.id);
                    showToast(
                      added ? 'Added to Favorites' : 'Removed from Favorites',
                    );
                  }}
                />
              ))}
            </View>
          </>
        )}
      </ScrollView>

      <TrackOptionsSheet
        track={selectedOptionsTrack}
        onClose={() => setSelectedOptionsTrack(null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 22,
  },
  heroBtnWrap: {
    flex: 1,
  },
  heroBtn: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  heroBtnSecondary: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  titleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  recentCard: {
    width: 144,
    padding: 10,
    borderWidth: 1,
  },
  recentTitle: {
    marginTop: 8,
    marginBottom: 2,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 8,
  },
  quickMeta: {
    flex: 1,
    gap: 2,
  },
});
