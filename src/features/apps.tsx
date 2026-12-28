import { Stack, useRouter, type Href } from 'expo-router';
import { LIVE_BAR_CLEARANCE, TAB_BAR_CLEARANCE } from '@/components';
import { useLive } from '@/store/useLive';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * The two apps and how you get between them. `/` is the kit picker (not in Figma): Beckon (the rider app, 120 screens) and Beckon
 * Driver (27 screens). Sign out in either app comes back to the picker.
 */
export const appLinks = {
  picker: '/' as Href,
  rider: { open: '/home' as Href, start: '/launch' as Href },
  driver: { open: '/driver/drive' as Href, start: '/driver/start' as Href },
};

/** Sign out (either app): back to the kit picker, closing everything above it. */
export function useSignOut() {
  const router = useRouter();
  return () => router.dismissTo(appLinks.picker);
}

/** Space a rider tab screen leaves under its content: the tab bar's, or the tab bar's plus the Live Bar's while it shows. */
export function useTabClearance() {
  const live = useLive((s) => s.live);
  return live === 'none' ? TAB_BAR_CLEARANCE : LIVE_BAR_CLEARANCE;
}

/** A tab's own stack (its root, plus anything the flow pushes under the tab bar). */
export function TabStack() {
  const { colors } = useTheme();
  return <Stack screenOptions={{ headerShown: false, presentation: 'card', contentStyle: { backgroundColor: colors.bg.canvas } }} />;
}
