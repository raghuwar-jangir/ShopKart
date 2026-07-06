import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated, StatusBar } from 'react-native';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList, RootStackParamList } from '../../navigation/types';
import { COLORS, FONT_SIZE, FONT_WEIGHT } from '../../theme';
import { useAuthStore } from '@store/authStore';

type NavProp = CompositeNavigationProp<
  NativeStackNavigationProp<AuthStackParamList, 'SplashScreen'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const SplashScreen = () => {
  const navigation = useNavigation<NavProp>();
  const { isLoggedIn } = useAuthStore();

  // Animated values for logo fade + scale
  const opacity = new Animated.Value(0);
  const scale = new Animated.Value(0.8);

  useEffect(() => {
    // Step 1: animate logo in
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true, // runs on native thread — smoother
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();

    // Step 2: after 2.5s navigate to Login
    const timer = setTimeout(() => {
      if (isLoggedIn) {
        navigation.replace('App');
      } else {
        navigation.replace('LoginScreen');
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />

      <Animated.View style={[styles.logoContainer, { opacity, transform: [{ scale }] }]}>
        <Text style={styles.logoEmoji}>🛍️</Text>
        <Text style={styles.logoText}>ShopKart</Text>
        <Text style={styles.tagline}>Shop smarter, live better</Text>
      </Animated.View>

      <Text style={styles.version}>v1.0.0</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    gap: 8,
  },
  logoEmoji: {
    fontSize: 72,
    marginBottom: 8,
  },
  logoText: {
    fontSize: 36,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.white,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: FONT_SIZE.md,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: FONT_WEIGHT.regular,
  },
  version: {
    position: 'absolute',
    bottom: 40,
    fontSize: FONT_SIZE.xs,
    color: 'rgba(255,255,255,0.5)',
  },
});
