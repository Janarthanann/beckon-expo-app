import { IconButton, ListRow, NavBar, PlaceRow, Screen } from '@/components';
import { savedPlaces } from '@/data/account';
import { Group, RowsCard } from '@/features/account';
import { withHaptic } from '@/motion/haptics';

/**
 * Account · 03 Saved places (Figma Light 12018:13728, Dark 12018:21462) at 2:08 PM: Home, Work and the usual pickup ("1 min walk"),
 * then Pike Place Market, King Street Station, Volunteer Park and Cal Anderson Park with their distances from home, and Add a place.
 * Editing a place isn't designed, so the rows (and +) only answer the tap.
 */
export default function SavedPlaces() {
  const noop = () => {};
  return (
    <Screen header={<NavBar title={savedPlaces.title} right={<IconButton icon="plus" accessibilityLabel={savedPlaces.add.label} onPress={withHaptic(noop)} />} />} topGap={12} gap={20}>
      <RowsCard inset separator={54}>
        {savedPlaces.mine.map((p) => (
          <PlaceRow key={p.key} type={p.type} icon={p.icon} title={p.title} subtitle={p.subtitle} trailing={p.trailing} sidePadding={0} onPress={noop} />
        ))}
      </RowsCard>
      <Group label={savedPlaces.otherLabel}>
        <RowsCard inset separator={54}>
          {savedPlaces.others.map((p) => (
            <PlaceRow key={p.key} type={p.type} icon={p.icon} title={p.title} subtitle={p.subtitle} trailing={p.trailing} sidePadding={0} onPress={noop} />
          ))}
        </RowsCard>
      </Group>
      <RowsCard>
        <ListRow icon={savedPlaces.add.icon} label={savedPlaces.add.label} onPress={noop} />
      </RowsCard>
    </Screen>
  );
}
