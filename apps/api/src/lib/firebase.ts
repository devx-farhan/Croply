import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";

if (!getApps().length) {
  const raw = process.env["FIREBASE_SERVICE_ACCOUNT_JSON"];
  if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON env var is required");
  const serviceAccount = JSON.parse(Buffer.from(raw, "base64").toString("utf8"));
  initializeApp({ credential: cert(serviceAccount) });
}

export const messaging = getMessaging();
