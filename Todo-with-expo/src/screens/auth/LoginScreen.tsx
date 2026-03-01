import React, {useRef} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {AuthStackParamList} from '../../navigation/types';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import { loginUser, clearError } from '../../store/slices/authSlice';
import {COLORS, SPACING, FONT_SIZES, BORDER_RADIUS} from '../../constants/theme';

type LoginScreenProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Login'>;
};

export default function LoginScreen({navigation}: LoginScreenProps) {
  const emailRef = useRef<string>('');
  const passwordRef = useRef<string>('');

  // Animation values for entrance animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  const dispatch = useAppDispatch();
  const {isLoading, error} = useAppSelector(state => state.auth);

  // Run entrance animations when the screen mounts
  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 40,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 40,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim, scaleAnim]);

    
  const handleLogin = () => {
    const email = emailRef.current.trim();
    const password = passwordRef.current;

    if (!email || !password) {
      Alert.alert('Missing Fields', 'Please enter both email and password');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address');
      return;
    }

    dispatch(loginUser({ email, password }))
      .unwrap()
      .then(() => {
        // AppNavigator will automatically switch to MainNavigator
      })
      .catch((err) => {
        // Redux slice handles storing the error, so we just show it if needed
        Alert.alert('Login Failed', err);
      });
  };

  return (
    <LinearGradient
      colors={[COLORS.background, COLORS.gradientEnd, COLORS.surface, COLORS.background]}
      start={{x: 0, y: 0}}
      end={{x: 1, y: 1}}
      style={styles.gradient}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <StatusBar
          barStyle="light-content"
          backgroundColor="transparent"
          translucent
        />

        {/* Animated Logo & Title */}
        <Animated.View
          style={[
            styles.headerSection,
            {
              opacity: fadeAnim,
              transform: [{translateY: slideAnim}, {scale: scaleAnim}],
            },
          ]}>
          {/* Glowing icon */}
          <LinearGradient
            colors={[COLORS.primary, COLORS.secondary]}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={styles.iconGradient}>
            <Text style={styles.iconText}>✓</Text>
          </LinearGradient>

          <Text style={styles.appTitle}>TaskFlow</Text>
          <Text style={styles.appSubtitle}>
            Organize your life, one task at a time
          </Text>
        </Animated.View>

        {/* Glassmorphism Login Card */}
        <Animated.View
          style={[
            styles.formCard,
            {opacity: fadeAnim, transform: [{translateY: slideAnim}]},
          ]}>
          <Text style={styles.formTitle}>Welcome Back</Text>
          <Text style={styles.formSubtitle}>Sign in to continue</Text>

          {/* Error Banner */}
          {error && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          )}

          {/* Email Input — value stored in useRef, NOT useState */}
          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>📧 Email</Text>
            <TextInput
              style={styles.input}
              placeholder="your@email.com"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={text => {
                emailRef.current = text; // ← No re-render!
              }}
            />
          </View>

          {/* Password Input */}
          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>🔒 Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry
              onChangeText={text => {
                passwordRef.current = text; // ← No re-render!
              }}
            />
          </View>

          {/* Gradient Sign In Button */}
          <TouchableOpacity
            onPress={handleLogin}
            disabled={isLoading}
            activeOpacity={0.85}>
            <LinearGradient
              colors={
                isLoading
                  ? [COLORS.surfaceLight, COLORS.surfaceLight]
                  : [COLORS.primary, COLORS.primaryDark]
              }
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>
                {isLoading ? '⏳ Signing In...' : 'Sign In →'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Link to Register */}
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.linkText}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  iconGradient: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
    // Glow effect
    shadowColor: COLORS.primary,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 15,
  },
  iconText: {
    fontSize: 40,
    color: COLORS.textOnPrimary,
    fontWeight: 'bold',
  },
  appTitle: {
    fontSize: FONT_SIZES.hero,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 2,
  },
  appSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    letterSpacing: 0.5,
  },
  formCard: {
    backgroundColor: 'rgba(10, 10, 10, 0.85)', // Glassmorphism semi-transparent
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)', // Subtle white border
    // Frosted glass shadow
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 12,
  },
  formTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  formSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginBottom: SPACING.lg,
  },
  errorBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm + 2,
    marginBottom: SPACING.md,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.error,
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
  },
  inputWrapper: {
    marginBottom: SPACING.md,
  },
  inputLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs + 2,
    fontWeight: '600',
  },
  input: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 4,
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  primaryButton: {
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md + 2,
    alignItems: 'center',
    marginTop: SPACING.sm,
    shadowColor: COLORS.primary,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 10,
  },
  primaryButtonText: {
    color: COLORS.textOnPrimary,
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    letterSpacing: 1,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.lg + 4,
  },
  footerText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm,
  },
  linkText: {
    color: COLORS.secondary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
});
