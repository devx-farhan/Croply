import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { type Href, router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/auth';
import { apiGet } from '@/lib/api';

const PRIMARY = '#16A34A';
const PRIMARY_DARK = '#15803D';
const TEXT_DARK = '#111827';
const TEXT_MUTED = '#6B7280';
const SURFACE = '#FFFFFF';
const BG = '#F9FAFB';

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

interface Category {
  label: string;
  icon: IconName;
  bg: string;
  fg: string;
}

const CATEGORIES: Category[] = [
  { label: 'All', icon: 'view-grid-outline', bg: '#DCFCE7', fg: '#16A34A' },
  { label: 'Horticulture', icon: 'leaf', bg: '#DCFCE7', fg: '#16A34A' },
  { label: 'Floriculture', icon: 'flower', bg: '#FCE7F3', fg: '#DB2777' },
  { label: 'Agronomy', icon: 'sprout', bg: '#FEF3C7', fg: '#D97706' },
  { label: 'Soil Science', icon: 'layers-triple', bg: '#FEF3C7', fg: '#92400E' },
  { label: 'Plant Pathology', icon: 'bug', bg: '#FEE2E2', fg: '#DC2626' },
  { label: 'Entomology', icon: 'spider', bg: '#FFEDD5', fg: '#EA580C' },
  { label: 'Animal Husbandry', icon: 'cow', bg: '#EDE9FE', fg: '#7C3AED' },
  { label: 'Sericulture', icon: 'bug-outline', bg: '#CFFAFE', fg: '#0891B2' },
  { label: 'Fisheries', icon: 'fish', bg: '#DBEAFE', fg: '#2563EB' },
  { label: 'Organic Farming', icon: 'leaf-circle', bg: '#D1FAE5', fg: '#059669' },
  { label: 'Irrigation & Water Management', icon: 'water', bg: '#E0F2FE', fg: '#0284C7' },
  { label: 'Agricultural Engineering', icon: 'tractor', bg: '#F3F4F6', fg: '#4B5563' },
];

const CATEGORY_BY_LABEL: Record<string, Category> = CATEGORIES.reduce(
  (acc, c) => {
    acc[c.label] = c;
    return acc;
  },
  {} as Record<string, Category>
);

interface Expert {
  id: string;
  fullName: string;
  domain: string;
  qualification: string;
  yearsOfExp: number;
  visitRate: number;
  callRate: number;
  profilePicUrl: string | null;
  rating: number | null;
  reviewCount: number;
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  if (h < 21) return 'Evening';
  return 'Night';
}

function firstName(name?: string | null, email?: string | null): string {
  if (name && name.trim().length > 0) return name.trim().split(/\s+/)[0]!;
  if (email) return email.split('@')[0]!;
  return 'there';
}

function shortLabel(label: string): string {
  if (label === 'Irrigation & Water Management') return 'Irrigation';
  if (label === 'Agricultural Engineering') return 'Agri Engg';
  if (label === 'Animal Husbandry') return 'Husbandry';
  return label;
}

export default function ExpertsScreen() {
  const { farmer } = useAuth();
  const insets = useSafeAreaInsets();

  const [experts, setExperts] = useState<Expert[]>([]);
  const [expertsLoading, setExpertsLoading] = useState(true);
  const [expertsError, setExpertsError] = useState<string | null>(null);

  const [activeDomain, setActiveDomain] = useState('All');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchInput]);

  const fetchExperts = useCallback(async (domain: string, search: string) => {
    setExpertsLoading(true);
    setExpertsError(null);
    try {
      const params = new URLSearchParams();
      if (domain !== 'All') params.set('domain', domain);
      if (search.length > 0) params.set('search', search);
      const qs = params.toString();
      const path = qs.length > 0 ? `/api/v1/experts?${qs}` : '/api/v1/experts';
      const data = await apiGet<{ experts: Expert[] }>(path);
      setExperts(data.experts);
    } catch {
      setExpertsError('Failed to load experts. Please try again.');
    } finally {
      setExpertsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchExperts(activeDomain, debouncedSearch);
  }, [activeDomain, debouncedSearch, fetchExperts]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchExperts(activeDomain, debouncedSearch);
    setRefreshing(false);
  }, [activeDomain, debouncedSearch, fetchExperts]);

  const handleBookNow = (expert: Expert) => {
    router.push(
      `/checkout?expertId=${expert.id}&expertName=${encodeURIComponent(expert.fullName)}` as Href
    );
  };

  const greetingName = firstName(farmer?.fullName, farmer?.email);

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={PRIMARY} />
        }>
        {/* ── Hero header ──────────────────────────────────────────────── */}
        <View style={[styles.hero, { paddingTop: insets.top + 16 }]}>
          <View style={styles.heroTopRow}>
            <Avatar uri={farmer?.profilePicUrl} name={farmer?.fullName} size={48} />
            <View style={styles.heroGreeting}>
              <Text style={styles.heroGreetingTitle}>
                {getGreeting()}, {greetingName}!
              </Text>
              <Text style={styles.heroGreetingSubtitle}>How can we help your farm today?</Text>
            </View>
            <Pressable
              style={styles.heroIconBtn}
              onPress={() => router.push('/(tabs)/bookings' as Href)}
              hitSlop={6}>
              <Ionicons name="notifications-outline" size={20} color="#FFFFFF" />
            </Pressable>
          </View>

          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={18} color={TEXT_MUTED} />
            <TextInput
              value={searchInput}
              onChangeText={setSearchInput}
              placeholder="Find an expert by name…"
              placeholderTextColor="#9CA3AF"
              style={styles.searchInput}
              returnKeyType="search"
              autoCorrect={false}
              autoCapitalize="words"
            />
            {searchInput.length > 0 ? (
              <Pressable onPress={() => setSearchInput('')} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color="#9CA3AF" />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* ── Categories ──────────────────────────────────────────────── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Categories</Text>
            {activeDomain !== 'All' ? (
              <Pressable onPress={() => setActiveDomain('All')} hitSlop={6}>
                <Text style={styles.sectionAction}>Clear</Text>
              </Pressable>
            ) : null}
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}>
            {CATEGORIES.map((c) => {
              const active = activeDomain === c.label;
              return (
                <Pressable
                  key={c.label}
                  onPress={() => setActiveDomain(c.label)}
                  style={styles.categoryItem}>
                  <View
                    style={[
                      styles.categoryIcon,
                      { backgroundColor: c.bg },
                      active && styles.categoryIconActive,
                    ]}>
                    <MaterialCommunityIcons
                      name={c.icon}
                      size={26}
                      color={active ? '#FFFFFF' : c.fg}
                    />
                  </View>
                  <Text
                    style={[styles.categoryLabel, active && styles.categoryLabelActive]}
                    numberOfLines={1}>
                    {shortLabel(c.label)}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* ── Experts list ────────────────────────────────────────────── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {debouncedSearch.length > 0
                ? `Results for “${debouncedSearch}”`
                : activeDomain === 'All'
                  ? 'Popular Experts'
                  : activeDomain}
            </Text>
            {experts.length > 0 ? (
              <Text style={styles.sectionCount}>{experts.length}</Text>
            ) : null}
          </View>

          {expertsLoading ? (
            <View style={styles.listState}>
              <ActivityIndicator color={PRIMARY} size="large" />
            </View>
          ) : expertsError ? (
            <View style={styles.listState}>
              <Text style={styles.errorText}>{expertsError}</Text>
              <Pressable
                onPress={() => fetchExperts(activeDomain, debouncedSearch)}
                style={styles.retryBtn}>
                <Text style={styles.retryText}>Retry</Text>
              </Pressable>
            </View>
          ) : experts.length === 0 ? (
            <View style={styles.listState}>
              <Ionicons name="search-outline" size={28} color="#D1D5DB" />
              <Text style={styles.emptyText}>
                {debouncedSearch.length > 0
                  ? 'No experts matched your search.'
                  : 'No experts found in this category.'}
              </Text>
            </View>
          ) : (
            <View style={styles.expertList}>
              {experts.map((item) => {
                const cat = CATEGORY_BY_LABEL[item.domain];
                return (
                  <Pressable
                    key={item.id}
                    style={styles.expertCard}
                    onPress={() => handleBookNow(item)}>
                    <Avatar
                      uri={item.profilePicUrl}
                      name={item.fullName}
                      size={64}
                      style={styles.expertAvatar}
                    />
                    <View style={styles.expertBody}>
                      <View style={styles.expertTopRow}>
                        <Text style={styles.expertName} numberOfLines={1}>
                          {item.fullName}
                        </Text>
                      </View>
                      <View style={styles.expertMetaLine}>
                        {cat ? (
                          <MaterialCommunityIcons name={cat.icon} size={13} color={cat.fg} />
                        ) : null}
                        <Text style={styles.expertDomain} numberOfLines={1}>
                          {item.domain}
                        </Text>
                      </View>
                      <View style={styles.expertMetaLine}>
                        <Ionicons name="star" size={13} color="#F59E0B" />
                        {item.reviewCount > 0 ? (
                          <>
                            <Text style={styles.ratingText}>
                              {(item.rating ?? 0).toFixed(1)}
                            </Text>
                            <Text style={styles.reviewCount}>
                              ({item.reviewCount}{' '}
                              {item.reviewCount === 1 ? 'Review' : 'Reviews'})
                            </Text>
                          </>
                        ) : (
                          <Text style={styles.reviewCount}>No reviews yet</Text>
                        )}
                      </View>
                    </View>
                    <View style={styles.priceCol}>
                      <View style={styles.priceRow}>
                        <Ionicons name="walk-outline" size={12} color={PRIMARY_DARK} />
                        <Text style={styles.priceText}>₹{item.visitRate}</Text>
                      </View>
                      <Text style={styles.priceLabel}>visit</Text>
                      <View style={styles.priceDivider} />
                      <View style={styles.priceRow}>
                        <Ionicons name="call-outline" size={12} color={PRIMARY_DARK} />
                        <Text style={styles.priceText}>₹{item.callRate}</Text>
                      </View>
                      <Text style={styles.priceLabel}>call</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  scroll: { paddingBottom: 120 },

  // Hero
  hero: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heroTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroGreeting: { flex: 1 },
  heroGreetingTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  heroGreetingSubtitle: { color: '#DCFCE7', fontSize: 13, marginTop: 2 },
  heroIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 48,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  searchInput: { flex: 1, fontSize: 14, color: TEXT_DARK, paddingVertical: 0 },

  // Section
  section: { paddingHorizontal: 16, marginTop: 22 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    paddingHorizontal: 4,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: TEXT_DARK },
  sectionAction: { fontSize: 13, fontWeight: '600', color: PRIMARY },
  sectionCount: { fontSize: 12, fontWeight: '600', color: TEXT_MUTED },

  // Categories
  categoryRow: { paddingHorizontal: 4, gap: 16, paddingVertical: 4 },
  categoryItem: {
    alignItems: 'center',
    gap: 8,
    width: 72,
  },
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryIconActive: {
    backgroundColor: PRIMARY,
  },
  categoryLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: TEXT_MUTED,
    textAlign: 'center',
  },
  categoryLabelActive: {
    color: PRIMARY_DARK,
    fontWeight: '700',
  },

  // Experts
  expertList: { gap: 12 },
  expertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: SURFACE,
    borderRadius: 18,
    padding: 14,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  expertAvatar: { borderRadius: 14 },
  expertBody: { flex: 1, gap: 4 },
  expertTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  expertName: { fontSize: 15, fontWeight: '700', color: TEXT_DARK, flex: 1 },
  expertMetaLine: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  expertDomain: { fontSize: 12, color: TEXT_MUTED, flexShrink: 1 },
  ratingText: { fontSize: 12, color: TEXT_DARK, fontWeight: '700' },
  reviewCount: { fontSize: 12, color: TEXT_MUTED },

  // Price column
  priceCol: {
    alignItems: 'flex-end',
    minWidth: 64,
    paddingLeft: 8,
    borderLeftWidth: 1,
    borderLeftColor: '#F3F4F6',
  },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  priceText: { fontSize: 14, fontWeight: '700', color: PRIMARY_DARK },
  priceLabel: { fontSize: 10, color: TEXT_MUTED, marginTop: 1 },
  priceDivider: {
    width: 24,
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 6,
  },

  // States
  listState: { alignItems: 'center', justifyContent: 'center', padding: 28, gap: 10 },
  errorText: { color: '#EF4444', fontSize: 14, textAlign: 'center' },
  retryBtn: { paddingHorizontal: 20, paddingVertical: 8 },
  retryText: { color: PRIMARY, fontWeight: '600', fontSize: 14 },
  emptyText: { color: '#9CA3AF', fontSize: 14, textAlign: 'center' },
});
