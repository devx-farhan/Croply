import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Avatar } from '@/components/ui/avatar';
import { apiGet } from '@/lib/api';

interface ExpertDetail {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  domain: string;
  qualification: string;
  yearsOfExp: number;
  profilePicUrl: string | null;
  locality: string;
  district: string;
  state: string;
  pincode: string;
}

interface BookingDetail {
  id: string;
  visitDate: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  bookingType: 'FIELD_VISIT' | 'CALL';
  paymentStatus: 'UNPAID' | 'PAID' | 'REFUNDED';
  createdAt: string;
  expert: ExpertDetail;
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#F59E0B',
  CONFIRMED: '#16A34A',
  CANCELLED: '#EF4444',
};

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value ?? '—'}</Text>
    </View>
  );
}

export default function BookingDetailScreen() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookingId) return;
    void apiGet<{ booking: BookingDetail }>(`/api/v1/bookings/farmer/${bookingId}`)
      .then((d) => setBooking(d.booking))
      .catch(() => setError('Failed to load booking.'))
      .finally(() => setLoading(false));
  }, [bookingId]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <ActivityIndicator color="#16A34A" size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (!booking) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error ?? 'Booking not found.'}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const visitDate = new Date(booking.visitDate).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const bookedOn = new Date(booking.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const statusColor = STATUS_COLORS[booking.status] ?? '#6B7280';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={[styles.statusBanner, { backgroundColor: statusColor + '15' }]}>
          <Text style={[styles.statusLabel, { color: statusColor }]}>
            {booking.status.charAt(0) + booking.status.slice(1).toLowerCase()}
          </Text>
          <Text style={styles.visitDateText}>Scheduled: {visitDate}</Text>
          <Text style={styles.bookedOnText}>Booked on {bookedOn}</Text>
          <View style={[styles.typePill, booking.bookingType === 'CALL' ? styles.typePillCall : styles.typePillVisit]}>
            <Text style={styles.typePillText}>
              {booking.bookingType === 'CALL' ? 'Phone Call' : 'Field Visit'}
            </Text>
          </View>
        </View>

        {booking.status === 'CANCELLED' && (booking.paymentStatus === 'PAID' || booking.paymentStatus === 'REFUNDED') && (
          <View style={styles.refundNotice}>
            <Text style={styles.refundNoticeTitle}>Booking Cancelled</Text>
            <Text style={styles.refundNoticeText}>
              Your booking has been cancelled. You will receive your refund shortly.
            </Text>
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.expertHeader}>
            <Avatar uri={booking.expert.profilePicUrl} name={booking.expert.fullName} size={56} />
            <View style={styles.expertMeta}>
              <Text style={styles.expertName}>{booking.expert.fullName}</Text>
              <Text style={styles.expertDomain}>{booking.expert.domain}</Text>
            </View>
          </View>

          <Text style={styles.sectionLabel}>Qualifications</Text>
          <InfoRow label="Qualification" value={booking.expert.qualification} />
          <InfoRow label="Experience" value={`${booking.expert.yearsOfExp} years`} />

          <Text style={[styles.sectionLabel, styles.sectionLabelSpaced]}>Location</Text>
          <InfoRow label="Locality" value={booking.expert.locality} />
          <InfoRow label="District" value={booking.expert.district} />
          <InfoRow label="State" value={booking.expert.state} />
          <InfoRow label="Pincode" value={booking.expert.pincode} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  container: { padding: 16, gap: 12 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  statusBanner: { borderRadius: 12, padding: 16, marginBottom: 4 },
  statusLabel: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  visitDateText: { fontSize: 14, color: '#374151', marginBottom: 2 },
  bookedOnText: { fontSize: 12, color: '#9CA3AF' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  expertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  expertMeta: { flex: 1 },
  expertName: { fontSize: 17, fontWeight: '700', color: '#111827', marginBottom: 2 },
  expertDomain: { fontSize: 13, color: '#16A34A', fontWeight: '500' },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  sectionLabelSpaced: { marginTop: 16 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  rowLabel: { fontSize: 14, color: '#6B7280' },
  rowValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
    textAlign: 'right',
    flexShrink: 1,
  },
  errorText: { color: '#EF4444', fontSize: 14, textAlign: 'center' },
  refundNotice: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#EF4444',
  },
  refundNoticeTitle: { fontSize: 14, fontWeight: '700', color: '#991B1B', marginBottom: 4 },
  refundNoticeText: { fontSize: 13, color: '#7F1D1D', lineHeight: 18 },
  typePill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, marginTop: 8 },
  typePillCall: { backgroundColor: '#EFF6FF' },
  typePillVisit: { backgroundColor: '#F0FDF4' },
  typePillText: { fontSize: 12, fontWeight: '600', color: '#374151' },
});
