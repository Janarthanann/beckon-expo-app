import { Stack } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';

/** A link straight to an Auth screen keeps 01 Sign in underneath, so Back lands on it. */
export const unstable_settings = { anchor: 'index' };

/**
 * Auth (`/auth/*`, Figma page 2:8): 01 Sign in · 02 Phone · 03 Code · 04 Apple sign-in · 05 Help · 06 Account found · 07 Welcome back ·
 * 08 Face ID lock. Every screen is a card. 04 draws its own sheet rising over Sign in, so it opens without a transition and can't be
 * swiped (its close button and the dim close it); 07 Welcome back can't be swiped back into sign-in; 08 fades in over the app and can't
 * be swiped away (Face ID and "Use passcode" close it); the root layout's `authScreenOptions` does the same for the whole stack while
 * the lock is on top.
 */
export default function AuthLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, presentation: 'card', contentStyle: { backgroundColor: colors.bg.canvas } }}>
      <Stack.Screen name="index" options={{ presentation: 'card' }} />
      <Stack.Screen name="phone" options={{ presentation: 'card' }} />
      <Stack.Screen name="code" options={{ presentation: 'card' }} />
      <Stack.Screen name="apple" options={{ presentation: 'card', animation: 'none', gestureEnabled: false }} />
      <Stack.Screen name="help" options={{ presentation: 'card' }} />
      <Stack.Screen name="found" options={{ presentation: 'card' }} />
      <Stack.Screen name="welcome-back" options={{ presentation: 'card', gestureEnabled: false }} />
      <Stack.Screen name="lock" options={{ presentation: 'card', gestureEnabled: false, animation: 'fade' }} />
    </Stack>
  );
}
