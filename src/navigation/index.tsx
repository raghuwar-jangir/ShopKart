import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { createStaticNavigation, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '@screens/HomeScreen';
import { ProductDetailScreen } from '@screens/ProductDetailScreen';
import { SearchScreen } from '@screens/SearchScreen';
import { CartScreen } from '@screens/CartScreen';
import { ProfileScreen } from '@screens/ProfileScreen';
import { Platform, Text } from 'react-native';
import { COLORS, FONT_SIZE, FONT_WEIGHT } from '@theme/index';

import { OrderHistoryScreen } from '@screens/OrderHistoryScreen';
import { useCartStore } from '@store/cartStore';
import { SplashScreen } from '@screens/SplashScreen';
import { LoginScreen } from '@screens/LoginScreen';

const HomeStackNavigator = createNativeStackNavigator({
  screenOptions: {
    headerShown: false,
  },
  screens: {
    HomeScreen: HomeScreen,
    ProductDetailScreen: ProductDetailScreen,
  },
});

const SearchStackNavigator = createNativeStackNavigator({
  screenOptions: {
    headerShown: false,
  },
  screens: {
    SearchScreen: SearchScreen,
    ProductDetailScreen: ProductDetailScreen,
  },
});

const CartStackNavigator = createNativeStackNavigator({
  screenOptions: {
    headerShown: false,
  },
  screens: {
    CartScreen: CartScreen,
  },
});

const ProfileStackNavigator = createNativeStackNavigator({
  screenOptions: {
    headerShown: false,
  },
  screens: {
    ProfileScreen: ProfileScreen,
    OrderHistoryScreen: OrderHistoryScreen,
  },
});

const AuthStackNavigator = createNativeStackNavigator({
  screenOptions: {
    headerShown: false,
  },
  screens: {
    SplashScreen: SplashScreen,
    LoginScreen: LoginScreen,
  },
});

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

const AppNavigator = createBottomTabNavigator({
  screenOptions: ({ route }) => {
    return {
      headerShown: false,
      tabBarIcon: ({ focused, size }) => {
        const icons = TAB_ICONS[route.name];
        return (
          <Text style={{ fontSize: size - 4 }}>{focused ? icons.active : icons.inactive}</Text>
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
  },
  screens: {
    HomeTab: HomeStackNavigator,
    SearchTab: SearchStackNavigator,
    CartTab: {
      screen: CartStackNavigator,
      options: {
        tabBarBadge:
          useCartStore.getState().totalCount() > 0
            ? useCartStore.getState().totalCount()
            : undefined,
        tabBarBadgeStyle: {
          backgroundColor: COLORS.primary,
          color: COLORS.white,
          fontSize: FONT_SIZE.xs,
        },
      },
    },
    ProfileTab: ProfileStackNavigator,
  },
});

const RootStack = createNativeStackNavigator({
  screenOptions: { headerShown: false },
  screens: {
    Auth: AuthStackNavigator,
    App: AppNavigator,
  },
});

export const RootNavigation = createStaticNavigation(RootStack);
