import React, {useState} from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {
  Clock,
  Flame,
  Heart,
  ListPlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react-native';
import {AppText, IconButton, PlaylistCard} from '../components';
import {useAppTheme, useLibraryScanner, usePlayerControls} from '../hooks';
import type {RootStackParamList} from '../navigation/types';
import {useLibraryStore, usePlayerStore} from '../store';

export const PlaylistsScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {colors, radius, spacing, layout} = useAppTheme();

  const {
    favoriteTracks,
    recentlyAddedTracks,
    mostPlayedTracks,
    playlists,
  } = useLibraryScanner();
  const {currentTrack} = usePlayerControls();
  const createPlaylist = useLibraryStore(state => state.createPlaylist);
  const deletePlaylist = useLibraryStore(state => state.deletePlaylist);
  const showToast = usePlayerStore(state => state.showToast);

  const [createVisible, setCreateVisible] = useState(false);
  const [playlistName, setPlaylistName] = useState('');

  const bottomSpacer =
    layout.tabBarHeight +
    (currentTrack ? layout.miniPlayerHeight + 24 : 16) +
    insets.bottom;

  const handleCreatePlaylist = () => {
    const trimmed = playlistName.trim();
    if (!trimmed) {
      return;
    }
    createPlaylist(trimmed);
    setPlaylistName('');
    setCreateVisible(false);
    showToast(`Created "${trimmed}"`);
  };

  return (
    <View
      style={[
        styles.root,
        {backgroundColor: colors.background, paddingTop: insets.top + 8},
      ]}>
      <View style={[styles.topBar, {paddingHorizontal: spacing.md}]}>
        <View>
          <AppText variant="hero">Playlists</AppText>
          <AppText variant="caption" tone="secondary">
            Smart mixes & custom collections
          </AppText>
        </View>
        <IconButton
          size={40}
          variant="accent"
          onPress={() => setCreateVisible(true)}
          accessibilityLabel="Create new playlist">
          <Plus size={20} color={colors.onAccent} />
        </IconButton>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: spacing.md,
          paddingBottom: bottomSpacer,
          gap: 12,
        }}>
        <AppText variant="caption" tone="muted" style={styles.sectionLabel}>
          SMART COLLECTIONS
        </AppText>

        <PlaylistCard
          title="Favorites"
          subtitle={`${favoriteTracks.length} loved tracks`}
          seed="favorites-smart"
          icon={<Heart size={22} color="#FFFFFF" fill="#FFFFFF" />}
          onPress={() =>
            navigation.navigate('CollectionDetail', {
              title: 'Favorites',
              subtitle: `${favoriteTracks.length} tracks`,
              trackIds: favoriteTracks.map(t => t.id),
            })
          }
        />

        <PlaylistCard
          title="Recently Added"
          subtitle={`${recentlyAddedTracks.length} latest tracks`}
          seed="recent-added-smart"
          icon={<Clock size={22} color="#FFFFFF" />}
          onPress={() =>
            navigation.navigate('CollectionDetail', {
              title: 'Recently Added',
              subtitle: `${recentlyAddedTracks.length} tracks`,
              trackIds: recentlyAddedTracks.map(t => t.id),
            })
          }
        />

        <PlaylistCard
          title="Most Played"
          subtitle={`${mostPlayedTracks.length} top rotations`}
          seed="most-played-smart"
          icon={<Flame size={22} color="#FFFFFF" />}
          onPress={() =>
            navigation.navigate('CollectionDetail', {
              title: 'Most Played',
              subtitle: `${mostPlayedTracks.length} tracks`,
              trackIds: mostPlayedTracks.map(t => t.id),
            })
          }
        />

        <View style={styles.customHeader}>
          <AppText variant="caption" tone="muted" style={styles.sectionLabel}>
            YOUR PLAYLISTS ({playlists.length})
          </AppText>
          <TouchableOpacity onPress={() => setCreateVisible(true)}>
            <AppText variant="caption" tone="accent">
              + New
            </AppText>
          </TouchableOpacity>
        </View>

        {playlists.length === 0 ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setCreateVisible(true)}
            style={[
              styles.emptyBox,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
              },
            ]}>
            <ListPlus size={26} color={colors.accent} />
            <AppText variant="bodyBold">Create Your First Playlist</AppText>
            <AppText variant="caption" tone="secondary">
              Tap here to group songs by mood, workout, or drive.
            </AppText>
          </TouchableOpacity>
        ) : (
          playlists.map(pl => (
            <View key={pl.id} style={styles.customRow}>
              <View style={styles.customCardWrap}>
                <PlaylistCard
                  title={pl.name}
                  subtitle={`${pl.trackIds.length} ${
                    pl.trackIds.length === 1 ? 'track' : 'tracks'
                  }`}
                  seed={pl.id}
                  onPress={() =>
                    navigation.navigate('CollectionDetail', {
                      title: pl.name,
                      subtitle: `${pl.trackIds.length} tracks`,
                      trackIds: pl.trackIds,
                      playlistId: pl.id,
                    })
                  }
                />
              </View>
              <IconButton
                size={38}
                variant="surface"
                onPress={() => {
                  deletePlaylist(pl.id);
                  showToast(`Deleted "${pl.name}"`);
                }}
                accessibilityLabel={`Delete ${pl.name}`}>
                <Trash2 size={16} color={colors.danger} />
              </IconButton>
            </View>
          ))
        )}
      </ScrollView>

      <Modal
        visible={createVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateVisible(false)}>
        <Pressable
          style={[styles.backdrop, {backgroundColor: colors.overlay}]}
          onPress={() => setCreateVisible(false)}>
          <Pressable
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.backgroundElevated,
                borderColor: colors.glassBorder,
                borderRadius: radius.xl,
              },
            ]}
            onPress={() => {}}>
            <View style={styles.modalHeader}>
              <AppText variant="subtitle">New Playlist</AppText>
              <IconButton
                size={32}
                variant="surface"
                onPress={() => setCreateVisible(false)}>
                <X size={16} color={colors.textPrimary} />
              </IconButton>
            </View>

            <TextInput
              value={playlistName}
              onChangeText={setPlaylistName}
              placeholder="e.g. Late Night Chill"
              placeholderTextColor={colors.textMuted}
              autoFocus
              selectionColor={colors.accent}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surfaceSecondary,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  color: colors.textPrimary,
                },
              ]}
            />

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleCreatePlaylist}
              style={[
                styles.createBtn,
                {backgroundColor: colors.accent, borderRadius: radius.pill},
              ]}>
              <AppText variant="bodyBold" tone="onAccent">
                Create Playlist
              </AppText>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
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
    marginBottom: 18,
  },
  sectionLabel: {
    letterSpacing: 0.9,
    marginTop: 4,
  },
  customHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  emptyBox: {
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 6,
  },
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customCardWrap: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  input: {
    height: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    fontSize: 15,
  },
  createBtn: {
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
