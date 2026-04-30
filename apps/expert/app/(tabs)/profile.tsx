import { type Href, router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Avatar } from '@/components/ui/avatar';
import { NativeButton } from '@/components/ui/native-button';
import { useAuth } from '@/contexts/auth';
import { apiGet, apiPatch } from '@/lib/api';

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
}

function InfoRow({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value ?? '—'}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { expert, logout } = useAuth();
  const [profile, setProfile] = useState<FullProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  const [editingRate, setEditingRate] = useState(false);
  const [rateInput, setRateInput] = useState('');
  const [rateSaving, setRateSaving] = useState(false);
  const [rateError, setRateError] = useState<string | null>(null);

  const [editingCallRate, setEditingCallRate] = useState(false);
  const [callRateInput, setCallRateInput] = useState('');
  const [callRateSaving, setCallRateSaving] = useState(false);
  const [callRateError, setCallRateError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<{ expert: FullProfile }>('/api/v1/experts/me')
      .then((d) => {
        setProfile(d.expert);
        setRateInput(String(d.expert.visitRate));
        setCallRateInput(String(d.expert.callRate));
      })
      .catch(() => {/* profile will stay null, falls back to auth context */})
      .finally(() => setProfileLoading(false));
  }, []);

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login' as Href);
  };

  const handleSaveRate = async () => {
    const rate = parseInt(rateInput, 10);
    if (isNaN(rate) || rate < 1) {
      setRateError('Enter a valid amount (min ₹1)');
      return;
    }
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
    if (isNaN(rate) || rate < 1) {
      setCallRateError('Enter a valid amount (min ₹1)');
      return;
    }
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

  const data = profile ?? (expert as unknown as FullProfile | null);

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.avatarSection}>
            <Avatar uri={data?.profilePicUrl} name={data?.fullName} size={96} />
            <Text style={styles.name}>{data?.fullName ?? '—'}</Text>
            <Text style={styles.email}>{data?.email ?? '—'}</Text>
          </View>

          {profileLoading ? (
            <ActivityIndicator color="#16A34A" style={styles.loader} />
          ) : null}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Professional Info</Text>
            <InfoRow label="Qualification" value={data?.qualification} />
            <InfoRow label="Experience" value={data?.yearsOfExp !== undefined ? `${data.yearsOfExp} years` : null} />
            <InfoRow label="Domain" value={data?.domain} />
            <InfoRow label="Phone" value={data?.phone} />
          </View>

          {/* Visit Rate card */}
          <View style={styles.card}>
            <View style={styles.rateTitleRow}>
              <Text style={styles.cardTitle}>Visit Rate</Text>
              {!editingRate ? (
                <Text style={styles.editLink} onPress={() => { setEditingRate(true); setRateError(null); }}>
                  Edit
                </Text>
              ) : null}
            </View>

            {editingRate ? (
              <>
                <View style={styles.rateInputRow}>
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
                {rateError ? <Text style={styles.rateError}>{rateError}</Text> : null}
                <View style={styles.rateButtons}>
                  <NativeButton
                    title="Save"
                    loading={rateSaving}
                    onPress={handleSaveRate}
                    style={styles.saveBtn}
                  />
                  <NativeButton
                    title="Cancel"
                    variant="outline"
                    onPress={() => { setEditingRate(false); setRateInput(String(profile?.visitRate ?? 0)); setRateError(null); }}
                    style={styles.cancelBtn}
                  />
                </View>
              </>
            ) : (
              <Text style={styles.rateDisplay}>
                {data?.visitRate ? `₹${data.visitRate} per visit` : 'Not set'}
              </Text>
            )}
          </View>

          {/* Call Rate card */}
          <View style={styles.card}>
            <View style={styles.rateTitleRow}>
              <Text style={styles.cardTitle}>Call Rate</Text>
              {!editingCallRate ? (
                <Text style={styles.editLink} onPress={() => { setEditingCallRate(true); setCallRateError(null); }}>
                  Edit
                </Text>
              ) : null}
            </View>

            {editingCallRate ? (
              <>
                <View style={styles.rateInputRow}>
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
                {callRateError ? <Text style={styles.rateError}>{callRateError}</Text> : null}
                <View style={styles.rateButtons}>
                  <NativeButton
                    title="Save"
                    loading={callRateSaving}
                    onPress={handleSaveCallRate}
                    style={styles.saveBtn}
                  />
                  <NativeButton
                    title="Cancel"
                    variant="outline"
                    onPress={() => { setEditingCallRate(false); setCallRateInput(String(profile?.callRate ?? 0)); setCallRateError(null); }}
                    style={styles.cancelBtn}
                  />
                </View>
              </>
            ) : (
              <Text style={styles.rateDisplay}>
                {data?.callRate ? `₹${data.callRate} per call` : 'Not set'}
              </Text>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Address</Text>
            <InfoRow label="Locality" value={data?.locality} />
            <InfoRow label="District" value={data?.district} />
            <InfoRow label="State" value={data?.state} />
            <InfoRow label="Pincode" value={data?.pincode} />
          </View>

          <NativeButton
            title="Log Out"
            variant="outline"
            onPress={handleLogout}
            style={styles.logoutButton}
          />
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#F9FAFB' },
  safe: { flex: 1 },
  container: { padding: 20 },
  loader: { marginBottom: 12 },
  avatarSection: { alignItems: 'center', marginBottom: 24 },
  name: { fontSize: 22, fontWeight: '700', color: '#111827', marginTop: 12 },
  email: { fontSize: 14, color: '#6B7280', marginTop: 4 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  rateTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  editLink: { fontSize: 14, color: '#16A34A', fontWeight: '600' },
  rateDisplay: { fontSize: 20, fontWeight: '700', color: '#111827' },
  rateInputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8 },
  rupeeSign: { fontSize: 18, color: '#374151', marginRight: 4 },
  rateInput: { flex: 1, fontSize: 18, color: '#111827' },
  rateError: { fontSize: 12, color: '#EF4444', marginBottom: 8 },
  rateButtons: { flexDirection: 'row', gap: 8 },
  saveBtn: { flex: 1 },
  cancelBtn: { flex: 1 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  rowLabel: { fontSize: 14, color: '#6B7280' },
  rowValue: { fontSize: 14, color: '#111827', fontWeight: '500', flexShrink: 1, textAlign: 'right' },
  logoutButton: { marginTop: 8 },
});
