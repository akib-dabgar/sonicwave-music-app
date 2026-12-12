import React, {useState} from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Heart,
  Info,
  ListPlus,
  Play,
  Share2,
  Trash2,
  X,
} from 'lucide-react-native';
import {
  useAppTheme,
  useLibraryScanner,
  usePlayerControls,
} from '../../hooks';
import {MediaScannerService} from '../../services';
import {useLibraryStore, usePlayerStore} from '../../store';
import type {AudioTrack} from '../../types';
import {
  formatDate,
  formatDuration,
  formatFileSize,
  getFileExtension,
} from '../../utils/formatters';
import {AppText, IconButton} from '../common';
import {ArtworkViewer} from '../player';

interface TrackOptionsSheetProps {
  track: AudioTrack | null;
  onClose: () => void;
}

export const TrackOptionsSheet: React.FC<TrackOptionsSheetProps> = ({
  track,
  onClose,
}) => {
  const {colors, radius} = useAppTheme();
  const {addToQueueNext} = usePlayerControls();
  const {playlists, deleteTrack} = useLibraryScanner();
  const favoriteIds = useLibraryStore(state => state.favoriteIds);
  const toggleFavorite = useLibraryStore(state => state.toggleFavorite);
  const addTrackToPlaylist = useLibraryStore(state => state.addTrackToPlaylist);
  const showToast = usePlayerStore(state => state.showToast);

  const [mode, setMode] = useState<'actions' | 'info' | 'playlists' | 'delete'>(
    'actions',
  );

  if (!track) {
    return null;
  }

  const isFavorite = favoriteIds.includes(track.id);

  const handleClose = () => {
    setMode('actions');
    onClose();
  };

  const handleShare = async () => {
    handleClose();
    try {
      await MediaScannerService.shareAudioTrack(track);
    } catch {
      // Share cancelled
    }
  };

  const handleDelete = async () => {
    await deleteTrack(track);
    handleClose();
  };

  return (
    <Modal
      visible={Boolean(track)}
      transparent
      animationType="slide"
      onRequestClose={handleClose}>
      <Pressable
        style={[styles.backdrop, {backgroundColor: colors.overlay}]}
        onPress={handleClose}>
        <Pressable
          style={[
            styles.sheet,
            {
              backgroundColor: colors.backgroundElevated,
              borderColor: colors.glassBorder,
              borderTopLeftRadius: radius.xl,
              borderTopRightRadius: radius.xl,
            },
          ]}
          onPress={() => {}}>
          <View style={styles.handle} />

          <View style={styles.trackHeader}>
            <ArtworkViewer
              artwork={track.artwork}
              seed={track.id}
              size={48}
              borderRadius={12}
              iconSize={20}
            />
            <View style={styles.trackMeta}>
              <AppText variant="bodyBold" numberOfLines={1}>
                {track.title}
              </AppText>
              <AppText variant="caption" tone="secondary" numberOfLines={1}>
                {track.artist} • {track.album}
              </AppText>
            </View>
            <IconButton onPress={handleClose} size={32} variant="surface">
              <X size={16} color={colors.textPrimary} />
            </IconButton>
          </View>

          {mode === 'actions' ? (
            <View style={styles.actionsList}>
              <ActionRow
                icon={<Play size={18} color={colors.accent} />}
                label="Play Next"
                onPress={() => {
                  addToQueueNext(track);
                  handleClose();
                }}
              />
              <ActionRow
                icon={
                  <Heart
                    size={18}
                    color={colors.accent}
                    fill={isFavorite ? colors.accent : 'transparent'}
                  />
                }
                label={
                  isFavorite ? 'Remove from Favorites' : 'Add to Favorites'
                }
                onPress={() => {
                  const added = toggleFavorite(track.id);
                  showToast(
                    added ? 'Added to Favorites' : 'Removed from Favorites',
                  );
                  handleClose();
                }}
              />
              <ActionRow
                icon={<ListPlus size={18} color={colors.textPrimary} />}
                label="Add to Playlist"
                onPress={() => setMode('playlists')}
              />
              <ActionRow
                icon={<Share2 size={18} color={colors.textPrimary} />}
                label="Share Audio File"
                onPress={handleShare}
              />
              <ActionRow
                icon={<Info size={18} color={colors.textPrimary} />}
                label="Track Details"
                onPress={() => setMode('info')}
              />
              <ActionRow
                icon={<Trash2 size={18} color={colors.danger} />}
                label="Delete Audio File"
                danger
                onPress={() => setMode('delete')}
              />
            </View>
          ) : null}

          {mode === 'info' ? (
            <ScrollView style={styles.infoBox}>
              <InfoRow label="Title" value={track.title} />
              <InfoRow label="Artist" value={track.artist} />
              <InfoRow label="Album" value={track.album} />
              <InfoRow label="Folder" value={track.folderName} />
              <InfoRow
                label="Duration"
                value={
                  track.duration > 0 ? formatDuration(track.duration) : 'Unknown'
                }
              />
              <InfoRow
                label="Format"
                value={getFileExtension(track.url).toUpperCase()}
              />
              <InfoRow label="Size" value={formatFileSize(track.fileSize)} />
              <InfoRow label="Added" value={formatDate(track.dateAdded)} />
              <InfoRow label="Path" value={track.url} />

              <TouchableOpacity
                onPress={() => setMode('actions')}
                style={[
                  styles.backBtn,
                  {
                    backgroundColor: colors.surfaceSecondary,
                    borderRadius: radius.md,
                  },
                ]}>
                <AppText variant="bodyBold">Back</AppText>
              </TouchableOpacity>
            </ScrollView>
          ) : null}

          {mode === 'playlists' ? (
            <View style={styles.infoBox}>
              {playlists.length === 0 ? (
                <AppText
                  variant="body"
                  tone="secondary"
                  style={styles.emptyPlaylistText}>
                  No custom playlists yet. Create one in the Playlists tab.
                </AppText>
              ) : (
                playlists.map(pl => (
                  <TouchableOpacity
                    key={pl.id}
                    onPress={() => {
                      addTrackToPlaylist(pl.id, track.id);
                      showToast(`Added to "${pl.name}"`);
                      handleClose();
                    }}
                    style={[
                      styles.playlistPickRow,
                      {
                        backgroundColor: colors.surfaceSecondary,
                        borderRadius: radius.md,
                      },
                    ]}>
                    <AppText variant="bodyBold">{pl.name}</AppText>
                    <AppText variant="caption" tone="secondary">
                      {pl.trackIds.length} songs
                    </AppText>
                  </TouchableOpacity>
                ))
              )}

              <TouchableOpacity
                onPress={() => setMode('actions')}
                style={[
                  styles.backBtn,
                  {
                    backgroundColor: colors.surfaceSecondary,
                    borderRadius: radius.md,
                  },
                ]}>
                <AppText variant="bodyBold">Back</AppText>
              </TouchableOpacity>
            </View>
          ) : null}

          {mode === 'delete' ? (
            <View style={styles.deleteBox}>
              <AppText variant="body" tone="secondary">
                Permanently delete "{track.title}" from your device storage?
              </AppText>
              <View style={styles.deleteRow}>
                <TouchableOpacity
                  onPress={() => setMode('actions')}
                  style={[
                    styles.halfBtn,
                    {
                      backgroundColor: colors.surfaceSecondary,
                      borderRadius: radius.md,
                    },
                  ]}>
                  <AppText variant="bodyBold">Cancel</AppText>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleDelete}
                  style={[
                    styles.halfBtn,
                    {backgroundColor: colors.danger, borderRadius: radius.md},
                  ]}>
                  <AppText variant="bodyBold" tone="onAccent">
                    Delete
                  </AppText>
                </TouchableOpacity>
              </View>
            </View>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const ActionRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  danger?: boolean;
  onPress: () => void;
}> = ({icon, label, danger, onPress}) => (
  <TouchableOpacity
    activeOpacity={0.75}
    onPress={onPress}
    style={styles.actionRow}>
    {icon}
    <AppText variant="bodyBold" tone={danger ? 'danger' : 'primary'}>
      {label}
    </AppText>
  </TouchableOpacity>
);

const InfoRow: React.FC<{label: string; value: string}> = ({label, value}) => (
  <View style={styles.infoRow}>
    <AppText variant="caption" tone="muted" style={styles.infoLabel}>
      {label}
    </AppText>
    <AppText variant="caption" style={styles.infoValue}>
      {value}
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingBottom: 28,
    maxHeight: '78%',
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(148,163,184,0.45)',
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 14,
  },
  trackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  trackMeta: {
    flex: 1,
    gap: 2,
  },
  actionsList: {
    gap: 4,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 13,
    paddingHorizontal: 8,
  },
  infoBox: {
    maxHeight: 360,
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    gap: 12,
  },
  infoLabel: {
    width: 72,
  },
  infoValue: {
    flex: 1,
  },
  backBtn: {
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 14,
  },
  emptyPlaylistText: {
    textAlign: 'center',
    paddingVertical: 18,
  },
  playlistPickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    marginBottom: 8,
  },
  deleteBox: {
    gap: 16,
    paddingVertical: 8,
  },
  deleteRow: {
    flexDirection: 'row',
    gap: 12,
  },
  halfBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 13,
  },
});
