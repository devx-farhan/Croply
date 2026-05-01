import { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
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
  const { notifications, isLoading, refresh, markRead } = useNotifications();

  const handlePress = useCallback(async (item: NotificationItem) => {
    if (!item.readAt) await markRead(item.id);
    if (item.data?.bookingId) {
      router.push(`/booking-detail?id=${item.data.bookingId}`);
    }
  }, [markRead]);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Notifications</Text>
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        refreshing={isLoading}
        onRefresh={refresh}
        contentContainerStyle={notifications.length === 0 ? styles.empty : undefined}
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
  container: { flex: 1, backgroundColor: BG },
  header: { fontSize: 24, fontWeight: '700', color: TEXT_DARK, paddingHorizontal: 20, paddingVertical: 16 },
  item: {
    backgroundColor: SURFACE,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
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
