import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { BottomSheet, Button, Input, Txt, useKeyboardLift } from '@/components';
import { promo, promoSheet } from '@/data/ride';
import { useRide } from '@/store/useRide';

/**
 * Request a ride · 08 Promo code (Figma Light 12018:14244, Dark 12018:16856, 4:24 PM), a sheet over 01 with the keyboard up: "Codes you add
 * are saved to your Wallet."; the Code field (focused) with COMFORT5 and "$5 off one Comfort ride until Dec 31. Not valid on Standard.";
 * "Save code" (Maya keeps Standard) and "Switch to Comfort · $41.90". Figma draws the iOS keyboard; here the real one rises and the sheet
 * rides on it, its buttons 16pt above the keys.
 */
export default function Promo() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [code, setCode] = useState<string>(promo.code);
  const known = code.trim().toUpperCase() === promo.code;
  // The sheet's 6pt bottom padding sits on the keys; Figma keeps its buttons 16pt above them.
  const lift = useKeyboardLift(true, insets.bottom);
  const ride = useAnimatedStyle(() => ({ transform: [{ translateY: -(lift.value + Math.min(10, lift.value)) }] }));
  const save = (apply: boolean) => {
    useRide.getState().savePromo(apply);
    router.back();
  };
  return (
    <Animated.View style={[styles.fill, ride]}>
      <BottomSheet title={promoSheet.title} onClose={() => router.back()}>
        <View style={styles.content}>
          <Txt variant="bodyM" tone="secondary">
            {promoSheet.body}
          </Txt>
          <Input
            label={promoSheet.label}
            icon="ticket"
            value={code}
            onChangeText={setCode}
            autoFocus
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="done"
            clearable
            helper={known ? promo.helper : undefined}
          />
          <View style={styles.actions}>
            <Button label={promoSheet.save} block disabled={!code.trim()} onPress={() => save(false)} />
            {known ? <Button label={promoSheet.switch} variant="ghost" block onPress={() => save(true)} /> : null}
          </View>
        </View>
      </BottomSheet>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { gap: 12 },
  actions: { gap: 4 },
});
