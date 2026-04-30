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
import { NativeButton } from '@/components/ui/native-button';
import { apiGet, apiPatch } from '@/lib/api';

interface FarmerDetail {
  id: string;
  fullName: string;
  email: string;
  phone: string;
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
  createdAt: string;
  farmer: FarmerDetail;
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
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookingId) return;
    void apiGet<{ booking: BookingDetail }>(`/api/v1/bookings/expert/${bookingId}`)
      .then((d) => setBooking(d.booking))
      .catch(() => setError('Failed to load booking.'))
      .finally(() => setLoading(false));
  }, [bookingId]);

  const handleUpdateStatus = async (status: 'CONFIRMED' | 'CANCELLED') => {
    setUpdating(true);
    setError(null);
    try {
      const data = await apiPatch<{ booking: BookingDetail }>(
        `/api/v1/bookings/expert/${bookingId}/status`,
        { status }
      );
      setBooking(data.booking);
    } catch {
      setError('Failed to update status. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <ActivityIndicator color="#16A34A" size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (!booking || !booking.farmer) {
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

  const statusColor = STATUS_COLORS[booking.status] ?? '#6B7280';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={[styles.statusBanner, { backgroundColor: statusColor + '15' }]}>
          <Text style={[styles.statusLabel, { color: statusColor }]}>
            {booking.status.charAt(0) + booking.status.slice(1).toLowerCase()}
          </Text>
          <Text style={styles.visitDateText}>Scheduled: {visitDate}</Text>
          <View style={[styles.typePill, booking.bookingType === 'CALL' ? styles.typePillCall : styles.typePillVisit]}>
            <Text style={styles.typePillText}>
              {booking.bookingType === 'CALL' ? 'Phone Call' : 'Field Visit'}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.farmerHeader}>
            <Avatar uri={booking.farmer.profilePicUrl} name={booking.farmer.fullName} size={56} />
            <View style={styles.farmerMeta}>
              <Text style={styles.farmerName}>{booking.farmer.fullName}</Text>
              <Text style={styles.farmerEmail}>{booking.farmer.email}</Text>
            </View>
          </View>

          <Text style={styles.cardSectionLabel}>Contact</Text>
          <InfoRow label="Phone" value={booking.farmer.phone} />

          <Text style={[styles.cardSectionLabel, styles.cardSectionLabelSpaced]}>Address</Text>
          <InfoRow label="Locality" value={booking.farmer.locality} />
          <InfoRow label="District" value={booking.farmer.district} />
          <InfoRow label="State" value={booking.farmer.state} />
          <InfoRow label="Pincode" value={booking.farmer.pincode} />
        </View>

        {booking.status !== 'CANCELLED' && (
          <View style={styles.actionsCard}>
            {booking.status === 'PENDING' && (
              <NativeButton
                title={booking.bookingType === 'CALL' ? 'Confirm Call' : 'Confirm Visit'}
                loading={updating}
                onPress={() => handleUpdateStatus('CONFIRMED')}
                style={styles.actionBtn}
              />
            )}
            <NativeButton
              title="Cancel Booking"
              variant="outline"
              loading={updating}
              onPress={() => handleUpdateStatus('CANCELLED')}
              style={styles.actionBtn}
            />
          </View>
        )}

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  container: { padding: 16, gap: 12 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  statusBanner: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 4,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  visitDateText: { fontSize: 14, color: '#374151' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 4,
  },
  farmerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  farmerMeta: { flex: 1 },
  farmerName: { fontSize: 17, fontWeight: '700', color: '#111827', marginBottom: 2 },
  farmerEmail: { fontSize: 13, color: '#6B7280' },
  cardSectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  cardSectionLabelSpaced: { marginTop: 16 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  rowLabel: { fontSize: 14, color: '#6B7280' },
  rowValue: { fontSize: 14, color: '#111827', fontWeight: '500', textAlign: 'right', flexShrink: 1 },
  actionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  actionBtn: {},
  errorText: { color: '#EF4444', fontSize: 14, textAlign: 'center' },
  typePill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, marginTop: 8 },
  typePillCall: { backgroundColor: '#EFF6FF' },
  typePillVisit: { backgroundColor: '#F0FDF4' },
  typePillText: { fontSize: 12, fontWeight: '600', color: '#374151' },
});
