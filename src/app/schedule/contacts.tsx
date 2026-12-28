import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ListGroup, ListRow, NavBar, RowCard, Screen, Txt } from '@/components';
import { contactsCopy, scheduleHref } from '@/data/schedule';
import { PersonRow, tapOnly } from '@/features/schedule';
import { useSchedule } from '@/store/useSchedule';

/**
 * Schedule & share · 06 Trusted contacts (Figma Light 12017:15336, Dark 12018:15614; 12:52 PM): Jordan Okafor (Brother; his row opens
 * the family profile he's in), "Add a contact", and Share automatically: rides after 9 PM (on, the canon) and every ride (off).
 * Presentation: card.
 */
export default function TrustedContacts() {
  const router = useRouter();
  const afterNine = useSchedule((s) => s.afterNine);
  const everyRide = useSchedule((s) => s.everyRide);
  const set = useSchedule((s) => s.set);
  return (
    <Screen header={<NavBar title={contactsCopy.title} />} topGap={16} gap={20}>
      <Txt variant="bodyM" tone="secondary">
        {contactsCopy.intro}
      </Txt>
      <RowCard>
        <PersonRow photo="avatarJordan" title={contactsCopy.jordan.title} subtitle={contactsCopy.jordan.subtitle} trailing="chevron" divider onPress={() => router.push(scheduleHref.family)} />
        <PersonRow icon="user-plus" title={contactsCopy.add} titleTone="brand" onPress={tapOnly} />
      </RowCard>
      <View style={styles.section}>
        <Txt variant="titleXS">{contactsCopy.section}</Txt>
        <ListGroup>
          <ListRow icon="moon" label={contactsCopy.afterNine} on={afterNine} onToggle={(on) => set({ afterNine: on })} divider />
          <ListRow icon="car" label={contactsCopy.everyRide} on={everyRide} onToggle={(on) => set({ everyRide: on })} />
        </ListGroup>
        <Txt variant="metaS" tone="secondary">
          {contactsCopy.footnote}
        </Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
});
