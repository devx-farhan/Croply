import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '@/components/ui/avatar';
import { apiGet, apiPatch, apiPost } from '@/lib/api';

const PRIMARY        = '#2563EB';
const PRIMARY_SOFT   = '#EFF6FF';
const PRIMARY_BORDER = '#BFDBFE';
const TEXT_DARK      = '#111827';
const TEXT_MUTED     = '#6B7280';
const SURFACE        = '#FFFFFF';
const BG             = '#F9FAFB';

interface FarmerDetail {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  profilePicUrl: string | null;
  locality: string;
  district: string;
  state: string;
  pincode: string;
}

interface BookingDetail {
  id: string;
  visitDate: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  bookingType: 'FIELD_VISIT' | 'CALL';
  paymentStatus: 'UNPAID' | 'PAID' | 'REFUNDED';
  amount: number;
  travelCharge: number;
  platformFee: number;
  description?: string | null;
  imageUrls?: string[];
  createdAt: string;
  farmer: FarmerDetail;
  farmerAnswered?: boolean;
}

const STATUS_META: Record<string, { color: string; label: string }> = {
  PENDING:   { color: '#F59E0B', label: 'Pending' },
  CONFIRMED: { color: PRIMARY,   label: 'Confirmed' },
  COMPLETED: { color: '#10B981', label: 'Completed' },
  CANCELLED: { color: '#EF4444', label: 'Cancelled' },
};

export default function BookingDetailScreen() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const insets = useSafeAreaInsets();

  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState<'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | null>(null);
  const [calling, setCalling]   = useState(false);
  const [error, setError]       = useState<string | null>(null);

  const fetchBooking = async () => {
    if (!bookingId) return;
    setRefreshing(true);
    try {
      const d = await apiGet<{ booking: BookingDetail }>(`/api/v1/bookings/expert/${bookingId}`);
      setBooking(d.booking);
    } catch {
      setError('Failed to load booking.');
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!bookingId) return;
    apiGet<{ booking: BookingDetail }>(`/api/v1/bookings/expert/${bookingId}`)
      .then((d) => setBooking(d.booking))
      .catch(() => setError('Failed to load booking.'))
      .finally(() => setLoading(false));
  }, [bookingId]);

  const handleUpdateStatus = async (status: 'CONFIRMED' | 'COMPLETED' | 'CANCELLED') => {
    setUpdating(status);
    setError(null);
    try {
      await apiPatch(`/api/v1/bookings/expert/${bookingId}/status`, { status });
      // Re-fetch the full detail so farmerAnswered and all fields stay in sync
      const fresh = await apiGet<{ booking: BookingDetail }>(`/api/v1/bookings/expert/${bookingId}`);
      setBooking(fresh.booking);
    } catch (err: any) {
      setError(err?.error ?? 'Failed to update status. Please try again.');
    } finally {
      setUpdating(null);
    }
  };

  const handleCallFarmer = async () => {
    setCalling(true);
    setError(null);
    try {
      await apiPost(`/api/v1/calls/expert/${bookingId}/call`, {});
    } catch (err: any) {
      setError((err as any)?.error ?? 'Failed to initiate call. Please try again.');
    } finally {
      setCalling(false);
    }
  };

  const visitDate = booking
    ? new Date(booking.visitDate).toLocaleDateString('en-IN', {
        weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
      })
    : '';

  const createdDate = booking
    ? new Date(booking.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
      })
    : '';

  const isFieldVisit    = booking?.bookingType === 'FIELD_VISIT';
  const meta            = booking ? (STATUS_META[booking.status] ?? { color: TEXT_MUTED, label: booking.status }) : null;
  const hasActions      = booking && booking.status !== 'CANCELLED' && booking.status !== 'COMPLETED';
  const callNotAnswered = booking?.status === 'CONFIRMED' && !isFieldVisit && !booking.farmerAnswered;

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Custom header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable style={styles.headerBtn} onPress={() => router.back()} hitSlop={6}>
          <Ionicons name="chevron-back" size={22} color={TEXT_DARK} />
        </Pressable>
        <Text style={styles.headerTitle}>Booking Detail</Text>
        {/* spacer keeps title centered */}
        <View style={styles.headerBtn} />
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={PRIMARY} size="large" />
        </View>
      ) : !booking ? (
        <View style={styles.centered}>
          <Ionicons name="calendar-outline" size={32} color="#D1D5DB" />
          <Text style={styles.errorText}>{error ?? 'Booking not found.'}</Text>
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={fetchBooking} colors={[PRIMARY]} tintColor={PRIMARY} />
            }>

            {/* Hero card */}
            <View style={styles.heroCard}>
              <View style={styles.heroTop}>
                <Avatar
                  uri={booking.farmer.profilePicUrl}
                  name={booking.farmer.fullName}
                  size={64}
                  style={styles.heroAvatar}
                />
                <View style={styles.heroInfo}>
                  <Text style={styles.heroName}>{booking.farmer.fullName}</Text>
                  <Text style={styles.heroEmail}>{booking.farmer.email}</Text>
                </View>
              </View>

              <View style={styles.heroDivider} />

              <View style={styles.heroBadgeRow}>
                <View style={styles.typePill}>
                  <Ionicons
                    name={isFieldVisit ? 'walk-outline' : 'call-outline'}
                    size={13}
                    color="rgba(255,255,255,0.85)"
                  />
                  <Text style={styles.typePillText}>
                    {isFieldVisit ? 'Field Visit' : 'Phone Call'}
                  </Text>
                </View>
                <View style={[styles.statusPill, { backgroundColor: meta!.color + '30' }]}>
                  <Text style={[styles.statusPillText, { color: meta!.color }]}>
                    {meta!.label}
                  </Text>
                </View>
              </View>
            </View>

            {/* Booking info */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Booking Info</Text>
              <InfoRow
                icon="calendar-outline"
                label="Visit Date"
                value={visitDate}
              />
              <InfoRow
                icon={isFieldVisit ? 'walk-outline' : 'call-outline'}
                label="Type"
                value={isFieldVisit ? 'Field Visit' : 'Phone Call'}
              />
              <InfoRow
                icon="time-outline"
                label="Requested On"
                value={createdDate}
                last
              />
            </View>

            {/* Payment breakdown — only when payment is confirmed */}
            {booking.paymentStatus === 'PAID' && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Payment Breakdown</Text>
                <InfoRow
                  icon="cash-outline"
                  label="Farmer Paid"
                  value={`₹${booking.amount}`}
                />
                <InfoRow
                  icon={isFieldVisit ? 'walk-outline' : 'call-outline'}
                  label="Service Fee"
                  value={`₹${booking.amount - booking.travelCharge}`}
                />
                {isFieldVisit && booking.travelCharge > 0 && (
                  <InfoRow
                    icon="car-outline"
                    label="Travel Charge"
                    value={`₹${booking.travelCharge}`}
                  />
                )}
                <View style={styles.commissionRow}>
                  <View style={styles.commissionRowLeft}>
                    <Ionicons name="remove-circle-outline" size={16} color="#DC2626" />
                    <Text style={styles.commissionLabel}>
                      Platform Fee ({isFieldVisit ? '18%' : '20%'} on service)
                    </Text>
                  </View>
                  <Text style={styles.commissionValue}>-₹{booking.platformFee}</Text>
                </View>
                <View style={styles.netRow}>
                  <Text style={styles.netLabel}>Your Earnings</Text>
                  <Text style={styles.netValue}>₹{booking.amount - booking.platformFee}</Text>
                </View>
              </View>
            )}

            {/* Farmer contact — phone hidden for call bookings */}
            {isFieldVisit && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Contact</Text>
                <InfoRow icon="call-outline" label="Phone" value={booking.farmer.phone} last />
              </View>
            )}

            {/* Farmer address */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Address</Text>
              <InfoRow icon="location-outline" label="Locality"  value={booking.farmer.locality} />
              <InfoRow icon="map-outline"      label="District"  value={booking.farmer.district} />
              <InfoRow icon="flag-outline"     label="State"     value={booking.farmer.state} />
              <InfoRow icon="barcode-outline"  label="Pincode"   value={booking.farmer.pincode} last />
            </View>

            {/* Problem description (CALL only) */}
            {!isFieldVisit && booking.description ? (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Problem Description</Text>
                <Text style={styles.descriptionText}>{booking.description}</Text>
              </View>
            ) : null}

            {/* Attached photos (CALL only) */}
            {!isFieldVisit && booking.imageUrls && booking.imageUrls.length > 0 ? (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Attached Photos</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.imageStrip}>
                  {booking.imageUrls.map((url, i) => (
                    <Image key={i} source={{ uri: url }} style={styles.attachedImage} />
                  ))}
                </ScrollView>
              </View>
            ) : null}

            {error ? (
              <View style={styles.errorRow}>
                <Ionicons name="alert-circle-outline" size={16} color="#EF4444" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {hasActions && <View style={styles.bottomSpacer} />}
          </ScrollView>

          {/* Sticky bottom CTA */}
          {hasActions && (
            <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
              {booking.status === 'PENDING' && (
                <Pressable
                  style={[styles.ctaBtn, styles.ctaBtnConfirm, updating !== null && { opacity: 0.55 }]}
                  onPress={() => handleUpdateStatus('CONFIRMED')}
                  disabled={updating !== null}>
                  {updating === 'CONFIRMED' ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                      <Text style={styles.ctaLabelConfirm}>
                        {isFieldVisit ? 'Confirm Visit' : 'Confirm Call'}
                      </Text>
                    </>
                  )}
                </Pressable>
              )}
              {booking.status === 'CONFIRMED' && !isFieldVisit ? (
                <Pressable
                  style={[styles.ctaBtn, styles.ctaBtnCall, (calling || updating !== null) && { opacity: 0.55 }]}
                  onPress={handleCallFarmer}
                  disabled={calling || updating !== null}>
                  {calling ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons name="call" size={20} color="#FFFFFF" />
                      <Text style={styles.ctaLabelConfirm}>Call Farmer</Text>
                    </>
                  )}
                </Pressable>
              ) : null}
              {booking.status === 'CONFIRMED' && callNotAnswered ? (
                <View style={styles.lockedNotice}>
                  <Ionicons name="lock-closed-outline" size={15} color={TEXT_MUTED} />
                  <Text style={styles.lockedText}>
                    Call the farmer first — Mark Call Complete will unlock after they answer
                  </Text>
                </View>
              ) : booking.status === 'CONFIRMED' ? (
                <Pressable
                  style={[styles.ctaBtn, styles.ctaBtnComplete, (updating !== null || calling) && { opacity: 0.55 }]}
                  onPress={() => handleUpdateStatus('COMPLETED')}
                  disabled={updating !== null || calling}>
                  {updating === 'COMPLETED' ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons name="checkmark-done-circle" size={20} color="#FFFFFF" />
                      <Text style={styles.ctaLabelConfirm}>
                        {isFieldVisit ? 'Mark Visit Complete' : 'Mark Call Complete'}
                      </Text>
                    </>
                  )}
                </Pressable>
              ) : null}
              <Pressable
                style={[styles.ctaBtn, styles.ctaBtnCancel, (updating !== null || calling) && { opacity: 0.55 }]}
                onPress={() => handleUpdateStatus('CANCELLED')}
                disabled={updating !== null || calling}>
                {updating === 'CANCELLED' ? (
                  <ActivityIndicator color="#EF4444" />
                ) : (
                  <>
                    <Ionicons name="close-circle" size={20} color="#EF4444" />
                    <Text style={styles.ctaLabelCancel}>Cancel Booking</Text>
                  </>
                )}
              </Pressable>
            </View>
          )}
        </>
      )}
    </SafeAreaView>
  );
}

function InfoRow({
  icon, label, value, last,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value?: string | null;
  last?: boolean;
}) {
  return (
    <View style={[styles.infoRow, last && styles.infoRowLast]}>
      <View style={styles.infoLeft}>
        <Ionicons name={icon} size={14} color={TEXT_MUTED} />
        <Text style={styles.infoLabel}>{label}</Text>
      </View>
      <Text style={styles.infoValue}>{value ?? '—'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: BG },
  centered: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    padding: 28, gap: 12,
  },
  errorRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 16, paddingTop: 4,
  },
  errorText: { color: '#EF4444', fontSize: 14 },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingBottom: 8,
    backgroundColor: BG, gap: 12,
  },
  headerBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: SURFACE,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  headerTitle: {
    flex: 1, fontSize: 16, fontWeight: '700',
    color: TEXT_DARK, textAlign: 'center',
  },

  // Scroll
  scroll:       { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  bottomSpacer: { height: 220 },

  // Hero card
  heroCard: {
    backgroundColor: PRIMARY,
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
    shadowColor: PRIMARY,
    shadowOpacity: 0.25, shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 }, elevation: 4,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroAvatar: { borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)' },
  heroInfo:  { flex: 1 },
  heroName:  { fontSize: 17, fontWeight: '700', color: '#FFFFFF', marginBottom: 3 },
  heroEmail: { fontSize: 13, color: '#BFDBFE' },
  heroDivider: {
    height: 1, backgroundColor: 'rgba(255,255,255,0.18)',
    marginVertical: 14,
  },
  heroBadgeRow: { flexDirection: 'row', gap: 8 },
  typePill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20,
  },
  typePillText: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.9)' },
  statusPill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  statusPillText: { fontSize: 12, fontWeight: '700' },

  // Cards
  card: {
    backgroundColor: SURFACE,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  cardTitle: {
    fontSize: 11, fontWeight: '600', color: TEXT_MUTED,
    textTransform: 'uppercase', letterSpacing: 0.6,
    marginBottom: 12,
  },

  // Info rows
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
  },
  infoRowLast: { borderBottomWidth: 0 },
  infoLeft:    { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoLabel:   { fontSize: 14, color: TEXT_MUTED },
  infoValue:   { fontSize: 14, color: TEXT_DARK, fontWeight: '500', flexShrink: 1, textAlign: 'right' },

  // Sticky bottom
  bottomBar: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    paddingHorizontal: 16, paddingTop: 12,
    backgroundColor: SURFACE,
    borderTopWidth: 1, borderTopColor: '#F3F4F6',
    gap: 10,
  },
  ctaBtn: {
    height: 52, borderRadius: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  ctaBtnConfirm:  { backgroundColor: PRIMARY },
  ctaBtnCall:     { backgroundColor: PRIMARY },
  ctaBtnComplete: { backgroundColor: '#10B981' },
  ctaBtnCancel:   { backgroundColor: '#FEF2F2', borderWidth: 1.5, borderColor: '#FECACA' },
  lockedNotice: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#F3F4F6', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12,
  },
  lockedText: { flex: 1, fontSize: 13, color: TEXT_MUTED, lineHeight: 18 },
  ctaLabelConfirm: { fontSize: 16, fontWeight: '600', color: '#FFFFFF' },
  ctaLabelCancel:  { fontSize: 16, fontWeight: '600', color: '#EF4444' },

  descriptionText: { fontSize: 14, color: '#374151', lineHeight: 21 },
  imageStrip:      { gap: 10, paddingBottom: 4 },
  attachedImage:   { width: 120, height: 120, borderRadius: 14 },

  // Payment breakdown
  commissionRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
  },
  commissionRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  commissionLabel:   { fontSize: 14, color: '#DC2626', flex: 1 },
  commissionValue:   { fontSize: 14, fontWeight: '600', color: '#DC2626' },
  netRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 12, marginTop: 4,
    borderTopWidth: 1.5, borderTopColor: '#E5E7EB',
  },
  netLabel: { fontSize: 15, fontWeight: '700', color: TEXT_DARK },
  netValue: { fontSize: 15, fontWeight: '700', color: PRIMARY },
});
