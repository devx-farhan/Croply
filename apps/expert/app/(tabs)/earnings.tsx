import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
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
import { BarChart } from 'react-native-gifted-charts';
import { type Href, router } from 'expo-router';
import { apiGet, apiPost } from '@/lib/api';

const PRIMARY        = '#2563EB';
const PRIMARY_DARK   = '#1D4ED8';
const PRIMARY_SOFT   = '#EFF6FF';
const PRIMARY_BORDER = '#BFDBFE';
const TEXT_DARK      = '#111827';
const TEXT_MUTED     = '#6B7280';
const SURFACE        = '#FFFFFF';
const BG             = '#F9FAFB';

const SCREEN_WIDTH = Dimensions.get('window').width;

// ─── Types ────────────────────────────────────────────────────────────────────

type Period = 'weekly' | 'monthly' | 'yearly';

interface EarningsSummary {
  grossEarnings: number;
  totalCommission: number;
  netEarnings: number;
  totalBookings: number;
  avgNetEarnings: number;
}

interface EarningsResponse {
  summary: EarningsSummary;
  chartData: { label: string; value: number }[];
}

interface CommissionRates {
  callCommission: number;
  fieldVisitCommission: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const PERIODS: { key: Period; label: string }[] = [
  { key: 'weekly',  label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'yearly',  label: 'Yearly' },
];

const PERIOD_LABEL: Record<Period, string> = {
  weekly:  'This Week',
  monthly: 'This Month',
  yearly:  'This Year',
};

function formatAmount(n: number): string {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000)   return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function EarningsScreen() {
  const insets = useSafeAreaInsets();

  const [period, setPeriod]                   = useState<Period>('monthly');
  const [earningsData, setEarningsData]       = useState<EarningsResponse | null>(null);
  const [earningsLoading, setEarningsLoading] = useState(true);
  const [earningsError, setEarningsError]     = useState<string | null>(null);

  const [balance, setBalance]               = useState(0);
  const [balanceLoading, setBalanceLoading] = useState(true);
  const [refreshing, setRefreshing]         = useState(false);

  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestAmount, setRequestAmount]     = useState('');
  const [requestError, setRequestError]       = useState<string | null>(null);
  const [requesting, setRequesting]           = useState(false);
  const [requestSuccess, setRequestSuccess]   = useState(false);

  const [hasBankDetails, setHasBankDetails]   = useState<boolean | null>(null);
  const [showBankWarning, setShowBankWarning] = useState(false);

  const [commissionRates, setCommissionRates] = useState<CommissionRates>({ callCommission: 0.20, fieldVisitCommission: 0.18 });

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

  const fetchBalance = useCallback(async (silent = false) => {
    if (!silent) setBalanceLoading(true);
    try {
      const [payoutsResult, profileResult] = await Promise.all([
        apiGet<{ balance: number }>('/api/v1/payouts/my'),
        apiGet<{ expert: { accountNumber: string | null; ifscCode: string | null; accountName: string | null } }>('/api/v1/experts/me'),
      ]);
      setBalance(payoutsResult.balance);
      const { accountNumber, ifscCode, accountName } = profileResult.expert;
      setHasBankDetails(Boolean(accountNumber && ifscCode && accountName));
      setShowBankWarning(false);
    } catch {
      // silent — balance stays 0
    } finally {
      setBalanceLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void fetchEarnings(period); }, [period, fetchEarnings]);
  useEffect(() => { void fetchBalance(); }, [fetchBalance]);
  useEffect(() => {
    apiGet<CommissionRates>('/api/v1/experts/commission-rates')
      .then(setCommissionRates)
      .catch(() => {/* use defaults */});
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void fetchEarnings(period);
    void fetchBalance(true);
  }, [period, fetchEarnings, fetchBalance]);

  const handleRequestPayout = async () => {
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
      void fetchBalance(true);
    } catch (err: unknown) {
      setRequestError(err instanceof Error ? err.message : 'Request failed. Try again.');
    } finally {
      setRequesting(false);
    }
  };

  const barData = (earningsData?.chartData ?? []).map((b) => ({
    value: b.value,
    label: b.label,
    frontColor: PRIMARY,
    topLabelComponent:
      b.value > 0
        ? () => <Text style={styles.barTopLabel}>{formatAmount(b.value)}</Text>
        : undefined,
  }));

  const hasEarnings = (earningsData?.summary.netEarnings ?? 0) > 0;
  const chartWidth  = SCREEN_WIDTH - 64;

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={PRIMARY} />
          }>

          {/* Hero */}
          <View style={[styles.hero, { paddingTop: insets.top + 16 }]}>
            <View style={styles.heroRow}>
              <View style={styles.heroIconWrap}>
                <Ionicons name="wallet-outline" size={22} color="#FFFFFF" />
              </View>
              <View style={styles.heroText}>
                <Text style={styles.heroTitle}>Earnings</Text>
                <Text style={styles.heroSub}>{PERIOD_LABEL[period]} overview</Text>
              </View>
              <Pressable
                style={styles.historyBtn}
                hitSlop={8}
                onPress={() => router.push('/payout-history' as Href)}>
                <Ionicons name="receipt-outline" size={20} color="#FFFFFF" />
              </Pressable>
            </View>

            <View style={styles.periodRow}>
              {PERIODS.map(({ key, label }) => (
                <Pressable
                  key={key}
                  style={[styles.periodChip, period === key && styles.periodChipActive]}
                  onPress={() => setPeriod(key)}
                  hitSlop={6}>
                  <Text style={[styles.periodChipText, period === key && styles.periodChipTextActive]}>
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Balance card */}
          {balanceLoading ? (
            <View style={styles.listState}>
              <ActivityIndicator color={PRIMARY} size="small" />
            </View>
          ) : (
            <>
              <View style={styles.balanceCard}>
                <View style={styles.balanceTop}>
                  <View style={styles.balanceLabelRow}>
                    <View style={styles.balanceIconWrap}>
                      <Ionicons name="wallet" size={18} color={PRIMARY} />
                    </View>
                    <Text style={styles.balanceLabel}>Available Balance</Text>
                  </View>
                  <Text style={styles.balanceValue}>₹{balance}</Text>
                  <Text style={styles.balanceHint}>
                    {balance > 0 ? 'Ready to withdraw (after commission)' : 'Earn from completed bookings'}
                  </Text>
                </View>
                <Pressable
                  style={[styles.payoutBtn, balance === 0 && styles.payoutBtnDisabled]}
                  disabled={balance === 0}
                  onPress={() => {
                    if (!hasBankDetails) {
                      setShowBankWarning(true);
                      return;
                    }
                    setShowBankWarning(false);
                    setShowRequestForm((v) => !v);
                    setRequestError(null);
                    setRequestAmount('');
                  }}>
                  <Ionicons
                    name={showRequestForm ? 'close-outline' : 'arrow-forward'}
                    size={16}
                    color="#FFFFFF"
                  />
                  <Text style={styles.payoutBtnText}>
                    {showRequestForm ? 'Cancel' : 'Request Payout'}
                  </Text>
                </Pressable>
              </View>

              {requestSuccess && (
                <View style={styles.successBanner}>
                  <Ionicons name="checkmark-circle" size={16} color={PRIMARY} />
                  <Text style={styles.successText}>Payout request submitted!</Text>
                </View>
              )}

              {showBankWarning && (
                <View style={styles.bankWarningBanner}>
                  <View style={styles.bankWarningTop}>
                    <Ionicons name="warning-outline" size={18} color="#D97706" />
                    <Text style={styles.bankWarningTitle}>Bank details required</Text>
                  </View>
                  <Text style={styles.bankWarningBody}>
                    Add your bank details in Profile before requesting a payout.
                  </Text>
                  <Pressable
                    style={styles.bankWarningBtn}
                    onPress={() => router.push('/(tabs)/profile' as never)}>
                    <Text style={styles.bankWarningBtnText}>Go to Profile</Text>
                    <Ionicons name="arrow-forward" size={14} color="#D97706" />
                  </Pressable>
                </View>
              )}

              {showRequestForm && (
                <View style={styles.requestForm}>
                  <Text style={styles.formLabel}>Amount (₹)</Text>
                  <View style={styles.amountInputWrap}>
                    <Text style={styles.amountPrefix}>₹</Text>
                    <TextInput
                      style={styles.amountInput}
                      value={requestAmount}
                      onChangeText={(v) => { setRequestAmount(v); setRequestError(null); }}
                      keyboardType="numeric"
                      autoFocus
                      placeholder={`Max ₹${balance}`}
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>
                  {requestError ? <Text style={styles.fieldError}>{requestError}</Text> : null}
                  <Pressable
                    style={[styles.submitBtn, requesting && { opacity: 0.55 }]}
                    onPress={handleRequestPayout}
                    disabled={requesting}>
                    <Text style={styles.submitBtnText}>
                      {requesting ? 'Submitting…' : 'Submit Request'}
                    </Text>
                  </Pressable>
                </View>
              )}
            </>
          )}

          {/* Earnings summary */}
          {earningsLoading ? (
            <View style={styles.listState}>
              <ActivityIndicator color={PRIMARY} size="large" />
            </View>
          ) : earningsError ? (
            <View style={styles.listState}>
              <Text style={styles.errorText}>{earningsError}</Text>
              <Pressable onPress={() => fetchEarnings(period)} hitSlop={6}>
                <Text style={styles.retryText}>Retry</Text>
              </Pressable>
            </View>
          ) : (
            <>
              {/* Row 1: Net earned / Bookings / Avg */}
              <View style={styles.statsRow}>
                <View style={[styles.stat, styles.statPrimary]}>
                  <View style={styles.statIconWrap}>
                    <Ionicons name="trending-up-outline" size={18} color={PRIMARY} />
                  </View>
                  <Text style={styles.statValuePrimary}>
                    {formatAmount(earningsData?.summary.netEarnings ?? 0)}
                  </Text>
                  <Text style={styles.statLabelPrimary}>Net Earned</Text>
                </View>
                <View style={styles.stat}>
                  <View style={[styles.statIconWrap, { backgroundColor: '#FEF3C7' }]}>
                    <Ionicons name="calendar-outline" size={18} color="#D97706" />
                  </View>
                  <Text style={styles.statValue}>{earningsData?.summary.totalBookings ?? 0}</Text>
                  <Text style={styles.statLabel}>Bookings</Text>
                </View>
                <View style={styles.stat}>
                  <View style={[styles.statIconWrap, { backgroundColor: '#EDE9FE' }]}>
                    <Ionicons name="stats-chart-outline" size={18} color="#7C3AED" />
                  </View>
                  <Text style={styles.statValue}>
                    {formatAmount(earningsData?.summary.avgNetEarnings ?? 0)}
                  </Text>
                  <Text style={styles.statLabel}>Avg / Booking</Text>
                </View>
              </View>

              {/* Row 2: Gross / Commission breakdown */}
              <View style={[styles.statsRow, { marginTop: 10 }]}>
                <View style={styles.stat}>
                  <View style={[styles.statIconWrap, { backgroundColor: '#DCFCE7' }]}>
                    <Ionicons name="cash-outline" size={18} color="#16A34A" />
                  </View>
                  <Text style={styles.statValue}>
                    {formatAmount(earningsData?.summary.grossEarnings ?? 0)}
                  </Text>
                  <Text style={styles.statLabel}>Gross Earned</Text>
                </View>
                <View style={styles.stat}>
                  <View style={[styles.statIconWrap, { backgroundColor: '#FEE2E2' }]}>
                    <Ionicons name="remove-circle-outline" size={18} color="#DC2626" />
                  </View>
                  <Text style={[styles.statValue, { color: '#DC2626' }]}>
                    -{formatAmount(earningsData?.summary.totalCommission ?? 0)}
                  </Text>
                  <Text style={styles.statLabel}>Commission</Text>
                </View>
                <View style={[styles.stat, styles.statPrimary]}>
                  <View style={styles.statIconWrap}>
                    <Ionicons name="wallet-outline" size={18} color={PRIMARY} />
                  </View>
                  <Text style={styles.statValuePrimary}>
                    {formatAmount(earningsData?.summary.netEarnings ?? 0)}
                  </Text>
                  <Text style={styles.statLabelPrimary}>You Keep</Text>
                </View>
              </View>

              {/* Commission info card */}
              <View style={styles.commissionCard}>
                <View style={styles.commissionCardHeader}>
                  <Ionicons name="information-circle-outline" size={18} color="#92400E" />
                  <Text style={styles.commissionCardTitle}>Platform Commission</Text>
                </View>
                <View style={styles.commissionRateRow}>
                  <View style={styles.commissionRatePill}>
                    <Ionicons name="call-outline" size={13} color="#92400E" />
                    <Text style={styles.commissionRateText}>
                      Phone Calls: {Math.round(commissionRates.callCommission * 100)}%
                    </Text>
                  </View>
                  <View style={styles.commissionRatePill}>
                    <Ionicons name="location-outline" size={13} color="#92400E" />
                    <Text style={styles.commissionRateText}>
                      Field Visits: {Math.round(commissionRates.fieldVisitCommission * 100)}%
                    </Text>
                  </View>
                </View>
                <Text style={styles.commissionCardNote}>
                  Applied to your service fee only — travel charges are not deducted.
                </Text>
              </View>

              {!hasEarnings ? (
                <View style={styles.emptyCard}>
                  <Ionicons name="bar-chart-outline" size={28} color="#D1D5DB" />
                  <Text style={styles.emptyTitle}>No earnings yet</Text>
                  <Text style={styles.emptySubtitle}>
                    Completed, paid bookings in this period will appear here.
                  </Text>
                </View>
              ) : (
                <View style={styles.chartCard}>
                  <Text style={styles.chartTitle}>{PERIOD_LABEL[period]}</Text>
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
                    width={chartWidth}
                    height={200}
                  />
                </View>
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
  flex:   { flex: 1 },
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
  heroText: { flex: 1 },
  heroTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  heroSub:   { fontSize: 13, color: '#BFDBFE' },
  historyBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  periodRow: { flexDirection: 'row', gap: 8 },
  periodChip: {
    paddingHorizontal: 16, paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  periodChipActive:     { backgroundColor: '#FFFFFF' },
  periodChipText:       { fontSize: 14, fontWeight: '500', color: 'rgba(255,255,255,0.85)' },
  periodChipTextActive: { color: PRIMARY, fontWeight: '700' },

  // States
  listState: { alignItems: 'center', justifyContent: 'center', padding: 28, gap: 10 },
  errorText: { color: '#EF4444', fontSize: 14, textAlign: 'center' },
  retryText: { color: PRIMARY, fontWeight: '600', fontSize: 14 },

  // Stats
  statsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginTop: 20 },
  stat: {
    flex: 1, alignItems: 'center',
    paddingVertical: 12, paddingHorizontal: 4,
    backgroundColor: SURFACE, borderRadius: 14, gap: 4,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  statPrimary: {
    borderWidth: 1.5, borderColor: PRIMARY_BORDER,
    backgroundColor: PRIMARY_SOFT,
  },
  statIconWrap: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: PRIMARY_SOFT,
  },
  statValue:        { fontSize: 13, fontWeight: '700', color: TEXT_DARK },
  statValuePrimary: { fontSize: 13, fontWeight: '700', color: PRIMARY_DARK },
  statLabel:        { fontSize: 10, color: TEXT_MUTED, textAlign: 'center' },
  statLabelPrimary: { fontSize: 10, color: PRIMARY, textAlign: 'center', fontWeight: '500' },

  // Chart
  chartCard: {
    backgroundColor: SURFACE,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16, marginTop: 16,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
    overflow: 'hidden',
  },
  chartTitle:  { fontSize: 15, fontWeight: '700', color: TEXT_DARK, marginBottom: 16 },
  axisLabel:   { fontSize: 10, color: '#9CA3AF' },
  barTopLabel: { fontSize: 9, color: TEXT_MUTED, marginBottom: 2 },

  // Empty
  emptyCard: {
    backgroundColor: SURFACE,
    borderRadius: 16, padding: 28,
    alignItems: 'center', gap: 8,
    marginHorizontal: 16, marginTop: 16,
    borderWidth: 1, borderColor: '#E5E7EB', borderStyle: 'dashed',
  },
  emptyTitle:    { fontSize: 15, fontWeight: '600', color: '#374151' },
  emptySubtitle: { fontSize: 13, color: TEXT_MUTED, textAlign: 'center', lineHeight: 19 },

  // Balance card
  balanceCard: {
    backgroundColor: PRIMARY,
    borderRadius: 22,
    padding: 20,
    marginHorizontal: 16,
    marginTop: 20,
    shadowColor: PRIMARY,
    shadowOpacity: 0.25, shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 }, elevation: 4,
    gap: 16,
  },
  balanceTop:      { gap: 6 },
  balanceLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  balanceIconWrap: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: SURFACE,
    alignItems: 'center', justifyContent: 'center',
  },
  balanceLabel: { fontSize: 13, color: '#BFDBFE', fontWeight: '500' },
  balanceValue: { fontSize: 32, fontWeight: '700', color: '#FFFFFF' },
  balanceHint:  { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  payoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 12, height: 46,
  },
  payoutBtnDisabled: { opacity: 0.45 },
  payoutBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },

  // Success
  successBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: PRIMARY_SOFT,
    borderRadius: 12, padding: 14,
    marginHorizontal: 16, marginTop: 12,
    borderWidth: 1, borderColor: PRIMARY_BORDER,
  },
  successText: { color: PRIMARY_DARK, fontWeight: '600', fontSize: 13 },

  // Bank warning
  bankWarningBanner: {
    backgroundColor: '#FFFBEB',
    borderRadius: 12, padding: 14,
    marginHorizontal: 16, marginTop: 12,
    borderWidth: 1, borderColor: '#FDE68A',
    gap: 6,
  },
  bankWarningTop:   { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bankWarningTitle: { fontSize: 14, fontWeight: '700', color: '#92400E' },
  bankWarningBody:  { fontSize: 13, color: '#92400E', lineHeight: 18 },
  bankWarningBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    alignSelf: 'flex-start', marginTop: 4,
  },
  bankWarningBtnText: { fontSize: 13, fontWeight: '700', color: '#D97706' },

  // Commission info card
  commissionCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 8,
  },
  commissionCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  commissionCardTitle:  { fontSize: 13, fontWeight: '700', color: '#92400E' },
  commissionRateRow:    { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  commissionRatePill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#FEF3C7',
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4,
  },
  commissionRateText: { fontSize: 12, fontWeight: '600', color: '#92400E' },
  commissionCardNote: { fontSize: 11, color: '#B45309', lineHeight: 15 },

  // Request form
  requestForm: {
    backgroundColor: SURFACE,
    borderRadius: 16, padding: 16,
    marginHorizontal: 16, marginTop: 12,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  formLabel: { fontSize: 13, fontWeight: '600', color: TEXT_DARK, marginBottom: 8 },
  amountInputWrap: {
    flexDirection: 'row', alignItems: 'center',
    height: 48, borderWidth: 1, borderColor: PRIMARY,
    borderRadius: 8, paddingHorizontal: 12, marginBottom: 8,
    backgroundColor: PRIMARY_SOFT,
  },
  amountPrefix: { fontSize: 18, color: PRIMARY_DARK, fontWeight: '600', marginRight: 4 },
  amountInput:  { flex: 1, fontSize: 18, color: TEXT_DARK },
  fieldError:   { fontSize: 12, color: '#EF4444', marginBottom: 8 },
  submitBtn: {
    backgroundColor: PRIMARY,
    borderRadius: 12, height: 48,
    alignItems: 'center', justifyContent: 'center',
  },
  submitBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
});
