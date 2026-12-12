import React, {useMemo, useState} from 'react';
import {FlatList, StyleSheet, TouchableOpacity, View} from 'react-native';
import {useNavigation, useRoute, type RouteProp} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {MinusCircle, Music, Play, Shuffle} from 'lucide-react-native';
import {
  AppHeader,
  AppText,
  EmptyState,
  IconButton,
  TrackListItem,
  TrackOptionsSheet,
} from '../components';
import {useAppTheme, usePlayerControls} from '../hooks';
import type {RootStackParamList} from '../navigation/types';
import {useLibraryStore, usePlayerStore} from '../store';
import type {AudioTrack} from '../types';

export const CollectionDetailScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route =
    useRoute<RouteProp<RootStackParamList, 'CollectionDetail'>>();
  const {title, subtitle, trackIds, playlistId} = route.params;

  const {colors, radius, spacing} = useAppTheme();
  const tracks = useLibraryStore(state => state.tracks);
  const playlists = useLibraryStore(state => state.playlists);
  const favoriteIds = useLibraryStore(state => state.favoriteIds);
  const toggleFavorite = useLibraryStore(state => state.toggleFavorite);
  const removeTrackFromPlaylist = useLibraryStore(
    state => state.removeTrackFromPlaylist,
  );
  const showToast = usePlayerStore(state => state.showToast);

  const {currentTrack, isPlaying, playTrackFromList} = usePlayerControls();
  const [optionsTrack, setOptionsTrack] = useState<AudioTrack | null>(null);

  const resolvedIds = useMemo(() => {
    if (playlistId) {
      const playlist = playlists.find(p => p.id === playlistId);
      return playlist ? playlist.trackIds : trackIds;
    }
    return trackIds;
  }, [playlistId, playlists, trackIds]);

  const collectionTracks = useMemo(() => {
    const byId = new Map(tracks.map(t => [t.id, t]));
    return resolvedIds
      .map(id => byId.get(id))
      .filter((t): t is AudioTrack => Boolean(t));
  }, [tracks, resolvedIds]);

  const handleShuffle = () => {
    if (collectionTracks.length === 0) {
      return;
    }
    const randomTrack =
      collectionTracks[Math.floor(Math.random() * collectionTracks.length)];
    playTrackFromList(randomTrack, collectionTracks);
  };

  return (
    <View
      style={[
        styles.root,
        {backgroundColor: colors.background, paddingTop: insets.top},
      ]}>
      <AppHeader
        title={title}
        subtitle={subtitle ?? `${collectionTracks.length} tracks`}
        onBack={() => navigation.goBack()}
      />

      {collectionTracks.length > 0 ? (
        <View style={[styles.actionsRow, {paddingHorizontal: spacing.md}]}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() =>
              playTrackFromList(collectionTracks[0], collectionTracks)
            }
            style={styles.btnFlex}>
            <LinearGradient
              colors={[colors.accent, colors.accentSecondary]}
              style={[styles.playBtn, {borderRadius: radius.pill}]}>
              <Play size={16} color="#FFFFFF" fill="#FFFFFF" />
              <AppText variant="bodyBold" tone="onAccent">
                Play All
              </AppText>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleShuffle}
            style={[
              styles.btnFlex,
              styles.shuffleBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.pill,
              },
            ]}>
            <Shuffle size={16} color={colors.accent} />
            <AppText variant="bodyBold">Shuffle</AppText>
          </TouchableOpacity>
        </View>
      ) : null}

      {collectionTracks.length === 0 ? (
        <EmptyState
          icon={<Music size={32} color={colors.accent} />}
          title="No Tracks Yet"
          description="Add tracks to this collection from any song's options menu."
        />
      ) : (
        <FlatList
          data={collectionTracks}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: spacing.sm,
            paddingBottom: insets.bottom + 24,
          }}
          renderItem={({item}) => (
            <View style={styles.trackWrap}>
              <View style={styles.trackItemFlex}>
                <TrackListItem
                  track={item}
                  isActive={currentTrack?.id === item.id}
                  isPlaying={isPlaying}
                  isFavorite={favoriteIds.includes(item.id)}
                  onPress={t => playTrackFromList(t, collectionTracks)}
                  onLongPress={setOptionsTrack}
                  onPressOptions={playlistId ? undefined : setOptionsTrack}
                  onToggleFavorite={t => {
                    const added = toggleFavorite(t.id);
                    showToast(
                      added ? 'Added to Favorites' : 'Removed from Favorites',
                    );
                  }}
                />
              </View>
              {playlistId ? (
                <IconButton
                  size={34}
                  onPress={() => {
                    removeTrackFromPlaylist(playlistId, item.id);
                    showToast('Removed from playlist');
                  }}
                  accessibilityLabel="Remove from playlist">
                  <MinusCircle size={18} color={colors.danger} />
                </IconButton>
              ) : null}
            </View>
          )}
        />
      )}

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
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  btnFlex: {
    flex: 1,
  },
  playBtn: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  shuffleBtn: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
  },
  trackWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trackItemFlex: {
    flex: 1,
  },
});
