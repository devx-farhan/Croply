import { zodResolver } from '@hookform/resolvers/zod';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { type Href, router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';
import { Input } from '@/components/ui/input';
import { NativeButton } from '@/components/ui/native-button';
import { useAuth } from '@/contexts/auth';

const PRIMARY    = '#2563EB';
const TEXT_DARK  = '#111827';
const TEXT_MUTED = '#6B7280';
const SURFACE    = '#FFFFFF';
const BG         = '#F9FAFB';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type FormData = z.infer<typeof schema>;

export default function LoginScreen() {
  const { login } = useAuth();
  const insets = useSafeAreaInsets();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setApiError(null);
    try {
      await login(data.email, data.password);
      router.replace('/(tabs)' as Href);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'error' in err
          ? String((err as { error: unknown }).error)
          : 'Login failed. Please try again.';
      setApiError(msg);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>

          {/* Hero */}
          <View style={[styles.hero, { paddingTop: insets.top + 24 }]}>
            <View style={styles.badgeRow}>
              <View style={styles.badge}>
                <MaterialCommunityIcons name="shield-check" size={14} color={PRIMARY} />
                <Text style={styles.badgeText}>Verified Expert Portal</Text>
              </View>
            </View>
            <View style={styles.wordmark}>
              <MaterialCommunityIcons name="leaf" size={36} color="#FFFFFF" />
              <Text style={styles.brandName}>Croply Expert</Text>
            </View>
            <Text style={styles.tagline}>Empower farmers with your expertise.</Text>
          </View>

          {/* Form card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Welcome back</Text>
            <Text style={styles.cardSubtitle}>Sign in to your expert account.</Text>

            {apiError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{apiError}</Text>
              </View>
            ) : null}

            <View style={styles.fields}>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Email"
                    placeholder="you@example.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    onChangeText={onChange}
                    onBlur={onBlur}
                    value={value}
                    error={errors.email?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Password"
                    placeholder="••••••••"
                    secureTextEntry
                    onChangeText={onChange}
                    onBlur={onBlur}
                    value={value}
                    error={errors.password?.message}
                  />
                )}
              />
            </View>

            <NativeButton
              title="Sign In"
              loading={isSubmitting}
              onPress={handleSubmit(onSubmit)}
              style={styles.submitBtn}
            />

            <Pressable
              onPress={() => router.push('/(auth)/forgot-password' as Href)}
              hitSlop={6}
              style={styles.forgotRow}>
              <Text style={styles.forgotLink}>Forgot password?</Text>
            </Pressable>

            <View style={styles.footer}>
              <Text style={styles.footerText}>New expert? </Text>
              <Pressable onPress={() => router.push('/(auth)/signup' as Href)} hitSlop={6}>
                <Text style={styles.footerLink}>Create account</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, backgroundColor: BG },

  hero: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 24,
    paddingBottom: 56,
    alignItems: 'center',
    gap: 8,
  },
  badgeRow: { alignSelf: 'stretch', alignItems: 'flex-end', marginBottom: 4 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: { fontSize: 11, fontWeight: '600', color: PRIMARY },
  wordmark: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandName: { fontSize: 32, fontWeight: '800', color: '#FFFFFF' },
  tagline: { fontSize: 14, color: '#BFDBFE' },

  card: {
    backgroundColor: SURFACE,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -28,
    padding: 24,
    paddingBottom: 40,
    flex: 1,
  },
  cardTitle: { fontSize: 20, fontWeight: '700', color: TEXT_DARK, marginBottom: 4 },
  cardSubtitle: { fontSize: 14, color: TEXT_MUTED, marginBottom: 20 },

  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  errorText: { fontSize: 14, color: '#EF4444' },

  fields: { gap: 4, marginBottom: 8 },

  submitBtn: { marginTop: 8, height: 52, borderRadius: 14 },

  forgotRow: { alignItems: 'center', marginTop: 12 },
  forgotLink: { color: PRIMARY, fontSize: 14, fontWeight: '500' },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  footerText: { color: TEXT_MUTED, fontSize: 14 },
  footerLink: { color: PRIMARY, fontSize: 14, fontWeight: '600' },
});
