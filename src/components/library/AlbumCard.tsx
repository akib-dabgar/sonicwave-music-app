import React from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import {useAppTheme} from '../../hooks';
import type {AlbumGroup} from '../../types';
import {AppText} from '../common';
import {ArtworkViewer} from '../player';

interface AlbumCardProps {
  album: AlbumGroup;
  width: number;
  onPress: (album: AlbumGroup) => void;
}

export const AlbumCard: React.FC<AlbumCardProps> = ({
  album,
  width,
  onPress,
}) => {
  const {colors, radius} = useAppTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={() => onPress(album)}
      style={[
        styles.card,
        {
          width,
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
        },
      ]}>
      <ArtworkViewer
        artwork={album.artwork}
        seed={album.name}
        size={width - 20}
        borderRadius={14}
      />
      <View style={styles.meta}>
        <AppText variant="bodyBold" numberOfLines={1}>
          {album.name}
        </AppText>
        <AppText variant="caption" tone="secondary" numberOfLines={1}>
          {album.artist} • {album.trackCount}{' '}
          {album.trackCount === 1 ? 'song' : 'songs'}
        </AppText>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 10,
    borderWidth: 1,
    gap: 10,
  },
  meta: {
    gap: 2,
  },
});
