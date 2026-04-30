import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import { apiGet, apiPost } from '@/lib/api';

// ─── Types ────────────────────────────────────────────────────────────────────

type Period = 'weekly' | 'monthly' | 'yearly';

interface EarningsSummary {
  totalEarnings: number;
  totalBookings: number;
  avgEarnings: number;
}

interface EarningsResponse {
  summary: EarningsSummary;
  chartData: { label: string; value: number }[];
}

interface PayoutItem {
  id: string;
  amount: number;
  status: 'REQUESTED' | 'PAID';
  note: string | null;
  createdAt: string;
  paidAt: string | null;
}

interface PayoutsResponse {
  payouts: PayoutItem[];
  balance: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const PERIODS: { key: Period; label: string }[] = [
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'yearly', label: 'Yearly' },
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function EarningsScreen() {
  const [period, setPeriod] = useState<Period>('monthly');
  const [earningsData, setEarningsData] = useState<EarningsResponse | null>(null);
  const [earningsLoading, setEarningsLoading] = useState(true);
  const [earningsError, setEarningsError] = useState<string | null>(null);

  const [payouts, setPayouts] = useState<PayoutItem[]>([]);
  const [balance, setBalance] = useState(0);
  const [payoutsLoading, setPayoutsLoading] = useState(true);

  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestAmount, setRequestAmount] = useState('');
  const [requestError, setRequestError] = useState<string | null>(null);
  const [requesting, setRequesting] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);

  const fetchEarnings = useCallback(async (p: Period) => {
    setEarningsLoading(true);
    setEarningsError(null);
    try {
      const result = await apiGet<EarningsResponse>(`/api/v1/experts/earnings?period=${p}`);
      setEarningsData(result);
    } catch {
      setEarningsError('Failed to load earnings. Please try again.');
    } finally {
      setEarningsLoading(false);
    }
  }, []);

  const fetchPayouts = useCallback(async () => {
    setPayoutsLoading(true);
    try {
      const result = await apiGet<PayoutsResponse>('/api/v1/payouts/my');
      setPayouts(result.payouts);
      setBalance(result.balance);
    } catch {
      // silent — balance stays 0, list stays empty
    } finally {
      setPayoutsLoading(false);
    }
  }, []);

  useEffect(() => { void fetchEarnings(period); }, [period, fetchEarnings]);
  useEffect(() => { void fetchPayouts(); }, [fetchPayouts]);

  async function handleRequestPayout() {
    const amt = Number(requestAmount);
    if (!Number.isInteger(amt) || amt <= 0) {
      setRequestError('Enter a valid positive amount.');
      return;
    }
    if (amt > balance) {
      setRequestError(`Amount cannot exceed available balance of ₹${balance}.`);
      return;
    }
    setRequesting(true);
    setRequestError(null);
    try {
      await apiPost('/api/v1/payouts', { amount: amt });
      setRequestAmount('');
      setShowRequestForm(false);
      setRequestSuccess(true);
      setTimeout(() => setRequestSuccess(false), 3000);
      void fetchPayouts();
    } catch (err: unknown) {
      setRequestError(err instanceof Error ? err.message : 'Request failed. Try again.');
    } finally {
      setRequesting(false);
    }
  }

  const barData = (earningsData?.chartData ?? []).map((b) => ({
    value: b.value,
    label: b.label,
    frontColor: '#16A34A',
    topLabelComponent:
      b.value > 0
        ? () => (
            <Text style={styles.barTopLabel}>
              ₹{b.value >= 1000 ? `${Math.round(b.value / 1000)}k` : b.value}
            </Text>
          )
        : undefined,
  }));

  const hasEarnings = (earningsData?.summary.totalEarnings ?? 0) > 0;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.screenTitle}>Earnings</Text>

          {/* Period chips */}
          <View style={styles.chipRow}>
            {PERIODS.map(({ key, label }) => (
              <Pressable
                key={key}
                style={[styles.chip, period === key && styles.chipActive]}
                onPress={() => setPeriod(key)}>
                <Text style={[styles.chipText, period === key && styles.chipTextActive]}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Earnings section */}
          {earningsLoading ? (
            <View style={styles.centered}>
              <ActivityIndicator color="#16A34A" size="large" />
            </View>
          ) : earningsError ? (
            <View style={styles.centered}>
              <Text style={styles.errorText}>{earningsError}</Text>
              <Pressable onPress={() => fetchEarnings(period)} style={styles.retryBtn}>
                <Text style={styles.retryText}>Retry</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <View style={styles.summaryRow}>
                <View style={[styles.summaryCard, styles.summaryCardPrimary]}>
                  <Text style={styles.summaryLabelLight}>Total Earned</Text>
                  <Text style={styles.summaryValueLight}>₹{earningsData?.summary.totalEarnings ?? 0}</Text>
                </View>
                <View style={styles.summaryCard}>
                  <Text style={styles.summaryLabel}>Bookings</Text>
                  <Text style={styles.summaryValue}>{earningsData?.summary.totalBookings ?? 0}</Text>
                </View>
                <View style={styles.summaryCard}>
                  <Text style={styles.summaryLabel}>Avg/Booking</Text>
                  <Text style={styles.summaryValue}>₹{earningsData?.summary.avgEarnings ?? 0}</Text>
                </View>
              </View>

              {!hasEarnings ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyTitle}>No earnings yet</Text>
                  <Text style={styles.emptySubtitle}>
                    Completed, paid bookings in this period will appear here.
                  </Text>
                </View>
              ) : (
                <View style={styles.chartCard}>
                  <Text style={styles.chartTitle}>
                    {period === 'weekly' ? 'This Week' : period === 'monthly' ? 'This Month' : 'This Year'}
                  </Text>
                  <BarChart
                    data={barData}
                    barWidth={period === 'yearly' ? 18 : 28}
                    spacing={period === 'yearly' ? 10 : 16}
                    roundedTop
                    hideRules
                    xAxisLabelTextStyle={styles.axisLabel}
                    yAxisTextStyle={styles.axisLabel}
                    noOfSections={4}
                    maxValue={Math.max(...barData.map((b) => b.value), 1)}
                    isAnimated
                    animationDuration={400}
                    barBorderRadius={4}
                    yAxisThickness={0}
                    xAxisThickness={1}
                    xAxisColor="#E5E7EB"
                    width={320}
                    height={200}
                  />
                </View>
              )}
            </>
          )}

          {/* ── Balance & Payout ── */}
          <View style={styles.sectionDivider} />

          {payoutsLoading ? (
            <View style={styles.centered}>
              <ActivityIndicator color="#16A34A" size="small" />
            </View>
          ) : (
            <>
              {/* Balance card */}
              <View style={styles.balanceCard}>
                <View style={styles.balanceLeft}>
                  <Text style={styles.balanceLabel}>Available Balance</Text>
                  <Text style={styles.balanceValue}>₹{balance}</Text>
                </View>
                <Pressable
                  style={[styles.payoutBtn, balance === 0 && styles.payoutBtnDisabled]}
                  disabled={balance === 0}
                  onPress={() => {
                    setShowRequestForm((v) => !v);
                    setRequestError(null);
                    setRequestAmount('');
                  }}>
                  <Text style={styles.payoutBtnText}>
                    {showRequestForm ? 'Cancel' : 'Request Payout'}
                  </Text>
                </Pressable>
              </View>

              {requestSuccess && (
                <View style={styles.successBanner}>
                  <Text style={styles.successText}>Payout request submitted!</Text>
                </View>
              )}

              {/* Request form */}
              {showRequestForm && (
                <View style={styles.requestForm}>
                  <Text style={styles.formLabel}>Amount (₹)</Text>
                  <TextInput
                    style={styles.amountInput}
                    value={requestAmount}
                    onChangeText={(v) => {
                      setRequestAmount(v);
                      setRequestError(null);
                    }}
                    keyboardType="numeric"
                    placeholder={`Max ₹${balance}`}
                    placeholderTextColor="#9CA3AF"
                  />
                  {requestError && <Text style={styles.requestErrorText}>{requestError}</Text>}
                  <Pressable
                    style={[styles.submitBtn, requesting && styles.submitBtnDisabled]}
                    onPress={handleRequestPayout}
                    disabled={requesting}>
                    <Text style={styles.submitBtnText}>
                      {requesting ? 'Submitting…' : 'Submit Request'}
                    </Text>
                  </Pressable>
                </View>
              )}

              {/* Payout history */}
              <Text style={styles.historyTitle}>Payout History</Text>
              {payouts.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyTitle}>No payout requests yet</Text>
                  <Text style={styles.emptySubtitle}>Your payout requests will appear here.</Text>
                </View>
              ) : (
                payouts.map((p) => (
                  <View key={p.id} style={styles.payoutRow}>
                    <View style={styles.payoutRowLeft}>
                      <Text style={styles.payoutAmount}>₹{p.amount}</Text>
                      <Text style={styles.payoutDate}>{formatDate(p.createdAt)}</Text>
                      {p.note ? <Text style={styles.payoutNote}>Ref: {p.note}</Text> : null}
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        p.status === 'PAID' ? styles.statusBadgePaid : styles.statusBadgeRequested,
                      ]}>
                      <Text
                        style={[
                          styles.statusBadgeText,
                          p.status === 'PAID' ? styles.statusTextPaid : styles.statusTextRequested,
                        ]}>
                        {p.status === 'PAID' ? 'Paid' : 'Requested'}
                      </Text>
                    </View>
                  </View>
                ))
              )}
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  container: { padding: 20 },

  screenTitle: { fontSize: 26, fontWeight: '700', color: '#111827', marginBottom: 16 },

  chipRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  chipActive: { backgroundColor: '#16A34A', borderColor: '#16A34A' },
  chipText: { fontSize: 14, fontWeight: '500', color: '#6B7280' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '600' },

  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  summaryCardPrimary: { backgroundColor: '#16A34A', borderColor: '#16A34A' },
  summaryLabel: { fontSize: 11, color: '#6B7280', fontWeight: '500', marginBottom: 6, textAlign: 'center' },
  summaryLabelLight: { fontSize: 11, color: 'rgba(255,255,255,0.8)', fontWeight: '500', marginBottom: 6, textAlign: 'center' },
  summaryValue: { fontSize: 18, fontWeight: '700', color: '#111827' },
  summaryValueLight: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },

  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  chartTitle: { fontSize: 15, fontWeight: '600', color: '#111827', marginBottom: 16 },
  axisLabel: { fontSize: 10, color: '#9CA3AF' },
  barTopLabel: { fontSize: 9, color: '#6B7280', marginBottom: 2 },

  centered: { alignItems: 'center', paddingVertical: 40 },
  errorText: { color: '#EF4444', fontSize: 14, textAlign: 'center', marginBottom: 10 },
  retryBtn: { paddingHorizontal: 24, paddingVertical: 10 },
  retryText: { color: '#16A34A', fontWeight: '600', fontSize: 14 },

  emptyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 6 },
  emptySubtitle: { fontSize: 13, color: '#9CA3AF', textAlign: 'center', lineHeight: 18 },

  sectionDivider: { height: 1, backgroundColor: '#E5E7EB', marginVertical: 24 },

  // Balance card
  balanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  balanceLeft: { gap: 4 },
  balanceLabel: { fontSize: 12, color: '#6B7280', fontWeight: '500' },
  balanceValue: { fontSize: 22, fontWeight: '700', color: '#111827' },
  payoutBtn: {
    backgroundColor: '#16A34A',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
  },
  payoutBtnDisabled: { backgroundColor: '#D1D5DB' },
  payoutBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },

  successBanner: {
    backgroundColor: '#DCFCE7',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  successText: { color: '#16A34A', fontWeight: '600', fontSize: 13 },

  // Request form
  requestForm: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  formLabel: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8 },
  amountInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#111827',
    marginBottom: 8,
  },
  requestErrorText: { fontSize: 12, color: '#EF4444', marginBottom: 8 },
  submitBtn: {
    backgroundColor: '#16A34A',
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },

  // Payout history
  historyTitle: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 12 },
  payoutRow: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 8,
  },
  payoutRowLeft: { gap: 2 },
  payoutAmount: { fontSize: 16, fontWeight: '700', color: '#111827' },
  payoutDate: { fontSize: 12, color: '#6B7280' },
  payoutNote: { fontSize: 11, color: '#9CA3AF' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusBadgePaid: { backgroundColor: '#DCFCE7' },
  statusBadgeRequested: { backgroundColor: '#FEF3C7' },
  statusBadgeText: { fontSize: 12, fontWeight: '600' },
  statusTextPaid: { color: '#16A34A' },
  statusTextRequested: { color: '#D97706' },
});
