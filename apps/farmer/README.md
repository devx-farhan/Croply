# Croply Farmer

React Native / Expo mobile app for **farmers** — the demand side of the Croply marketplace. Farmers can browse and book agricultural experts for field visits or phone consultations, track bookings, make payments, and share their location for travel cost calculation.

- **Bundle ID:** `pro.croply.farmer`
- **EAS Project ID:** `3527d643-6347-426d-a88b-6d2aeb48cde4`
- **Framework:** Expo 54, React Native 0.81.5, React 19

---

## Tech stack

| Library | Purpose |
|---|---|
| Expo 54 + Expo Router | Framework + file-based navigation |
| React Native 0.81.5 | Native UI |
| React Hook Form + Zod | Forms and validation |
| React Navigation | Bottom tabs + native stack |
| AsyncStorage | Local data persistence |
| expo-location | GPS location (field visit travel calculation) |
| expo-image-picker | Profile photo + consultation image uploads |
| expo-notifications | Push notifications (FCM) |
| react-native-webview | In-app web views (payment flow, etc.) |
| react-native-datetimepicker | Date/time selection for bookings |

---

## Prerequisites

Same as the Expert app:

| Tool | Notes |
|---|---|
| Node.js ≥ 18 | Required |
| npm | Comes with Node |
| Expo CLI | `npm install -g expo-cli eas-cli` |
| Android Studio | For Android emulator (or use a physical device) |
| Xcode (macOS only) | For iOS simulator |

---

## Runtime permissions

The Farmer app requests the following permissions at runtime:

| Permission | Why |
|---|---|
| `ACCESS_FINE_LOCATION` / `ACCESS_COARSE_LOCATION` | Calculate travel distance for field visit bookings |
| `RECORD_AUDIO` | In-app call consultations |
| Camera & Photos | Profile photo and expert consultation uploads |

---

## Environment variables

Create `apps/farmer/.env` with:

| Variable | Description | Example |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | Base URL of the Croply API | See below |

```bash
# Android emulator
echo 'EXPO_PUBLIC_API_URL=http://10.0.2.2:3001' > apps/farmer/.env

# Physical Android device (use your machine's local IP)
echo 'EXPO_PUBLIC_API_URL=http://192.168.x.x:3001' > apps/farmer/.env
```

---

## Local dev setup

```bash
cd apps/farmer

# 1. Set up env vars (see above)

# 2. Install dependencies (already done if you ran npm install from root)
npm install

# 3. Start the Expo dev server
npm start
# → Press 'a' to open on Android emulator
# → Scan QR code with Expo Go on a physical device
```

> **Location on emulator:** Extended Controls → Location in Android Studio allows you to send mock GPS coordinates to the emulator.

> **Development build:** Like the Expert app, full functionality (push notifications, secure store) requires a dev build rather than plain Expo Go. Run `eas build --profile development --platform android` for a full dev build.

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

Staging builds are triggered automatically by CI when you push to `stagging` (see `.github/workflows/stagging-cd-farmer.yml`). The resulting APK is uploaded to Cloudflare R2.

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
apps/farmer/
├── app/              # Expo Router file-based screens
├── components/       # Reusable UI components
├── assets/           # Images, fonts, splash screen
├── lib/
│   ├── api.ts        # API client
│   ├── notifications.ts  # Push notification registration
│   └── secure-store.ts   # Token storage helpers
├── app.json          # Expo config (bundle ID, permissions, EAS project)
└── eas.json          # EAS build profiles
```
