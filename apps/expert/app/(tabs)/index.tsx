import { type Href, router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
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
import { useAuth } from '@/contexts/auth';
import { apiGet } from '@/lib/api';

const PRIMARY        = '#2563EB';
const PRIMARY_SOFT   = '#EFF6FF';
const TEXT_DARK      = '#111827';
const TEXT_MUTED     = '#6B7280';
const SURFACE        = '#FFFFFF';
const BG             = '#F9FAFB';

interface BookingListItem {
  id: string;
  visitDate: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  bookingType: 'FIELD_VISIT' | 'CALL';
  createdAt: string;
  farmer: { id: string; fullName: string; profilePicUrl: string | null };
}

const STATUS_META: Record<string, { color: string; label: string }> = {
  PENDING:   { color: '#F59E0B', label: 'Pending' },
  CONFIRMED: { color: PRIMARY,   label: 'Confirmed' },
  COMPLETED: { color: '#10B981', label: 'Completed' },
  CANCELLED: { color: '#EF4444', label: 'Cancelled' },
};

type FilterStatus = 'ALL' | 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

const FILTER_OPTIONS: { key: FilterStatus; label: string }[] = [
  { key: 'ALL',       label: 'All' },
  { key: 'PENDING',   label: 'Pending' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

function timeGreeting(): string {
  const h = new Date().getHours();
  if (h < 5)  return 'Good Night';
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  if (h < 21) return 'Good Evening';
  return 'Good Night';
}

function firstName(name?: string | null, email?: string | null): string {
  if (name)  return name.split(' ')[0] ?? name;
  if (email) return email.split('@')[0] ?? 'there';
  return 'there';
}

export default function DashboardScreen() {
  const { expert } = useAuth();
  const insets = useSafeAreaInsets();

  const [bookings, setBookings]     = useState<BookingListItem[]>([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [search, setSearch]         = useState('');
  const [query, setQuery]           = useState('');
  const [filter, setFilter]         = useState<FilterStatus>('PENDING');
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

  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const thisWeek = bookings.filter((b) => new Date(b.createdAt) >= oneWeekAgo);

  const filtered = thisWeek
    .filter((b) => filter === 'ALL' || b.status === filter)
    .filter((b) => !query || b.farmer.fullName.toLowerCase().includes(query))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const total     = thisWeek.length;
  const pending   = thisWeek.filter((b) => b.status === 'PENDING').length;
  const confirmed = thisWeek.filter((b) => b.status === 'CONFIRMED').length;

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
            <Avatar uri={expert?.profilePicUrl} name={expert?.fullName} size={48} />
            <View style={styles.heroText}>
              <Text style={styles.heroSub}>{timeGreeting()}</Text>
              <Text style={styles.heroTitle}>
                {expert?.fullName ?? expert?.email?.split('@')[0] ?? 'there'}
              </Text>
            </View>
            <Pressable style={styles.heroBtn} hitSlop={8} onPress={() => router.push('/help' as Href)}>
              <Ionicons name="help-circle-outline" size={22} color="#FFFFFF" />
            </Pressable>
          </View>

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
              <Pressable
                onPress={() => { setSearch(''); setQuery(''); }}
                hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={TEXT_MUTED} />
              </Pressable>
            )}
          </View>
        </View>

        {/* Stats */}
        {!loading && !error && (
          <View style={styles.statsRow}>
            <StatCard
              icon="calendar-outline"
              iconBg={PRIMARY_SOFT}
              iconColor={PRIMARY}
              value={total}
              label="Total"
            />
            <StatCard
              icon="time-outline"
              iconBg="#FEF3C7"
              iconColor="#F59E0B"
              value={pending}
              label="Pending"
            />
            <StatCard
              icon="checkmark-circle-outline"
              iconBg="#DCFCE7"
              iconColor="#16A34A"
              value={confirmed}
              label="Confirmed"
            />
          </View>
        )}

        {/* Profile chips */}
        {(expert?.qualification || expert?.domain || expert?.yearsOfExp) && (
          <View style={styles.chipRow}>
            {expert?.qualification ? (
              <View style={styles.chip}>
                <Ionicons name="school-outline" size={13} color={TEXT_MUTED} />
                <Text style={styles.chipText}>{expert.qualification}</Text>
              </View>
            ) : null}
            {expert?.domain ? (
              <View style={styles.chip}>
                <Ionicons name="briefcase-outline" size={13} color={TEXT_MUTED} />
                <Text style={styles.chipText}>{expert.domain}</Text>
              </View>
            ) : null}
            {expert?.yearsOfExp ? (
              <View style={[styles.chip, styles.chipBlue]}>
                <Text style={styles.chipTextBlue}>{expert.yearsOfExp} yrs exp</Text>
              </View>
            ) : null}
          </View>
        )}

        {/* Filter Bar */}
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

        {/* Bookings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            This Week{filtered.length > 0 ? ` (${filtered.length})` : ''}
          </Text>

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
              <Ionicons name="calendar-outline" size={28} color="#D1D5DB" />
              <Text style={styles.emptyText}>
                {query ? 'No bookings match your search' : 'No bookings this week'}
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

// Sub-components

function StatCard({
  icon, iconBg, iconColor, value, label,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconBg: string;
  iconColor: string;
  value: number;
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

function BookingCard({ item }: { item: BookingListItem }) {
  const meta = STATUS_META[item.status] ?? { color: TEXT_MUTED, label: item.status };
  const isFieldVisit = item.bookingType === 'FIELD_VISIT';
  const date = new Date(item.visitDate).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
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
            <Text style={styles.metaText}>{date}</Text>
          </View>
          <View style={styles.typeBadge}>
            <Ionicons
              name={isFieldVisit ? 'walk-outline' : 'call-outline'}
              size={11}
              color={isFieldVisit ? '#7C3AED' : '#0891B2'}
            />
            <Text style={[styles.typeText, { color: isFieldVisit ? '#7C3AED' : '#0891B2' }]}>
              {isFieldVisit ? 'Field Visit' : 'Phone Call'}
            </Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: meta.color + '20' }]}>
          <Text style={[styles.statusText, { color: meta.color }]}>{meta.label}</Text>
        </View>
      </View>
      {item.status === 'CONFIRMED' && item.bookingType === 'CALL' && (
        <Pressable
          style={styles.callBtn}
          onPress={(e) => {
            e.stopPropagation();
            void Linking.openURL('tel:+919103267625');
          }}>
          <Ionicons name="call" size={14} color="#FFFFFF" />
          <Text style={styles.callBtnText}>Call Now</Text>
        </Pressable>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: BG },
  scroll: { paddingBottom: 120 },

  // Hero
  hero: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroText: { flex: 1 },
  heroSub:  { fontSize: 13, color: '#BFDBFE' },
  heroTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  heroBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: SURFACE,
    borderRadius: 16, height: 48,
    paddingHorizontal: 14, marginTop: 18,
    shadowColor: '#000', shadowOpacity: 0.06,
    shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  searchInput: { flex: 1, fontSize: 14, color: TEXT_DARK },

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
  statValue: { fontSize: 14, fontWeight: '700', color: TEXT_DARK },
  statLabel: { fontSize: 10, color: TEXT_MUTED, textAlign: 'center' },

  // Profile chips
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, marginTop: 14 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
  },
  chipBlue: { backgroundColor: PRIMARY_SOFT },
  chipText: { fontSize: 13, color: TEXT_DARK, fontWeight: '500' },
  chipTextBlue: { fontSize: 13, color: PRIMARY, fontWeight: '600' },

  // Filter bar
  filterRow: {
    paddingHorizontal: 16, paddingVertical: 14, gap: 8,
    flexDirection: 'row',
  },
  filterPill: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: SURFACE,
  },
  filterPillActive: {
    backgroundColor: PRIMARY,
    borderColor: PRIMARY,
  },
  filterPillText: { fontSize: 13, fontWeight: '500', color: TEXT_MUTED },
  filterPillTextActive: { color: '#FFFFFF' },

  // Bookings section
  section: { paddingHorizontal: 16, marginTop: 4 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: TEXT_DARK, marginBottom: 12 },

  // States
  listState: { alignItems: 'center', justifyContent: 'center', padding: 28, gap: 10 },
  errorText: { color: '#EF4444', fontSize: 14, textAlign: 'center' },
  retryText: { color: PRIMARY, fontWeight: '600', fontSize: 14 },
  emptyText: { fontSize: 14, color: TEXT_MUTED, textAlign: 'center' },

  // Booking card
  card: {
    backgroundColor: SURFACE,
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000', shadowOpacity: 0.06,
    shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  cardRow:    { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardAvatar: { borderRadius: 14 },
  cardBody:   { flex: 1, gap: 4 },
  farmerName: { fontSize: 15, fontWeight: '700', color: TEXT_DARK },
  metaRow:    { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText:   { fontSize: 12, color: TEXT_MUTED },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, alignSelf: 'flex-start' },
  statusText:  { fontSize: 11, fontWeight: '600' },

  typeBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    marginTop: 4,
  },
  typeText: { fontSize: 11, fontWeight: '600' },

  callBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: '#10B981',
    borderRadius: 10, height: 36,
    marginTop: 10,
  },
  callBtnText: { fontSize: 13, fontWeight: '600', color: '#FFFFFF' },
});
