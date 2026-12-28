import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BottomSheet, ListRow, PaymentRow, Radio, RIDE_NAMES, Txt, type PaymentMethod } from '@/components';
import { payMethods, paySheet, promo, rideHref, ridePrice, type RidePayMethod } from '@/data/ride';
import { useCloseThen } from '@/features/ride';
import { Group, METHOD_PADDING } from '@/features/wallet';
import { haptics } from '@/motion/haptics';
import { useRide } from '@/store/useRide';
import { useWallet } from '@/store/useWallet';

/** The Payment Row variant each method draws (the Travel card is a Card row with its own title). */
const ROW: Record<RidePayMethod, PaymentMethod> = { card: 'card', travel: 'card', applePay: 'applePay', business: 'business' };

/**
 * Request a ride · 07 Payment picker (Figma Light 12018:14162, Dark 12018:16792, 4:24 PM), a sheet over 01: "Pay with · Standard · $38.20,
 * charged after drop-off"; Card •• 4417 · Personal (picked), Apple Pay, Lakeline Studio · Business (the Travel card too, once Payment 03
 * adds it); "Use Beckon Cash · $25.00" (off), Promo code · Add (→ 08) and Add payment method (→ Payment 03). Picking a method moves the
 * check, updates the Confirm Bar and closes the sheet.
 */
export default function Pay() {
  const router = useRouter();
  const closeThen = useCloseThen();
  const type = useRide((s) => s.type);
  const promoApplied = useRide((s) => s.promoApplied);
  const method = useRide((s) => s.method);
  const useCash = useRide((s) => s.useCash);
  const promoSaved = useRide((s) => s.promoSaved);
  const cash = useWallet((s) => s.cash);
  const travel = useWallet((s) => s.travelCard);
  const rows: RidePayMethod[] = travel ? ['card', 'travel', 'applePay', 'business'] : ['card', 'applePay', 'business'];
  // Close a beat after the check moves; never after the sheet has gone some other way.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const pick = (m: RidePayMethod) => {
    haptics.tick();
    useRide.getState().setMethod(m);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => router.back(), 250);
  };
  return (
    <BottomSheet title={paySheet.title} onClose={() => router.back()}>
      <View style={styles.content}>
        <Txt variant="bodyM" tone="secondary">
          {paySheet.body(RIDE_NAMES[type], ridePrice(type, promoApplied))}
        </Txt>
        <Group padding={METHOD_PADDING}>
          {rows.map((m, i) => (
            <Pressable
              key={m}
              onPress={() => pick(m)}
              accessibilityRole="radio"
              aria-checked={method === m}
              accessibilityLabel={`${payMethods[m].title}, ${payMethods[m].subtitle}`}
              style={({ pressed }) => [styles.method, pressed && styles.pressed]}
            >
              <View style={styles.flex}>
                <PaymentRow method={ROW[m]} title={payMethods[m].title} subtitle={payMethods[m].subtitle} sidePadding={0} chevron={false} divider={i < rows.length - 1} />
              </View>
              <Radio selected={method === m} />
            </Pressable>
          ))}
        </Group>
        <Group>
          <ListRow icon="wallet" label={paySheet.cash(cash)} on={useCash} onToggle={(on) => useRide.getState().setUseCash(on)} />
          <ListRow icon="ticket" label={paySheet.promo} value={promoSaved ? promo.code : paySheet.promoAdd} chevron={false} onPress={() => closeThen(rideHref.promo)} />
          <ListRow icon="plus" label={paySheet.add} onPress={() => closeThen(rideHref.addCard)} />
        </Group>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12 },
  flex: { flex: 1 },
  method: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pressed: { opacity: 0.6 },
});
