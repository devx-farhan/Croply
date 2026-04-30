import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Fragment, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/ui/avatar';
import { NativeButton } from '@/components/ui/native-button';
import { apiGet, apiPost } from '@/lib/api';

const PRIMARY = '#16A34A';
const PRIMARY_DARK = '#15803D';
const PRIMARY_SOFT = '#F0FDF4';
const TEXT_DARK = '#111827';
const TEXT_MUTED = '#6B7280';
const SURFACE = '#FFFFFF';
const BG = '#F9FAFB';

type BookingStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

const STATUS_CONFIG: Record<BookingStatus, { color: string; icon: keyof typeof Ionicons.glyphMap; label: string; bg: string }> = {
  PENDING:   { color: '#F59E0B', icon: 'hourglass-outline',       label: 'Awaiting Confirmation', bg: '#FEF3C7' },
  CONFIRMED: { color: '#0284C7', icon: 'calendar-check-outline' as never,   label: 'Confirmed',            bg: '#E0F2FE' },
  COMPLETED: { color: PRIMARY,   icon: 'checkmark-circle-outline', label: 'Completed',            bg: PRIMARY_SOFT },
  CANCELLED: { color: '#EF4444', icon: 'close-circle-outline',     label: 'Cancelled',            bg: '#FEE2E2' },
};

const PAYMENT_LABEL: Record<string, string> = {
  UNPAID: 'Not paid',
  PAID: 'Paid',
  REFUNDED: 'Refunded',
};

interface ExpertInfo {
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

interface ReviewData {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface BookingDetail {
  id: string;
  visitDate: string;
  status: BookingStatus;
  bookingType: 'FIELD_VISIT' | 'CALL';
  paymentStatus: 'UNPAID' | 'PAID' | 'REFUNDED';
  amount: number;
  description?: string | null;
  imageUrls?: string[];
  createdAt: string;
  expert: ExpertInfo;
  review: ReviewData | null;
}

export default function BookingDetailScreen() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const insets = useSafeAreaInsets();
  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  type ReviewFormState = 'idle' | 'submitting' | 'submitted';
  const [reviewState, setReviewState] = useState<ReviewFormState>('idle');
  const [selectedRating, setSelectedRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);

  async function handleSubmitReview() {
    if (selectedRating < 1 || !bookingId) return;
    setReviewError(null);
    setReviewState('submitting');
    try {
      const data = await apiPost<{ review: ReviewData }>('/api/v1/reviews', {
        bookingId,
        rating: selectedRating,
        comment: reviewComment.trim(),
      });
      setBooking((prev) => prev ? { ...prev, review: data.review } : prev);
      setReviewState('submitted');
    } catch (err: unknown) {
      const message = typeof err === 'object' && err !== null && 'error' in err
        ? String((err as { error: string }).error)
        : 'Failed to submit review. Please try again.';
      setReviewError(message);
      setReviewState('idle');
    }
  }

  useEffect(() => {
    if (!bookingId) return;
    void apiGet<{ booking: BookingDetail }>(`/api/v1/bookings/farmer/${bookingId}`)
      .then((d) => setBooking(d.booking))
      .catch(() => setError('Failed to load booking details.'))
      .finally(() => setLoading(false));
  }, [bookingId]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.centered}>
          <ActivityIndicator color={PRIMARY} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (!booking) {
    return (
      <SafeAreaView style={styles.safe}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.centered}>
          <Ionicons name="alert-circle-outline" size={32} color="#D1D5DB" />
          <Text style={styles.errorText}>{error ?? 'Booking not found.'}</Text>
          <Pressable onPress={() => router.back()} hitSlop={6}>
            <Text style={styles.retryText}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const cfg = STATUS_CONFIG[booking.status];
  const isCall = booking.bookingType === 'CALL';
  const isCancelled = booking.status === 'CANCELLED';
  const isPaid = booking.paymentStatus === 'PAID' || booking.paymentStatus === 'REFUNDED';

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

  const expertLocation = [booking.expert.locality, booking.expert.district, booking.expert.state]
    .filter(Boolean)
    .join(', ');

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable style={styles.headerBtn} onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={22} color={TEXT_DARK} />
        </Pressable>
        <Text style={styles.headerTitle}>Booking Details</Text>
        <View style={styles.headerBtn} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>

        {/* Status card */}
        <View style={[styles.statusCard, { backgroundColor: cfg.bg, borderColor: cfg.color + '40' }]}>
          <View style={styles.statusTop}>
            <View style={[styles.statusIconWrap, { backgroundColor: cfg.color + '25' }]}>
              <Ionicons name={cfg.icon} size={26} color={cfg.color} />
            </View>
            <View style={styles.statusInfo}>
              <Text style={[styles.statusLabel, { color: cfg.color }]}>{cfg.label}</Text>
              <Text style={styles.statusDate} numberOfLines={2}>{visitDate}</Text>
            </View>
            <View style={[styles.typeBadge, isCall ? styles.typeBadgeCall : styles.typeBadgeVisit]}>
              <Ionicons name={isCall ? 'call-outline' : 'walk-outline'} size={12} color={isCall ? '#0284C7' : PRIMARY_DARK} />
              <Text style={[styles.typeBadgeText, isCall ? styles.typeBadgeCallText : styles.typeBadgeVisitText]}>
                {isCall ? 'Call' : 'Field Visit'}
              </Text>
            </View>
          </View>
          <Text style={styles.bookedOnText}>Booked on {bookedOn}</Text>
        </View>

        {/* Stepper */}
        <BookingStepBar status={booking.status} />

        {/* Refund notice */}
        {isCancelled && isPaid ? (
          <View style={styles.refundNotice}>
            <Ionicons name="refresh-circle-outline" size={20} color="#DC2626" />
            <View style={{ flex: 1 }}>
              <Text style={styles.refundTitle}>Refund Initiated</Text>
              <Text style={styles.refundText}>
                {booking.paymentStatus === 'REFUNDED'
                  ? 'Your refund has been processed successfully.'
                  : 'Your booking was cancelled. A refund will be credited within 5–7 business days.'}
              </Text>
            </View>
          </View>
        ) : null}

        {/* Expert card */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Expert</Text>
          <View style={styles.card}>
            <View style={styles.expertRow}>
              <Avatar
                uri={booking.expert.profilePicUrl}
                name={booking.expert.fullName}
                size={60}
                style={styles.expertAvatar}
              />
              <View style={styles.expertMeta}>
                <Text style={styles.expertName}>{booking.expert.fullName}</Text>
                <View style={styles.domainBadge}>
                  <Text style={styles.domainBadgeText}>{booking.expert.domain}</Text>
                </View>
                <Text style={styles.expertQual}>{booking.expert.qualification}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <InfoRow icon="briefcase-outline" label="Experience" value={`${booking.expert.yearsOfExp} years`} />
            <InfoRow icon="location-outline" label="Location" value={expertLocation || '—'} />
          </View>
        </View>

        {/* Booking info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Booking Info</Text>
          <View style={styles.card}>
            <InfoRow icon="cash-outline" label="Amount" value={`₹${booking.amount}`} />
            <InfoRow icon="card-outline" label="Payment" value={PAYMENT_LABEL[booking.paymentStatus] ?? '—'} />
            <InfoRow icon="calendar-outline" label="Scheduled" value={visitDate} />
            <InfoRow icon="time-outline" label="Booked On" value={bookedOn} last />
          </View>
        </View>

        {/* Description (CALL only) */}
        {isCall && booking.description ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Problem Description</Text>
            <View style={styles.card}>
              <Text style={styles.descriptionText}>{booking.description}</Text>
            </View>
          </View>
        ) : null}

        {/* Attached photos (CALL only) */}
        {isCall && booking.imageUrls && booking.imageUrls.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Attached Photos</Text>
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

        {/* Review section (COMPLETED bookings only) */}
        {booking.status === 'COMPLETED' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Review</Text>
            {booking.review !== null ? (
              <View style={styles.card}>
                <View style={styles.reviewReadRow}>
                  <View style={{ flexDirection: 'row', gap: 4 }}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Ionicons key={s} name={s <= booking.review!.rating ? 'star' : 'star-outline'} size={20} color={s <= booking.review!.rating ? '#F59E0B' : '#D1D5DB'} />
                    ))}
                  </View>
                  <Text style={styles.reviewReadDate}>
                    {new Date(booking.review.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </Text>
                </View>
                {booking.review.comment ? <Text style={styles.reviewReadComment}>{booking.review.comment}</Text> : null}
                <View style={styles.reviewReadBadge}>
                  <Ionicons name="checkmark-circle" size={14} color={PRIMARY} />
                  <Text style={styles.reviewReadBadgeText}>Review submitted</Text>
                </View>
              </View>
            ) : (
              <View style={styles.card}>
                <Text style={styles.reviewPrompt}>How was your experience with this expert?</Text>
                <View style={{ marginBottom: 14 }}>
                  <StarPicker value={selectedRating} onChange={setSelectedRating} disabled={reviewState === 'submitting'} />
                </View>
                <TextInput
                  style={[styles.reviewCommentInput, reviewState === 'submitting' && { opacity: 0.55 }]}
                  placeholder="Share your experience (optional)"
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={3}
                  maxLength={1000}
                  value={reviewComment}
                  onChangeText={setReviewComment}
                  editable={reviewState !== 'submitting'}
                />
                {reviewError ? <Text style={styles.reviewErrorText}>{reviewError}</Text> : null}
                <NativeButton
                  title="Submit Review"
                  loading={reviewState === 'submitting'}
                  disabled={selectedRating < 1 || reviewState === 'submitting'}
                  onPress={() => { void handleSubmitReview(); }}
                  style={{ marginTop: 8 }}
                />
              </View>
            )}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Star Picker ─────────────────────────────────────────────────────────────

function StarPicker({ value, onChange, disabled }: { value: number; onChange: (v: number) => void; disabled: boolean }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Pressable key={star} onPress={() => !disabled && onChange(star)} hitSlop={6} disabled={disabled}>
          <Ionicons name={star <= value ? 'star' : 'star-outline'} size={32} color={star <= value ? '#F59E0B' : '#D1D5DB'} />
        </Pressable>
      ))}
    </View>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const STEPS = ['Booked', 'Confirmed', 'Completed'];

const DONE_UP_TO: Record<BookingStatus, number> = {
  PENDING: 1,
  CONFIRMED: 2,
  COMPLETED: 3,
  CANCELLED: 1,
};

function BookingStepBar({ status }: { status: BookingStatus }) {
  const doneUpTo = DONE_UP_TO[status];
  const isCancelled = status === 'CANCELLED';
  const isAllDone = status === 'COMPLETED';

  return (
    <View style={styles.stepCard}>
      <View style={styles.stepRow}>
        {STEPS.map((label, i) => {
          const isDone = i < doneUpTo;
          const isCurrent = !isAllDone && !isCancelled && i === doneUpTo;
          const isCancelledStep = isCancelled && i === doneUpTo;

          const circleStyle = [
            styles.stepCircle,
            isDone && styles.stepCircleDone,
            isCurrent && styles.stepCircleCurrent,
            isCancelledStep && styles.stepCircleCancelled,
            !isDone && !isCurrent && !isCancelledStep && styles.stepCircleFuture,
          ];

          const labelColor = isCancelledStep
            ? '#EF4444'
            : isDone || isCurrent
            ? PRIMARY_DARK
            : TEXT_MUTED;

          return (
            <Fragment key={label}>
              <View style={styles.stepItem}>
                <View style={circleStyle}>
                  {isDone ? (
                    <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                  ) : isCurrent ? (
                    <View style={styles.stepDot} />
                  ) : isCancelledStep ? (
                    <Ionicons name="close" size={14} color="#FFFFFF" />
                  ) : null}
                </View>
                <Text style={[styles.stepLabel, { color: labelColor }]}>{label}</Text>
              </View>
              {i < STEPS.length - 1 ? (
                <View style={styles.stepLineWrap}>
                  <View style={[styles.stepLine, i < doneUpTo && styles.stepLineDone]} />
                </View>
              ) : null}
            </Fragment>
          );
        })}
      </View>
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
  last = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.infoRow, !last && styles.infoRowBorder]}>
      <View style={styles.infoIconWrap}>
        <Ionicons name={icon} size={15} color={PRIMARY} />
      </View>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 28 },
  errorText: { fontSize: 14, color: '#EF4444', textAlign: 'center' },
  retryText: { fontSize: 14, fontWeight: '600', color: PRIMARY },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: BG,
    gap: 12,
  },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: SURFACE,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  headerTitle: { flex: 1, fontSize: 16, fontWeight: '700', color: TEXT_DARK, textAlign: 'center' },

  // Scroll
  scroll: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 20, gap: 14 },

  // Status card
  statusCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  statusTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  statusIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusInfo: { flex: 1 },
  statusLabel: { fontSize: 15, fontWeight: '700', marginBottom: 2 },
  statusDate: { fontSize: 13, color: '#374151', lineHeight: 18 },
  bookedOnText: { fontSize: 12, color: TEXT_MUTED },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  typeBadgeCall: { backgroundColor: '#E0F2FE' },
  typeBadgeVisit: { backgroundColor: PRIMARY_SOFT },
  typeBadgeText: { fontSize: 11, fontWeight: '700' },
  typeBadgeCallText: { color: '#0284C7' },
  typeBadgeVisitText: { color: PRIMARY_DARK },

  // Stepper
  stepCard: {
    backgroundColor: SURFACE,
    borderRadius: 18,
    paddingVertical: 20,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start' },
  stepItem: { alignItems: 'center', gap: 6 },
  stepLineWrap: { flex: 1, paddingTop: 14 },
  stepLine: { height: 2, backgroundColor: '#E5E7EB' },
  stepLineDone: { backgroundColor: PRIMARY },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleDone: { backgroundColor: PRIMARY },
  stepCircleCurrent: {
    backgroundColor: SURFACE,
    borderWidth: 2.5,
    borderColor: PRIMARY,
  },
  stepCircleCancelled: { backgroundColor: '#EF4444' },
  stepCircleFuture: { backgroundColor: '#E5E7EB' },
  stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: PRIMARY },
  stepLabel: { fontSize: 10, fontWeight: '700', textAlign: 'center' },

  // Refund notice
  refundNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#FEF2F2',
    borderRadius: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#EF4444',
    padding: 14,
  },
  refundTitle: { fontSize: 13, fontWeight: '700', color: '#991B1B', marginBottom: 2 },
  refundText: { fontSize: 12, color: '#7F1D1D', lineHeight: 18 },

  // Section
  section: { gap: 8 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: TEXT_DARK, paddingHorizontal: 2 },

  // Card
  card: {
    backgroundColor: SURFACE,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },

  // Expert
  expertRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  expertAvatar: { borderRadius: 14 },
  expertMeta: { flex: 1, gap: 4 },
  expertName: { fontSize: 16, fontWeight: '700', color: TEXT_DARK },
  domainBadge: {
    alignSelf: 'flex-start',
    backgroundColor: PRIMARY_SOFT,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  domainBadgeText: { fontSize: 11, fontWeight: '600', color: PRIMARY_DARK },
  expertQual: { fontSize: 12, color: TEXT_MUTED },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginBottom: 4 },

  // Info rows
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  infoRowBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  infoIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: PRIMARY_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 11, color: TEXT_MUTED, fontWeight: '500', marginBottom: 1 },
  infoValue: { fontSize: 14, color: TEXT_DARK, fontWeight: '600' },

  // Description
  descriptionText: { fontSize: 14, color: '#374151', lineHeight: 21 },

  // Images
  imageStrip: { gap: 10, paddingBottom: 4 },
  attachedImage: { width: 120, height: 120, borderRadius: 14 },

  // Review
  reviewPrompt: { fontSize: 14, color: TEXT_DARK, fontWeight: '500', marginBottom: 12 },
  reviewCommentInput: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 10, padding: 10, fontSize: 14, color: TEXT_DARK, minHeight: 80, textAlignVertical: 'top', backgroundColor: '#FAFAFA', marginBottom: 4 },
  reviewErrorText: { fontSize: 12, color: '#EF4444', marginBottom: 4 },
  reviewReadRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  reviewReadDate: { fontSize: 12, color: TEXT_MUTED },
  reviewReadComment: { fontSize: 14, color: '#374151', lineHeight: 20, marginBottom: 10 },
  reviewReadBadge: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  reviewReadBadgeText: { fontSize: 12, fontWeight: '600', color: PRIMARY },
});
