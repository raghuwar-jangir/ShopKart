import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Platform,
  Alert,
  Modal,
} from 'react-native';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ProfileStackParamList, RootStackParamList } from '../../navigation/types';
import { COLORS, SPACING, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOW } from '../../theme';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@store/authStore';
import { useCartStore } from '@store/cartStore';

type NavProp = CompositeNavigationProp<
  NativeStackNavigationProp<ProfileStackParamList, 'ProfileScreen'>,
  NativeStackNavigationProp<RootStackParamList>
>;

// Menu sections
type MenuItem = {
  id: string;
  icon: string;
  label: string;
  sublabel?: string;
  onPress: () => void;
  danger?: boolean;
};

export const ProfileScreen = () => {
  const navigation = useNavigation<NavProp>();
  const [editVisbile, setEditVisible] = useState(false);

  const { clearAuth, user, isLoggedIn } = useAuthStore();
  const { clearCart } = useCartStore();

  const MENU_SECTIONS: { title: string; items: MenuItem[] }[] = [
    {
      title: 'Orders',
      items: [
        {
          id: 'orders',
          icon: '📦',
          label: 'Order History',
          sublabel: '3 orders placed',
          onPress: () => navigation.navigate('OrderHistoryScreen'),
        },
        {
          id: 'track',
          icon: '🚚',
          label: 'Track Order',
          sublabel: '1 order in transit',
          onPress: () => Alert.alert('Coming soon', 'Order tracking in Sprint 3'),
        },
      ],
    },
    {
      title: 'Account',
      items: [
        {
          id: 'address',
          icon: '📍',
          label: 'Saved Addresses',
          onPress: () => Alert.alert('Coming soon'),
        },
        {
          id: 'payment',
          icon: '💳',
          label: 'Payment Methods',
          onPress: () => Alert.alert('Coming soon'),
        },
        {
          id: 'wishlist',
          icon: '♡',
          label: 'Wishlist',
          onPress: () => Alert.alert('Coming soon'),
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          id: 'help',
          icon: '❓',
          label: 'Help & Support',
          onPress: () => Alert.alert('Coming soon'),
        },
        {
          id: 'about',
          icon: 'ℹ️',
          label: 'About ShopKart',
          onPress: () => Alert.alert('ShopKart v1.0.0', 'Built with React Native + Expo'),
        },
        {
          id: 'logout',
          icon: '🚪',
          label: 'Log Out',
          danger: true,
          onPress: () =>
            Alert.alert('Log out?', 'You will be signed out.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Log out',
                style: 'destructive',
                onPress: () => {
                  clearAuth();
                  clearCart();
                  navigation.navigate('Auth', {
                    screen: 'LoginScreen',
                  });
                },
              },
            ]),
        },
      ],
    },
  ];

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Avatar + user info */}
          {isLoggedIn ? (
            <View style={styles.avatarCard}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarEmoji}>👨‍💻</Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user?.name}</Text>
                <Text style={styles.userEmail}>{user?.email}</Text>
                <Text style={styles.userPhone}>-</Text>
              </View>
              <Pressable
                style={({ pressed }) => [styles.editBtn, pressed && styles.editBtnPressed]}
                accessibilityLabel="Edit profile"
                accessibilityRole="button"
                onPress={() => setEditVisible(true)}
              >
                <Text style={styles.editIcon}>✏️</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.avatarCard}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarEmoji}>👨‍💻</Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>Guest User</Text>
                <Text style={styles.userEmail}>Not logged in</Text>
                <Text style={styles.userPhone}>-</Text>
              </View>
            </View>
          )}
          {/* Stats row */}
          {isLoggedIn && (
            <View style={styles.statsRow}>
              {[
                { label: 'Orders', value: '3' },
                { label: 'Wishlist', value: '12' },
                { label: 'Reviews', value: '5' },
              ].map((stat) => (
                <View key={stat.label} style={styles.statItem}>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>
          )}
          {/* Menu sections */}
          {MENU_SECTIONS.map((section) => {
            return (
              <View key={section.title} style={styles.section}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                <View style={styles.sectionCard}>
                  {section.items.map((item, index) => (
                    <View key={item.id}>
                      <Pressable
                        style={({ pressed }) => [
                          styles.menuItem,
                          pressed && styles.menuItemPressed,
                        ]}
                        onPress={item.onPress}
                        accessibilityLabel={item.label}
                        accessibilityRole="button"
                      >
                        <Text style={styles.menuIcon}>{item.icon}</Text>
                        <View style={styles.menuText}>
                          <Text style={[styles.menuLabel, item.danger && styles.menuLabelDanger]}>
                            {item.label}
                          </Text>
                          {item.sublabel && (
                            <Text style={styles.menuSublabel}>{item.sublabel}</Text>
                          )}
                        </View>
                        {!item.danger && <Text style={styles.menuChevron}>›</Text>}
                      </Pressable>
                      {/* Divider between items, not after last */}
                      {index < section.items.length - 1 && <View style={styles.itemDivider} />}
                    </View>
                  ))}
                </View>
              </View>
            );
          })}

          {/* App version */}
          <Text style={styles.version}>ShopKart v1.0.0</Text>
        </ScrollView>

        {/* Edit Form MODAL */}
        <Modal visible={editVisbile} animationType="slide" transparent={true}>
          <Pressable onPress={() => setEditVisible(false)} style={styles.modalOverlay}>
            <View style={{ alignContent: 'center' }}>
              <Text style={{ color: 'white' }}>Profile Edit form</Text>
            </View>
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
  header: {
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
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
    gap: SPACING.md,
  },

  // Avatar card
  avatarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    ...SHADOW.card,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: {
    fontSize: 32,
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  userName: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },
  userEmail: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },
  userPhone: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.background,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtnPressed: {
    backgroundColor: COLORS.primaryLight,
  },
  editIcon: {
    fontSize: 16,
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    ...SHADOW.card,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.md,
    gap: 4,
  },
  statValue: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    fontWeight: FONT_WEIGHT.medium,
  },

  // Menu sections
  section: {
    gap: SPACING.xs,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textHint,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: SPACING.xs,
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOW.card,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
  },
  menuItemPressed: {
    backgroundColor: COLORS.background,
  },
  menuIcon: {
    fontSize: 20,
    width: 28,
    textAlign: 'center',
  },
  menuText: {
    flex: 1,
    gap: 2,
  },
  menuLabel: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.text,
  },
  menuLabelDanger: {
    color: COLORS.danger,
  },
  menuSublabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textHint,
  },
  menuChevron: {
    fontSize: FONT_SIZE.xl,
    color: COLORS.textHint,
    fontWeight: FONT_WEIGHT.regular,
  },
  itemDivider: {
    height: 0.5,
    backgroundColor: COLORS.border,
    marginLeft: SPACING.md + 28 + SPACING.sm,
  },
  version: {
    textAlign: 'center',
    fontSize: FONT_SIZE.xs,
    color: COLORS.textHint,
    marginTop: SPACING.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignContent: 'center',
  },
});
