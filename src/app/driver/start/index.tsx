import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, FocusStatusBar, Logo, Txt } from '@/components';
import { startHref, welcome } from '@/data/driverStart';
import { DriveMap, MapSheet } from '@/features/drive';
import { withHaptic } from '@/motion/haptics';
import { useShift } from '@/store/useShift';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Driver · Getting started 01 Welcome (`/driver/start`, the kit picker's "Start from sign in"; Figma Light 18088:6470, Dark 18096:6223,
 * 10:31 AM): the Seattle demand map with "Busy · Capitol Hill", and the sheet: the Full logo with "Driver" (Title/M `text/secondary`),
 * "Drive Seattle, on your own time" (Display/M), the line and Sign in (Primary, → 02 Sign in) over Become a driver (Secondary; its sign-up
 * isn't designed, so it only answers the tap). Opening it starts Elena's day over (offline, $184.00 · 9 trips).
 */
export default function DriverWelcome() {
  const router = useRouter();
  const { isDark } = useTheme();
  // The driver story starts here: a fresh shift.
  useEffect(() => {
    useShift.getState().reset();
  }, []);
  return (
    <View style={styles.fill}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />
      <DriveMap elena={false} />
      <MapSheet grabber={false} top={28}>
        <View style={styles.brand}>
          <Logo />
          <Txt variant="titleM" tone="secondary">
            {welcome.app}
          </Txt>
        </View>
        <View style={styles.text}>
          <Txt variant="displayM">{welcome.title}</Txt>
          <Txt variant="bodyM" tone="secondary">
            {welcome.body}
          </Txt>
        </View>
        <View style={styles.actions}>
          <Button label={welcome.signIn} block onPress={() => router.push(startHref.signIn)} />
          <Button label={welcome.become} variant="secondary" block onPress={withHaptic(() => {})} />
        </View>
      </MapSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  text: { gap: 8 },
  actions: { gap: 12 },
});
