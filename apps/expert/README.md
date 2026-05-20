# Croply Expert

React Native / Expo mobile app for **agricultural experts** — the supply side of the Croply marketplace. Experts can manage their profile and availability, view and accept bookings, conduct field visits or phone consultations, and receive push notifications.

- **Bundle ID:** `pro.croply.expert`
- **EAS Project ID:** `a405072a-4d81-4c58-8aff-e60db663e9ca`
- **Framework:** Expo 54, React Native 0.81.5, React 19

---

## Tech stack

| Library | Purpose |
|---|---|
| Expo 54 + Expo Router 6 | Framework + file-based navigation |
| React Native 0.81.5 | Native UI |
| React Hook Form + Zod | Forms and validation |
| React Navigation | Bottom tabs + native stack |
| Expo Secure Store | Secure token/credential storage |
| expo-notifications | Push notifications (FCM) |
| expo-image-picker | Profile photo uploads |
| react-native-reanimated | Animations |
| react-native-gifted-charts | Data visualizations |

---

## Prerequisites

| Tool | Notes |
|---|---|
| Node.js ≥ 18 | Required |
| npm | Comes with Node |
| Expo CLI | `npm install -g expo-cli eas-cli` |
| Android Studio | For Android emulator (or use a physical device) |
| Xcode (macOS only) | For iOS simulator |

---

## Environment variables

Create `apps/expert/.env` with:

| Variable | Description | Example |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | Base URL of the Croply API | See below |

```bash
# Android emulator (uses host machine's localhost via 10.0.2.2)
echo 'EXPO_PUBLIC_API_URL=http://10.0.2.2:3001' > apps/expert/.env

# Physical Android device (use your machine's local IP)
echo 'EXPO_PUBLIC_API_URL=http://192.168.x.x:3001' > apps/expert/.env
```

---

## Local dev setup

```bash
cd apps/expert

# 1. Set up env vars (see above)

# 2. Install dependencies (already done if you ran npm install from root)
npm install

# 3. Start the Expo dev server
npm start
# → Press 'a' to open on Android emulator
# → Scan QR code with Expo Go on a physical device
```

> **Android emulator:** Make sure the emulator is already running in Android Studio before pressing `a`.

> **Expo Go vs dev build:** Most features (push notifications, secure store) require a [development build](https://docs.expo.dev/develop/development-builds/introduction/), not plain Expo Go. For full functionality, use `eas build --profile development --platform android` to create a dev build.

---

## Scripts

| Script | Description |
|---|---|
| `npm start` | Start Expo dev server |
| `npm run android` | Open on connected Android device/emulator |
| `npm run ios` | Open on iOS simulator (macOS only) |
| `npm run web` | Open in web browser |
| `npm run lint` | ESLint |
| `npm run reset-project` | Reset to blank project (moves code to `app-example/`) |

---

## EAS builds

Staging builds are triggered automatically by CI when you push to `stagging` (see `.github/workflows/stagging-cd-expert.yml`). The resulting APK is uploaded to Cloudflare R2.

To trigger a manual build:

```bash
# Preview (staging) build
eas build --platform android --profile preview

# Production build
eas build --platform android --profile production
```

---

## Project structure

```
apps/expert/
├── app/              # Expo Router file-based screens
├── components/       # Reusable UI components
├── contexts/         # React contexts (auth, etc.)
├── constants/        # Theme, colors, terms & conditions
├── assets/           # Images, fonts, splash screen
├── lib/
│   ├── api.ts        # API client (axios / fetch wrapper)
│   ├── notifications.ts  # Push notification registration
│   └── secure-store.ts   # Token storage helpers
├── app.json          # Expo config (bundle ID, permissions, EAS project)
└── eas.json          # EAS build profiles
```
