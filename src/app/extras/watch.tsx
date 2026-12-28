import { StyleSheet, View } from 'react-native';
import { NavBar, Screen, Txt } from '@/components';
import { to, watch } from '@/data/extras';
import { useOpen } from '@/features/extras';
import { WatchDevice, WatchRideStatus } from '@/features/widgets';

/**
 * Watch · 01 Ride status (Figma 10016:14036, 208 × 248, always Dark; its mockup 10016:14179) at 4:26, built inside
 * `assets/images/watch-frame.png`: the 2 min ring, "Elena arrives 4:28", PIN 2814 · CDR 2471 and "Message" (→ Your ride · Chat with Elena).
 */
export default function WatchPreview() {
  const open = useOpen();
  return (
    <Screen header={<NavBar title="Apple Watch" />} scroll={false} topGap={0} gap={0}>
      <View style={styles.center}>
        <WatchDevice>
          <WatchRideStatus onMessage={() => open(to.chat)} />
        </WatchDevice>
        <Txt variant="labelL" align="center">
          {watch.device}
        </Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
});
