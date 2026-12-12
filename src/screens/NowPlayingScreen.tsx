import React, {useState} from 'react';
import {
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {
  ChevronDown,
  FileText,
  Gauge,
  Heart,
  ListMusic,
  Moon,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
} from 'lucide-react-native';
import {
  AppText,
  ArtworkViewer,
  GlassCard,
  IconButton,
  QueueBottomSheet,
  SleepTimerModal,
  TrackProgressSlider,
} from '../components';
import {
  useAppTheme,
  usePlayerControls,
  useTrackProgress,
} from '../hooks';
import type {PlaybackSpeed} from '../types';
import {
  formatDuration,
  formatFileSize,
  getFileExtension,
  getGradientForSeed,
} from '../utils/formatters';

const SPEED_OPTIONS: PlaybackSpeed[] = [0.5, 0.75, 1, 1.25, 1.5, 2];

export const NowPlayingScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {width} = useWindowDimensions();
  const navigation = useNavigation();
  const {colors, radius} = useAppTheme();

  const {
    currentTrack,
    isCurrentFavorite,
    isPlaying,
    isShuffle,
    repeatMode,
    playbackSpeed,
    sleepTimer,
    togglePlayPause,
    skipToNext,
    skipToPrevious,
    seekTo,
    toggleShuffle,
    cycleRepeatMode,
    setPlaybackSpeed,
    toggleCurrentFavorite,
  } = usePlayerControls();
  const {position, duration} = useTrackProgress();

  const [queueVisible, setQueueVisible] = useState(false);
  const [sleepVisible, setSleepVisible] = useState(false);
  const [showLyricsOrDetails, setShowLyricsOrDetails] = useState(false);

  const translateY = useSharedValue(0);

  const dismiss = () => {
    navigation.goBack();
  };

  const swipeDownGesture = Gesture.Pan()
    .activeOffsetY([15, 200])
    .onUpdate(e => {
      if (e.translationY > 0) {
        translateY.value = e.translationY;
      }
    })
    .onEnd(e => {
      if (e.translationY > 110 || e.velocityY > 900) {
        runOnJS(dismiss)();
      } else {
        translateY.value = withSpring(0, {damping: 18, stiffness: 180});
      }
    });

  const animatedSheetStyle = useAnimatedStyle(() => ({
    transform: [{translateY: translateY.value}],
  }));

  if (!currentTrack) {
    return (
      <View
        style={[
          styles.emptyRoot,
          {backgroundColor: colors.background, paddingTop: insets.top + 16},
        ]}>
        <IconButton onPress={dismiss} variant="surface" size={40}>
          <ChevronDown size={22} color={colors.textPrimary} />
        </IconButton>
        <View style={styles.emptyBody}>
          <AppText variant="subtitle">No Track Selected</AppText>
          <AppText variant="body" tone="secondary">
            Pick a song from your library to begin listening.
          </AppText>
        </View>
      </View>
    );
  }

  const [gradientTop, gradientMid] = getGradientForSeed(
    `${currentTrack.album}-${currentTrack.artist}-${currentTrack.title}`,
  );
  const artworkSize = Math.min(width - 64, 320);

  const cycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(playbackSpeed);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    setPlaybackSpeed(next);
  };

  return (
    <GestureDetector gesture={swipeDownGesture}>
      <Animated.View style={[styles.root, animatedSheetStyle]}>
        <LinearGradient
          colors={[gradientTop, gradientMid, '#07080D']}
          locations={[0, 0.42, 0.92]}
          style={[
            styles.gradient,
            {
              paddingTop: insets.top + 10,
              paddingBottom: Math.max(insets.bottom + 16, 28),
            },
          ]}>
          {/* Top Bar */}
          <View style={styles.topBar}>
            <IconButton
              size={40}
              onPress={dismiss}
              style={styles.topGlassBtn}
              accessibilityLabel="Minimize player">
              <ChevronDown size={22} color="#FFFFFF" />
            </IconButton>

            <View style={styles.topCenter}>
              <AppText variant="micro" style={styles.nowPlayingLabel}>
                NOW PLAYING
              </AppText>
              <AppText
                variant="caption"
                style={styles.albumSubtitle}
                numberOfLines={1}>
                {currentTrack.album}
              </AppText>
            </View>

            <IconButton
              size={40}
              onPress={() => setShowLyricsOrDetails(prev => !prev)}
              style={[
                styles.topGlassBtn,
                showLyricsOrDetails && {backgroundColor: colors.accent},
              ]}
              accessibilityLabel="Toggle lyrics and details">
              <FileText size={18} color="#FFFFFF" />
            </IconButton>
          </View>

          {/* Artwork OR Lyrics/Details Panel */}
          <View style={styles.centerStage}>
            {showLyricsOrDetails ? (
              <GlassCard
                style={[
                  styles.detailsCard,
                  {
                    width: artworkSize,
                    height: artworkSize,
                    borderRadius: radius.xl,
                  },
                ]}>
                <ScrollView showsVerticalScrollIndicator={false}>
                  <AppText variant="subtitle" style={styles.whiteText}>
                    {currentTrack.lyrics ? 'Lyrics' : 'Audio Details'}
                  </AppText>
                  {currentTrack.lyrics ? (
                    <AppText variant="body" style={styles.lyricsText}>
                      {currentTrack.lyrics}
                    </AppText>
                  ) : (
                    <View style={styles.metaGrid}>
                      <DetailLine label="Title" value={currentTrack.title} />
                      <DetailLine label="Artist" value={currentTrack.artist} />
                      <DetailLine label="Album" value={currentTrack.album} />
                      <DetailLine
                        label="Folder"
                        value={currentTrack.folderName}
                      />
                      <DetailLine
                        label="Format"
                        value={getFileExtension(currentTrack.url).toUpperCase()}
                      />
                      <DetailLine
                        label="Size"
                        value={formatFileSize(currentTrack.fileSize)}
                      />
                      <DetailLine
                        label="Duration"
                        value={formatDuration(duration)}
                      />
                    </View>
                  )}
                </ScrollView>
              </GlassCard>
            ) : (
              <ArtworkViewer
                artwork={currentTrack.artwork}
                seed={currentTrack.id}
                size={artworkSize}
                borderRadius={28}
                isPlaying={isPlaying}
              />
            )}
          </View>

          {/* Track Info + Heart */}
          <View style={styles.trackMetaRow}>
            <View style={styles.trackMetaText}>
              <AppText
                variant="title"
                style={styles.whiteText}
                numberOfLines={1}>
                {currentTrack.title}
              </AppText>
              <AppText
                variant="body"
                style={styles.artistSub}
                numberOfLines={1}>
                {currentTrack.artist}
              </AppText>
            </View>
            <IconButton
              size={44}
              onPress={toggleCurrentFavorite}
              accessibilityLabel="Toggle favorite">
              <Heart
                size={24}
                color={isCurrentFavorite ? colors.accent : '#FFFFFF'}
                fill={isCurrentFavorite ? colors.accent : 'transparent'}
              />
            </IconButton>
          </View>

          {/* Seek Bar + Waveform */}
          <TrackProgressSlider
            position={position}
            duration={duration}
            seed={currentTrack.id}
            onSeek={seekTo}
          />

          {/* Primary Transport Controls */}
          <View style={styles.transportRow}>
            <IconButton
              size={44}
              onPress={toggleShuffle}
              accessibilityLabel="Toggle shuffle">
              <Shuffle
                size={21}
                color={isShuffle ? colors.accent : 'rgba(255,255,255,0.72)'}
              />
            </IconButton>

            <IconButton
              size={52}
              onPress={skipToPrevious}
              accessibilityLabel="Previous track">
              <SkipBack size={28} color="#FFFFFF" fill="#FFFFFF" />
            </IconButton>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={togglePlayPause}
              style={[
                styles.playMainBtn,
                {backgroundColor: colors.accent},
              ]}
              accessibilityLabel={isPlaying ? 'Pause' : 'Play'}>
              {isPlaying ? (
                <Pause size={30} color="#FFFFFF" fill="#FFFFFF" />
              ) : (
                <Play size={30} color="#FFFFFF" fill="#FFFFFF" />
              )}
            </TouchableOpacity>

            <IconButton
              size={52}
              onPress={skipToNext}
              accessibilityLabel="Next track">
              <SkipForward size={28} color="#FFFFFF" fill="#FFFFFF" />
            </IconButton>

            <IconButton
              size={44}
              onPress={cycleRepeatMode}
              accessibilityLabel="Cycle repeat mode">
              {repeatMode === 'track' ? (
                <Repeat1 size={21} color={colors.accent} />
              ) : (
                <Repeat
                  size={21}
                  color={
                    repeatMode === 'queue'
                      ? colors.accent
                      : 'rgba(255,255,255,0.72)'
                  }
                />
              )}
            </IconButton>
          </View>

          {/* Utility Row: Speed, Sleep Timer, Queue */}
          <View style={styles.utilityRow}>
            <TouchableOpacity
              onPress={cycleSpeed}
              style={[styles.utilityPill, {borderRadius: radius.pill}]}>
              <Gauge size={15} color="#FFFFFF" />
              <AppText variant="caption" style={styles.whiteText}>
                {playbackSpeed}x
              </AppText>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setSleepVisible(true)}
              style={[
                styles.utilityPill,
                sleepTimer.active && {backgroundColor: colors.accent},
                {borderRadius: radius.pill},
              ]}>
              <Moon size={15} color="#FFFFFF" />
              <AppText variant="caption" style={styles.whiteText}>
                {sleepTimer.active ? 'Timer On' : 'Sleep'}
              </AppText>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setQueueVisible(true)}
              style={[styles.utilityPill, {borderRadius: radius.pill}]}>
              <ListMusic size={15} color="#FFFFFF" />
              <AppText variant="caption" style={styles.whiteText}>
                Queue
              </AppText>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <QueueBottomSheet
          visible={queueVisible}
          onClose={() => setQueueVisible(false)}
        />
        <SleepTimerModal
          visible={sleepVisible}
          onClose={() => setSleepVisible(false)}
        />
      </Animated.View>
    </GestureDetector>
  );
};

const DetailLine: React.FC<{label: string; value: string}> = ({
  label,
  value,
}) => (
  <View style={styles.detailRow}>
    <AppText variant="caption" style={styles.detailLabel}>
      {label}
    </AppText>
    <AppText variant="caption" style={styles.detailValue}>
      {value}
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  emptyRoot: {
    flex: 1,
    paddingHorizontal: 20,
  },
  emptyBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  gradient: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topGlassBtn: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  topCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  nowPlayingLabel: {
    color: 'rgba(255,255,255,0.68)',
    letterSpacing: 1.4,
  },
  albumSubtitle: {
    color: '#FFFFFF',
  },
  centerStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 14,
  },
  detailsCard: {
    backgroundColor: 'rgba(15, 17, 26, 0.72)',
    borderColor: 'rgba(255,255,255,0.16)',
  },
  whiteText: {
    color: '#FFFFFF',
  },
  lyricsText: {
    color: 'rgba(255,255,255,0.88)',
    marginTop: 10,
    lineHeight: 22,
  },
  metaGrid: {
    marginTop: 12,
    gap: 10,
  },
  detailRow: {
    flexDirection: 'row',
    gap: 10,
  },
  detailLabel: {
    width: 72,
    color: 'rgba(255,255,255,0.58)',
  },
  detailValue: {
    flex: 1,
    color: '#FFFFFF',
  },
  trackMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  trackMetaText: {
    flex: 1,
    gap: 2,
  },
  artistSub: {
    color: 'rgba(255,255,255,0.75)',
  },
  transportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  playMainBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: {width: 0, height: 8},
    elevation: 10,
  },
  utilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  utilityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
});
