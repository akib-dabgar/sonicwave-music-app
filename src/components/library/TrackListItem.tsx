import React from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import {Heart, MoreVertical} from 'lucide-react-native';
import {useAppTheme} from '../../hooks';
import type {AudioTrack} from '../../types';
import {formatDuration} from '../../utils/formatters';
import {AppText, IconButton} from '../common';
import {ArtworkViewer} from '../player';

interface TrackListItemProps {
  track: AudioTrack;
  isActive?: boolean;
  isPlaying?: boolean;
  isFavorite?: boolean;
  onPress: (track: AudioTrack) => void;
  onLongPress?: (track: AudioTrack) => void;
  onPressOptions?: (track: AudioTrack) => void;
  onToggleFavorite?: (track: AudioTrack) => void;
}

export const TrackListItem: React.FC<TrackListItemProps> = ({
  track,
  isActive = false,
  isPlaying = false,
  isFavorite = false,
  onPress,
  onLongPress,
  onPressOptions,
  onToggleFavorite,
}) => {
  const {colors, radius} = useAppTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.78}
      onPress={() => onPress(track)}
      onLongPress={() => onLongPress?.(track)}
      style={[
        styles.row,
        isActive && {
          backgroundColor: colors.accentSoft,
          borderRadius: radius.md,
        },
      ]}>
      <ArtworkViewer
        artwork={track.artwork}
        seed={track.id}
        size={48}
        borderRadius={12}
        isPlaying={isActive && isPlaying}
        iconSize={20}
      />

      <View style={styles.meta}>
        <AppText
          variant="bodyBold"
          tone={isActive ? 'accent' : 'primary'}
          numberOfLines={1}>
          {track.title}
        </AppText>
        <View style={styles.subRow}>
          <AppText variant="caption" tone="secondary" numberOfLines={1}>
            {track.artist} • {track.album}
          </AppText>
        </View>
      </View>

      <View style={styles.right}>
        {track.duration > 0 ? (
          <AppText variant="micro" tone="muted" style={styles.duration}>
            {formatDuration(track.duration)}
          </AppText>
        ) : null}

        {onToggleFavorite ? (
          <IconButton
            size={32}
            onPress={() => onToggleFavorite(track)}
            accessibilityLabel="Toggle favorite">
            <Heart
              size={16}
              color={isFavorite ? colors.accent : colors.textMuted}
              fill={isFavorite ? colors.accent : 'transparent'}
            />
          </IconButton>
        ) : null}

        {onPressOptions ? (
          <IconButton
            size={32}
            onPress={() => onPressOptions(track)}
            accessibilityLabel="Track options">
            <MoreVertical size={17} color={colors.textMuted} />
          </IconButton>
        ) : null}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  duration: {
    marginRight: 4,
  },
});
