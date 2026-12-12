import React from 'react';
import {StyleSheet, View} from 'react-native';
import {ArrowLeft} from 'lucide-react-native';
import {useAppTheme} from '../../hooks';
import {AppText} from './AppText';
import {IconButton} from './IconButton';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  subtitle,
  onBack,
  rightSlot,
}) => {
  const {colors, spacing} = useAppTheme();

  return (
    <View style={[styles.container, {paddingHorizontal: spacing.md}]}>
      <View style={styles.leftRow}>
        {onBack ? (
          <IconButton
            onPress={onBack}
            variant="surface"
            size={38}
            accessibilityLabel="Go back">
            <ArrowLeft size={20} color={colors.textPrimary} />
          </IconButton>
        ) : null}
        <View style={styles.titleBlock}>
          <AppText variant="title" numberOfLines={1}>
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="caption" tone="secondary" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
      </View>
      {rightSlot ? <View style={styles.rightRow}>{rightSlot}</View> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  titleBlock: {
    flex: 1,
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
