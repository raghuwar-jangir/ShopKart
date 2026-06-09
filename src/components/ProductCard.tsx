import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Product } from '../types';
import { COLORS, SPACING, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOW } from '../theme';
import { useCartStore } from '@store/cartStore';

type Props = {
  product: Product;
  onPress: () => void;
};

// Render star rating as emoji string
// e.g. 4.2 → "★★★★☆"
const renderStars = (rating: number): string => {
  const full = Math.floor(rating);
  const empty = 5 - Math.ceil(rating);
  return '★'.repeat(full) + (rating % 1 >= 0.5 ? '½' : '') + '☆'.repeat(empty);
};

// Format discount percentage
const getDiscount = (price: number, originalPrice: number): number =>
  Math.round(((originalPrice - price) / originalPrice) * 100);

export const ProductCard = ({ product, onPress }: Props) => {
  const discount = getDiscount(product.price, product.originalPrice);
  const { addItem } = useCartStore();

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
      accessible={true}
      accessibilityLabel={`${product.name} by ${product.brand}, ₹${product.price}, rated ${product.rating} stars`}
      accessibilityRole="button"
    >
      {/* Product image area */}
      <View style={styles.imageArea}>
        <Text style={styles.productEmoji}>{product.image}</Text>

        {/* Discount badge — top left */}
        {discount > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{discount}% off</Text>
          </View>
        )}

        {/* Out of stock overlay */}
        {!product.inStock && (
          <View style={styles.outOfStockOverlay}>
            <Text style={styles.outOfStockText}>Out of stock</Text>
          </View>
        )}
      </View>

      {/* Product info */}
      <View style={styles.info}>
        <Text style={styles.brand}>{product.brand}</Text>

        {/* numberOfLines={2} → max 2 lines, then "..." */}
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>

        {/* Stars + review count */}
        <View style={styles.ratingRow}>
          <Text style={styles.stars}>{renderStars(product.rating)}</Text>
          <Text style={styles.reviewCount}>({product.reviewCount.toLocaleString()})</Text>
        </View>

        {/* Price row */}
        <View style={styles.priceRow}>
          <View>
            <Text style={styles.price}>₹{product.price.toLocaleString()}</Text>
            <Text style={styles.originalPrice}>₹{product.originalPrice.toLocaleString()}</Text>
          </View>

          {/* Add to cart button — only if in stock */}
          {product.inStock && (
            <Pressable
              style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
              onPress={() => addItem(product)}
              accessible={true}
              accessibilityLabel={`Add ${product.name} to cart`}
              accessibilityRole="button"
            >
              <Text style={styles.addButtonText}>+</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.card,
  },
  cardPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.97 }],
  },
  imageArea: {
    height: 110,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  productEmoji: {
    fontSize: 48,
  },
  discountBadge: {
    position: 'absolute',
    top: SPACING.xs,
    left: SPACING.xs,
    backgroundColor: COLORS.success,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  discountText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.white,
  },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFill, // covers entire imageArea
    backgroundColor: 'rgba(255,255,255,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textMuted,
  },
  info: {
    padding: SPACING.sm,
    gap: 3,
  },
  brand: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  name: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.text,
    lineHeight: 18,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  stars: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.ratingYellow,
  },
  reviewCount: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textHint,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  price: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },
  originalPrice: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textHint,
    textDecorationLine: 'line-through',
  },
  addButton: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonPressed: {
    backgroundColor: COLORS.primaryDark,
  },
  addButtonText: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.white,
    lineHeight: 22,
  },
});
