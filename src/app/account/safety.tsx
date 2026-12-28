import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { DetailRow, IconTile, ListRow, NavBar, SafetyRow, Screen, Txt } from '@/components';
import { safety, to } from '@/data/account';
import { Group, RowsCard, Separator } from '@/features/account';
import { useAccount } from '@/store/useAccount';

/**
 * Account · 07 Safety (Figma Light 12018:13834, Dark 12018:21541) at 2:15 PM: "Help is one tap away", Trusted contacts (Jordan Okafor →
 * Schedule & share 06) and Ride PIN · On (→ 08), Call 911; Sharing: Share trip status, automatically after 9 PM (→ Trusted contacts, where
 * it's set) and the "Text instead of calling" switch; and the before-you-get-in reminder.
 */
export default function Safety() {
  const router = useRouter();
  const text = useAccount((s) => s.switches[safety.text.key]);
  const setSwitch = useAccount((s) => s.setSwitch);
  return (
    <Screen header={<NavBar title={safety.title} />} topGap={12} gap={16}>
      <View style={styles.header}>
        <IconTile icon="shield-check-fill" size={56} radius={18} iconSize={28} />
        <View style={styles.flex}>
          <Txt variant="titleS">{safety.header.title}</Txt>
          <Txt variant="metaM" tone="secondary">
            {safety.header.detail}
          </Txt>
        </View>
      </View>
      <RowsCard inset separator={false}>
        <SafetyRow type="trustedContact" title={safety.trusted.title} subtitle={safety.trusted.subtitle} onPress={() => router.push(to.trustedContacts)} />
        <SafetyRow type="ridePin" title={safety.pin.title} subtitle={safety.pin.subtitle} onPress={() => router.push(to.ridePin)} />
        <SafetyRow type="emergency" title={safety.emergency.title} subtitle={safety.emergency.subtitle} divider={false} />
      </RowsCard>
      <Group label={safety.sharingLabel}>
        <RowsCard separator={false}>
          <DetailRow icon={safety.share.icon} title={safety.share.title} subtitle={safety.share.subtitle} chevron onPress={() => router.push(to.trustedContacts)} />
          <Separator />
          <ListRow icon={safety.text.icon} label={safety.text.label} on={text} onToggle={(on) => setSwitch(safety.text.key, on)} />
        </RowsCard>
      </Group>
      <RowsCard inset separator={false}>
        <DetailRow icon={safety.before.icon} title={safety.before.title} subtitle={safety.before.subtitle} />
      </RowsCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  // Figma `Header`: the 56pt shield tile (r18) and the two lines, 14 apart.
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
});
