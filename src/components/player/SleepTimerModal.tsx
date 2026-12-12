import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {Moon, X} from 'lucide-react-native';
import {useAppTheme, usePlayerControls} from '../../hooks';
import {AppText, IconButton} from '../common';

interface SleepTimerModalProps {
  visible: boolean;
  onClose: () => void;
}

const TIMER_PRESETS = [10, 15, 30, 45, 60, 90];

export const SleepTimerModal: React.FC<SleepTimerModalProps> = ({
  visible,
  onClose,
}) => {
  const {colors, radius} = useAppTheme();
  const {sleepTimer, startSleepTimer, cancelSleepTimer} = usePlayerControls();

  const remainingMinutes =
    sleepTimer.active && sleepTimer.endsAt
      ? Math.max(1, Math.ceil((sleepTimer.endsAt - Date.now()) / 60_000))
      : null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <Pressable
        style={[styles.backdrop, {backgroundColor: colors.overlay}]}
        onPress={onClose}>
        <Pressable
          style={[
            styles.card,
            {
              backgroundColor: colors.backgroundElevated,
              borderColor: colors.glassBorder,
              borderRadius: radius.xl,
            },
          ]}
          onPress={() => {}}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Moon size={20} color={colors.accent} />
              <AppText variant="subtitle">Sleep Timer</AppText>
            </View>
            <IconButton onPress={onClose} size={32} variant="surface">
              <X size={16} color={colors.textPrimary} />
            </IconButton>
          </View>

          {sleepTimer.active && remainingMinutes ? (
            <View
              style={[
                styles.activeBanner,
                {backgroundColor: colors.accentSoft, borderRadius: radius.md},
              ]}>
              <AppText variant="bodyBold" tone="accent">
                Active: pausing in ~{remainingMinutes} min
              </AppText>
              <TouchableOpacity
                onPress={() => {
                  cancelSleepTimer();
                  onClose();
                }}>
                <AppText variant="caption" tone="danger">
                  Turn Off
                </AppText>
              </TouchableOpacity>
            </View>
          ) : null}

          <View style={styles.grid}>
            {TIMER_PRESETS.map(mins => (
              <TouchableOpacity
                key={mins}
                activeOpacity={0.8}
                onPress={() => {
                  startSleepTimer(mins);
                  onClose();
                }}
                style={[
                  styles.presetBtn,
                  {
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                    borderRadius: radius.md,
                  },
                ]}>
                <AppText variant="subtitle">{mins}</AppText>
                <AppText variant="micro" tone="secondary">
                  min
                </AppText>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    borderWidth: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  presetBtn: {
    width: '30.5%',
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
  },
});
