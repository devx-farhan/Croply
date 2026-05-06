import { zodResolver } from '@hookform/resolvers/zod';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { type Href, router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';
import { Input } from '@/components/ui/input';
import { NativeButton } from '@/components/ui/native-button';
import { apiPost } from '@/lib/api';

const PRIMARY    = '#2563EB';
const TEXT_DARK  = '#111827';
const TEXT_MUTED = '#6B7280';
const SURFACE    = '#FFFFFF';
const BG         = '#F9FAFB';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
});
type FormData = z.infer<typeof schema>;

export default function ForgotPasswordScreen() {
  const [apiError, setApiError] = useState<string | null>(null);
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setApiError(null);
    try {
      await apiPost('/api/v1/experts/forgot-password', { email: data.email });
      router.push(`/(auth)/verify-otp?email=${encodeURIComponent(data.email)}` as Href);
    } catch {
      setApiError('Something went wrong. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={22} color={TEXT_DARK} />
          </Pressable>

          <View style={styles.card}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons name="lock-reset" size={40} color={PRIMARY} />
            </View>

            <Text style={styles.title}>Forgot password?</Text>
            <Text style={styles.subtitle}>
              Enter your email and we'll send you an OTP to reset your password.
            </Text>

            {apiError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{apiError}</Text>
              </View>
            ) : null}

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

            <NativeButton
              title="Send OTP"
              loading={isSubmitting}
              onPress={handleSubmit(onSubmit)}
              style={styles.submitBtn}
            />

            <Pressable onPress={() => router.replace('/(auth)/login' as Href)} style={styles.backLink}>
              <Text style={styles.backLinkText}>Back to Login</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, padding: 24, paddingTop: 16 },
  backBtn: { marginBottom: 8, alignSelf: 'flex-start', padding: 4 },
  card: {
    backgroundColor: SURFACE,
    borderRadius: 20,
    padding: 24,
    gap: 12,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 4,
  },
  title: { fontSize: 22, fontWeight: '700', color: TEXT_DARK, textAlign: 'center' },
  subtitle: { fontSize: 14, color: TEXT_MUTED, textAlign: 'center', lineHeight: 20, marginBottom: 4 },
  errorBox: { backgroundColor: '#FEE2E2', borderRadius: 10, padding: 12 },
  errorText: { fontSize: 14, color: '#EF4444' },
  submitBtn: { marginTop: 4, height: 52, borderRadius: 14 },
  backLink: { alignItems: 'center', marginTop: 4 },
  backLinkText: { color: TEXT_MUTED, fontSize: 14 },
});
