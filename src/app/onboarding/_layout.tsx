import { Stack } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';

/** A link straight to a step keeps 01 Location underneath, so Back walks the flow. */
export const unstable_settings = { anchor: 'index' };

/**
 * Onboarding (`/onboarding/*`, Figma page 2:9, Maya's first setup on Sun Nov 8): 01 Location · 02 Notifications · 03 Home & Work ·
 * 04 Payment · 05 Ride preferences · 06 Safety · 07 Business profile · 08 Accessibility · 09 Live Activities · 10 All set. Every step is
 * a card pushed by the one before it; All set can't be swiped back into the setup (its button goes Home).
 */
export default function OnboardingLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, presentation: 'card', contentStyle: { backgroundColor: colors.bg.canvas } }}>
      <Stack.Screen name="index" options={{ presentation: 'card' }} />
      <Stack.Screen name="notifications" options={{ presentation: 'card' }} />
      <Stack.Screen name="places" options={{ presentation: 'card' }} />
      <Stack.Screen name="payment" options={{ presentation: 'card' }} />
      <Stack.Screen name="preferences" options={{ presentation: 'card' }} />
      <Stack.Screen name="safety" options={{ presentation: 'card' }} />
      <Stack.Screen name="business" options={{ presentation: 'card' }} />
      <Stack.Screen name="accessibility" options={{ presentation: 'card' }} />
      <Stack.Screen name="live" options={{ presentation: 'card' }} />
      <Stack.Screen name="done" options={{ presentation: 'card', gestureEnabled: false }} />
    </Stack>
  );
}
