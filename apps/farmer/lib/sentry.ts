import * as Sentry from '@sentry/react-native';
import Constants from 'expo-constants';

export const navigationIntegration = Sentry.reactNavigationIntegration({
  enableTimeToInitialDisplay: false,
});

export function initSentry() {
  if (__DEV__) return;

  const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;
  if (!dsn) return;

  const environment = process.env.EXPO_PUBLIC_APP_ENV ?? 'production';

  Sentry.init({
    dsn,
    debug: false,
    environment,
    release: Constants.expoConfig?.version,
    tracesSampleRate: 0.2,
    integrations: [navigationIntegration],
    enableNativeCrashHandling: true,
  });
}
