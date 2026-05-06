import { MaterialCommunityIcons } from '@expo/vector-icons';
import { type Href, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiPost } from '@/lib/api';

const PRIMARY    = '#2563EB';
const TEXT_DARK  = '#111827';
const TEXT_MUTED = '#6B7280';
const BG         = '#F9FAFB';
const SURFACE    = '#FFFFFF';

export default function VerifyEmailScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState<string | null>(null);

  const handleResend = async () => {
    if (!email) return;
    setResending(true);
    setResendMsg(null);
    try {
      await apiPost('/api/v1/experts/resend-verification', { email });
      setResendMsg('Verification email sent! Check your inbox.');
    } catch {
      setResendMsg('Failed to resend. Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.iconCircle}>
          <MaterialCommunityIcons name="email-outline" size={48} color={PRIMARY} />
        </View>

        <Text style={styles.title}>Check your email</Text>
        <Text style={styles.subtitle}>
          We sent a verification link to{'\n'}
          <Text style={styles.email}>{email ?? 'your email'}</Text>
        </Text>
        <Text style={styles.hint}>Click the link in the email to verify your account.</Text>

        {resendMsg ? (
          <View style={styles.msgBox}>
            <Text style={styles.msgText}>{resendMsg}</Text>
          </View>
        ) : null}

        <Pressable onPress={handleResend} disabled={resending} style={styles.resendBtn}>
          {resending
            ? <ActivityIndicator size="small" color={PRIMARY} />
            : <Text style={styles.resendText}>Resend email</Text>}
        </Pressable>

        <Pressable onPress={() => router.replace('/(auth)/login' as Href)} style={styles.loginLink}>
          <Text style={styles.loginLinkText}>Back to Login</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: SURFACE,
    margin: 16,
    borderRadius: 20,
    gap: 12,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: { fontSize: 22, fontWeight: '700', color: TEXT_DARK, textAlign: 'center' },
  subtitle: { fontSize: 15, color: TEXT_MUTED, textAlign: 'center', lineHeight: 22 },
  email: { fontWeight: '600', color: TEXT_DARK },
  hint: { fontSize: 13, color: TEXT_MUTED, textAlign: 'center' },
  msgBox: {
    backgroundColor: '#EFF6FF',
    borderRadius: 10,
    padding: 12,
    alignSelf: 'stretch',
  },
  msgText: { fontSize: 13, color: PRIMARY, textAlign: 'center' },
  resendBtn: {
    marginTop: 8,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderWidth: 1.5,
    borderColor: PRIMARY,
    borderRadius: 12,
    minWidth: 160,
    alignItems: 'center',
  },
  resendText: { color: PRIMARY, fontSize: 15, fontWeight: '600' },
  loginLink: { marginTop: 8 },
  loginLinkText: { color: TEXT_MUTED, fontSize: 14 },
});
