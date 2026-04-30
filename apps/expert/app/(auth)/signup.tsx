import { zodResolver } from '@hookform/resolvers/zod';
import * as ImagePicker from 'expo-image-picker';
import { type Href, Link, router } from 'expo-router';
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
import { z } from 'zod';
import { Input } from '@/components/ui/input';
import { NativeButton } from '@/components/ui/native-button';
import { apiPostForm } from '@/lib/api';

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

const schema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().min(7, 'Enter a valid phone number'),
  qualification: z.string().min(2, 'Qualification is required'),
  domain: z.string().min(1, 'Please select a domain'),
  yearsOfExp: z.coerce.number({ invalid_type_error: 'Enter a number' }).int().min(0),
  visitRate: z.coerce.number({ invalid_type_error: 'Enter a number' }).int().min(1, 'Visit rate must be at least ₹1'),
  callRate: z.coerce.number({ invalid_type_error: 'Enter a number' }).int().min(1, 'Call rate must be at least ₹1'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  locality: z.string().min(2, 'Locality is required'),
  district: z.string().min(2, 'District is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
});

type FormData = z.infer<typeof schema>;

export default function SignupScreen() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const onSubmit = async (data: FormData) => {
    setApiError(null);
    console.log('[signup] Submitting form for:', data.email);
    try {
      const form = new FormData();
      Object.entries(data).forEach(([key, value]) =>
        form.append(key, String(value))
      );
      if (imageUri) {
        const filename = imageUri.split('/').pop() ?? 'photo.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const mimeType = match ? `image/${match[1]}` : 'image/jpeg';
        console.log('[signup] Attaching profile pic:', filename, mimeType);
        form.append('profilePic', { uri: imageUri, name: filename, type: mimeType } as unknown as Blob);
      }
      console.log('[signup] Calling signup API...');
      const result = await apiPostForm('/api/v1/experts/signup', form);
      console.log('[signup] Success:', result);
      setSuccess(true);
      setTimeout(() => router.replace('/(auth)/login' as Href), 1500);
    } catch (err: unknown) {
      console.error('[signup] Error:', err);
      let msg = 'Signup failed. Please try again.';
      if (err instanceof Error) {
        msg = err.message;
      } else if (err && typeof err === 'object') {
        if ('error' in err) {
          const errVal = (err as { error: unknown }).error;
          if (typeof errVal === 'string') {
            msg = errVal;
          } else if (typeof errVal === 'object' && errVal !== null && 'fieldErrors' in errVal) {
            // Zod flattened validation error from API
            const flat = errVal as { formErrors: string[]; fieldErrors: Record<string, string[]> };
            const fieldMsgs = Object.entries(flat.fieldErrors)
              .map(([field, msgs]) => `${field}: ${msgs.join(', ')}`)
              .join('; ');
            msg = flat.formErrors.length > 0
              ? flat.formErrors.join(', ')
              : fieldMsgs || 'Validation failed';
          }
        } else if ('message' in err) {
          msg = String((err as { message: unknown }).message);
        }
      }
      setApiError(msg);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Register as an agriculture expert</Text>

        {success ? (
          <Text style={styles.successMsg}>Account created! Redirecting to login…</Text>
        ) : null}
        {apiError ? <Text style={styles.apiError}>{apiError}</Text> : null}

        {/* Profile picture picker */}
        <Pressable style={styles.avatarPicker} onPress={pickImage}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarPlaceholderText}>Tap to add photo</Text>
            </View>
          )}
        </Pressable>

        <Controller control={control} name="fullName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Full Name" placeholder="Dr. Ramesh Kumar" onChangeText={onChange} onBlur={onBlur} value={value} error={errors.fullName?.message} />
          )} />

        <Controller control={control} name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Email" placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" onChangeText={onChange} onBlur={onBlur} value={value} error={errors.email?.message} />
          )} />

        <Controller control={control} name="phone"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Phone" placeholder="+91 99999 99999" keyboardType="phone-pad" onChangeText={onChange} onBlur={onBlur} value={value} error={errors.phone?.message} />
          )} />

        <Controller control={control} name="qualification"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Qualification" placeholder="M.Sc. Agriculture" onChangeText={onChange} onBlur={onBlur} value={value} error={errors.qualification?.message} />
          )} />

        <Controller control={control} name="yearsOfExp"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Years of Experience" placeholder="5" keyboardType="numeric" onChangeText={onChange} onBlur={onBlur} value={value !== undefined ? String(value) : ''} error={errors.yearsOfExp?.message} />
          )} />

        <Controller control={control} name="visitRate"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Visit Rate (₹)" placeholder="500" keyboardType="numeric" onChangeText={onChange} onBlur={onBlur} value={value !== undefined ? String(value) : ''} error={errors.visitRate?.message} />
          )} />

        <Controller control={control} name="callRate"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Call Rate (₹)" placeholder="200" keyboardType="numeric" onChangeText={onChange} onBlur={onBlur} value={value !== undefined ? String(value) : ''} error={errors.callRate?.message} />
          )} />

        <Controller control={control} name="domain"
          render={({ field: { onChange, value } }) => (
            <View style={styles.domainContainer}>
              <Text style={styles.sectionLabel}>Domain Expertise</Text>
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

        <Controller control={control} name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Password" placeholder="••••••••" secureTextEntry onChangeText={onChange} onBlur={onBlur} value={value} error={errors.password?.message} />
          )} />

        <Text style={styles.sectionLabel}>Address</Text>

        <Controller control={control} name="locality"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Locality" placeholder="Village / Area" onChangeText={onChange} onBlur={onBlur} value={value} error={errors.locality?.message} />
          )} />

        <Controller control={control} name="district"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="District" placeholder="District" onChangeText={onChange} onBlur={onBlur} value={value} error={errors.district?.message} />
          )} />

        <Controller control={control} name="state"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="State" placeholder="State" onChangeText={onChange} onBlur={onBlur} value={value} error={errors.state?.message} />
          )} />

        <Controller control={control} name="pincode"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Pincode" placeholder="110001" keyboardType="numeric" maxLength={6} onChangeText={onChange} onBlur={onBlur} value={value} error={errors.pincode?.message} />
          )} />

        <NativeButton
          title="Create Account"
          loading={isSubmitting}
          onPress={handleSubmit(onSubmit)}
          style={styles.button}
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <Link href={"/(auth)/login" as Href} style={styles.link}>Sign In</Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#FFFFFF' },
  container: { flexGrow: 1, padding: 24, paddingTop: 48 },
  title: { fontSize: 28, fontWeight: '700', color: '#111827', marginBottom: 6 },
  subtitle: { fontSize: 15, color: '#6B7280', marginBottom: 24 },
  apiError: { fontSize: 14, color: '#EF4444', backgroundColor: '#FEF2F2', padding: 12, borderRadius: 8, marginBottom: 16 },
  successMsg: { fontSize: 14, color: '#16A34A', backgroundColor: '#F0FDF4', padding: 12, borderRadius: 8, marginBottom: 16 },
  sectionLabel: { fontSize: 16, fontWeight: '600', color: '#374151', marginTop: 8, marginBottom: 8 },
  avatarPicker: { alignSelf: 'center', marginBottom: 20 },
  avatarImage: { width: 96, height: 96, borderRadius: 48 },
  avatarPlaceholder: {
    width: 96, height: 96, borderRadius: 48,
    backgroundColor: '#F3F4F6', borderWidth: 2, borderColor: '#D1D5DB', borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarPlaceholderText: { fontSize: 12, color: '#9CA3AF', textAlign: 'center' },
  button: { marginTop: 12 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20, marginBottom: 32 },
  footerText: { color: '#6B7280', fontSize: 14 },
  link: { color: '#16A34A', fontSize: 14, fontWeight: '600' },
  domainContainer: { marginBottom: 12 },
  domainChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
  },
  chipSelected: { borderColor: '#16A34A', backgroundColor: '#F0FDF4' },
  chipText: { fontSize: 13, color: '#374151' },
  chipTextSelected: { color: '#16A34A', fontWeight: '600' },
  chipError: { fontSize: 12, color: '#EF4444', marginTop: 4 },
});
