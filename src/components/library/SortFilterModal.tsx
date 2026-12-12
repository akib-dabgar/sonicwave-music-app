import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {ArrowDownUp, Check, X} from 'lucide-react-native';
import {useAppTheme} from '../../hooks';
import type {SortConfig, SortField} from '../../types';
import {AppText, IconButton} from '../common';

interface SortFilterModalProps {
  visible: boolean;
  sortConfig: SortConfig;
  onSelect: (next: SortConfig) => void;
  onClose: () => void;
}

const SORT_FIELDS: Array<{field: SortField; label: string}> = [
  {field: 'title', label: 'Title'},
  {field: 'artist', label: 'Artist'},
  {field: 'dateAdded', label: 'Date Added'},
  {field: 'duration', label: 'Duration'},
];

export const SortFilterModal: React.FC<SortFilterModalProps> = ({
  visible,
  sortConfig,
  onSelect,
  onClose,
}) => {
  const {colors, radius} = useAppTheme();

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
              <ArrowDownUp size={18} color={colors.accent} />
              <AppText variant="subtitle">Sort Library</AppText>
            </View>
            <IconButton onPress={onClose} size={32} variant="surface">
              <X size={16} color={colors.textPrimary} />
            </IconButton>
          </View>

          <View style={styles.list}>
            {SORT_FIELDS.map(opt => {
              const selected = sortConfig.field === opt.field;
              return (
                <TouchableOpacity
                  key={opt.field}
                  onPress={() => {
                    const nextDirection =
                      selected && sortConfig.direction === 'asc'
                        ? 'desc'
                        : 'asc';
                    onSelect({field: opt.field, direction: nextDirection});
                    onClose();
                  }}
                  style={[
                    styles.item,
                    {
                      backgroundColor: selected
                        ? colors.accentSoft
                        : colors.surfaceSecondary,
                      borderRadius: radius.md,
                    },
                  ]}>
                  <AppText
                    variant="bodyBold"
                    tone={selected ? 'accent' : 'primary'}>
                    {opt.label}
                  </AppText>
                  <View style={styles.rightRow}>
                    {selected ? (
                      <>
                        <AppText variant="caption" tone="accent">
                          {sortConfig.direction === 'asc'
                            ? 'Ascending'
                            : 'Descending'}
                        </AppText>
                        <Check size={16} color={colors.accent} />
                      </>
                    ) : null}
                  </View>
                </TouchableOpacity>
              );
            })}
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
    marginBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  list: {
    gap: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
