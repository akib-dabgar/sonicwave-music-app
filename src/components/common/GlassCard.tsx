import React from 'react';
import {StyleSheet, View, type ViewProps} from 'react-native';
import {useAppTheme} from '../../hooks';

interface GlassCardProps extends ViewProps {
  padded?: boolean;
  elevated?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  padded = true,
  elevated = false,
  style,
  children,
  ...rest
}) => {
  const {colors, radius, spacing} = useAppTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: elevated ? colors.surfaceSecondary : colors.glass,
          borderColor: colors.glassBorder,
          borderRadius: radius.lg,
          padding: padded ? spacing.md : 0,
        },
        style,
      ]}
      {...rest}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
  },
});
