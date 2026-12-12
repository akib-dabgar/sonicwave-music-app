import React, {useMemo, useRef, useState} from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {
  ArrowDownUp,
  ChevronRight,
  Folder,
  FolderPlus,
  Music,
  Play,
} from 'lucide-react-native';
import {
  AlbumCard,
  AppText,
  ArtistAvatar,
  EmptyState,
  IconButton,
  SortFilterModal,
  TrackListItem,
  TrackOptionsSheet,
} from '../components';
import {
  useAppTheme,
  useLibraryScanner,
  usePlayerControls,
} from '../hooks';
import type {RootStackParamList} from '../navigation/types';
import {useLibraryStore, usePlayerStore, useSettingsStore} from '../store';
import type {AudioTrack} from '../types';

type SegmentKey = 'songs' | 'albums' | 'artists' | 'folders';

const SEGMENTS: Array<{key: SegmentKey; label: string}> = [
  {key: 'songs', label: 'Songs'},
  {key: 'albums', label: 'Albums'},
  {key: 'artists', label: 'Artists'},
  {key: 'folders', label: 'Folders'},
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('');

export const LibraryScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {width} = useWindowDimensions();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {colors, radius, spacing, layout} = useAppTheme();

  const {
    sortedTracks,
    albums,
    artists,
    folders,
    isScanning,
    scanLibrary,
    importFilesFromPicker,
  } = useLibraryScanner();
  const {currentTrack, isPlaying, playTrackFromList} = usePlayerControls();
  const favoriteIds = useLibraryStore(state => state.favoriteIds);
  const toggleFavorite = useLibraryStore(state => state.toggleFavorite);
  const showToast = usePlayerStore(state => state.showToast);

  const sortConfig = useSettingsStore(state => state.sortConfig);
  const setSortConfig = useSettingsStore(state => state.setSortConfig);

  const [segment, setSegment] = useState<SegmentKey>('songs');
  const [sortVisible, setSortVisible] = useState(false);
  const [optionsTrack, setOptionsTrack] = useState<AudioTrack | null>(null);

  const songsListRef = useRef<FlatList<AudioTrack>>(null);

  const bottomPadding =
    layout.tabBarHeight +
    (currentTrack ? layout.miniPlayerHeight + 24 : 16) +
    insets.bottom;

  const albumCardWidth = (width - spacing.md * 2 - 12) / 2;

  const letterToIndex = useMemo(() => {
    const map = new Map<string, number>();
    sortedTracks.forEach((track, idx) => {
      const first = (track.title.trim()[0] || '#').toUpperCase();
      const key = /[A-Z]/.test(first) ? first : '#';
      if (!map.has(key)) {
        map.set(key, idx);
      }
    });
    return map;
  }, [sortedTracks]);

  const jumpToLetter = (letter: string) => {
    const idx = letterToIndex.get(letter);
    if (idx !== undefined) {
      songsListRef.current?.scrollToIndex({
        index: idx,
        animated: true,
        viewPosition: 0,
      });
    }
  };

  return (
    <View
      style={[
        styles.root,
        {backgroundColor: colors.background, paddingTop: insets.top + 8},
      ]}>
      {/* Title & Actions */}
      <View style={[styles.topBar, {paddingHorizontal: spacing.md}]}>
        <View>
          <AppText variant="hero">Library</AppText>
          <AppText variant="caption" tone="secondary">
            {sortedTracks.length} songs • {albums.length} albums
          </AppText>
        </View>
        <View style={styles.topActions}>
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
            onPress={() => setSortVisible(true)}
            accessibilityLabel="Sort library">
            <ArrowDownUp size={17} color={colors.textPrimary} />
          </IconButton>
        </View>
      </View>

      {/* Segmented Tabs */}
      <View style={[styles.segmentBar, {paddingHorizontal: spacing.md}]}>
        {SEGMENTS.map(item => {
          const active = segment === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              onPress={() => setSegment(item.key)}
              activeOpacity={0.8}
              style={[
                styles.segmentPill,
                {
                  backgroundColor: active
                    ? colors.accent
                    : colors.surfaceSecondary,
                  borderRadius: radius.pill,
                },
              ]}>
              <AppText
                variant="caption"
                tone={active ? 'onAccent' : 'secondary'}>
                {item.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      {sortedTracks.length === 0 ? (
        <EmptyState
          icon={<Music size={32} color={colors.accent} />}
          title="No Tracks Found"
          description="Pull to refresh or import audio tracks from your Files app."
          actionLabel="Import Audio"
          onAction={importFilesFromPicker}
        />
      ) : null}

      {/* Songs View + Alphabetical Index Scroller */}
      {segment === 'songs' && sortedTracks.length > 0 ? (
        <View style={styles.songsWrap}>
          <FlatList
            ref={songsListRef}
            data={sortedTracks}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: spacing.sm,
              paddingRight: 28,
              paddingBottom: bottomPadding,
            }}
            onScrollToIndexFailed={() => {}}
            refreshControl={
              <RefreshControl
                refreshing={isScanning}
                onRefresh={() => {
                  scanLibrary();
                }}
                tintColor={colors.accent}
              />
            }
            ListHeaderComponent={
              <TouchableOpacity
                activeOpacity={0.84}
                onPress={() => playTrackFromList(sortedTracks[0], sortedTracks)}
                style={[
                  styles.playAllRow,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: radius.md,
                  },
                ]}>
                <View
                  style={[styles.playDot, {backgroundColor: colors.accent}]}>
                  <Play size={14} color="#FFFFFF" fill="#FFFFFF" />
                </View>
                <AppText variant="bodyBold" style={styles.playAllText}>
                  Play All Tracks
                </AppText>
                <AppText variant="caption" tone="muted">
                  {sortedTracks.length}
                </AppText>
              </TouchableOpacity>
            }
            renderItem={({item}) => (
              <TrackListItem
                track={item}
                isActive={currentTrack?.id === item.id}
                isPlaying={isPlaying}
                isFavorite={favoriteIds.includes(item.id)}
                onPress={t => playTrackFromList(t, sortedTracks)}
                onLongPress={setOptionsTrack}
                onPressOptions={setOptionsTrack}
                onToggleFavorite={t => {
                  const added = toggleFavorite(t.id);
                  showToast(
                    added ? 'Added to Favorites' : 'Removed from Favorites',
                  );
                }}
              />
            )}
          />

          {/* Fast Alphabetical Index Scroller */}
          <View style={styles.alphaIndex}>
            {ALPHABET.map(letter => {
              const available = letterToIndex.has(letter);
              return (
                <TouchableOpacity
                  key={letter}
                  disabled={!available}
                  onPress={() => jumpToLetter(letter)}
                  hitSlop={4}>
                  <AppText
                    variant="micro"
                    tone={available ? 'accent' : 'muted'}
                    style={styles.alphaChar}>
                    {letter}
                  </AppText>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* Albums Grid */}
      {segment === 'albums' && sortedTracks.length > 0 ? (
        <FlatList
          data={albums}
          keyExtractor={item => item.id}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={styles.albumRow}
          contentContainerStyle={{
            paddingHorizontal: spacing.md,
            gap: 12,
            paddingBottom: bottomPadding,
          }}
          renderItem={({item}) => (
            <AlbumCard
              album={item}
              width={albumCardWidth}
              onPress={album =>
                navigation.navigate('CollectionDetail', {
                  title: album.name,
                  subtitle: `${album.artist} • ${album.trackCount} tracks`,
                  trackIds: album.trackIds,
                })
              }
            />
          )}
        />
      ) : null}

      {/* Artists List */}
      {segment === 'artists' && sortedTracks.length > 0 ? (
        <FlatList
          data={artists}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: spacing.md,
            gap: 10,
            paddingBottom: bottomPadding,
          }}
          renderItem={({item}) => (
            <ArtistAvatar
              artist={item}
              onPress={artist =>
                navigation.navigate('CollectionDetail', {
                  title: artist.name,
                  subtitle: `${artist.trackCount} tracks • ${artist.albumCount} albums`,
                  trackIds: artist.trackIds,
                })
              }
            />
          )}
        />
      ) : null}

      {/* Folders List */}
      {segment === 'folders' && sortedTracks.length > 0 ? (
        <FlatList
          data={folders}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: spacing.md,
            gap: 10,
            paddingBottom: bottomPadding,
          }}
          renderItem={({item}) => (
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() =>
                navigation.navigate('CollectionDetail', {
                  title: item.name,
                  subtitle: `${item.trackCount} tracks`,
                  trackIds: item.trackIds,
                })
              }
              style={[
                styles.folderRow,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                },
              ]}>
              <View
                style={[
                  styles.folderIcon,
                  {backgroundColor: colors.accentSoft, borderRadius: radius.sm},
                ]}>
                <Folder size={20} color={colors.accent} />
              </View>
              <View style={styles.folderMeta}>
                <AppText variant="bodyBold" numberOfLines={1}>
                  {item.name}
                </AppText>
                <AppText variant="caption" tone="secondary" numberOfLines={1}>
                  {item.trackCount} {item.trackCount === 1 ? 'track' : 'tracks'}
                </AppText>
              </View>
              <ChevronRight size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        />
      ) : null}

      <SortFilterModal
        visible={sortVisible}
        sortConfig={sortConfig}
        onSelect={setSortConfig}
        onClose={() => setSortVisible(false)}
      />

      <TrackOptionsSheet
        track={optionsTrack}
        onClose={() => setOptionsTrack(null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  topActions: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentBar: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  segmentPill: {
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  songsWrap: {
    flex: 1,
  },
  playAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderWidth: 1,
    marginHorizontal: 6,
    marginBottom: 8,
  },
  playDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playAllText: {
    flex: 1,
  },
  alphaIndex: {
    position: 'absolute',
    right: 4,
    top: 8,
    bottom: 90,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  alphaChar: {
    fontSize: 9.5,
    lineHeight: 12,
  },
  albumRow: {
    gap: 12,
  },
  folderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderWidth: 1,
  },
  folderIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  folderMeta: {
    flex: 1,
    gap: 2,
  },
});
