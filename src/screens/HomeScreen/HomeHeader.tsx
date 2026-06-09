import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { COLORS, SPACING, FONT_SIZE, FONT_WEIGHT, RADIUS } from '../../theme';

type Props = {
  cartCount: number;
  onCartPress: () => void;
};

export const HomeHeader = ({ cartCount, onCartPress }: Props) => {
  return (
    <View style={styles.container}>
      {/* Left: app name + location */}
      <View>
        <Text style={styles.appName}>ShopKart</Text>
        <View style={styles.locationRow}>
          <Text style={styles.locationIcon}>📍</Text>
          <Text style={styles.locationText}>Jaipur, Rajasthan</Text>
        </View>
      </View>

      {/* Right: cart button with badge */}
      <Pressable
        style={({ pressed }) => [styles.cartButton, pressed && styles.cartButtonPressed]}
        onPress={onCartPress}
        accessible={true}
        accessibilityLabel={`Cart, ${cartCount} items`}
        accessibilityRole="button"
      >
        <Text style={styles.cartIcon}>🛒</Text>

        {/* Only show badge if cart has items */}
        {cartCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{cartCount > 9 ? '9+' : cartCount}</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: Platform.OS === 'android' ? SPACING.sm : SPACING.xs,
    paddingBottom: SPACING.md,
  },
  appName: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.white,
    letterSpacing: 0.3,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 2,
  },
  locationIcon: {
    fontSize: FONT_SIZE.xs,
  },
  locationText: {
    fontSize: FONT_SIZE.sm,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: FONT_WEIGHT.regular,
  },
  cartButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartButtonPressed: {
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  cartIcon: {
    fontSize: 20,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.full,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },
});
