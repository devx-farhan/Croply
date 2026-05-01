import { prisma } from "@repo/db";
import { messaging } from "./firebase.js";
import type { NotificationType, OwnerType } from "@repo/db";

interface SendNotificationOptions {
  ownerType: OwnerType;
  ownerId: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, string>;
}

export async function sendNotification(opts: SendNotificationOptions): Promise<void> {
  const { ownerType, ownerId, type, title, body, data } = opts;

  await prisma.notification.create({
    data: { ownerType, ownerId, type, title, body, data: data ?? null },
  });

  const tokens = await prisma.deviceToken.findMany({
    where: { ownerType, ownerId },
    select: { id: true, token: true },
  });

  if (tokens.length === 0) return;

  try {
    const response = await messaging.sendEachForMulticast({
      tokens: tokens.map((t) => t.token),
      notification: { title, body },
      data: data ?? {},
      android: { priority: "high" },
    });

    const staleIds: string[] = [];
    response.responses.forEach((r, i) => {
      if (!r.success && r.error?.code === "messaging/registration-token-not-registered") {
        staleIds.push(tokens[i]!.id);
      }
    });
    if (staleIds.length > 0) {
      await prisma.deviceToken.deleteMany({ where: { id: { in: staleIds } } });
    }
  } catch (err) {
    console.error("[sendNotification] FCM error:", err);
  }
}
