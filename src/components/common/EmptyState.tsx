import React from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import {useAppTheme} from '../../hooks';
import {AppText} from './AppText';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  const {colors, radius} = useAppTheme();

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconWrap,
          {backgroundColor: colors.accentSoft, borderRadius: radius.xl},
        ]}>
        {icon}
      </View>
      <AppText variant="subtitle" style={styles.title}>
        {title}
      </AppText>
      <AppText variant="body" tone="secondary" style={styles.description}>
        {description}
      </AppText>
      {actionLabel && onAction ? (
        <TouchableOpacity
          onPress={onAction}
          activeOpacity={0.8}
          style={[
            styles.button,
            {backgroundColor: colors.accent, borderRadius: radius.pill},
          ]}>
          <AppText variant="bodyBold" tone="onAccent">
            {actionLabel}
          </AppText>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 48,
  },
  iconWrap: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    textAlign: 'center',
    marginBottom: 6,
  },
  description: {
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    paddingHorizontal: 22,
    paddingVertical: 11,
  },
});
