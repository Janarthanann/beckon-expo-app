import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, NavBar, Screen, SwipeButton, Txt } from '@/components';
import { pinEntry, tripHref } from '@/data/driving';
import { PIN_PAD_HEIGHT, PinCells, PinPad, useTripStep } from '@/features/driving';
import { haptics } from '@/motion/haptics';
import { useShift } from '@/store/useShift';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Driver · Driving 04 Enter PIN (`/driver/trip/pin`, slides up over 03; Figma Light 18091:27861, Dark 18097:815, 4:28 PM): Close and "Start
 * trip", "Enter Maya’s PIN" and its line, the four cells and the PIN pad. Maya reads out 2814: typing it shows "PIN matches. You’re good to
 * go." and "Swipe to start trip" 16pt above the pad (→ 05 On trip); a wrong PIN shakes the cells and clears them. `?pin=2814` opens it
 * typed, as Figma draws it.
 */
export default function EnterPin() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ pin?: string }>();
  const [value, setValue] = useState<string>((params.pin ?? '').replace(/\D/g, '').slice(0, pinEntry.pin.length));
  const [shake, setShake] = useState(0);
  useTripStep('arrived');
  const full = value.length === pinEntry.pin.length;
  const matched = value === pinEntry.pin;

  // A wrong PIN: shake, then clear the cells for another go.
  useEffect(() => {
    if (!full || matched) return;
    const timer = setTimeout(() => setValue(''), 450);
    return () => clearTimeout(timer);
  }, [full, matched]);

  const type = (digit: string) => {
    if (full) return;
    const next = value + digit;
    setValue(next);
    if (next.length === pinEntry.pin.length) {
      if (next === pinEntry.pin) haptics.success();
      else {
        haptics.arriving();
        setShake((n) => n + 1);
      }
    }
  };

  return (
    <View style={styles.fill}>
      <Screen header={<NavBar title={pinEntry.nav} leading="close" />} scroll={false} topGap={16} gap={24} bottomInset={false}>
        <View style={styles.header}>
          <Txt variant="displayM">{pinEntry.title}</Txt>
          <Txt variant="bodyM" tone="secondary">
            {pinEntry.body}
          </Txt>
        </View>
        <View style={styles.pin}>
          <PinCells value={value} length={pinEntry.pin.length} shake={shake} />
          {matched ? (
            <Animated.View entering={FadeIn.duration(200)} style={styles.match}>
              <Icon name="check-circle-fill" size={20} color={colors.icon.brand} />
              <Txt variant="labelL">{pinEntry.match}</Txt>
            </Animated.View>
          ) : null}
        </View>
      </Screen>
      {matched ? (
        <Animated.View entering={FadeIn.duration(200)} style={[styles.swipe, { bottom: PIN_PAD_HEIGHT + insets.bottom + 16 }]}>
          <SwipeButton
            label={pinEntry.swipe}
            onConfirm={() => {
              useShift.getState().setStep('onTrip');
              // Close the PIN and the pickup together: 03 Arrived gives way to 05 On trip.
              router.dismissTo(tripHref.arrived);
              router.replace(tripHref.onTrip);
            }}
          />
        </Animated.View>
      ) : null}
      <PinPad keys={pinEntry.keys} onKey={type} onDelete={() => setValue((v) => (full ? v : v.slice(0, -1)))} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { gap: 8 },
  // Figma: the cells 38pt under the line, the match line 20pt under the cells.
  pin: { marginTop: 14, gap: 20, alignItems: 'center' },
  match: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  swipe: { position: 'absolute', left: 20, right: 20 },
});
