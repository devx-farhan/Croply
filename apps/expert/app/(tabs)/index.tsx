import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/auth';

export default function DashboardScreen() {
  const { expert } = useAuth();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Avatar uri={expert?.profilePicUrl} name={expert?.fullName} size={64} />
          <View style={styles.headerText}>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.name}>{expert?.fullName ?? '—'}</Text>
          </View>
        </View>

        <View style={styles.badgeRow}>
          {expert?.qualification ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{expert.qualification}</Text>
            </View>
          ) : null}
          {expert?.yearsOfExp !== undefined ? (
            <View style={[styles.badge, styles.badgeGreen]}>
              <Text style={[styles.badgeText, styles.badgeTextGreen]}>
                {expert.yearsOfExp} yrs exp
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Dashboard</Text>
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>Listings coming soon</Text>
          </View>
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>Reviews coming soon</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  container: { padding: 20 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    gap: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerText: { flex: 1 },
  greeting: { fontSize: 13, color: '#6B7280' },
  name: { fontSize: 20, fontWeight: '700', color: '#111827' },
  badgeRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  badge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeGreen: { backgroundColor: '#F0FDF4' },
  badgeText: { fontSize: 13, color: '#374151', fontWeight: '500' },
  badgeTextGreen: { color: '#15803D' },
  section: {},
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  placeholder: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  placeholderText: { color: '#9CA3AF', fontSize: 14 },
});
