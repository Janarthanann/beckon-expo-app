import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, ListGroup, ListRow, NavBar, PaymentRow, Radio, RowCard, Screen, Txt } from '@/components';
import { someoneCopy } from '@/data/schedule';
import { PersonRow, tapOnly } from '@/features/schedule';
import { useSchedule } from '@/store/useSchedule';

const PHOTOS = { me: 'avatarMaya', jordan: 'avatarJordan' } as const;

/**
 * Schedule & share · 04 Book for someone else (Figma Light 12017:15130, Dark 12018:15444; 12:48 PM): "Who’s riding?". Me or Jordan
 * (radios; Jordan chosen), Someone else (contacts, not designed), "Text Jordan trip updates" (shown while Jordan rides), You pay (Card
 * •• 4417 · Personal) and "Continue with Jordan", which takes the choice back to where it was asked. Presentation: card (a Close bar).
 */
export default function BookForSomeone() {
  const router = useRouter();
  const rider = useSchedule((s) => s.rider);
  const textUpdates = useSchedule((s) => s.textUpdates);
  const set = useSchedule((s) => s.set);
  return (
    <Screen
      header={<NavBar title={someoneCopy.title} leading="close" />}
      topGap={8}
      gap={20}
      footerBottom={14}
      footer={<Button label={someoneCopy.action[rider]} block onPress={() => router.back()} />}
    >
      <Txt variant="bodyM" tone="secondary">
        {someoneCopy.intro}
      </Txt>
      <RowCard>
        {someoneCopy.riders.map((r) => (
          <PersonRow
            key={r.id}
            photo={PHOTOS[r.id]}
            title={r.title}
            subtitle={r.subtitle}
            role="radio"
            checked={rider === r.id}
            trailing={<Radio selected={rider === r.id} />}
            divider
            onPress={() => set({ rider: r.id })}
          />
        ))}
        <PersonRow icon="user-plus" title={someoneCopy.someoneElse.title} subtitle={someoneCopy.someoneElse.subtitle} trailing="chevron" onPress={tapOnly} />
      </RowCard>
      {rider === 'jordan' ? (
        <ListGroup>
          <ListRow icon="chat-circle-text" label={someoneCopy.updates} on={textUpdates} onToggle={(on) => set({ textUpdates: on })} />
        </ListGroup>
      ) : null}
      <View style={styles.section}>
        <Txt variant="titleXS">{someoneCopy.youPay}</Txt>
        <RowCard>
          <PaymentRow method="card" onPress={tapOnly} />
        </RowCard>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
});
