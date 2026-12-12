import React from 'react';
import {Text, type TextProps} from 'react-native';
import {useAppTheme} from '../../hooks';

type Variant =
  | 'hero'
  | 'title'
  | 'subtitle'
  | 'bodyBold'
  | 'body'
  | 'caption'
  | 'micro';

type Tone = 'primary' | 'secondary' | 'muted' | 'accent' | 'danger' | 'onAccent';

interface AppTextProps extends TextProps {
  variant?: Variant;
  tone?: Tone;
}

export const AppText: React.FC<AppTextProps> = ({
  variant = 'body',
  tone = 'primary',
  style,
  children,
  ...rest
}) => {
  const {colors, typography} = useAppTheme();

  const colorMap: Record<Tone, string> = {
    primary: colors.textPrimary,
    secondary: colors.textSecondary,
    muted: colors.textMuted,
    accent: colors.accent,
    danger: colors.danger,
    onAccent: colors.onAccent,
  };

  return (
    <Text
      style={[typography[variant], {color: colorMap[tone]}, style]}
      {...rest}>
      {children}
    </Text>
  );
};
