import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { apiGet, apiPost } from "@/lib/api";
import { useAuth } from "@/contexts/auth";

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  type: string;
  data: Record<string, string> | null;
  readAt: string | null;
  createdAt: string;
}

interface NotificationsContextValue {
  notifications: NotificationItem[];
  unreadCount: number;
  isLoading: boolean;
  refresh: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const [notifData, countData] = await Promise.all([
        apiGet<{ notifications: NotificationItem[] }>("/api/v1/notifications"),
        apiGet<{ count: number }>("/api/v1/notifications/unread-count"),
      ]);
      setNotifications(notifData.notifications);
      setUnreadCount(countData.count);
    } catch (err) {
      console.error("[NotificationsProvider] refresh error:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const markRead = useCallback(async (id: string) => {
    try {
      await apiPost(`/api/v1/notifications/${id}/read`, {});
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, readAt: new Date().toISOString() } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      console.error("[NotificationsProvider] markRead error:", err);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    void refresh();

    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as Record<string, string> | undefined;
      if (data?.bookingId) {
        router.push(`/booking-detail?id=${data.bookingId}`);
      }
      void refresh();
    });

    const receivedSub = Notifications.addNotificationReceivedListener(() => {
      void refresh();
    });

    return () => {
      Notifications.removeNotificationSubscription(responseSub);
      Notifications.removeNotificationSubscription(receivedSub);
    };
  }, [token, refresh, router]);

  return (
    <NotificationsContext.Provider value={{ notifications, unreadCount, isLoading, refresh, markRead }}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications(): NotificationsContextValue {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used inside NotificationsProvider");
  return ctx;
}
