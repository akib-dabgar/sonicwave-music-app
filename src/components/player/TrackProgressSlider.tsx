import React, {useMemo, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import Slider from '@react-native-community/slider';
import {useAppTheme} from '../../hooks';
import {formatDuration} from '../../utils/formatters';
import {AppText} from '../common';

interface TrackProgressSliderProps {
  position: number;
  duration: number;
  seed: string;
  onSeek: (seconds: number) => void;
}

const BAR_COUNT = 34;

export const TrackProgressSlider: React.FC<TrackProgressSliderProps> = ({
  position,
  duration,
  seed,
  onSeek,
}) => {
  const {colors} = useAppTheme();
  const [slidingValue, setSlidingValue] = useState<number | null>(null);

  const effectiveDuration = duration > 0 ? duration : 1;
  const displayPosition = slidingValue ?? position;
  const progressRatio = Math.min(1, Math.max(0, displayPosition / effectiveDuration));

  const waveformHeights = useMemo(() => {
    const heights: number[] = [];
    let hash = 17;
    for (let i = 0; i < seed.length; i += 1) {
      hash = (hash * 33 + seed.charCodeAt(i)) % 2147483647;
    }
    for (let i = 0; i < BAR_COUNT; i += 1) {
      const val = Math.abs(Math.sin(hash + i * 0.72) * 0.75 + Math.cos(i * 0.45) * 0.25);
      heights.push(Math.round(8 + val * 22));
    }
    return heights;
  }, [seed]);

  return (
    <View style={styles.container}>
      <View style={styles.waveformRow}>
        {waveformHeights.map((h, idx) => {
          const active = idx / BAR_COUNT <= progressRatio;
          return (
            <View
              key={idx}
              style={[
                styles.waveBar,
                {
                  height: h,
                  backgroundColor: active
                    ? colors.accent
                    : 'rgba(255,255,255,0.2)',
                },
              ]}
            />
          );
        })}
      </View>

      <Slider
        style={styles.slider}
        minimumValue={0}
        maximumValue={effectiveDuration}
        value={Math.min(displayPosition, effectiveDuration)}
        minimumTrackTintColor={colors.accent}
        maximumTrackTintColor="rgba(255,255,255,0.22)"
        thumbTintColor={colors.accent}
        onValueChange={val => setSlidingValue(val)}
        onSlidingComplete={val => {
          setSlidingValue(null);
          onSeek(val);
        }}
      />

      <View style={styles.timeRow}>
        <AppText variant="micro" tone="secondary">
          {formatDuration(displayPosition)}
        </AppText>
        <AppText variant="micro" tone="secondary">
          {formatDuration(duration)}
        </AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  waveformRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 34,
    paddingHorizontal: 6,
    marginBottom: 4,
  },
  waveBar: {
    width: 3,
    borderRadius: 2,
  },
  slider: {
    width: '100%',
    height: 28,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
});
