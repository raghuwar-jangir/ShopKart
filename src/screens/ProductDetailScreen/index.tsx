import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Platform,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { PRODUCTS } from '../../data/products';
import { COLORS, SPACING, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOW } from '../../theme';
import { HomeStackParamList } from '../../navigation/types';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCartStore } from '@store/cartStore';

// Grab params type for this screen
// Tells TS: this screen receives { productId: string }
type RouteType = RouteProp<HomeStackParamList, 'ProductDetailScreen'>;

type ProductDetailNavigationProp = NativeStackNavigationProp<
  HomeStackParamList,
  'ProductDetailScreen'
>;

const renderStars = (rating: number): string => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? '½' : '';
  const empty = 5 - Math.ceil(rating);
  return '★'.repeat(full) + half + '☆'.repeat(empty);
};

const getDiscount = (price: number, original: number) =>
  Math.round(((original - price) / original) * 100);

export const ProductDetailScreen = ({
  navigation,
  route,
}: {
  navigation: ProductDetailNavigationProp;
  route: RouteType;
}) => {
  // const navigation = useNavigation();
  // const route = useRoute<RouteType>();

  // Get productId passed from HomeScreen
  const { productId } = route.params;

  // Find product in mock data by ID
  const product = PRODUCTS.find((p) => p.id === productId);

  // Local state: which color/variant selected
  const [selectedVariant, setSelectedVariant] = useState(0);
  // const [addedToCart, setAddedToCart] = useState(false);

  // If somehow product not found — safety fallback
  if (!product) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.safe}>
          <View style={styles.notFound}>
            <Text style={styles.notFoundText}>Product not found 😕</Text>
            <Pressable onPress={() => navigation.goBack()}>
              <Text style={styles.goBack}>← Go back</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  const { items, addItem } = useCartStore();
  const addedToCart = items.some((i) => i.product.id == productId);

  const discount = getDiscount(product.price, product.originalPrice);

  // Dummy variants — in real app comes from API
  const VARIANTS = ['Black', 'White', 'Blue'];

  const handleAddToCart = useCallback(() => {
    if (!product.inStock) return;
    addItem(product);
    Alert.alert('Added to Cart! 🛒', `${product.name} added successfully.`, [{ text: 'OK' }]);
  }, [product]);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />

        {/* ── Header: back button + share ── */}
        <View style={styles.header}>
          <Pressable
            style={({ pressed }) => [styles.iconBtn, pressed && styles.iconBtnPressed]}
            onPress={() => navigation.goBack()}
            accessible={true}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <Text style={styles.iconBtnText}>←</Text>
          </Pressable>

          <Text style={styles.headerTitle}>Product Detail</Text>

          <Pressable
            style={({ pressed }) => [styles.iconBtn, pressed && styles.iconBtnPressed]}
            accessible={true}
            accessibilityLabel="Share product"
            accessibilityRole="button"
          >
            <Text style={styles.iconBtnText}>⬆</Text>
          </Pressable>
        </View>

        {/* ── Scrollable body ── */}
        {/* ScrollView here (not FlatList) because content is NOT a list */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Product image area */}
          <View style={styles.imageArea}>
            <Text style={styles.productEmoji}>{product.image}</Text>

            {/* Discount badge */}
            {discount > 0 && (
              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>{discount}% off</Text>
              </View>
            )}

            {/* Out of stock overlay */}
            {!product.inStock && (
              <View style={styles.outOfStockOverlay}>
                <Text style={styles.outOfStockText}>Out of Stock</Text>
              </View>
            )}
          </View>

          {/* Product info card */}
          <View style={styles.infoCard}>
            {/* Brand + name */}
            <Text style={styles.brand}>{product.brand}</Text>
            <Text style={styles.name}>{product.name}</Text>

            {/* Rating row */}
            <View style={styles.ratingRow}>
              <Text style={styles.stars}>{renderStars(product.rating)}</Text>
              <Text style={styles.ratingNum}>{product.rating}</Text>
              <Text style={styles.reviewCount}>
                ({product.reviewCount.toLocaleString()} reviews)
              </Text>
            </View>

            {/* Price row */}
            <View style={styles.priceRow}>
              <Text style={styles.price}>₹{product.price.toLocaleString()}</Text>
              <Text style={styles.originalPrice}>₹{product.originalPrice.toLocaleString()}</Text>
              {discount > 0 && (
                <View style={styles.savingsBadge}>
                  <Text style={styles.savingsText}>
                    Save ₹{(product.originalPrice - product.price).toLocaleString()}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.divider} />

            {/* Variant selector */}
            <Text style={styles.sectionLabel}>Color</Text>
            <View style={styles.variantsRow}>
              {VARIANTS.map((v, i) => (
                <Pressable
                  key={v}
                  style={[styles.variantChip, selectedVariant === i && styles.variantChipSelected]}
                  onPress={() => setSelectedVariant(i)}
                  accessible={true}
                  accessibilityLabel={`Color: ${v}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: selectedVariant === i }}
                >
                  <Text
                    style={[
                      styles.variantText,
                      selectedVariant === i && styles.variantTextSelected,
                    ]}
                  >
                    {v}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.divider} />

            {/* Description */}
            <Text style={styles.sectionLabel}>Description</Text>
            <Text style={styles.description}>
              Experience premium quality with the {product.name}. Crafted by {product.brand} with
              industry-leading technology, this product delivers exceptional performance and
              comfort. Perfect for everyday use with a sleek, modern design that stands out from the
              crowd.
            </Text>

            {/* Delivery info */}
            <View style={styles.deliveryRow}>
              <Text style={styles.deliveryIcon}>🚚</Text>
              <Text style={styles.deliveryText}>Free delivery on orders above ₹999</Text>
            </View>

            <View style={styles.deliveryRow}>
              <Text style={styles.deliveryIcon}>↩️</Text>
              <Text style={styles.deliveryText}>7-day easy return policy</Text>
            </View>
          </View>
        </ScrollView>

        {/* ── Sticky bottom bar ── */}
        {/* This stays fixed at bottom while ScrollView scrolls above it */}
        <View style={styles.bottomBar}>
          <Pressable
            style={({ pressed }) => [styles.wishlistBtn, pressed && styles.wishlistBtnPressed]}
            accessible={true}
            accessibilityLabel="Add to wishlist"
            accessibilityRole="button"
          >
            <Text style={styles.wishlistIcon}>♡</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.addCartBtn,
              !product.inStock && styles.addCartBtnDisabled,
              addedToCart && styles.addCartBtnAdded,
              pressed && product.inStock && styles.addCartBtnPressed,
            ]}
            onPress={handleAddToCart}
            disabled={!product.inStock}
            accessible={true}
            accessibilityLabel={
              !product.inStock ? 'Out of stock' : addedToCart ? 'Added to cart' : 'Add to cart'
            }
            accessibilityRole="button"
          >
            <Text style={styles.addCartText}>
              {!product.inStock
                ? 'Out of Stock'
                : addedToCart
                  ? '✓ Added to Cart'
                  : '🛒 Add to Cart'}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // ── Header ──
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.background,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnPressed: {
    backgroundColor: COLORS.border,
  },
  iconBtnText: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.text,
  },

  // ── Scroll ──
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xl,
  },

  // ── Image area ──
  imageArea: {
    height: 240,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  productEmoji: {
    fontSize: 96,
  },
  discountBadge: {
    position: 'absolute',
    top: SPACING.md,
    left: SPACING.md,
    backgroundColor: COLORS.success,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  discountText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.white,
  },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockText: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textMuted,
  },

  // ── Info card ──
  infoCard: {
    backgroundColor: COLORS.surface,
    marginTop: SPACING.sm,
    padding: SPACING.md,
    ...SHADOW.card,
  },
  brand: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  name: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginTop: SPACING.xs,
    lineHeight: 24,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  stars: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.ratingYellow,
  },
  ratingNum: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },
  reviewCount: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textHint,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  price: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },
  originalPrice: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textHint,
    textDecorationLine: 'line-through',
  },
  savingsBadge: {
    backgroundColor: COLORS.successLight,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  savingsText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.success,
  },

  divider: {
    height: 0.5,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },

  // ── Variants ──
  sectionLabel: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  variantsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  variantChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  variantChipSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  variantText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textMuted,
  },
  variantTextSelected: {
    color: COLORS.primaryDark,
    fontWeight: FONT_WEIGHT.semibold,
  },

  // ── Description ──
  description: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    lineHeight: 22,
  },

  // ── Delivery ──
  deliveryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  deliveryIcon: {
    fontSize: FONT_SIZE.md,
  },
  deliveryText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },

  // ── Bottom bar ──
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    paddingBottom: Platform.OS === 'ios' ? SPACING.lg : SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 0.5,
    borderTopColor: COLORS.border,
    ...SHADOW.card,
  },
  wishlistBtn: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
  },
  wishlistBtnPressed: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.danger,
  },
  wishlistIcon: {
    fontSize: 22,
    color: COLORS.textMuted,
  },
  addCartBtn: {
    flex: 1,
    height: 48,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addCartBtnPressed: {
    backgroundColor: COLORS.primaryDark,
  },
  addCartBtnDisabled: {
    backgroundColor: COLORS.border,
  },
  addCartBtnAdded: {
    backgroundColor: COLORS.success,
  },
  addCartText: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.white,
  },

  // ── Not found ──
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  notFoundText: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.textMuted,
  },
  goBack: {
    fontSize: FONT_SIZE.md,
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.medium,
  },
});
