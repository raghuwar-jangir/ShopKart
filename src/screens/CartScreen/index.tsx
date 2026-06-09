import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  StatusBar,
  Alert,
  Platform,
} from 'react-native';
import { COLORS, SPACING, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOW } from '@theme/index';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useCartStore } from '@store/cartStore';
import { CartItem } from '@app-types/index';

// ── Helpers ──────────────────────────────────────────────────

const getSubtotal = (items: CartItem[]) =>
  items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

const DELIVERY_THRESHOLD = 999;
const DELIVERY_FEE = 49;

// Component code here
export const CartScreen = () => {
  const { items, removeItem, clearCart, increment, decrement } = useCartStore();

  // Remove with confirmation alert
  const removeFromCart = (id: string, name: string) => {
    Alert.alert('Remove item?', `Remove "${name}" from cart?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => removeItem(id),
      },
    ]);
  };

  const clearAll = () => {
    Alert.alert('Clear cart?', 'Remove all items from your cart?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear all',
        style: 'destructive',
        onPress: clearCart,
      },
    ]);
  };

  const subtotal = getSubtotal(items);
  const deliveryFee = subtotal >= DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const discount = items.length > 0 ? 500 : 0; // dummy discount
  const total = subtotal + deliveryFee - discount;

  // ── Cart item row ─────────────────────────────────────────
  const renderItem = ({ item }: { item: CartItem }) => (
    <View style={styles.cartItem}>
      {/* Product image */}
      <View style={styles.itemImage}>
        <Text style={styles.itemEmoji}>{item.product.image}</Text>
      </View>

      {/* Product info */}
      <View style={styles.itemInfo}>
        <Text style={styles.itemBrand}>{item.product.brand}</Text>
        <Text style={styles.itemName} numberOfLines={2}>
          {item.product.name}
        </Text>
        <Text style={styles.itemVariant}>Black</Text>
        <Text style={styles.itemPrice}>
          ₹{(item.product.price * item.quantity).toLocaleString()}
        </Text>
      </View>

      {/* Right side: delete + qty controls */}
      <View style={styles.itemActions}>
        {/* Delete button */}
        <Pressable
          style={({ pressed }) => [styles.deleteBtn, pressed && styles.deleteBtnPressed]}
          onPress={() => removeFromCart(item.product.id, item.product.name)}
          accessibilityLabel={`Remove ${item.product.name} from cart`}
          accessibilityRole="button"
        >
          <Text style={styles.deleteIcon}>🗑</Text>
        </Pressable>

        {/* Qty controls */}
        <View style={styles.qtyRow}>
          <Pressable
            style={({ pressed }) => [styles.qtyBtn, pressed && styles.qtyBtnPressed]}
            onPress={() => decrement(item.product.id)}
            accessibilityLabel="Decrease quantity"
            accessibilityRole="button"
          >
            <Text style={styles.qtyBtnText}>−</Text>
          </Pressable>

          <Text style={styles.qtyNum}>{item.quantity}</Text>

          <Pressable
            style={({ pressed }) => [styles.qtyBtn, pressed && styles.qtyBtnPressed]}
            onPress={() => increment(item.product.id)}
            accessibilityLabel="Increase quantity"
            accessibilityRole="button"
          >
            <Text style={styles.qtyBtnText}>+</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );

  // ── Order summary ─────────────────────────────────────────
  const OrderSummary = () => (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryTitle}>Order Summary</Text>

      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>
          Subtotal ({items.length} item{items.length !== 1 ? 's' : ''})
        </Text>
        <Text style={styles.summaryValue}>₹{subtotal.toLocaleString()}</Text>
      </View>

      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Delivery</Text>
        <Text style={[styles.summaryValue, deliveryFee === 0 && styles.freeText]}>
          {deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}
        </Text>
      </View>

      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Discount</Text>
        <Text style={[styles.summaryValue, styles.discountText]}>
          −₹{discount.toLocaleString()}
        </Text>
      </View>

      <View style={styles.summaryDivider} />

      <View style={styles.summaryRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>₹{total.toLocaleString()}</Text>
      </View>

      {/* Free delivery nudge */}
      {subtotal < DELIVERY_THRESHOLD && (
        <View style={styles.nudge}>
          <Text style={styles.nudgeText}>
            🚚 Add ₹{(DELIVERY_THRESHOLD - subtotal).toLocaleString()} more for free delivery
          </Text>
        </View>
      )}
    </View>
  );

  // ── Empty cart ────────────────────────────────────────────
  const EmptyCart = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyEmoji}>🛒</Text>
      <Text style={styles.emptyTitle}>Your cart is empty</Text>
      <Text style={styles.emptySubtitle}>Add items from Home or Search</Text>
    </View>
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />

        {/* ── Header ── */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            My Cart {items.length > 0 ? `(${items.length})` : ''}
          </Text>
          {items.length > 0 && (
            <Pressable
              onPress={clearAll}
              accessibilityLabel="Clear all cart items"
              accessibilityRole="button"
            >
              <Text style={styles.clearAll}>Clear all</Text>
            </Pressable>
          )}
        </View>

        {/* ── List ── */}
        <FlatList
          data={items}
          keyExtractor={(item) => item.product.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<EmptyCart />}
          ListFooterComponent={items.length > 0 ? <OrderSummary /> : null}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />

        {/* ── Checkout button — only when cart has items ── */}
        {items.length > 0 && (
          <View style={styles.bottomBar}>
            <View style={styles.totalPreview}>
              <Text style={styles.totalPreviewLabel}>Total</Text>
              <Text style={styles.totalPreviewValue}>₹{total.toLocaleString()}</Text>
            </View>
            <Pressable
              style={({ pressed }) => [styles.checkoutBtn, pressed && styles.checkoutBtnPressed]}
              onPress={() =>
                Alert.alert('Order Placed! 🎉', 'Your order has been placed successfully.')
              }
              accessibilityLabel="Proceed to checkout"
              accessibilityRole="button"
            >
              <Text style={styles.checkoutText}>Checkout →</Text>
            </Pressable>
          </View>
        )}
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
    backgroundColor: COLORS.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },
  clearAll: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.danger,
  },

  // ── List ──
  listContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
    flexGrow: 1,
  },
  separator: {
    height: SPACING.sm,
  },

  // ── Cart item ──
  cartItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    padding: SPACING.sm,
    gap: SPACING.sm,
    ...SHADOW.card,
  },
  itemImage: {
    width: 64,
    height: 64,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  itemEmoji: {
    fontSize: 32,
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemBrand: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  itemName: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.text,
    lineHeight: 18,
  },
  itemVariant: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textHint,
  },
  itemPrice: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
    marginTop: 2,
  },

  // ── Item actions ──
  itemActions: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  deleteBtn: {
    padding: SPACING.xs,
    borderRadius: RADIUS.sm,
  },
  deleteBtnPressed: {
    backgroundColor: COLORS.dangerLight,
  },
  deleteIcon: {
    fontSize: 18,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    padding: 2,
  },
  qtyBtn: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.sm - 2,
    backgroundColor: COLORS.surface,
  },
  qtyBtnPressed: {
    backgroundColor: COLORS.primaryLight,
  },
  qtyBtnText: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    lineHeight: 22,
  },
  qtyNum: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    minWidth: 20,
    textAlign: 'center',
  },

  // ── Order summary ──
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginTop: SPACING.md,
    gap: SPACING.sm,
    ...SHADOW.card,
  },
  summaryTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },
  summaryValue: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.text,
  },
  freeText: {
    color: COLORS.success,
    fontWeight: FONT_WEIGHT.semibold,
  },
  discountText: {
    color: COLORS.success,
    fontWeight: FONT_WEIGHT.semibold,
  },
  summaryDivider: {
    height: 0.5,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.xs,
  },
  totalLabel: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },
  totalValue: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },
  nudge: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
    marginTop: SPACING.xs,
  },
  nudgeText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.primaryDark,
    fontWeight: FONT_WEIGHT.medium,
    textAlign: 'center',
  },

  // ── Empty state ──
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: SPACING.xl * 3,
    gap: SPACING.sm,
  },
  emptyEmoji: { fontSize: 56 },
  emptyTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },
  emptySubtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },

  // ── Bottom bar ──
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    paddingBottom: Platform.OS === 'ios' ? SPACING.lg : SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 0.5,
    borderTopColor: COLORS.border,
    ...SHADOW.card,
  },
  totalPreview: {
    gap: 2,
  },
  totalPreviewLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
  },
  totalPreviewValue: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },
  checkoutBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.md,
  },
  checkoutBtnPressed: {
    backgroundColor: COLORS.primaryDark,
  },
  checkoutText: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.white,
  },
});
