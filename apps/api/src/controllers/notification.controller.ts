import { prisma } from "@repo/db";
import type { Request, Response } from "express";
import { registerTokenSchema, unregisterTokenSchema } from "../validators/notification.validator.js";
import type { OwnerType } from "@repo/db";

function getOwnerType(role: string | undefined): OwnerType | null {
  if (role === "expert") return "EXPERT";
  if (role === "farmer") return "FARMER";
  return null;
}

export async function registerToken(req: Request, res: Response): Promise<void> {
  const ownerType = getOwnerType(req.user?.role);
  if (!ownerType) { res.status(403).json({ error: "Invalid role" }); return; }

  const parsed = registerTokenSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.flatten() }); return; }

  try {
    await prisma.deviceToken.upsert({
      where: { token: parsed.data.token },
      update: { ownerType, ownerId: req.user!.id },
      create: { token: parsed.data.token, ownerType, ownerId: req.user!.id },
    });
    res.json({ ok: true });
  } catch (err) {
    console.error("[registerToken] error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function unregisterToken(req: Request, res: Response): Promise<void> {
  const parsed = unregisterTokenSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.flatten() }); return; }

  try {
    await prisma.deviceToken.deleteMany({ where: { token: parsed.data.token } });
    res.json({ ok: true });
  } catch (err) {
    console.error("[unregisterToken] error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function getNotifications(req: Request, res: Response): Promise<void> {
  const ownerType = getOwnerType(req.user?.role);
  if (!ownerType) { res.status(403).json({ error: "Invalid role" }); return; }

  const cursor = req.query["cursor"] as string | undefined;
  const take = 20;

  try {
    const notifications = await prisma.notification.findMany({
      where: { ownerType, ownerId: req.user!.id },
      orderBy: { createdAt: "desc" },
      take,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      select: { id: true, title: true, body: true, type: true, data: true, readAt: true, createdAt: true },
    });
    const nextCursor = notifications.length === take ? notifications[notifications.length - 1]!.id : null;
    res.json({ notifications, nextCursor });
  } catch (err) {
    console.error("[getNotifications] error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function markRead(req: Request, res: Response): Promise<void> {
  const ownerType = getOwnerType(req.user?.role);
  if (!ownerType) { res.status(403).json({ error: "Invalid role" }); return; }

  const { id } = req.params;
  try {
    const n = await prisma.notification.findUnique({ where: { id } });
    if (!n || n.ownerId !== req.user!.id) { res.status(404).json({ error: "Not found" }); return; }
    await prisma.notification.update({ where: { id }, data: { readAt: new Date() } });
    res.json({ ok: true });
  } catch (err) {
    console.error("[markRead] error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function getUnreadCount(req: Request, res: Response): Promise<void> {
  const ownerType = getOwnerType(req.user?.role);
  if (!ownerType) { res.status(403).json({ error: "Invalid role" }); return; }

  try {
    const count = await prisma.notification.count({
      where: { ownerType, ownerId: req.user!.id, readAt: null },
    });
    res.json({ count });
  } catch (err) {
    console.error("[getUnreadCount] error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}
