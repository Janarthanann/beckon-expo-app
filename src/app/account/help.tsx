import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Button, ListRow, NavBar, Screen, SearchField, TripRow } from '@/components';
import { help, to } from '@/data/account';
import { Group, RowsCard } from '@/features/account';
import { withHaptic } from '@/motion/haptics';

/**
 * Account · 11 Help (Figma Light 12018:21239, Dark 12018:22113) at 2:19 PM: the lifted help search, the last trip (Thu, Nov 19 · Work →
 * Home · Comfort, $21.40, Business → Activity 02 Trip detail) and "Get help with this trip" (→ Activity 04 Lost item: the umbrella left
 * in Daniel's car), then the topics (Lost an item → Lost item, Safety → 07, Business profile → 04, Beckon One → 05; Fares and charges
 * isn't designed). Chat with us answers the tap.
 */
export default function Help() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  return (
    <Screen
      header={<NavBar title={help.title} />}
      topGap={12}
      gap={16}
      footer={<Button label={help.chat} leadingIcon="chat-circle-dots" block onPress={withHaptic(() => {})} />}
    >
      <SearchField placeholder={help.search} value={query} onChangeText={setQuery} />
      <Group label={help.lastTripLabel}>
        <RowsCard separator={false}>
          <TripRow
            state="completed"
            when={help.lastTrip.when}
            route={help.lastTrip.route}
            price={help.lastTrip.price}
            status={help.lastTrip.status}
            sidePadding={0}
            onPress={() => router.push(to.tripDetail)}
          />
          <ListRow icon={help.getHelp.icon} label={help.getHelp.label} onPress={() => router.push(to.lostItem)} />
        </RowsCard>
      </Group>
      <Group label={help.topicsLabel}>
        <RowsCard>
          {help.topics.map((t) => (
            <ListRow key={t.key} icon={t.icon} label={t.label} onPress={t.to ? () => router.push(t.to!) : () => {}} />
          ))}
        </RowsCard>
      </Group>
    </Screen>
  );
}
