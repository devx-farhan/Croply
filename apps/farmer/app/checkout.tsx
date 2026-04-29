import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Avatar } from '@/components/ui/avatar';
import { NativeButton } from '@/components/ui/native-button';
import { apiGet, apiPost } from '@/lib/api';

interface ExpertDetail {
  id: string;
  fullName: string;
  domain: string;
  qualification: string;
  yearsOfExp: number;
  profilePicUrl: string | null;
  phone: string;
  locality: string;
  district: string;
  state: string;
  pincode: string;
}

interface ReviewItem {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  farmer: { fullName: string; profilePicUrl: string | null };
}

function InfoRow({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value ?? '—'}</Text>
    </View>
  );
}

function ReviewCard({ review }: { review: ReviewItem }) {
  const date = new Date(review.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
  return (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <Avatar uri={review.farmer.profilePicUrl} name={review.farmer.fullName} size={36} />
        <View style={styles.reviewMeta}>
          <Text style={styles.reviewerName}>{review.farmer.fullName}</Text>
          <Text style={styles.reviewDate}>{date}</Text>
        </View>
        <Text style={styles.reviewStars}>{stars}</Text>
      </View>
      <Text style={styles.reviewComment}>{review.comment}</Text>
    </View>
  );
}

const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(0, 0, 0, 0);
  return d;
};

export default function CheckoutScreen() {
  const { expertId, expertName } = useLocalSearchParams<{ expertId: string; expertName: string }>();

  const [expert, setExpert] = useState<ExpertDetail | null>(null);
  const [expertLoading, setExpertLoading] = useState(true);

  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [visitDate, setVisitDate] = useState<Date>(tomorrow);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  useEffect(() => {
    if (!expertId) return;
    void apiGet<{ expert: ExpertDetail }>(`/api/v1/experts/${expertId}`)
      .then((d) => setExpert(d.expert))
      .finally(() => setExpertLoading(false));
    void apiGet<{ reviews: ReviewItem[] }>(`/api/v1/reviews/expert/${expertId}`)
      .then((d) => setReviews(d.reviews))
      .finally(() => setReviewsLoading(false));
  }, [expertId]);

  const handleDateChange = (_event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS !== 'ios') setShowDatePicker(false);
    if (selected) setVisitDate(selected);
  };

  const handleConfirmBooking = async () => {
    setBookingLoading(true);
    setBookingError(null);
    try {
      await apiPost('/api/v1/bookings', {
        expertId,
        visitDate: visitDate.toISOString(),
      });
      setBookingSuccess(true);
    } catch {
      setBookingError('Failed to create booking. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  const formattedDate = visitDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  if (expertLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <ActivityIndicator color="#16A34A" size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <Stack.Screen options={{ title: expert?.fullName ?? expertName ?? 'Expert' }} />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        {/* Expert header */}
        <View style={styles.card}>
          <View style={styles.profileRow}>
            <Avatar uri={expert?.profilePicUrl} name={expert?.fullName ?? expertName} size={64} />
            <View style={styles.profileInfo}>
              <Text style={styles.expertName}>{expert?.fullName ?? expertName}</Text>
              <View style={styles.domainBadge}>
                <Text style={styles.domainBadgeText}>{expert?.domain}</Text>
              </View>
            </View>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>{expert?.qualification}</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.metaText}>{expert?.yearsOfExp} yrs exp</Text>
          </View>
        </View>

        {/* Address */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Location</Text>
          <InfoRow label="Locality" value={expert?.locality} />
          <InfoRow label="District" value={expert?.district} />
          <InfoRow label="State" value={expert?.state} />
          <InfoRow label="Pincode" value={expert?.pincode} />
        </View>

        {/* Reviews */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Reviews ({reviews.length})</Text>
          {reviewsLoading ? (
            <ActivityIndicator color="#16A34A" style={styles.reviewLoader} />
          ) : reviews.length === 0 ? (
            <Text style={styles.emptyText}>No reviews yet.</Text>
          ) : (
            reviews.map((r) => <ReviewCard key={r.id} review={r} />)
          )}
        </View>

        {/* Book a visit */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Book a Visit</Text>
          {bookingSuccess ? (
            <View style={styles.successBox}>
              <Text style={styles.successText}>Booking confirmed! The expert will reach out to you.</Text>
            </View>
          ) : (
            <>
              <Pressable style={styles.dateTrigger} onPress={() => setShowDatePicker(true)}>
                <Text style={styles.dateTriggerLabel}>Visit Date</Text>
                <Text style={styles.dateTriggerValue}>{formattedDate}</Text>
              </Pressable>

              {showDatePicker && (
                <DateTimePicker
                  value={visitDate}
                  mode="date"
                  minimumDate={new Date()}
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={handleDateChange}
                />
              )}

              {bookingError ? <Text style={styles.errorText}>{bookingError}</Text> : null}

              <NativeButton
                title="Confirm Booking"
                loading={bookingLoading}
                onPress={handleConfirmBooking}
                style={styles.actionBtn}
              />
            </>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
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
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  profileInfo: { flex: 1 },
  expertName: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 4 },
  domainBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  domainBadgeText: { fontSize: 12, color: '#15803D', fontWeight: '500' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 13, color: '#6B7280' },
  metaDot: { fontSize: 13, color: '#D1D5DB' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 9,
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
    paddingLeft: 12,
  },
  reviewLoader: { marginVertical: 8 },
  emptyText: { color: '#9CA3AF', fontSize: 14, textAlign: 'center', paddingVertical: 8 },
  reviewCard: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  reviewMeta: { flex: 1 },
  reviewerName: { fontSize: 14, fontWeight: '600', color: '#111827' },
  reviewDate: { fontSize: 12, color: '#9CA3AF' },
  reviewStars: { fontSize: 14, color: '#FBBF24' },
  reviewComment: { fontSize: 14, color: '#374151', lineHeight: 20 },
  dateTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  dateTriggerLabel: { fontSize: 14, color: '#6B7280' },
  dateTriggerValue: { fontSize: 14, color: '#111827', fontWeight: '500' },
  successBox: {
    backgroundColor: '#F0FDF4',
    borderRadius: 8,
    padding: 14,
  },
  successText: { color: '#16A34A', fontSize: 14, textAlign: 'center', lineHeight: 20 },
  errorText: { color: '#EF4444', fontSize: 13, marginBottom: 10 },
  actionBtn: { marginTop: 4 },
});
