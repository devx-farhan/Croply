import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { type Href, router } from 'expo-router';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  LayoutAnimation,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { City, State } from 'country-state-city';
import { z } from 'zod';
import { Input } from '@/components/ui/input';
import { NativeButton } from '@/components/ui/native-button';
import { apiPost, apiPostForm } from '@/lib/api';
import { termsAndConditions } from '@/constants/terms-conditions';

const PRIMARY      = '#2563EB';
const PRIMARY_SOFT = '#EFF6FF';
const TEXT_DARK    = '#111827';
const TEXT_MUTED   = '#6B7280';
const SURFACE      = '#FFFFFF';
const BG           = '#F9FAFB';

const DOMAINS = [
  'Horticulture',
  'Floriculture',
  'Agronomy',
  'Soil Science',
  'Plant Pathology',
  'Entomology',
  'Animal Husbandry',
  'Sericulture',
  'Fisheries',
  'Organic Farming',
  'Irrigation & Water Management',
  'Agricultural Engineering',
] as const;

const TOTAL_STEPS = 4;

const INDIA_STATES = State.getStatesOfCountry('IN');

const schema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit phone number'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  qualification: z.string().min(2, 'Qualification is required'),
  yearsOfExp: z.coerce.number({ invalid_type_error: 'Enter a number' }).int().min(0),
  domain: z.string().min(1, 'Please select a domain'),
  visitRate: z.coerce.number({ invalid_type_error: 'Enter a number' }).int().min(1, 'Must be at least ₹1'),
  callRate: z.coerce.number({ invalid_type_error: 'Enter a number' }).int().min(1, 'Must be at least ₹1'),
  locality: z.string().min(2, 'Locality is required'),
  district: z.string().min(2, 'District is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
});

type FormData = z.infer<typeof schema>;

const STEP_FIELDS: (keyof FormData)[][] = [
  ['fullName', 'email', 'phone', 'password'],
  ['qualification', 'yearsOfExp', 'domain'],
  ['visitRate', 'callRate'],
  ['locality', 'district', 'state', 'pincode'],
];

const STEP_TITLES = [
  'Your profile',
  'Professional details',
  'Your rates',
  'Your address',
];

const STEP_SUBTITLES = [
  'Start with your basic information.',
  'Tell farmers about your background.',
  'Set your consultation charges.',
  'Help farmers in your region find you.',
];

export default function SignupScreen() {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(1);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [imageSizeError, setImageSizeError] = useState<string | null>(null);
  const [stateModalOpen, setStateModalOpen] = useState(false);
  const [districtModalOpen, setDistrictModalOpen] = useState(false);
  const [stateSearch, setStateSearch] = useState('');
  const [districtSearch, setDistrictSearch] = useState('');
  const [selectedStateCode, setSelectedStateCode] = useState<string | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [termsError, setTermsError] = useState<string | null>(null);
  const [termsModalOpen, setTermsModalOpen] = useState(false);

  // OTP verification before proceeding past step 1
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);
  const otpInputRef = useRef<TextInput>(null);

  const {
    control,
    handleSubmit,
    trigger,
    getValues,
    setError,
    setValue,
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

  const goNext = async () => {
    const valid = await trigger(STEP_FIELDS[step - 1]);
    if (!valid) return;
    if (step === 1) {
      // Must verify email via OTP before advancing
      await sendOtp();
      return;
    }
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setStep((s) => s + 1);
  };

  const goBack = () => {
    if (otpStep) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setOtpStep(false);
      setOtp('');
      setOtpError(null);
      return;
    }
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setStep((s) => s - 1);
  };

  const sendOtp = async () => {
    const currentEmail = getValues('email');
    setOtpSending(true);
    setOtpError(null);
    setApiError(null);
    try {
      await apiPost('/api/v1/experts/send-signup-otp', { email: currentEmail });
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setOtp('');
      setOtpStep(true);
      setTimeout(() => otpInputRef.current?.focus(), 300);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'error' in err
          ? String((err as { error: unknown }).error)
          : 'Failed to send OTP. Please try again.';
      setApiError(msg);
    } finally {
      setOtpSending(false);
    }
  };

  const verifyOtp = async () => {
    const currentEmail = getValues('email');
    if (otp.length !== 6) return;
    setOtpVerifying(true);
    setOtpError(null);
    try {
      await apiPost('/api/v1/experts/verify-signup-otp', { email: currentEmail, otp });
      setVerifiedEmail(currentEmail);
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setOtpStep(false);
      setStep(2);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'error' in err
          ? String((err as { error: unknown }).error)
          : 'Invalid or expired OTP.';
      setOtpError(msg);
    } finally {
      setOtpVerifying(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    if (!termsAccepted) {
      setTermsError('You must accept the Terms and Conditions to continue.');
      return;
    }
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
      // include the verified OTP so the backend can consume it
      form.append('signupOtp', otp);
      await apiPostForm('/api/v1/experts/signup', form);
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

  const isLastStep = step === TOTAL_STEPS;

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          automaticallyAdjustKeyboardInsets>

          {/* Hero */}
          <View style={[styles.hero, { paddingTop: insets.top + 20 }]}>
            <View style={styles.wordmark}>
              <MaterialCommunityIcons name="leaf" size={28} color="#FFFFFF" />
            </View>
            <Text style={styles.heroTitle}>Join as an expert</Text>
            <Text style={styles.heroSubtitle}>Connect with farmers who need your knowledge.</Text>
          </View>

          {/* Form card */}
          <View style={styles.card}>

            {/* Progress header */}
            <View style={styles.progressRow}>
              {(step > 1 || otpStep) ? (
                <Pressable onPress={goBack} hitSlop={8} style={styles.backBtn}>
                  <Ionicons name="chevron-back" size={20} color={PRIMARY} />
                </Pressable>
              ) : null}
              <View style={styles.progressInfo}>
                <Text style={styles.stepLabel}>
                  {otpStep ? 'Verify Email' : `Step ${step} of ${TOTAL_STEPS}`}
                </Text>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: otpStep ? '25%' : `${(step / TOTAL_STEPS) * 100}%` }]} />
                </View>
              </View>
            </View>

            {/* Step heading */}
            <View style={styles.stepHeader}>
              <Text style={styles.stepTitle}>
                {otpStep ? 'Check your email' : STEP_TITLES[step - 1]}
              </Text>
              <Text style={styles.stepSubtitle}>
                {otpStep
                  ? `Enter the 6-digit code sent to ${getValues('email')}`
                  : STEP_SUBTITLES[step - 1]}
              </Text>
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

            {/* OTP verification inline view */}
            {otpStep && (
              <View style={styles.fields}>
                {otpError ? (
                  <View style={styles.errorBox}>
                    <Text style={styles.errorText}>{otpError}</Text>
                  </View>
                ) : null}

                <Pressable onPress={() => otpInputRef.current?.focus()} style={styles.otpContainer}>
                  <TextInput
                    ref={otpInputRef}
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
                  title="Verify & Continue"
                  loading={otpVerifying}
                  disabled={otp.length !== 6}
                  onPress={verifyOtp}
                  style={styles.submitBtn}
                />

                <View style={styles.resendRow}>
                  <Text style={styles.footerText}>Didn't receive it? </Text>
                  <Pressable onPress={sendOtp} disabled={otpSending} hitSlop={6}>
                    {otpSending
                      ? <ActivityIndicator size="small" color={PRIMARY} />
                      : <Text style={styles.footerLink}>Resend OTP</Text>}
                  </Pressable>
                </View>
              </View>
            )}

            {/* Step 1 — Profile */}
            {step === 1 && !otpStep && (
              <View style={styles.fields}>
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
                    <Input label="Full Name" placeholder="Dr. Ramesh Kumar"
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
                    <Input label="Phone" placeholder="9876543210"
                      keyboardType="number-pad" maxLength={10} prefix="+91"
                      onChangeText={onChange} onBlur={onBlur} value={value}
                      error={errors.phone?.message} />
                  )} />

                <Controller control={control} name="password"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input label="Password" placeholder="••••••••" secureTextEntry
                      onChangeText={onChange} onBlur={onBlur} value={value}
                      error={errors.password?.message} />
                  )} />

                <NativeButton title="Next →" loading={otpSending} onPress={goNext} style={styles.submitBtn} />

                <View style={styles.footer}>
                  <Text style={styles.footerText}>Already have an account? </Text>
                  <Pressable onPress={() => router.replace('/(auth)/login' as Href)} hitSlop={6}>
                    <Text style={styles.footerLink}>Sign in</Text>
                  </Pressable>
                </View>
              </View>
            )}

            {/* Step 2 — Professional details */}
            {step === 2 && (
              <View style={styles.fields}>
                <Controller control={control} name="qualification"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input label="Qualification" placeholder="M.Sc. Agriculture"
                      onChangeText={onChange} onBlur={onBlur} value={value}
                      error={errors.qualification?.message} />
                  )} />

                <Controller control={control} name="yearsOfExp"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input label="Years of Experience" placeholder="5"
                      keyboardType="numeric"
                      onChangeText={onChange} onBlur={onBlur}
                      value={value !== undefined ? String(value) : ''}
                      error={errors.yearsOfExp?.message} />
                  )} />

                <Controller control={control} name="domain"
                  render={({ field: { onChange, value } }) => (
                    <View style={styles.domainContainer}>
                      <Text style={styles.domainLabel}>Domain Expertise</Text>
                      <View style={styles.domainChips}>
                        {DOMAINS.map((d) => (
                          <Pressable
                            key={d}
                            style={[styles.chip, value === d && styles.chipSelected]}
                            onPress={() => onChange(d)}>
                            <Text style={[styles.chipText, value === d && styles.chipTextSelected]}>{d}</Text>
                          </Pressable>
                        ))}
                      </View>
                      {errors.domain ? <Text style={styles.chipError}>{errors.domain.message}</Text> : null}
                    </View>
                  )} />

                <NativeButton title="Next →" onPress={goNext} style={styles.submitBtn} />
              </View>
            )}

            {/* Step 3 — Rates */}
            {step === 3 && (
              <View style={styles.fields}>
                <View style={styles.rateInfoBox}>
                  <MaterialCommunityIcons name="information-outline" size={16} color={PRIMARY} />
                  <Text style={styles.rateInfoText}>These rates are shown to farmers when they book a consultation with you.</Text>
                </View>

                <Controller control={control} name="visitRate"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input label="Farm Visit Rate (per visit)" placeholder="500"
                      keyboardType="numeric" prefix="₹"
                      onChangeText={onChange} onBlur={onBlur}
                      value={value !== undefined ? String(value) : ''}
                      error={errors.visitRate?.message} />
                  )} />

                <Controller control={control} name="callRate"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input label="Video / Call Rate (per session)" placeholder="200"
                      keyboardType="numeric" prefix="₹"
                      onChangeText={onChange} onBlur={onBlur}
                      value={value !== undefined ? String(value) : ''}
                      error={errors.callRate?.message} />
                  )} />

                <NativeButton title="Next →" onPress={goNext} style={styles.submitBtn} />
              </View>
            )}

            {/* Step 4 — Address */}
            {step === 4 && (
              <View style={styles.fields}>
                <Controller control={control} name="locality"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input label="Locality" placeholder="Village / Area"
                      onChangeText={onChange} onBlur={onBlur} value={value}
                      error={errors.locality?.message} />
                  )} />

                <Controller control={control} name="state"
                  render={({ field: { value } }) => (
                    <View style={styles.pickerWrap}>
                      <Text style={styles.pickerLabel}>State</Text>
                      <Pressable
                        style={[styles.pickerTrigger, errors.state && styles.pickerTriggerError]}
                        onPress={() => setStateModalOpen(true)}>
                        <Text style={value ? styles.pickerValue : styles.pickerPlaceholder}>
                          {value || 'Select State'}
                        </Text>
                        <Ionicons name="chevron-down" size={16} color="#9CA3AF" />
                      </Pressable>
                      {errors.state ? <Text style={styles.pickerError}>{errors.state.message}</Text> : null}
                    </View>
                  )} />

                <Controller control={control} name="district"
                  render={({ field: { value } }) => (
                    <View style={styles.pickerWrap}>
                      <Text style={styles.pickerLabel}>District</Text>
                      <Pressable
                        style={[
                          styles.pickerTrigger,
                          !selectedStateCode && styles.pickerTriggerDisabled,
                          errors.district && styles.pickerTriggerError,
                        ]}
                        onPress={() => { if (selectedStateCode) setDistrictModalOpen(true); }}>
                        <Text style={value ? styles.pickerValue : styles.pickerPlaceholder}>
                          {value || (selectedStateCode ? 'Select District' : 'Select a state first')}
                        </Text>
                        <Ionicons name="chevron-down" size={16} color="#9CA3AF" />
                      </Pressable>
                      {errors.district ? <Text style={styles.pickerError}>{errors.district.message}</Text> : null}
                    </View>
                  )} />

                <Controller control={control} name="pincode"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input label="Pincode" placeholder="110001"
                      keyboardType="numeric" maxLength={6}
                      onChangeText={onChange} onBlur={onBlur} value={value}
                      error={errors.pincode?.message} />
                  )} />

                <Pressable
                  style={styles.checkboxRow}
                  onPress={() => { setTermsAccepted((v) => !v); setTermsError(null); }}>
                  <View style={[styles.checkbox, termsAccepted && styles.checkboxChecked]}>
                    {termsAccepted && <Ionicons name="checkmark" size={13} color="#FFFFFF" />}
                  </View>
                  <Text style={styles.checkboxText}>
                    I agree to the{' '}
                    <Text
                      style={styles.checkboxLink}
                      onPress={(e) => { e.stopPropagation(); setTermsModalOpen(true); }}>
                      Terms and Conditions
                    </Text>
                  </Text>
                </Pressable>
                {termsError ? <Text style={styles.checkboxError}>{termsError}</Text> : null}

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

      {/* State picker modal */}
      <Modal
        visible={stateModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setStateModalOpen(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setStateModalOpen(false)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select State</Text>
              <Pressable onPress={() => setStateModalOpen(false)} hitSlop={8}>
                <Ionicons name="close" size={22} color="#374151" />
              </Pressable>
            </View>
            <TextInput
              style={styles.modalSearch}
              placeholder="Search state…"
              placeholderTextColor="#9CA3AF"
              value={stateSearch}
              onChangeText={setStateSearch}
              autoFocus
            />
            <FlatList
              data={INDIA_STATES.filter((s) =>
                s.name.toLowerCase().includes(stateSearch.toLowerCase())
              )}
              keyExtractor={(item) => item.isoCode}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <Pressable
                  style={styles.modalOption}
                  onPress={() => {
                    setValue('state', item.name, { shouldValidate: true });
                    setValue('district', '', { shouldValidate: false });
                    setSelectedStateCode(item.isoCode);
                    setStateModalOpen(false);
                    setStateSearch('');
                  }}>
                  <Text style={styles.modalOptionText}>{item.name}</Text>
                </Pressable>
              )}
            />
          </Pressable>
        </Pressable>
      </Modal>

      {/* District picker modal */}
      <Modal
        visible={districtModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setDistrictModalOpen(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setDistrictModalOpen(false)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select District</Text>
              <Pressable onPress={() => setDistrictModalOpen(false)} hitSlop={8}>
                <Ionicons name="close" size={22} color="#374151" />
              </Pressable>
            </View>
            <TextInput
              style={styles.modalSearch}
              placeholder="Search district…"
              placeholderTextColor="#9CA3AF"
              value={districtSearch}
              onChangeText={setDistrictSearch}
              autoFocus
            />
            <FlatList
              data={City.getCitiesOfState('IN', selectedStateCode ?? '').filter((c) =>
                c.name.toLowerCase().includes(districtSearch.toLowerCase())
              )}
              keyExtractor={(item, index) => `${item.name}-${index}`}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <Pressable
                  style={styles.modalOption}
                  onPress={() => {
                    setValue('district', item.name, { shouldValidate: true });
                    setDistrictModalOpen(false);
                    setDistrictSearch('');
                  }}>
                  <Text style={styles.modalOptionText}>{item.name}</Text>
                </Pressable>
              )}
            />
          </Pressable>
        </Pressable>
      </Modal>
      {/* Terms & Conditions modal */}
      <Modal
        visible={termsModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setTermsModalOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, styles.termsSheet]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Terms and Conditions</Text>
              <Pressable onPress={() => setTermsModalOpen(false)} hitSlop={8}>
                <Ionicons name="close" size={22} color="#374151" />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.termsText}>{termsAndConditions.trim()}</Text>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 48,
    alignItems: 'center',
    gap: 6,
  },
  wordmark: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  brandName: { fontSize: 24, fontWeight: '800', color: '#FFFFFF' },
  heroTitle: { fontSize: 22, fontWeight: '700', color: '#FFFFFF' },
  heroSubtitle: { fontSize: 13, color: '#BFDBFE' },

  card: {
    backgroundColor: SURFACE,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -28,
    padding: 24,
    paddingBottom: 48,
    flex: 1,
  },

  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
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

  stepHeader: { marginBottom: 16, gap: 2 },
  stepTitle: { fontSize: 18, fontWeight: '700', color: TEXT_DARK },
  stepSubtitle: { fontSize: 13, color: TEXT_MUTED, lineHeight: 19 },

  successBox: {
    backgroundColor: PRIMARY_SOFT,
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

  avatarWrap: { alignSelf: 'center', marginBottom: 12 },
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

  domainContainer: { marginBottom: 12 },
  domainLabel: { fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 8 },
  domainChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
  },
  chipSelected: { borderColor: PRIMARY, backgroundColor: PRIMARY_SOFT },
  chipText: { fontSize: 13, color: '#374151' },
  chipTextSelected: { color: PRIMARY, fontWeight: '600' },
  chipError: { fontSize: 12, color: '#EF4444', marginTop: 6 },

  rateInfoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: PRIMARY_SOFT,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  rateInfoText: { flex: 1, fontSize: 13, color: '#1E40AF', lineHeight: 18 },

  imageSizeError: { fontSize: 12, color: '#EF4444', textAlign: 'center', marginTop: -4, marginBottom: 4 },

  // Picker field
  pickerWrap: { marginBottom: 12 },
  pickerLabel: { fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 4 },
  pickerTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
  },
  pickerTriggerError: { borderColor: '#EF4444' },
  pickerTriggerDisabled: { backgroundColor: '#F3F4F6' },
  pickerValue: { fontSize: 16, color: '#111827', flex: 1 },
  pickerPlaceholder: { fontSize: 16, color: '#9CA3AF', flex: 1 },
  pickerError: { fontSize: 12, color: '#EF4444', marginTop: 4 },

  // Modal bottom sheet
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 32,
    maxHeight: '72%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#D1D5DB',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitle: { fontSize: 16, fontWeight: '600', color: '#111827' },
  modalSearch: {
    height: 42,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
    color: '#111827',
    marginBottom: 8,
  },
  modalOption: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalOptionText: { fontSize: 15, color: '#111827' },

  // Checkbox
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 8,
    marginBottom: 4,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxChecked: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  checkboxText: { flex: 1, fontSize: 13, color: TEXT_MUTED, lineHeight: 20 },
  checkboxLink: { color: PRIMARY, fontWeight: '600', textDecorationLine: 'underline' },
  checkboxError: { fontSize: 12, color: '#EF4444', marginBottom: 4 },

  // Terms modal
  termsSheet: { maxHeight: '88%' },
  termsText: { fontSize: 13, color: '#374151', lineHeight: 21, paddingBottom: 32 },

  submitBtn: { marginTop: 12, height: 52, borderRadius: 14 },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  footerText: { color: TEXT_MUTED, fontSize: 14 },
  footerLink: { color: PRIMARY, fontSize: 14, fontWeight: '600' },

  // OTP inline styles
  otpContainer: { alignSelf: 'stretch', alignItems: 'center', marginVertical: 8 },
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
  resendRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 4 },
});
