import { type Href, router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Avatar } from '@/components/ui/avatar';
import { NativeButton } from '@/components/ui/native-button';
import { apiGet } from '@/lib/api';

const DOMAINS = [
  'All',
  'Horticulture',
  'Floriculture',
  'Agronomy',
  'Soil Science',
  'Plant Pathology',
  'Entomology',
  'Animal Husbandry',
  'Sericulture',
  'Fisheries',
  'Organic Farming',
  'Irrigation & Water Management',
  'Agricultural Engineering',
];

interface Expert {
  id: string;
  fullName: string;
  domain: string;
  qualification: string;
  yearsOfExp: number;
  profilePicUrl: string | null;
}

export default function ExpertsScreen() {
  const [experts, setExperts] = useState<Expert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeDomain, setActiveDomain] = useState('All');

  const fetchExperts = useCallback(async (domain: string) => {
    setLoading(true);
    setError(null);
    try {
      const path =
        domain === 'All'
          ? '/api/v1/experts'
          : `/api/v1/experts?domain=${encodeURIComponent(domain)}`;
      const data = await apiGet<{ experts: Expert[] }>(path);
      data.experts.forEach((e) =>
        console.log(`[expert profilePicUrl] ${e.fullName}:`, e.profilePicUrl)
      );
      setExperts(data.experts);
    } catch {
      setError('Failed to load experts. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchExperts(activeDomain);
  }, [activeDomain, fetchExperts]);

  const handleDomainPress = (domain: string) => {
    setActiveDomain(domain);
  };

  const handleBookNow = (expert: Expert) => {
    router.push(
      `/checkout?expertId=${expert.id}&expertName=${encodeURIComponent(expert.fullName)}` as Href
    );
  };

  const renderExpert = ({ item }: { item: Expert }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Avatar uri={item.profilePicUrl} name={item.fullName} size={56} />
        <View style={styles.cardInfo}>
          <Text style={styles.expertName}>{item.fullName}</Text>
          <View style={styles.domainBadge}>
            <Text style={styles.domainBadgeText}>{item.domain}</Text>
          </View>
        </View>
      </View>
      <View style={styles.cardMeta}>
        <Text style={styles.metaText}>{item.qualification}</Text>
        <Text style={styles.metaDot}>·</Text>
        <Text style={styles.metaText}>{item.yearsOfExp} yrs exp</Text>
      </View>
      <NativeButton
        title="Book Now"
        onPress={() => handleBookNow(item)}
        style={styles.bookBtn}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.headerBar}>
        <Text style={styles.screenTitle}>Find Experts</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}>
        {DOMAINS.map((d) => (
          <Pressable
            key={d}
            style={[styles.filterChip, activeDomain === d && styles.filterChipActive]}
            onPress={() => handleDomainPress(d)}>
            <Text style={[styles.filterChipText, activeDomain === d && styles.filterChipTextActive]}>
              {d}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator color="#16A34A" size="large" />
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => fetchExperts(activeDomain)} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : experts.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyText}>No experts found in your area.</Text>
        </View>
      ) : (
        <FlatList
          data={experts}
          keyExtractor={(item) => item.id}
          renderItem={renderExpert}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  headerBar: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  filterRow: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterChipActive: {
    backgroundColor: '#F0FDF4',
    borderColor: '#16A34A',
  },
  filterChipText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#16A34A',
    fontWeight: '600',
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  cardInfo: { flex: 1 },
  expertName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  domainBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  domainBadgeText: {
    fontSize: 12,
    color: '#15803D',
    fontWeight: '500',
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  metaText: { fontSize: 13, color: '#6B7280' },
  metaDot: { fontSize: 13, color: '#D1D5DB' },
  bookBtn: { marginTop: 4 },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorText: { color: '#EF4444', fontSize: 14, textAlign: 'center', marginBottom: 12 },
  retryBtn: { paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: '#16A34A', fontWeight: '600', fontSize: 14 },
  emptyText: { color: '#9CA3AF', fontSize: 15, textAlign: 'center' },
});
