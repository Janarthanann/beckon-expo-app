import { ListRow, NavBar, Screen } from '@/components';
import { notificationSettings as copy } from '@/data/account';
import { Group, RowsCard } from '@/features/account';
import { useAccount } from '@/store/useAccount';

/**
 * Account · 08 Notifications (Figma Light 12018:17956, Dark 12018:21624) at 2:16 PM: Rides (trip updates, Ask Beckon's leave-by alerts,
 * scheduled ride reminders), Receipts (by email, Business statements), all on, and Offers and Beckon One, off. Every switch flips.
 */
export default function Notifications() {
  const switches = useAccount((s) => s.switches);
  const setSwitch = useAccount((s) => s.setSwitch);
  return (
    <Screen header={<NavBar title={copy.title} />} topGap={12} gap={16}>
      {copy.groups.map((g) => (
        <Group key={g.key} label={g.label} note={g.note}>
          <RowsCard>
            {g.rows.map((row) => (
              <ListRow key={row.key} icon={row.icon} label={row.label} on={switches[row.key]} onToggle={(on) => setSwitch(row.key, on)} />
            ))}
          </RowsCard>
        </Group>
      ))}
    </Screen>
  );
}
