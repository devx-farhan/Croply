import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Platform,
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
import { RazorpayWebView } from '@/components/RazorpayWebView';
import { useAuth } from '@/contexts/auth';
import { apiGet, apiPost, apiPostForm } from '@/lib/api';

const PRIMARY = '#16A34A';
const PRIMARY_DARK = '#15803D';
const PRIMARY_SOFT = '#F0FDF4';
const TEXT_DARK = '#111827';
const TEXT_MUTED = '#6B7280';
const SURFACE = '#FFFFFF';
const BG = '#F9FAFB';

interface ExpertStats {
  calls: number;
  visits: number;
  rating: number | null;
  reviewCount: number;
}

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
  stats: ExpertStats;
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

interface ChargeEstimate {
  expertFee: number;
  travelCharge: number;
  distanceKm: number;
  totalAmount: number;
}

const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(0, 0, 0, 0);
  return d;
};

function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}K+`;
  if (n >= 100) return `${Math.floor(n / 10) * 10}+`;
  return String(n);
}

function buildAbout(expert: ExpertDetail): string {
  const place = [expert.locality, expert.district, expert.state].filter(Boolean).join(', ');
  return `${expert.fullName} is a qualified ${expert.domain} specialist with ${expert.yearsOfExp} years of hands-on experience. Holds ${expert.qualification} and provides on-field visits and consultation calls${place ? ` from ${place}` : ''}. Ready to help diagnose and resolve your farm-related concerns.`;
}

type PaymentState = 'idle' | 'creating-order' | 'payment' | 'verifying' | 'success' | 'failure';

export default function CheckoutScreen() {
  const { expertId, expertName } = useLocalSearchParams<{ expertId: string; expertName: string }>();
  const { farmer } = useAuth();
  const insets = useSafeAreaInsets();

  const [expert, setExpert] = useState<ExpertDetail | null>(null);
  const [expertLoading, setExpertLoading] = useState(true);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [showAboutFull, setShowAboutFull] = useState(false);
  const [showSheet, setShowSheet] = useState(false);

  const [bookingType, setBookingType] = useState<'FIELD_VISIT' | 'CALL'>('FIELD_VISIT');
  const [visitDate, setVisitDate] = useState<Date>(tomorrow);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [callDescription, setCallDescription] = useState('');
  const [callImages, setCallImages] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  const [paymentState, setPaymentState] = useState<PaymentState>('idle');
  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [showWebView, setShowWebView] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [completedType, setCompletedType] = useState<'FIELD_VISIT' | 'CALL' | null>(null);

  const [farmerCoords, setFarmerCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [estimateLoading, setEstimateLoading] = useState(false);
  const [chargeEstimate, setChargeEstimate] = useState<ChargeEstimate | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    if (!expertId) return;
    void apiGet<{ expert: ExpertDetail }>(`/api/v1/experts/${expertId}`)
      .then((d) => setExpert(d.expert))
      .finally(() => setExpertLoading(false));
    void apiGet<{ reviews: ReviewItem[] }>(`/api/v1/reviews/expert/${expertId}`)
      .then((d) => setReviews(d.reviews))
      .finally(() => setReviewsLoading(false));
  }, [expertId]);

  useEffect(() => {
    if (showSheet && bookingType === 'FIELD_VISIT') {
      let cancelled = false;
      const run = async () => {
        setEstimateLoading(true);
        setLocationError(null);
        setChargeEstimate(null);
        try {
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (cancelled) return;
          if (status !== 'granted') {
            setLocationError('Location permission is required to calculate travel charges.');
            return;
          }
          const pos = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          if (cancelled) return;
          const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setFarmerCoords(coords);
          const estimate = await apiGet<ChargeEstimate>(
            `/api/v1/payments/estimate?expertId=${expertId}&farmerLat=${coords.lat}&farmerLng=${coords.lng}&bookingType=FIELD_VISIT`
          );
          if (!cancelled) setChargeEstimate(estimate);
        } catch {
          if (!cancelled) setLocationError('Unable to calculate travel charges. Please try again.');
        } finally {
          if (!cancelled) setEstimateLoading(false);
        }
      };
      void run();
      return () => {
        cancelled = true;
      };
    } else {
      setChargeEstimate(null);
      setLocationError(null);
      setFarmerCoords(null);
      setEstimateLoading(false);
    }
  }, [showSheet, bookingType, expertId]);

  const handleDateChange = (_e: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS !== 'ios') setShowDatePicker(false);
    if (selected) setVisitDate(selected);
  };

  const pickImages = async () => {
    if (callImages.length >= 5) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: Math.max(1, 5 - callImages.length),
      quality: 0.7,
    });
    if (result.canceled) return;
    setUploadingImages(true);
    try {
      const form = new FormData();
      result.assets.forEach((asset, i) => {
        const filename = asset.fileName ?? asset.uri.split('/').pop() ?? `image_${i}.jpg`;
        const match = /\.(\w+)$/.exec(filename);
        const mimeType = asset.mimeType ?? (match ? `image/${match[1]}` : 'image/jpeg');
        form.append('images', { uri: asset.uri, name: filename, type: mimeType } as unknown as Blob);
      });
      const data = await apiPostForm<{ urls: string[] }>('/api/v1/payments/upload-images', form);
      setCallImages((prev) => [...prev, ...data.urls].slice(0, 5));
    } catch (err) {
      console.warn('[checkout] upload failed', err);
      setPaymentError('Failed to upload one or more images. Please try again.');
    } finally {
      setUploadingImages(false);
    }
  };

  const removeImage = (url: string) => {
    setCallImages((prev) => prev.filter((u) => u !== url));
  };

  const handlePay = async () => {
    setPaymentError(null);
    setPaymentState('creating-order');
    try {
      const result = await apiPost<OrderData>('/api/v1/payments/create-order', {
        expertId,
        visitDate: visitDate.toISOString(),
        bookingType,
        ...(bookingType === 'FIELD_VISIT' && farmerCoords
          ? { farmerLat: farmerCoords.lat, farmerLng: farmerCoords.lng }
          : {}),
        ...(bookingType === 'CALL' && callDescription.trim()
          ? { description: callDescription.trim() }
          : {}),
        ...(bookingType === 'CALL' && callImages.length > 0 ? { imageUrls: callImages } : {}),
      });
      setOrderData(result);
      setPaymentState('payment');
      setShowWebView(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to start payment. Please try again.';
      setPaymentError(msg);
      setPaymentState('failure');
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
        ...(bookingType === 'CALL' && callDescription.trim()
          ? { description: callDescription.trim() }
          : {}),
        ...(bookingType === 'CALL' && callImages.length > 0 ? { imageUrls: callImages } : {}),
      });
      setCompletedType(bookingType);
      setPaymentState('success');
      setShowSheet(false);
    } catch {
      setPaymentError('Payment verification failed. Please contact support with your payment ID.');
      setPaymentState('failure');
    }
  };

  const handlePaymentFailure = (reason: string) => {
    setShowWebView(false);
    if (reason === 'Payment cancelled') {
      setPaymentState('idle');
      return;
    }
    setPaymentError(reason);
    setPaymentState('failure');
  };

  if (expertLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.centered}>
          <ActivityIndicator color={PRIMARY} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (!expert) {
    return (
      <SafeAreaView style={styles.safe}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.centered}>
          <Text style={styles.errorText}>Expert not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const stats = expert.stats;
  const formattedDate = visitDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const isProcessing = paymentState === 'creating-order' || paymentState === 'verifying';
  const callRateMissing = !expert.callRate;
  const visitRateMissing = !expert.visitRate;
  const currentRate = bookingType === 'CALL' ? expert.callRate : expert.visitRate;
  const currentRateMissing = bookingType === 'CALL' ? callRateMissing : visitRateMissing;
  const displayTotal = bookingType === 'FIELD_VISIT'
    ? (chargeEstimate?.totalAmount ?? expert.visitRate)
    : expert.callRate;
  const isFieldVisitNotReady =
    bookingType === 'FIELD_VISIT' && (estimateLoading || (!chargeEstimate && !locationError));

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* ── Custom header ─────────────────────────────────────────── */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable style={styles.headerBtn} onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={22} color={TEXT_DARK} />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {expert.fullName}
        </Text>
        <Pressable style={styles.headerBtn} hitSlop={8}>
          <Ionicons name="heart-outline" size={20} color={TEXT_DARK} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        {/* Hero card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <Avatar
              uri={expert.profilePicUrl}
              name={expert.fullName}
              size={72}
              style={styles.heroAvatar}
            />
            <View style={styles.heroInfo}>
              <Text style={styles.heroName}>{expert.fullName}</Text>
              <Text style={styles.heroDomain}>{expert.domain}</Text>
              <Text style={styles.heroQualification}>{expert.qualification}</Text>
            </View>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroLocationRow}>
            <Ionicons name="location-outline" size={14} color="#FFFFFF" />
            <Text style={styles.heroLocation} numberOfLines={1}>
              {[expert.locality, expert.district, expert.state].filter(Boolean).join(', ')}
            </Text>
          </View>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <Stat
            icon="chatbubble-ellipses-outline"
            color="#A855F7"
            bg="#F3E8FF"
            value={formatCount(stats.reviewCount)}
            label="Reviews"
          />
          <Stat
            icon="call-outline"
            color="#0EA5E9"
            bg="#E0F2FE"
            value={formatCount(stats.calls)}
            label="Calls"
          />
          <Stat
            icon="walk-outline"
            color={PRIMARY}
            bg={PRIMARY_SOFT}
            value={formatCount(stats.visits)}
            label="Visits"
          />
          <Stat
            icon="briefcase-outline"
            color="#F59E0B"
            bg="#FEF3C7"
            value={`${expert.yearsOfExp}+`}
            label="Years"
          />
          <Stat
            icon="star"
            color="#F59E0B"
            bg="#FEF3C7"
            value={stats.rating !== null ? stats.rating.toFixed(1) : '—'}
            label="Rating"
          />
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text
            style={styles.aboutText}
            numberOfLines={showAboutFull ? undefined : 3}>
            {buildAbout(expert)}
          </Text>
          {!showAboutFull ? (
            <Pressable onPress={() => setShowAboutFull(true)} hitSlop={6}>
              <Text style={styles.linkText}>view more</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Reviews */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Reviews</Text>
            {reviews.length > 2 ? (
              <Pressable hitSlop={6}>
                <Text style={styles.linkText}>See All</Text>
              </Pressable>
            ) : null}
          </View>

          {reviewsLoading ? (
            <ActivityIndicator color={PRIMARY} style={styles.reviewLoader} />
          ) : reviews.length === 0 ? (
            <Text style={styles.emptyText}>No reviews yet.</Text>
          ) : (
            <View style={{ gap: 12 }}>
              {reviews.slice(0, 3).map((r) => (
                <ReviewCard key={r.id} review={r} />
              ))}
            </View>
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Sticky bottom Book button */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <NativeButton
          title="Book Appointment"
          onPress={() => {
            setPaymentError(null);
            setShowSheet(true);
          }}
          style={styles.bookBtn}
        />
      </View>

      {/* ── Booking sheet ─────────────────────────────────────────── */}
      <Modal
        visible={showSheet}
        transparent
        animationType="slide"
        onRequestClose={() => !isProcessing && setShowSheet(false)}>
        <View style={styles.sheetBackdrop}>
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Book {expert.fullName}</Text>
              <Pressable onPress={() => !isProcessing && setShowSheet(false)} hitSlop={6}>
                <Ionicons name="close" size={22} color={TEXT_MUTED} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.sheetBody}>
              {/* Type selector */}
              <Text style={styles.fieldLabel}>Type</Text>
              <View style={styles.typeRow}>
                <TypeCard
                  selected={bookingType === 'FIELD_VISIT'}
                  icon="walk-outline"
                  title="Field Visit"
                  rate={expert.visitRate}
                  unit="visit"
                  missing={visitRateMissing}
                  onPress={() => setBookingType('FIELD_VISIT')}
                />
                <TypeCard
                  selected={bookingType === 'CALL'}
                  icon="call-outline"
                  title="Call"
                  rate={expert.callRate}
                  unit="call"
                  missing={callRateMissing}
                  onPress={() => setBookingType('CALL')}
                />
              </View>

              {/* Visit-only date picker */}
              {bookingType === 'FIELD_VISIT' ? (
                <>
                  <Text style={styles.fieldLabel}>Visit Date</Text>
                  <Pressable style={styles.dateTrigger} onPress={() => setShowDatePicker(true)}>
                    <Ionicons name="calendar-outline" size={16} color={PRIMARY} />
                    <Text style={styles.dateTriggerText}>{formattedDate}</Text>
                    <Ionicons name="chevron-down" size={16} color={TEXT_MUTED} />
                  </Pressable>
                  {showDatePicker ? (
                    <DateTimePicker
                      value={visitDate}
                      mode="date"
                      minimumDate={new Date()}
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      onChange={handleDateChange}
                    />
                  ) : null}
                </>
              ) : null}

              {/* Call-only description + images */}
              {bookingType === 'CALL' ? (
                <>
                  <Text style={styles.fieldLabel}>Describe your problem</Text>
                  <TextInput
                    multiline
                    value={callDescription}
                    onChangeText={setCallDescription}
                    placeholder="Briefly describe the issue you're facing on the farm…"
                    placeholderTextColor="#9CA3AF"
                    style={styles.textarea}
                    maxLength={2000}
                  />
                  <Text style={styles.helperText}>
                    {callDescription.length}/2000 characters
                  </Text>

                  <Text style={styles.fieldLabel}>Attach photos (optional)</Text>
                  <View style={styles.imageGrid}>
                    {callImages.map((url) => (
                      <View key={url} style={styles.imageItem}>
                        <Image source={{ uri: url }} style={styles.imagePreview} />
                        <Pressable style={styles.imageRemove} onPress={() => removeImage(url)}>
                          <Ionicons name="close" size={14} color="#FFFFFF" />
                        </Pressable>
                      </View>
                    ))}
                    {callImages.length < 5 ? (
                      <Pressable
                        style={styles.imageAdd}
                        onPress={pickImages}
                        disabled={uploadingImages}>
                        {uploadingImages ? (
                          <ActivityIndicator color={PRIMARY} />
                        ) : (
                          <>
                            <Ionicons name="camera-outline" size={22} color={PRIMARY} />
                            <Text style={styles.imageAddText}>Add</Text>
                          </>
                        )}
                      </Pressable>
                    ) : null}
                  </View>
                  <Text style={styles.helperText}>
                    Up to 5 images. Helps the expert understand the issue better.
                  </Text>
                </>
              ) : null}

              {bookingType === 'FIELD_VISIT' ? (
                <View style={styles.chargeBreakdown}>
                  {estimateLoading ? (
                    <View style={styles.estimateLoadingRow}>
                      <ActivityIndicator size="small" color={PRIMARY} />
                      <Text style={styles.estimateLoadingText}>Calculating travel charges…</Text>
                    </View>
                  ) : locationError ? (
                    <Text style={styles.errorInline}>{locationError}</Text>
                  ) : chargeEstimate ? (
                    <>
                      <View style={styles.chargeRow}>
                        <Text style={styles.chargeLabel}>Expert Fee</Text>
                        <Text style={styles.chargeValue}>₹{chargeEstimate.expertFee}</Text>
                      </View>
                      <View style={styles.chargeRow}>
                        <Text style={styles.chargeLabel}>
                          Travel Charges ({chargeEstimate.distanceKm} km)
                        </Text>
                        <Text style={styles.chargeValue}>₹{chargeEstimate.travelCharge}</Text>
                      </View>
                      <View style={styles.chargeDivider} />
                      <View style={styles.chargeRow}>
                        <Text style={styles.chargeTotalLabel}>Total</Text>
                        <Text style={styles.chargeTotalValue}>₹{chargeEstimate.totalAmount}</Text>
                      </View>
                    </>
                  ) : null}
                </View>
              ) : null}

              {paymentError && paymentState !== 'failure' ? (
                <Text style={styles.errorInline}>{paymentError}</Text>
              ) : null}

              <View style={styles.sheetFooter}>
                <View style={styles.sheetTotalCol}>
                  <Text style={styles.sheetTotalLabel}>Total</Text>
                  <Text style={styles.sheetTotalValue}>
                    {currentRateMissing
                      ? '—'
                      : estimateLoading && bookingType === 'FIELD_VISIT'
                        ? '...'
                        : `₹${displayTotal}`}
                  </Text>
                </View>
                {isProcessing ? (
                  <View style={styles.sheetBtnLoading}>
                    <ActivityIndicator color="#FFFFFF" />
                  </View>
                ) : (
                  <NativeButton
                    title={
                      currentRateMissing
                        ? 'Rate not set'
                        : isFieldVisitNotReady
                          ? 'Calculating...'
                          : `Pay ₹${displayTotal}`
                    }
                    disabled={
                      currentRateMissing ||
                      isFieldVisitNotReady ||
                      (bookingType === 'FIELD_VISIT' && !!locationError)
                    }
                    onPress={handlePay}
                    style={styles.sheetBtn}
                  />
                )}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Razorpay WebView */}
      <Modal
        visible={showWebView}
        animationType="slide"
        onRequestClose={() => handlePaymentFailure('Payment cancelled')}>
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Complete Payment</Text>
            <Pressable
              onPress={() => handlePaymentFailure('Payment cancelled')}
              style={styles.modalClose}>
              <Ionicons name="close" size={22} color={TEXT_MUTED} />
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

      {/* Success popup */}
      <Modal visible={paymentState === 'success'} transparent animationType="fade">
        <View style={styles.popupBackdrop}>
          <View style={styles.popupCard}>
            <View style={[styles.popupIcon, { backgroundColor: PRIMARY_SOFT }]}>
              <Ionicons name="checkmark-circle" size={56} color={PRIMARY} />
            </View>
            <Text style={styles.popupTitle}>Booking Confirmed!</Text>
            <Text style={styles.popupSubtitle}>
              {completedType === 'CALL'
                ? 'You will receive a call from the expert shortly.'
                : 'The expert will reach out before the visit.'}
            </Text>
            <View style={styles.popupActions}>
              <Pressable
                style={styles.popupSecondary}
                onPress={() => {
                  setPaymentState('idle');
                }}>
                <Text style={styles.popupSecondaryText}>Done</Text>
              </Pressable>
              <NativeButton
                title="View Bookings"
                onPress={() => {
                  setPaymentState('idle');
                  router.replace('/(tabs)/bookings');
                }}
                style={styles.popupPrimary}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Failure popup */}
      <Modal visible={paymentState === 'failure'} transparent animationType="fade">
        <View style={styles.popupBackdrop}>
          <View style={styles.popupCard}>
            <View style={[styles.popupIcon, { backgroundColor: '#FEE2E2' }]}>
              <Ionicons name="close-circle" size={56} color="#EF4444" />
            </View>
            <Text style={styles.popupTitle}>Booking Failed</Text>
            <Text style={styles.popupSubtitle}>
              {paymentError ?? 'Something went wrong. Please try again.'}
            </Text>
            <View style={styles.popupActions}>
              <Pressable
                style={styles.popupSecondary}
                onPress={() => {
                  setPaymentState('idle');
                }}>
                <Text style={styles.popupSecondaryText}>Close</Text>
              </Pressable>
              <NativeButton
                title="Try Again"
                onPress={() => {
                  setPaymentError(null);
                  setPaymentState('idle');
                  setShowSheet(true);
                }}
                style={styles.popupPrimary}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ──────────────────────────────────────────────────────────────────────
// Sub-components
// ──────────────────────────────────────────────────────────────────────

function Stat({
  icon,
  bg,
  color,
  value,
  label,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  bg: string;
  color: string;
  value: string;
  label: string;
}) {
  return (
    <View style={styles.stat}>
      <View style={[styles.statIcon, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function TypeCard({
  selected,
  icon,
  title,
  rate,
  unit,
  missing,
  onPress,
}: {
  selected: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  rate: number;
  unit: string;
  missing: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.typeCard, selected && styles.typeCardSelected]}
      disabled={missing}>
      <View
        style={[
          styles.typeIcon,
          { backgroundColor: selected ? PRIMARY : PRIMARY_SOFT },
        ]}>
        <Ionicons name={icon} size={18} color={selected ? '#FFFFFF' : PRIMARY} />
      </View>
      <Text style={[styles.typeTitle, selected && styles.typeTitleSelected]}>{title}</Text>
      <Text style={[styles.typeRate, selected && styles.typeRateSelected]}>
        {missing ? 'Not available' : `₹${rate}/${unit}`}
      </Text>
    </Pressable>
  );
}

function ReviewCard({ review }: { review: ReviewItem }) {
  const date = new Date(review.createdAt);
  const diffDays = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  const ago =
    diffDays === 0 ? 'today' : diffDays === 1 ? '1 day ago' : `${diffDays} days ago`;
  return (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <Avatar uri={review.farmer.profilePicUrl} name={review.farmer.fullName} size={36} />
        <View style={{ flex: 1 }}>
          <Text style={styles.reviewerName}>{review.farmer.fullName}</Text>
          <Text style={styles.reviewDate}>{ago}</Text>
        </View>
        <View style={styles.reviewRating}>
          <Ionicons name="star" size={12} color="#F59E0B" />
          <Text style={styles.reviewRatingText}>{review.rating}</Text>
        </View>
      </View>
      <Text style={styles.reviewComment}>{review.comment}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  scroll: { paddingBottom: 20 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { color: '#EF4444', fontSize: 14 },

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
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: TEXT_DARK,
    textAlign: 'center',
  },

  // Hero card
  heroCard: {
    margin: 16,
    backgroundColor: PRIMARY,
    borderRadius: 22,
    padding: 16,
    shadowColor: PRIMARY,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroAvatar: { borderRadius: 18, borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)' },
  heroInfo: { flex: 1 },
  heroName: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  heroDomain: { fontSize: 13, color: '#DCFCE7', marginTop: 2 },
  heroQualification: { fontSize: 11, color: 'rgba(220,252,231,0.75)', marginTop: 2 },
  heroDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.18)', marginVertical: 12 },
  heroLocationRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroLocation: { fontSize: 13, color: '#FFFFFF', flexShrink: 1 },

  // Stats
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    gap: 8,
    marginBottom: 4,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    backgroundColor: SURFACE,
    borderRadius: 14,
    gap: 4,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  statValue: { fontSize: 14, fontWeight: '700', color: TEXT_DARK },
  statLabel: { fontSize: 10, color: TEXT_MUTED, textAlign: 'center' },

  // Sections
  section: { paddingHorizontal: 16, marginTop: 22 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: TEXT_DARK, marginBottom: 8 },
  aboutText: { fontSize: 14, color: TEXT_MUTED, lineHeight: 21 },
  linkText: { color: PRIMARY, fontWeight: '600', fontSize: 13, marginTop: 4 },

  // Reviews
  reviewLoader: { marginVertical: 8 },
  emptyText: { color: '#9CA3AF', fontSize: 14, paddingVertical: 8 },
  reviewCard: {
    backgroundColor: SURFACE,
    borderRadius: 14,
    padding: 14,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  reviewerName: { fontSize: 14, fontWeight: '700', color: TEXT_DARK },
  reviewDate: { fontSize: 11, color: TEXT_MUTED, marginTop: 1 },
  reviewRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  reviewRatingText: { fontSize: 12, fontWeight: '700', color: '#B45309' },
  reviewComment: { fontSize: 13, color: '#374151', lineHeight: 19 },

  // Bottom bar
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: SURFACE,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  bookBtn: { borderRadius: 14, height: 52 },

  // Sheet
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: SURFACE,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    maxHeight: '92%',
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E7EB',
    marginBottom: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: TEXT_DARK, flex: 1 },
  sheetBody: { paddingBottom: 8 },

  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: TEXT_DARK,
    marginTop: 14,
    marginBottom: 8,
  },

  // Type cards
  typeRow: { flexDirection: 'row', gap: 10 },
  typeCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: SURFACE,
  },
  typeCardSelected: { borderColor: PRIMARY, backgroundColor: PRIMARY_SOFT },
  typeIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  typeTitle: { fontSize: 14, fontWeight: '600', color: TEXT_DARK },
  typeTitleSelected: { color: PRIMARY_DARK },
  typeRate: { fontSize: 12, color: TEXT_MUTED, marginTop: 2 },
  typeRateSelected: { color: PRIMARY_DARK, fontWeight: '600' },

  dateTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  dateTriggerText: { flex: 1, fontSize: 14, color: TEXT_DARK, fontWeight: '500' },

  textarea: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: TEXT_DARK,
    minHeight: 96,
    textAlignVertical: 'top',
    backgroundColor: '#F9FAFB',
  },
  helperText: { fontSize: 11, color: TEXT_MUTED, marginTop: 6 },

  imageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  imageItem: { width: 76, height: 76, borderRadius: 12, overflow: 'hidden' },
  imagePreview: { width: '100%', height: '100%' },
  imageRemove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageAdd: {
    width: 76,
    height: 76,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: PRIMARY,
    backgroundColor: PRIMARY_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  imageAddText: { fontSize: 11, color: PRIMARY, fontWeight: '600' },

  errorInline: { color: '#EF4444', fontSize: 13, marginTop: 12 },

  sheetFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  sheetTotalCol: { flex: 1 },
  sheetTotalLabel: { fontSize: 11, color: TEXT_MUTED, fontWeight: '500' },
  sheetTotalValue: { fontSize: 20, fontWeight: '800', color: PRIMARY_DARK },
  sheetBtn: { flex: 1.4, borderRadius: 12, height: 52 },
  sheetBtnLoading: {
    flex: 1.4,
    height: 52,
    borderRadius: 12,
    backgroundColor: PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Charge breakdown
  chargeBreakdown: {
    marginTop: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  chargeRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
  },
  chargeLabel: { fontSize: 13, color: TEXT_MUTED, flex: 1 },
  chargeValue: { fontSize: 13, fontWeight: '600' as const, color: TEXT_DARK },
  chargeDivider: { height: 1, backgroundColor: '#E5E7EB', marginVertical: 2 },
  chargeTotalLabel: { fontSize: 14, fontWeight: '700' as const, color: TEXT_DARK },
  chargeTotalValue: { fontSize: 14, fontWeight: '800' as const, color: PRIMARY_DARK },
  estimateLoadingRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 10,
    paddingVertical: 4,
  },
  estimateLoadingText: { fontSize: 13, color: TEXT_MUTED },

  // Razorpay Modal
  modalSafe: { flex: 1, backgroundColor: '#FFFFFF' },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: { fontSize: 16, fontWeight: '700', color: TEXT_DARK },
  modalClose: { padding: 4 },

  // Popups (success / failure)
  popupBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  popupCard: {
    width: '100%',
    backgroundColor: SURFACE,
    borderRadius: 22,
    padding: 24,
    alignItems: 'center',
  },
  popupIcon: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  popupTitle: { fontSize: 18, fontWeight: '800', color: TEXT_DARK, marginBottom: 6 },
  popupSubtitle: {
    fontSize: 13,
    color: TEXT_MUTED,
    textAlign: 'center',
    marginBottom: 18,
    lineHeight: 18,
  },
  popupActions: { flexDirection: 'row', gap: 10, alignSelf: 'stretch' },
  popupSecondary: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  popupSecondaryText: { fontSize: 14, fontWeight: '600', color: TEXT_DARK },
  popupPrimary: { flex: 1, height: 48, borderRadius: 12 },
});
