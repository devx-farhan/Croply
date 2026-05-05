import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { type Href, router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Image,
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
import { apiPostForm } from '@/lib/api';

const PRIMARY      = '#16A34A';
const PRIMARY_SOFT = '#F0FDF4';
const TEXT_DARK    = '#111827';
const TEXT_MUTED   = '#6B7280';
const SURFACE      = '#FFFFFF';
const BG           = '#F9FAFB';

const schema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit phone number'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  locality: z.string().min(2, 'Locality is required'),
  district: z.string().min(2, 'District is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
});

type FormData = z.infer<typeof schema>;

const STEP1_FIELDS: (keyof FormData)[] = ['fullName', 'email', 'phone', 'password'];

export default function SignupScreen() {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<1 | 2>(1);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [imageSizeError, setImageSizeError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    trigger,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const pickImage = async () => {
    setImageSizeError(null);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > 1024 * 1024) {
        setImageSizeError('Image must be smaller than 1 MB.');
        return;
      }
      setImageUri(asset.uri);
    }
  };

  const goToStep2 = async () => {
    const valid = await trigger(STEP1_FIELDS);
    if (!valid) return;
    setStep(2);
  };

  const goBack = () => {
    setStep(1);
  };

  const onSubmit = async (data: FormData) => {
    setApiError(null);
    try {
      const form = new FormData();
      Object.entries(data).forEach(([key, value]) =>
        form.append(key, key === 'phone' ? `+91${value}` : String(value))
      );
      if (imageUri) {
        const filename = imageUri.split('/').pop() ?? 'photo.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const mimeType = match ? `image/${match[1]}` : 'image/jpeg';
        form.append('profilePic', { uri: imageUri, name: filename, type: mimeType } as unknown as Blob);
      }
      await apiPostForm('/api/v1/farmers/signup', form);
      setSuccess(true);
      setTimeout(() => router.replace('/(auth)/login' as Href), 1500);
    } catch (err: unknown) {
      let msg = 'Signup failed. Please try again.';
      if (err instanceof Error) {
        msg = err.message;
      } else if (err && typeof err === 'object') {
        if ('error' in err) {
          const errVal = (err as { error: unknown }).error;
          if (typeof errVal === 'string') {
            msg = errVal;
          } else if (typeof errVal === 'object' && errVal !== null && 'fieldErrors' in errVal) {
            const flat = errVal as { formErrors: string[]; fieldErrors: Record<string, string[]> };
            Object.entries(flat.fieldErrors).forEach(([field, msgs]) => {
              setError(field as keyof FormData, { message: msgs[0] });
            });
            msg = flat.formErrors[0] ?? 'Please fix the errors above.';
          }
        } else if ('message' in err) {
          msg = String((err as { message: unknown }).message);
        }
      }
      setApiError(msg);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>

          {/* Hero */}
          <View style={[styles.hero, { paddingTop: insets.top + 24 }]}>
            <View style={styles.wordmark}>
              <MaterialCommunityIcons name="leaf" size={28} color="#FFFFFF" />
              <Text style={styles.brandName}>Croply</Text>
            </View>
            <Text style={styles.heroTitle}>Create your account</Text>
            <Text style={styles.heroSubtitle}>Join thousands of farmers growing smarter.</Text>
          </View>

          {/* Form card */}
          <View style={styles.card}>
            {/* Progress */}
            <View style={styles.progressRow}>
              {step === 2 && (
                <Pressable onPress={goBack} hitSlop={8} style={styles.backBtn}>
                  <Ionicons name="chevron-back" size={20} color={PRIMARY} />
                </Pressable>
              )}
              <View style={styles.progressInfo}>
                <Text style={styles.stepLabel}>Step {step} of 2</Text>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: step === 1 ? '50%' : '100%' }]} />
                </View>
              </View>
            </View>

            {success ? (
              <View style={styles.successBox}>
                <Text style={styles.successText}>Account created! Redirecting to login…</Text>
              </View>
            ) : null}

            {apiError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{apiError}</Text>
              </View>
            ) : null}

            {/* Step 1 */}
            {step === 1 && (
              <View style={styles.fields}>
                {/* Avatar picker */}
                <Pressable style={styles.avatarWrap} onPress={pickImage}>
                  {imageUri ? (
                    <Image source={{ uri: imageUri }} style={styles.avatarImg} />
                  ) : (
                    <View style={styles.avatarPlaceholder}>
                      <View style={styles.avatarIconBg}>
                        <Ionicons name="camera-outline" size={24} color={PRIMARY} />
                      </View>
                      <Text style={styles.avatarHint}>Add photo</Text>
                    </View>
                  )}
                </Pressable>

                {imageSizeError ? (
                  <Text style={styles.imageSizeError}>{imageSizeError}</Text>
                ) : null}

                <Controller control={control} name="fullName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input label="Full Name" placeholder="Ramesh Kumar"
                      onChangeText={onChange} onBlur={onBlur} value={value}
                      error={errors.fullName?.message} />
                  )} />

                <Controller control={control} name="email"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input label="Email" placeholder="you@example.com"
                      keyboardType="email-address" autoCapitalize="none"
                      onChangeText={onChange} onBlur={onBlur} value={value}
                      error={errors.email?.message} />
                  )} />

                <Controller control={control} name="phone"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input label="Phone" placeholder="9103224455"
                      keyboardType="number-pad" maxLength={10} prefix="+91"
                      onChangeText={onChange} onBlur={onBlur} value={value}
                      error={errors.phone?.message} />
                  )} />

                <Controller control={control} name="password"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input label="Password" placeholder="••••••••"
                      secureTextEntry={!showPassword}
                      onChangeText={onChange} onBlur={onBlur} value={value}
                      error={errors.password?.message}
                      rightElement={
                        <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
                          <MaterialCommunityIcons
                            name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                            size={20}
                            color="#9CA3AF"
                          />
                        </Pressable>
                      }
                    />
                  )} />

                <NativeButton
                  title="Next →"
                  onPress={goToStep2}
                  style={styles.submitBtn}
                />

                <View style={styles.footer}>
                  <Text style={styles.footerText}>Already have an account? </Text>
                  <Pressable onPress={() => router.replace('/(auth)/login' as Href)} hitSlop={6}>
                    <Text style={styles.footerLink}>Sign in</Text>
                  </Pressable>
                </View>
              </View>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <View style={styles.fields}>
                <View style={styles.step2Header}>
                  <Text style={styles.step2Title}>Your address</Text>
                  <Text style={styles.step2Subtitle}>Help experts find you and serve your region better.</Text>
                </View>

                <Controller control={control} name="locality"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input label="Locality" placeholder="Village / Area"
                      onChangeText={onChange} onBlur={onBlur} value={value}
                      error={errors.locality?.message} />
                  )} />

                <Controller control={control} name="district"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input label="District" placeholder="District"
                      onChangeText={onChange} onBlur={onBlur} value={value}
                      error={errors.district?.message} />
                  )} />

                <Controller control={control} name="state"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input label="State" placeholder="State"
                      onChangeText={onChange} onBlur={onBlur} value={value}
                      error={errors.state?.message} />
                  )} />

                <Controller control={control} name="pincode"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input label="Pincode" placeholder="110001"
                      keyboardType="numeric" maxLength={6}
                      onChangeText={onChange} onBlur={onBlur} value={value}
                      error={errors.pincode?.message} />
                  )} />

                <NativeButton
                  title="Create Account"
                  loading={isSubmitting}
                  onPress={handleSubmit(onSubmit)}
                  style={styles.submitBtn}
                />
              </View>
            )}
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

  // Hero
  hero: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 24,
    paddingBottom: 48,
    alignItems: 'center',
    gap: 6,
  },
  wordmark: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  brandName: { fontSize: 24, fontWeight: '800', color: '#FFFFFF' },
  heroTitle: { fontSize: 22, fontWeight: '700', color: '#FFFFFF' },
  heroSubtitle: { fontSize: 13, color: '#DCFCE7' },

  // Card
  card: {
    backgroundColor: SURFACE,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -28,
    padding: 24,
    paddingBottom: 48,
    flex: 1,
  },

  // Progress
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  backBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: PRIMARY_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressInfo: { flex: 1, gap: 6 },
  stepLabel: { fontSize: 12, color: TEXT_MUTED, fontWeight: '500' },
  progressTrack: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: PRIMARY,
    borderRadius: 2,
  },

  successBox: {
    backgroundColor: '#F0FDF4',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  successText: { fontSize: 14, color: PRIMARY },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  errorText: { fontSize: 14, color: '#EF4444' },

  fields: { gap: 4 },

  // Avatar
  avatarWrap: { alignSelf: 'center', marginBottom: 8 },
  avatarImg: { width: 88, height: 88, borderRadius: 44 },
  avatarPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: PRIMARY_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  avatarIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarHint: { fontSize: 11, color: PRIMARY, fontWeight: '500' },

  // Step 2
  step2Header: { marginBottom: 8, gap: 4 },
  step2Title: { fontSize: 18, fontWeight: '700', color: TEXT_DARK },
  step2Subtitle: { fontSize: 13, color: TEXT_MUTED, lineHeight: 19 },

  imageSizeError: { fontSize: 12, color: '#EF4444', textAlign: 'center', marginTop: -4, marginBottom: 4 },

  submitBtn: { marginTop: 12, height: 52, borderRadius: 14 },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  footerText: { color: TEXT_MUTED, fontSize: 14 },
  footerLink: { color: PRIMARY, fontSize: 14, fontWeight: '600' },
});
