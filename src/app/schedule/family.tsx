import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ListGroup, ListRow, NavBar, RowCard, Screen, Txt } from '@/components';
import { familyCopy, scheduleHref } from '@/data/schedule';
import { PersonRow, tapOnly } from '@/features/schedule';
import { useSchedule } from '@/store/useSchedule';

/**
 * Schedule & share · 07 Family profile (Figma Light 12018:14644, Dark 12018:15678; 12:50 PM): the Okafor family, 2 members on Card ••
 * 4417. Maya (Organizer) and Jordan (Member; his row books a ride for him, Who's riding? 04), "Invite a family member", then the
 * family payment, Jordan's $150 monthly limit and "Tell me when Jordan rides" (on). Presentation: card.
 */
export default function FamilyProfile() {
  const router = useRouter();
  const tellMe = useSchedule((s) => s.tellMe);
  const set = useSchedule((s) => s.set);
  const bookForJordan = () => {
    set({ rider: 'jordan' });
    router.push(scheduleHref.someone);
  };
  return (
    <Screen header={<NavBar title={familyCopy.title} />} topGap={8} gap={20}>
      <View style={styles.title}>
        <Txt variant="titleL">{familyCopy.name}</Txt>
        <Txt variant="metaM" tone="secondary">
          {familyCopy.summary}
        </Txt>
      </View>
      <RowCard>
        <PersonRow photo="avatarMaya" title={familyCopy.maya.title} subtitle={familyCopy.maya.subtitle} divider />
        <PersonRow photo="avatarJordan" title={familyCopy.jordan.title} subtitle={familyCopy.jordan.subtitle} trailing="chevron" divider onPress={bookForJordan} />
        <PersonRow icon="user-plus" title={familyCopy.invite} titleTone="brand" onPress={tapOnly} />
      </RowCard>
      <View style={styles.section}>
        <Txt variant="titleXS">{familyCopy.settings}</Txt>
        <ListGroup>
          <ListRow icon="credit-card" label={familyCopy.payment.label} value={familyCopy.payment.value} chevron={false} onPress={tapOnly} divider />
          <ListRow icon="currency-dollar" label={familyCopy.limit.label} value={familyCopy.limit.value} chevron={false} onPress={tapOnly} divider />
          <ListRow icon="bell" label={familyCopy.tellMe} on={tellMe} onToggle={(on) => set({ tellMe: on })} />
        </ListGroup>
      </View>
      <Txt variant="metaS" tone="secondary">
        {familyCopy.footnote}
      </Txt>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { gap: 4 },
  section: { gap: 10 },
});
