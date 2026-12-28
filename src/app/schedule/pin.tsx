import { StyleSheet, View } from 'react-native';
import { ListGroup, ListRow, NavBar, OptionCard, PinCard, Screen, Txt } from '@/components';
import { pinCopy } from '@/data/schedule';
import { withHaptic } from '@/motion/haptics';
import { useSchedule } from '@/store/useSchedule';

/**
 * Schedule & share · 08 Ride PIN (Figma Light 12018:14741, Dark 12018:15755; 4:27 PM, Elena a minute away): this ride's PIN 2814, why
 * it matters, "Use a ride PIN" (on) and when to ask for one: every ride (chosen) or night rides only. Presentation: card.
 */
export default function RidePin() {
  const pinOn = useSchedule((s) => s.usePin);
  const pinWhen = useSchedule((s) => s.pinWhen);
  const set = useSchedule((s) => s.set);
  return (
    <Screen header={<NavBar title={pinCopy.title} />} topGap={16} gap={20}>
      <PinCard title={pinCopy.card.title} body={pinCopy.card.body} pin={pinCopy.card.pin} />
      <Txt variant="bodyM" tone="secondary">
        {pinCopy.body}
      </Txt>
      <ListGroup>
        <ListRow icon="lock" label={pinCopy.use} on={pinOn} onToggle={(on) => set({ usePin: on })} />
      </ListGroup>
      <View style={styles.section}>
        <Txt variant="titleXS">{pinCopy.askOn}</Txt>
        {pinCopy.options.map((o) => (
          <OptionCard key={o.id} icon={o.icon} title={o.title} subtitle={o.subtitle} selected={pinWhen === o.id} onPress={withHaptic(() => set({ pinWhen: o.id }), 'tick')} />
        ))}
      </View>
      <Txt variant="metaS" tone="tertiary">
        {pinCopy.footnote}
      </Txt>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
});
