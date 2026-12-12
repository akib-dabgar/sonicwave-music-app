import React, {useState} from 'react';
import {Platform, StyleSheet, TouchableOpacity, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {
  AudioWaveform,
  FolderOpen,
  Headphones,
  ShieldCheck,
} from 'lucide-react-native';
import {AppText, GlassCard} from '../components';
import {useAppTheme, useLibraryScanner} from '../hooks';
import {PermissionService} from '../services';
import {useSettingsStore} from '../store';

export const PermissionOnboardingScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {colors, radius} = useAppTheme();
  const {scanLibrary, importFilesFromPicker} = useLibraryScanner();
  const setHasCompletedOnboarding = useSettingsStore(
    state => state.setHasCompletedOnboarding,
  );
  const [isBlocked, setIsBlocked] = useState(false);

  const handleGrantAndContinue = async () => {
    const status = await PermissionService.requestMediaPermission();
    await PermissionService.ensureNotificationPermission();

    if (status === 'granted') {
      await scanLibrary();
      setHasCompletedOnboarding(true);
      return;
    }

    if (status === 'blocked') {
      setIsBlocked(true);
    }

    if (Platform.OS === 'ios') {
      // iOS users can still import audio from Apple Files without Media Library permission
      setHasCompletedOnboarding(true);
    }
  };

  const handleImportOnIos = async () => {
    await importFilesFromPicker();
    setHasCompletedOnboarding(true);
  };

  return (
    <LinearGradient
      colors={['#190E24', colors.background, colors.background]}
      style={[
        styles.root,
        {
          paddingTop: insets.top + 32,
          paddingBottom: Math.max(insets.bottom + 24, 32),
        },
      ]}>
      <View style={styles.hero}>
        <LinearGradient
          colors={[colors.accent, colors.accentSecondary]}
          style={styles.emblem}>
          <AudioWaveform size={42} color="#FFFFFF" />
        </LinearGradient>
        <AppText variant="hero" style={styles.title}>
          Welcome to SonicWave
        </AppText>
        <AppText variant="body" tone="secondary" style={styles.subtitle}>
          High-fidelity offline music playback, crisp gestures, and zero
          cloud dependency.
        </AppText>
      </View>

      <View style={styles.features}>
        <FeatureCard
          icon={<Headphones size={20} color={colors.accent} />}
          title="Background & Lock Screen Audio"
          description="Control playback from notifications, Bluetooth headsets, and Control Center."
        />
        <FeatureCard
          icon={<ShieldCheck size={20} color={colors.accent} />}
          title="Private Local Access"
          description={
            Platform.OS === 'android'
              ? 'Uses Android READ_MEDIA_AUDIO permission solely to scan your music files.'
              : 'Import audio directly from Apple Files / iCloud Drive or your Media Library.'
          }
        />
      </View>

      <View style={styles.actions}>
        {isBlocked ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => PermissionService.openAppSettings()}
            style={[
              styles.primaryBtn,
              {backgroundColor: colors.accent, borderRadius: radius.pill},
            ]}>
            <AppText variant="bodyBold" tone="onAccent">
              Open App Settings
            </AppText>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleGrantAndContinue}
            style={[
              styles.primaryBtn,
              {backgroundColor: colors.accent, borderRadius: radius.pill},
            ]}>
            <AppText variant="bodyBold" tone="onAccent">
              {Platform.OS === 'ios'
                ? 'Continue to SonicWave'
                : 'Allow Audio Access'}
            </AppText>
          </TouchableOpacity>
        )}

        {Platform.OS === 'ios' ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleImportOnIos}
            style={[
              styles.secondaryBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.pill,
              },
            ]}>
            <FolderOpen size={18} color={colors.accent} />
            <AppText variant="bodyBold">Import Songs from Files</AppText>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => setHasCompletedOnboarding(true)}
            style={styles.skipBtn}>
            <AppText variant="caption" tone="muted">
              Skip for now
            </AppText>
          </TouchableOpacity>
        )}
      </View>
    </LinearGradient>
  );
};

const FeatureCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
}> = ({icon, title, description}) => (
  <GlassCard style={styles.featureCard}>
    <View style={styles.featureRow}>
      {icon}
      <View style={styles.featureText}>
        <AppText variant="bodyBold">{title}</AppText>
        <AppText variant="caption" tone="secondary">
          {description}
        </AppText>
      </View>
    </View>
  </GlassCard>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  hero: {
    alignItems: 'center',
    gap: 12,
  },
  emblem: {
    width: 84,
    height: 84,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 300,
  },
  features: {
    gap: 12,
  },
  featureCard: {
    padding: 16,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  featureText: {
    flex: 1,
    gap: 4,
  },
  actions: {
    gap: 12,
  },
  primaryBtn: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtn: {
    height: 50,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  skipBtn: {
    alignItems: 'center',
    paddingVertical: 10,
  },
});
