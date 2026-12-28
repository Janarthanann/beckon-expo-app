import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, ListRow, NavBar, PaymentRow, Screen } from '@/components';
import { usd } from '@/data/story';
import { methods, methodsScreen, walletHref } from '@/data/wallet';
import { Footnote, Group, METHOD_PADDING, Section } from '@/features/wallet';
import { useWallet } from '@/store/useWallet';

/** A row whose screen the kit doesn't design (a card's own page): it keeps its chevron and only answers the tap. */
const undesigned = () => {};

/**
 * Payment · 02 Payment methods (Figma Light 12017:13372, Dark 12018:20066, 5:12 PM): Personal (Card •• 4417 · Personal · Default, Apple
 * Pay; the Travel card once 03 adds it), Business (Lakeline Studio → 04), Beckon Cash (Balance $25.00 → 05), "Add payment method" (→ 03)
 * and the charging note.
 */
export default function PaymentMethods() {
  const router = useRouter();
  const cash = useWallet((s) => s.cash);
  const travel = useWallet((s) => s.travelCard);
  return (
    <Screen header={<NavBar title={methodsScreen.title} />} topGap={12} gap={22}>
      <Section label={methodsScreen.personal}>
        <Group padding={METHOD_PADDING}>
          <PaymentRow method="card" subtitle={methods.card.subtitle} sidePadding={0} divider onPress={undesigned} />
          {travel ? <PaymentRow method="card" title={methods.travel.title} subtitle={methods.travel.subtitle} sidePadding={0} divider onPress={undesigned} /> : null}
          <PaymentRow method="applePay" sidePadding={0} onPress={undesigned} />
        </Group>
      </Section>
      <Section label={methodsScreen.business}>
        <Group padding={METHOD_PADDING}>
          <PaymentRow method="business" sidePadding={0} onPress={() => router.push(walletHref.business)} />
        </Group>
      </Section>
      <Section label={methodsScreen.cash}>
        <Group>
          <ListRow icon="wallet" label={methodsScreen.balance} value={usd(cash)} chevron={false} onPress={() => router.push(walletHref.cash)} />
        </Group>
      </Section>
      <View style={styles.add}>
        <Button label={methodsScreen.add} variant="secondary" leadingIcon="plus" block onPress={() => router.push(walletHref.addCard)} />
        <Footnote>{methodsScreen.note}</Footnote>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  add: { gap: 12 },
});
