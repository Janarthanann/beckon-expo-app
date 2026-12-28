import { StyleSheet, View } from 'react-native';
import { Button, IconButton, LogoGlyph, NavBar, ReceiptRow, Screen, TripRouteCard, Txt } from '@/components';
import { receiptCopy, tripCopy } from '@/data/activity';
import { tapOnly } from '@/features/schedule';
import { haptics } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Activity · 03 Receipt (Figma Light 18091:12831, Dark 18091:17620; 5:42 PM): Thursday's receipt, "Thanks for riding, Maya": $21.40
 * (Comfort · Work → Home · Daniel Cho), the fare lines (base $3.20, distance · 1.4 mi $4.90, time · 13 min $6.50, higher demand $4.80,
 * booking fee $2.00), the total, Lakeline Studio · Business at 6:56 PM, and the route card. "Download PDF" and "Email receipt" (not
 * designed further). Presentation: card.
 */
export default function Receipt() {
  const { colors } = useTheme();
  return (
    <Screen
      header={<NavBar title={receiptCopy.title} right={<IconButton icon="export" accessibilityLabel={receiptCopy.share} onPress={tapOnly} />} />}
      topGap={12}
      gap={12}
      footer={
        <View style={styles.actions}>
          <Button label={receiptCopy.download} variant="secondary" onPress={tapOnly} style={styles.flex} />
          <Button label={receiptCopy.email} onPress={() => haptics.success()} style={styles.flex} />
        </View>
      }
    >
      <View style={[styles.card, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
        <View style={styles.head}>
          <LogoGlyph size={40} />
          <View style={styles.text}>
            <Txt variant="labelL">{receiptCopy.thanks}</Txt>
            <Txt variant="metaS" tone="secondary">
              {receiptCopy.when}
            </Txt>
          </View>
        </View>
        <View style={styles.total}>
          <Txt variant="numberL">{receiptCopy.total}</Txt>
          <Txt variant="metaS" tone="secondary">
            {receiptCopy.summary}
          </Txt>
        </View>
        <View style={[styles.rule, { backgroundColor: colors.border.default }]} />
        {receiptCopy.lines.map((l) => (
          <ReceiptRow key={l.label} label={l.label} value={l.value} />
        ))}
        <ReceiptRow type="total" value={receiptCopy.total} />
        <ReceiptRow type="payment" icon="briefcase" label={receiptCopy.payment.label} value={receiptCopy.payment.at} />
      </View>
      <TripRouteCard pickup={tripCopy.pickup} destination={tripCopy.destination} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  actions: { flexDirection: 'row', gap: 10 },
  card: { borderRadius: 24, borderWidth: 0.5, paddingTop: 20, paddingHorizontal: 20, paddingBottom: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 2 },
  total: { paddingTop: 18, paddingBottom: 16, gap: 2 },
  rule: { height: 0.5, marginBottom: 6 },
});
