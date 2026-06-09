import React, { useRef, useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Dimensions } from 'react-native';
import { Banner } from '@app-types/index';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '@theme/index';

// Screen width so each banner fills the full width
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BANNER_WIDTH = SCREEN_WIDTH - SPACING.md * 2; // 16px margin on each side

type Props = {
  banners: Banner[];
};

// Map banner id to a decorative emoji — purely visual
const BANNER_EMOJI: Record<string, string> = {
  '1': '⚡',
  '2': '✨',
  '3': '🚚',
};

export const BannerCarousel = ({ banners }: Props) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  // Auto-scroll every 3 seconds — like a real e-commerce app
  useEffect(() => {
    const interval = setInterval(() => {
      const nextIndex = (activeIndex + 1) % banners.length;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setActiveIndex(nextIndex);
    }, 3000);

    // Cleanup: cancel the interval when component unmounts
    // Without this → memory leak (interval keeps running after screen unmounts)
    return () => clearInterval(interval);
  }, [activeIndex, banners.length]);

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={banners}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled // snaps to each banner perfectly
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          // Calculate which banner is now visible after user swipes
          const index = Math.round(e.nativeEvent.contentOffset.x / BANNER_WIDTH);
          setActiveIndex(index);
        }}
        renderItem={({ item }) => (
          <Pressable
            style={[styles.banner, { backgroundColor: item.backgroundColor }]}
            accessible={true}
            accessibilityLabel={`${item.title}: ${item.subtitle}`}
          >
            <View style={styles.bannerText}>
              <Text style={styles.bannerTitle}>{item.title}</Text>
              <Text style={styles.bannerSubtitle}>{item.subtitle}</Text>
              <View style={styles.shopNowBtn}>
                <Text style={styles.shopNowText}>Shop now →</Text>
              </View>
            </View>
            <Text style={styles.bannerEmoji}>{BANNER_EMOJI[item.id] ?? '🛍️'}</Text>
          </Pressable>
        )}
      />

      {/* Dot indicators — shows which banner is active */}
      <View style={styles.dotsRow}>
        {banners.map((_, index) => (
          <View key={index} style={[styles.dot, index === activeIndex && styles.dotActive]} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  banner: {
    width: BANNER_WIDTH,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 90,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  bannerText: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },
  bannerSubtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  shopNowBtn: {
    marginTop: SPACING.sm,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  shopNowText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.white,
  },
  bannerEmoji: {
    fontSize: 48,
    marginLeft: SPACING.sm,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.sm,
    gap: 5,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.border,
  },
  dotActive: {
    width: 14,
    height: 5,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
  },
});
