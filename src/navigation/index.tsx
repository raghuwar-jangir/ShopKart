import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '@screens/HomeScreen';
import { ProductDetailScreen } from '@screens/ProductDetailScreen';
import { SearchScreen } from '@screens/SearchScreen';
import { CartScreen } from '@screens/CartScreen';
import { ProfileScreen } from '@screens/ProfileScreen';
import { Platform, Text } from 'react-native';
import { COLORS, FONT_SIZE, FONT_WEIGHT } from '@theme/index';

import {
  CartStackParamList,
  HomeStackParamList,
  ProfileStackParamList,
  SearchStackParamList,
  TabParamList,
} from './types';
import { OrderHistoryScreen } from '@screens/OrderHistoryScreen';
import { useCartStore } from '@store/cartStore';

const Tab = createBottomTabNavigator<TabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const SearchStack = createNativeStackNavigator<SearchStackParamList>();
const CartStack = createNativeStackNavigator<CartStackParamList>();
const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();

const HomeStackNavigator = () => {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="HomeScreen" component={HomeScreen} />
      <HomeStack.Screen name="ProductDetailScreen" component={ProductDetailScreen} />
    </HomeStack.Navigator>
  );
};

const SearchStackNavigator = () => {
  return (
    <SearchStack.Navigator screenOptions={{ headerShown: false }}>
      <SearchStack.Screen name="SearchScreen" component={SearchScreen} />
      <SearchStack.Screen name="ProductDetailScreen" component={ProductDetailScreen} />
    </SearchStack.Navigator>
  );
};

const CartStackNavigator = () => {
  return (
    <CartStack.Navigator screenOptions={{ headerShown: false }}>
      <CartStack.Screen name="CartScreen" component={CartScreen} />
    </CartStack.Navigator>
  );
};

const ProfileStackNavigator = () => {
  return (
    <ProfileStack.Navigator screenOptions={{ headerShown: false }}>
      <ProfileStack.Screen name="ProfileScreen" component={ProfileScreen} />
      <ProfileStack.Screen name="OrderHistoryScreen" component={OrderHistoryScreen} />
    </ProfileStack.Navigator>
  );
};

// ── Tab bar icon helper ──────────────────────────────────────

const TAB_ICONS: Record<string, { active: string; inactive: string }> = {
  HomeTab: { active: '🏠', inactive: '🏠' },
  SearchTab: { active: '🔍', inactive: '🔍' },
  CartTab: { active: '🛒', inactive: '🛒' },
  ProfileTab: { active: '👤', inactive: '👤' },
};

const TAB_LABELS: Record<string, string> = {
  HomeTab: 'Home',
  SearchTab: 'Search',
  CartTab: 'Cart',
  ProfileTab: 'Profile',
};

export const RootNavigator = () => {
  const { totalCount } = useCartStore();
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => {
          return {
            headerShown: false,
            tabBarIcon: ({ focused, size }) => {
              const icons = TAB_ICONS[route.name];
              return (
                <Text style={{ fontSize: size - 4 }}>
                  {focused ? icons.active : icons.inactive}
                </Text>
              );
            },
            tabBarLabel: TAB_LABELS[route.name],
            // Tab bar styling
            tabBarStyle: {
              backgroundColor: COLORS.surface,
              borderTopColor: COLORS.border,
              borderTopWidth: 0.5,
              height: Platform.OS === 'ios' ? 84 : 60,
              paddingBottom: Platform.OS === 'ios' ? 24 : 8,
              paddingTop: 8,
            },
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: COLORS.textHint,
            tabBarLabelStyle: {
              fontSize: FONT_SIZE.xs,
              fontWeight: FONT_WEIGHT.medium,
            },
          };
        }}
      >
        <Tab.Screen name="HomeTab" component={HomeStackNavigator} />
        <Tab.Screen name="SearchTab" component={SearchStackNavigator} />
        <Tab.Screen
          name="CartTab"
          component={CartStackNavigator}
          options={{
            tabBarBadge: totalCount() > 0 ? totalCount() : undefined,
            tabBarBadgeStyle: {
              backgroundColor: COLORS.primary,
              color: COLORS.white,
              fontSize: FONT_SIZE.xs,
            },
          }}
        />
        <Tab.Screen name="ProfileTab" component={ProfileStackNavigator} />
      </Tab.Navigator>
    </NavigationContainer>
  );
};
