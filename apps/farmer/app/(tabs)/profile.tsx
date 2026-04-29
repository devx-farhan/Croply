import { useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Avatar } from '@/components/ui/avatar';
import { NativeButton } from '@/components/ui/native-button';
import { useAuth } from '@/contexts/auth';

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value ?? '—'}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { farmer, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          setLoggingOut(true);
          await logout();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Avatar uri={farmer?.profilePicUrl} name={farmer?.fullName} size={72} />
          <Text style={styles.name}>{farmer?.fullName ?? '—'}</Text>
          <Text style={styles.email}>{farmer?.email ?? '—'}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Contact</Text>
          <InfoRow label="Phone" value={farmer?.phone} />
          <InfoRow label="Email" value={farmer?.email} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Address</Text>
          <InfoRow label="Locality" value={farmer?.locality} />
          <InfoRow label="District" value={farmer?.district} />
          <InfoRow label="State" value={farmer?.state} />
          <InfoRow label="Pincode" value={farmer?.pincode} />
        </View>

        <NativeButton
          title="Log out"
          variant="outline"
          loading={loggingOut}
          onPress={handleLogout}
          style={styles.logoutBtn}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  container: { padding: 20, gap: 16 },
  header: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    gap: 6,
  },
  name: { fontSize: 20, fontWeight: '700', color: '#111827', marginTop: 8 },
  email: { fontSize: 14, color: '#6B7280' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  rowLabel: { fontSize: 14, color: '#6B7280' },
  rowValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
    textAlign: 'right',
    flexShrink: 1,
  },
  logoutBtn: { marginTop: 4 },
});
