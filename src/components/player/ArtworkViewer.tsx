import React, {useEffect} from 'react';
import {Image, StyleSheet, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {Disc3} from 'lucide-react-native';
import {getGradientForSeed} from '../../utils/formatters';

interface ArtworkViewerProps {
  artwork?: string;
  seed: string;
  size: number;
  borderRadius?: number;
  isPlaying?: boolean;
  iconSize?: number;
}

export const ArtworkViewer: React.FC<ArtworkViewerProps> = ({
  artwork,
  seed,
  size,
  borderRadius = 24,
  isPlaying = false,
  iconSize,
}) => {
  const [startColor, endColor] = getGradientForSeed(seed);
  const scale = useSharedValue(isPlaying ? 1 : 0.94);
  const rotation = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(isPlaying ? 1 : 0.94, {
      damping: 16,
      stiffness: 150,
    });

    if (isPlaying) {
      rotation.value = withRepeat(
        withTiming(360, {duration: 14000, easing: Easing.linear}),
        -1,
        false,
      );
    } else {
      rotation.value = withTiming(0, {duration: 400});
    }
  }, [isPlaying, rotation, scale]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

  const animatedDiscStyle = useAnimatedStyle(() => ({
    transform: [{rotate: `${rotation.value}deg`}],
  }));

  return (
    <Animated.View
      style={[
        styles.shadowWrap,
        {
          width: size,
          height: size,
          borderRadius,
        },
        animatedContainerStyle,
      ]}>
      {artwork ? (
        <Image
          source={{uri: artwork}}
          style={{width: size, height: size, borderRadius}}
          resizeMode="cover"
        />
      ) : (
        <LinearGradient
          colors={[startColor, endColor]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={[
            styles.gradient,
            {width: size, height: size, borderRadius},
          ]}>
          <View
            style={[
              styles.innerRing,
              {
                width: size * 0.72,
                height: size * 0.72,
                borderRadius: size * 0.36,
              },
            ]}>
            <Animated.View style={animatedDiscStyle}>
              <Disc3
                size={iconSize ?? Math.round(size * 0.42)}
                color="rgba(255,255,255,0.92)"
                strokeWidth={1.6}
              />
            </Animated.View>
          </View>
        </LinearGradient>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  shadowWrap: {
    shadowColor: '#000',
    shadowOpacity: 0.36,
    shadowRadius: 20,
    shadowOffset: {width: 0, height: 12},
    elevation: 12,
    overflow: 'hidden',
  },
  gradient: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerRing: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
});
