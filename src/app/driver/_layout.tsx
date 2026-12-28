import { Stack } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * A link straight to a driver screen keeps the driver tabs underneath (and the kit picker under them), so Back stays in the driver app
 * until it reaches the picker.
 */
export const unstable_settings = { anchor: '(tabs)' };

/** Driving: the trip's steps fade into each other as cards that can't be swiped back. */
const trip = { presentation: 'card', animation: 'fade', gestureEnabled: false } as const;
/** The screens with a Close (Driving: Enter PIN, Rate rider; Earnings: Cash out) slide up as cards. */
const slideUp = { presentation: 'card', animation: 'slide_from_bottom', gestureEnabled: false } as const;

/**
 * The driver app (`/driver/…`), its own stack: the tabs (`/driver/drive`, `/earnings`, `/inbox`, `/account`) and the driver flows pushed
 * over them, each in its own commented block ending with "end <Flow>": Getting started (`start/*`: 01 Welcome is the kit picker's "Start
 * from sign in"), Driving (`trip/*`), Earnings & account (`earnings/*`, `account/*`) and the driver extras.
 */
export default function DriverLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, presentation: 'card', contentStyle: { backgroundColor: colors.bg.canvas } }}>
      <Stack.Screen name="(tabs)" />
      {/* Getting started (`/driver/start` 01 Welcome → sign in → … → Drive): signed out, so it fades in and can't be swiped back. The
          Getting started flow adds 02 Sign in → 05 Payouts here. */}
      <Stack.Screen name="start/index" options={{ animation: 'fade', gestureEnabled: false }} />
      {/* 02 Sign in → 03 Vehicle → 04 Documents → 05 Payouts are cards (Account's Vehicle, Documents and Payouts rows open the last three
          too); Finish setup closes them all into Drive. */}
      <Stack.Screen name="start/sign-in" options={{ presentation: 'card' }} />
      <Stack.Screen name="start/vehicle" options={{ presentation: 'card' }} />
      <Stack.Screen name="start/documents" options={{ presentation: 'card' }} />
      <Stack.Screen name="start/payouts" options={{ presentation: 'card' }} />
      {/* end Getting started */}
      {/* Driving (`/driver/trip/*`): 01 New request fades in over Drive once Elena is online; each step of the trip replaces the last
          with a fade and can't be swiped away (one trip view, no way back into a step). 04 Enter PIN and 09 Rate rider (Close) slide up;
          10 Chat with Maya is a card. */}
      <Stack.Screen name="trip/index" options={trip} />
      <Stack.Screen name="trip/to-pickup" options={trip} />
      <Stack.Screen name="trip/arrived" options={trip} />
      <Stack.Screen name="trip/pin" options={slideUp} />
      <Stack.Screen name="trip/on-trip" options={trip} />
      <Stack.Screen name="trip/departures" options={trip} />
      <Stack.Screen name="trip/drop-off" options={trip} />
      <Stack.Screen name="trip/complete" options={trip} />
      <Stack.Screen name="trip/rate" options={slideUp} />
      <Stack.Screen name="trip/chat" options={{ presentation: 'card' }} />
      {/* end Driving */}
      {/* Earnings & account (`/driver/earnings/…` over the Earnings tab, `/driver/account/…` over Account): 03 Trip detail, 05 Ratings &
          feedback, 06 Airport queue and 08 Settings are cards; 04 Cash out (Close) slides up as a card, as Driving's Close screens do (a
          link opens it as the first screen of this stack, where a modal can't be one). */}
      <Stack.Screen name="earnings/trip" options={{ presentation: 'card' }} />
      <Stack.Screen name="earnings/cash-out" options={slideUp} />
      <Stack.Screen name="earnings/ratings" options={{ presentation: 'card' }} />
      <Stack.Screen name="earnings/queue" options={{ presentation: 'card' }} />
      <Stack.Screen name="account/settings" options={{ presentation: 'card' }} />
      {/* end Earnings & account */}
      {/* Driver extras (`/driver/extras`, from Account › Settings › Widgets & Watch): the index, the Live Activity on the Lock Screen and
          the Watch (`?screen=1|2|3`), all cards. */}
      <Stack.Screen name="extras/index" options={{ presentation: 'card' }} />
      <Stack.Screen name="extras/live-activity" options={{ presentation: 'card' }} />
      <Stack.Screen name="extras/watch" options={{ presentation: 'card' }} />
      {/* end Driver extras */}
    </Stack>
  );
}
