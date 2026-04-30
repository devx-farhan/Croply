import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '@/components/ui/avatar';
import { NativeButton } from '@/components/ui/native-button';
import { useAuth } from '@/contexts/auth';

const PRIMARY        = '#16A34A';
const PRIMARY_SOFT   = '#F0FDF4';
const PRIMARY_BORDER = '#BBF7D0';
const TEXT_DARK      = '#111827';
const TEXT_MUTED     = '#6B7280';
const SURFACE        = '#FFFFFF';
const BG             = '#F9FAFB';

function InfoRow({
  icon,
  label,
  value,
  last,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string | null;
  last?: boolean;
}) {
  return (
    <View style={[styles.row, last && styles.rowLast]}>
      <View style={styles.rowLeft}>
        <View style={styles.rowIconWrap}>
          <Ionicons name={icon} size={15} color={PRIMARY} />
        </View>
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
      <Text style={styles.rowValue}>{value ?? '—'}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { farmer, logout } = useAuth();
  const insets = useSafeAreaInsets();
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
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={[styles.hero, { paddingTop: insets.top + 24 }]}>
          <View style={styles.avatarRing}>
            <Avatar uri={farmer?.profilePicUrl} name={farmer?.fullName} size={80} />
          </View>
          <Text style={styles.heroName}>{farmer?.fullName ?? '—'}</Text>
          <Text style={styles.heroEmail}>{farmer?.email ?? '—'}</Text>
          <View style={styles.heroBadge}>
            <Ionicons name="leaf" size={12} color={PRIMARY} />
            <Text style={styles.heroBadgeText}>Farmer</Text>
          </View>
        </View>

        {/* Contact */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Contact</Text>
          <View style={styles.card}>
            <InfoRow icon="call-outline" label="Phone" value={farmer?.phone} />
            <InfoRow icon="mail-outline" label="Email" value={farmer?.email} last />
          </View>
        </View>

        {/* Address */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Address</Text>
          <View style={styles.card}>
            <InfoRow icon="location-outline" label="Locality" value={farmer?.locality} />
            <InfoRow icon="map-outline" label="District" value={farmer?.district} />
            <InfoRow icon="flag-outline" label="State" value={farmer?.state} />
            <InfoRow icon="barcode-outline" label="Pincode" value={farmer?.pincode} last />
          </View>
        </View>

        <View style={styles.section}>
          <NativeButton
            title="Log out"
            variant="outline"
            loading={loggingOut}
            onPress={handleLogout}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },

  scroll: { paddingBottom: 120, backgroundColor: BG },

  // Hero
  hero: {
    backgroundColor: PRIMARY,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 32,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    gap: 4,
  },
  avatarRing: {
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: 46,
    marginBottom: 10,
  },
  heroName: { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },
  heroEmail: { fontSize: 13, color: '#DCFCE7' },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    backgroundColor: PRIMARY_SOFT,
    borderWidth: 1,
    borderColor: PRIMARY_BORDER,
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  heroBadgeText: { fontSize: 12, fontWeight: '600', color: PRIMARY },

  // Sections
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: TEXT_MUTED,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },

  // Card
  card: {
    backgroundColor: SURFACE,
    borderRadius: 16,
    paddingHorizontal: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  rowLast: { borderBottomWidth: 0 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: PRIMARY_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { fontSize: 14, color: TEXT_MUTED },
  rowValue: {
    fontSize: 14,
    color: TEXT_DARK,
    fontWeight: '500',
    textAlign: 'right',
    flexShrink: 1,
    maxWidth: '55%',
  },
});
