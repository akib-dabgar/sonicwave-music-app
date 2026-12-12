import React from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {ListMusic, X} from 'lucide-react-native';
import {useAppTheme, usePlayerControls} from '../../hooks';
import {AppText, IconButton} from '../common';
import {ArtworkViewer} from './ArtworkViewer';

interface QueueBottomSheetProps {
  visible: boolean;
  onClose: () => void;
}

export const QueueBottomSheet: React.FC<QueueBottomSheetProps> = ({
  visible,
  onClose,
}) => {
  const {colors, radius} = useAppTheme();
  const {queue, currentTrack, playTrackFromList} = usePlayerControls();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <Pressable
        style={[styles.backdrop, {backgroundColor: colors.overlay}]}
        onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            {
              backgroundColor: colors.backgroundElevated,
              borderColor: colors.glassBorder,
              borderTopLeftRadius: radius.xl,
              borderTopRightRadius: radius.xl,
            },
          ]}
          onPress={() => {}}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <ListMusic size={20} color={colors.accent} />
              <AppText variant="subtitle">Up Next ({queue.length})</AppText>
            </View>
            <IconButton onPress={onClose} size={34} variant="surface">
              <X size={18} color={colors.textPrimary} />
            </IconButton>
          </View>

          <FlatList
            data={queue}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            renderItem={({item, index}) => {
              const isActive = currentTrack?.id === item.id;
              return (
                <TouchableOpacity
                  onPress={() => playTrackFromList(item, queue)}
                  style={[
                    styles.row,
                    isActive && {
                      backgroundColor: colors.accentSoft,
                      borderRadius: radius.md,
                    },
                  ]}>
                  <AppText
                    variant="caption"
                    tone={isActive ? 'accent' : 'muted'}
                    style={styles.indexText}>
                    {index + 1}
                  </AppText>
                  <ArtworkViewer
                    artwork={item.artwork}
                    seed={item.id}
                    size={40}
                    borderRadius={10}
                    iconSize={18}
                  />
                  <View style={styles.meta}>
                    <AppText
                      variant="bodyBold"
                      tone={isActive ? 'accent' : 'primary'}
                      numberOfLines={1}>
                      {item.title}
                    </AppText>
                    <AppText
                      variant="caption"
                      tone="secondary"
                      numberOfLines={1}>
                      {item.artist}
                    </AppText>
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '66%',
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingBottom: 24,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(148,163,184,0.45)',
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  indexText: {
    width: 24,
    textAlign: 'center',
  },
  meta: {
    flex: 1,
  },
});
