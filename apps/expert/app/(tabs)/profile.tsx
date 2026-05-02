import { type Href, router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { NativeButton } from '@/components/ui/native-button';
import { useAuth } from '@/contexts/auth';
import { apiGet, apiPatch } from '@/lib/api';

const PRIMARY        = '#2563EB';
const PRIMARY_DARK   = '#1D4ED8';
const PRIMARY_SOFT   = '#EFF6FF';
const PRIMARY_BORDER = '#BFDBFE';
const TEXT_DARK      = '#111827';
const TEXT_MUTED     = '#6B7280';
const SURFACE        = '#FFFFFF';
const BG             = '#F9FAFB';

interface FullProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  qualification: string;
  domain: string;
  yearsOfExp: number;
  visitRate: number;
  callRate: number;
  profilePicUrl: string | null;
  locality: string;
  district: string;
  state: string;
  pincode: string;
  accountNumber: string | null;
  ifscCode: string | null;
  accountName: string | null;
}

export default function ProfileScreen() {
  const { expert, logout } = useAuth();
  const insets = useSafeAreaInsets();
  const [profile, setProfile]             = useState<FullProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  const [editingRate, setEditingRate]     = useState(false);
  const [rateInput, setRateInput]         = useState('');
  const [rateSaving, setRateSaving]       = useState(false);
  const [rateError, setRateError]         = useState<string | null>(null);

  const [editingCallRate, setEditingCallRate] = useState(false);
  const [callRateInput, setCallRateInput]     = useState('');
  const [callRateSaving, setCallRateSaving]   = useState(false);
  const [callRateError, setCallRateError]     = useState<string | null>(null);

  const [editingBank, setEditingBank]   = useState(false);
  const [bankForm, setBankForm]         = useState({ accountNumber: '', ifscCode: '', accountName: '' });
  const [bankSaving, setBankSaving]     = useState(false);
  const [bankError, setBankError]       = useState<string | null>(null);

  useEffect(() => {
    void apiGet<{ expert: FullProfile }>('/api/v1/experts/me')
      .then((d) => {
        setProfile(d.expert);
        setRateInput(String(d.expert.visitRate));
        setCallRateInput(String(d.expert.callRate));
        setBankForm({
          accountNumber: d.expert.accountNumber ?? '',
          ifscCode: d.expert.ifscCode ?? '',
          accountName: d.expert.accountName ?? '',
        });
      })
      .catch(() => {})
      .finally(() => setProfileLoading(false));
  }, []);

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login' as Href);
  };

  const handleSaveRate = async () => {
    const rate = parseInt(rateInput, 10);
    if (isNaN(rate) || rate < 1) { setRateError('Enter a valid amount (min ₹1)'); return; }
    setRateError(null);
    setRateSaving(true);
    try {
      const result = await apiPatch<{ expert: FullProfile }>('/api/v1/experts/profile', { visitRate: rate });
      setProfile(result.expert);
      setEditingRate(false);
    } catch {
      setRateError('Failed to update. Please try again.');
    } finally {
      setRateSaving(false);
    }
  };

  const handleSaveCallRate = async () => {
    const rate = parseInt(callRateInput, 10);
    if (isNaN(rate) || rate < 1) { setCallRateError('Enter a valid amount (min ₹1)'); return; }
    setCallRateError(null);
    setCallRateSaving(true);
    try {
      const result = await apiPatch<{ expert: FullProfile }>('/api/v1/experts/profile', { callRate: rate });
      setProfile(result.expert);
      setEditingCallRate(false);
    } catch {
      setCallRateError('Failed to update. Please try again.');
    } finally {
      setCallRateSaving(false);
    }
  };

  const handleSaveBank = async () => {
    const { accountNumber, ifscCode, accountName } = bankForm;
    if (!accountName.trim()) { setBankError('Account name is required.'); return; }
    if (!/^\d{9,18}$/.test(accountNumber.trim())) { setBankError('Enter a valid account number (9–18 digits).'); return; }
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscCode.trim().toUpperCase())) { setBankError('Enter a valid IFSC code (e.g. SBIN0001234).'); return; }
    setBankError(null);
    setBankSaving(true);
    try {
      const result = await apiPatch<{ expert: FullProfile }>('/api/v1/experts/profile', {
        accountNumber: accountNumber.trim(),
        ifscCode: ifscCode.trim().toUpperCase(),
        accountName: accountName.trim(),
      });
      setProfile(result.expert);
      setEditingBank(false);
    } catch {
      setBankError('Failed to save. Please try again.');
    } finally {
      setBankSaving(false);
    }
  };

  const data = profile ?? (expert as unknown as FullProfile | null);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}>

          {/* Hero */}
          <View style={[styles.hero, { paddingTop: insets.top + 20 }]}>
            <Avatar
              uri={data?.profilePicUrl}
              name={data?.fullName}
              size={80}
              style={styles.heroAvatar}
            />
            <Text style={styles.heroName}>{data?.fullName ?? '—'}</Text>
            <Text style={styles.heroEmail}>{data?.email ?? '—'}</Text>
            {data?.domain ? (
              <View style={styles.heroDomainChip}>
                <Ionicons name="briefcase-outline" size={12} color={PRIMARY_DARK} />
                <Text style={styles.heroDomainText}>{data.domain}</Text>
              </View>
            ) : null}
          </View>

          {/* Stats */}
          {profileLoading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={PRIMARY} />
            </View>
          ) : (
            <View style={styles.statsRow}>
              <StatCard
                icon="walk-outline"
                iconBg="#FEF3C7"
                iconColor="#D97706"
                value={data?.yearsOfExp != null ? `${data.yearsOfExp}` : '—'}
                label="Yrs Exp"
              />
              <StatCard
                icon="location-outline"
                iconBg={PRIMARY_SOFT}
                iconColor={PRIMARY}
                value={data?.visitRate ? `₹${data.visitRate}` : '—'}
                label="Visit Rate"
              />
              <StatCard
                icon="call-outline"
                iconBg="#EDE9FE"
                iconColor="#7C3AED"
                value={data?.callRate ? `₹${data.callRate}` : '—'}
                label="Call Rate"
              />
            </View>
          )}

          {/* Professional Info */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Professional Info</Text>
            <InfoRow label="Qualification" value={data?.qualification} icon="school-outline" />
            <InfoRow label="Domain" value={data?.domain} icon="leaf-outline" />
            <InfoRow
              label="Experience"
              value={data?.yearsOfExp != null ? `${data.yearsOfExp} years` : null}
              icon="briefcase-outline"
            />
            <InfoRow label="Phone" value={data?.phone} icon="call-outline" last />
          </View>

          {/* Visit Rate */}
          <View style={styles.card}>
            <View style={styles.rateTitleRow}>
              <View style={styles.rateIconLabel}>
                <View style={[styles.rateIconBg, { backgroundColor: PRIMARY_SOFT }]}>
                  <Ionicons name="location-outline" size={16} color={PRIMARY} />
                </View>
                <Text style={styles.cardTitle}>Visit Rate</Text>
              </View>
              {!editingRate && (
                <Pressable
                  hitSlop={8}
                  onPress={() => { setEditingRate(true); setRateError(null); }}>
                  <Text style={styles.editLink}>Edit</Text>
                </Pressable>
              )}
            </View>

            {editingRate ? (
              <>
                <View style={styles.rateInputWrap}>
                  <Text style={styles.rupeeSign}>₹</Text>
                  <TextInput
                    style={styles.rateInput}
                    value={rateInput}
                    onChangeText={setRateInput}
                    keyboardType="numeric"
                    autoFocus
                    placeholder="500"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
                {rateError ? <Text style={styles.fieldError}>{rateError}</Text> : null}
                <View style={styles.rateButtons}>
                  <NativeButton title="Save" loading={rateSaving} onPress={handleSaveRate} style={styles.halfBtn} />
                  <NativeButton
                    title="Cancel"
                    variant="outline"
                    onPress={() => { setEditingRate(false); setRateInput(String(profile?.visitRate ?? 0)); setRateError(null); }}
                    style={styles.halfBtn}
                  />
                </View>
              </>
            ) : (
              <Text style={styles.rateDisplay}>
                {data?.visitRate ? `₹${data.visitRate} per visit` : 'Not set'}
              </Text>
            )}
          </View>

          {/* Call Rate */}
          <View style={styles.card}>
            <View style={styles.rateTitleRow}>
              <View style={styles.rateIconLabel}>
                <View style={[styles.rateIconBg, { backgroundColor: '#EDE9FE' }]}>
                  <Ionicons name="call-outline" size={16} color="#7C3AED" />
                </View>
                <Text style={styles.cardTitle}>Call Rate</Text>
              </View>
              {!editingCallRate && (
                <Pressable
                  hitSlop={8}
                  onPress={() => { setEditingCallRate(true); setCallRateError(null); }}>
                  <Text style={styles.editLink}>Edit</Text>
                </Pressable>
              )}
            </View>

            {editingCallRate ? (
              <>
                <View style={styles.rateInputWrap}>
                  <Text style={styles.rupeeSign}>₹</Text>
                  <TextInput
                    style={styles.rateInput}
                    value={callRateInput}
                    onChangeText={setCallRateInput}
                    keyboardType="numeric"
                    autoFocus
                    placeholder="200"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
                {callRateError ? <Text style={styles.fieldError}>{callRateError}</Text> : null}
                <View style={styles.rateButtons}>
                  <NativeButton title="Save" loading={callRateSaving} onPress={handleSaveCallRate} style={styles.halfBtn} />
                  <NativeButton
                    title="Cancel"
                    variant="outline"
                    onPress={() => { setEditingCallRate(false); setCallRateInput(String(profile?.callRate ?? 0)); setCallRateError(null); }}
                    style={styles.halfBtn}
                  />
                </View>
              </>
            ) : (
              <Text style={styles.rateDisplay}>
                {data?.callRate ? `₹${data.callRate} per call` : 'Not set'}
              </Text>
            )}
          </View>

          {/* Address */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Address</Text>
            <InfoRow label="Locality" value={data?.locality} icon="location-outline" />
            <InfoRow label="District" value={data?.district} icon="map-outline" />
            <InfoRow label="State" value={data?.state} icon="flag-outline" />
            <InfoRow label="Pincode" value={data?.pincode} icon="barcode-outline" last />
          </View>

          {/* Bank Details */}
          <View style={styles.card}>
            <View style={styles.rateTitleRow}>
              <View style={styles.rateIconLabel}>
                <View style={[styles.rateIconBg, { backgroundColor: '#ECFDF5' }]}>
                  <Ionicons name="card-outline" size={16} color="#059669" />
                </View>
                <Text style={styles.cardTitle}>Bank Details</Text>
              </View>
              {!editingBank && (
                <Pressable hitSlop={8} onPress={() => { setEditingBank(true); setBankError(null); }}>
                  <Text style={styles.editLink}>Edit</Text>
                </Pressable>
              )}
            </View>

            {editingBank ? (
              <>
                <Input
                  label="Account Name"
                  value={bankForm.accountName}
                  onChangeText={(v) => setBankForm((f) => ({ ...f, accountName: v }))}
                  placeholder="e.g. Rahul Sharma"
                  autoCapitalize="words"
                />
                <Input
                  label="Account Number"
                  value={bankForm.accountNumber}
                  onChangeText={(v) => setBankForm((f) => ({ ...f, accountNumber: v }))}
                  keyboardType="numeric"
                  placeholder="e.g. 012345678901"
                />
                <Input
                  label="IFSC Code"
                  value={bankForm.ifscCode}
                  onChangeText={(v) => setBankForm((f) => ({ ...f, ifscCode: v.toUpperCase() }))}
                  autoCapitalize="characters"
                  placeholder="e.g. SBIN0001234"
                />
                {bankError ? <Text style={styles.fieldError}>{bankError}</Text> : null}
                <View style={styles.rateButtons}>
                  <NativeButton title="Save" loading={bankSaving} onPress={handleSaveBank} style={styles.halfBtn} />
                  <NativeButton
                    title="Cancel"
                    variant="outline"
                    onPress={() => {
                      setEditingBank(false);
                      setBankForm({
                        accountNumber: profile?.accountNumber ?? '',
                        ifscCode: profile?.ifscCode ?? '',
                        accountName: profile?.accountName ?? '',
                      });
                      setBankError(null);
                    }}
                    style={styles.halfBtn}
                  />
                </View>
              </>
            ) : data?.accountNumber ? (
              <>
                <InfoRow label="Account Name" value={data.accountName} icon="person-outline" />
                <InfoRow
                  label="Account No."
                  value={`XXXX${data.accountNumber.slice(-4)}`}
                  icon="card-outline"
                />
                <InfoRow label="IFSC Code" value={data.ifscCode} icon="barcode-outline" last />
              </>
            ) : (
              <Text style={styles.bankNotConfigured}>Not configured</Text>
            )}
          </View>

          <NativeButton
            title="Log Out"
            variant="outline"
            onPress={handleLogout}
            style={styles.logoutBtn}
          />
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

// Sub-components

function StatCard({
  icon, iconBg, iconColor, value, label,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconBg: string;
  iconColor: string;
  value: string;
  label: string;
}) {
  return (
    <View style={styles.stat}>
      <View style={[styles.statIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function InfoRow({
  label, value, icon, last,
}: {
  label: string;
  value?: string | number | null;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  last?: boolean;
}) {
  return (
    <View style={[styles.infoRow, last && styles.infoRowLast]}>
      <View style={styles.infoLeft}>
        <Ionicons name={icon} size={14} color={TEXT_MUTED} />
        <Text style={styles.infoLabel}>{label}</Text>
      </View>
      <Text style={styles.infoValue}>{value ?? '—'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: BG },
  safe: { flex: 1 },
  scroll: { paddingBottom: 120 },

  // Hero
  hero: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 20,
    paddingBottom: 32,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    alignItems: 'center',
    gap: 6,
  },
  heroAvatar: {
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    marginBottom: 6,
  },
  heroName:  { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },
  heroEmail: { fontSize: 13, color: '#BFDBFE' },
  heroDomainChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 20, marginTop: 4,
  },
  heroDomainText: { fontSize: 12, color: '#BFDBFE', fontWeight: '500' },

  // Loading
  loadingRow: { alignItems: 'center', paddingVertical: 20 },

  // Stats
  statsRow: {
    flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginTop: 20,
  },
  stat: {
    flex: 1, alignItems: 'center',
    paddingVertical: 12, paddingHorizontal: 4,
    backgroundColor: SURFACE, borderRadius: 14, gap: 4,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  statIcon: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  statValue: { fontSize: 13, fontWeight: '700', color: TEXT_DARK },
  statLabel: { fontSize: 10, color: TEXT_MUTED, textAlign: 'center' },

  // Cards
  card: {
    backgroundColor: SURFACE,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  cardTitle: {
    fontSize: 11, fontWeight: '600', color: TEXT_MUTED,
    textTransform: 'uppercase', letterSpacing: 0.6,
    marginBottom: 12,
  },

  // Info rows
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
  },
  infoRowLast: { borderBottomWidth: 0 },
  infoLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoLabel: { fontSize: 14, color: TEXT_MUTED },
  infoValue: { fontSize: 14, color: TEXT_DARK, fontWeight: '500', flexShrink: 1, textAlign: 'right' },

  // Rate cards
  rateTitleRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  rateIconLabel: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rateIconBg: {
    width: 30, height: 30, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center',
  },
  editLink: { fontSize: 13, color: PRIMARY, fontWeight: '600' },
  rateDisplay: { fontSize: 22, fontWeight: '700', color: TEXT_DARK },
  rateInputWrap: {
    flexDirection: 'row', alignItems: 'center',
    height: 48, borderWidth: 1, borderColor: PRIMARY,
    borderRadius: 8, paddingHorizontal: 12, marginBottom: 8,
    backgroundColor: PRIMARY_SOFT,
  },
  rupeeSign: { fontSize: 18, color: PRIMARY_DARK, marginRight: 4, fontWeight: '600' },
  rateInput: { flex: 1, fontSize: 18, color: TEXT_DARK },
  fieldError: { fontSize: 12, color: '#EF4444', marginBottom: 8 },
  rateButtons: { flexDirection: 'row', gap: 8 },
  halfBtn: { flex: 1 },

  // Bank details
  bankNotConfigured: { fontSize: 14, color: TEXT_MUTED, fontStyle: 'italic' },

  // Logout
  logoutBtn: { marginHorizontal: 16, marginTop: 20 },
});
