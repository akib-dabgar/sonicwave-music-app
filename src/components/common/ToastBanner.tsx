import React, {useEffect} from 'react';
import {StyleSheet, View} from 'react-native';
import Animated, {FadeInUp, FadeOutUp} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useAppTheme} from '../../hooks';
import {usePlayerStore} from '../../store';
import {AppText} from './AppText';

export const ToastBanner: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {colors, radius} = useAppTheme();
  const toastMessage = usePlayerStore(state => state.toastMessage);
  const clearToast = usePlayerStore(state => state.clearToast);

  useEffect(() => {
    if (!toastMessage) {
      return;
    }
    const timer = setTimeout(clearToast, 2400);
    return () => clearTimeout(timer);
  }, [toastMessage, clearToast]);

  if (!toastMessage) {
    return null;
  }

  return (
    <View
      pointerEvents="none"
      style={[styles.wrapper, {top: Math.max(insets.top + 8, 18)}]}>
      <Animated.View
        entering={FadeInUp.duration(180)}
        exiting={FadeOutUp.duration(180)}
        style={[
          styles.pill,
          {
            backgroundColor: colors.surfaceSecondary,
            borderColor: colors.glassBorder,
            borderRadius: radius.pill,
          },
        ]}>
        <View style={[styles.dot, {backgroundColor: colors.accent}]} />
        <AppText variant="caption" numberOfLines={1}>
          {toastMessage}
        </AppText>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 20,
    right: 20,
    alignItems: 'center',
    zIndex: 999,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: {width: 0, height: 6},
    elevation: 8,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
});
