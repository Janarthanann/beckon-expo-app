import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Icon, NavBar, RowCard, Screen, Toast, Txt } from '@/components';
import { cashOut } from '@/data/earnings';
import { usd } from '@/data/story';
import { DriverRow } from '@/features/earnings';
import { haptics } from '@/motion';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Driver · Earnings & account 04 Cash out (Figma Light 18093:36348, Dark 18097:5091, 5:01 PM), full screen with Close (it slides up), from This
 * week's payout card and the Inbox: the week's $866.05 to Checking •• 3308, less the $0.85 instant fee: "Cash out $865.20". Cashing out
 * (an app addition after the button) shows a toast and closes. The "To" row has no designed screen, so it answers the tap.
 */
export default function CashOut() {
  const router = useRouter();
  const { colors } = useTheme();
  const [sent, setSent] = useState(false);
  return (
    <Screen
      header={<NavBar title="Cash out" leading="close" />}
      topGap={32}
      gap={24}
      footerBottom={12}
      footer={
        <View style={styles.footer}>
          {sent ? (
            <View pointerEvents="none" style={styles.toast}>
              <Toast message={cashOut.done} duration={1600} onHide={() => router.back()} />
            </View>
          ) : null}
          <Button
            label={cashOut.action}
            leadingIcon="lightning-fill"
            block
            onPress={() => {
              if (sent) return;
              haptics.success();
              setSent(true);
            }}
          />
        </View>
      }
    >
      <View style={styles.hero}>
        <Txt variant="kicker" tone="secondary">
          {cashOut.kicker}
        </Txt>
        <Txt variant="numberHero">{usd(cashOut.amount)}</Txt>
        <Txt variant="bodyM" tone="secondary">
          {cashOut.detail}
        </Txt>
      </View>
      <RowCard>
        {cashOut.rows.map((r) => (
          <DriverRow
            key={r.label}
            icon={r.icon}
            title={r.label}
            value={r.value}
            valueTone={r.chevron ? 'primary' : 'secondary'}
            chevron={r.chevron}
            onPress={r.chevron ? () => {} : undefined}
            divider
          />
        ))}
        <DriverRow icon={cashOut.total.icon} title={cashOut.total.label} titleVariant="titleXS" value={cashOut.total.value} valueVariant="titleXS" valueTone="primary" />
      </RowCard>
      <View style={styles.note}>
        <Icon name="info" size={18} color={colors.icon.secondary} />
        <Txt variant="bodyS" tone="secondary" style={styles.noteText}>
          {cashOut.note}
        </Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 4 },
  note: { flexDirection: 'row', gap: 8 },
  noteText: { flex: 1 },
  footer: { alignSelf: 'stretch' },
  toast: { position: 'absolute', left: 0, right: 0, bottom: 72, alignItems: 'center' },
});
