import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { COLORS, SPACING, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOW } from '../../theme';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { login } from '@api/fake';
import { useAuthStore } from '@store/authStore';
// import { SplashScreen } from '@screens/SplashScreen';

// we used RootStackParamList here because we have to go to App screen
//  and not to splash screen so using AuthStackParamList doesn't make sense
type NavProp = NativeStackNavigationProp<RootStackParamList, 'Auth'>;

export const LoginScreen = () => {
  const navigation = useNavigation<NavProp>();

  const { setAuth } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });

  // Basic validation
  const validate = (): boolean => {
    const newErrors = { email: '', password: '' };
    let valid = true;

    if (!email.trim()) {
      newErrors.email = 'Email is required';
      valid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Enter a valid email';
      valid = false;
    }

    if (!password) {
      newErrors.password = 'Password is required';
      valid = false;
    } else if (password.length < 6) {
      newErrors.password = 'Minimum 6 characters';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleLogin = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const { token, user } = await login(email, password);
      // Save token + user to Zustand (persisted via AsyncStorage)
      setAuth(token, user);
      // Navigate to app — replace so back = nowhere
      navigation.replace('App');
    } catch (err: any) {
      // Show server error under password field
      setErrors((e) => ({
        ...e,
        password: err.message ?? 'Login failed. Try again.',
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Logo */}
            <View style={styles.logoSection}>
              <Text style={styles.logoEmoji}>🛍️</Text>
              <Text style={styles.logoText}>ShopKart</Text>
              <Text style={styles.subtitle}>Sign in to continue</Text>
            </View>

            {/* Form card */}
            <View style={styles.formCard}>
              {/* Email field */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Email</Text>
                <View style={[styles.inputBox, errors.email ? styles.inputError : null]}>
                  <Text style={styles.inputIcon}>✉️</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="you@email.com"
                    placeholderTextColor={COLORS.textHint}
                    value={email}
                    onChangeText={(t) => {
                      setEmail(t);
                      if (errors.email) setErrors((e) => ({ ...e, email: '' }));
                    }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                    accessibilityLabel="Email input"
                  />
                </View>
                {errors.email ? <Text style={styles.errorText}>⚠ {errors.email}</Text> : null}
              </View>

              {/* Password field */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Password</Text>
                <View style={[styles.inputBox, errors.password ? styles.inputError : null]}>
                  <Text style={styles.inputIcon}>🔒</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Min. 6 characters"
                    placeholderTextColor={COLORS.textHint}
                    value={password}
                    onChangeText={(t) => {
                      setPassword(t);
                      if (errors.password) setErrors((e) => ({ ...e, password: '' }));
                    }}
                    secureTextEntry={!showPass}
                    returnKeyType="done"
                    onSubmitEditing={handleLogin}
                    accessibilityLabel="Password input"
                  />
                  {/* Toggle password visibility */}
                  <Pressable
                    onPress={() => setShowPass((v) => !v)}
                    accessibilityLabel={showPass ? 'Hide password' : 'Show password'}
                    accessibilityRole="button"
                  >
                    <Text style={styles.showPassBtn}>{showPass ? '🙈' : '👁️'}</Text>
                  </Pressable>
                </View>
                {errors.password ? <Text style={styles.errorText}>⚠ {errors.password}</Text> : null}
              </View>

              {/* Forgot password */}
              <Pressable style={styles.forgotBtn} accessibilityRole="button">
                <Text style={styles.forgotText}>Forgot password?</Text>
              </Pressable>

              {/* Login button */}
              <Pressable
                style={({ pressed }) => [
                  styles.loginBtn,
                  pressed && styles.loginBtnPressed,
                  loading && styles.loginBtnLoading,
                ]}
                onPress={handleLogin}
                disabled={loading}
                accessibilityLabel="Sign in"
                accessibilityRole="button"
              >
                <Text style={styles.loginBtnText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
              </Pressable>

              {/* Divider */}
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Guest login */}
              <Pressable
                style={({ pressed }) => [styles.guestBtn, pressed && styles.guestBtnPressed]}
                onPress={() => navigation.replace('App')}
                accessibilityLabel="Continue as guest"
                accessibilityRole="button"
              >
                <Text style={styles.guestBtnText}>Continue as Guest</Text>
              </Pressable>
            </View>

            {/* Sign up nudge */}
            <View style={styles.signupRow}>
              <Text style={styles.signupText}>Don't have an account? </Text>
              <Pressable accessibilityRole="button">
                <Text style={styles.signupLink}>Sign up</Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    padding: SPACING.md,
    justifyContent: 'center',
    gap: SPACING.lg,
  },

  // Logo
  logoSection: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  logoEmoji: {
    fontSize: 56,
  },
  logoText: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textMuted,
  },

  // Form
  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.md,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    ...SHADOW.card,
  },
  fieldGroup: {
    gap: SPACING.xs,
  },
  fieldLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.sm,
    height: 48,
    gap: SPACING.sm,
  },
  inputError: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.dangerLight,
  },
  inputIcon: {
    fontSize: 18,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
    height: 48,
  },
  showPassBtn: {
    fontSize: 18,
    padding: SPACING.xs,
  },
  errorText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.danger,
    fontWeight: FONT_WEIGHT.medium,
  },

  // Forgot
  forgotBtn: {
    alignSelf: 'flex-end',
    marginTop: -SPACING.xs,
  },
  forgotText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.medium,
  },

  // Login button
  loginBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xs,
  },
  loginBtnPressed: {
    backgroundColor: COLORS.primaryDark,
  },
  loginBtnLoading: {
    opacity: 0.7,
  },
  loginBtnText: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.white,
  },

  // Divider
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  dividerLine: {
    flex: 1,
    height: 0.5,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textHint,
  },

  // Guest
  guestBtn: {
    borderRadius: RADIUS.md,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  guestBtnPressed: {
    backgroundColor: COLORS.background,
  },
  guestBtnText: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textMuted,
  },

  // Signup
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },
  signupLink: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },
});
