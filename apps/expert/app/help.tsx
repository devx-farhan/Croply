import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY      = '#2563EB';
const PRIMARY_SOFT = '#EFF6FF';
const TEXT_DARK    = '#111827';
const TEXT_MUTED   = '#6B7280';
const SURFACE      = '#FFFFFF';
const BG           = '#F9FAFB';

const PHONE = '+91 8494054608';
const EMAIL = 'support@croply.org';

export default function HelpScreen() {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} hitSlop={8} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={styles.backBtn} />
      </View>

      <View style={styles.body}>
        {/* Icon */}
        <View style={styles.iconWrap}>
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons name="headset" size={48} color={PRIMARY} />
          </View>
          <Text style={styles.iconTitle}>We're here to help</Text>
          <Text style={styles.iconSubtitle}>
            Reach out to our support team anytime — we typically respond within a few hours.
          </Text>
        </View>

        {/* Contact cards */}
        <View style={styles.cards}>
          <Pressable
            style={styles.card}
            onPress={() => Linking.openURL(`tel:${PHONE.replace(/\s/g, '')}`)}>
            <View style={[styles.cardIcon, { backgroundColor: '#DBEAFE' }]}>
              <Ionicons name="call-outline" size={24} color={PRIMARY} />
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.cardLabel}>Helpline</Text>
              <Text style={styles.cardValue}>{PHONE}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
          </Pressable>

          <Pressable
            style={styles.card}
            onPress={() => Linking.openURL(`mailto:${EMAIL}`)}>
            <View style={[styles.cardIcon, { backgroundColor: '#EDE9FE' }]}>
              <Ionicons name="mail-outline" size={24} color="#7C3AED" />
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.cardLabel}>Support Email</Text>
              <Text style={styles.cardValue}>{EMAIL}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
          </Pressable>
        </View>

        <Text style={styles.note}>
          Available Monday – Saturday, 9 AM to 6 PM IST
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },

  header: {
    backgroundColor: PRIMARY,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },

  body: { flex: 1, paddingHorizontal: 20, paddingTop: 32 },

  iconWrap: { alignItems: 'center', marginBottom: 32, gap: 10 },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: PRIMARY_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  iconTitle: { fontSize: 20, fontWeight: '700', color: TEXT_DARK },
  iconSubtitle: {
    fontSize: 14,
    color: TEXT_MUTED,
    textAlign: 'center',
    lineHeight: 21,
    paddingHorizontal: 8,
  },

  cards: { gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: SURFACE,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { flex: 1, gap: 2 },
  cardLabel: { fontSize: 12, color: TEXT_MUTED, fontWeight: '500' },
  cardValue: { fontSize: 15, fontWeight: '700', color: TEXT_DARK },

  note: {
    marginTop: 24,
    fontSize: 13,
    color: TEXT_MUTED,
    textAlign: 'center',
  },
});
