import React from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  type TouchableOpacityProps,
} from 'react-native';
import {useAppTheme} from '../../hooks';

interface IconButtonProps extends TouchableOpacityProps {
  size?: number;
  variant?: 'ghost' | 'surface' | 'accent';
}

export const IconButton: React.FC<IconButtonProps> = ({
  size = 40,
  variant = 'ghost',
  style,
  children,
  ...rest
}) => {
  const {colors} = useAppTheme();

  const backgroundColor =
    variant === 'accent'
      ? colors.accent
      : variant === 'surface'
        ? colors.surfaceSecondary
        : 'transparent';

  return (
    <TouchableOpacity
      activeOpacity={0.72}
      style={[
        styles.button,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor,
        },
        style,
      ]}
      {...rest}>
      {children}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
