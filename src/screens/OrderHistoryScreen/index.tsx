import React, { useState } from 'react';
import { View, Text, StyleSheet, SectionList, Pressable, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS, SPACING, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOW } from '../../theme';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// Dummy order data
type OrderItem = { id: string; name: string; image: string; qty: number };
type Order = {
  id: string;
  date: string;
  status: 'Delivered' | 'In Transit' | 'Cancelled';
  total: number;
  items: OrderItem[];
};

const ORDERS: Order[] = [
  {
    id: 'ORD001',
    date: 'Jun 05, 2026',
    status: 'Delivered',
    total: 2499,
    items: [{ id: '1', name: 'Sony WH-1000XM5', image: '🎧', qty: 1 }],
  },
  {
    id: 'ORD002',
    date: 'May 28, 2026',
    status: 'In Transit',
    total: 8597,
    items: [
      { id: '2', name: 'Noise ColorFit Pro 4', image: '⌚', qty: 2 },
      { id: '3', name: 'Nike Air Max 270', image: '👟', qty: 1 },
    ],
  },
  {
    id: 'ORD003',
    date: 'Apr 12, 2026',
    status: 'Cancelled',
    total: 1799,
    items: [{ id: '4', name: "Levi's 511 Slim Jeans", image: '👖', qty: 1 }],
  },
  {
    id: 'ORD000',
    date: 'Jun 12, 2026',
    status: 'Cancelled',
    total: 1799,
    items: [{ id: '4', name: "Levi's 511 Slim Jeans", image: '👖', qty: 1 }],
  },
];

// Group orders by month for SectionList
// SectionList = FlatList but with section headers — perfect for grouped data
const SECTIONS = [
  { title: 'June 2026', data: ORDERS.filter((o) => o.date.includes('Jun')) },
  { title: 'May 2026', data: ORDERS.filter((o) => o.date.includes('May')) },
  { title: 'April 2026', data: ORDERS.filter((o) => o.date.includes('Apr')) },
];

// Status color map
const STATUS_STYLE: Record<Order['status'], { bg: string; text: string }> = {
  Delivered: { bg: COLORS.successLight, text: COLORS.success },
  'In Transit': { bg: COLORS.primaryLight, text: COLORS.primaryDark },
  Cancelled: { bg: COLORS.dangerLight, text: COLORS.danger },
};

export const OrderHistoryScreen = () => {
  const navigation = useNavigation();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => setExpandedId((prev) => (prev === id ? null : id));

  const renderOrder = ({ item }: { item: Order }) => {
    const isExpanded = expandedId === item.id;
    const statusStyle = STATUS_STYLE[item.status];

    return (
      <Pressable
        style={({ pressed }) => [styles.orderCard, pressed && styles.orderCardPressed]}
        onPress={() => toggleExpand(item.id)}
        accessibilityLabel={`Order ${item.id}, ${item.status}, ₹${item.total}`}
        accessibilityRole="button"
        accessibilityState={{ expanded: isExpanded }}
      >
        {/* Order header row */}
        <View style={styles.orderHeader}>
          <View>
            <Text style={styles.orderId}>{item.id}</Text>
            <Text style={styles.orderDate}>{item.date}</Text>
          </View>
          <View style={styles.orderRight}>
            <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
              <Text style={[styles.statusText, { color: statusStyle.text }]}>{item.status}</Text>
            </View>
            <Text style={styles.orderTotal}>₹{item.total.toLocaleString()}</Text>
          </View>
        </View>

        {/* Item previews — always visible */}
        <View style={styles.itemPreviews}>
          {item.items.map((i) => (
            <Text key={i.id} style={styles.itemEmoji}>
              {i.image}
            </Text>
          ))}
          <Text style={styles.itemCount}>
            {item.items.length} item{item.items.length !== 1 ? 's' : ''}
          </Text>
        </View>

        {/* Expanded: full item list */}
        {isExpanded && (
          <View style={styles.expandedSection}>
            <View style={styles.expandDivider} />
            {item.items.map((i) => (
              <View key={i.id} style={styles.expandedItem}>
                <Text style={styles.expandedEmoji}>{i.image}</Text>
                <Text style={styles.expandedName} numberOfLines={1}>
                  {i.name}
                </Text>
                <Text style={styles.expandedQty}>×{i.qty}</Text>
              </View>
            ))}
            {/* Reorder button — only for delivered */}
            {item.status === 'Delivered' && (
              <Pressable
                style={({ pressed }) => [styles.reorderBtn, pressed && styles.reorderBtnPressed]}
                accessibilityLabel="Reorder this order"
                accessibilityRole="button"
              >
                <Text style={styles.reorderText}>🔁 Reorder</Text>
              </Pressable>
            )}
          </View>
        )}

        {/* Expand chevron */}
        <Text style={styles.chevron}>{isExpanded ? '▲' : '▼'}</Text>
      </Pressable>
    );
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />

        {/* Header with back button */}
        <View style={styles.header}>
          <Pressable
            style={({ pressed }) => [styles.backBtn, pressed && styles.backBtnPressed]}
            onPress={() => navigation.goBack()}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <Text style={styles.backIcon}>←</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Order History</Text>
          <View style={styles.backBtn} />
        </View>

        {/* SectionList — grouped by month */}
        <SectionList
          sections={SECTIONS}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
          )}
          renderItem={renderOrder}
          ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>📦</Text>
              <Text style={styles.emptyTitle}>No orders yet</Text>
              <Text style={styles.emptySubtitle}>Start shopping to see orders here</Text>
            </View>
          }
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // Header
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
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.background,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnPressed: {
    backgroundColor: COLORS.primaryLight,
  },
  backIcon: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.text,
  },

  // List
  listContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  sectionHeader: {
    paddingVertical: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textHint,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  // Order card
  orderCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    padding: SPACING.md,
    ...SHADOW.card,
  },
  orderCardPressed: {
    backgroundColor: COLORS.background,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderId: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },
  orderDate: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textHint,
    marginTop: 2,
  },
  orderRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  statusBadge: {
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  statusText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
  },
  orderTotal: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },

  // Item previews
  itemPreviews: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  itemEmoji: {
    fontSize: 22,
  },
  itemCount: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textHint,
    marginLeft: 2,
  },

  // Expanded
  expandedSection: {
    marginTop: SPACING.sm,
    gap: SPACING.xs,
  },
  expandDivider: {
    height: 0.5,
    backgroundColor: COLORS.border,
    marginBottom: SPACING.xs,
  },
  expandedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  expandedEmoji: {
    fontSize: 20,
  },
  expandedName: {
    flex: 1,
    fontSize: FONT_SIZE.sm,
    color: COLORS.text,
  },
  expandedQty: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    fontWeight: FONT_WEIGHT.medium,
  },
  reorderBtn: {
    marginTop: SPACING.sm,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderWidth: 0.5,
    borderColor: COLORS.primary,
  },
  reorderBtnPressed: {
    backgroundColor: COLORS.primary,
  },
  reorderText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.primaryDark,
  },

  // Chevron
  chevron: {
    position: 'absolute',
    bottom: SPACING.sm,
    right: SPACING.md,
    fontSize: FONT_SIZE.xs,
    color: COLORS.textHint,
  },

  // Empty
  emptyState: {
    alignItems: 'center',
    paddingTop: SPACING.xl * 3,
    gap: SPACING.sm,
  },
  emptyEmoji: { fontSize: 56 },
  emptyTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },
  emptySubtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },
});
