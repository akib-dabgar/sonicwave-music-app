import React from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {Pause, Play, SkipForward} from 'lucide-react-native';
import {
  useAppTheme,
  usePlayerControls,
  useTrackProgress,
} from '../../hooks';
import {AppText, IconButton} from '../common';
import {ArtworkViewer} from './ArtworkViewer';

interface FloatingMiniPlayerProps {
  onExpand: () => void;
  bottomOffset: number;
}

export const FloatingMiniPlayer: React.FC<FloatingMiniPlayerProps> = ({
  onExpand,
  bottomOffset,
}) => {
  const {colors, radius, layout} = useAppTheme();
  const {
    currentTrack,
    isPlaying,
    togglePlayPause,
    skipToNext,
    skipToPrevious,
  } = usePlayerControls();
  const {position, duration} = useTrackProgress();

  const translateX = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .activeOffsetX([-18, 18])
    .onUpdate(e => {
      translateX.value = Math.max(-70, Math.min(70, e.translationX));
    })
    .onEnd(e => {
      if (e.translationX < -45) {
        runOnJS(skipToNext)();
      } else if (e.translationX > 45) {
        runOnJS(skipToPrevious)();
      }
      translateX.value = withSpring(0, {damping: 16, stiffness: 180});
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{translateX: translateX.value}],
  }));

  if (!currentTrack) {
    return null;
  }

  const progressPct =
    duration > 0 ? Math.min(100, Math.max(0, (position / duration) * 100)) : 0;

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          styles.wrapper,
          {
            bottom: bottomOffset,
            height: layout.miniPlayerHeight,
            backgroundColor: colors.miniPlayerBg,
            borderColor: colors.glassBorder,
            borderRadius: radius.lg,
          },
          animatedStyle,
        ]}>
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={onExpand}
          style={styles.touchArea}>
          <ArtworkViewer
            artwork={currentTrack.artwork}
            seed={currentTrack.id}
            size={44}
            borderRadius={12}
            isPlaying={isPlaying}
            iconSize={20}
          />
          <View style={styles.meta}>
            <AppText variant="bodyBold" numberOfLines={1}>
              {currentTrack.title}
            </AppText>
            <AppText variant="caption" tone="secondary" numberOfLines={1}>
              {currentTrack.artist}
            </AppText>
          </View>
        </TouchableOpacity>

        <View style={styles.controls}>
          <IconButton
            size={38}
            variant="accent"
            onPress={togglePlayPause}
            accessibilityLabel={isPlaying ? 'Pause' : 'Play'}>
            {isPlaying ? (
              <Pause size={18} color={colors.onAccent} fill={colors.onAccent} />
            ) : (
              <Play size={18} color={colors.onAccent} fill={colors.onAccent} />
            )}
          </IconButton>
          <IconButton
            size={36}
            onPress={skipToNext}
            accessibilityLabel="Next track">
            <SkipForward size={18} color={colors.textPrimary} />
          </IconButton>
        </View>

        <View
          style={[
            styles.progressTrack,
            {backgroundColor: 'rgba(255,255,255,0.08)'},
          ]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progressPct}%`,
                backgroundColor: colors.accent,
              },
            ]}
          />
        </View>
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 12,
    right: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: {width: 0, height: 8},
    elevation: 10,
    overflow: 'hidden',
  },
  touchArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  meta: {
    flex: 1,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  progressTrack: {
    position: 'absolute',
    bottom: 0,
    left: 12,
    right: 12,
    height: 2.5,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
});
