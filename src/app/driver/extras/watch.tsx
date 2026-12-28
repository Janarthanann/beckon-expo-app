import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { NavBar, Screen, SegmentedControl } from '@/components';
import { watch } from '@/data/driverExtras';
import { WatchEarnings, WatchFrame, WatchNavigation, WatchRequest } from '@/features/driverExtras';
import { ThemeProvider } from '@/theme/ThemeProvider';

const SCREENS = [watch.request.label, watch.navigation.label, watch.earnings.label];

/**
 * The driver's Apple Watch (Figma Driver Watch 18124:4048, always Dark, 208 × 248), in the scaffold's `watch-frame.png`:
 * `?screen=1` New request (18124:4149, 4:25), `2` Navigation (18124:4165, 4:26), `3` Earnings (18124:4178, 4:57). The segmented control
 * below (an app addition) switches them; Accept on the request goes on to Navigation, as on the wrist.
 */
export default function DriverWatch() {
  const router = useRouter();
  const { screen } = useLocalSearchParams<{ screen?: string }>();
  const n = Math.min(3, Math.max(1, Number(screen) || 1));
  const show = (i: number) => router.setParams({ screen: String(i) });
  return (
    <Screen header={<NavBar title="Apple Watch" />} scroll={false} topGap={0} gap={0}>
      <View style={styles.stage}>
        <WatchFrame>
          <ThemeProvider scheme="dark">{n === 1 ? <WatchRequest onAccept={() => show(2)} /> : n === 2 ? <WatchNavigation /> : <WatchEarnings />}</ThemeProvider>
        </WatchFrame>
      </View>
      <SegmentedControl options={SCREENS} selected={n - 1} onChange={(i) => show(i + 1)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
