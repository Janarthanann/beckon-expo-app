import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Tabs, usePathname, useRouter, type Href } from 'expo-router';
import { LIVE_BAR_BOTTOM, LiveBar, ScrollEdge, TAB_ROUTES as ROUTES, TabBar, type TabKey } from '@/components';
import { liveBar } from '@/data/story';
import { useLive } from '@/store/useLive';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * A link straight to a screen over the tabs keeps the Home tab underneath, so Back lands on Home (with `backBehavior="initialRoute"`).
 * Expo Router 58 starts a tabs navigator on its first route in sorted file order unless it has an anchor, so this is required.
 */
export const unstable_settings = { anchor: 'home' };

/**
 * Root screens that open over a tab (no tab bar of their own), and the tab they belong to. Pushed flows whose routes start with a
 * tab's address (`/home/…`, `/activity/…`, `/wallet/…`, `/account/…`) match that tab by prefix and need no entry. Others add their own
 * commented block ending with "end <Flow>", e.g. `['/where-to', 'home']` or `['/ride', 'home']`, next to the screens' block in the root
 * layout.
 */
const OVER: [string, TabKey][] = [
  // Your ride + Ask Beckon
  ['/trip', 'home'],
  ['/ask', 'home'],
  // end Your ride + Ask Beckon
  // Request a ride
  ['/ride', 'home'],
  // end Request a ride
  // Home + Where to
  ['/states', 'home'],
  ['/where', 'home'],
  // end Home + Where to
  // iOS Extras & Watch
  ['/extras', 'account'],
  // end iOS Extras & Watch
];

/**
 * Tab screens with no Scroll Edge under the bar (their own sheet or map runs on beneath it), by exact address. Home's map sheet runs
 * under the bar (Figma Home 01 has no Scroll Edge).
 */
const NO_EDGE: string[] = [
  // Home
  '/home',
  // end Home
];

function tabFor(pathname: string): TabKey | null {
  const tab = (Object.keys(ROUTES) as TabKey[]).find((key) => pathname === ROUTES[key] || pathname.startsWith(`${ROUTES[key]}/`));
  return tab ?? OVER.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? null;
}

/**
 * The rider app's tabs (Figma `Tab Bar` 24:131): Home · Activity · Wallet · Account, one 362pt glass pill (no Bag button). While a ride is
 * live (`useLive`: Elena on her way, or the trip) the Live Bar floats 12pt above the bar on every tab (Figma y 703); tapping it opens the
 * Your ride step the flow set.
 */
export default function TabsLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const { colors } = useTheme();
  const live = useLive((s) => s.live);
  const liveHref = useLive((s) => s.href);
  // Pushed screens count for their tab. Sheets and alerts drawn over the tabs have their own addresses, so they map to the tab
  // underneath, or keep the last one.
  const match = tabFor(pathname);
  const [last, setLast] = useState<TabKey>('home');
  // Remember it during render (React's "adjust state when a prop changes" pattern), not in an effect.
  if (match && match !== last) setLast(match);
  const active = match ?? last;
  const openLive = liveHref ? () => router.push(liveHref as Href) : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg.canvas }}>
      <Tabs backBehavior="initialRoute" screenOptions={{ headerShown: false, tabBarStyle: { display: 'none' }, sceneStyle: { backgroundColor: colors.bg.canvas } }}>
        <Tabs.Screen name="home" />
        <Tabs.Screen name="activity" />
        <Tabs.Screen name="wallet" />
        <Tabs.Screen name="account" />
      </Tabs>
      {/* Figma's Scroll Edge (Tab bar): content fades out behind the bar. */}
      {NO_EDGE.includes(pathname) ? null : <ScrollEdge />}
      {live === 'none' ? null : (
        <View pointerEvents="box-none" style={styles.live}>
          {live === 'driverOnTheWay' ? (
            <LiveBar state="driverOnTheWay" title={liveBar.driverOnTheWay.title} subtitle={liveBar.driverOnTheWay.subtitle} minutes={liveBar.driverOnTheWay.minutes} onPress={openLive} />
          ) : (
            <LiveBar state="onTrip" title={liveBar.onTrip.title} subtitle={liveBar.onTrip.subtitle} minutes={liveBar.onTrip.minutes} onPress={openLive} />
          )}
        </View>
      )}
      <TabBar active={active} onSelect={(key) => router.navigate(ROUTES[key])} />
    </View>
  );
}

const styles = StyleSheet.create({
  live: { position: 'absolute', left: 20, right: 20, bottom: LIVE_BAR_BOTTOM },
});
