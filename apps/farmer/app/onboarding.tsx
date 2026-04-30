import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { type Href, router } from 'expo-router';
import {
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';
import { NativeButton } from '@/components/ui/native-button';

const PRIMARY      = '#16A34A';
const PRIMARY_SOFT = '#F0FDF4';
const TEXT_DARK    = '#111827';
const TEXT_MUTED   = '#6B7280';

const { width: SCREEN_W } = Dimensions.get('window');

const SLIDES = [
  {
    icon: ({ size, color }: { size: number; color: string }) => (
      <MaterialCommunityIcons name="leaf" size={size} color={color} />
    ),
    title: 'Expert Agricultural\nGuidance',
    subtitle:
      'Connect with certified agri-experts in horticulture, soil science, and more.',
  },
  {
    icon: ({ size, color }: { size: number; color: string }) => (
      <Ionicons name="calendar-outline" size={size} color={color} />
    ),
    title: 'Book Consultations\nin Minutes',
    subtitle:
      'Flexible video or phone calls scheduled around your farming day.',
  },
  {
    icon: ({ size, color }: { size: number; color: string }) => (
      <MaterialCommunityIcons name="sprout" size={size} color={color} />
    ),
    title: 'Grow Better,\nEarn More',
    subtitle:
      'Science-backed advice that improves your yield, season after season.',
  },
] as const;

async function markSeen() {
  await AsyncStorage.setItem('@croply/onboarding_seen', 'true');
}

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [active, setActive] = useState(0);
  const isLast = active === SLIDES.length - 1;
  const slide = SLIDES[active];

  const handleNext = async () => {
    if (isLast) {
      await markSeen();
      router.replace('/(auth)/signup' as Href);
    } else {
      setActive((s) => s + 1);
    }
  };

  const handleSkip = async () => {
    await markSeen();
    router.replace('/(auth)/login' as Href);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      {/* Decorative bubbles */}
      <View style={[styles.bubble, { width: 220, height: 220, top: -70, right: -70, opacity: 0.6 }]} />
      <View style={[styles.bubble, { width: 110, height: 110, top: 120, left: -40, opacity: 0.4 }]} />
      <View style={[styles.bubble, { width: 70, height: 70, top: 240, right: 24, opacity: 0.3 }]} />
      <View style={[styles.bubble, { width: 140, height: 140, bottom: 180, left: -50, opacity: 0.2 }]} />
      <View style={[styles.bubble, { width: 55, height: 55, bottom: 120, right: 36, opacity: 0.35 }]} />

      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: insets.top > 0 ? 8 : 16 }]}>
        <View style={styles.wordmark}>
          <MaterialCommunityIcons name="leaf" size={22} color={PRIMARY} />
          <Text style={styles.brandName}>Croply</Text>
        </View>
        {!isLast && (
          <Pressable onPress={handleSkip} hitSlop={8}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        )}
      </View>

      {/* Illustration */}
      <View style={styles.illustrationWrap}>
        <View style={styles.illustrationCircle}>
          {slide.icon({ size: 100, color: PRIMARY })}
        </View>
      </View>

      {/* Text */}
      <View style={styles.textBlock}>
        <Text style={styles.slideTitle}>{slide.title}</Text>
        <Text style={styles.slideSubtitle}>{slide.subtitle}</Text>
      </View>

      {/* Dots */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === active && styles.dotActive]}
          />
        ))}
      </View>

      {/* Bottom actions */}
      <View style={[styles.bottomSection, { paddingBottom: Math.max(insets.bottom, 24) }]}>
        <NativeButton
          title={isLast ? 'Get Started' : 'Next'}
          onPress={handleNext}
          style={styles.mainBtn}
        />
        {isLast ? (
          <Pressable onPress={handleSkip} hitSlop={8} style={styles.signinLink}>
            <Text style={styles.signinLinkText}>
              Already have an account?{' '}
              <Text style={styles.signinLinkBold}>Sign in</Text>
            </Text>
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },

  bubble: {
    position: 'absolute',
    backgroundColor: PRIMARY_SOFT,
    borderRadius: 1000,
  },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 8,
  },
  wordmark: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  brandName: { fontSize: 22, fontWeight: '800', color: PRIMARY },
  skipText: { fontSize: 14, color: TEXT_MUTED, fontWeight: '500' },

  illustrationWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationCircle: {
    width: Math.min(SCREEN_W * 0.65, 260),
    height: Math.min(SCREEN_W * 0.65, 260),
    borderRadius: 1000,
    backgroundColor: PRIMARY_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
  },

  textBlock: {
    paddingHorizontal: 32,
    alignItems: 'center',
    gap: 10,
    marginBottom: 28,
  },
  slideTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: TEXT_DARK,
    textAlign: 'center',
    lineHeight: 34,
  },
  slideSubtitle: {
    fontSize: 14,
    color: TEXT_MUTED,
    textAlign: 'center',
    lineHeight: 21,
  },

  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginBottom: 28,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D1FAE5',
  },
  dotActive: {
    width: 20,
    backgroundColor: PRIMARY,
    borderRadius: 4,
  },

  bottomSection: {
    paddingHorizontal: 24,
    gap: 16,
    alignItems: 'center',
  },
  mainBtn: {
    borderRadius: 28,
    height: 54,
    alignSelf: 'stretch',
  },
  signinLink: { paddingVertical: 4 },
  signinLinkText: { fontSize: 14, color: TEXT_MUTED },
  signinLinkBold: { color: PRIMARY, fontWeight: '600' },
});
