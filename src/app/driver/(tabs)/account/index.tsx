import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Card, Icon, PageHeader, RowCard, Screen, TAB_BAR_CLEARANCE, Txt } from '@/components';
import { account } from '@/data/earnings';
import { images } from '@/data/images';
import { DriverRow, StatRow } from '@/features/earnings';
import { withHaptic } from '@/motion';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Driver · Earnings & account 07 Account (Figma Light 18095:3538, Dark 18097:5357, 5:03 PM), the driver Account tab: Elena's card (Silver
 * hybrid sedan · CDR 2471; 4.97 · 94% · 2,141 trips), then Ratings & feedback (05), Vehicle, Documents and Payouts (Getting started's
 * screens), Zone, Help & safety and Settings (08, where Sign out is). Rows with no designed screen (her profile, Zone, Help & safety)
 * answer the tap.
 */
export default function DriverAccount() {
  const router = useRouter();
  const { colors } = useTheme();
  const open = (href?: Parameters<typeof router.push>[0]) => (href ? () => router.push(href) : () => {});
  return (
    <Screen topGap={0} gap={8} bottomGap={TAB_BAR_CLEARANCE} bottomInset={false}>
      <PageHeader kicker={account.kicker} title="Account" />
      <View style={styles.content}>
        <Card padding={16} gap={16}>
          <Pressable
            onPress={withHaptic(() => {})}
            accessibilityRole="button"
            accessibilityLabel={`${account.name}, ${account.vehicle}`}
            style={({ pressed }) => [styles.profile, pressed && styles.pressed]}
          >
            <Avatar size="l" photo={images.avatarElena} />
            <View style={styles.profileText}>
              <Txt variant="titleS">{account.name}</Txt>
              <Txt variant="bodyS" tone="secondary">
                {account.vehicle}
              </Txt>
            </View>
            <Icon name="caret-right" size={16} color={colors.icon.tertiary} />
          </Pressable>
          <StatRow stats={account.stats} />
        </Card>
        <RowCard>
          {account.rows.map((r, i) => (
            <DriverRow key={r.key} icon={r.icon} title={r.label} value={r.value} chevron divider={i < account.rows.length - 1} onPress={open(r.href)} />
          ))}
        </RowCard>
        <RowCard>
          {account.more.map((r, i) => (
            <DriverRow key={r.key} icon={r.icon} title={r.label} chevron divider={i < account.more.length - 1} onPress={open(r.href)} />
          ))}
        </RowCard>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // 8 under the page header, 20 between the cards (Figma's Content).
  content: { gap: 20 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  profileText: { flex: 1, gap: 2 },
  pressed: { opacity: 0.6 },
});
