import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Button, Checkbox, ListRow, NavBar, ReceiptRow, Screen, TripRow, Txt } from '@/components';
import { images } from '@/data/images';
import { usd, wallet } from '@/data/story';
import { receiptsScreen, splitScreen } from '@/data/wallet';
import { Footnote, Group, Section, TRIP_PADDING } from '@/features/wallet';
import { haptics } from '@/motion/haptics';
import { useWallet } from '@/store/useWallet';

/** "Add someone" opens a contact picker the kit doesn't design: it only answers the tap. */
const undesigned = () => {};

/**
 * Payment · 08 Split fare (Figma Light 12018:15095, Dark 12018:20419, 5:16 PM), a full-screen modal (Close): the Sat, Nov 14 ride (Pike
 * Place Market → Home, $14.30, Paid); split with Jordan Okafor (ticked; tap to untick) and Add someone; You pay $7.15 · Jordan pays $7.15
 * · Ride total $14.30 (unticked, Maya pays the $14.30); the note and "Send request to Jordan", which sends it and goes back to Receipts.
 */
export default function SplitFare() {
  const router = useRouter();
  const withJordan = useWallet((s) => s.splitWithJordan);
  const sent = useWallet((s) => s.splitSent);
  const { total, each } = wallet.splitFare;
  const toggle = () => {
    haptics.tick();
    useWallet.getState().setSplitWithJordan(!withJordan);
  };
  const send = () => {
    haptics.success();
    useWallet.getState().sendSplit();
    router.back();
  };
  return (
    <Screen
      header={<NavBar title={splitScreen.title} leading="close" />}
      topGap={12}
      gap={20}
      footerBottom={10}
      footer={<Button label={sent ? receiptsScreen.sent : withJordan ? splitScreen.button : splitScreen.alone} block disabled={!withJordan || sent} onPress={send} />}
    >
      <Section label={splitScreen.ride}>
        <Group padding={TRIP_PADDING}>
          <TripRow state="completed" when={splitScreen.row.when} route={splitScreen.row.route} price={usd(splitScreen.row.price)} status={splitScreen.row.status} sidePadding={0} divider={false} />
        </Group>
      </Section>
      <Section label={splitScreen.with}>
        <Group>
          <Pressable
            onPress={toggle}
            accessibilityRole="checkbox"
            aria-checked={withJordan}
            accessibilityLabel={`${splitScreen.jordan.name}, ${splitScreen.jordan.detail}`}
            style={({ pressed }) => [styles.person, pressed && styles.pressed]}
          >
            <Avatar size="m" photo={images.avatarJordan} />
            <View style={styles.personText}>
              <Txt variant="labelL">{splitScreen.jordan.name}</Txt>
              <Txt variant="metaS" tone="secondary">
                {splitScreen.jordan.detail}
              </Txt>
            </View>
            <Checkbox checked={withJordan} />
          </Pressable>
          <ListRow icon="user-plus" label={splitScreen.addSomeone} onPress={undesigned} />
        </Group>
      </Section>
      <Group padding={[6, 16, 6, 16]}>
        <ReceiptRow label={splitScreen.you} value={usd(withJordan ? each : total)} />
        {withJordan ? <ReceiptRow label={splitScreen.them} value={usd(each)} /> : null}
        <ReceiptRow type="total" label={splitScreen.total} value={usd(total)} />
      </Group>
      <Footnote>{splitScreen.note}</Footnote>
    </Screen>
  );
}

const styles = StyleSheet.create({
  person: { height: 60, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
  personText: { flex: 1, gap: 1 },
  pressed: { opacity: 0.6 },
});
