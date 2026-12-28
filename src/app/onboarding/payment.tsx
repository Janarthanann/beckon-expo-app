import { StyleSheet } from 'react-native';
import { Button, PaymentRow, Radio } from '@/components';
import { onboardingHref, paymentStep } from '@/data/onboarding';
import { RowsBox } from '@/features/auth';
import { OnboardingFrame } from '@/features/onboarding';
import { useOnboarding } from '@/store/useOnboarding';

/**
 * Onboarding · 04 Payment (`/onboarding/payment`, Figma Light 12018:22448, Dark 12021:1445, 8:15 PM): "How will you pay?", Card •• 4417
 * (chosen) and Apple Pay as Payment Rows with a Radio each (tap a row to choose), "Add another card" (Ghost; no screen of its own here),
 * and Continue (Primary). Continue and Skip go on to 05 Ride preferences.
 */
export default function Payment() {
  const payment = useOnboarding((s) => s.payment);
  const setPayment = useOnboarding((s) => s.setPayment);
  const s = paymentStep;
  return (
    <OnboardingFrame step={s.step} skip title={s.title} body={s.body} cta={s.cta} next={onboardingHref.preferences}>
      <RowsBox>
        <PaymentRow method="card" sidePadding={0} chevron={false} divider trailing={<Radio selected={payment === 'card'} />} onPress={() => setPayment('card')} />
        <PaymentRow method="applePay" sidePadding={0} chevron={false} trailing={<Radio selected={payment === 'applePay'} />} onPress={() => setPayment('applePay')} />
      </RowsBox>
      <Button label={s.addCard} variant="ghost" size="medium" leadingIcon="plus" style={styles.add} onPress={() => {}} />
    </OnboardingFrame>
  );
}

const styles = StyleSheet.create({
  add: { marginTop: 12 },
});
