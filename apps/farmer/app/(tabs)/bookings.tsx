import { type Href, router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Avatar } from '@/components/ui/avatar';
import { apiGet } from '@/lib/api';

interface BookingListItem {
  id: string;
  visitDate: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  bookingType: 'FIELD_VISIT' | 'CALL';
  createdAt: string;
  expert: { id: string; fullName: string; domain: string; profilePicUrl: string | null };
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#F59E0B',
  CONFIRMED: '#16A34A',
  CANCELLED: '#EF4444',
};

export default function BookingsScreen() {
  const [bookings, setBookings] = useState<BookingListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<{ bookings: BookingListItem[] }>('/api/v1/bookings/farmer');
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
          <Avatar uri={item.expert.profilePicUrl} name={item.expert.fullName} size={44} />
          <View style={styles.cardInfo}>
            <Text style={styles.expertName}>{item.expert.fullName}</Text>
            <Text style={styles.domain}>{item.expert.domain}</Text>
            <View style={[styles.typeBadge, item.bookingType === 'CALL' ? styles.typeBadgeCall : styles.typeBadgeVisit]}>
              <Text style={styles.typeBadgeText}>{item.bookingType === 'CALL' ? 'Call' : 'Field Visit'}</Text>
            </View>
            <Text style={styles.visitDate}>{item.bookingType === 'CALL' ? 'Date:' : 'Visit:'} {date}</Text>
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
      <View style={styles.header}>
        <Text style={styles.title}>My Bookings</Text>
      </View>
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator color="#16A34A" size="large" />
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={fetchBookings} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : bookings.length === 0 ? (
        <View style={styles.centered}>
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No bookings yet</Text>
            <Text style={styles.emptySubtitle}>Browse experts and book a visit</Text>
          </View>
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id}
          renderItem={renderBooking}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  title: { fontSize: 22, fontWeight: '700', color: '#111827' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  list: { padding: 16, gap: 10 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardInfo: { flex: 1 },
  expertName: { fontSize: 15, fontWeight: '600', color: '#111827', marginBottom: 2 },
  domain: { fontSize: 12, color: '#16A34A', fontWeight: '500', marginBottom: 2 },
  typeBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, marginBottom: 2 },
  typeBadgeCall: { backgroundColor: '#EFF6FF' },
  typeBadgeVisit: { backgroundColor: '#F0FDF4' },
  typeBadgeText: { fontSize: 11, fontWeight: '600', color: '#374151' },
  visitDate: { fontSize: 13, color: '#6B7280' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 12, fontWeight: '600' },
  errorText: { color: '#EF4444', fontSize: 14, textAlign: 'center', marginBottom: 8 },
  retryBtn: { paddingHorizontal: 20, paddingVertical: 8 },
  retryText: { color: '#16A34A', fontWeight: '600', fontSize: 14 },
  empty: { alignItems: 'center', gap: 6 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#374151' },
  emptySubtitle: { fontSize: 14, color: '#9CA3AF' },
});
