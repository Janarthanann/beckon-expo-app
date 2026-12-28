import { useState } from 'react';
import { View } from 'react-native';
import { Tabs, usePathname, useRouter } from 'expo-router';
import { DRIVER_TAB_ROUTES as ROUTES, ScrollEdge, TabBar, type DriverTabKey } from '@/components';
import { useTheme } from '@/theme/ThemeProvider';

/** A link straight to a driver screen keeps Drive underneath. */
export const unstable_settings = { anchor: 'drive' };

/**
 * Driver screens that open over a tab, and the tab they belong to (pushed flows under a tab's address, `/driver/drive/…`, match it by
 * prefix and need no entry), e.g. `['/driver/trip', 'drive']`, each in a commented block ending with "end <Flow>".
 */
const OVER: [string, DriverTabKey][] = [
  // Driver extras (`/driver/extras/…`, from Account › Settings › Widgets & Watch)
  ['/driver/extras', 'account'],
  // end Driver extras
];

/** Tab screens with no Scroll Edge under the bar (a full-screen map runs on beneath it), by exact address. */
const NO_EDGE: string[] = [
  // Getting started (Drive · Go online: the map and its sheet)
  '/driver/drive',
  // end Getting started
  // Driving (the trip screens fade in over Drive: no edge flashes on its sheet meanwhile)
  '/driver/trip',
  '/driver/trip/to-pickup',
  '/driver/trip/arrived',
  '/driver/trip/pin',
  '/driver/trip/on-trip',
  '/driver/trip/departures',
  '/driver/trip/drop-off',
  '/driver/trip/complete',
  '/driver/trip/rate',
  // end Driving
];

function tabFor(pathname: string): DriverTabKey | null {
  const tab = (Object.keys(ROUTES) as DriverTabKey[]).find((key) => pathname === ROUTES[key] || pathname.startsWith(`${ROUTES[key]}/`));
  return tab ?? OVER.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? null;
}

/** The driver app's tabs (Figma `Driver Tab Bar` 18067:805): Drive · Earnings · Inbox · Account, in one 362pt pill. */
export default function DriverTabsLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const { colors } = useTheme();
  const match = tabFor(pathname);
  const [last, setLast] = useState<DriverTabKey>('drive');
  if (match && match !== last) setLast(match);
  const active = match ?? last;
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg.canvas }}>
      <Tabs backBehavior="initialRoute" screenOptions={{ headerShown: false, tabBarStyle: { display: 'none' }, sceneStyle: { backgroundColor: colors.bg.canvas } }}>
        <Tabs.Screen name="drive" />
        <Tabs.Screen name="earnings" />
        <Tabs.Screen name="inbox" />
        <Tabs.Screen name="account" />
      </Tabs>
      {NO_EDGE.includes(pathname) ? null : <ScrollEdge />}
      <TabBar app="driver" active={active} onSelect={(key) => router.navigate(ROUTES[key])} />
    </View>
  );
}
