import { Product } from '@app-types/index';
import { PRODUCTS } from '@data/products';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '@theme/index';
import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, StatusBar, FlatList } from 'react-native';
import { HomeHeader } from './HomeHeader';
import { BannerCarousel } from './BannerCarousel';
import { CategoryList } from './CategoryList';
import { CATEGORIES } from '@data/categories';
import { BANNERS } from '@data/banners';
import { ProductCard } from '@components/ProductCard';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HomeStackParamList } from '@navigation/types';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

type HomeScreenNavigationProps = CompositeNavigationProp<
  NativeStackNavigationProp<HomeStackParamList>,
  BottomTabNavigationProp<HomeStackParamList>
>;

export const HomeScreen = ({ navigation }: { navigation: HomeScreenNavigationProps }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const filteredProducts: Product[] =
    selectedCategory === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === selectedCategory);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  }, []);

  const handleAddToCart = useCallback(() => {
    setCartCount((prev) => prev + 1);
  }, []);

  // WHY FlatList for the whole screen?
  // We can't put everything in a ScrollView + FlatList — nested scroll = bad
  // Instead: FlatList with ListHeaderComponent renders the top parts
  // The PRODUCT GRID is the scroll — header rides along with it
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />

        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => item.id}
          numColumns={2} // 2-column grid
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          // Everything above the product grid lives here
          ListHeaderComponent={
            <View>
              <HomeHeader
                cartCount={cartCount}
                onCartPress={() => {}} // navigation will connect this in Sprint 2
              />
              <BannerCarousel banners={BANNERS} />
              <CategoryList
                categories={CATEGORIES}
                selected={selectedCategory}
                onSelect={setSelectedCategory}
              />
              <Text style={styles.sectionTitle}>Featured Products</Text>
            </View>
          }
          // Empty state — when a category has no products
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🔍</Text>
              <Text style={styles.emptyTitle}>No products found</Text>
              <Text style={styles.emptySubtitle}>Try selecting a different category</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <ProductCard
                product={item}
                onPress={() =>
                  navigation.navigate('ProductDetailScreen', {
                    productId: item.id,
                  })
                }
                handleAddToCart={handleAddToCart}
              />
            </View>
          )}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  listContent: {
    backgroundColor: COLORS.background,
    paddingBottom: SPACING.xl,
  },
  row: {
    paddingHorizontal: SPACING.md,
    marginVertical: SPACING.xs,
    gap: SPACING.sm,
  },
  cardWrapper: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: SPACING.xl * 2,
    gap: SPACING.sm,
  },
  emptyEmoji: {
    fontSize: 48,
  },
  emptyTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },
  emptySubtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },
});
