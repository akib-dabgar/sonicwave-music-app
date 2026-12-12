import React from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import {ChevronRight, User} from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useAppTheme} from '../../hooks';
import type {ArtistGroup} from '../../types';
import {getGradientForSeed} from '../../utils/formatters';
import {AppText} from '../common';

interface ArtistAvatarProps {
  artist: ArtistGroup;
  onPress: (artist: ArtistGroup) => void;
}

export const ArtistAvatar: React.FC<ArtistAvatarProps> = ({
  artist,
  onPress,
}) => {
  const {colors, radius} = useAppTheme();
  const [startColor, endColor] = getGradientForSeed(artist.name);

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onPress(artist)}
      style={[
        styles.row,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.md,
        },
      ]}>
      <LinearGradient
        colors={[startColor, endColor]}
        style={styles.avatar}>
        <User size={20} color="#FFFFFF" />
      </LinearGradient>
      <View style={styles.meta}>
        <AppText variant="bodyBold" numberOfLines={1}>
          {artist.name}
        </AppText>
        <AppText variant="caption" tone="secondary">
          {artist.trackCount} {artist.trackCount === 1 ? 'track' : 'tracks'} •{' '}
          {artist.albumCount} {artist.albumCount === 1 ? 'album' : 'albums'}
        </AppText>
      </View>
      <ChevronRight size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderWidth: 1,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    gap: 2,
  },
});
