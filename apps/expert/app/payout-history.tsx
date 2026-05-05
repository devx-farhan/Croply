import { Stack, router } from 'expo-router';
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
import { Ionicons } from '@expo/vector-icons';
import { apiGet } from '@/lib/api';

const PRIMARY      = '#2563EB';
const TEXT_DARK    = '#111827';
const TEXT_MUTED   = '#6B7280';
const SURFACE      = '#FFFFFF';
const BG           = '#F9FAFB';

interface PayoutItem {
  id: string;
  amount: number;
  status: 'REQUESTED' | 'PAID';
  note: string | null;
  createdAt: string;
  paidAt: string | null;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

export default function PayoutHistoryScreen() {
  const insets = useSafeAreaInsets();

  const [payouts, setPayouts]     = useState<PayoutItem[]>([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]         = useState<string | null>(null);

  const fetchPayouts = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const result = await apiGet<{ payouts: PayoutItem[] }>('/api/v1/payouts/my');
      const sorted = [...result.payouts].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      setPayouts(sorted);
    } catch {
      setError('Failed to load payout history. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void fetchPayouts(); }, [fetchPayouts]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void fetchPayouts(true);
  }, [fetchPayouts]);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>

        {/* Hero */}
        <View style={[styles.hero, { paddingTop: insets.top + 16 }]}>
          <View style={styles.heroRow}>
            <Pressable style={styles.backBtn} hitSlop={8} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
            </Pressable>
            <View style={styles.heroText}>
              <Text style={styles.heroTitle}>Payout History</Text>
              <Text style={styles.heroSub}>All your payout requests</Text>
            </View>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={PRIMARY} />
          }>

          {loading ? (
            <View style={styles.listState}>
              <ActivityIndicator color={PRIMARY} size="large" />
            </View>
          ) : error ? (
            <View style={styles.listState}>
              <Text style={styles.errorText}>{error}</Text>
              <Pressable onPress={() => fetchPayouts()} hitSlop={6}>
                <Text style={styles.retryText}>Retry</Text>
              </Pressable>
            </View>
          ) : payouts.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="receipt-outline" size={32} color="#D1D5DB" />
              <Text style={styles.emptyTitle}>No payout requests yet</Text>
              <Text style={styles.emptySubtitle}>
                Your payout requests will appear here once you submit one.
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {payouts.map((item) => (
                <PayoutRow key={item.id} item={item} />
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function PayoutRow({ item }: { item: PayoutItem }) {
  const isPaid  = item.status === 'PAID';
  const color   = isPaid ? PRIMARY : '#F59E0B';
  const label   = isPaid ? 'Paid' : 'Requested';
  const iconBg  = isPaid ? '#EFF6FF' : '#FEF3C7';

  return (
    <View style={styles.card}>
      <View style={styles.cardRow}>
        <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
          <Ionicons
            name={isPaid ? 'checkmark-circle-outline' : 'time-outline'}
            size={22}
            color={color}
          />
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.amount}>₹{item.amount}</Text>
          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={12} color={TEXT_MUTED} />
            <Text style={styles.metaText}>{formatDate(item.createdAt)}</Text>
            {item.paidAt && (
              <>
                <Text style={styles.metaDot}>·</Text>
                <Ionicons name="checkmark-outline" size={12} color={TEXT_MUTED} />
                <Text style={styles.metaText}>Paid {formatDate(item.paidAt)}</Text>
              </>
            )}
          </View>
          {item.note ? (
            <Text style={styles.note}>{item.note}</Text>
          ) : null}
        </View>
        <View style={[styles.badge, { backgroundColor: color + '20' }]}>
          <Text style={[styles.badgeText, { color }]}>{label}</Text>
        </View>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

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
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  heroText:  { flex: 1 },
  heroTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  heroSub:   { fontSize: 13, color: '#BFDBFE' },

  // List
  scroll: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 40 },
  list:   { gap: 12 },

  // States
  listState: { alignItems: 'center', justifyContent: 'center', padding: 48, gap: 10 },
  errorText: { color: '#EF4444', fontSize: 14, textAlign: 'center' },
  retryText: { color: PRIMARY, fontWeight: '600', fontSize: 14 },

  // Empty
  emptyCard: {
    backgroundColor: SURFACE,
    borderRadius: 16, padding: 40,
    alignItems: 'center', gap: 10,
    marginTop: 12,
    borderWidth: 1, borderColor: '#E5E7EB', borderStyle: 'dashed',
  },
  emptyTitle:    { fontSize: 15, fontWeight: '600', color: '#374151' },
  emptySubtitle: { fontSize: 13, color: TEXT_MUTED, textAlign: 'center', lineHeight: 19 },

  // Card
  card: {
    backgroundColor: SURFACE,
    borderRadius: 16, padding: 14,
    shadowColor: '#000', shadowOpacity: 0.05,
    shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  cardRow:  { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconWrap: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
  },
  cardBody: { flex: 1, gap: 4 },
  amount:   { fontSize: 16, fontWeight: '700', color: TEXT_DARK },
  metaRow:  { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: TEXT_MUTED },
  metaDot:  { fontSize: 12, color: TEXT_MUTED },
  note:     { fontSize: 12, color: TEXT_MUTED, fontStyle: 'italic' },
  badge:    { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  badgeText:{ fontSize: 11, fontWeight: '600' },
});
