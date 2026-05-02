import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { type Href, router } from 'expo-router';
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRef, useState } from 'react';
import { NativeButton } from '@/components/ui/native-button';

const PRIMARY      = '#16A34A';
const PRIMARY_SOFT = '#F0FDF4';
const TEXT_DARK    = '#111827';
const TEXT_MUTED   = '#6B7280';

const { width: SCREEN_W } = Dimensions.get('window');

const SLIDES = [
  {
    image: require('@/assets/images/step1.png') as number,
    title: 'Expert Agricultural\nGuidance',
    subtitle:
      'Connect with certified agri-experts in horticulture, soil science, and more.',
  },
  {
    image: require('@/assets/images/step2.png') as number,
    title: 'Book Consultations\nin Minutes',
    subtitle:
      'Flexible video or phone calls scheduled around your farming day.',
  },
  {
    image: require('@/assets/images/step3.png') as number,
    title: 'Grow Better,\nEarn More',
    subtitle:
      'Science-backed advice that improves your yield, season after season.',
  },
];

async function markSeen() {
  await AsyncStorage.setItem('@croply/onboarding_seen', 'true');
}

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [active, setActive] = useState(0);
  const isLast = active === SLIDES.length - 1;
  const scrollRef = useRef<ScrollView>(null);

  const handleNext = async () => {
    if (isLast) {
      await markSeen();
      router.replace('/(auth)/signup' as Href);
    } else {
      const next = active + 1;
      scrollRef.current?.scrollTo({ x: next * SCREEN_W, animated: true });
      setActive(next);
    }
  };

  const handleMomentumScrollEnd = (e: { nativeEvent: { contentOffset: { x: number } } }) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_W);
    setActive(index);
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

      {/* Slides */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        scrollEventThrottle={16}
        style={styles.slideScroll}
      >
        {SLIDES.map((s, i) => (
          <View key={i} style={styles.slidePage}>
            <View style={styles.illustrationWrap}>
              <View style={styles.illustrationCircle}>
                <Image source={s.image} style={styles.illustrationImage} resizeMode="contain" />
              </View>
            </View>
            <View style={styles.textBlock}>
              <Text style={styles.slideTitle}>{s.title}</Text>
              <Text style={styles.slideSubtitle}>{s.subtitle}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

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

  slideScroll: { flex: 1 },
  slidePage: {
    width: SCREEN_W,
    flex: 1,
  },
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
  illustrationImage: {
    width: '85%',
    height: '85%',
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
