import { useCallback } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNotifications } from '@/contexts/notifications';

const PRIMARY = '#16A34A';
const BG = '#F9FAFB';
const SURFACE = '#FFFFFF';
const TEXT_DARK = '#111827';
const TEXT_MUTED = '#6B7280';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  data: Record<string, string> | null;
  readAt: string | null;
  createdAt: string;
}

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const { notifications, unreadCount, isLoading, refresh, markRead } = useNotifications();

  const handlePress = useCallback(async (item: NotificationItem) => {
    if (!item.readAt) await markRead(item.id);
  }, [markRead]);

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <View style={[styles.hero, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.heroTitle}>Notifications</Text>
        <Text style={styles.heroSubtitle}>
          {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
        </Text>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refresh} tintColor={PRIMARY} />}
        contentContainerStyle={notifications.length === 0 ? styles.empty : styles.list}
        ListEmptyComponent={<Text style={styles.emptyText}>No notifications yet</Text>}
        renderItem={({ item }) => (
          <Pressable onPress={() => void handlePress(item)} style={[styles.item, !item.readAt && styles.itemUnread]}>
            <View style={styles.itemContent}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemBody}>{item.body}</Text>
              <Text style={styles.itemDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
            </View>
            {!item.readAt && <View style={styles.dot} />}
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },

  hero: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heroTitle: { fontSize: 22, fontWeight: '700', color: '#FFFFFF' },
  heroSubtitle: { fontSize: 13, color: '#DCFCE7', marginTop: 2 },

  list: { paddingTop: 16, paddingHorizontal: 16, paddingBottom: 40, gap: 8 },
  item: {
    backgroundColor: SURFACE,
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  itemUnread: { borderLeftWidth: 3, borderLeftColor: PRIMARY },
  itemContent: { flex: 1 },
  itemTitle: { fontSize: 15, fontWeight: '600', color: TEXT_DARK, marginBottom: 4 },
  itemBody: { fontSize: 14, color: TEXT_MUTED, marginBottom: 4 },
  itemDate: { fontSize: 12, color: TEXT_MUTED },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: PRIMARY, marginTop: 4, marginLeft: 8 },

  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: TEXT_MUTED, fontSize: 15 },
});
