import { MaterialCommunityIcons } from '@expo/vector-icons';
import { type Href, router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeButton } from '@/components/ui/native-button';
import { apiPost } from '@/lib/api';

const PRIMARY    = '#2563EB';
const TEXT_DARK  = '#111827';
const TEXT_MUTED = '#6B7280';
const SURFACE    = '#FFFFFF';
const BG         = '#F9FAFB';

export default function VerifyOtpScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [resendMsg, setResendMsg] = useState<string | null>(null);
  const inputRef = useRef<TextInput>(null);

  const handleVerify = async () => {
    if (otp.length !== 6 || !email) return;
    setLoading(true);
    setApiError(null);
    try {
      await apiPost('/api/v1/experts/verify-otp', { email, otp });
      router.push(`/(auth)/reset-password?email=${encodeURIComponent(email)}&otp=${otp}` as Href);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'error' in err
          ? String((err as { error: unknown }).error)
          : 'Invalid or expired OTP.';
      setApiError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) return;
    setResending(true);
    setResendMsg(null);
    try {
      await apiPost('/api/v1/experts/forgot-password', { email });
      setResendMsg('A new OTP has been sent to your email.');
    } catch {
      setResendMsg('Failed to resend. Please try again.');
    } finally {
      setResending(false);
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
              <MaterialCommunityIcons name="numeric" size={40} color={PRIMARY} />
            </View>

            <Text style={styles.title}>Enter OTP</Text>
            <Text style={styles.subtitle}>
              We sent a 6-digit code to{'\n'}
              <Text style={styles.email}>{email ?? 'your email'}</Text>
            </Text>

            {apiError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{apiError}</Text>
              </View>
            ) : null}

            {resendMsg ? (
              <View style={styles.msgBox}>
                <Text style={styles.msgText}>{resendMsg}</Text>
              </View>
            ) : null}

            <Pressable onPress={() => inputRef.current?.focus()} style={styles.otpContainer}>
              <TextInput
                ref={inputRef}
                value={otp}
                onChangeText={(v) => setOtp(v.replace(/\D/g, '').slice(0, 6))}
                keyboardType="numeric"
                maxLength={6}
                style={styles.hiddenInput}
                autoFocus
              />
              <View style={styles.otpRow} pointerEvents="none">
                {Array.from({ length: 6 }).map((_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.otpBox,
                      otp.length === i && styles.otpBoxActive,
                      otp[i] ? styles.otpBoxFilled : null,
                    ]}>
                    <Text style={styles.otpChar}>{otp[i] ?? ''}</Text>
                  </View>
                ))}
              </View>
            </Pressable>

            <NativeButton
              title="Verify OTP"
              loading={loading}
              disabled={otp.length !== 6}
              onPress={handleVerify}
              style={styles.submitBtn}
            />

            <View style={styles.resendRow}>
              <Text style={styles.resendLabel}>Didn't receive it? </Text>
              <Pressable onPress={handleResend} disabled={resending} hitSlop={6}>
                <Text style={styles.resendLink}>{resending ? 'Sending…' : 'Resend OTP'}</Text>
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
  scroll: { flexGrow: 1, padding: 24, paddingTop: 16 },
  backBtn: { marginBottom: 8, alignSelf: 'flex-start', padding: 4 },
  card: {
    backgroundColor: SURFACE,
    borderRadius: 20,
    padding: 24,
    gap: 14,
    alignItems: 'center',
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: { fontSize: 22, fontWeight: '700', color: TEXT_DARK },
  subtitle: { fontSize: 14, color: TEXT_MUTED, textAlign: 'center', lineHeight: 20 },
  email: { fontWeight: '600', color: TEXT_DARK },
  errorBox: { backgroundColor: '#FEE2E2', borderRadius: 10, padding: 12, alignSelf: 'stretch' },
  errorText: { fontSize: 14, color: '#EF4444', textAlign: 'center' },
  msgBox: { backgroundColor: '#EFF6FF', borderRadius: 10, padding: 12, alignSelf: 'stretch' },
  msgText: { fontSize: 13, color: PRIMARY, textAlign: 'center' },
  otpContainer: { alignSelf: 'stretch', alignItems: 'center' },
  hiddenInput: { position: 'absolute', opacity: 0, width: 0, height: 0 },
  otpRow: { flexDirection: 'row', gap: 10 },
  otpBox: {
    width: 44,
    height: 52,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BG,
  },
  otpBoxActive: { borderColor: PRIMARY, backgroundColor: '#EFF6FF' },
  otpBoxFilled: { borderColor: PRIMARY },
  otpChar: { fontSize: 22, fontWeight: '700', color: TEXT_DARK },
  submitBtn: { alignSelf: 'stretch', height: 52, borderRadius: 14 },
  resendRow: { flexDirection: 'row', alignItems: 'center' },
  resendLabel: { color: TEXT_MUTED, fontSize: 14 },
  resendLink: { color: PRIMARY, fontSize: 14, fontWeight: '600' },
});
