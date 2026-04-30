import { Ionicons } from '@expo/vector-icons';
import { type Href, router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/ui/avatar';
import { apiGet } from '@/lib/api';

const PRIMARY = '#16A34A';
const PRIMARY_DARK = '#15803D';
const PRIMARY_SOFT = '#F0FDF4';
const TEXT_DARK = '#111827';
const TEXT_MUTED = '#6B7280';
const SURFACE = '#FFFFFF';
const BG = '#F9FAFB';

type BookingStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
type FilterKey = BookingStatus | 'ALL';

const STATUS_COLOR: Record<BookingStatus, string> = {
  PENDING: '#F59E0B',
  CONFIRMED: '#0284C7',
  COMPLETED: PRIMARY,
  CANCELLED: '#EF4444',
};

const STATUS_LABEL: Record<BookingStatus, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

const EMPTY_MESSAGE: Record<FilterKey, { title: string; subtitle: string }> = {
  ALL: { title: 'No bookings yet', subtitle: 'Browse experts and book a consultation' },
  PENDING: { title: 'No pending bookings', subtitle: 'All your requests have been reviewed' },
  CONFIRMED: { title: 'No confirmed bookings', subtitle: 'Accepted bookings will appear here' },
  COMPLETED: { title: 'No completed bookings', subtitle: 'Finished consultations will appear here' },
  CANCELLED: { title: 'No cancelled bookings', subtitle: 'Cancelled requests will appear here' },
};

interface BookingListItem {
  id: string;
  visitDate: string;
  status: BookingStatus;
  bookingType: 'FIELD_VISIT' | 'CALL';
  createdAt: string;
  expert: { id: string; fullName: string; domain: string; profilePicUrl: string | null };
}

export default function BookingsScreen() {
  const insets = useSafeAreaInsets();
  const [bookings, setBookings] = useState<BookingListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterKey>('ALL');

  const fetchBookings = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else {
      setLoading(true);
      setError(null);
    }
    try {
      const data = await apiGet<{ bookings: BookingListItem[] }>('/api/v1/bookings/farmer');
      setBookings(data.bookings);
    } catch {
      setError('Failed to load bookings. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchBookings();
  }, [fetchBookings]);

  const filtered =
    activeFilter === 'ALL' ? bookings : bookings.filter((b) => b.status === activeFilter);

  const counts = FILTERS.reduce<Record<FilterKey, number>>(
    (acc, f) => {
      acc[f.key] =
        f.key === 'ALL' ? bookings.length : bookings.filter((b) => b.status === f.key).length;
      return acc;
    },
    {} as Record<FilterKey, number>,
  );

  const pendingCount = counts['PENDING'] ?? 0;
  const emptyMsg = EMPTY_MESSAGE[activeFilter];

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      {/* Hero */}
      <View style={[styles.hero, { paddingTop: insets.top + 16 }]}>
        <View style={styles.heroRow}>
          <View>
            <Text style={styles.heroTitle}>My Bookings</Text>
            <Text style={styles.heroSubtitle}>
              {loading
                ? 'Loading…'
                : `${bookings.length} total booking${bookings.length !== 1 ? 's' : ''}`}
            </Text>
          </View>
          {pendingCount > 0 ? (
            <View style={styles.pendingBadge}>
              <Ionicons name="time-outline" size={13} color="#FFFFFF" />
              <Text style={styles.pendingBadgeText}>{pendingCount} pending</Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Filter strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={styles.filterBarContent}>
        {FILTERS.map((f) => {
          const active = activeFilter === f.key;
          const count = counts[f.key] ?? 0;
          return (
            <Pressable
              key={f.key}
              onPress={() => setActiveFilter(f.key)}
              style={[styles.filterChip, active && styles.filterChipActive]}>
              <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                {f.label}
              </Text>
              {count > 0 ? (
                <View style={[styles.filterBadge, active && styles.filterBadgeActive]}>
                  <Text style={[styles.filterBadgeText, active && styles.filterBadgeTextActive]}>
                    {count}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Content */}
      {loading ? (
        <View style={styles.listState}>
          <ActivityIndicator color={PRIMARY} size="large" />
        </View>
      ) : error ? (
        <View style={styles.listState}>
          <Ionicons name="alert-circle-outline" size={28} color="#D1D5DB" />
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => fetchBookings()} hitSlop={6}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.listState}>
          <Ionicons name="calendar-outline" size={28} color="#D1D5DB" />
          <Text style={styles.emptyTitle}>{emptyMsg.title}</Text>
          <Text style={styles.emptySubtitle}>{emptyMsg.subtitle}</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchBookings(true)}
              tintColor={PRIMARY}
            />
          }>
          {filtered.map((item) => (
            <BookingCard key={item.id} item={item} />
          ))}
          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function BookingCard({ item }: { item: BookingListItem }) {
  const date = new Date(item.visitDate).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const color = STATUS_COLOR[item.status];
  const statusLabel = STATUS_LABEL[item.status];
  const isCall = item.bookingType === 'CALL';

  return (
    <Pressable
      style={styles.card}
      onPress={() => router.push(`/booking-detail?bookingId=${item.id}` as Href)}>
      <View style={styles.cardRow}>
        <Avatar
          uri={item.expert.profilePicUrl}
          name={item.expert.fullName}
          size={56}
          style={styles.cardAvatar}
        />
        <View style={styles.cardBody}>
          <Text style={styles.expertName} numberOfLines={1}>
            {item.expert.fullName}
          </Text>
          <View style={styles.badgeRow}>
            <View style={styles.domainBadge}>
              <Text style={styles.domainBadgeText}>{item.expert.domain}</Text>
            </View>
            <View style={[styles.typeBadge, isCall ? styles.typeBadgeCall : styles.typeBadgeVisit]}>
              <Ionicons
                name={isCall ? 'call-outline' : 'walk-outline'}
                size={11}
                color={isCall ? '#0284C7' : PRIMARY_DARK}
              />
              <Text
                style={[
                  styles.typeBadgeText,
                  isCall ? styles.typeBadgeCallText : styles.typeBadgeVisitText,
                ]}>
                {isCall ? 'Call' : 'Field Visit'}
              </Text>
            </View>
          </View>
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={12} color={TEXT_MUTED} />
            <Text style={styles.dateText}>{date}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: color + '20' }]}>
          <Text style={[styles.statusText, { color }]}>{statusLabel}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },

  // Hero
  hero: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heroRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroTitle: { fontSize: 22, fontWeight: '700', color: '#FFFFFF' },
  heroSubtitle: { fontSize: 13, color: '#DCFCE7', marginTop: 2 },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  pendingBadgeText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },

  // Filter strip
  filterBar: {
    flexGrow: 0,
    flexShrink: 0,
    backgroundColor: SURFACE,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  filterBarContent: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: SURFACE,
    flexShrink: 0,
  },
  filterChipActive: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  filterChipText: { fontSize: 13, fontWeight: '600', color: TEXT_DARK },
  filterChipTextActive: { color: '#FFFFFF' },
  filterBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  filterBadgeActive: { backgroundColor: 'rgba(255,255,255,0.30)' },
  filterBadgeText: { fontSize: 10, fontWeight: '700', color: TEXT_MUTED },
  filterBadgeTextActive: { color: '#FFFFFF' },

  // States
  listState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 10 },
  errorText: { fontSize: 14, color: '#EF4444', textAlign: 'center' },
  retryText: { fontSize: 14, fontWeight: '600', color: PRIMARY },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#374151' },
  emptySubtitle: { fontSize: 14, color: TEXT_MUTED, textAlign: 'center' },

  // Scroll
  list: { flex: 1 },
  scroll: { paddingTop: 16, paddingHorizontal: 16, paddingBottom: 120, gap: 12 },

  // Card
  card: {
    backgroundColor: SURFACE,
    borderRadius: 18,
    padding: 14,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardAvatar: { borderRadius: 14 },
  cardBody: { flex: 1, gap: 5 },
  expertName: { fontSize: 15, fontWeight: '700', color: TEXT_DARK },

  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  domainBadge: {
    backgroundColor: PRIMARY_SOFT,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  domainBadgeText: { fontSize: 11, fontWeight: '600', color: PRIMARY_DARK },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  typeBadgeCall: { backgroundColor: '#E0F2FE' },
  typeBadgeVisit: { backgroundColor: PRIMARY_SOFT },
  typeBadgeText: { fontSize: 11, fontWeight: '600' },
  typeBadgeCallText: { color: '#0284C7' },
  typeBadgeVisitText: { color: PRIMARY_DARK },

  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dateText: { fontSize: 12, color: TEXT_MUTED, fontWeight: '500' },

  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  statusText: { fontSize: 12, fontWeight: '700' },
});
