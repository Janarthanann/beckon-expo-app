import { StyleSheet } from 'react-native';
import { DetailRow, ListRow, NavBar, Screen } from '@/components';
import { business } from '@/data/account';
import { Group, PhotoHero, RowsCard } from '@/features/account';
import { useAccount } from '@/store/useAccount';

/**
 * Account · 04 Business profile (Figma Light 12018:19336, Dark 12018:21772) at 2:10 PM: Lakeline Studio on its office photo (Maya Okafor ·
 * UX researcher), the monthly statement, receipts to maya@beckon.app, the work address and the required expense note; Lakeline covers
 * rides home after 6 PM, Mon–Fri, "Use it automatically" (a working switch); November so far: 1 ride · $21.40.
 */
export default function BusinessProfile() {
  const auto = useAccount((s) => s.switches[business.auto.key]);
  const setSwitch = useAccount((s) => s.setSwitch);
  return (
    <Screen header={<NavBar title={business.title} />} topGap={12} gap={16}>
      <PhotoHero {...business.hero} height={168} />
      <RowsCard>
        {business.details.map((row) => (
          <ListRow key={row.key} icon={row.icon} label={row.label} value={row.value} chevron={false} />
        ))}
      </RowsCard>
      <Group label={business.policyLabel}>
        <RowsCard inset separator={false} style={styles.policy}>
          <DetailRow icon={business.policy.icon} title={business.policy.title} subtitle={business.policy.subtitle} divider />
          <ListRow icon={business.auto.icon} label={business.auto.label} on={auto} onToggle={(on) => setSwitch(business.auto.key, on)} />
        </RowsCard>
      </Group>
      <RowsCard>
        <ListRow icon={business.month.icon} label={business.month.label} value={business.month.value} chevron={false} />
      </RowsCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Figma `Card · Policy`: 4pt on top, none under the switch row.
  policy: { paddingBottom: 0 },
});
