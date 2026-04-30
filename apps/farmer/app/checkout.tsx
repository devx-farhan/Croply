import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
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
import { RazorpayWebView } from '@/components/RazorpayWebView';
import { useAuth } from '@/contexts/auth';
import { apiGet, apiPost } from '@/lib/api';

interface ExpertDetail {
  id: string;
  fullName: string;
  domain: string;
  qualification: string;
  yearsOfExp: number;
  visitRate: number;
  callRate: number;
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

interface OrderData {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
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

type PaymentState = 'idle' | 'creating-order' | 'payment' | 'verifying' | 'success';

export default function CheckoutScreen() {
  const { expertId, expertName } = useLocalSearchParams<{ expertId: string; expertName: string }>();
  const { farmer } = useAuth();

  const [expert, setExpert] = useState<ExpertDetail | null>(null);
  const [expertLoading, setExpertLoading] = useState(true);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [visitDate, setVisitDate] = useState<Date>(tomorrow);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [bookingType, setBookingType] = useState<'FIELD_VISIT' | 'CALL'>('FIELD_VISIT');
  const [completedType, setCompletedType] = useState<'FIELD_VISIT' | 'CALL' | null>(null);

  const [paymentState, setPaymentState] = useState<PaymentState>('idle');
  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [showWebView, setShowWebView] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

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

  const handlePay = async () => {
    setPaymentError(null);
    setPaymentState('creating-order');
    try {
      const result = await apiPost<OrderData>('/api/v1/payments/create-order', {
        expertId,
        visitDate: visitDate.toISOString(),
        bookingType,
      });
      setOrderData(result);
      setPaymentState('payment');
      setShowWebView(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to initiate payment. Please try again.';
      setPaymentError(msg);
      setPaymentState('idle');
    }
  };

  const handlePaymentSuccess = async (paymentId: string, orderId: string, signature: string) => {
    setShowWebView(false);
    setPaymentState('verifying');
    try {
      await apiPost('/api/v1/payments/verify', {
        razorpayPaymentId: paymentId,
        razorpayOrderId: orderId,
        razorpaySignature: signature,
        expertId,
        visitDate: visitDate.toISOString(),
        bookingType,
      });
      setCompletedType(bookingType);
      setPaymentState('success');
    } catch {
      setPaymentError('Payment verification failed. Please contact support with your payment ID.');
      setPaymentState('idle');
    }
  };

  const handlePaymentFailure = (reason: string) => {
    setShowWebView(false);
    setPaymentError(reason === 'Payment cancelled' ? null : reason);
    setPaymentState('idle');
  };

  const formattedDate = visitDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const isProcessing = paymentState === 'creating-order' || paymentState === 'verifying';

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

      {/* Razorpay WebView modal */}
      <Modal visible={showWebView} animationType="slide" onRequestClose={() => handlePaymentFailure('Payment cancelled')}>
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Complete Payment</Text>
            <Pressable onPress={() => handlePaymentFailure('Payment cancelled')} style={styles.modalClose}>
              <Text style={styles.modalCloseText}>✕</Text>
            </Pressable>
          </View>
          {orderData ? (
            <RazorpayWebView
              orderId={orderData.orderId}
              amount={orderData.amount}
              keyId={orderData.keyId}
              farmerName={farmer?.fullName ?? ''}
              onSuccess={handlePaymentSuccess}
              onFailure={handlePaymentFailure}
            />
          ) : null}
        </SafeAreaView>
      </Modal>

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

        {/* Location */}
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

        {/* Book with Expert */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Book with Expert</Text>

          {paymentState === 'success' ? (
            <View style={styles.successBox}>
              <Text style={styles.successText}>Payment successful! Your booking is confirmed.</Text>
              <Text style={styles.successSub}>
                {completedType === 'CALL'
                  ? 'You will receive a call from the expert shortly.'
                  : 'The expert will reach out before the visit.'}
              </Text>
              <NativeButton
                title="View My Bookings"
                onPress={() => router.replace('/(tabs)/bookings')}
                style={styles.viewBookingsBtn}
              />
            </View>
          ) : (
            <>
              {/* Booking type selector */}
              <View style={styles.bookingTypeRow}>
                <Pressable
                  style={[styles.bookingTypeCard, bookingType === 'FIELD_VISIT' && styles.bookingTypeCardSelected]}
                  onPress={() => setBookingType('FIELD_VISIT')}>
                  <Text style={[styles.bookingTypeLabel, bookingType === 'FIELD_VISIT' && styles.bookingTypeLabelSelected]}>
                    Field Visit
                  </Text>
                  <Text style={[styles.bookingTypePrice, bookingType === 'FIELD_VISIT' && styles.bookingTypePriceSelected]}>
                    {expert?.visitRate ? `₹${expert.visitRate}/visit` : 'Not set'}
                  </Text>
                </Pressable>
                <Pressable
                  style={[styles.bookingTypeCard, bookingType === 'CALL' && styles.bookingTypeCardSelected]}
                  onPress={() => setBookingType('CALL')}>
                  <Text style={[styles.bookingTypeLabel, bookingType === 'CALL' && styles.bookingTypeLabelSelected]}>
                    Call
                  </Text>
                  <Text style={[styles.bookingTypePrice, bookingType === 'CALL' && styles.bookingTypePriceSelected]}>
                    {expert?.callRate ? `₹${expert.callRate}/call` : 'Not set'}
                  </Text>
                </Pressable>
              </View>

              {/* Date picker — only for field visits */}
              {bookingType === 'FIELD_VISIT' && (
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
                </>
              )}

              {paymentError ? <Text style={styles.errorText}>{paymentError}</Text> : null}

              {isProcessing ? (
                <View style={styles.processingRow}>
                  <ActivityIndicator color="#16A34A" />
                  <Text style={styles.processingText}>
                    {paymentState === 'creating-order' ? 'Creating order…' : 'Verifying payment…'}
                  </Text>
                </View>
              ) : (
                <NativeButton
                  title={(() => {
                    const rate = bookingType === 'CALL' ? expert?.callRate : expert?.visitRate;
                    return rate ? `Pay ₹${rate}` : 'Rate not set';
                  })()}
                  disabled={!(bookingType === 'CALL' ? expert?.callRate : expert?.visitRate)}
                  onPress={handlePay}
                  style={styles.actionBtn}
                />
              )}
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
  modalSafe: { flex: 1, backgroundColor: '#fff' },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: { fontSize: 16, fontWeight: '600', color: '#111827' },
  modalClose: { padding: 4 },
  modalCloseText: { fontSize: 18, color: '#6B7280' },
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
  bookingTypeRow: { flexDirection: 'row', gap: 10, marginBottom: 4 },
  bookingTypeCard: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  bookingTypeCardSelected: {
    borderColor: '#16A34A',
    backgroundColor: '#F0FDF4',
  },
  bookingTypeLabel: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 4 },
  bookingTypeLabelSelected: { color: '#16A34A' },
  bookingTypePrice: { fontSize: 13, color: '#6B7280' },
  bookingTypePriceSelected: { color: '#15803D', fontWeight: '500' },
  dateTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 12,
    marginBottom: 12,
  },
  dateTriggerLabel: { fontSize: 14, color: '#6B7280' },
  dateTriggerValue: { fontSize: 14, color: '#111827', fontWeight: '500' },
  processingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 12 },
  processingText: { fontSize: 14, color: '#6B7280' },
  successBox: { backgroundColor: '#F0FDF4', borderRadius: 8, padding: 16 },
  successText: { color: '#16A34A', fontSize: 15, fontWeight: '600', textAlign: 'center' },
  successSub: { color: '#166534', fontSize: 13, textAlign: 'center', marginTop: 4, marginBottom: 12 },
  viewBookingsBtn: { marginTop: 4 },
  errorText: { color: '#EF4444', fontSize: 13, marginBottom: 10 },
  actionBtn: { marginTop: 4 },
});
