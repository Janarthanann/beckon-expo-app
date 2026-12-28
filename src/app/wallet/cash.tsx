import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, ListRow, NavBar, Screen, Txt } from '@/components';
import { usd } from '@/data/story';
import { cashScreen, walletHref } from '@/data/wallet';
import { Footnote, Group, Section } from '@/features/wallet';
import { useWallet } from '@/store/useWallet';

/** "Redeem gift card" and Auto-reload's own screens aren't in the kit: they only answer the tap. */
const undesigned = () => {};

/**
 * Payment · 05 Beckon Cash (Figma Light 12017:15519, Dark 12018:20227, 5:14 PM): "Available balance $25.00 · From a gift card · never
 * expires", "Add funds" (a $25.00 top-up on Card •• 4417: declined at the airport, → 09) and "Redeem gift card"; "Use Beckon Cash first"
 * (off), Auto-reload (Off); Activity: Gift card · Mon, Nov 2, +$25.00; the cash-out note. After 09's Apple Pay top-up: $50.00.
 */
export default function BeckonCash() {
  const router = useRouter();
  const cash = useWallet((s) => s.cash);
  const toppedUp = useWallet((s) => s.toppedUp);
  const cashFirst = useWallet((s) => s.cashFirst);
  return (
    <Screen header={<NavBar title={cashScreen.title} />} topGap={12} gap={16}>
      <Card gap={4} padding={[20, 20]} style={styles.balance}>
        <Txt variant="labelM" tone="secondary">
          {cashScreen.label}
        </Txt>
        <Txt variant="numberL" accessibilityLabel={`${cashScreen.label}, ${usd(cash)}`}>
          {usd(cash)}
        </Txt>
        <Txt variant="metaS" tone="secondary">
          {cashScreen.detail}
        </Txt>
        <View style={styles.spacer} />
        <View style={styles.actions}>
          <Button label={cashScreen.add} size="medium" onPress={() => router.push(walletHref.failed)} style={styles.half} />
          <Button label={cashScreen.redeem} variant="secondary" size="medium" onPress={undesigned} style={styles.half} />
        </View>
      </Card>
      <Group>
        <ListRow icon="wallet" label={cashScreen.first} on={cashFirst} onToggle={(on) => useWallet.getState().setCashFirst(on)} />
        <ListRow icon="arrows-clockwise" label={cashScreen.reload.label} value={cashScreen.reload.value} chevron={false} />
      </Group>
      <Section label={cashScreen.activity}>
        <Group>
          {toppedUp ? <ListRow icon="device-mobile" label={cashScreen.applePay.label} value={cashScreen.applePay.value} chevron={false} /> : null}
          <ListRow icon="gift" label={cashScreen.gift.label} value={cashScreen.gift.value} chevron={false} />
        </Group>
      </Section>
      <Footnote>{cashScreen.note}</Footnote>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Figma's two buttons share the 321pt row (156 / 157). Its 20pt sides leave "Redeem gift card" no room once the 0.5pt hairline
  // counts in the layout (it does here, not in Figma), so the pair takes 16.
  half: { flex: 1, paddingHorizontal: 16 },
  balance: { paddingTop: 24, alignItems: 'center' },
  spacer: { height: 12 },
  actions: { alignSelf: 'stretch', flexDirection: 'row', gap: 8 },
});
