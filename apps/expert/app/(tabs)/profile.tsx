import { type Href, router } from 'expo-router';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/ui/avatar';
import { NativeButton } from '@/components/ui/native-button';
import { useAuth } from '@/contexts/auth';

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
  // TODO: fetch full expert profile via GET /api/v1/experts/me once endpoint is added

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login' as Href);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.avatarSection}>
          <Avatar uri={expert?.profilePicUrl} name={expert?.fullName} size={96} />
          <Text style={styles.name}>{expert?.fullName ?? '—'}</Text>
          <Text style={styles.email}>{expert?.email ?? '—'}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Professional Info</Text>
          <InfoRow label="Qualification" value={expert?.qualification} />
          <InfoRow label="Experience" value={expert?.yearsOfExp !== undefined ? `${expert.yearsOfExp} years` : null} />
          <InfoRow label="Phone" value={expert?.phone} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Address</Text>
          <InfoRow label="Locality" value={expert?.locality} />
          <InfoRow label="District" value={expert?.district} />
          <InfoRow label="State" value={expert?.state} />
          <InfoRow label="Pincode" value={expert?.pincode} />
        </View>

        <NativeButton
          title="Log Out"
          variant="outline"
          onPress={handleLogout}
          style={styles.logoutButton}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  container: { padding: 20 },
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
