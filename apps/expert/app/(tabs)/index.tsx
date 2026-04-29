import { type Href, router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Avatar } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/auth';
import { apiGet } from '@/lib/api';

interface BookingListItem {
  id: string;
  visitDate: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  createdAt: string;
  farmer: { id: string; fullName: string; profilePicUrl: string | null };
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#F59E0B',
  CONFIRMED: '#16A34A',
  CANCELLED: '#EF4444',
};

export default function DashboardScreen() {
  const { expert } = useAuth();
  const [bookings, setBookings] = useState<BookingListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<{ bookings: BookingListItem[] }>('/api/v1/bookings/expert');
      setBookings(data.bookings);
    } catch {
      setError('Failed to load bookings. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBookings();
  }, [fetchBookings]);

  const renderBooking = ({ item }: { item: BookingListItem }) => {
    const date = new Date(item.visitDate).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const color = STATUS_COLORS[item.status] ?? '#6B7280';
    return (
      <Pressable
        style={styles.card}
        onPress={() => router.push(`/booking-detail?bookingId=${item.id}` as Href)}>
        <View style={styles.cardRow}>
          <Avatar uri={item.farmer.profilePicUrl} name={item.farmer.fullName} size={44} />
          <View style={styles.cardInfo}>
            <Text style={styles.farmerName}>{item.farmer.fullName}</Text>
            <Text style={styles.visitDate}>Visit: {date}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: color + '20' }]}>
            <Text style={[styles.statusText, { color }]}>
              {item.status.charAt(0) + item.status.slice(1).toLowerCase()}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  };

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
          <Text style={styles.sectionTitle}>Your Bookings</Text>
          {loading ? (
            <View style={styles.centered}>
              <ActivityIndicator color="#16A34A" />
            </View>
          ) : error ? (
            <View style={styles.centered}>
              <Text style={styles.errorText}>{error}</Text>
              <Pressable onPress={fetchBookings} style={styles.retryBtn}>
                <Text style={styles.retryText}>Retry</Text>
              </Pressable>
            </View>
          ) : bookings.length === 0 ? (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderText}>No bookings yet</Text>
            </View>
          ) : (
            <FlatList
              data={bookings}
              keyExtractor={(item) => item.id}
              renderItem={renderBooking}
              scrollEnabled={false}
            />
          )}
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
  centered: { alignItems: 'center', paddingVertical: 16 },
  errorText: { color: '#EF4444', fontSize: 14, textAlign: 'center', marginBottom: 8 },
  retryBtn: { paddingHorizontal: 20, paddingVertical: 8 },
  retryText: { color: '#16A34A', fontWeight: '600', fontSize: 14 },
  placeholder: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  placeholderText: { color: '#9CA3AF', fontSize: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardInfo: { flex: 1 },
  farmerName: { fontSize: 15, fontWeight: '600', color: '#111827', marginBottom: 2 },
  visitDate: { fontSize: 13, color: '#6B7280' },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: { fontSize: 12, fontWeight: '600' },
});
