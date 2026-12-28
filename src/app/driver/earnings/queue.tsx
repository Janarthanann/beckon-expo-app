import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Icon, NavBar, RowCard, Screen, Txt } from '@/components';
import { earningsLinks, queue } from '@/data/earnings';
import { DriverRow } from '@/features/earnings';
import { useShift } from '@/store/useShift';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Driver · Earnings & account 06 Airport queue (Figma Light 18094:26400, Dark 18097:5248, 4:57 PM), after the SEA drop-off (Driving's
 * Rate rider) and from the Inbox: #14 in the SEA queue, joined 4:57 PM, about 22 min to the next ride; Ask Beckon's line and the three
 * queue rules. "Leave queue" (lifted Secondary) clears the shift's `inQueue` and goes back to Drive.
 */
export default function AirportQueue() {
  const router = useRouter();
  const { colors } = useTheme();
  return (
    <Screen
      header={<NavBar title="SEA queue" />}
      topGap={16}
      gap={20}
      footerBottom={12}
      footer={
        <Button
          label={queue.action}
          variant="secondary"
          block
          onPress={() => {
            // Out of the queue (Driving's shift store keeps `inQueue`), back on Drive.
            useShift.setState({ inQueue: false });
            router.dismissTo(earningsLinks.drive);
          }}
        />
      }
    >
      <Card padding={[24, 20]} gap={6} style={styles.card}>
        <View style={[styles.badge, { backgroundColor: colors.bg.inverse }]}>
          <Icon name="airplane-takeoff" size={28} color={colors.icon.onInverse} />
        </View>
        <Txt variant="kicker" tone="secondary" align="center">
          {queue.kicker}
        </Txt>
        <View style={styles.place} accessible accessibilityLabel={`${queue.place} in line`}>
          <Txt variant="numberXL">{queue.place}</Txt>
          <Txt variant="titleS" tone="secondary" style={styles.inLine}>
            in line
          </Txt>
        </View>
        <Txt variant="bodyL" align="center">
          {queue.wait}
        </Txt>
      </Card>
      <View style={styles.ai}>
        <Icon name="sparkle-fill" size={18} color={colors.icon.brand} />
        <Txt variant="bodyM" style={styles.flex}>
          {queue.ai}
        </Txt>
      </View>
      <RowCard>
        {queue.rules.map((r, i) => (
          <DriverRow key={r.title} icon={r.icon} title={r.title} subtitle={r.detail} divider={i < queue.rules.length - 1} />
        ))}
      </RowCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { alignItems: 'center' },
  // Figma: the badge, a 6pt spacer, then the kicker (18 between them with the gaps).
  badge: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  place: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  // "in line" sits on "#14"'s baseline (Figma's baseline alignment: 59pt down the 92pt Number/XL line).
  inLine: { marginTop: 59 },
  ai: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
