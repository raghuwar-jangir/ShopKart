import React from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { Category } from '../../types';
import { COLORS, SPACING, FONT_SIZE, FONT_WEIGHT, RADIUS } from '../../theme';

type Props = {
  categories: Category[];
  selected: string;
  onSelect: (id: string) => void;
};

export const CategoryList = ({ categories, selected, onSelect }: Props) => {
  return (
    <View style={styles.container}>
      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isSelected = item.id === selected;
          return (
            <Pressable
              style={[styles.chip, isSelected && styles.chipSelected]}
              onPress={() => onSelect(item.id)}
              accessible={true}
              accessibilityLabel={`${item.name} category`}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
            >
              <Text style={styles.chipIcon}>{item.icon}</Text>
              <Text style={[styles.chipLabel, isSelected && styles.chipLabelSelected]}>
                {item.name}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: SPACING.md,
  },
  listContent: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  chipIcon: {
    fontSize: 14,
  },
  chipLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textMuted,
  },
  chipLabelSelected: {
    color: COLORS.primaryDark,
    fontWeight: FONT_WEIGHT.semibold,
  },
});
