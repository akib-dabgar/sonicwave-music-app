import React, {useEffect, useMemo, useState} from 'react';
import {FlatList, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ArrowDownUp, Search} from 'lucide-react-native';
import {
  AppText,
  EmptyState,
  IconButton,
  SearchInput,
  SortFilterModal,
  TrackListItem,
  TrackOptionsSheet,
} from '../components';
import {
  sortTracks,
  useAppTheme,
  useLibraryScanner,
  usePlayerControls,
} from '../hooks';
import {useLibraryStore, usePlayerStore, useSettingsStore} from '../store';
import type {AudioTrack} from '../types';

export const SearchScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {colors, spacing, layout} = useAppTheme();

  const {tracks} = useLibraryScanner();
  const {currentTrack, isPlaying, playTrackFromList} = usePlayerControls();
  const favoriteIds = useLibraryStore(state => state.favoriteIds);
  const toggleFavorite = useLibraryStore(state => state.toggleFavorite);
  const showToast = usePlayerStore(state => state.showToast);

  const sortConfig = useSettingsStore(state => state.sortConfig);
  const setSortConfig = useSettingsStore(state => state.setSortConfig);

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [sortVisible, setSortVisible] = useState(false);
  const [optionsTrack, setOptionsTrack] = useState<AudioTrack | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim().toLowerCase());
    }, 150);
    return () => clearTimeout(timer);
  }, [query]);

  const filteredTracks = useMemo(() => {
    const base = debouncedQuery
      ? tracks.filter(
          t =>
            t.title.toLowerCase().includes(debouncedQuery) ||
            t.artist.toLowerCase().includes(debouncedQuery) ||
            t.album.toLowerCase().includes(debouncedQuery) ||
            t.folderName.toLowerCase().includes(debouncedQuery),
        )
      : tracks;
    return sortTracks(base, sortConfig);
  }, [tracks, debouncedQuery, sortConfig]);

  const bottomPadding =
    layout.tabBarHeight +
    (currentTrack ? layout.miniPlayerHeight + 24 : 16) +
    insets.bottom;

  return (
    <View
      style={[
        styles.root,
        {backgroundColor: colors.background, paddingTop: insets.top + 8},
      ]}>
      <View style={[styles.topBar, {paddingHorizontal: spacing.md}]}>
        <AppText variant="hero">Search</AppText>
        <IconButton
          size={38}
          variant="surface"
          onPress={() => setSortVisible(true)}
          accessibilityLabel="Sort search results">
          <ArrowDownUp size={17} color={colors.textPrimary} />
        </IconButton>
      </View>

      <View style={[styles.searchBox, {paddingHorizontal: spacing.md}]}>
        <SearchInput value={query} onChangeText={setQuery} />
      </View>

      {filteredTracks.length === 0 ? (
        <EmptyState
          icon={<Search size={30} color={colors.accent} />}
          title={debouncedQuery ? 'No Matches Found' : 'Library is Empty'}
          description={
            debouncedQuery
              ? `Nothing matched "${query}". Try another track, artist, or folder.`
              : 'Scan or import audio tracks to search your library.'
          }
        />
      ) : (
        <FlatList
          data={filteredTracks}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: spacing.sm,
            paddingBottom: bottomPadding,
          }}
          renderItem={({item}) => (
            <TrackListItem
              track={item}
              isActive={currentTrack?.id === item.id}
              isPlaying={isPlaying}
              isFavorite={favoriteIds.includes(item.id)}
              onPress={t => playTrackFromList(t, filteredTracks)}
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
      )}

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
    marginBottom: 12,
  },
  searchBox: {
    marginBottom: 12,
  },
});
