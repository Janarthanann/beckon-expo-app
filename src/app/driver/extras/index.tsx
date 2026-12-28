import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { NavBar, RowCard, Screen, Txt } from '@/components';
import { extrasIndex } from '@/data/driverExtras';
import { DriverRow, Group, RowTile } from '@/features/earnings';

/**
 * The driver extras index (`/driver/extras`, from Account › Settings › Widgets & Watch; an app addition with no Figma frame): the Live
 * Activity on the Lock Screen (4:41) and the three Apple Watch screens (4:25, 4:26, 4:57), each with its story time.
 */
export default function DriverExtras() {
  const router = useRouter();
  const groups = [extrasIndex.lockScreen, extrasIndex.watch];
  return (
    <Screen header={<NavBar title={extrasIndex.title} />} topGap={12} gap={16}>
      {groups.map((g) => (
        <Group key={g.title} title={g.title}>
          <RowCard>
            {g.rows.map((r, i) => (
              <DriverRow
                key={r.key}
                leading={<RowTile icon={r.icon} />}
                title={r.title}
                subtitle={r.detail}
                chevron
                padY={12}
                divider={i < g.rows.length - 1}
                onPress={() => router.push(r.href)}
              />
            ))}
          </RowCard>
        </Group>
      ))}
      <Txt variant="bodyS" tone="secondary" style={styles.note}>
        {extrasIndex.note}
      </Txt>
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { paddingHorizontal: 4 },
});
