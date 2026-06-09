import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { PRODUCTS } from '../../data/products';
import { CATEGORIES } from '../../data/categories';
import { Product } from '../../types';
import { ProductCard } from '../../components/ProductCard';
import { COLORS, SPACING, FONT_SIZE, FONT_WEIGHT, RADIUS } from '../../theme';
import { SearchStackParamList } from '../../navigation/types';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

type NavProp = NativeStackNavigationProp<SearchStackParamList, 'SearchScreen'>;

// Sort options
type SortOption = 'relevance' | 'price_low' | 'price_high' | 'rating';
const SORT_OPTIONS: { key: SortOption; label: string }[] = [
  { key: 'relevance', label: 'Relevance' },
  { key: 'price_low', label: 'Price: Low' },
  { key: 'price_high', label: 'Price: High' },
  { key: 'rating', label: 'Top Rated' },
];

export const SearchScreen = () => {
  const navigation = useNavigation<NavProp>();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [filterVisible, setFilterVisible] = useState(false);

  // Filter + sort products — recompute only when deps change
  // useMemo here = expensive filter/sort not re-run on every keystroke re-render
  const results = useMemo(() => {
    let list: Product[] = [...PRODUCTS];

    // Filter by search query
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    // Sort
    switch (sortBy) {
      case 'price_low':
        return list.sort((a, b) => a.price - b.price);
      case 'price_high':
        return list.sort((a, b) => b.price - a.price);
      case 'rating':
        return list.sort((a, b) => b.rating - a.rating);
      default:
        return list;
    }
  }, [query, selectedCategory, sortBy]);

  const handleProductPress = useCallback(
    (productId: string) => {
      navigation.navigate('ProductDetailScreen', { productId });
    },
    [navigation]
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />

        {/* KeyboardAvoidingView — content shifts up when keyboard opens */}
        {/* WHY: without this, keyboard covers the search input on Android */}
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          {/* ── Header ── */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Search</Text>
          </View>

          {/* ── Search input + filter button ── */}
          <View style={styles.searchRow}>
            <View style={styles.inputBox}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.input}
                placeholder="Search products, brands..."
                placeholderTextColor={COLORS.textHint}
                value={query}
                onChangeText={setQuery}
                autoCorrect={false}
                autoCapitalize="none"
                returnKeyType="search"
                accessibilityLabel="Search products"
              />
              {/* Clear button — only show when query exists */}
              {query.length > 0 && (
                <Pressable
                  onPress={() => setQuery('')}
                  accessibilityLabel="Clear search"
                  accessibilityRole="button"
                >
                  <Text style={styles.clearBtn}>✕</Text>
                </Pressable>
              )}
            </View>

            {/* Filter button */}
            <Pressable
              style={({ pressed }) => [styles.filterBtn, pressed && styles.filterBtnPressed]}
              onPress={() => setFilterVisible(true)}
              accessibilityLabel="Open filters"
              accessibilityRole="button"
            >
              <Text style={styles.filterIcon}>⚙</Text>
            </Pressable>
          </View>

          {/* ── Sort chips (horizontal scroll) ── */}
          <View style={styles.sortRow}>
            {SORT_OPTIONS.map((opt) => (
              <Pressable
                key={opt.key}
                style={[styles.sortChip, sortBy === opt.key && styles.sortChipActive]}
                onPress={() => setSortBy(opt.key)}
                accessibilityLabel={`Sort by ${opt.label}`}
                accessibilityRole="button"
                accessibilityState={{ selected: sortBy === opt.key }}
              >
                <Text
                  style={[styles.sortChipText, sortBy === opt.key && styles.sortChipTextActive]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* ── Result count ── */}
          <View style={styles.resultRow}>
            <Text style={styles.resultCount}>
              {results.length} result{results.length !== 1 ? 's' : ''}
              {query ? ` for "${query}"` : ''}
            </Text>
          </View>

          {/* ── Product grid ── */}
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled" // tap product while keyboard open works
            renderItem={({ item }) => (
              <View style={styles.cardWrapper}>
                <ProductCard
                  product={item}
                  onPress={() => handleProductPress(item.id)}
                  handleAddToCart={() => {}}
                />
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🔍</Text>
                <Text style={styles.emptyTitle}>No results found</Text>
                <Text style={styles.emptySubtitle}>Try different keywords or category</Text>
              </View>
            }
          />
        </KeyboardAvoidingView>

        {/* ── Filter Modal ── */}
        <Modal
          visible={filterVisible}
          animationType="slide" // slides up from bottom
          transparent={true} // background stays visible behind overlay
          onRequestClose={() => setFilterVisible(false)}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setFilterVisible(false)} // tap outside = close
          >
            {/* stopPropagation — tap inside modal doesn't close it */}
            <Pressable style={styles.modalCard} onPress={() => {}}>
              <View style={styles.modalHandle} />
              <Text style={styles.modalTitle}>Filter by Category</Text>

              {CATEGORIES.map((cat) => (
                <Pressable
                  key={cat.id}
                  style={[
                    styles.modalOption,
                    selectedCategory === cat.id && styles.modalOptionActive,
                  ]}
                  onPress={() => {
                    setSelectedCategory(cat.id);
                    setFilterVisible(false);
                  }}
                  accessibilityLabel={`Filter by ${cat.name}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: selectedCategory === cat.id }}
                >
                  <Text style={styles.modalOptionIcon}>{cat.icon}</Text>
                  <Text
                    style={[
                      styles.modalOptionText,
                      selectedCategory === cat.id && styles.modalOptionTextActive,
                    ]}
                  >
                    {cat.name}
                  </Text>
                  {selectedCategory === cat.id && <Text style={styles.checkmark}>✓</Text>}
                </Pressable>
              ))}
            </Pressable>
          </Pressable>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },

  // ── Header ──
  header: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  headerTitle: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  // ── Search row ──
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  inputBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.sm,
    height: 44,
    gap: SPACING.xs,
  },
  searchIcon: {
    fontSize: 16,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
    height: 44,
  },
  clearBtn: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textHint,
    padding: SPACING.xs,
  },
  filterBtn: {
    width: 44,
    height: 44,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBtnPressed: {
    backgroundColor: COLORS.primaryDark,
  },
  filterIcon: {
    fontSize: 20,
    color: COLORS.white,
  },

  // ── Sort chips ──
  sortRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  sortChip: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  sortChipActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  sortChipText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textMuted,
  },
  sortChipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: FONT_WEIGHT.semibold,
  },

  // ── Result count ──
  resultRow: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  resultCount: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },

  // ── List ──
  listContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  row: {
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  cardWrapper: {
    flex: 1,
  },

  // ── Empty state ──
  emptyState: {
    alignItems: 'center',
    paddingTop: SPACING.xl * 2,
    gap: SPACING.sm,
  },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },
  emptySubtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },

  // ── Modal ──
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: RADIUS.full,
    alignSelf: 'center',
    marginBottom: SPACING.md,
  },
  modalTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.xs,
  },
  modalOptionActive: {
    backgroundColor: COLORS.primaryLight,
  },
  modalOptionIcon: {
    fontSize: 20,
  },
  modalOptionText: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
    fontWeight: FONT_WEIGHT.medium,
  },
  modalOptionTextActive: {
    color: COLORS.primaryDark,
    fontWeight: FONT_WEIGHT.semibold,
  },
  checkmark: {
    fontSize: FONT_SIZE.md,
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.bold,
  },
});
