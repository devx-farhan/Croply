import { zodResolver } from '@hookform/resolvers/zod';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { type Href, router, useLocalSearchParams } from 'expo-router';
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

const schema = z
  .object({
    newPassword: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type FormData = z.infer<typeof schema>;

export default function ResetPasswordScreen() {
  const { email, otp } = useLocalSearchParams<{ email: string; otp: string }>();
  const [apiError, setApiError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setApiError(null);
    try {
      await apiPost('/api/v1/experts/reset-password', {
        email,
        otp,
        password: data.newPassword,
      });
      setSuccess(true);
      setTimeout(() => router.replace('/(auth)/login' as Href), 2000);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'error' in err
          ? String((err as { error: unknown }).error)
          : 'Failed to reset password. Please try again.';
      setApiError(msg);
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
              <MaterialCommunityIcons name="lock-outline" size={40} color={PRIMARY} />
            </View>

            <Text style={styles.title}>Set new password</Text>
            <Text style={styles.subtitle}>Choose a strong password for your account.</Text>

            {success ? (
              <View style={styles.successBox}>
                <Text style={styles.successText}>Password updated! Redirecting to login…</Text>
              </View>
            ) : null}

            {apiError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{apiError}</Text>
              </View>
            ) : null}

            <View style={styles.fields}>
              <Controller
                control={control}
                name="newPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="New Password"
                    placeholder="••••••••"
                    secureTextEntry
                    onChangeText={onChange}
                    onBlur={onBlur}
                    value={value}
                    error={errors.newPassword?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Confirm Password"
                    placeholder="••••••••"
                    secureTextEntry
                    onChangeText={onChange}
                    onBlur={onBlur}
                    value={value}
                    error={errors.confirmPassword?.message}
                  />
                )}
              />
            </View>

            <NativeButton
              title="Reset Password"
              loading={isSubmitting}
              disabled={success}
              onPress={handleSubmit(onSubmit)}
              style={styles.submitBtn}
            />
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
  subtitle: { fontSize: 14, color: TEXT_MUTED, textAlign: 'center' },
  successBox: { backgroundColor: '#D1FAE5', borderRadius: 10, padding: 12 },
  successText: { fontSize: 14, color: '#065F46', textAlign: 'center' },
  errorBox: { backgroundColor: '#FEE2E2', borderRadius: 10, padding: 12 },
  errorText: { fontSize: 14, color: '#EF4444', textAlign: 'center' },
  fields: { gap: 4 },
  submitBtn: { marginTop: 4, height: 52, borderRadius: 14 },
});
