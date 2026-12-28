import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, IconButton, ListRow, PageHeader, PaymentRow, Screen, SectionHeader, Txt } from '@/components';
import { cardRole } from '@/components/a11y';
import { usd } from '@/data/story';
import { methods, walletHome, walletHref } from '@/data/wallet';
import { useTabClearance } from '@/features/apps';
import { Group, METHOD_PADDING } from '@/features/wallet';
import { withHaptic } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { useWallet } from '@/store/useWallet';

/**
 * Payment · 01 Wallet (Figma Light 12017:13275, Dark 12018:20005), the Wallet tab at 5:12 PM at SEA: the "Wallet" header with its glass
 * + (→ 03 Add card); the Beckon Cash card ($25.00, gift card balance, never expires; it and "Add funds" → 05); Payment methods (Card ••
 * 4417 · Personal · Default and Apple Pay → 02 Payment methods, Lakeline Studio → 04 Business profile; the Travel card once 03 adds it);
 * Promo codes (→ 06), Receipts (→ 07) and Tips (→ 10).
 */
export default function Wallet() {
  const router = useRouter();
  const { colors } = useTheme();
  const clearance = useTabClearance();
  const cash = useWallet((s) => s.cash);
  const travel = useWallet((s) => s.travelCard);
  const go = (href: Parameters<typeof router.push>[0]) => () => router.push(href);
  return (
    <Screen topGap={0} gap={16} bottomGap={clearance} bottomInset={false}>
      <PageHeader title={walletHome.title} right={<IconButton icon="plus" accessibilityLabel={walletHome.add} onPress={go(walletHref.addCard)} />} />
      <Pressable
        onPress={withHaptic(go(walletHref.cash))}
        accessibilityRole={cardRole(true, true)}
        accessibilityLabel={`${walletHome.cash.label}, ${usd(cash)}`}
        style={({ pressed }) => [styles.cash, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }, pressed && styles.pressed]}
      >
        <View style={styles.cashText}>
          <Txt variant="labelM" tone="secondary">
            {walletHome.cash.label}
          </Txt>
          <Txt variant="numberM">{usd(cash)}</Txt>
          <Txt variant="metaS" tone="secondary">
            {walletHome.cash.detail}
          </Txt>
        </View>
        <Button label={walletHome.cash.add} variant="secondary" size="small" onPress={go(walletHref.cash)} />
      </Pressable>
      <View style={styles.methods}>
        <SectionHeader title={walletHome.methods} />
        <Group padding={METHOD_PADDING}>
          <PaymentRow method="card" subtitle={methods.card.subtitle} sidePadding={0} divider onPress={go(walletHref.methods)} />
          {travel ? <PaymentRow method="card" title={methods.travel.title} subtitle={methods.travel.subtitle} sidePadding={0} divider onPress={go(walletHref.methods)} /> : null}
          <PaymentRow method="applePay" sidePadding={0} divider onPress={go(walletHref.methods)} />
          <PaymentRow method="business" sidePadding={0} onPress={go(walletHref.business)} />
        </Group>
      </View>
      <Group>
        <ListRow icon="ticket" label={walletHome.more.promos} onPress={go(walletHref.promos)} />
        <ListRow icon="receipt" label={walletHome.more.receipts} onPress={go(walletHref.receipts)} />
        <ListRow icon="hand-coins" label={walletHome.more.tips} onPress={go(walletHref.tips)} />
      </Group>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cash: { borderRadius: 24, borderWidth: 0.5, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 12 },
  cashText: { flex: 1, gap: 2 },
  pressed: { opacity: 0.85 },
  methods: { gap: 10 },
});
