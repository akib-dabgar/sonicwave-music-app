import React from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {ChevronRight, ListMusic} from 'lucide-react-native';
import {useAppTheme} from '../../hooks';
import {getGradientForSeed} from '../../utils/formatters';
import {AppText} from '../common';

interface PlaylistCardProps {
  title: string;
  subtitle: string;
  seed: string;
  icon?: React.ReactNode;
  onPress: () => void;
}

export const PlaylistCard: React.FC<PlaylistCardProps> = ({
  title,
  subtitle,
  seed,
  icon,
  onPress,
}) => {
  const {colors, radius} = useAppTheme();
  const [startColor, endColor] = getGradientForSeed(seed);

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      style={[
        styles.row,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
        },
      ]}>
      <LinearGradient
        colors={[startColor, endColor]}
        style={[styles.badge, {borderRadius: radius.md}]}>
        {icon ?? <ListMusic size={22} color="#FFFFFF" />}
      </LinearGradient>
      <View style={styles.meta}>
        <AppText variant="bodyBold" numberOfLines={1}>
          {title}
        </AppText>
        <AppText variant="caption" tone="secondary" numberOfLines={1}>
          {subtitle}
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
    gap: 14,
    padding: 12,
    borderWidth: 1,
  },
  badge: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    gap: 2,
  },
});
