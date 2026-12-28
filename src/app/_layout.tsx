import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { Stack } from 'expo-router';
import * as SystemUI from 'expo-system-ui';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold, useFonts } from '@expo-google-fonts/manrope';
import { authScreenOptions, useAppLock } from '@/features/lock';
import { useHydrated } from '@/store/persist';
import { usePrivacy } from '@/store/usePrivacy';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';

export default function RootLayout() {
  // Manrope, Regular to ExtraBold: the only typeface.
  const [fontsLoaded] = useFonts({ Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold });
  // On the phone, wait for the saved flag (the Face ID lock) so the first screen already knows it. The web's static
  // pages render first and pick them up a moment later.
  const hydrated = useHydrated([usePrivacy]);
  return (
    <ThemeProvider>
      <Root ready={fontsLoaded && (Platform.OS === 'web' || hydrated)} />
    </ThemeProvider>
  );
}

/** Sheets and alerts: a transparent modal that fades in over the screen below (`BottomSheet` draws the scrim and panel). */
export const sheet = { presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } } as const;

/** The two apps open over the kit picker without a swipe back into it (Back on Android, or Sign out, returns there). */
const app = { animation: 'fade', gestureEnabled: false } as const;

/*
 * Every screen states its presentation: cards are `card` (the Stack's default below), sheets `transparentModal` (`sheet`) and the
 * Face ID lock `fullScreenModal` (`authScreenOptions`). Expo Router shows a screen with no presentation as a modal when a modal is
 * below it (and warns); here nothing is inferred. A sheet closes before it moves on (`router.back()`, `dismissTo` or `replace`), so
 * no card is ever pushed under an open sheet.
 */

/**
 * `/` is the kit picker, under everything: a link straight to any screen keeps it underneath, so Back from either app's tab root lands
 * on the picker, never in the other app.
 */
export const unstable_settings = { anchor: 'index' };

function Root({ ready }: { ready: boolean }) {
  const { colors } = useTheme();
  // The rider app's optional Face ID lock (`usePrivacy.lock`) at launch and back from the background.
  useAppLock(ready);

  // Paint the root view in the canvas color so screen transitions never flash white.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.bg.canvas);
  }, [colors.bg.canvas]);

  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.bg.canvas }} />;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg.canvas }}>
      <SafeAreaProvider>
        <Stack screenOptions={{ headerShown: false, presentation: 'card', contentStyle: { backgroundColor: colors.bg.canvas } }}>
          {/* "/": the kit picker (Beckon or Beckon Driver). Sign out in either app comes back here. */}
          <Stack.Screen name="index" options={{ animation: 'none' }} />
          {/* The rider app: the tabs (`/home`, `/activity`, `/wallet`, `/account`) and its flows below. */}
          <Stack.Screen name="(tabs)" options={app} />
          {/* The driver app: its own stack (`/driver/…`) with its tabs (`/driver/drive`, …) and flows. */}
          <Stack.Screen name="driver" options={app} />
          {/*
            Rider flows add their root screens below, each in its own commented block ending with an "end <Flow>" comment, e.g.
            Where to (`where-to/*`), Request a ride (`ride/*`), Your ride (`trip/*`), Schedule & share (`schedule/*`), Ask Beckon
            (`ask/*`), Payment (`wallet/…` over the Wallet tab). Screens under a tab's address (`/home/…`, `/activity/…`, `/wallet/…`,
            `/account/…`) can live here too: the tabs layout matches them to their tab by prefix. Sheets use `options={sheet}`.
          */}
          {/* Launch (`/launch`, from the picker's "Start from launch"): 01 Splash, then the Welcome pager (`/launch/welcome`, 02–04),
              neither swiped back into the picker. Auth (`/auth/*`, its own stack): 01 Sign in to 07 Welcome back as cards; its 08 Face
              ID lock (`useAppLock` above) fades in over the app and can't be swiped away. */}
          <Stack.Screen name="launch/index" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="launch/welcome" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="auth" options={authScreenOptions} />
          {/* end Launch + Auth */}
          {/* Onboarding (`/onboarding/*`, its own stack; Welcome's "Get started"): 01 Location to 10 All set, then Home. */}
          <Stack.Screen name="onboarding" options={{ presentation: 'card' }} />
          {/* end Onboarding */}
          {/* Your ride (`/trip/*`, after Request's "Elena accepts", and from the Live Bar): 01 Driver assigned to 06 Arrived at SEA are one
              trip screen whose state moves on in place (each step replaces the last and fades in, so Back lands on Home), then 07 Rate &
              tip slides up and 08 Receipt replaces it. 09 Safety toolkit is a sheet over the trip; 10 Chat with Elena is a card. */}
          <Stack.Screen name="trip/index" options={{ presentation: 'card' }} />
          <Stack.Screen name="trip/arriving" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="trip/here" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="trip/on-trip" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="trip/nearly" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="trip/arrived" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="trip/rate" options={{ presentation: 'card', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="trip/receipt" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="trip/safety" options={sheet} />
          <Stack.Screen name="trip/chat" options={{ presentation: 'card' }} />
          {/* end Your ride */}
          {/* Ask Beckon (`/ask/*`): 01 Ask slides up and Close leaves the assistant; the threads are cards. Voice fades in and hands its
              question to 05; "Book it" turns 06 into 07 in place; the note-pencil opens 08 What Beckon knows. */}
          <Stack.Screen name="ask/index" options={{ presentation: 'card', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="ask/sea" options={{ presentation: 'card' }} />
          <Stack.Screen name="ask/plan" options={{ presentation: 'card' }} />
          <Stack.Screen name="ask/voice" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="ask/pike" options={{ presentation: 'card' }} />
          <Stack.Screen name="ask/monday" options={{ presentation: 'card' }} />
          <Stack.Screen name="ask/scheduled" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="ask/knows" options={{ presentation: 'card' }} />
          {/* end Ask Beckon */}
          {/* Request a ride (`/ride/*`, from Home's ride tiles, Where to's "Choose a ride" and Ask Beckon's plan): 01 Ride options; 02 / 03
              details fade in over the same map; 04 Fare breakdown, 07 Payment picker and 08 Promo code are sheets, 05 Higher demand
              notice an alert, over the ride screen; 06 Confirm pickup is a card; 09 Finding your driver fades in (no swipe back: Cancel
              request) and hands over to Your ride; 10 No drivers nearby (the alternate branch) replaces it. */}
          <Stack.Screen name="ride/index" options={{ presentation: 'card' }} />
          <Stack.Screen name="ride/comfort" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="ride/xl" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="ride/fare" options={sheet} />
          <Stack.Screen name="ride/demand" options={sheet} />
          <Stack.Screen name="ride/pickup" options={{ presentation: 'card' }} />
          <Stack.Screen name="ride/pay" options={sheet} />
          <Stack.Screen name="ride/promo" options={sheet} />
          <Stack.Screen name="ride/finding" options={{ presentation: 'card', animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="ride/none" options={{ presentation: 'card', animation: 'fade' }} />
          {/* end Request a ride */}
          {/* Payment (`/wallet/…` over the Wallet tab; 01 Wallet is the tab root): 02 Payment methods, 04 Business profile, 05 Beckon
              Cash, 06 Promo codes, 07 Receipts and 10 Tips are cards; 03 Add card and 08 Split fare (Close) slide up full screen; 09
              Payment failed is a sheet over Beckon Cash. */}
          <Stack.Screen name="wallet/methods" options={{ presentation: 'card' }} />
          <Stack.Screen name="wallet/add-card" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="wallet/business" options={{ presentation: 'card' }} />
          <Stack.Screen name="wallet/cash" options={{ presentation: 'card' }} />
          <Stack.Screen name="wallet/promos" options={{ presentation: 'card' }} />
          <Stack.Screen name="wallet/receipts" options={{ presentation: 'card' }} />
          <Stack.Screen name="wallet/split" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="wallet/failed" options={sheet} />
          <Stack.Screen name="wallet/tips" options={{ presentation: 'card' }} />
          {/* end Payment */}
          {/* Home (`/home/…` and `/states/…` over the Home tab; 01–03 are the tab root, 05 Notifications is in the Home tab's stack): 04
              Move the pickup pin is a card (Back, no tab bar); 06 First visit, 10 Late night and the states 07 Loading, 08 Offline and 09
              Location off fade in over the tabs with their own tab bar, and Loading hands over to the next one in place. */}
          <Stack.Screen name="home/pickup" options={{ presentation: 'card' }} />
          <Stack.Screen name="home/first-visit" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="home/late-night" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="states/loading" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="states/offline" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="states/location-off" options={{ presentation: 'card', animation: 'fade' }} />
          {/* end Home */}
          {/* Where to (`/where/*`, from Home's "Where to?" field): 01 fades in over Home's map with its own tab bar; 10 Recent searches and
              02 Typing (one live search, the keyboard up) fade in; 03 Results, 09 No results, 04 Choose on map, 06 Saved places and 07
              Airport details are cards; 05 Add a stop and 08 Schedule (Close) slide up. */}
          <Stack.Screen name="where/index" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="where/recent" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="where/typing" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="where/results" options={{ presentation: 'card' }} />
          <Stack.Screen name="where/none" options={{ presentation: 'card' }} />
          <Stack.Screen name="where/map" options={{ presentation: 'card' }} />
          <Stack.Screen name="where/stop" options={{ presentation: 'card', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="where/saved" options={{ presentation: 'card' }} />
          <Stack.Screen name="where/airport" options={{ presentation: 'card' }} />
          <Stack.Screen name="where/schedule" options={{ presentation: 'card', animation: 'slide_from_bottom' }} />
          {/* end Where to */}
          {/* Schedule & share (`/schedule/*`, from Where to's schedule, Activity's Upcoming, Ask Beckon and Your ride's Share): 01
              Schedule a ride, 04 Who's riding? and 10 Change ride (Close) slide up; 02 Scheduled rides, 03 Return trip, 06 Trusted
              contacts, 07 Family profile and 08 Ride PIN are cards; 09 Reserve confirmed fades in; 05 Share trip status is a sheet over
              Your ride and 11 Cancel a scheduled ride an alert over the list. */}
          <Stack.Screen name="schedule/index" options={{ presentation: 'card', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="schedule/list" options={{ presentation: 'card' }} />
          <Stack.Screen name="schedule/return" options={{ presentation: 'card' }} />
          <Stack.Screen name="schedule/someone" options={{ presentation: 'card', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="schedule/share" options={sheet} />
          <Stack.Screen name="schedule/contacts" options={{ presentation: 'card' }} />
          <Stack.Screen name="schedule/family" options={{ presentation: 'card' }} />
          <Stack.Screen name="schedule/pin" options={{ presentation: 'card' }} />
          <Stack.Screen name="schedule/confirmed" options={{ presentation: 'card', animation: 'fade' }} />
          <Stack.Screen name="schedule/change" options={{ presentation: 'card', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="schedule/cancel" options={sheet} />
          {/* end Schedule & share */}
          {/* Activity (`/activity/…` over the Activity tab; 01 is the tab root and 06 Empty is in the tab's stack): 02 Trip detail, 03
              Receipt and 04 Lost item are cards with no tab bar; 05 Rate a past trip (Close) slides up. */}
          <Stack.Screen name="activity/trip" options={{ presentation: 'card' }} />
          <Stack.Screen name="activity/receipt" options={{ presentation: 'card' }} />
          <Stack.Screen name="activity/lost" options={{ presentation: 'card' }} />
          <Stack.Screen name="activity/rate" options={{ presentation: 'card', animation: 'slide_from_bottom' }} />
          {/* end Activity */}
          {/* Account (`/account/…` over the Account tab, matched by prefix; 01 is the tab root): 02–04 and 06–12 are cards (Back); 05
              Beckon One (Close) rises as a full-screen modal. */}
          <Stack.Screen name="account/personal" options={{ presentation: 'card' }} />
          <Stack.Screen name="account/places" options={{ presentation: 'card' }} />
          <Stack.Screen name="account/business" options={{ presentation: 'card' }} />
          <Stack.Screen name="account/one" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="account/preferences" options={{ presentation: 'card' }} />
          <Stack.Screen name="account/safety" options={{ presentation: 'card' }} />
          <Stack.Screen name="account/notifications" options={{ presentation: 'card' }} />
          <Stack.Screen name="account/appearance" options={{ presentation: 'card' }} />
          <Stack.Screen name="account/privacy" options={{ presentation: 'card' }} />
          <Stack.Screen name="account/help" options={{ presentation: 'card' }} />
          <Stack.Screen name="account/about" options={{ presentation: 'card' }} />
          {/* end Account */}
          {/* iOS Extras & Watch (`/extras`, from Account › Widgets & Watch; `['/extras', 'account']` in the tabs layout's OVER): the index,
              the gallery and the Watch are cards; the system previews (01–10) are cards too, and close on a tap on the wallpaper or a
              swipe from anywhere. */}
          <Stack.Screen name="extras/index" options={{ presentation: 'card' }} />
          <Stack.Screen name="extras/widgets" options={{ presentation: 'card' }} />
          <Stack.Screen name="extras/watch" options={{ presentation: 'card' }} />
          <Stack.Screen name="extras/home-screen" options={{ presentation: 'card', fullScreenGestureEnabled: true }} />
          <Stack.Screen name="extras/lock-screen" options={{ presentation: 'card', fullScreenGestureEnabled: true }} />
          <Stack.Screen name="extras/live-arriving" options={{ presentation: 'card', fullScreenGestureEnabled: true }} />
          <Stack.Screen name="extras/live-on-trip" options={{ presentation: 'card', fullScreenGestureEnabled: true }} />
          <Stack.Screen name="extras/live-arrived" options={{ presentation: 'card', fullScreenGestureEnabled: true }} />
          <Stack.Screen name="extras/island-compact" options={{ presentation: 'card', fullScreenGestureEnabled: true }} />
          <Stack.Screen name="extras/island-expanded" options={{ presentation: 'card', fullScreenGestureEnabled: true }} />
          <Stack.Screen name="extras/notify-here" options={{ presentation: 'card', fullScreenGestureEnabled: true }} />
          <Stack.Screen name="extras/notify-arriving" options={{ presentation: 'card', fullScreenGestureEnabled: true }} />
          <Stack.Screen name="extras/quick-actions" options={{ presentation: 'card', fullScreenGestureEnabled: true }} />
          {/* end iOS Extras & Watch */}
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
