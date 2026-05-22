import { type Href, router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '@/components/ui/avatar';
import { apiGet } from '@/lib/api';

const PRIMARY        = '#2563EB';
const PRIMARY_SOFT   = '#EFF6FF';
const PRIMARY_BORDER = '#BFDBFE';
const TEXT_DARK      = '#111827';
const TEXT_MUTED     = '#6B7280';
const SURFACE        = '#FFFFFF';
const BG             = '#F9FAFB';

// ─── Types ────────────────────────────────────────────────────────────────────

interface BookingListItem {
  id: string;
  visitDate: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  bookingType: 'FIELD_VISIT' | 'CALL';
  paymentStatus: 'UNPAID' | 'PAID' | 'REFUNDED';
  amount: number;
  createdAt: string;
  farmer: { id: string; fullName: string; profilePicUrl: string | null };
}

type FilterStatus = 'ALL' | 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_META: Record<string, { color: string; label: string }> = {
  PENDING:   { color: '#F59E0B', label: 'Pending' },
  CONFIRMED: { color: PRIMARY,   label: 'Confirmed' },
  COMPLETED: { color: '#10B981', label: 'Completed' },
  CANCELLED: { color: '#EF4444', label: 'Cancelled' },
};

const FILTER_OPTIONS: { key: FilterStatus; label: string }[] = [
  { key: 'ALL',       label: 'All' },
  { key: 'PENDING',   label: 'Pending' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

function formatAmount(n: number): string {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000)   return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function BookingsScreen() {
  const insets = useSafeAreaInsets();

  const [bookings, setBookings]     = useState<BookingListItem[]>([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [search, setSearch]         = useState('');
  const [query, setQuery]           = useState('');
  const [filter, setFilter]         = useState<FilterStatus>('ALL');
  const debounceRef                 = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchBookings = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await apiGet<{ bookings: BookingListItem[] }>('/api/v1/bookings/expert');
      setBookings(data.bookings);
    } catch {
      setError('Failed to load bookings. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void fetchBookings(); }, [fetchBookings]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void fetchBookings(true);
  }, [fetchBookings]);

  const onSearchChange = (text: string) => {
    setSearch(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(
      () => setQuery(text.trim().toLowerCase()),
      300,
    );
  };

  const filtered = bookings
    .filter((b) => filter === 'ALL' || b.status === filter)
    .filter((b) => !query || b.farmer.fullName.toLowerCase().includes(query))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const completedPaid = bookings.filter((b) => b.paymentStatus === 'PAID');
  const totalRevenue  = completedPaid.reduce((s, b) => s + b.amount, 0);

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={PRIMARY} />
        }>

        {/* Hero */}
        <View style={[styles.hero, { paddingTop: insets.top + 16 }]}>
          <View style={styles.heroRow}>
            <View style={styles.heroIconWrap}>
              <Ionicons name="receipt-outline" size={22} color="#FFFFFF" />
            </View>
            <View style={styles.heroText}>
              <Text style={styles.heroTitle}>Booking History</Text>
              <Text style={styles.heroSub}>All your bookings in one place</Text>
            </View>
          </View>

          {/* Search */}
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={18} color={TEXT_MUTED} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by farmer name…"
              placeholderTextColor={TEXT_MUTED}
              value={search}
              onChangeText={onSearchChange}
            />
            {search.length > 0 && (
              <Pressable onPress={() => { setSearch(''); setQuery(''); }} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={TEXT_MUTED} />
              </Pressable>
            )}
          </View>
        </View>

        {/* Summary strip */}
        {!loading && !error && (
          <View style={styles.summaryStrip}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{bookings.length}</Text>
              <Text style={styles.summaryLabel}>Total</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{completedPaid.length}</Text>
              <Text style={styles.summaryLabel}>Completed</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: PRIMARY }]}>{formatAmount(totalRevenue)}</Text>
              <Text style={styles.summaryLabel}>Total Earned</Text>
            </View>
          </View>
        )}

        {/* Filter bar */}
        {!loading && !error && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}>
            {FILTER_OPTIONS.map((opt) => (
              <Pressable
                key={opt.key}
                style={[styles.filterPill, filter === opt.key && styles.filterPillActive]}
                onPress={() => setFilter(opt.key)}>
                <Text style={[styles.filterPillText, filter === opt.key && styles.filterPillTextActive]}>
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        {/* List */}
        <View style={styles.list}>
          {loading ? (
            <View style={styles.listState}>
              <ActivityIndicator color={PRIMARY} size="large" />
            </View>
          ) : error ? (
            <View style={styles.listState}>
              <Text style={styles.errorText}>{error}</Text>
              <Pressable onPress={() => fetchBookings()} hitSlop={6}>
                <Text style={styles.retryText}>Retry</Text>
              </Pressable>
            </View>
          ) : filtered.length === 0 ? (
            <View style={styles.listState}>
              <Ionicons name="receipt-outline" size={32} color="#D1D5DB" />
              <Text style={styles.emptyTitle}>
                {query ? 'No bookings match your search' : filter !== 'ALL' ? `No ${filter.toLowerCase()} bookings` : 'No bookings yet'}
              </Text>
              <Text style={styles.emptySubtitle}>
                Bookings from farmers will appear here.
              </Text>
            </View>
          ) : (
            filtered.map((item) => <BookingCard key={item.id} item={item} />)
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Booking Card ─────────────────────────────────────────────────────────────

function BookingCard({ item }: { item: BookingListItem }) {
  const meta         = STATUS_META[item.status] ?? { color: TEXT_MUTED, label: item.status };
  const isFieldVisit = item.bookingType === 'FIELD_VISIT';
  const isPaid       = item.paymentStatus === 'PAID';

  const visitDate = new Date(item.visitDate).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  return (
    <Pressable
      style={styles.card}
      onPress={() => router.push(`/booking-detail?bookingId=${item.id}` as Href)}>

      <View style={styles.cardRow}>
        <Avatar
          uri={item.farmer.profilePicUrl}
          name={item.farmer.fullName}
          size={52}
          style={styles.cardAvatar}
        />

        <View style={styles.cardBody}>
          <Text style={styles.farmerName}>{item.farmer.fullName}</Text>

          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={12} color={TEXT_MUTED} />
            <Text style={styles.metaText}>{visitDate}</Text>
          </View>

          <View style={styles.badgeRow}>
            {/* Booking type */}
            <View style={[styles.typePill, { backgroundColor: isFieldVisit ? '#EDE9FE' : '#E0F2FE' }]}>
              <Ionicons
                name={isFieldVisit ? 'walk-outline' : 'call-outline'}
                size={11}
                color={isFieldVisit ? '#7C3AED' : '#0284C7'}
              />
              <Text style={[styles.typePillText, { color: isFieldVisit ? '#7C3AED' : '#0284C7' }]}>
                {isFieldVisit ? 'Field Visit' : 'Phone Call'}
              </Text>
            </View>

            {/* Status */}
            <View style={[styles.statusPill, { backgroundColor: meta.color + '20' }]}>
              <Text style={[styles.statusPillText, { color: meta.color }]}>{meta.label}</Text>
            </View>
          </View>
        </View>

        {/* Amount — only when paid */}
        {isPaid && (
          <View style={styles.amountBox}>
            <Text style={styles.amountValue}>{formatAmount(item.amount)}</Text>
            <Text style={styles.amountLabel}>paid</Text>
          </View>
        )}
      </View>

      {/* "Tap for breakdown" hint on completed paid bookings */}
      {isPaid && item.status === 'COMPLETED' && (
        <View style={styles.breakdownHint}>
          <Ionicons name="receipt-outline" size={12} color={PRIMARY} />
          <Text style={styles.breakdownHintText}>Tap to see payment breakdown</Text>
          <Ionicons name="chevron-forward" size={12} color={PRIMARY} />
        </View>
      )}
    </Pressable>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: BG },
  scroll: { paddingBottom: 120 },

  // Hero
  hero: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  heroIconWrap: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  heroText:  { flex: 1 },
  heroTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  heroSub:   { fontSize: 13, color: '#BFDBFE' },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: SURFACE,
    borderRadius: 16, height: 48,
    paddingHorizontal: 14,
    shadowColor: '#000', shadowOpacity: 0.06,
    shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  searchInput: { flex: 1, fontSize: 14, color: TEXT_DARK },

  // Summary strip
  summaryStrip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: SURFACE,
    borderRadius: 16, marginHorizontal: 16, marginTop: 16,
    padding: 14,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  summaryItem:    { flex: 1, alignItems: 'center', gap: 2 },
  summaryDivider: { width: 1, height: 32, backgroundColor: '#E5E7EB' },
  summaryValue:   { fontSize: 16, fontWeight: '700', color: TEXT_DARK },
  summaryLabel:   { fontSize: 11, color: TEXT_MUTED },

  // Filter bar
  filterRow: { paddingHorizontal: 16, paddingVertical: 14, gap: 8 },
  filterPill: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: SURFACE,
  },
  filterPillActive:     { backgroundColor: PRIMARY, borderColor: PRIMARY },
  filterPillText:       { fontSize: 13, fontWeight: '500', color: TEXT_MUTED },
  filterPillTextActive: { color: '#FFFFFF' },

  // List
  list: { paddingHorizontal: 16, paddingTop: 4 },

  // States
  listState:    { alignItems: 'center', justifyContent: 'center', padding: 36, gap: 10 },
  errorText:    { color: '#EF4444', fontSize: 14, textAlign: 'center' },
  retryText:    { color: PRIMARY, fontWeight: '600', fontSize: 14 },
  emptyTitle:   { fontSize: 15, fontWeight: '600', color: '#374151', textAlign: 'center' },
  emptySubtitle:{ fontSize: 13, color: TEXT_MUTED, textAlign: 'center', lineHeight: 18 },

  // Card
  card: {
    backgroundColor: SURFACE,
    borderRadius: 18, padding: 14, marginBottom: 12,
    shadowColor: '#000', shadowOpacity: 0.06,
    shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  cardRow:    { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardAvatar: { borderRadius: 14 },
  cardBody:   { flex: 1, gap: 4 },
  farmerName: { fontSize: 15, fontWeight: '700', color: TEXT_DARK },
  metaRow:    { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText:   { fontSize: 12, color: TEXT_MUTED },
  badgeRow:   { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },

  typePill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12,
  },
  typePillText: { fontSize: 11, fontWeight: '600' },

  statusPill:     { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  statusPillText: { fontSize: 11, fontWeight: '600' },

  amountBox: { alignItems: 'flex-end', gap: 2, minWidth: 52 },
  amountValue: { fontSize: 15, fontWeight: '700', color: PRIMARY },
  amountLabel: { fontSize: 10, color: TEXT_MUTED },

  // Breakdown hint row
  breakdownHint: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    marginTop: 10, paddingTop: 10,
    borderTopWidth: 1, borderTopColor: '#F3F4F6',
  },
  breakdownHintText: { flex: 1, fontSize: 12, color: PRIMARY, fontWeight: '500' },
});
