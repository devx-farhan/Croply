import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import { readFileSync } from "fs";

if (!getApps().length) {
  const path = process.env["FIREBASE_SERVICE_ACCOUNT_PATH"];
  if (!path) throw new Error("FIREBASE_SERVICE_ACCOUNT_PATH env var is required");
  const serviceAccount = JSON.parse(readFileSync(path, "utf8"));
  initializeApp({ credential: cert(serviceAccount) });
}

export const messaging = getMessaging();
