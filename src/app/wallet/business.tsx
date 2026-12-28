import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { ListRow, NavBar, Screen, TripRow, Txt } from '@/components';
import { images } from '@/data/images';
import { businessScreen, walletHref } from '@/data/wallet';
import { Footnote, Group, Section, TRIP_PADDING } from '@/features/wallet';
import { useWallet } from '@/store/useWallet';

/**
 * Payment · 04 Business profile (Figma Light 12017:15456, Dark 12018:20186, 5:13 PM): the Lakeline Studio office photo, "Lakeline Studio ·
 * Maya Okafor · UX researcher"; Payment (Monthly statement), Receipts (maya@beckon.app), "Ask for an expense note" (on); This month, 1 ride
 * · $21.40: Thursday's Work → Home (→ Activity 02 Trip detail); what Lakeline sees.
 */
export default function BusinessProfile() {
  const router = useRouter();
  const expenseNote = useWallet((s) => s.expenseNote);
  return (
    <Screen header={<NavBar title={businessScreen.title} />} topGap={12} gap={16}>
      <Image source={images.photoLakelineStudio} style={styles.photo} contentFit="cover" accessibilityLabel={businessScreen.photoLabel} />
      <View style={styles.title}>
        <Txt variant="titleM" accessibilityRole="header">
          {businessScreen.name}
        </Txt>
        <Txt variant="metaS" tone="secondary">
          {businessScreen.who}
        </Txt>
      </View>
      <Group>
        <ListRow icon="briefcase" label={businessScreen.payment.label} value={businessScreen.payment.value} chevron={false} />
        <ListRow icon="envelope-simple" label={businessScreen.receipts.label} value={businessScreen.receipts.value} chevron={false} />
        <ListRow icon="note-pencil" label={businessScreen.note} on={expenseNote} onToggle={(on) => useWallet.getState().setExpenseNote(on)} />
      </Group>
      <Section label={businessScreen.month} trailing={businessScreen.monthTotal}>
        <Group padding={TRIP_PADDING}>
          <TripRow
            state="completed"
            when={businessScreen.ride.when}
            route={businessScreen.ride.route}
            price={businessScreen.ride.price}
            sidePadding={0}
            divider={false}
            onPress={() => router.push(walletHref.thursdayTrip)}
          />
        </Group>
      </Section>
      <Footnote>{businessScreen.sees}</Footnote>
    </Screen>
  );
}

const styles = StyleSheet.create({
  photo: { height: 150, borderRadius: 24 },
  title: { gap: 2 },
});
